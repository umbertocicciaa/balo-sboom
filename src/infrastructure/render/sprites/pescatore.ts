import { person } from './person';
import { box, ellipse, INK, ink, line } from './sprite';

const HAIR = '#c98a3a';

export const pescatore = person({
  skin: '#e2a878',
  shoes: '#3f9e58',
  brows: '#8a5a1e',
  back(ctx, swing) {
    // canna da pesca in spalla, con la lenza
    line(ctx, 6, INK, -4, 14, -30, -30);
    line(ctx, 3, '#d99a55', -4, 14, -30, -30);
    line(ctx, 1.5, INK, -30, -30, -33 + swing * 2, -10);
    ellipse(ctx, -33 + swing * 2, -8, 3);
    ink(ctx, '#e23e57', 1.5);
    // capelli lunghi e mossi
    ctx.beginPath();
    ctx.moveTo(6, -28);
    ctx.bezierCurveTo(-22, -32, -19, -12, -20, -1);
    ctx.quadraticCurveTo(-14, 4, -5, 0);
    ctx.closePath();
    ink(ctx, HAIR);
  },
  outfit(ctx) {
    // maglia a righe e salopette gialla
    box(ctx, -12, 0, 25, 20, 6);
    ink(ctx, '#fff');
    line(ctx, 3, '#3f6fd1', -9, 5, 10, 5);
    box(ctx, -9, 8, 19, 12, 3);
    ink(ctx, '#ffc42e', 2.5);
    line(ctx, 3.5, '#ffc42e', -7, 9, -8, 1);
    line(ctx, 3.5, '#ffc42e', 8, 9, 9, 1);
  },
  front(ctx) {
    // ciuffo da copertina
    ctx.beginPath();
    ctx.moveTo(-14, -9);
    ctx.bezierCurveTo(-21, -34, 12, -39, 18, -22);
    ctx.quadraticCurveTo(8, -26, 2, -19);
    ctx.quadraticCurveTo(-5, -23, -14, -9);
    ink(ctx, HAIR);
    line(ctx, 2.5, '#ffd98a', -8, -26, 2, -30, 10, -28);
    // barba curata e sorriso smagliante
    ctx.beginPath();
    ctx.moveTo(-11, -5);
    ctx.quadraticCurveTo(-6, 7, 5, 5);
    ctx.quadraticCurveTo(15, 3, 15, -6);
    ctx.quadraticCurveTo(8, 0, -11, -5);
    ink(ctx, HAIR, 2);
    ctx.beginPath();
    ctx.moveTo(4, -5);
    ctx.lineTo(13, -6);
    ctx.quadraticCurveTo(9, 1, 4, -5);
    ink(ctx, '#fff', 1.5);
    // il luccichio
    for (const [dx, dy] of [[5, 0], [0, 6]] as const) line(ctx, 2, '#fff', 21 - dx, -14 - dy, 21 + dx, -14 + dy);
  },
});
