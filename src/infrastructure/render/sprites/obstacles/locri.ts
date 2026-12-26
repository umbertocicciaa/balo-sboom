import type { Ctx, ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';

const STONE = '#f1e6c8';
const STONE_DARK = '#cdbb8d';

function shaft(ctx: Ctx, r: number, top: number): void {
  ellipse(ctx, 0, 4, r * 1.25, r * 0.75);
  ink(ctx, STONE_DARK);
  box(ctx, -r * 0.8, top, r * 1.6, -top + 6, 4);
  ink(ctx, STONE);
  for (const x of [-0.4, 0, 0.4]) line(ctx, 2.5, STONE_DARK, x * r, top + 6, x * r, 0);
}

export const column: ObstacleSprite = {
  margin: 110,
  paint(ctx, w) {
    const r = w / 2;
    shaft(ctx, r, -88);
    // capitello ionico, con le volute
    box(ctx, -r * 1.2, -100, r * 2.4, 13, 3);
    ink(ctx, STONE);
    for (const x of [-r * 1.1, r * 1.1]) {
      ellipse(ctx, x, -88, 7);
      ink(ctx, STONE, 2.5);
      ellipse(ctx, x, -88, 2);
      ctx.fillStyle = INK;
      ctx.fill();
    }
  },
};

export const brokenColumn: ObstacleSprite = {
  margin: 60,
  paint(ctx, w) {
    const r = w / 2;
    shaft(ctx, r, -36);
    ctx.beginPath();
    for (const [x, y] of [[-0.8, -36], [-0.4, -46], [0, -37], [0.35, -50], [0.8, -38], [0.8, -30], [-0.8, -30]] as const) ctx.lineTo(x * r, y);
    ctx.closePath();
    ink(ctx, STONE);
    box(ctx, r * 0.7, 2, 16, 11, 3);
    ink(ctx, STONE_DARK, 2.5);
  },
};

export const ruinWall: ObstacleSprite = {
  margin: 30,
  paint(ctx, w, h) {
    const rise = 20;
    box(ctx, -w / 2, -h / 2, w, h, 5);
    ink(ctx, '#a8925f');
    box(ctx, -w / 2, -h / 2 - rise, w, h, 5);
    ink(ctx, STONE_DARK);
    const size = 36;
    for (let y = -h / 2 - rise + 3, row = 0; y < h / 2 - rise - 8; y += 19, row++) {
      for (let x = -w / 2 + 3 - (row % 2) * 16; x < w / 2 - 6; x += size) {
        const left = Math.max(x, -w / 2 + 3);
        box(ctx, left, y, Math.min(x + size - 3, w / 2 - 3) - left, Math.min(16, h / 2 - rise - 3 - y), 4);
        ctx.fillStyle = (row + Math.round(x)) % 3 ? STONE : '#e2d2a4';
        ctx.fill();
      }
    }
  },
};

export const oliveTree: ObstacleSprite = {
  margin: 92,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.8, r * 0.8);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    // tronco contorto
    ctx.beginPath();
    ctx.moveTo(-13, 12);
    ctx.quadraticCurveTo(-3, -12, -15, -34);
    ctx.lineTo(2, -30);
    ctx.lineTo(14, -38);
    ctx.quadraticCurveTo(4, -12, 14, 12);
    ctx.closePath();
    ink(ctx, '#8b7355');
    for (const [x, y, s] of [[-22, -46, 21], [22, -48, 21], [0, -64, 25]] as const) {
      ellipse(ctx, x, y, s, s * 0.8);
      ink(ctx, '#8fa66a');
    }
    ellipse(ctx, 0, -52, 22, 14);
    ctx.fillStyle = '#8fa66a';
    ctx.fill();
    for (const [x, y] of [[-24, -44], [-6, -62], [12, -52], [27, -46], [2, -44]] as const) {
      ellipse(ctx, x, y, 3, 4);
      ctx.fillStyle = '#3f3a5c';
      ctx.fill();
    }
  },
};

export const amphora: ObstacleSprite = {
  margin: 40,
  paint(ctx) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 6, -37);
      ctx.quadraticCurveTo(side * 21, -38, side * 14, -17);
      ctx.lineWidth = 5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-6, -44);
    ctx.lineTo(6, -44);
    ctx.lineTo(5, -30);
    ctx.bezierCurveTo(25, -22, 17, 2, 6, 13);
    ctx.lineTo(-6, 13);
    ctx.bezierCurveTo(-17, 2, -25, -22, -5, -30);
    ctx.closePath();
    ink(ctx, '#d9703c');
    line(ctx, 4, INK, -14, -14, -9, -10, -5, -15, 0, -10, 5, -15, 9, -10, 14, -14);
  },
};

/** Il pavimento del tempio, con la greca lungo il bordo. */
export const mosaic: ObstacleSprite = {
  margin: 10,
  flat: true,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 4);
    ink(ctx, STONE_DARK);
    box(ctx, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 2);
    ink(ctx, '#ead9ae', 2);
    for (let x = -w / 2 + 34; x < w / 2 - 34; x += 28) {
      for (const y of [-h / 2 + 24, h / 2 - 40]) line(ctx, 3, '#c0693f', x, y + 14, x, y, x + 16, y, x + 16, y + 10, x + 7, y + 10, x + 7, y + 6);
    }
    ellipse(ctx, 0, 0, 54);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#c0693f';
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 25, Math.sin(a) * 25, 18, 7, a);
      ctx.fillStyle = i % 2 ? '#c0693f' : '#5c7fa3';
      ctx.fill();
    }
  },
};

/** Le gradinate del teatro greco viste dall'alto. */
export const greekTheatre: ObstacleSprite = {
  margin: 10,
  flat: true,
  paint(ctx, w, h) {
    for (let i = 0; i < 6; i++) {
      const k = 1 - i * 0.14;
      ctx.beginPath();
      ctx.ellipse(0, -h / 2, (w / 2) * k, h * k, 0, 0, Math.PI);
      ctx.closePath();
      ink(ctx, i === 5 ? '#d9b878' : i % 2 ? STONE : STONE_DARK, 2.5);
    }
  },
};
