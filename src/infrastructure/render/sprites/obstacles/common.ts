import type { Ctx, ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';

export const tree: ObstacleSprite = {
  margin: 100,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.7, r * 0.8);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    box(ctx, -r * 0.5, -40, r, 54, 6);
    ink(ctx, '#8f5a2b');
    ctx.beginPath();
    ctx.arc(-26, -52, 24, Math.PI * 0.5, Math.PI * 1.4);
    ctx.arc(0, -80, 28, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(27, -52, 24, Math.PI * 1.6, Math.PI * 0.5);
    ctx.closePath();
    ink(ctx, '#3f9e58');
    ellipse(ctx, 6, -80, 13, 8, 0.3);
    ctx.fillStyle = '#6fc77a';
    ctx.fill();
  },
};

export const bench: ObstacleSprite = {
  margin: 30,
  paint(ctx, w, h) {
    for (const x of [-w / 2 + 12, w / 2 - 20]) {
      box(ctx, x, -h / 2, 8, h, 2);
      ink(ctx, '#57506e', 2.5);
    }
    for (const y of [-h / 2 - 20, -h / 2 - 7, -h / 2 + 10]) {
      box(ctx, -w / 2, y, w, 10, 3);
      ink(ctx, '#d99a55', 2.5);
    }
  },
};

/** Acqua che occupa tutto il rettangolo, con onde regolari. */
export function water(ctx: Ctx, w: number, h: number, color: string, wave: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  for (let y = -h / 2 + 34, row = 0; y < h / 2 - 8; y += 36, row++) {
    for (let x = -w / 2 + 30 + (row % 2) * 50; x < w / 2 - 40; x += 100) {
      line(ctx, 4, wave, x, y, x + 9, y - 5, x + 18, y, x + 27, y - 5);
    }
  }
}

/** Lo Ionio e il Tirreno: riva di schiuma in alto. Più pezzi affiancati si uniscono senza giunture. */
export const sea: ObstacleSprite = {
  margin: 14,
  flat: true,
  paint(ctx, w, h) {
    // Un filo di sovrapposizione nasconde la giuntura con il pezzo accanto.
    ctx.fillStyle = '#35a7dc';
    ctx.fillRect(-w / 2 - 2, -h / 2, w + 4, h + 5);
    water(ctx, w, h + 10, '#35a7dc', '#8fd8f5');
    ctx.beginPath();
    for (let x = -w / 2 - 5; x <= w / 2 + 5; x += 5) ctx.lineTo(x, -h / 2 + Math.sin(((x + w / 2) / 75) * Math.PI * 2) * 5);
    ctx.lineWidth = 13;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  },
};

/** Finestra con le persiane aperte. */
export function shutters(ctx: Ctx, x: number, y: number, color: string): void {
  box(ctx, x - 14, y - 11, 28, 22, 2);
  ink(ctx, color, 2);
  box(ctx, x - 7, y - 11, 14, 22, 1);
  ink(ctx, '#bfe9ff', 2);
}

export function roundedDoor(ctx: Ctx, x: number, bottom: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(x - 11, bottom);
  ctx.lineTo(x - 11, bottom - 26);
  ctx.arc(x, bottom - 26, 11, Math.PI, 0);
  ctx.lineTo(x + 11, bottom);
  ctx.closePath();
  ink(ctx, color, 2.5);
  ellipse(ctx, x + 5, bottom - 14, 1.6);
  ctx.fillStyle = INK;
  ctx.fill();
}
