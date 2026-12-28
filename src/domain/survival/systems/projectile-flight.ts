import type { Contact } from '../navigation/collision';
import { circleVsObstacle } from '../navigation/collision';
import { distanceSq } from '../../math/vec2';
import { damageZombie } from '../model/actions';
import type { Projectile } from '../model/entities';
import type { World } from '../model/world';
import type { System } from './system';

const LARGEST_ZOMBIE_RADIUS = 50;
const contact: Contact = { nx: 0, ny: 0, depth: 0 };

export const projectileFlight: System = {
  update(world, dt) {
    for (const p of world.projectiles.active) {
      if (!p.alive) continue;
      p.prevX = p.x;
      p.prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.remaining -= dt;
      if (p.remaining <= 0 || p.x < 0 || p.y < 0 || p.x > world.map.width || p.y > world.map.height) {
        p.alive = false;
        continue;
      }
      hitObstacles(world, p);
      if (p.alive) hitZombies(world, p);
    }
  },
};

function hitObstacles({ map }: World, p: Projectile): void {
  for (const o of map.obstacles) {
    if (o.low || !circleVsObstacle(o, p.x, p.y, p.definition.radius, contact)) continue;
    if (p.bouncesLeft <= 0) {
      p.alive = false;
      return;
    }
    p.bouncesLeft--;
    p.x += contact.nx * contact.depth;
    p.y += contact.ny * contact.depth;
    const dot = p.vx * contact.nx + p.vy * contact.ny;
    if (dot < 0) {
      p.vx -= 2 * dot * contact.nx;
      p.vy -= 2 * dot * contact.ny;
    }
  }
}

function hitZombies(world: World, p: Projectile): void {
  const { radius, onHit } = p.definition;
  world.zombieGrid.query(p.x, p.y, radius + LARGEST_ZOMBIE_RADIUS, (z) => {
    const reach = radius + z.definition.radius;
    if (!z.alive || distanceSq(p.x, p.y, z.x, z.y) > reach * reach || p.hitIds.includes(z.id)) return;
    p.hitIds.push(z.id);
    for (const effect of onHit) effect(world, z, p);
    damageZombie(world, z, p.damage);
    if (p.pierceLeft-- > 0) return;
    p.alive = false;
    return true;
  });
}
