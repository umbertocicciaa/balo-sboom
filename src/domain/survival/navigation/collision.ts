import type { Obstacle } from '../../scenery';
import type { MapDefinition } from '../model/definitions';
import type { Vec2 } from '../../math/vec2';
import { clamp } from '../../math/vec2';

export interface Contact {
  /** Direzione (unitaria) per uscire dall'ostacolo. */
  nx: number;
  ny: number;
  depth: number;
}

/** Calcola il contatto cerchio-ostacolo in `out`; restituisce false se non si toccano. */
export function circleVsObstacle(o: Obstacle, x: number, y: number, radius: number, out: Contact): boolean {
  if (o.shape === 'circle') {
    const dx = x - o.x;
    const dy = y - o.y;
    const reach = o.radius + radius;
    const d2 = dx * dx + dy * dy;
    if (d2 >= reach * reach) return false;
    const d = Math.sqrt(d2);
    out.nx = d > 0 ? dx / d : 1;
    out.ny = d > 0 ? dy / d : 0;
    out.depth = reach - d;
    return true;
  }
  const hw = o.width / 2;
  const hh = o.height / 2;
  const dx = x - clamp(x, o.x - hw, o.x + hw);
  const dy = y - clamp(y, o.y - hh, o.y + hh);
  const d2 = dx * dx + dy * dy;
  if (d2 >= radius * radius) return false;
  if (d2 > 0) {
    const d = Math.sqrt(d2);
    out.nx = dx / d;
    out.ny = dy / d;
    out.depth = radius - d;
    return true;
  }
  // Centro dentro al rettangolo: si esce dal lato più vicino.
  const px = hw - Math.abs(x - o.x);
  const py = hh - Math.abs(y - o.y);
  if (px < py) {
    out.nx = x < o.x ? -1 : 1;
    out.ny = 0;
    out.depth = px + radius;
  } else {
    out.nx = 0;
    out.ny = y < o.y ? -1 : 1;
    out.depth = py + radius;
  }
  return true;
}

/** Chi vola passa sopra agli ostacoli bassi, chi cammina no. */
export type Travel = 'walking' | 'flying';

const contact: Contact = { nx: 0, ny: 0, depth: 0 };

/** Tiene il corpo dentro la mappa e fuori dagli ostacoli. */
export function resolveAgainstMap(map: MapDefinition, body: Vec2, radius: number): void {
  for (const o of map.obstacles) {
    if (circleVsObstacle(o, body.x, body.y, radius, contact)) {
      body.x += contact.nx * contact.depth;
      body.y += contact.ny * contact.depth;
    }
  }
  body.x = clamp(body.x, radius, map.width - radius);
  body.y = clamp(body.y, radius, map.height - radius);
}

export function touchesObstacle(map: MapDefinition, x: number, y: number, radius: number, travel: Travel = 'walking'): boolean {
  return map.obstacles.some((o) => !(o.low && travel === 'flying') && circleVsObstacle(o, x, y, radius, contact));
}

export function isFree(map: MapDefinition, x: number, y: number, radius: number): boolean {
  if (x < radius || y < radius || x > map.width - radius || y > map.height - radius) return false;
  return !touchesObstacle(map, x, y, radius);
}

/** Vero se un corpo di raggio `radius` può andare dritto da A a B. */
export function hasClearPath(map: MapDefinition, a: Vec2, b: Vec2, radius: number, travel: Travel = 'walking'): boolean {
  for (const o of map.obstacles) {
    if (o.low && travel === 'flying') continue;
    if (o.shape === 'circle' ? segmentHitsCircle(a, b, o, o.radius + radius) : segmentHitsRect(a, b, o, o.width / 2 + radius, o.height / 2 + radius)) return false;
  }
  return true;
}

function segmentHitsCircle(a: Vec2, b: Vec2, c: Vec2, r: number): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? clamp(((c.x - a.x) * dx + (c.y - a.y) * dy) / len2, 0, 1) : 0;
  return (a.x + dx * t - c.x) ** 2 + (a.y + dy * t - c.y) ** 2 < r * r;
}

function segmentHitsRect(a: Vec2, b: Vec2, c: Vec2, hw: number, hh: number): boolean {
  let t0 = 0;
  let t1 = 1;
  for (const axis of ['x', 'y'] as const) {
    const half = axis === 'x' ? hw : hh;
    const d = b[axis] - a[axis];
    const lo = c[axis] - half - a[axis];
    const hi = c[axis] + half - a[axis];
    if (d === 0) {
      if (lo >= 0 || hi <= 0) return false;
      continue;
    }
    t0 = Math.max(t0, Math.min(lo / d, hi / d));
    t1 = Math.min(t1, Math.max(lo / d, hi / d));
    if (t0 >= t1) return false;
  }
  return true;
}
