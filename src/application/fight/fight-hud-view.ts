import type { Fighter } from '../../domain/fight/model/fighter';
import type { FightWorld } from '../../domain/fight/model/world';
import { rivalOf } from '../../domain/fight/model/world';

export interface FighterView {
  readonly name: string;
  readonly sprite: string;
  /** Da 0 a 1. */
  readonly hp: number;
  readonly energy: number;
  readonly wins: number;
  /** Colpi di fila messi a segno; 0 se non è in corso una combo. */
  readonly combo: number;
}

export interface FightHudView {
  readonly fighters: readonly [FighterView, FighterView];
  readonly roundsToWin: number;
  readonly seconds: number;
  /** Cosa può fare il giocatore con l'energia che ha. */
  readonly canSpecial: boolean;
  readonly canSuper: boolean;
}

const costOf = ({ definition }: Fighter, command: 'special' | 'super'): number => definition.moves[definition.ground[command]]?.cost ?? 0;

export function toFightHudView(world: FightWorld): FightHudView {
  const { fighters, rules, timer } = world;
  const view = (f: Fighter): FighterView => {
    const { comboHits } = rivalOf(world, f.side);
    return {
      name: f.definition.name,
      sprite: f.definition.sprite,
      hp: f.hp / f.definition.maxHp,
      energy: f.energy / rules.maxEnergy,
      wins: f.wins,
      combo: comboHits > 1 ? comboHits : 0,
    };
  };
  const [player] = fighters;
  return {
    fighters: [view(fighters[0]), view(fighters[1])],
    roundsToWin: rules.roundsToWin,
    seconds: Math.ceil(timer),
    canSpecial: player.energy >= costOf(player, 'special'),
    canSuper: player.energy >= costOf(player, 'super'),
  };
}
