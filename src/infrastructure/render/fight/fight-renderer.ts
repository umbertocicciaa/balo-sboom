import type { RendererPort } from '../../../application/ports';
import type { FightEvent } from '../../../domain/fight/model/events';
import type { Fighter, FightProjectile } from '../../../domain/fight/model/fighter';
import type { FightWorld } from '../../../domain/fight/model/world';
import { ArenaPainter } from '../arena-painter';
import { Effects } from '../effects';
import { blit, spriteById, SpriteCache } from '../sprite-cache';
import type { Ctx } from '../sprites/sprite';
import { box, ellipse, INK, ink, line } from '../sprites/sprite';
import type { CanvasSurface } from '../surface';
import { prefersReducedMotion } from '../surface';
import { FightCamera } from './fight-camera';
import { showFightEvent } from './fight-effects';
import { defaultOutfit, outfits } from './gloves';
import type { Limb } from './poses';
import { poseOf } from './poses';

/** Quanto sono ingranditi i personaggi rispetto al loro disegno, e dove hanno i piedi. */
const BODY_SCALE = 1.9;
const FEET = 25;
/** Tetto alla risoluzione dei disegni preparati, per non occupare troppa memoria sugli schermi grandi. */
const MAX_CACHE_SCALE = 5;

export class FightRenderer implements RendererPort<FightWorld, FightEvent> {
  private readonly ctx: Ctx;
  private readonly camera = new FightCamera();
  private readonly bodies = new SpriteCache({ shadows: false });
  private readonly scenery = new SpriteCache();
  private readonly effects = new Effects(prefersReducedMotion);
  private arena: ArenaPainter | undefined;
  /** Tempo per le animazioni, che continuano anche quando il mondo è fermo per un colpo. */
  private clock = 0;

  constructor(private readonly surface: CanvasSurface) {
    this.ctx = surface.ctx;
  }

  startMatch(world: FightWorld): void {
    this.effects.clear();
    this.camera.reset();
    this.arena = new ArenaPainter(this.ctx, world.arena);
  }

  handle(event: FightEvent): void {
    if (event.type === 'roundStarted') this.camera.reset();
    showFightEvent(this.effects, event);
  }

  render(world: FightWorld, alpha: number, frameTime: number): void {
    const { ctx, camera, surface } = this;
    const { width, height, pixelRatio } = surface;
    const [a, b] = world.fighters;
    this.clock += frameTime;

    const caster = world.freeze > 0.1 ? world.fighters.find((f) => f.move?.pose === 'super') : undefined;
    camera.follow(lerpX(a, alpha), lerpX(b, alpha), caster?.x, world.arena.width, width, height, frameTime);
    const sharpness = FightCamera.maxScale(width, height) * pixelRatio;
    this.bodies.setScale(Math.min(MAX_CACHE_SCALE, sharpness * BODY_SCALE));
    this.scenery.setScale(Math.min(MAX_CACHE_SCALE, sharpness));

    const zoom = camera.scale * pixelRatio;
    const { shake } = this.effects;
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake;
    const toWorld = (): void => ctx.setTransform(zoom, 0, 0, zoom, (shakeX - camera.left) * zoom, (shakeY - camera.top) * zoom);
    toWorld();
    this.arena?.draw(camera, this.scenery);
    if (caster) {
      surface.tint('rgba(29, 26, 43, 0.6)');
      toWorld();
    }

    for (const f of world.fighters) this.drawShadow(f, alpha);
    // Chi attacca sta davanti, così il colpo si vede sempre.
    const order = a.state === 'attack' ? [b, a] : [a, b];
    for (const f of order) this.drawFighter(world, f, alpha);
    for (const p of world.projectiles.active) this.drawProjectile(p, alpha);
    this.effects.draw(ctx, frameTime);
  }

  private drawShadow(f: Fighter, alpha: number): void {
    const height = f.prevY + (f.y - f.prevY) * alpha;
    const size = Math.max(0.45, 1 - height / 420);
    ellipse(this.ctx, lerpX(f, alpha), 2, 36 * size, 9 * size);
    this.ctx.fillStyle = 'rgba(20, 16, 40, 0.3)';
    this.ctx.fill();
  }

