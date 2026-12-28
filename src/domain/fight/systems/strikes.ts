import type { Fighter } from '../model/fighter';
import { BODY } from '../model/fighter';
import { applyHit, canBeHit } from '../model/hits';
import type { FightWorld } from '../model/world';
import { rivalOf } from '../model/world';
import type { FightSystem } from './system';

/** Quanto si può colpire "dietro": serve quando i corpi sono a contatto. */
const BEHIND = 20;

export const resolveStrikes: FightSystem = (world) => {
  // Prima si guarda chi colpisce e poi si applica: due colpi nello stesso istante valgono entrambi.
  const landed = world.fighters.filter((f) => strikes(world, f, rivalOf(world, f.side)));
  const impacts = landed.map((f) => ({ f, strike: f.move!.strike! }));
  for (const { f, strike } of impacts) {
    f.struck = true;
    const rival = rivalOf(world, f.side);
    if (rival.launched) rival.juggles++;
    f.connected = applyHit(world, f.side, strike, f.facing, rival.x - f.facing * BODY.halfWidth * 0.6, f.y + (strike.bottom + strike.top) / 2);
  }
};

function strikes(world: FightWorld, f: Fighter, rival: Fighter): boolean {
  const { move } = f;
  if (f.state !== 'attack' || !move?.strike || f.struck || !canBeHit(world, rival)) return false;
  if (rival.launched && rival.juggles >= world.rules.maxJuggles) return false;
  if (f.stateTime < move.startup || f.stateTime >= move.startup + move.active) return false;
  const { reach, bottom, top } = move.strike;
  const ahead = (rival.x - f.x) * f.facing;
  return ahead > -BEHIND && ahead < reach + BODY.halfWidth && f.y + top > rival.y && f.y + bottom < rival.y + BODY.height;
}
