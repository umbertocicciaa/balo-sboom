/** Quanto campo si deve sempre vedere, in unità di gioco. */
const MIN_WIDTH = 430;
const MIN_HEIGHT = 440;
/** A che altezza dello schermo sta il terreno: sotto c'è il pannello delle mosse. */
const GROUND = 0.53;
const GROUND_PORTRAIT = 0.44;
const GROUND_SHORT = 0.58;
const SHORT = 500;

export interface TurnsView {
  readonly scale: number;
  readonly left: number;
  readonly top: number;
  readonly viewWidth: number;
  readonly viewHeight: number;
}

/** Inquadratura fissa, centrata fra i due in campo. */
export function frameArena(center: number, width: number, height: number): TurnsView {
  const scale = Math.min(width / MIN_WIDTH, height / MIN_HEIGHT);
  const viewWidth = width / scale;
  const viewHeight = height / scale;
  const ground = height > width ? GROUND_PORTRAIT : height < SHORT ? GROUND_SHORT : GROUND;
  return { scale, viewWidth, viewHeight, left: center - viewWidth / 2, top: -viewHeight * ground };
}
