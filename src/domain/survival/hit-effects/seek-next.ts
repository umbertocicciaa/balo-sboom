import { distanceSq } from '../../math/vec2';
import type { HitEffect } from '../model/definitions';
import type { Zombie } from '../model/entities';

/** Dopo il colpo il proiettile vira verso lo zombie più vicino non ancora colpito. Richiede `pierce` > 0. */
export const seekNext = (range: number): HitEffect => (world, target, projectile) => {
  let next: Zombie | undefined;
  let best = range * range;
  world.zombieGrid.query(target.x, target.y, range, (z) => {
    const d = distanceSq(z.x, z.y, projectile.x, projectile.y);
    if (!z.alive || d >= best || projectile.hitIds.includes(z.id)) return;
    best = d;
    next = z;
  });
  if (!next) return;
  const angle = Math.atan2(next.y - projectile.y, next.x - projectile.x);
  const speed = Math.hypot(projectile.vx, projectile.vy);
  projectile.vx = Math.cos(angle) * speed;
  projectile.vy = Math.sin(angle) * speed;
};
