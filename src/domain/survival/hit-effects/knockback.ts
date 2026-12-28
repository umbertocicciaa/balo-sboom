import { pushZombie } from '../model/actions';
import type { HitEffect } from '../model/definitions';

export const knockback = (force: number): HitEffect => (_world, target, projectile) =>
  pushZombie(target, Math.atan2(projectile.vy, projectile.vx), force);
