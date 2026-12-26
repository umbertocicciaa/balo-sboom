import type { Sprite } from './sprite';
import { box, ellipse, eye, feet, ink, line, shadow } from './sprite';

const SKIN = '#9a8fc4';

export const ippopotamo: Sprite = {
  halfSize: 44,
  frames: 6,
  paint(ctx, phase) {
    const swing = Math.sin(phase * Math.PI * 2);
    shadow(ctx, 25, 25);
    feet(ctx, phase, 23, 11, 8, '#e8503a');
    ctx.translate(0, Math.abs(swing) * -1.5);
    ellipse(ctx, -2, 7, 24, 17);
    ink(ctx, SKIN);
    // canottiera da palestra
    ctx.beginPath();
    ctx.ellipse(-2, 7, 24, 17, 0, 0.05, Math.PI - 0.05);
    ctx.quadraticCurveTo(-2, 0, 22, 8);
    ink(ctx, '#e8503a');
    line(ctx, 3, '#fff', -17, 14, 13, 14);
    line(ctx, 11, '#1d1a2b', -20, 4, -28, 13 + swing * 3);
    line(ctx, 6, SKIN, -20, 4, -28, 13 + swing * 3);
    for (const x of [-12, 9]) {
      ellipse(ctx, x, -29, 5);
      ink(ctx, SKIN, 2.5);
    }
    ellipse(ctx, 0, -16, 18, 14);
    ink(ctx, SKIN);
    line(ctx, 5, '#ffc42e', -15, -23, 15, -23);
    eye(ctx, 0, -18, 5);
    eye(ctx, 12, -18, 5);
    // muso
    ellipse(ctx, 13, -5, 18, 10);
    ink(ctx, '#b9afdc');
    ellipse(ctx, 11, -9, 2, 2.6);
    ctx.fillStyle = '#4b4270';
    ctx.fill();
    ellipse(ctx, 22, -9, 2, 2.6);
    ctx.fill();
    for (const x of [6, 20]) {
      box(ctx, x, 1, 5, 6, 1.5);
      ink(ctx, '#fff', 2);
    }
  },
};
