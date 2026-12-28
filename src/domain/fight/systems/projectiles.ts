import type { Emission } from '../model/definitions';
import type { Fighter, FightProjectile } from '../model/fighter';
import { BODY } from '../model/fighter';
import { applyHit, canBeHit } from '../model/hits';
import type { FightWorld } from '../model/world';
import { rivalOf } from '../model/world';
import type { FightSystem } from './system';

const HAND = { x: 34, y: 56 } as const;
const SKY_HEIGHT = 420;
const OUTSIDE = 120;

/** Lancia i proiettili delle mosse in corso, all'istante previsto. */
export const emitProjectiles: FightSystem = (world) => {
  for (const f of world.fighters) {
    if (f.state !== 'attack' || !f.move) continue;
    for (let next = f.move.emissions[f.emitted]; next && f.stateTime >= next.at; next = f.move.emissions[f.emitted]) {
      emit(world, f, next);
      f.emitted++;
    }
  }
};

export const moveProjectiles: FightSystem = (world, dt) => {
  const { active } = world.projectiles;
  for (const p of active) {
    p.life -= dt;
    p.vy -= p.definition.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0 || p.y < 0 || p.x < -OUTSIDE || p.x > world.arena.width + OUTSIDE) p.alive = false;
  }
  for (const p of active) if (p.alive && !clash(world, p)) hitRival(world, p);
  world.projectiles.sweep();
};

function emit(world: FightWorld, f: Fighter, { projectile, from, offset, angle }: Emission): void {
  const p = world.projectiles.spawn();
  if (!p) return;
  p.owner = f.side;
  p.definition = projectile;
  p.life = projectile.lifetime;
  p.x = p.prevX = from === 'sky' ? rivalOf(world, f.side).x + offset * f.facing : f.x + (HAND.x + offset) * f.facing;
  p.y = p.prevY = from === 'sky' ? SKY_HEIGHT : Math.max(projectile.radius, f.y + HAND.y);
  p.vx = Math.cos(angle) * projectile.speed * f.facing;
  p.vy = Math.sin(angle) * projectile.speed;
  world.events.push({ type: 'projectileFired', side: f.side, x: p.x, y: p.y });
}

/** Due colpi opposti si annullano; quello inarrestabile prosegue. */
function clash(world: FightWorld, p: FightProjectile): boolean {
  for (const other of world.projectiles.active) {
    if (!other.alive || other.owner === p.owner) continue;
    if (Math.hypot(other.x - p.x, other.y - p.y) > p.definition.radius + other.definition.radius) continue;
    const [mine, theirs] = [p.definition.unstoppable, other.definition.unstoppable];
    if (!mine || theirs) p.alive = false;
    if (!theirs || mine) other.alive = false;
    world.events.push({ type: 'projectilesClashed', x: (p.x + other.x) / 2, y: (p.y + other.y) / 2 });
    if (!p.alive) return true;
  }
  return false;
}

function hitRival(world: FightWorld, p: FightProjectile): void {
  const rival = rivalOf(world, p.owner);
  const { radius, hit } = p.definition;
  if (!canBeHit(world, rival)) return;
  if (Math.abs(p.x - rival.x) > radius + BODY.halfWidth || p.y + radius < rival.y || p.y - radius > rival.y + BODY.height) return;
  p.alive = false;
  const owner = world.fighters[p.owner];
  // Ciò che cade dal cielo spinge comunque lontano da chi l'ha chiamato.
  const direction = Math.abs(p.vx) > 60 ? Math.sign(p.vx) : Math.sign(rival.x - owner.x) || owner.facing;
  applyHit(world, p.owner, hit, direction, p.x, p.y);
}
