import { distanceSq } from '../../math/vec2';
import { damagePlayer } from '../model/actions';
import type { System } from './system';

export const zombieAttack: System = {
  update(world) {
    const { player, zombies } = world;
    for (const z of zombies.active) {
      const reach = z.definition.radius + player.character.radius;
      if (z.alive && distanceSq(z.x, z.y, player.x, player.y) < reach * reach) damagePlayer(world, z.definition.damage);
    }
  },
};
