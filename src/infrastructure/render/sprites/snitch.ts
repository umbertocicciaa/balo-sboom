import { person } from './person';
import { box, ellipse, INK, ink, line } from './sprite';

export const snitch = person({
  skin: '#f3c79f',
  shoes: '#3a3550',
  brows: INK,
  outfit(ctx) {
    // impermeabile da informatore
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(14, 0);
    ctx.lineTo(16, 20);
    ctx.lineTo(-15, 20);
    ctx.closePath();
    ink(ctx, '#c9a26b');
    line(ctx, 3, '#8a6537', -14, 11, 15, 11);
    line(ctx, 2, '#8a6537', 3, 2, 3, 19);
  },
  front(ctx) {
    // occhiali scuri
    for (const [x, w] of [[-3, 11], [8.5, 9]] as const) {
      box(ctx, x, -16, w, 9, 3);
      ink(ctx, '#3a3550', 2);
    }
    // cappello a tesa
    box(ctx, -12, -36, 25, 14, 6);
    ink(ctx, '#57506e');
    line(ctx, 4, '#e23e57', -10, -25, 11, -25);
    ellipse(ctx, 1, -22, 20, 4);
    ink(ctx, '#57506e');
    // bavero alzato
    ctx.beginPath();
    ctx.moveTo(-15, -4);
    ctx.lineTo(-3, 6);
    ctx.lineTo(-13, 8);
    ctx.closePath();
    ink(ctx, '#c9a26b', 2.5);
  },
});
