import type { RendererPort } from '../../../application/ports';
import type { BattleStage } from '../../../application/turns/stage';
import type { MoveDefinition } from '../../../domain/turns/model/definitions';
import type { Side, TurnEvent } from '../../../domain/turns/model/events';
import { ArenaPainter } from '../arena-painter';
import { Effects } from '../effects';
import { blit, spriteById, SpriteCache } from '../sprite-cache';
import type { Ctx } from '../sprites/sprite';
import { ellipse } from '../sprites/sprite';
import type { CanvasSurface } from '../surface';
import { prefersReducedMotion } from '../surface';
import type { Acting } from './acting';
import { gestureFor, place } from './acting';
import { showTurnEvent } from './turn-effects';
import { frameArena } from './turns-camera';

const FEET = 25;
const MAX_CACHE_SCALE = 5;
/** Chi gioca sta davanti, più vicino e più grande; il rivale più in fondo. */
const SPOTS = [
  { x: -108, y: 26, scale: 2.05, towards: 1 },
  { x: 108, y: -34, scale: 1.75, towards: -1 },
] as const;

/** Un oggetto lanciato: parte e arriva sempre dentro alla durata della mossa. */
interface Missile {
  readonly sprite: string;
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly arc: number;
  readonly delay: number;
  time: number;
}

const FLIGHT = 0.42;

export class TurnsRenderer implements RendererPort<BattleStage, TurnEvent> {
  private readonly ctx: Ctx;
  private readonly bodies = new SpriteCache({ shadows: false });
  private readonly scenery = new SpriteCache();
  private readonly effects = new Effects(prefersReducedMotion);
  private arena: ArenaPainter | undefined;
  private center = 0;
  private acting: readonly [Acting, Acting] = [rest(), rest()];
  private missiles: Missile[] = [];
  private clock = 0;

  constructor(private readonly surface: CanvasSurface) {
    this.ctx = surface.ctx;
  }

  startMatch(stage: BattleStage): void {
    this.effects.clear();
    this.missiles = [];
    this.acting = [rest(), rest()];
    this.arena = new ArenaPainter(this.ctx, stage.arena);
    this.center = stage.arena.width / 2;
  }

  handle(event: TurnEvent): void {
    const gesture = gestureFor(event);
    if (gesture && 'side' in event) Object.assign(this.acting[event.side], { gesture, time: 0 });
    if (event.type === 'moveUsed') this.launch(event.side, event.move);
    if ('side' in event) showTurnEvent(this.effects, event, this.chestOf(event.side));
  }

  render(stage: BattleStage, _alpha: number, frameTime: number): void {
    const { ctx, surface } = this;
    const { width, height, pixelRatio } = surface;
    this.clock += frameTime;
    const view = frameArena(this.center, width, height);
    const zoom = view.scale * pixelRatio;
    this.bodies.setScale(Math.min(MAX_CACHE_SCALE, zoom * SPOTS[0].scale));
    this.scenery.setScale(Math.min(MAX_CACHE_SCALE, zoom));

    const { shake } = this.effects;
    const shakeX = (Math.random() - 0.5) * shake;
    const shakeY = (Math.random() - 0.5) * shake;
    ctx.setTransform(zoom, 0, 0, zoom, (shakeX - view.left) * zoom, (shakeY - view.top) * zoom);
    this.arena?.draw(view, this.scenery);
    for (const side of [1, 0] as const) this.drawCreature(stage, side, frameTime);
    this.drawMissiles(frameTime);
    this.effects.draw(ctx, frameTime);
  }

  private drawCreature(stage: BattleStage, side: Side, frameTime: number): void {
    const { ctx, clock } = this;
    const creature = stage.activeOf(side);
    const acting = this.acting[side];
    acting.time += frameTime;
    if (!creature) return;
    const { x, y, scale, towards } = SPOTS[side];
    const { dx, dy, rotation, squash, alpha } = place(acting, clock, towards, SPOTS[1].x - SPOTS[0].x);
    if (alpha <= 0) return;

    const left = this.center + x;
    const lift = Math.max(0.5, 1 + dy / 260);
    ellipse(ctx, left + dx, y + 2, 34 * lift, 9 * lift);
    ctx.fillStyle = `rgba(20, 16, 40, ${0.3 * alpha})`;
    ctx.fill();

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(left + dx, y + dy);
    ctx.rotate(rotation);
    ctx.scale(scale * towards * (2 - squash), scale * squash);
    const moving = acting.gesture === 'charge' && acting.time < 0.75;
    blit(ctx, this.bodies.get(creature.sprite, moving ? clock * 3 : 0), 0, -FEET);
    ctx.restore();
    if (creature.status && acting.gesture !== 'faint') this.drawStatus(creature.status === 'dazed' ? '💫' : '🫧', left + dx, y - 62 * scale);
  }

  /** Il simbolo dello stato gira sopra alla testa. */
  private drawStatus(icon: string, x: number, y: number): void {
    const { ctx, clock } = this;
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    for (const offset of [0, Math.PI]) ctx.fillText(icon, x + Math.cos(clock * 3 + offset) * 24, y + Math.sin(clock * 3 + offset) * 7);
  }

  private launch(side: Side, { animation, sprite }: MoveDefinition): void {
    if (animation !== 'throw' && animation !== 'storm') return;
    const from = this.chestOf(side);
    const to = this.chestOf(side === 0 ? 1 : 0);
    if (animation === 'throw') {
      this.missiles.push({ sprite, from, to, arc: 26, delay: 0.2, time: 0 });
      return;
    }
    // Una raffica che piove da sopra alla testa di chi la lancia.
    for (let i = 0; i < 7; i++) {
      this.missiles.push({ sprite, from: [from[0] + (i - 3) * 16, from[1] - 50 - (i % 2) * 22], to: [to[0] + (i - 3) * 9, to[1] + ((i * 5) % 3) * 12 - 12], arc: 60, delay: 0.25 + i * 0.05, time: 0 });
    }
  }

  private drawMissiles(frameTime: number): void {
    const { ctx, clock } = this;
    this.missiles = this.missiles.filter((m) => m.time < m.delay + FLIGHT);
    for (const m of this.missiles) {
      m.time += frameTime;
      const t = (m.time - m.delay) / FLIGHT;
      if (t < 0 || t > 1) continue;
      const forward = m.to[0] > m.from[0];
      ctx.save();
      ctx.translate(m.from[0] + (m.to[0] - m.from[0]) * t, m.from[1] + (m.to[1] - m.from[1]) * t - Math.sin(t * Math.PI) * m.arc);
      const { motion } = spriteById(m.sprite);
      if (motion === 'spin') ctx.rotate(clock * 11 * (forward ? 1 : -1));
      else if (motion !== 'upright' && !forward) ctx.scale(-1, 1);
      ctx.scale(1.5, 1.5);
      blit(ctx, this.bodies.get(m.sprite, clock * 4), 0, 0);
      ctx.restore();
    }
  }

  /** Il centro del corpo di chi è in campo. */
  private chestOf(side: Side): readonly [number, number] {
    const { x, y, scale } = SPOTS[side];
    return [this.center + x, y - 30 * scale];
  }
}

const rest = (): Acting => ({ gesture: 'idle', time: 0 });
