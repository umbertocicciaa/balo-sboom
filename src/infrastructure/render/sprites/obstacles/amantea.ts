import type { Ctx, ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';
import { roundedDoor, shutters, water } from './common';

const WALL = '#d8b98c';
const WALL_DARK = '#b8966a';

/** Qualche concio sparso basta a far leggere un muro come antico. */
function stones(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  for (let i = 0; i < (w * h) / 900; i++) {
    const sx = x + 6 + ((i * 67) % Math.max(1, w - 26));
    const sy = y + 6 + ((i * 41) % Math.max(1, h - 16));
    line(ctx, 3, WALL_DARK, sx, sy, sx + 13, sy);
  }
}

function battlements(ctx: Ctx, x: number, y: number, w: number, count: number): void {
  const step = w / (count * 2 - 1);
  for (let i = 0; i < count; i++) {
    box(ctx, x + i * step * 2, y - 13, step, 17, 1);
    ink(ctx, WALL, 2.5);
  }
}

/** Il Tirreno sul lato ovest: la riva di schiuma è a destra. */
export const seaWest: ObstacleSprite = {
  margin: 14,
  flat: true,
  paint(ctx, w, h) {
    ctx.save();
    ctx.translate(-7, 0);
    water(ctx, w + 14, h + 10, '#2b93c9', '#7fcdf0');
    ctx.restore();
    ctx.beginPath();
    for (let y = -h / 2 - 5; y <= h / 2 + 5; y += 5) ctx.lineTo(w / 2 + Math.sin((y / 70) * Math.PI * 2) * 5, y);
    ctx.lineWidth = 13;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
  },
};

export const seaRock: ObstacleSprite = {
  margin: 60,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, r * 0.35, r * 1.2, r * 0.55);
    ctx.fillStyle = '#d5f3ff';
    ctx.fill();
    ctx.beginPath();
    for (const [x, y] of [[-1, 0.4], [-0.9, -0.3], [-0.5, -0.9], [-0.1, -0.7], [0.25, -1.3], [0.7, -0.6], [1, 0.4], [0.3, 0.65], [-0.5, 0.6]] as const) ctx.lineTo(x * r, y * r);
    ctx.closePath();
    ink(ctx, '#9a8f86');
    line(ctx, 4, '#776c64', 0.2 * r, -0.9 * r, 0.1 * r, -0.3 * r, 0.4 * r, 0.2 * r);
    line(ctx, 4, '#776c64', -0.5 * r, -0.5 * r, -0.6 * r, 0.1 * r);
  },
};

export const beach: ObstacleSprite = {
  margin: 14,
  flat: true,
  paint(ctx, w, h) {
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    for (let y = -h / 2; y <= h / 2; y += 10) ctx.lineTo(w / 2 + Math.sin((y / 180) * Math.PI * 2) * 11, y);
    ctx.lineTo(-w / 2, h / 2);
    ctx.closePath();
    ctx.fillStyle = '#f3dba0';
    ctx.fill();
    for (let i = 0; i < 40; i++) {
      ellipse(ctx, ((i * 97) % (w - 50)) - w / 2 + 25, ((i * 173) % (h - 40)) - h / 2 + 20, 7 + (i % 3) * 4, 4 + (i % 3) * 2);
      ctx.fillStyle = i % 2 ? '#e8ca86' : '#fae8b9';
      ctx.fill();
    }
  },
};

/** Il castello diroccato che domina il borgo. */
export const castle: ObstacleSprite = {
  margin: 90,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 10;
    // cortina centrale, con la breccia
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 40, bottom);
    for (const [x, y] of [[-w / 2 + 40, top + 20], [-40, top + 20], [-24, top + 44], [6, top + 38], [24, top + 62], [54, top + 26], [w / 2 - 40, top + 20]] as const) ctx.lineTo(x, y);
    ctx.lineTo(w / 2 - 40, bottom);
    ctx.closePath();
    ink(ctx, WALL);
    battlements(ctx, -w / 2 + 88, top + 20, 78, 3);
    stones(ctx, -w / 2 + 90, top + 58, w - 180, 50);
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 42);
      box(ctx, x - 42, top - 26, 84, bottom - top + 26, 3);
      ink(ctx, '#e2c79c');
      battlements(ctx, x - 42, top - 26, 84, 3);
      stones(ctx, x - 38, top + 24, 76, 74);
      line(ctx, 7, INK, x, top + 2, x, top + 20);
    }
    roundedDoor(ctx, 0, bottom, '#6d4a2c');
  },
};

export const watchtower: ObstacleSprite = {
  margin: 140,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.15, r * 0.6);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    // torre a scarpa: più larga alla base
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.35);
    ctx.quadraticCurveTo(0, r * 0.75, r, r * 0.35);
    ctx.lineTo(r * 0.78, -118);
    ctx.lineTo(-r * 0.78, -118);
    ctx.closePath();
    ink(ctx, '#e2c79c');
    stones(ctx, -r * 0.72, -96, r * 1.44, 96);
    battlements(ctx, -r * 0.85, -118, r * 1.7, 4);
    for (const y of [-84, -44]) line(ctx, 8, INK, 0, y, 0, y + 15);
  },
};

