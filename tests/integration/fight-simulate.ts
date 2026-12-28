import { fightContent } from '../../src/content/fight';
import type { CpuLevel } from '../../src/domain/fight/control/cpu';
import { CpuController } from '../../src/domain/fight/control/cpu';
import type { FighterDefinition } from '../../src/domain/fight/model/definitions';
import type { FightEvent } from '../../src/domain/fight/model/events';
import type { FightWorld } from '../../src/domain/fight/model/world';
import { createFight } from '../../src/domain/fight/model/world';
import { stepFight } from '../../src/domain/fight/systems/pipeline';
import { DT } from '../helpers';

export interface CpuFight {
  readonly fighters: readonly [FighterDefinition, FighterDefinition];
  readonly levels: readonly [CpuLevel, CpuLevel];
  readonly seed: number;
  readonly place?: number;
  readonly onStep?: (world: FightWorld) => void;
}

export const levelOf = (id: string): CpuLevel => fightContent.levels.find((l) => l.id === id)!.cpu;

/** Computer contro computer fino alla fine dell'incontro. */
export function simulateFight({ fighters, levels, seed, place = 0, onStep }: CpuFight): { world: FightWorld; events: FightEvent[] } {
  const { places, rules } = fightContent;
  const world = createFight({ arena: places[place]!.arena, rules, fighters, seed });
  const cpus = levels.map((l) => new CpuController(l));
  const events: FightEvent[] = [];
  const limit = (rules.roundTime + rules.introTime + rules.overTime + 5) * rules.maxRounds * 1.5;
  for (let t = 0; t < limit && world.phase !== 'finished'; t += DT) {
    cpus.forEach((cpu, side) => cpu.control(world, side === 0 ? 0 : 1, DT));
    stepFight(world, DT);
    onStep?.(world);
    events.push(...world.events);
    world.events.length = 0;
  }
  return { world, events };
}
