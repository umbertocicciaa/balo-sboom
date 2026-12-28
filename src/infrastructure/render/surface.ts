import type { Ctx } from './sprites/sprite';

/** Limiti che tengono fluido il gioco e fresca la batteria anche su schermi molto densi. */
const MAX_PIXEL_RATIO = 2;
const MAX_PIXELS = 2_600_000;

/** Il canvas a tutto schermo, condiviso dalle grafiche di tutte le modalità. */
export class CanvasSurface {
  readonly ctx: Ctx;
  /** Dimensioni in pixel CSS. */
  width = 1;
  height = 1;
  pixelRatio = 1;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.resize();
  }

  resize(): void {
    this.width = Math.max(1, this.canvas.clientWidth);
    this.height = Math.max(1, this.canvas.clientHeight);
    this.pixelRatio = Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO, Math.sqrt(MAX_PIXELS / (this.width * this.height)));
    this.canvas.width = Math.round(this.width * this.pixelRatio);
    this.canvas.height = Math.round(this.height * this.pixelRatio);
  }

  /** Torna a disegnare in pixel CSS, per ciò che sta sopra al campo. */
  toScreenSpace(): void {
    this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
  }

  /** Vela tutto lo schermo di un colore. */
  tint(color: string): void {
    this.toScreenSpace();
    this.ctx.fillStyle = color;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }
}

export const prefersReducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
