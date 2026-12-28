import type { Obstacle } from '../../domain/scenery';
import { obstacleSprites, sprites } from './sprites';
import type { Ctx, ObstacleSprite, Sprite } from './sprites/sprite';
import { shadowless } from './sprites/sprite';

export interface Bitmap {
  readonly canvas: HTMLCanvasElement;
  readonly halfWidth: number;
  readonly halfHeight: number;
}

/** Disegna ogni sprite vettoriale una volta sola: durante il gioco si copiano solo immagini pronte. */
export class SpriteCache {
  private readonly bitmaps = new Map<string, Bitmap[]>();
  private readonly obstacles = new Map<Obstacle, Bitmap>();
  private scale = 1;

  /** `shadows: false` toglie l'ombra ai personaggi. */
  constructor(private readonly options: { readonly shadows: boolean } = { shadows: true }) {}

  setScale(scale: number): void {
    if (scale === this.scale) return;
    this.scale = scale;
    this.bitmaps.clear();
    this.obstacles.clear();
  }

  get(id: string, phase = 0, flash = false): Bitmap {
    const sprite = spriteById(id);
    const frame = Math.floor((phase - Math.floor(phase)) * sprite.frames) % sprite.frames;
    let list = this.bitmaps.get(id);
    if (!list) this.bitmaps.set(id, (list = []));
    const index = frame * 2 + (flash ? 1 : 0);
    return (list[index] ??= rasterize(this.scale, sprite.halfSize, sprite.halfSize, (ctx) => {
      if (!this.options.shadows) shadowless.add(ctx);
      ctx.save();
      sprite.paint(ctx, frame / sprite.frames);
      ctx.restore();
      if (!flash) return;
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(-sprite.halfSize, -sprite.halfSize, sprite.halfSize * 2, sprite.halfSize * 2);
    }));
  }

  getObstacle(o: Obstacle): Bitmap {
    let bitmap = this.obstacles.get(o);
    if (!bitmap) {
      const sprite = obstacleById(o.sprite);
      const w = o.shape === 'rect' ? o.width : o.radius * 2;
      const h = o.shape === 'rect' ? o.height : o.radius * 2;
      bitmap = rasterize(this.scale, w / 2 + sprite.margin, h / 2 + sprite.margin, (ctx) => sprite.paint(ctx, w, h));
      this.obstacles.set(o, bitmap);
    }
    return bitmap;
  }
}

export function spriteById(id: string): Sprite {
  const sprite = sprites[id];
  if (!sprite) throw new Error(`Sprite mancante: "${id}" (registralo in render/sprites/index.ts)`);
  return sprite;
}

export function obstacleById(id: string): ObstacleSprite {
  const sprite = obstacleSprites[id];
  if (!sprite) throw new Error(`Ostacolo mancante: "${id}" (registralo in render/sprites/index.ts)`);
  return sprite;
}

function rasterize(scale: number, halfWidth: number, halfHeight: number, paint: (ctx: Ctx) => void): Bitmap {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(halfWidth * 2 * scale);
  canvas.height = Math.ceil(halfHeight * 2 * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.translate(halfWidth, halfHeight);
  paint(ctx);
  return { canvas, halfWidth, halfHeight };
}

export function blit(ctx: Ctx, { canvas, halfWidth, halfHeight }: Bitmap, x: number, y: number, flip = false): void {
  if (!flip) {
    ctx.drawImage(canvas, x - halfWidth, y - halfHeight, halfWidth * 2, halfHeight * 2);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-1, 1);
  ctx.drawImage(canvas, -halfWidth, -halfHeight, halfWidth * 2, halfHeight * 2);
  ctx.restore();
}
