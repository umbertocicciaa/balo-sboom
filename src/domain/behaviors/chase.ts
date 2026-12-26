import { hasClearPath } from '../math/collision';
import { normalize } from '../math/vec2';
import type { ZombieBehavior } from '../model/definitions';

/** Va dritto verso il giocatore se la strada è libera, altrimenti aggira gli ostacoli. */
export const chase = (): ZombieBehavior => (world, zombie, out) => {
  const { player, map, flowField } = world;
  if (!hasClearPath(map, zombie, player, zombie.definition.radius) && flowField.direction(zombie.x, zombie.y, out)) return;
  out.x = player.x - zombie.x;
  out.y = player.y - zombie.y;
  normalize(out);
};
