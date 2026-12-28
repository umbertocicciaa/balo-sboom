import { clamp } from '../../math/vec2';
import type { Fighter } from '../model/fighter';
import { BODY, isGrounded } from '../model/fighter';
import type { FightWorld } from '../model/world';
import type { FightSystem } from './system';

const GRAVITY = 1500;
const FRICTION = 7;
/** Oltre questa distanza non ci si allontana: entrambi devono restare grandi e visibili, anche su telefono. */
export const MAX_DISTANCE = 620;

export const moveFighters: FightSystem = (world, dt) => {
  for (const f of world.fighters) {
    advance(f, dt);
    f.x += f.vx * dt;
    if (!isGrounded(f) || f.vy > 0) {
      f.vy -= GRAVITY * dt;
      f.y = Math.max(0, f.y + f.vy * dt);
      if (f.y === 0) land(f);
    }
  }
  limitDistance(world);
  separateBodies(world);
  for (const f of world.fighters) keepInside(world, f);
};

function advance(f: Fighter, dt: number): void {
  if (f.state === 'free' || !isGrounded(f) || f.vy > 0) return;
  const { move } = f;
  if (f.state === 'attack' && move && move.advance > 0 && !f.struck && f.stateTime < move.startup + move.active) f.vx = move.advance * f.facing;
  else f.vx *= Math.exp(-FRICTION * dt);
}

function land(f: Fighter): void {
  f.vy = 0;
  // Toccare terra interrompe l'attacco in salto.
  if (f.state === 'attack' && f.move) f.stateTime = Math.max(f.stateTime, f.move.startup + f.move.active);
}

function limitDistance({ fighters: [a, b] }: FightWorld): void {
  const excess = Math.abs(a.x - b.x) - MAX_DISTANCE;
  if (excess <= 0) return;
  // Rinuncia al passo chi si stava allontanando, in proporzione a quanto lo faceva.
  const away = a.x < b.x ? -1 : 1;
  const stepA = Math.max(0, (a.x - a.prevX) * away);
  const stepB = Math.max(0, (b.x - b.prevX) * -away);
  const total = stepA + stepB;
  if (total === 0) return;
  a.x -= (away * excess * stepA) / total;
  b.x += (away * excess * stepB) / total;
}

function separateBodies(world: FightWorld): void {
  const [a, b] = world.fighters;
  if (isLying(a) || isLying(b) || Math.abs(a.y - b.y) > BODY.height * 0.75) return;
  const overlap = BODY.halfWidth * 2 - Math.abs(a.x - b.x);
  if (overlap <= 0) return;
  const direction = a.x === b.x ? -a.facing : Math.sign(a.x - b.x);
  a.x += (direction * overlap) / 2;
  b.x -= (direction * overlap) / 2;
  // Contro al bordo tutta la spinta va all'altro.
  const [ax, bx] = [a.x, b.x];
  keepInside(world, a);
  keepInside(world, b);
  b.x += a.x - ax;
  a.x += b.x - bx - (a.x - ax);
}

const isLying = (f: Fighter): boolean => f.state === 'down' || f.state === 'ko';

function keepInside({ arena }: FightWorld, f: Fighter): void {
  f.x = clamp(f.x, BODY.halfWidth, arena.width - BODY.halfWidth);
}
