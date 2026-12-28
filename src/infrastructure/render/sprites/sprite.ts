export type Ctx = CanvasRenderingContext2D;

/** Un disegno centrato sulla posizione dell'entità, rivolto a destra, in unità di gioco. */
export interface Sprite {
  /** Metà del lato del riquadro che contiene il disegno. */
  readonly halfSize: number;
  readonly frames: number;
  /** Come si orienta un proiettile in volo: verso la direzione (predefinito), idem ma mai a testa in giù, rotolando o sempre dritto. */
  readonly motion?: 'aligned' | 'flying' | 'spin' | 'upright';
  /** `phase` va da 0 a 1 lungo il ciclo di animazione. */
  readonly paint: (ctx: Ctx, phase: number) => void;
}

/** Gli ostacoli hanno dimensioni decise dalla mappa. L'origine è il centro della base. */
export interface ObstacleSprite {
  /** Quanto il disegno sporge oltre la base, in ogni direzione. */
  readonly margin: number;
  /** true = sempre sotto ai personaggi (es. un laghetto). */
  readonly flat?: boolean;
  readonly paint: (ctx: Ctx, width: number, height: number) => void;
}

export const INK = '#1d1a2b';

export function ink(ctx: Ctx, fill: string, lineWidth = 3): void {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry = rx, rotation = 0): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
}

export function box(ctx: Ctx, x: number, y: number, w: number, h: number, r = 4): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function line(ctx: Ctx, width: number, color: string, ...points: number[]): void {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i]!, points[i + 1]!);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Dove chi disegna fa l'ombra per conto suo, ad esempio perché i personaggi saltano. */
export const shadowless = new WeakSet<Ctx>();

export function shadow(ctx: Ctx, y: number, rx: number): void {
  if (shadowless.has(ctx)) return;
  ellipse(ctx, 0, y, rx, rx * 0.35);
  ctx.fillStyle = 'rgba(20, 16, 40, 0.28)';
  ctx.fill();
}

/** Due scarpe che si alternano. */
export function feet(ctx: Ctx, phase: number, y: number, gap: number, size: number, color: string): void {
  const swing = Math.sin(phase * Math.PI * 2);
  for (const side of [-1, 1]) {
    const lift = Math.max(0, swing * side) * size * 0.8;
    ellipse(ctx, side * gap + size * 0.3, y - lift, size, size * 0.65);
    ink(ctx, color, 2.5);
  }
}

export function eye(ctx: Ctx, x: number, y: number, r: number, look = 0.35): void {
  ellipse(ctx, x, y, r);
  ink(ctx, '#fff', 2);
  ellipse(ctx, x + r * look, y, r * 0.42);
  ctx.fillStyle = INK;
  ctx.fill();
}
