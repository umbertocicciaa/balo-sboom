import { distanceSq } from '../../math/vec2';
import { damageZombie } from '../model/actions';
import type { HitEffect } from '../model/definitions';

/** Schizza una parte del danno sugli zombie vicini a quello colpito. */
export const splash = (radius: number, damageRatio: number): HitEffect => (world, target, projectile) => {
  world.zombieGrid.query(target.x, target.y, radius, (z) => {
    if (z !== target && z.alive && distanceSq(z.x, z.y, target.x, target.y) <= radius * radius) {
      damageZombie(world, z, projectile.damage * damageRatio);
    }
  });
};
