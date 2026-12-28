import type { Vec2 } from '../../../domain/math/vec2';
import { clamp } from '../../../domain/math/vec2';

/** Tutti vedono la stessa area di gioco, su telefono come su desktop: nessun vantaggio dallo schermo. */
const VISIBLE_AREA = 900 * 600;

export class Camera {
  x = 0;
  y = 0;
  /** Pixel CSS per unità di gioco. */
  scale = 1;
  viewWidth = 0;
  viewHeight = 0;

  resize(cssWidth: number, cssHeight: number): void {
    this.scale = Math.sqrt((cssWidth * cssHeight) / VISIBLE_AREA);
    this.viewWidth = cssWidth / this.scale;
    this.viewHeight = cssHeight / this.scale;
  }

  /** Centra il bersaglio senza mostrare troppo oltre il bordo della mappa. */
  follow(target: Vec2, mapWidth: number, mapHeight: number): void {
    this.x = axis(target.x, this.viewWidth, mapWidth);
    this.y = axis(target.y, this.viewHeight, mapHeight);
  }

  toScreen(world: Vec2): Vec2 {
    return { x: (world.x - this.x) * this.scale, y: (world.y - this.y) * this.scale };
  }
}

const EDGE = 60;

function axis(target: number, view: number, map: number): number {
  if (view >= map + EDGE * 2) return (map - view) / 2;
  return clamp(target - view / 2, -EDGE, map + EDGE - view);
}
