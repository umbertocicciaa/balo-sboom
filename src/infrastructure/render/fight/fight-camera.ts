import { clamp } from '../../../domain/math/vec2';

/** Spazio visibile attorno ai lottatori e limiti dello zoom, in unità di gioco. */
const MARGIN = 230;
const MIN_WIDTH = 500;
const MIN_HEIGHT = 330;
/** A che altezza dello schermo sta il terreno, dall'alto. Sui telefoni sotto servono i comandi. */
const GROUND = 0.76;
const GROUND_ON_PHONE = 0.6;
const PHONE_HEIGHT = 500;
/** Quanto si vede oltre il bordo dell'arena: chi cade nell'angolo resta in campo. */
const EDGE = 110;
const SMOOTHING = 7;
const SUPER_ZOOM = 1.35;

/** Tiene in campo entrambi i lottatori, il più vicino possibile. L'asse `y` dello schermo punta in basso, il terreno è a 0. */
export class FightCamera {
  /** Centro dell'inquadratura e pixel CSS per unità di gioco. */
  x = 0;
  scale = 1;
  viewWidth = 0;
  viewHeight = 0;
  /** Bordi sinistro e superiore, in unità di gioco. */
  left = 0;
  top = 0;
  private started = false;

  reset(): void {
    this.started = false;
  }

  /** Lo zoom più forte possibile su questo schermo: i disegni si preparano a questa misura. */
  static maxScale(width: number, height: number): number {
    return Math.min(width / MIN_WIDTH, height / MIN_HEIGHT);
  }

  /** `focus`: il punto su cui stringere durante una mossa finale. */
  follow(a: number, b: number, focus: number | undefined, arenaWidth: number, width: number, height: number, dt: number): void {
    const closest = FightCamera.maxScale(width, height);
    const needed = Math.max(MIN_WIDTH, Math.abs(a - b) + MARGIN);
    const targetScale = Math.min(closest, width / needed) * (focus === undefined ? 1 : SUPER_ZOOM);
    const targetX = focus ?? (a + b) / 2;
    const t = this.started ? 1 - Math.exp(-SMOOTHING * dt) : 1;
    this.started = true;
    this.scale += (targetScale - this.scale) * t;
    this.x += (targetX - this.x) * t;

    this.viewWidth = width / this.scale;
    this.viewHeight = height / this.scale;
    const half = this.viewWidth / 2;
    const x = this.viewWidth >= arenaWidth + EDGE * 2 ? arenaWidth / 2 : clamp(this.x, half - EDGE, arenaWidth + EDGE - half);
    this.left = x - half;
    this.top = -this.viewHeight * (height > width || height < PHONE_HEIGHT ? GROUND_ON_PHONE : GROUND);
  }
}
