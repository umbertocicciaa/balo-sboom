import { hasClearPath } from '../navigation/collision';
import { SIGHT_CLEARANCE, SIGHT_RANGE } from '../navigation/flow-field';
import { distanceSq, normalize } from '../../math/vec2';
import type { ZombieBehavior } from '../model/definitions';

/** Va dritto verso il giocatore se la strada è libera, altrimenti aggira gli ostacoli. */
export const chase = (): ZombieBehavior => (world, zombie, out) => {
  const { player, map, flowField } = world;
  const near = distanceSq(zombie.x, zombie.y, player.x, player.y) < SIGHT_RANGE * SIGHT_RANGE;
  const clearance = near ? SIGHT_CLEARANCE : zombie.definition.radius;
  if (!hasClearPath(map, zombie, player, clearance) && flowField.direction(zombie.x, zombie.y, out)) return;
  out.x = player.x - zombie.x;
  out.y = player.y - zombie.y;
  normalize(out);
};
