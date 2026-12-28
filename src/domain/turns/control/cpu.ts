import type { Battle, Creature } from '../model/battle';
import { activeOf, canEnter, canUse, foeOf } from '../model/battle';
import { expectedDamage } from '../model/damage';
import type { MoveDefinition } from '../model/definitions';
import type { Side } from '../model/events';
import type { TurnAction } from '../systems/turn';

export interface CpuSkill {
  /** Probabilità di scegliere una mossa a caso. */
  readonly distraction: number;
  /** Probabilità di cambiare personaggio quando è messo male. */
  readonly foresight: number;
}

/** Sotto questo valore non si ha una buona mossa: meglio pensare a un cambio. */
const POOR_MOVE = 0.22;
const LOW_HP = 0.45;

export function chooseAction(battle: Battle, side: Side, { distraction, foresight }: CpuSkill): TurnAction {
  const { rng } = battle;
  const creature = activeOf(battle, side);
  const foe = activeOf(battle, foeOf(side));
  const options = creature.definition.moves.map((move, index) => ({ index, value: worth(battle, creature, foe, move) })).filter(({ index }) => canUse(creature, index));
  if (options.length === 0) return { kind: 'move', index: 0 };
  if (rng.next() < distraction) return { kind: 'move', index: rng.pick(options)!.index };

  const best = options.reduce((a, b) => (b.value > a.value ? b : a));
  if (best.value < POOR_MOVE && rng.next() < foresight) {
    const index = bestReplacement(battle, side);
    if (index !== undefined && matchup(battle, battle.teams[side].members[index]!, foe) > matchup(battle, creature, foe) + 0.3) return { kind: 'switch', index };
  }
  return { kind: 'move', index: best.index };
}

/** Chi mandare al posto di chi è a terra: i distratti prendono il primo della fila. */
export function chooseReplacement(battle: Battle, side: Side, { distraction }: CpuSkill): number {
  const first = battle.teams[side].members.findIndex((_, i) => canEnter(battle, side, i));
  return battle.rng.next() < distraction ? first : (bestReplacement(battle, side) ?? first);
}

function bestReplacement(battle: Battle, side: Side): number | undefined {
  const foe = activeOf(battle, foeOf(side));
  let best: { readonly index: number; readonly value: number } | undefined;
  battle.teams[side].members.forEach((member, index) => {
    if (!canEnter(battle, side, index)) return;
    const value = matchup(battle, member, foe);
    if (!best || value > best.value) best = { index, value };
  });
  return best?.index;
}

/** Quanto male fa meno quanto male riceve, in quote di vita. */
function matchup(battle: Battle, member: Creature, foe: Creature): number {
  const strongest = (a: Creature, b: Creature): number => Math.max(...a.definition.moves.map((m) => expectedDamage(battle, a, b, m) * m.accuracy)) / b.definition.maxHp;
  return strongest(member, foe) - strongest(foe, member);
}

/** Il valore di una mossa, in quote di vita dell'avversario. */
function worth(battle: Battle, user: Creature, foe: Creature, move: MoveDefinition): number {
  let value = Math.min(foe.hp, expectedDamage(battle, user, foe, move)) / foe.definition.maxHp;
  // Chiudere la partita vale più di qualsiasi preparazione.
  if (value * foe.definition.maxHp >= foe.hp) value += 0.5;
  const health = user.hp / user.definition.maxHp;
  if (move.heal && health < LOW_HP) value += move.heal;
  if (move.status && !foe.status) value += move.status.chance * 0.38;
  if (move.stages) {
    const target = move.stages.target === 'self' ? user : foe;
    const untouched = Object.keys(move.stages.changes).every((stat) => target.stages[stat as keyof typeof target.stages] === 0);
    if (untouched && health > 0.6) value += 0.34;
  }
  return value * move.accuracy;
}
