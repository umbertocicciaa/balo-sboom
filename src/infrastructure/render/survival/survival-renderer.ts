import type { RendererPort } from '../../../application/ports';
import type { Vec2 } from '../../../domain/math/vec2';
import type { Obstacle } from '../../../domain/scenery';
import { nextCost } from '../../../domain/survival/model/shop';
import type { GameEvent } from '../../../domain/survival/model/events';
import type { Flying } from '../../../domain/survival/model/entities';
import type { World } from '../../../domain/survival/model/world';
import { Camera } from './camera';
import { Effects } from '../effects';
import type { Bitmap } from '../sprite-cache';
import { blit, obstacleById, spriteById, SpriteCache } from '../sprite-cache';
import type { Ctx } from '../sprites/sprite';
import { INK, line } from '../sprites/sprite';
import type { CanvasSurface } from '../surface';
import { prefersReducedMotion } from '../surface';
import type { Theme } from '../themes';
import { createGround, themeById } from '../themes';
import { tierColors } from './weapon-tiers';
import { showSurvivalEvent } from './survival-effects';

interface Drawable {
  y: number;
  draw: () => void;
}

export class SurvivalRenderer implements RendererPort<World, GameEvent> {
  private readonly ctx: Ctx;
  private readonly camera = new Camera();
  private readonly cache = new SpriteCache();
  private readonly effects = new Effects(prefersReducedMotion);
  private readonly drawables: Drawable[] = [];
  private ground: { theme: Theme; pattern: CanvasPattern } | undefined;
  private walkTime = 0;
  private playerPosition: Vec2 = { x: 0, y: 0 };
  private hurt = 0;

  constructor(private readonly surface: CanvasSurface) {
    this.ctx = surface.ctx;
  }

  /** Posizione del giocatore in pixel CSS, per mirare col mouse. */
  playerOnScreen(): Vec2 {
    return this.camera.toScreen(this.playerPosition);
  }

  startMatch(world: World): void {
    this.effects.clear();
    this.walkTime = this.hurt = 0;
    const theme = themeById(world.map.theme);
    this.ground = { theme, pattern: createGround(this.ctx, theme) };
  }

  handle(event: GameEvent): void {
    if (event.type === 'playerHit') this.hurt = 0.35;
    showSurvivalEvent(this.effects, event);
  }

  render(world: World, alpha: number, frameTime: number): void {
    const { ctx, camera, surface } = this;
    const { player, map } = world;
    camera.resize(surface.width, surface.height);
    this.playerPosition = lerp(player, alpha);
    camera.follow(this.playerPosition, map.width, map.height);
    if (player.moving) this.walkTime += frameTime;

    const zoom = camera.scale * surface.pixelRatio;
    this.cache.setScale(zoom);
    const { shake } = this.effects;
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake;
    ctx.setTransform(zoom, 0, 0, zoom, (shakeX - camera.x) * zoom, (shakeY - camera.y) * zoom);

    this.drawGround(world);
    this.collectDrawables(world, alpha);
    this.drawables.sort((a, b) => a.y - b.y);
    for (const d of this.drawables) d.draw();
    for (const p of world.projectiles.active) this.drawFlying(p, p.definition.sprite, world.time, alpha);
    for (const h of world.hazards.active) this.drawFlying(h, h.definition.sprite, world.time, alpha, h.definition.radius);
    this.effects.draw(ctx, frameTime);
    this.hurt = Math.max(0, this.hurt - frameTime);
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
    drawables.push({ y: world.map.weaponBoxSpot.y, draw: () => this.drawWeaponBox(world) });
    for (const c of world.chests) {
      drawables.push({ y: c.y, draw: () => this.blit(this.cache.get('chest'), c.x, c.y + Math.sin(world.time * 4) * 3) });
    }
    for (const z of world.zombies.active) {
      const { x, y } = lerp(z, alpha);
      if (!this.isVisible(x, y, 100)) continue;
      drawables.push({
        y,
        draw: () => {
          const { definition, speed, age, id } = z;
          if (z.winding) this.drawDanger(x, y, definition.radius * 1.7, world.time);
          this.blit(this.cache.get(definition.sprite, age * (speed / 45) + id * 0.37, z.hitFlash > 0), x, y, x > world.player.x);
          if (z.hp < z.maxHp && definition.hp > 100) this.drawHealthBar(x, y - definition.radius * 2.4, definition.radius * 2, z.hp / z.maxHp);
        },
      });
    }
    drawables.push({ y: this.playerPosition.y, draw: () => this.drawPlayer(world) });
  }

