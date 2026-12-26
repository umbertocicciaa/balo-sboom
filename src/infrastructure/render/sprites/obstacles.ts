import type { ObstacleSprite } from './sprite';
import { box, ellipse, INK, ink, line } from './sprite';

/** Altezza disegnata sopra la base: dà volume senza cambiare la collisione. */
const RISE = 26;

export const bricks: ObstacleSprite = {
  margin: 34,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 4);
    ink(ctx, '#a63f35');
    box(ctx, -w / 2, -h / 2 - RISE, w, h, 4);
    ink(ctx, '#e0705c');
    ctx.save();
    box(ctx, -w / 2, -h / 2 - RISE, w, h, 4);
    ctx.clip();
    for (let row = 0, y = -h / 2 - RISE; y < h / 2 - RISE; y += 14, row++) {
      line(ctx, 2, '#b84b3d', -w / 2, y, w / 2, y);
      for (let x = -w / 2 + (row % 2) * 16; x < w / 2; x += 32) line(ctx, 2, '#b84b3d', x, y, x, y + 14);
    }
    ctx.restore();
    box(ctx, -w / 2, -h / 2 - RISE, w, h, 4);
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
  },
};

export const crate: ObstacleSprite = {
  margin: 34,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 4);
    ink(ctx, '#8f5a2b');
    box(ctx, -w / 2, -h / 2 - RISE, w, h, 4);
    ink(ctx, '#d99a55');
    const l = -w / 2 + 8;
    const t = -h / 2 - RISE + 8;
    line(ctx, 7, '#a86a33', l + 4, t + 4, w / 2 - 12, h / 2 - RISE - 12);
    box(ctx, l, t, w - 16, h - 16, 2);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
  },
};

export const barrel: ObstacleSprite = {
  margin: 34,
  paint(ctx, w) {
    const r = w / 2;
    box(ctx, -r, -r - 10, w, w + 8, 12);
    ink(ctx, '#3f8fd6');
    line(ctx, 5, '#f4f1e6', -r + 3, -2, r - 3, -2);
    line(ctx, 5, '#f4f1e6', -r + 3, 11, r - 3, 11);
    ellipse(ctx, 0, -r - 8, r, r * 0.45);
    ink(ctx, '#7cc0f5');
  },
};

export const tree: ObstacleSprite = {
  margin: 100,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.7, r * 0.8);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    box(ctx, -r * 0.5, -40, r, 54, 6);
    ink(ctx, '#8f5a2b');
    ctx.beginPath();
    ctx.arc(-26, -52, 24, Math.PI * 0.5, Math.PI * 1.4);
    ctx.arc(0, -80, 28, Math.PI * 1.05, Math.PI * 1.95);
    ctx.arc(27, -52, 24, Math.PI * 1.6, Math.PI * 0.5);
    ctx.closePath();
    ink(ctx, '#3f9e58');
    ellipse(ctx, 6, -80, 13, 8, 0.3);
    ctx.fillStyle = '#6fc77a';
    ctx.fill();
  },
};

export const pond: ObstacleSprite = {
  margin: 12,
  flat: true,
  paint(ctx, w) {
    ellipse(ctx, 0, 0, w / 2);
    ink(ctx, '#e5cf94', 4);
    ellipse(ctx, 0, 2, w / 2 - 12);
    ink(ctx, '#4db3e6', 3);
    line(ctx, 4, '#bfe9ff', -40, -30, -12, -34);
    line(ctx, 4, '#bfe9ff', 14, 28, 46, 24);
    ellipse(ctx, 34, -28, 15, 10);
    ink(ctx, '#6fc77a', 2.5);
  },
};

export const bench: ObstacleSprite = {
  margin: 30,
  paint(ctx, w, h) {
    for (const x of [-w / 2 + 12, w / 2 - 20]) {
      box(ctx, x, -h / 2, 8, h, 2);
      ink(ctx, '#57506e', 2.5);
    }
    for (const y of [-h / 2 - 20, -h / 2 - 7, -h / 2 + 10]) {
      box(ctx, -w / 2, y, w, 10, 3);
      ink(ctx, '#d99a55', 2.5);
    }
  },
};
