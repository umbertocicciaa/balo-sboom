import { distanceSq } from '../../math/vec2';
import { damagePlayer, pushZombie } from '../model/actions';
import type { System } from './system';

/** Dopo il morso rimbalza indietro: chi è leggero lascia un attimo per reagire, i boss quasi non si spostano. */
const RECOIL = 420;

export const zombieAttack: System = {
  update(world) {
    const { player, zombies } = world;
    for (const z of zombies.active) {
      const reach = z.definition.radius + player.character.radius;
      if (!z.alive || distanceSq(z.x, z.y, player.x, player.y) >= reach * reach) continue;
      if (damagePlayer(world, z.definition.damage)) pushZombie(z, Math.atan2(z.y - player.y, z.x - player.x), RECOIL);
    }
  },
};
