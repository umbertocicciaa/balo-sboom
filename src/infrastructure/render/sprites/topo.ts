import type { Sprite } from './sprite';
import { box, ellipse, eye, feet, INK, ink, line, shadow } from './sprite';

const FUR = '#b7b3c2';

export const topo: Sprite = {
  halfSize: 40,
  frames: 6,
  paint(ctx, phase) {
    const swing = Math.sin(phase * Math.PI * 2);
    shadow(ctx, 24, 17);
    // coda
    for (const [w, c] of [[7, INK], [3, '#ff9fb0']] as const) {
      ctx.beginPath();
      ctx.moveTo(-9, 15);
      ctx.bezierCurveTo(-24, 22, -22, 4 + swing * 4, -34, 7 + swing * 4);
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    feet(ctx, phase, 22, 7, 6, '#3a3550');
    ctx.translate(0, Math.abs(swing) * -1.5);
    box(ctx, -12, 0, 24, 20, 8);
    ink(ctx, '#3b5bb5');
    line(ctx, 3.5, INK, -11, 14, 11, 14);
    ellipse(ctx, 5, 7, 3.5);
    ink(ctx, '#ffc42e', 2);
    for (const x of [-13, 9]) {
      ellipse(ctx, x, -23, 9);
      ink(ctx, FUR);
      ellipse(ctx, x, -22, 4.5);
      ctx.fillStyle = '#ff9fb0';
      ctx.fill();
    }
    // testa con muso a punta
    ctx.beginPath();
    ctx.moveTo(27, -5);
    ctx.quadraticCurveTo(16, -26, -2, -25);
    ctx.bezierCurveTo(-20, -24, -20, 1, -2, 2);
    ctx.quadraticCurveTo(18, 3, 27, -5);
    ink(ctx, FUR);
    ellipse(ctx, 27, -5, 3.5);
    ink(ctx, '#ff7e96', 2);
    line(ctx, 1.5, INK, 15, -3, 23, 3);
    line(ctx, 1.5, INK, 13, -1, 19, 6);
    eye(ctx, 2, -12, 5);
    eye(ctx, 12, -12, 4.5);
    // berretto
    box(ctx, -13, -33, 23, 12, 5);
    ink(ctx, '#3b5bb5');
    ellipse(ctx, 7, -21, 13, 3);
    ink(ctx, INK, 2);
    ellipse(ctx, 0, -27, 3);
    ink(ctx, '#ffc42e', 2);
  },
};
