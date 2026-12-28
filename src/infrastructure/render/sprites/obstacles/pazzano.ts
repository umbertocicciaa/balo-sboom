import type { Ctx, ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';
import { roundedDoor, shutters, water } from './common';

const ROCK = '#a59c93';
const ROCK_DARK = '#857b73';
const RUST = '#b5542f';

/** Parete di montagna che riempie la base e sale in modo irregolare. */
function cliff(ctx: Ctx, w: number, h: number, rise: number): void {
  const bottom = h / 2;
  const top = -h / 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2, bottom);
  for (const [x, y] of [[-0.5, 0.2], [-0.4, -0.35], [-0.24, -0.2], [-0.06, -1], [0.1, -0.75], [0.24, -0.3], [0.38, -0.5], [0.5, 0.2]] as const) ctx.lineTo(x * w, top + y * rise);
  ctx.lineTo(w / 2, bottom);
  ctx.closePath();
  ink(ctx, ROCK);
  line(ctx, 5, ROCK_DARK, -0.38 * w, top + 20, -0.33 * w, top + 48, -0.4 * w, top + 74);
  line(ctx, 5, ROCK_DARK, 0.36 * w, top + 12, 0.31 * w, top + 44, 0.39 * w, top + 76);
}

export const mineEntrance: ObstacleSprite = {
  margin: 70,
  paint(ctx, w, h) {
    const bottom = h / 2;
    cliff(ctx, w, h, 48);
    // vene di ferro nella roccia
    line(ctx, 6, RUST, -w / 2 + 16, 24, -w / 2 + 42, 6, -w / 2 + 60, 14);
    line(ctx, 6, RUST, w / 2 - 20, 36, w / 2 - 44, 16, w / 2 - 62, 26);
    box(ctx, -44, bottom - 82, 88, 82, 3);
    ink(ctx, '#2a2233');
    // armatura di legno e lanterna
    for (const x of [-52, 40]) {
      box(ctx, x, bottom - 84, 12, 84, 2);
      ink(ctx, '#a86a33');
    }
    box(ctx, -62, bottom - 96, 124, 16, 3);
    ink(ctx, '#c98544');
    ellipse(ctx, 0, bottom - 64, 13);
    ctx.fillStyle = 'rgba(255, 196, 46, 0.35)';
    ctx.fill();
    ellipse(ctx, 0, bottom - 64, 5.5, 7);
    ink(ctx, '#ffc42e', 2);
    // piccone e mazza incrociati
    line(ctx, 5, INK, -14, bottom - 124, 14, bottom - 102);
    line(ctx, 5, INK, 14, bottom - 124, -14, bottom - 102);
    line(ctx, 2.5, '#ffe2b8', -14, bottom - 124, 14, bottom - 102);
    line(ctx, 2.5, '#ffe2b8', 14, bottom - 124, -14, bottom - 102);
  },
};

export const rails: ObstacleSprite = {
  margin: 8,
  flat: true,
  paint(ctx, w, h) {
    for (let y = -h / 2 + 10; y < h / 2; y += 28) {
      box(ctx, -w / 2, y, w, 10, 2);
      ink(ctx, '#8f5a2b', 2);
    }
    for (const x of [-w / 2 + 14, w / 2 - 14]) {
      line(ctx, 8, INK, x, -h / 2, x, h / 2);
      line(ctx, 4, '#b9bcc4', x, -h / 2, x, h / 2);
    }
  },
};

export const mineCart: ObstacleSprite = {
  margin: 44,
  paint(ctx, w, h) {
    const hw = w / 2;
    for (const [x, y, r] of [[-20, -34, 13], [2, -41, 15], [22, -33, 12]] as const) {
      ellipse(ctx, x, y, r, r * 0.85);
      ink(ctx, x === 2 ? RUST : ROCK_DARK, 2.5);
    }
    ctx.beginPath();
    ctx.moveTo(-hw, -h / 2 - 6);
    ctx.lineTo(hw, -h / 2 - 6);
    ctx.lineTo(hw - 12, h / 2 - 8);
    ctx.lineTo(-hw + 12, h / 2 - 8);
    ctx.closePath();
    ink(ctx, '#6d7486');
    line(ctx, 4, '#969db0', -hw + 8, -h / 2 + 4, hw - 8, -h / 2 + 4);
    for (const x of [-20, 20]) {
      ellipse(ctx, x, h / 2 - 5, 9);
      ink(ctx, '#3a3550');
      ellipse(ctx, x, h / 2 - 5, 3);
      ctx.fillStyle = '#b9bcc4';
      ctx.fill();
    }
  },
};

