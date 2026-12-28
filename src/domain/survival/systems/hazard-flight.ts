import { distanceSq } from '../../math/vec2';
import { damagePlayer } from '../model/actions';
import { touchesObstacle } from '../navigation/collision';
import { advance } from './advance';
import type { System } from './system';

/** Fa volare gli oggetti lanciati dagli zombie: si rompono sul giocatore o sul primo ostacolo. */
export const hazardFlight: System = {
  update(world, dt) {
    const { hazards, map, player } = world;
    for (const h of hazards.active) {
      if (!h.alive) continue;
      advance(map, h, dt);
      if (!h.alive) continue;
      const { radius, damage } = h.definition;
      const reach = radius + player.character.radius;
      if (distanceSq(h.x, h.y, player.x, player.y) < reach * reach) {
        h.alive = false;
        damagePlayer(world, damage);
      } else if (touchesObstacle(map, h.x, h.y, radius, 'flying')) h.alive = false;
    }
  },
};
