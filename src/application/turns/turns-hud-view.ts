import type { Battle } from '../../domain/turns/model/battle';
import { activeOf, canEnter, isSpent, needsReplacement } from '../../domain/turns/model/battle';
import { effectiveness } from '../../domain/turns/model/damage';
import type { StatusId, TypeDefinition } from '../../domain/turns/model/definitions';
import type { Side } from '../../domain/turns/model/events';
import type { BattleStage } from './stage';

type TypeView = Pick<TypeDefinition, 'name' | 'icon' | 'color'>;

export interface CreatureView {
  readonly name: string;
  readonly types: readonly TypeView[];
  readonly hp: number;
  readonly maxHp: number;
  readonly status: StatusId | undefined;
  /** Per ogni compagno di squadra: è ancora in piedi? */
  readonly standing: readonly boolean[];
}

export interface MoveView {
  readonly name: string;
  readonly description: string;
  readonly type: TypeView;
  readonly uses: number;
  readonly maxUses: number;
  /** Quanto rende contro chi c'è davanti; assente per le mosse senza danni. */
  readonly outlook: 'strong' | 'weak' | 'normal' | undefined;
  readonly enabled: boolean;
}

export interface TeammateView {
  readonly name: string;
  readonly sprite: string;
  /** Da 0 a 1. */
  readonly hp: number;
  readonly active: boolean;
  readonly enabled: boolean;
}

export interface TurnsHudView {
  readonly foe: CreatureView | undefined;
  readonly mine: CreatureView | undefined;
  readonly moves: readonly MoveView[];
  readonly team: readonly TeammateView[];
  /** La domanda al giocatore, quando tocca a lui. */
  readonly prompt: string | undefined;
}

/** `waiting`: il racconto è finito e si aspetta una scelta. */
export function toTurnsHudView(battle: Battle, stage: BattleStage, waiting: boolean): TurnsHudView {
  const replacing = needsReplacement(battle, 0);
  const choosing = waiting && battle.phase === 'choose';
  const mine = battle.teams[0].members[stage.teams[0].active ?? 0]!;
  const foe = battle.teams[1].members[stage.teams[1].active ?? 0]!;
  const spent = isSpent(mine);
  return {
    foe: creatureView(battle, stage, 1),
    mine: creatureView(battle, stage, 0),
    moves: mine.definition.moves.map((move, i) => {
      const effect = effectiveness(move.type, foe.definition.types, battle.rules);
      return {
        name: move.name,
        description: move.description,
        type: move.type,
        uses: mine.uses[i]!,
        maxUses: move.uses,
        outlook: move.power === 0 ? undefined : effect > 1 ? 'strong' : effect < 1 ? 'weak' : 'normal',
        // A mosse finite ogni pulsante vale l'ultima risorsa.
        enabled: choosing && (spent || mine.uses[i]! > 0),
      };
    }),
    team: stage.teams[0].members.map(({ name, sprite, hp, maxHp }, i) => ({
      name,
      sprite,
      hp: hp / maxHp,
      active: i === stage.teams[0].active,
      enabled: waiting && (choosing || replacing) && canEnter(battle, 0, i),
    })),
    prompt: !waiting ? undefined : replacing ? 'Chi mandi in campo?' : choosing ? promptFor(battle, spent) : undefined,
  };
}

const promptFor = (battle: Battle, spent: boolean): string => {
  const { name } = activeOf(battle, 0).definition;
  return spent ? `${name} non ha più mosse: resta la testata!` : `${name}: cosa fai?`;
};

function creatureView(battle: Battle, stage: BattleStage, side: Side): CreatureView | undefined {
  const shown = stage.activeOf(side);
  if (!shown) return undefined;
  const { members, active } = stage.teams[side];
  return {
    name: shown.name,
    types: battle.teams[side].members[active!]!.definition.types,
    hp: shown.hp,
    maxHp: shown.maxHp,
    status: shown.status,
    standing: members.map((m) => m.hp > 0),
  };
}