  private drawFighter(world: FightWorld, f: Fighter, alpha: number): void {
    const { ctx, clock } = this;
    const pose = poseOf(f, clock);
    const { sprite } = f.definition;
    const walking = f.state === 'free' && f.y <= 0 && Math.abs(f.vx) > 20;
    const y = -(f.prevY + (f.y - f.prevY) * alpha);
    const powered = f.charging || f.move?.pose === 'super';

    ctx.save();
    ctx.translate(lerpX(f, alpha), y);
    if (powered) this.drawAura(f.move ? '#ff8a3c' : '#ffd84a');
    else if (f.energy >= world.rules.maxEnergy && f.state !== 'ko') this.drawAura('#ffd84a', 0.35);
    ctx.scale(f.facing, 1);
    ctx.translate(pose.dx, pose.dy);
    ctx.rotate(pose.rotation);
    ctx.scale(pose.scaleX, pose.scaleY);
    // Lampeggia finché è protetto.
    if (f.invulnerable > 0 && f.state === 'free' && Math.floor(clock * 16) % 2 === 0) ctx.globalAlpha = 0.5;
    const flash = f.state === 'stun' && f.stateTime < 0.05;
    ctx.save();
    ctx.scale(BODY_SCALE, BODY_SCALE);
    blit(ctx, this.bodies.get(sprite, walking ? clock * 2.2 : 0, flash), 0, -FEET);
    ctx.restore();
    const outfit = outfits[sprite] ?? defaultOutfit;
    for (const limb of pose.limbs) this.drawLimb(limb, outfit[limb.kind]);
    ctx.restore();
  }

  private drawLimb({ kind, from, to, size }: Limb, color: string): void {
    const { ctx } = this;
    line(ctx, size * 0.95, INK, ...from, ...to);
    line(ctx, size * 0.5, color, ...from, ...to);
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    ctx.save();
    ctx.translate(...to);
    ctx.rotate(angle);
    if (kind === 'glove') {
      box(ctx, -size * 1.05, -size * 0.6, size * 0.6, size * 1.2, 3);
      ink(ctx, '#ffffff', 2.5);
      ellipse(ctx, 0, 0, size, size * 0.9);
      ink(ctx, color, 3);
      ellipse(ctx, size * 0.1, -size * 0.55, size * 0.45, size * 0.3);
      ink(ctx, color, 2.5);
    } else {
      box(ctx, -size * 0.9, -size * 0.6, size * 1.2, size * 1.2, 5);
      ink(ctx, color, 3);
      box(ctx, -size * 0.1, -size * 1.35, size * 0.95, size * 1.95, 7);
      ink(ctx, color, 3);
    }
    ctx.restore();
  }

  /** L'energia che divampa attorno a chi si concentra. */
  private drawAura(color: string, strength = 1): void {
    const { ctx, clock } = this;
    const flames = 9;
    for (const [size, alpha] of [[1.2, 0.4], [1, 0.65]] as const) {
      ctx.globalAlpha = alpha * strength;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-40 * size, 6);
      for (let i = 0; i < flames; i++) {
        const tip = Math.PI * (1 - (i + 0.5) / flames);
        const valley = Math.PI * (1 - (i + 1) / flames);
        const height = 1.3 + 0.14 * Math.sin(clock * 24 + i * 2.4);
        ctx.quadraticCurveTo(Math.cos(tip) * 58 * size, -Math.sin(tip) * 108 * size, Math.cos(tip) * 54 * size * height, -Math.sin(tip) * 112 * size * height - 6);
        ctx.quadraticCurveTo(Math.cos(tip) * 58 * size, -Math.sin(tip) * 108 * size, Math.cos(valley) * 54 * size, -Math.sin(valley) * 104 * size + 6);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawProjectile(p: FightProjectile, alpha: number): void {
    const { ctx, clock } = this;
    const { sprite, scale } = p.definition;
    const { motion } = spriteById(sprite);
    const x = lerpX(p, alpha);
    const y = -(p.prevY + (p.y - p.prevY) * alpha);
    ctx.save();
    ctx.translate(x, y);
    if (motion === 'spin') ctx.rotate(clock * 11 * (p.vx < 0 ? -1 : 1));
    else if (motion !== 'upright') ctx.rotate(Math.atan2(-p.vy, p.vx));
    if (motion === 'flying' && p.vx < 0) ctx.scale(1, -1);
    ctx.scale(scale, scale);
    blit(ctx, this.bodies.get(sprite, clock * 4), 0, 0);
    ctx.restore();
  }
}

const lerpX = (e: { readonly x: number; readonly prevX: number }, alpha: number): number => e.prevX + (e.x - e.prevX) * alpha;
