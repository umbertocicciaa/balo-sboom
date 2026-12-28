import type { World } from '../model/world';
import { chests } from './chests';
import { hazardFlight } from './hazard-flight';
import { playerAbility } from './player-ability';
import { playerMovement } from './player-movement';
import { playerWeapon } from './player-weapon';
import { powerUpTimers } from './power-up-timers';
import { projectileFlight } from './projectile-flight';
import { purchases } from './purchases';
import type { System } from './system';
import { waveDirector } from './wave-director';
import { weaponBox } from './weapon-box';
import { zombieAttack } from './zombie-attack';
import { zombieMovement } from './zombie-movement';
import { zombieThrow } from './zombie-throw';

/** L'ordine conta: chi si muove prima, chi colpisce dopo. */
export const defaultSystems: readonly System[] = [
  powerUpTimers,
  playerMovement,
  playerWeapon,
  playerAbility,
  waveDirector,
  zombieMovement,
  zombieThrow,
  projectileFlight,
  hazardFlight,
  zombieAttack,
  chests,
  purchases,
  weaponBox,
];

export function stepWorld(world: World, dt: number, systems: readonly System[] = defaultSystems): void {
  world.time += dt;
  for (const system of systems) system.update(world, dt);
  world.zombies.sweep();
  world.projectiles.sweep();
  world.hazards.sweep();
}
