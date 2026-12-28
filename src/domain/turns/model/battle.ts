import { Rng } from '../../math/rng';
import type { CreatureDefinition, MoveDefinition, Stat, StatusId, TurnRules } from './definitions';
import type { Side, TurnEvent } from './events';

export interface Creature {
  readonly definition: CreatureDefinition;
  hp: number;
  /** Usi rimasti di ogni mossa. */
  readonly uses: number[];
  status: { readonly id: StatusId; turns: number } | undefined;
  stages: Record<Stat, number>;
}

export interface Team {
  readonly members: readonly Creature[];
  active: number;
}

export interface Battle {
  readonly teams: readonly [Team, Team];
  readonly rules: TurnRules;
  /** Id del tipo favorito dal luogo. */
  readonly favoured: string;
  readonly rng: Rng;
  readonly events: TurnEvent[];
  /** `replace`: qualcuno è a terra e va sostituito prima del prossimo turno. */
  phase: 'choose' | 'replace' | 'over';
  winner: Side | undefined;
}

export interface BattleOptions {
  readonly teams: readonly [readonly CreatureDefinition[], readonly CreatureDefinition[]];
  readonly rules: TurnRules;
  readonly favoured: string;
  readonly seed: number;
}

export const freshStages = (): Record<Stat, number> => ({ attack: 0, defense: 0, speed: 0 });

export function createBattle({ teams, rules, favoured, seed }: BattleOptions): Battle {
  const toTeam = (definitions: readonly CreatureDefinition[]): Team => ({
    active: 0,
    members: definitions.map((definition) => ({ definition, hp: definition.maxHp, uses: definition.moves.map((m) => m.uses), status: undefined, stages: freshStages() })),
  });
  return {
    teams: [toTeam(teams[0]), toTeam(teams[1])],
    rules,
    favoured,
    rng: new Rng(seed),
    events: [{ type: 'battleStarted' }, { type: 'creatureEntered', side: 1, index: 0 }, { type: 'creatureEntered', side: 0, index: 0 }],
    phase: 'choose',
    winner: undefined,
  };
}

export const foeOf = (side: Side): Side => (side === 0 ? 1 : 0);

export function activeOf(battle: Battle, side: Side): Creature {
  const { members, active } = battle.teams[side];
  return members[active]!;
}

export const canUse = (creature: Creature, move: number): boolean => (creature.uses[move] ?? 0) > 0;

export const isSpent = (creature: Creature): boolean => creature.uses.every((n) => n <= 0);

/** Può entrare chi è in piedi e non è già in campo. */
export function canEnter({ teams }: Battle, side: Side, index: number): boolean {
  const { members, active } = teams[side];
  return index !== active && (members[index]?.hp ?? 0) > 0;
}

/** Chi ha ancora bisogno di mandare in campo qualcuno. */
export const needsReplacement = (battle: Battle, side: Side): boolean => battle.phase === 'replace' && activeOf(battle, side).hp <= 0;

/** La mossa numero `index`, oppure l'ultima risorsa per chi le ha finite. */
export const moveOf = ({ definition }: Creature, index: number, rules: TurnRules): MoveDefinition => definition.moves[index] ?? rules.lastResort;
