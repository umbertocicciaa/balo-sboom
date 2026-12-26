import { person } from './person';
import { ellipse, ink, line } from './sprite';

const HAIR = '#3b2430';

export const modella = person({
  skin: '#f0b98d',
  shoes: '#e23e57',
  brows: HAIR,
  back(ctx, swing) {
    ctx.beginPath();
    ctx.moveTo(10, -30);
    ctx.bezierCurveTo(-26, -36, -20, -8, -25 - swing * 2, 15);
    ctx.quadraticCurveTo(-8, 19, 2, 8);
    ctx.closePath();
    ink(ctx, HAIR);
  },
  outfit(ctx) {
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(15, 19);
    ctx.lineTo(-14, 19);
    ctx.closePath();
    ink(ctx, '#e23e57');
    line(ctx, 3, '#ffc42e', -10, 9, 12, 9);
  },
  front(ctx) {
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.bezierCurveTo(-20, -34, 14, -36, 16, -18);
    ctx.quadraticCurveTo(2, -26, -7, -17);
    ctx.quadraticCurveTo(-9, -11, -14, -8);
    ink(ctx, HAIR);
    line(ctx, 2.5, '#7a4c5e', -9, -24, 1, -28);
    ellipse(ctx, -12, -3, 2.5);
    ink(ctx, '#ffc42e', 1.5);
  },
});
