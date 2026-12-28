import type { Sprite } from './sprite';
import { box, ellipse, INK, ink, line } from './sprite';

/* Ciò che lanciano i boss. L'alone rosso che li distingue dai colpi del giocatore lo aggiunge il renderer. */

/** La ciabatta della nonna, arma di precisione. */
export const slipper: Sprite = {
  halfSize: 24,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    box(ctx, -19, -8, 38, 16, 8);
    ink(ctx, '#f2c79a', 2.5);
    box(ctx, 0, -10, 15, 20, 6);
    ink(ctx, '#3f8fd6', 2.5);
    ellipse(ctx, 7, 0, 4);
    ink(ctx, '#ffffff', 2);
  },
};

export const pizza: Sprite = {
  halfSize: 21,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    ellipse(ctx, 0, 0, 17);
    ink(ctx, '#e8a15c', 2.5);
    ellipse(ctx, 0, 0, 12.5);
    ctx.fillStyle = '#e8432f';
    ctx.fill();
    ctx.fillStyle = '#fff6dc';
    for (const [x, y] of [[-5, -5], [5, -3], [-1, 6]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [x, y] of [[-7, 3], [6, 4], [1, -8]] as const) line(ctx, 3, '#3f9e4b', x, y, x + 3, y + 1);
    for (const a of [0.4, 1.45, 2.5]) line(ctx, 1.2, INK, Math.cos(a) * 14, Math.sin(a) * 14, -Math.cos(a) * 14, -Math.sin(a) * 14);
  },
};

export const crown: Sprite = {
  halfSize: 22,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    ctx.beginPath();
    for (const [x, y] of [[-15, 11], [-17, -9], [-7, 0], [0, -14], [7, 0], [17, -9], [15, 11]] as const) ctx.lineTo(x, y);
    ctx.closePath();
    ink(ctx, '#ffc42e', 2.5);
    ellipse(ctx, 0, 5, 3.5);
    ink(ctx, '#e23e57', 2);
  },
};
