import type { MapDefinition } from '../model/definitions';
import type { Flying } from '../model/entities';

/** Fa volare un oggetto per un passo; muore quando scade o esce dalla mappa. */
export function advance(map: MapDefinition, body: Flying, dt: number): void {
  body.prevX = body.x;
  body.prevY = body.y;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  body.remaining -= dt;
  if (body.remaining <= 0 || body.x < 0 || body.y < 0 || body.x > map.width || body.y > map.height) body.alive = false;
}
