import type { RendererPort } from '../../application/ports';
import type { Vec2 } from '../../domain/math/vec2';
import type { Obstacle } from '../../domain/model/definitions';
import { nextCost } from '../../domain/model/shop';
import type { GameEvent } from '../../domain/model/events';
import type { World } from '../../domain/model/world';
import { Camera } from './camera';
import { Effects } from './effects';
import type { Bitmap } from './sprite-cache';
import { obstacleById, spriteById, SpriteCache } from './sprite-cache';
import type { Ctx } from './sprites/sprite';
import { INK, line } from './sprites/sprite';
import type { Theme } from './themes';
import { themes, TILE } from './themes';

/** Limiti che tengono fluido il gioco e fresca la batteria anche su schermi molto densi. */
const MAX_PIXEL_RATIO = 2;
const MAX_PIXELS = 2_600_000;

interface Drawable {
  y: number;
  draw: () => void;
}

export class CanvasRenderer implements RendererPort {
  private readonly ctx: Ctx;
  private readonly camera = new Camera();
  private readonly cache = new SpriteCache();
  private readonly effects = new Effects(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  private readonly drawables: Drawable[] = [];
  private pixelRatio = 1;
  private ground: { theme: Theme; pattern: CanvasPattern } | undefined;
  private walkTime = 0;
  private playerPosition: Vec2 = { x: 0, y: 0 };

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.resize();
  }

