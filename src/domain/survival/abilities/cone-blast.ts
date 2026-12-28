import { angleBetween, distanceSq } from '../../math/vec2';
import { damageZombie, pushZombie, slowZombie } from '../model/actions';
import type { AbilityEffect } from '../model/definitions';

export interface ConeBlastOptions {
  readonly range: number;
  /** Ampiezza totale del cono (radianti). */
  readonly arc: number;
  readonly damage: number;
  readonly force: number;
  readonly slow: { readonly factor: number; readonly duration: number };
}

/** Travolge tutti gli zombie davanti al personaggio: danno, spinta e rallentamento. */
export const coneBlast = (options: ConeBlastOptions): AbilityEffect => (world) => {
  const { player, zombies } = world;
  for (const z of zombies.active) {
    if (!z.alive) continue;
    const reach = options.range + z.definition.radius;
    if (distanceSq(z.x, z.y, player.x, player.y) > reach * reach) continue;
    const angle = Math.atan2(z.y - player.y, z.x - player.x);
    if (angleBetween(angle, player.aimAngle) > options.arc / 2) continue;
    pushZombie(z, angle, options.force);
    slowZombie(z, options.slow.factor, options.slow.duration);
    damageZombie(world, z, options.damage * player.modifiers.damage);
  }
};
