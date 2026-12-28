import type { Battle, Creature } from './battle';
import type { MoveDefinition, Stat, TurnRules, TypeDefinition } from './definitions';

/** Quanto è efficace un tipo contro un altro: superefficace se lo batte, resistito se ne è battuto o se è lo stesso. */
function against(attack: TypeDefinition, target: TypeDefinition, { superEffective, resisted }: TurnRules): number {
  if (attack.beats.includes(target.id)) return superEffective;
  return attack.id === target.id || target.beats.includes(attack.id) ? resisted : 1;
}

/** I due tipi di chi subisce si moltiplicano: da un quarto a quattro volte tanto, coi valori classici. */
export const effectiveness = (attack: TypeDefinition, targets: readonly TypeDefinition[], rules: TurnRules): number =>
  targets.reduce((total, target) => total * against(attack, target, rules), 1);

export function statOf({ definition, stages, status }: Creature, stat: Stat, { stageStep, stickySpeed }: TurnRules): number {
  const stage = stages[stat];
  const factor = stage >= 0 ? 1 + stage * stageStep : 1 / (1 - stage * stageStep);
  return definition.stats[stat] * factor * (stat === 'speed' && status?.id === 'sticky' ? stickySpeed : 1);
}

/** Il danno medio, senza fortuna: lo usa anche il computer per scegliere. */
export function expectedDamage({ rules, favoured }: Battle, attacker: Creature, defender: Creature, move: MoveDefinition): number {
  if (move.power === 0) return 0;
  const own = attacker.definition.types.some((t) => t.id === move.type.id) ? rules.sameTypeBonus : 1;
  const place = move.type.id === favoured ? rules.placeBonus : 1;
  const ratio = statOf(attacker, 'attack', rules) / statOf(defender, 'defense', rules);
  return move.power * rules.damageScale * ratio * own * place * effectiveness(move.type, defender.definition.types, rules);
}

export function rollDamage(battle: Battle, attacker: Creature, defender: Creature, move: MoveDefinition): { readonly amount: number; readonly critical: boolean } {
  const { rng, rules } = battle;
  const critical = rng.next() < rules.criticalChance;
  const luck = rng.range(...rules.damageSpread) * (critical ? rules.criticalBonus : 1);
  return { amount: Math.max(1, Math.round(expectedDamage(battle, attacker, defender, move) * luck)), critical };
}