/** La chiesa con il portico ad archi. */
export const porticoChurch: ObstacleSprite = {
  margin: 100,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 46;
    box(ctx, w / 2 - 50, top - 36, 44, bottom - top + 36, 2);
    ink(ctx, '#ead7b4');
    ellipse(ctx, w / 2 - 28, top - 12, 9, 12);
    ink(ctx, '#57506e', 2.5);
    ellipse(ctx, w / 2 - 28, top - 9, 4.5, 6);
    ink(ctx, '#ffc42e', 2);
    ctx.beginPath();
    ctx.moveTo(-w / 2, bottom);
    ctx.lineTo(-w / 2, top + 26);
    ctx.lineTo(-24, top - 12);
    ctx.lineTo(w / 2 - 50, top + 26);
    ctx.lineTo(w / 2 - 50, bottom);
    ctx.closePath();
    ink(ctx, '#f4e6cb');
    ellipse(ctx, -24, top + 22, 12);
    ink(ctx, '#7db7ff', 2.5);
    line(ctx, 4, INK, -24, top - 32, -24, top - 14);
    line(ctx, 4, INK, -31, top - 26, -17, top - 26);
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + 28 + i * 46;
      ctx.beginPath();
      ctx.moveTo(x - 15, bottom);
      ctx.lineTo(x - 15, bottom - 32);
      ctx.arc(x, bottom - 32, 15, Math.PI, 0);
      ctx.lineTo(x + 15, bottom);
      ctx.closePath();
      ink(ctx, '#6b5a4e', 2.5);
    }
  },
};

/** Il Parco della Grotta: una rupe verde con la cavità illuminata. */
export const cavePark: ObstacleSprite = {
  margin: 80,
  paint(ctx, w, h) {
    const bottom = h / 2;
    ctx.beginPath();
    ctx.moveTo(-w / 2, bottom);
    for (const [x, y] of [[-0.52, 0], [-0.42, -0.7], [-0.25, -0.85], [-0.08, -1.12], [0.14, -1.02], [0.3, -0.78], [0.46, -0.5], [0.52, 0.1]] as const) ctx.lineTo(x * w, y * h);
    ctx.lineTo(w / 2, bottom);
    ctx.closePath();
    ink(ctx, '#c4a67c');
    for (const [x, y, r] of [[-86, -72, 17], [-52, -92, 19], [-8, -116, 20], [34, -108, 18], [74, -78, 17]] as const) {
      ellipse(ctx, x, y, r, r * 0.65);
      ink(ctx, '#5aa860', 2.5);
    }
    ctx.beginPath();
    ctx.moveTo(-56, bottom);
    ctx.bezierCurveTo(-66, -50, 58, -64, 60, bottom);
    ctx.closePath();
    ink(ctx, '#3a2f3f');
    ellipse(ctx, 2, bottom - 14, 34, 13);
    ctx.fillStyle = '#ffb84d';
    ctx.fill();
    for (const x of [-22, 4, 26]) {
      ctx.beginPath();
      ctx.moveTo(x - 6, -22);
      ctx.lineTo(x, 2);
      ctx.lineTo(x + 6, -22);
      ctx.fillStyle = '#c4a67c';
      ctx.fill();
    }
  },
};

export const oldHouse: ObstacleSprite = {
  margin: 76,
  paint(ctx, w, h) {
    const bottom = h / 2;
    [['#f0c48a', 0], ['#e9a07c', 20]].forEach(([color, extra], i) => {
      const x = -w / 2 + (i * w) / 2;
      const top = -h / 2 - 34 - Number(extra);
      box(ctx, x, top, w / 2, bottom - top, 2);
      ink(ctx, String(color));
      ctx.beginPath();
      ctx.moveTo(x - 5, top + 4);
      ctx.lineTo(x + w / 4, top - 16);
      ctx.lineTo(x + w / 2 + 5, top + 4);
      ctx.closePath();
      ink(ctx, '#c4553b');
      shutters(ctx, x + 28, top + 32, '#7a9e6a');
      shutters(ctx, x + w / 2 - 28, top + 32, '#7a9e6a');
      roundedDoor(ctx, x + w / 4, bottom, '#6d4a2c');
    });
    // panni stesi fra le due case
    line(ctx, 2, INK, -46, -8, 48, -8);
    for (const [x, color] of [[-34, '#fff'], [-12, '#7db7ff'], [12, '#ffc42e'], [32, '#fff']] as const) {
      box(ctx, x - 7, -8, 15, 17, 1);
      ink(ctx, color, 2);
    }
  },
};

export const figTree: ObstacleSprite = {
  margin: 90,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.8, r * 0.8);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    line(ctx, 15, INK, 0, 10, 0, -24, -14, -42);
    line(ctx, 13, INK, 0, -20, 15, -40);
    line(ctx, 9, '#a39484', 0, 10, 0, -24, -14, -42);
    line(ctx, 7, '#a39484', 0, -20, 15, -40);
    for (const [x, y] of [[-26, -48], [26, -48], [-12, -70], [14, -70], [0, -50]] as const) {
      ellipse(ctx, x, y, 19, 16);
      ink(ctx, '#4f9f49');
    }
    for (const [x, y] of [[-28, -42], [-10, -62], [12, -50], [28, -54], [0, -38]] as const) {
      ellipse(ctx, x, y, 4.5, 5.5);
      ink(ctx, '#7b3f8c', 2);
    }
  },
};

/** Una cassetta di alici appena pescate. */
export const fishCrate: ObstacleSprite = {
  margin: 26,
  paint(ctx, w) {
    const r = w / 2 + 6;
    box(ctx, -r, -12, r * 2, 24, 3);
    ink(ctx, '#d99a55');
    box(ctx, -r, -22, r * 2, 14, 3);
    ink(ctx, '#e8f3fa', 2.5);
    for (const x of [-12, 0, 12]) {
      ellipse(ctx, x, -17, 7, 3.4, -0.4);
      ink(ctx, '#6f9fc4', 1.8);
    }
    line(ctx, 2.5, '#a86a33', -r + 4, 2, r - 4, 2);
  },
};
