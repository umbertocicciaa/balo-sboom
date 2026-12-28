import { clamp } from '../../math/vec2';
import type { Battle, Creature } from '../model/battle';
import { activeOf, canEnter, canUse, foeOf, freshStages, isSpent, moveOf, needsReplacement } from '../model/battle';
import { effectiveness, rollDamage, statOf } from '../model/damage';
import type { MoveDefinition, Stat, StatusId } from '../model/definitions';
import { STATS } from '../model/definitions';
import type { HurtCause, Side } from '../model/events';

export type TurnAction = { readonly kind: 'move'; readonly index: number } | { readonly kind: 'switch'; readonly index: number };

const SIDES: readonly Side[] = [0, 1];

/** Si può fare adesso? L'ultima risorsa vale solo a mosse finite. */
export function isLegal(battle: Battle, side: Side, action: TurnAction): boolean {
  if (battle.phase !== 'choose') return false;
  if (action.kind === 'switch') return canEnter(battle, side, action.index);
  const creature = activeOf(battle, side);
  return canUse(creature, action.index) || isSpent(creature);
}

/** Risolve un turno intero: prima i cambi, poi le mosse dal più svelto, infine gli stati. */
export function playTurn(battle: Battle, actions: readonly [TurnAction, TurnAction]): void {
  if (!SIDES.every((side) => isLegal(battle, side, actions[side]))) return;
  for (const side of orderOf(battle, actions)) {
    const action = actions[side];
    if (action.kind === 'switch') enter(battle, side, action.index);
    else act(battle, side, action.index);
  }
  for (const side of SIDES) sufferStatus(battle, side);
  settle(battle);
}

/** Manda in campo qualcuno al posto di chi è a terra. */
export function replaceFainted(battle: Battle, side: Side, index: number): void {
  if (!needsReplacement(battle, side) || !canEnter(battle, side, index)) return;
  enter(battle, side, index);
  if (!SIDES.some((s) => needsReplacement(battle, s))) battle.phase = 'choose';
}

function orderOf(battle: Battle, actions: readonly [TurnAction, TurnAction]): readonly Side[] {
  const urgency = (side: Side): readonly [number, number] => {
    const action = actions[side];
    const creature = activeOf(battle, side);
    return [action.kind === 'switch' ? Infinity : (moveOf(creature, action.index, battle.rules).priority ?? 0), statOf(creature, 'speed', battle.rules)];
  };
  const [a, b] = [urgency(0), urgency(1)];
  // A parità di tutto decide la sorte.
  const playerFirst = a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : battle.rng.next() < 0.5;
  return playerFirst ? [0, 1] : [1, 0];
}

function enter(battle: Battle, side: Side, index: number): void {
  // Chi esce dimentica i gradini, ma si porta dietro gli stati.
  activeOf(battle, side).stages = freshStages();
  battle.teams[side].active = index;
  battle.events.push({ type: 'creatureEntered', side, index });
}

function act(battle: Battle, side: Side, index: number): void {
  const { events, rules, rng } = battle;
  const user = activeOf(battle, side);
  const target = activeOf(battle, foeOf(side));
  if (user.hp <= 0 || target.hp <= 0 || isStunned(battle, side, user)) return;

  const spent = isSpent(user);
  const move = spent ? rules.lastResort : moveOf(user, index, rules);
  if (!spent) user.uses[index]!--;
  events.push({ type: 'moveUsed', side, move });
  if (rng.next() >= move.accuracy) {
    events.push({ type: 'moveMissed', side });
    return;
  }
  if (move.power > 0) strike(battle, side, user, target, move);
  applyEffects(battle, side, user, target, move);
}

function isStunned({ events }: Battle, side: Side, creature: Creature): boolean {
  if (creature.status?.id !== 'dazed') return false;
  if (creature.status.turns-- > 0) {
    events.push({ type: 'turnSkipped', side, status: 'dazed' });
    return true;
  }
  creature.status = undefined;
  events.push({ type: 'statusEnded', side, status: 'dazed' });
  return false;
}

function strike(battle: Battle, side: Side, user: Creature, target: Creature, move: MoveDefinition): void {
  const { amount, critical } = rollDamage(battle, user, target, move);
  hurt(battle, foeOf(side), target, amount, { kind: 'move', effectiveness: effectiveness(move.type, target.definition.types, battle.rules), critical });
}

function applyEffects(battle: Battle, side: Side, user: Creature, target: Creature, move: MoveDefinition): void {
  const { heal, recoil, stages, status } = move;
  const { maxHp } = user.definition;
  if (heal) {
    const amount = Math.min(maxHp - user.hp, Math.round(maxHp * heal));
    user.hp += amount;
    battle.events.push({ type: 'creatureHealed', side, hp: user.hp, amount });
  }
  if (recoil) hurt(battle, side, user, Math.round(maxHp * recoil), { kind: 'recoil' });
  if (stages?.target === 'self') changeStages(battle, side, user, stages.changes);
  if (target.hp <= 0) return;
  if (stages?.target === 'foe') changeStages(battle, foeOf(side), target, stages.changes);
  if (status && battle.rng.next() < status.chance) giveStatus(battle, foeOf(side), target, status.id);
}

function changeStages({ rules, events }: Battle, side: Side, creature: Creature, changes: Partial<Readonly<Record<Stat, number>>>): void {
  for (const stat of STATS) {
    const wanted = changes[stat];
    if (!wanted) continue;
    const before = creature.stages[stat];
    creature.stages[stat] = clamp(before + wanted, -rules.maxStage, rules.maxStage);
    // `by` 0 = era già al limite: va detto, altrimenti la mossa sembra rotta.
    events.push({ type: 'stageChanged', side, stat, by: creature.stages[stat] - before });
  }
}

/** Uno stato alla volta: chi ne ha già uno non ne prende altri. */
function giveStatus({ rules, rng, events }: Battle, side: Side, creature: Creature, id: StatusId): void {
  if (creature.status) return;
  const [min, max] = rules.dazedTurns;
  creature.status = { id, turns: min + Math.floor(rng.next() * (max - min + 1)) };
  events.push({ type: 'statusGained', side, status: id });
}

function sufferStatus(battle: Battle, side: Side): void {
  const creature = activeOf(battle, side);
  if (creature.hp <= 0 || creature.status?.id !== 'sticky') return;
  hurt(battle, side, creature, Math.max(1, Math.round(creature.definition.maxHp * battle.rules.stickyDamage)), { kind: 'sticky' });
}

function hurt({ events }: Battle, side: Side, creature: Creature, amount: number, cause: HurtCause): void {
  const lost = Math.min(creature.hp, amount);
  creature.hp -= lost;
  events.push({ type: 'creatureHurt', side, hp: creature.hp, amount: lost, cause });
  if (creature.hp === 0) events.push({ type: 'creatureFainted', side });
}

function settle(battle: Battle): void {
  const beaten = SIDES.filter((side) => battle.teams[side].members.every((c) => c.hp <= 0));
  if (beaten.length > 0) {
    // Se cadono insieme gli ultimi due, vince chi è caduto per secondo.
    const firstDown = battle.events.flatMap((e) => (e.type === 'creatureFainted' && beaten.includes(e.side) ? [e.side] : [])).at(-beaten.length)!;
    battle.winner = foeOf(firstDown);
    battle.phase = 'over';
    battle.events.push({ type: 'battleOver', winner: battle.winner });
  } else if (SIDES.some((side) => activeOf(battle, side).hp <= 0)) battle.phase = 'replace';
}
