import type { Ctx } from './sprites/sprite';
import { INK } from './sprites/sprite';

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; duration: number; size: number; color: string;
}
interface Ring { x: number; y: number; life: number; duration: number; radius: number; color: string }
interface Word { x: number; y: number; life: number; text: string; tilt: number; size: number; color: string }

const MAX_PARTICLES = 220;

/** Effetti puramente estetici: non influenzano mai la partita, quindi qui Math.random va bene. */
export class Effects {
  private readonly particles: Particle[] = [];
  private readonly rings: Ring[] = [];
  private readonly words: Word[] = [];
  private nextParticle = 0;
  shake = 0;

  constructor(private readonly reducedMotion: () => boolean) {}

  clear(): void {
    this.particles.length = this.rings.length = this.words.length = 0;
    this.nextParticle = this.shake = 0;
  }

  particle(x: number, y: number, angle: number, speed: number, size: number, color: string, duration = 0.5): void {
    const p = { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: duration, duration, size, color };
    // Raggiunto il limite si sovrascrivono le particelle più vecchie.
    const slot = this.particles[this.nextParticle];
    if (slot) Object.assign(slot, p);
    else this.particles.push(p);
    this.nextParticle = (this.nextParticle + 1) % MAX_PARTICLES;
  }

  burst(x: number, y: number, count: number, color: string, speed: number): void {
    for (let i = 0; i < count; i++) {
      this.particle(x, y, Math.random() * Math.PI * 2, speed * (0.4 + Math.random() * 0.6), 3 + Math.random() * 5, color, 0.3 + Math.random() * 0.35);
    }
  }

  ring(x: number, y: number, radius: number, color: string): void {
    this.rings.push({ x, y, radius, color, life: 0.4, duration: 0.4 });
  }

  draw(ctx: Ctx, dt: number): void {
    this.shake = Math.max(0, this.shake - dt * 40);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    const friction = Math.exp(-4 * dt);
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= friction;
      p.vy *= friction;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0, p.size * (p.life / p.duration)), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.stroke();
    }
    for (const r of this.rings) {
      r.life -= dt;
      const t = 1 - Math.max(0, r.life / r.duration);
      ctx.globalAlpha = 1 - t;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius * (0.3 + 0.7 * t), 0, Math.PI * 2);
      ctx.lineWidth = 7 * (1 - t) + 1;
      ctx.strokeStyle = r.color;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    this.drawWords(ctx, dt);
    dropExpired(this.rings);
    dropExpired(this.words);
  }

  private drawWords(ctx: Ctx, dt: number): void {
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    for (const w of this.words) {
      w.life -= dt;
      w.y -= 34 * dt;
      ctx.save();
      ctx.font = `${w.size}px 'Lilita One', sans-serif`;
      ctx.translate(w.x, w.y);
      ctx.rotate(w.tilt);
      ctx.scale(Math.min(1, (0.7 - w.life) * 8 + 0.4), Math.min(1, (0.7 - w.life) * 8 + 0.4));
      ctx.lineWidth = w.size / 4.5;
      ctx.strokeStyle = INK;
      ctx.strokeText(w.text, 0, 0);
      ctx.fillStyle = w.color;
      ctx.fillText(w.text, 0, 0);
      ctx.restore();
    }
  }

  word(x: number, y: number, text: string, size = 26, color = '#ffc42e'): void {
    this.words.push({ x, y, text, size, color, life: 0.7, tilt: (Math.random() - 0.5) * 0.5 });
  }

  addShake(amount: number): void {
    if (!this.reducedMotion()) this.shake = Math.max(this.shake, amount);
  }
}

function dropExpired(items: { life: number }[]): void {
  while (items[0] && items[0].life <= 0) items.shift();
}
