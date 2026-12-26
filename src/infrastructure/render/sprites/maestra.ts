import { person } from './person';
import { box, ellipse, INK, ink, line } from './sprite';

const HAIR = '#f2c14e';

export const maestra = person({
  skin: '#ffd3b0',
  shoes: '#5b3a29',
  brows: '#a8741a',
  outfit(ctx) {
    box(ctx, -12, 0, 25, 13, 5);
    ink(ctx, '#3f9e58');
    ctx.beginPath();
    ctx.moveTo(-11, 11);
    ctx.lineTo(12, 11);
    ctx.lineTo(14, 20);
    ctx.lineTo(-13, 20);
    ctx.closePath();
    ink(ctx, '#57506e');
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.lineTo(3, 7);
    ctx.lineTo(9, 1);
    ctx.closePath();
    ink(ctx, '#fff', 2);
  },
  front(ctx) {
    ellipse(ctx, -5, -31, 8);
    ink(ctx, HAIR);
    // matita infilata nello chignon
    line(ctx, 5, INK, -15, -35, 5, -29);
    line(ctx, 2.5, '#e8503a', -15, -35, 5, -29);
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.bezierCurveTo(-20, -31, 14, -34, 16, -17);
    ctx.quadraticCurveTo(6, -25, -4, -20);
    ctx.quadraticCurveTo(-8, -10, -14, -5);
    ink(ctx, HAIR);
    for (const [x, w] of [[-4, 12], [8, 10]] as const) {
      box(ctx, x, -17, w, 11, 4);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#b3243c';
      ctx.stroke();
    }
  },
});
