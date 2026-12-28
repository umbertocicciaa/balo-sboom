import { distanceSq } from '../../math/vec2';
import type { ThrowDefinition } from '../model/definitions';
import type { Zombie } from '../model/entities';
import type { World } from '../model/world';
import { spawnHazard } from '../model/world';
import { hasClearPath } from '../navigation/collision';
import type { System } from './system';

/** Chi lancia aspetta di vedere il giocatore, si ferma a caricare e poi tira dove lui si trova in quel momento. */
export const zombieThrow: System = {
  update(world, dt) {
    for (const z of world.zombies.active) {
      const { throws } = z.definition;
      if (!throws || !z.alive) continue;
      z.throwIn -= dt;
      if (!z.winding) {
        if (z.throwIn > throws.windup) continue;
        z.throwIn = throws.windup;
        z.winding = canThrow(world, z, throws);
      } else if (z.throwIn <= 0) {
        release(world, z, throws);
        z.winding = false;
        z.throwIn = throws.interval;
      }
    }
  },
};

function canThrow({ map, player }: World, z: Zombie, { range, hazard }: ThrowDefinition): boolean {
  return distanceSq(z.x, z.y, player.x, player.y) < range * range && hasClearPath(map, z, player, hazard.radius, 'flying');
}

function release(world: World, z: Zombie, { hazard, count, spread }: ThrowDefinition): void {
  const aim = Math.atan2(world.player.y - z.y, world.player.x - z.x);
  for (let i = 0; i < count; i++) spawnHazard(world, hazard, z.x, z.y, aim + (i - (count - 1) / 2) * spread);
  world.events.push({ type: 'zombieThrew', x: z.x, y: z.y, zombie: z.definition });
}
