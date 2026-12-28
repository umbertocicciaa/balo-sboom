import type { FightWorld } from '../model/world';
import { controlFighters, readCommands } from './commands';
import { moveFighters } from './motion';
import { emitProjectiles, moveProjectiles } from './projectiles';
import { referee } from './referee';
import { resolveStrikes } from './strikes';
import type { FightSystem } from './system';

/** L'ordine conta: prima si decide, poi ci si muove, infine si colpisce. */
const systems: readonly FightSystem[] = [controlFighters, emitProjectiles, moveFighters, moveProjectiles, resolveStrikes, referee];

/** Il colpo finale si gode al rallentatore. */
const SLOW_MOTION = { factor: 0.35, duration: 0.55 } as const;

export function stepFight(world: FightWorld, dt: number): void {
  if (world.phase === 'finished') return;
  readCommands(world, dt);
  for (const e of [...world.fighters, ...world.projectiles.active]) {
    e.prevX = e.x;
    e.prevY = e.y;
  }
  if (world.freeze > 0) {
    world.freeze -= dt;
    return;
  }
  const slow = world.phase === 'over' && world.phaseTime < SLOW_MOTION.duration;
  const scaled = slow ? dt * SLOW_MOTION.factor : dt;
  world.time += scaled;
  for (const system of systems) system(world, scaled);
}