  resize(): void {
    const width = Math.max(1, this.canvas.clientWidth);
    const height = Math.max(1, this.canvas.clientHeight);
    this.pixelRatio = Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO, Math.sqrt(MAX_PIXELS / (width * height)));
    this.canvas.width = Math.round(width * this.pixelRatio);
    this.canvas.height = Math.round(height * this.pixelRatio);
    this.camera.resize(width, height);
    this.cache.setScale(this.camera.scale * this.pixelRatio);
  }

  /** Posizione del giocatore in pixel CSS, per mirare col mouse. */
  playerOnScreen(): Vec2 {
    return this.camera.toScreen(this.playerPosition);
  }

  startMatch(world: World): void {
    this.effects.clear();
    this.walkTime = 0;
    const theme = themes[world.map.theme];
    if (!theme) throw new Error(`Tema mancante: "${world.map.theme}" (registralo in render/themes.ts)`);
    this.ground = { theme, pattern: this.createGround(theme) };
  }

  handle(event: GameEvent): void {
    this.effects.handle(event);
  }

  render(world: World, alpha: number, frameTime: number): void {
    const { ctx, camera } = this;
    const { player, map } = world;
    this.playerPosition = lerp(player, alpha);
    camera.follow(this.playerPosition, map.width, map.height);
    if (player.moving) this.walkTime += frameTime;

    const zoom = camera.scale * this.pixelRatio;
    const { shake } = this.effects;
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake;
    ctx.setTransform(zoom, 0, 0, zoom, (shakeX - camera.x) * zoom, (shakeY - camera.y) * zoom);

    this.drawGround(world);
    this.collectDrawables(world, alpha);
    this.drawables.sort((a, b) => a.y - b.y);
    for (const d of this.drawables) d.draw();
    this.drawProjectiles(world, alpha);
    this.effects.draw(ctx, frameTime);
    this.drawScreenOverlay(world);
  }

  private drawGround({ map }: World): void {
    const { ctx, camera, ground } = this;
    if (!ground) return;
    ctx.fillStyle = ground.theme.outside;
    ctx.fillRect(camera.x - 20, camera.y - 20, camera.viewWidth + 40, camera.viewHeight + 40);
    ctx.fillStyle = ground.pattern;
    ctx.fillRect(0, 0, map.width, map.height);
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK;
    ctx.strokeRect(-5, -5, map.width + 10, map.height + 10);
    for (const d of map.decorations ?? []) this.drawObstacle(d);
    for (const o of map.obstacles) if (obstacleById(o.sprite).flat) this.drawObstacle(o);
  }

  private collectDrawables(world: World, alpha: number): void {
    const { drawables } = this;
    drawables.length = 0;
    for (const o of world.map.obstacles) {
      if (!obstacleById(o.sprite).flat) drawables.push({ y: o.y, draw: () => this.drawObstacle(o) });
    }
    for (const m of world.machines) {
      drawables.push({ y: m.y, draw: () => this.blit(this.cache.get(m.perk.sprite), m.x, m.y) });
    }
    for (const c of world.chests) {
      drawables.push({ y: c.y, draw: () => this.blit(this.cache.get('chest'), c.x, c.y + Math.sin(world.time * 4) * 3) });
    }
    for (const z of world.zombies.active) {
      const { x, y } = lerp(z, alpha);
      if (!this.isVisible(x, y, 100)) continue;
      drawables.push({
        y,
        draw: () => {
          const { definition, age, id } = z;
          this.blit(this.cache.get(definition.sprite, age * (definition.speed / 45) + id * 0.37, z.hitFlash > 0), x, y, x > world.player.x);
          if (z.hp < z.maxHp && definition.hp > 100) this.drawHealthBar(x, y - definition.radius * 2.4, definition.radius * 2, z.hp / z.maxHp);
        },
      });
    }
    drawables.push({ y: this.playerPosition.y, draw: () => this.drawPlayer(world) });
  }

  private drawPlayer({ player, time }: World): void {
    const { x, y } = this.playerPosition;
    const { ctx } = this;
    const facesLeft = Math.cos(player.aimAngle) < 0;
    if (player.hp <= 0) {
      ctx.save();
      ctx.translate(x, y + 10);
      ctx.rotate(-Math.PI / 2);
      this.blit(this.cache.get(player.character.sprite), 0, 0);
      ctx.restore();
      return;
    }
    // Lampeggia finché è invulnerabile.
    ctx.globalAlpha = player.invulnerable > 0 && Math.floor(time * 16) % 2 === 0 ? 0.45 : 1;
    this.blit(this.cache.get(player.character.sprite, player.moving ? this.walkTime * 2.4 : 0), x, y, facesLeft);
    ctx.globalAlpha = 1;
  }

  private drawProjectiles({ projectiles, time }: World, alpha: number): void {
    const { ctx } = this;
    for (const p of projectiles.active) {
      const { x, y } = lerp(p, alpha);
      if (!this.isVisible(x, y, 30)) continue;
      ctx.save();
      ctx.translate(x, y);
      const { motion } = spriteById(p.definition.sprite);
      if (motion === 'spin') ctx.rotate(time * 11 * (p.vx < 0 ? -1 : 1));
      else if (motion !== 'upright') ctx.rotate(Math.atan2(p.vy, p.vx));
      if (motion === 'flying' && p.vx < 0) ctx.scale(1, -1);
      this.blit(this.cache.get(p.definition.sprite, time * 4), 0, 0);
      ctx.restore();
    }
  }

  private drawHealthBar(x: number, y: number, width: number, ratio: number): void {
    const { ctx } = this;
    ctx.fillStyle = INK;
    ctx.fillRect(x - width / 2 - 2, y - 2, width + 4, 10);
    ctx.fillStyle = '#e23e57';
    ctx.fillRect(x - width / 2, y, width * Math.max(0, ratio), 6);
  }

  private drawScreenOverlay(world: World): void {
    const { ctx, canvas, effects, pixelRatio } = this;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const { player, machines, chests, coins } = world;
    this.drawArrow(chests, '#ffc42e', 0.32);
    this.drawArrow(machines.filter(({ perk }) => coins >= (nextCost(player, perk) ?? Infinity)), '#9bd13c', 0.4);
    if (effects.hurt > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(226, 62, 87, ${effects.hurt * 0.7})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  /** Freccia verso l'obiettivo più vicino, se non è già visibile. Gialla: chest. Verde: un acquisto alla tua portata. */
  private drawArrow(targets: readonly Vec2[], color: string, distance: number): void {
    const { ctx, camera } = this;
    const from = this.playerPosition;
    let nearest: Vec2 | undefined;
    let best = Infinity;
    for (const c of targets) {
      const d = Math.hypot(c.x - from.x, c.y - from.y);
      if (d < best) [best, nearest] = [d, c];
    }
    if (!nearest || this.isVisible(nearest.x, nearest.y, -10)) return;
    const start = camera.toScreen(from);
    const angle = Math.atan2(nearest.y - from.y, nearest.x - from.x);
    const reach = Math.min(camera.viewWidth, camera.viewHeight) * camera.scale * distance;
    ctx.save();
    ctx.translate(start.x + Math.cos(angle) * reach, start.y + Math.sin(angle) * reach);
    ctx.rotate(angle);
    line(ctx, 11, INK, -9, -11, 5, 0, -9, 11);
    line(ctx, 6, color, -9, -11, 5, 0, -9, 11);
    ctx.restore();
  }

  private drawObstacle(o: Obstacle): void {
    const halfExtent = (o.shape === 'rect' ? Math.max(o.width, o.height) / 2 : o.radius) + obstacleById(o.sprite).margin;
    if (this.isVisible(o.x, o.y, halfExtent)) this.blit(this.cache.getObstacle(o), o.x, o.y);
  }

  private blit({ canvas, halfWidth, halfHeight }: Bitmap, x: number, y: number, flip = false): void {
    const { ctx } = this;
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

  private isVisible(x: number, y: number, margin: number): boolean {
    const { camera } = this;
    return x > camera.x - margin && y > camera.y - margin && x < camera.x + camera.viewWidth + margin && y < camera.y + camera.viewHeight + margin;
  }

  private createGround(theme: Theme): CanvasPattern {
    const tile = document.createElement('canvas');
    tile.width = tile.height = TILE;
    const ctx = tile.getContext('2d')!;
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, 0, TILE, TILE);
    theme.paint(ctx);
    return this.ctx.createPattern(tile, 'repeat')!;
  }
}

const lerp = (e: { x: number; y: number; prevX: number; prevY: number }, t: number): Vec2 => ({
  x: e.prevX + (e.x - e.prevX) * t,
  y: e.prevY + (e.y - e.prevY) * t,
});
