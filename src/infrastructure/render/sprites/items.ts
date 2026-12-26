import type { Sprite } from './sprite';
import { box, ellipse, ink, line, shadow } from './sprite';

export const pencil: Sprite = {
  halfSize: 20,
  frames: 1,
  paint(ctx) {
    box(ctx, -17, -4, 6, 8, 2);
    ink(ctx, '#ff8fb1', 2);
    box(ctx, -11, -4, 18, 8, 0);
    ink(ctx, '#ffc42e', 2);
    line(ctx, 1.5, '#d98f0c', -10, 0, 6, 0);
    ctx.beginPath();
    ctx.moveTo(7, -4);
    ctx.lineTo(18, 0);
    ctx.lineTo(7, 4);
    ctx.closePath();
    ink(ctx, '#ffe2b8', 2);
    ellipse(ctx, 16, 0, 1.8);
    ctx.fillStyle = '#1d1a2b';
    ctx.fill();
  },
};

export const booger: Sprite = {
  halfSize: 16,
  frames: 4,
  paint(ctx, phase) {
    ctx.beginPath();
    const points = 40;
    for (let i = 0; i <= points; i++) {
      const a = (i / points) * Math.PI * 2;
      const r = 9 + Math.sin(a * 3 + phase * Math.PI * 2) * 1.8;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ink(ctx, '#9bd13c', 2.5);
    ellipse(ctx, 3, -3, 2.6, 1.8, 0.6);
    ctx.fillStyle = '#e9ffc0';
    ctx.fill();
  },
};

export const chest: Sprite = {
  halfSize: 36,
  frames: 1,
  paint(ctx) {
    shadow(ctx, 17, 25);
    box(ctx, -22, -4, 44, 22, 4);
    ink(ctx, '#b5682f');
    box(ctx, -24, -20, 48, 19, 9);
    ink(ctx, '#d98440');
    for (const x of [-16, 11]) {
      box(ctx, x, -20, 6, 38, 1);
      ink(ctx, '#ffc42e', 2);
    }
    box(ctx, -6, -8, 12, 12, 3);
    ink(ctx, '#ffe07a', 2.5);
  },
};
