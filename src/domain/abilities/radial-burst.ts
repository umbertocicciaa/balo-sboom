import type { AbilityEffect, ProjectileDefinition } from '../model/definitions';
import { spawnProjectile } from '../model/world';

/** Spara proiettili a raggiera in tutte le direzioni. */
export const radialBurst = (options: { projectile: ProjectileDefinition; count: number }): AbilityEffect => (world) => {
  const { player } = world;
  for (let i = 0; i < options.count; i++) {
    spawnProjectile(world, options.projectile, player.x, player.y, player.aimAngle + (i / options.count) * Math.PI * 2);
  }
};
