export interface Vec2 {
  x: number;
  y: number;
}

export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

export const distanceSq = (ax: number, ay: number, bx: number, by: number): number =>
  (ax - bx) ** 2 + (ay - by) ** 2;

/** Normalizza in-place; un vettore nullo resta nullo. */
export function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y);
  if (len > 0) {
    v.x /= len;
    v.y /= len;
  }
  return v;
}

/** Differenza fra due angoli, sempre in [0, PI]. */
export function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
}