/** L'eremo di Monte Stella: la scalinata che entra nella grotta. */
export const rockSanctuary: ObstacleSprite = {
  margin: 100,
  paint(ctx, w, h) {
    const bottom = h / 2;
    cliff(ctx, w, h, 82);
    ctx.beginPath();
    ctx.moveTo(-68, bottom);
    ctx.bezierCurveTo(-76, -46, 72, -56, 70, bottom);
    ctx.closePath();
    ink(ctx, '#2f3a63');
    ellipse(ctx, 0, 4, 34, 27);
    ctx.fillStyle = 'rgba(255, 224, 122, 0.3)';
    ctx.fill();
    // la stella
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 7 : 16;
      ctx.lineTo(Math.cos(a) * r, 2 + Math.sin(a) * r);
    }
    ctx.closePath();
    ink(ctx, '#ffe07a', 2.5);
    for (let i = 0; i < 4; i++) {
      box(ctx, -26 - i * 8, bottom - 38 + i * 10, 52 + i * 16, 10, 1);
      ink(ctx, i % 2 ? '#d9d1c4' : '#ece5d8', 2);
    }
    line(ctx, 8, INK, -20, -h / 2 - 104, -20, -h / 2 - 66);
    line(ctx, 8, INK, -32, -h / 2 - 92, -8, -h / 2 - 92);
    line(ctx, 3.5, '#fff', -20, -h / 2 - 104, -20, -h / 2 - 68);
    line(ctx, 3.5, '#fff', -32, -h / 2 - 92, -8, -h / 2 - 92);
  },
};

/** La fontana di pietra del paese. */
export const fountain: ObstacleSprite = {
  margin: 66,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 6, r * 1.05, r * 0.72);
    ink(ctx, ROCK_DARK);
    ellipse(ctx, 0, -4, r * 1.05, r * 0.72);
    ink(ctx, '#d9d1c4');
    ellipse(ctx, 0, -4, r * 0.82, r * 0.52);
    ink(ctx, '#4db3e6', 2.5);
    box(ctx, -9, -56, 18, 54, 4);
    ink(ctx, '#d9d1c4');
    ellipse(ctx, 0, -60, 11, 9);
    ink(ctx, ROCK);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 9, -38);
      ctx.quadraticCurveTo(side * 24, -40, side * 24, -6);
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#d5f3ff';
      ctx.stroke();
    }
  },
};

export const stoneHouse: ObstacleSprite = {
  margin: 70,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 26;
    box(ctx, w / 2 - 54, top - 34, 20, 30, 2);
    ink(ctx, ROCK_DARK);
    box(ctx, -w / 2, top, w, bottom - top, 3);
    ink(ctx, '#cbbfae');
    for (let i = 0; i < 22; i++) {
      box(ctx, -w / 2 + 6 + ((i * 53) % (w - 32)), top + 14 + ((i * 31) % (bottom - top - 28)), 20, 11, 4);
      ctx.fillStyle = i % 2 ? '#b8ab99' : '#d9cfc0';
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 9, top + 8);
    ctx.lineTo(-w / 2 + 20, top - 24);
    ctx.lineTo(w / 2 - 20, top - 24);
    ctx.lineTo(w / 2 + 9, top + 8);
    ctx.closePath();
    ink(ctx, '#a8503a');
    for (let x = -w / 2 + 26; x < w / 2 - 20; x += 22) line(ctx, 2.5, '#843b29', x, top - 19, x - 3, top + 4);
    for (const x of [-w / 2 + 40, w / 2 - 40]) shutters(ctx, x, top + 46, '#7a5a3a');
    roundedDoor(ctx, 0, bottom, '#6d4a2c');
  },
};

export const ironOre: ObstacleSprite = {
  margin: 30,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, r * 0.45, r * 1.15, r * 0.5);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    ctx.beginPath();
    for (const [x, y] of [[-1, 0.5], [-1, -0.2], [-0.55, -0.95], [0.1, -1.25], [0.75, -0.75], [1, 0], [0.9, 0.55], [0, 0.8]] as const) ctx.lineTo(x * r, y * r);
    ctx.closePath();
    ink(ctx, ROCK);
    line(ctx, 6, RUST, -0.65 * r, -0.3 * r, -0.15 * r, -0.6 * r, 0.2 * r, -0.25 * r, 0.65 * r, -0.4 * r);
    line(ctx, 5, '#e08a4a', -0.45 * r, 0.3 * r, 0.05 * r, 0.15 * r, 0.45 * r, 0.35 * r);
  },
};

export const pine: ObstacleSprite = {
  margin: 110,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.6, r * 0.75);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    box(ctx, -7, -20, 14, 32, 3);
    ink(ctx, '#7d5229');
    [[36, -12], [29, -42], [21, -70]].forEach(([half, y], i) => {
      ctx.beginPath();
      ctx.moveTo(-half!, y!);
      ctx.quadraticCurveTo(0, y! + 9, half!, y!);
      ctx.lineTo(0, y! - 46);
      ctx.closePath();
      ink(ctx, i % 2 ? '#3a8a55' : '#2f7848');
    });
  },
};

/** Un torrente di montagna, con le sponde irregolari. */
export const stream: ObstacleSprite = {
  margin: 10,
  flat: true,
  paint(ctx, w, h) {
    water(ctx, w, h, '#5cb8d6', '#c4ecf7');
    for (const side of [-1, 1]) {
      for (let x = -w / 2 + 14, i = 0; x < w / 2; x += 27, i++) {
        ellipse(ctx, x, side * (h / 2 - 4), 13 + (i % 3) * 2, 8 + (i % 2) * 2);
        ink(ctx, i % 2 ? ROCK : '#c3bbb0', 2.5);
      }
    }
  },
};
