import type { Ctx, ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';
import { water } from './common';

function sign(ctx: Ctx, text: string, y: number, size: number, color: string): void {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px 'Lilita One', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, y);
}

/** Il Liffey fra i suoi argini di pietra. */
export const river: ObstacleSprite = {
  margin: 8,
  flat: true,
  paint(ctx, w, h) {
    water(ctx, w, h, '#4b8f8c', '#8cc4bb');
    for (const y of [-h / 2, h / 2 - 12]) {
      box(ctx, -w / 2, y, w, 12, 2);
      ink(ctx, '#8d919c', 2.5);
    }
  },
};

/** Come l'Ha'penny Bridge: assi di legno e parapetti bianchi. */
export const bridge: ObstacleSprite = {
  margin: 8,
  flat: true,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 3);
    ink(ctx, '#c9a26b');
    for (let y = -h / 2 + 16; y < h / 2; y += 16) line(ctx, 2, '#a07c48', -w / 2 + 4, y, w / 2 - 4, y);
    for (const x of [-w / 2, w / 2 - 12]) {
      box(ctx, x, -h / 2, 12, h, 3);
      ink(ctx, '#fff', 2.5);
      for (let y = -h / 2 + 14; y < h / 2; y += 18) line(ctx, 2, '#8d919c', x + 3, y, x + 9, y);
    }
  },
};

const DOORS = ['#e23e57', '#3f8fd6', '#ffc42e', '#3f9e58'];

export const georgianHouse: ObstacleSprite = {
  margin: 70,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 46;
    const part = w / DOORS.length;
    DOORS.forEach((door, i) => {
      const x = -w / 2 + i * part;
      const c = x + part / 2;
      box(ctx, c + 14, top - 16, 16, 20, 2);
      ink(ctx, '#8a4a3a', 2.5);
      box(ctx, x, top, part, bottom - top, 1);
      ink(ctx, i % 2 ? '#b5604a' : '#a4523f');
      for (const wx of [c - 20, c + 20]) {
        for (const wy of [top + 14, top + 50]) {
          box(ctx, wx - 9, wy, 18, 26, 1);
          ink(ctx, '#dff1fa', 2);
          line(ctx, 1.5, INK, wx, wy + 1, wx, wy + 25);
          line(ctx, 1.5, INK, wx - 8, wy + 13, wx + 8, wy + 13);
        }
      }
      // la porta colorata con la lunetta a ventaglio
      ctx.beginPath();
      ctx.arc(c, bottom - 40, 15, Math.PI, 0);
      ctx.closePath();
      ink(ctx, '#fff', 2.5);
      for (const a of [-2.4, -Math.PI / 2, -0.75]) line(ctx, 1.5, INK, c, bottom - 40, c + Math.cos(a) * 14, bottom - 40 + Math.sin(a) * 14);
      box(ctx, c - 13, bottom - 40, 26, 40, 1);
      ink(ctx, door, 2.5);
      ellipse(ctx, c + 7, bottom - 18, 2);
      ctx.fillStyle = INK;
      ctx.fill();
    });
  },
};

export const pub: ObstacleSprite = {
  margin: 64,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 44;
    box(ctx, -w / 2, top, w, bottom - top, 3);
    ink(ctx, '#c92f3c');
    for (const x of [-72, -24, 24, 72]) {
      box(ctx, x - 12, top + 10, 24, 28, 2);
      ink(ctx, '#ffe9a8', 2.5);
      box(ctx, x - 16, top + 36, 32, 8, 3);
      ink(ctx, '#3f9e58', 2);
    }
    box(ctx, -w / 2 + 4, top + 50, w - 8, 28, 2);
    ink(ctx, '#26233a');
    sign(ctx, '☘ THE ZOMBIE PUB ☘', top + 65, 16, '#ffc42e');
    for (const x of [-68, 68]) {
      box(ctx, x - 28, bottom - 58, 56, 42, 2);
      ink(ctx, '#ffe9a8', 2.5);
      line(ctx, 2, INK, x, bottom - 58, x, bottom - 16);
    }
    box(ctx, -18, bottom - 58, 36, 58, 2);
    ink(ctx, '#26233a', 2.5);
    ellipse(ctx, 10, bottom - 28, 2.5);
    ctx.fillStyle = '#ffc42e';
    ctx.fill();
  },
};

export const spire: ObstacleSprite = {
  margin: 230,
  paint(ctx, w) {
    ellipse(ctx, 0, 4, w * 0.9, w * 0.5);
    ink(ctx, '#8d919c');
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.lineTo(0, -225);
    ctx.lineTo(10, 4);
    ctx.closePath();
    ink(ctx, '#e4e8f0');
    line(ctx, 2.5, '#a9b0bf', 3, -4, 0.5, -150);
  },
};

export const postBox: ObstacleSprite = {
  margin: 46,
  paint(ctx, w) {
    const r = w / 2;
    box(ctx, -r - 2, 2, w + 4, 11, 3);
    ink(ctx, INK);
    box(ctx, -r, -42, w, 48, 4);
    ink(ctx, '#2f8f4e');
    ctx.beginPath();
    ctx.ellipse(0, -42, r + 3, 11, 0, Math.PI, 0);
    ctx.closePath();
    ink(ctx, '#3fae63');
    line(ctx, 4, INK, -8, -30, 8, -30);
    box(ctx, -7, -22, 14, 12, 1);
    ink(ctx, '#fff', 2);
  },
};

export const cityBus: ObstacleSprite = {
  margin: 60,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 48;
    box(ctx, -w / 2, top, w, bottom - top - 6, 10);
    ink(ctx, '#ffc42e');
    ctx.fillStyle = '#2b4fa3';
    ctx.fillRect(-w / 2 + 2, bottom - 30, w - 4, 14);
    for (const y of [top + 10, top + 52]) {
      for (let x = -w / 2 + 12; x < w / 2 - 30; x += 33) {
        box(ctx, x, y, 28, 24, 3);
        ink(ctx, '#bfe9ff', 2.5);
      }
    }
    for (const x of [-w / 2 + 42, w / 2 - 42]) {
      ellipse(ctx, x, bottom - 6, 14);
      ink(ctx, '#3a3550');
      ellipse(ctx, x, bottom - 6, 5);
      ink(ctx, '#d5d3de', 2);
    }
  },
};

export const lawn: ObstacleSprite = {
  margin: 8,
  flat: true,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 40);
    ink(ctx, '#74bf62');
    for (let i = 0; i < 26; i++) {
      const x = ((i * 137) % (w - 80)) - w / 2 + 40;
      const y = ((i * 89) % (h - 60)) - h / 2 + 30;
      // trifogli
      for (const a of [-Math.PI / 2, 0.5, Math.PI - 0.5]) {
        ellipse(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.5);
        ctx.fillStyle = '#4f9f49';
        ctx.fill();
      }
      line(ctx, 2, '#4f9f49', x, y, x + 2, y + 11);
    }
  },
};
