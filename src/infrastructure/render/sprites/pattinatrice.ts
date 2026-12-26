import { person } from './person';
import { box, ellipse, ink, line } from './sprite';

const HAIR = '#ffd84d';

export const pattinatrice = person({
  skin: '#ffcfa8',
  shoes: '#fff',
  brows: '#c98f1b',
  back(ctx, swing) {
    // coda al vento
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.quadraticCurveTo(-32, -30, -33, -8 + swing * 3);
    ctx.quadraticCurveTo(-22, -12, -10, -14);
    ctx.closePath();
    ink(ctx, HAIR);
  },
  outfit(ctx) {
    box(ctx, -11, 0, 23, 12, 5);
    ink(ctx, '#2fb5b0');
    box(ctx, -12, 10, 25, 8, 3);
    ink(ctx, '#4f6fd1');
    line(ctx, 2.5, '#fff', -8, 5, 9, 5);
  },
  footwear(ctx, phase) {
    const glide = Math.sin(phase * Math.PI * 2) * 3;
    for (const [x, shift] of [[-6, glide], [7, -glide]] as const) {
      box(ctx, x - 5 + shift, 14, 12, 8, 3);
      ink(ctx, '#ff7eb0', 2.5);
      for (const wheel of [-2, 4]) {
        ellipse(ctx, x + wheel + shift, 24, 2.8);
        ink(ctx, '#ffc42e', 2);
      }
    }
  },
  front(ctx) {
    ctx.beginPath();
    ctx.moveTo(-14, -9);
    ctx.bezierCurveTo(-19, -33, 14, -35, 16, -17);
    ctx.quadraticCurveTo(4, -21, -6, -20);
    ctx.quadraticCurveTo(-9, -12, -14, -9);
    ink(ctx, HAIR);
    ellipse(ctx, -10, -25, 3.5);
    ink(ctx, '#ff7eb0', 2);
  },
});
