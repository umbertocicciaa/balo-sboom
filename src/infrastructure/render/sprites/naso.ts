import type { Sprite } from './sprite';
import { ellipse, eye, feet, INK, ink, line, shadow } from './sprite';

export const naso: Sprite = {
  halfSize: 40,
  frames: 6,
  paint(ctx, phase) {
    const swing = Math.sin(phase * Math.PI * 2);
    shadow(ctx, 24, 20);
    line(ctx, 4, INK, -7, 12, -7, 21);
    line(ctx, 4, INK, 7, 12, 7, 21);
    feet(ctx, phase, 22, 8, 7, '#e23e57');
    ctx.translate(0, Math.abs(swing) * -1.5);
    line(ctx, 4, INK, -17, 2, -25, 8 + swing * 4);
    // profilo di naso: ponte stretto in alto, punta e narici in basso
    ctx.beginPath();
    ctx.moveTo(-5, -31);
    ctx.bezierCurveTo(5, -36, 9, -28, 11, -19);
    ctx.bezierCurveTo(14, -8, 28, -5, 27, 6);
    ctx.bezierCurveTo(26, 16, 13, 15, 8, 13);
    ctx.bezierCurveTo(2, 18, -4, 17, -8, 13);
    ctx.bezierCurveTo(-20, 17, -25, 8, -20, -1);
    ctx.bezierCurveTo(-13, -10, -11, -24, -5, -31);
    ink(ctx, '#ffab8f');
    ellipse(ctx, 18, 2, 6, 4, 0.5);
    ctx.fillStyle = '#ffd3c2';
    ctx.fill();
    ellipse(ctx, 13, 9.5, 5, 3, -0.2);
    ctx.fillStyle = '#7a2f35';
    ctx.fill();
    ellipse(ctx, -9, 9.5, 5, 3, 0.2);
    ctx.fill();
    // la goccia
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.quadraticCurveTo(9, 20 + swing * 2, 13, 21 + swing * 2);
    ctx.quadraticCurveTo(17, 20 + swing * 2, 16, 10);
    ink(ctx, '#9bd13c', 2);
    eye(ctx, -4, -13, 5.5);
    eye(ctx, 6, -13, 5.5);
    line(ctx, 3, INK, -10, -21, -3, -20);
    line(ctx, 3, INK, 4, -20, 11, -22);
    line(ctx, 4, INK, -14, 6, -19, 13 - swing * 4);
  },
};
