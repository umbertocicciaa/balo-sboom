import { resolveAgainstMap } from '../navigation/collision';
import type { Vec2 } from '../../math/vec2';
import type { Zombie } from '../model/entities';
import type { World } from '../model/world';
import type { System } from './system';

const PUSH_DAMPING = 8;
const direction: Vec2 = { x: 0, y: 0 };

export const zombieMovement: System = {
  update(world, dt) {
    const { zombies, zombieGrid, map } = world;
    zombieGrid.rebuild(zombies.active);
    const damping = Math.exp(-PUSH_DAMPING * dt);
    for (const z of zombies.active) {
      if (!z.alive) continue;
      z.prevX = z.x;
      z.prevY = z.y;
      z.age += dt;
      z.hitFlash = Math.max(0, z.hitFlash - dt);
      z.slowRemaining = Math.max(0, z.slowRemaining - dt);

      z.definition.behavior(world, z, direction);
      const speed = z.winding ? 0 : z.speed * (z.slowRemaining > 0 ? z.slowFactor : 1);
      z.x += (direction.x * speed + z.pushX) * dt;
      z.y += (direction.y * speed + z.pushY) * dt;
      z.pushX *= damping;
      z.pushY *= damping;
      separate(world, z);
      resolveAgainstMap(map, z, z.definition.radius);
    }
  },
};

/** Evita che il branco collassi in un unico punto. */
function separate({ zombieGrid }: World, z: Zombie): void {
  const { radius } = z.definition;
  zombieGrid.query(z.x, z.y, radius + 40, (other) => {
    if (other === z || !other.alive) return;
    const dx = z.x - other.x;
    const dy = z.y - other.y;
    const minimum = (radius + other.definition.radius) * 0.9;
    const d2 = dx * dx + dy * dy;
    if (d2 >= minimum * minimum) return;
    const d = Math.sqrt(d2);
    const push = (minimum - d) * 0.25;
    // Sovrapposizione perfetta: l'id decide da che parte andare.
    z.x += (d > 0 ? dx / d : z.id > other.id ? 1 : -1) * push;
    z.y += (d > 0 ? dy / d : 0) * push;
  });
}
