import { person } from './person';
import { box, ellipse, INK, ink, line } from './sprite';

export const g = person({
  skin: '#e8b083',
  shoes: '#fff',
  brows: INK,
  outfit(ctx) {
    box(ctx, -13, 0, 27, 20, 6);
    ink(ctx, '#7b3fb8');
    // camicia aperta e catena d'oro
    ctx.beginPath();
    ctx.moveTo(-3, 1);
    ctx.lineTo(4, 14);
    ctx.lineTo(11, 1);
    ctx.closePath();
    ink(ctx, '#fff', 2);
    line(ctx, 2.5, '#ffc42e', -1, 3, 4, 9, 9, 3);
    ellipse(ctx, 4, 11, 3);
    ink(ctx, '#ffc42e', 1.5);
  },
  front(ctx) {
    // ciuffo impomatato all'indietro
    ctx.beginPath();
    ctx.moveTo(-15, -6);
    ctx.bezierCurveTo(-24, -22, -14, -36, 4, -34);
    ctx.bezierCurveTo(18, -37, 22, -27, 15, -21);
    ctx.quadraticCurveTo(3, -26, -8, -19);
    ctx.quadraticCurveTo(-8, -10, -15, -6);
    ink(ctx, '#2a2233');
    line(ctx, 2.5, '#6d5f8a', -10, -26, 2, -30, 12, -28);
    // occhiali da sole
    for (const [x, w] of [[-4, 12], [9, 9]] as const) {
      box(ctx, x, -17, w, 9, 4);
      ink(ctx, '#ff7eb0', 2.5);
      line(ctx, 2, '#ffd0e2', x + 3, -14, x + 5, -14);
    }
    // sorriso smagliante
    ctx.beginPath();
    ctx.moveTo(3, -5);
    ctx.lineTo(14, -6);
    ctx.quadraticCurveTo(10, 2, 3, -5);
    ink(ctx, '#fff', 2);
  },
});