  private drawWeaponBox({ map, weaponBox: box, rules, time }: World): void {
    const { ctx } = this;
    const { x, y } = map.weaponBoxSpot;
    if (!this.isVisible(x, y, 130)) return;
    this.blit(this.cache.get(box.phase === 'closed' ? 'weapon-box' : 'weapon-box-open'), x, y);
    if (box.phase === 'closed') return;
    const { weapons } = rules.weaponBox;
    // Mentre gira scorrono tutte le armi, sempre più piano, senza svelare quella estratta.
    const spin = Math.floor((rules.weaponBox.rollTime - box.remaining) * (5 + box.remaining * 3));
    const shown = box.phase === 'offering' ? box.weapon : weapons[spin % weapons.length]!;
    const color = box.phase === 'offering' ? tierColors[shown.tier] : '#ffffff';
    // Negli ultimi secondi lampeggia: sta per sparire.
    if (box.phase === 'offering' && box.remaining < 3 && Math.floor(time * 8) % 2 === 0) return;
    const top = y - 58 + Math.sin(time * 4) * 4;
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [dx, py] of [[-22, y - 8], [-40, top - 34], [40, top - 34], [22, y - 8]] as const) ctx.lineTo(x + dx, py);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(x, top);
    ctx.scale(1.7, 1.7);
    this.blit(this.cache.get(shown.weapon.projectile.sprite), 0, 0);
    ctx.restore();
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

  /** Con `danger` disegna sotto l'alone di ciò che va schivato, largo in proporzione al raggio indicato. */
  private drawFlying(body: Flying, sprite: string, time: number, alpha: number, danger = 0): void {
    const { ctx } = this;
    const { x, y } = lerp(body, alpha);
    if (!this.isVisible(x, y, 30)) return;
    if (danger > 0) this.drawDanger(x, y, danger * 1.7, time);
    ctx.save();
    ctx.translate(x, y);
    const { motion } = spriteById(sprite);
    if (motion === 'spin') ctx.rotate(time * 11 * (body.vx < 0 ? -1 : 1));
    else if (motion !== 'upright') ctx.rotate(Math.atan2(body.vy, body.vx));
    if (motion === 'flying' && body.vx < 0) ctx.scale(1, -1);
    this.blit(this.cache.get(sprite, time * 4), 0, 0);
    ctx.restore();
  }

  private drawDanger(x: number, y: number, radius: number, time: number): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.arc(x, y, radius * (1 + Math.sin(time * 18) * 0.08), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 60, 40, 0.3)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ff3c28';
    ctx.stroke();
  }

  private drawHealthBar(x: number, y: number, width: number, ratio: number): void {
    const { ctx } = this;
    ctx.fillStyle = INK;
    ctx.fillRect(x - width / 2 - 2, y - 2, width + 4, 10);
    ctx.fillStyle = '#e23e57';
    ctx.fillRect(x - width / 2, y, width * Math.max(0, ratio), 6);
  }

  private drawScreenOverlay(world: World): void {
    this.surface.toScreenSpace();
    const { player, machines, chests, coins, map, rules, weaponBox } = world;
    const boxUseful = !player.boxWeapon && weaponBox.phase === 'closed' && coins >= rules.weaponBox.cost;
    this.drawArrow(chests, '#ffc42e', 0.32);
    const affordable = machines.filter(({ perk }) => coins >= (nextCost(player, perk) ?? Infinity));
    this.drawArrow(affordable, '#9bd13c', 0.4);
    if (boxUseful) this.drawArrow([map.weaponBoxSpot], '#4fb3ff', 0.48);
    if (this.hurt > 0) this.surface.tint(`rgba(226, 62, 87, ${this.hurt * 0.7})`);
  }

  /** Freccia verso l'obiettivo più vicino, se non è già visibile. Gialla: chest. Verde: un acquisto alla tua portata. Azzurra: la cassa delle armi. */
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

  private blit(bitmap: Bitmap, x: number, y: number, flip = false): void {
    blit(this.ctx, bitmap, x, y, flip);
  }

  private isVisible(x: number, y: number, margin: number): boolean {
    const { camera } = this;
    return x > camera.x - margin && y > camera.y - margin && x < camera.x + camera.viewWidth + margin && y < camera.y + camera.viewHeight + margin;
  }
}

const lerp = (e: { x: number; y: number; prevX: number; prevY: number }, t: number): Vec2 => ({
  x: e.prevX + (e.x - e.prevX) * t,
  y: e.prevY + (e.y - e.prevY) * t,
});
