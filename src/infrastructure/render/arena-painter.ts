import type { ArenaDefinition } from '../../domain/scenery';
import type { SpriteCache } from './sprite-cache';
import { blit, obstacleById } from './sprite-cache';
import type { Ctx } from './sprites/sprite';
import { INK, line } from './sprites/sprite';
import { createGround, themeById } from './themes';

/** Cosa si inquadra, in unità di gioco. Il terreno è a `y` 0, l'asse punta in basso. */
export interface ArenaView {
  readonly left: number;
  readonly top: number;
  readonly viewWidth: number;
  readonly viewHeight: number;
}

/** Quanto sta in alto l'orizzonte rispetto alla linea di lotta: il terreno si vede di scorcio. */
const HORIZON = 74;
const FAR_LAND = 26;
/** Il terreno visto quasi di taglio. */
const FLATTEN = 0.42;

/** Cielo, orizzonte, sfondo e terreno. Ciò che è lontano scorre più piano. */
export class ArenaPainter {
  private readonly ground: CanvasPattern;

  constructor(private readonly ctx: Ctx, private readonly arena: ArenaDefinition) {
    this.ground = createGround(ctx, themeById(arena.theme));
  }

  draw(camera: ArenaView, cache: SpriteCache): void {
    const { ctx, arena } = this;
    // Un bordo in più copre lo scossone dello schermo.
    const left = camera.left - 30;
    const width = camera.viewWidth + 60;
    const top = camera.top - 30;
    const bottom = camera.top + camera.viewHeight + 30;

    const sky = ctx.createLinearGradient(0, Math.min(top, -500), 0, -HORIZON);
    sky.addColorStop(0, arena.sky[0]);
    sky.addColorStop(1, arena.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(left, top, width, -HORIZON - top);
    ctx.fillStyle = arena.horizon;
    ctx.fillRect(left, -HORIZON - FAR_LAND, width, FAR_LAND + 2);
    line(ctx, 3, INK, left, -HORIZON - FAR_LAND, left + width, -HORIZON - FAR_LAND);

    ctx.save();
    ctx.scale(1, FLATTEN);
    ctx.fillStyle = this.ground;
    ctx.fillRect(left, -HORIZON / FLATTEN, width, (bottom + HORIZON) / FLATTEN);
    ctx.restore();
    line(ctx, 3, INK, left, -HORIZON, left + width, -HORIZON);

    const center = camera.left + camera.viewWidth / 2;
    for (const { obstacle, depth } of arena.props) {
      // depth 0 resta quasi fermo rispetto allo schermo, 1 si muove col terreno.
      const parallax = 0.45 + 0.55 * depth;
      const x = center + (obstacle.x - arena.width / 2) - (center - arena.width / 2) * parallax;
      const halfWidth = (obstacle.shape === 'rect' ? obstacle.width / 2 : obstacle.radius) + obstacleById(obstacle.sprite).margin;
      if (x + halfWidth < left || x - halfWidth > left + width) continue;
      blit(ctx, cache.getObstacle(obstacle), x, -HORIZON + depth * (HORIZON - 34));
    }
  }
}
