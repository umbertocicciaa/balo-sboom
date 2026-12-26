import type { ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';
import { roundedDoor, shutters } from './common';

export const faraglione: ObstacleSprite = {
  margin: 130,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, r * 0.3, r * 1.15, r * 0.45);
    ctx.fillStyle = '#d5f3ff';
    ctx.fill();
    ctx.beginPath();
    for (const [x, y] of [[-1, 0.35], [-0.85, -0.6], [-0.6, -1.1], [-0.45, -2.1], [-0.05, -2.6], [0.3, -2.2], [0.5, -1.3], [0.85, -0.7], [1, 0.35], [0.4, 0.55], [-0.4, 0.55]] as const) ctx.lineTo(x * r, y * r);
    ctx.closePath();
    ink(ctx, '#c9b79c', 3.5);
    line(ctx, 4, '#a08d70', -0.3 * r, -1.7 * r, -0.1 * r, -1.1 * r, -0.35 * r, -0.4 * r);
    line(ctx, 4, '#a08d70', 0.25 * r, -1.5 * r, 0.35 * r, -0.8 * r);
    ellipse(ctx, -0.05 * r, -2.3 * r, 0.3 * r, 0.16 * r);
    ctx.fillStyle = '#6fb552';
    ctx.fill();
    // l'arco scavato dal mare
    ctx.beginPath();
    ctx.ellipse(0.1 * r, 0.45 * r, 0.28 * r, 0.65 * r, 0, Math.PI, 0);
    ctx.closePath();
    ink(ctx, '#1f6f9c', 3);
  },
};

export const blueGrotto: ObstacleSprite = {
  margin: 30,
  flat: true,
  paint(ctx, w) {
    const r = w / 2;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const k = r * (i % 2 ? 1.12 : 0.98);
      ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    }
    ctx.closePath();
    ink(ctx, '#a9997f', 4);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 0.85);
    glow.addColorStop(0, '#9ff6ff');
    glow.addColorStop(0.5, '#1fb6f0');
    glow.addColorStop(1, '#0b4fa8');
    ellipse(ctx, 0, 0, r * 0.84);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    // la barchetta per i turisti
    ctx.beginPath();
    ctx.ellipse(12, 10, 26, 11, -0.2, 0, Math.PI * 2);
    ink(ctx, '#d99a55', 2.5);
    line(ctx, 3, INK, -6, 26, 20, -6);
  },
};

export const clockTower: ObstacleSprite = {
  margin: 150,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 90;
    box(ctx, -w / 2, top, w, bottom - top, 3);
    ink(ctx, '#fdf3dc');
    line(ctx, 3, '#d8c59b', -w / 2 + 3, top + 78, w / 2 - 3, top + 78);
    roundedDoor(ctx, 0, bottom, '#3f8fd6');
    // quadrante di maiolica
    ellipse(ctx, 0, top + 42, 27);
    ink(ctx, '#3f8fd6');
    ellipse(ctx, 0, top + 42, 20);
    ink(ctx, '#fff', 2);
    line(ctx, 3.5, INK, 0, top + 29, 0, top + 42, 9, top + 47);
    // cella campanaria e cupoletta
    box(ctx, -w / 2 + 14, top - 30, w - 28, 32, 2);
    ink(ctx, '#fdf3dc');
    ctx.beginPath();
    ctx.arc(0, top - 10, 12, Math.PI, 0);
    ctx.lineTo(12, top + 1);
    ctx.lineTo(-12, top + 1);
    ctx.closePath();
    ink(ctx, '#57506e', 2.5);
    ellipse(ctx, 0, top - 7, 5, 6);
    ink(ctx, '#ffc42e', 2);
    ctx.beginPath();
    ctx.arc(0, top - 30, w / 2 - 14, Math.PI, 0);
    ctx.closePath();
    ink(ctx, '#f7d774');
  },
};

export const cafeTable: ObstacleSprite = {
  margin: 76,
  paint(ctx) {
    for (const x of [-26, 26]) {
      box(ctx, x - 8, -14, 16, 20, 4);
      ink(ctx, '#3f8fd6', 2.5);
    }
    line(ctx, 7, INK, 0, 12, 0, -58);
    line(ctx, 3, '#fff', 0, 12, 0, -58);
    ellipse(ctx, 0, -2, 22, 12);
    ink(ctx, '#fff');
    ellipse(ctx, -8, -4, 4, 3);
    ink(ctx, '#ffc42e', 2);
    ctx.beginPath();
    ctx.moveTo(-44, -44);
    ctx.quadraticCurveTo(-20, -72, 0, -76);
    ctx.quadraticCurveTo(20, -72, 44, -44);
    ctx.quadraticCurveTo(0, -34, -44, -44);
    ink(ctx, '#ffe07a');
    line(ctx, 3, '#fff', -20, -44, -5, -70);
    line(ctx, 3, '#fff', 20, -44, 5, -70);
  },
};

export const whiteHouse: ObstacleSprite = {
  margin: 76,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const top = -h / 2 - 40;
    // volte caprese al posto del tetto
    for (const x of [-w / 4, w / 4]) {
      ctx.beginPath();
      ctx.ellipse(x, top + 2, w / 4 - 6, 24, 0, Math.PI, 0);
      ctx.closePath();
      ink(ctx, '#eee9dc');
    }
    box(ctx, -w / 2, top, w, bottom - top, 4);
    ink(ctx, '#fffdf5');
    for (const x of [-w / 2 + 40, w / 2 - 40]) shutters(ctx, x, top + 44, '#3f8fd6');
    roundedDoor(ctx, 0, bottom, '#3f8fd6');
    for (const [x, y] of [[-24, -36], [-14, -46], [0, -50], [14, -46], [24, -36], [28, -24]] as const) {
      ellipse(ctx, x, bottom + y, 7);
      ink(ctx, '#e0479e', 2);
    }
  },
};

/** Muretto bianco coperto di buganvillea. */
export const flowerWall: ObstacleSprite = {
  margin: 34,
  paint(ctx, w, h) {
    const rise = 22;
    box(ctx, -w / 2, -h / 2, w, h, 4);
    ink(ctx, '#d6cdb8');
    box(ctx, -w / 2, -h / 2 - rise, w, h, 4);
    ink(ctx, '#fffdf5');
    for (let x = -w / 2 + 14, i = 0; x < w / 2 - 6; x += 19) {
      for (let y = -h / 2 - rise + 12; y < h / 2 - rise - 4; y += 19, i++) {
        ellipse(ctx, x + (i % 3) * 2, y, 9);
        ink(ctx, i % 3 === 0 ? '#5aa860' : i % 3 === 1 ? '#e0479e' : '#f27bbd', 2);
      }
    }
  },
};

export const lemonTree: ObstacleSprite = {
  margin: 88,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 8, r * 1.7, r * 0.8);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    box(ctx, -6, -34, 12, 40, 4);
    ink(ctx, '#8f5a2b');
    box(ctx, -17, -4, 34, 20, 5);
    ink(ctx, '#d9703c');
    ellipse(ctx, 0, -54, 34, 28);
    ink(ctx, '#3f9e58');
    for (const [x, y] of [[-18, -62], [2, -70], [18, -56], [-6, -46], [-24, -44], [12, -38]] as const) {
      ellipse(ctx, x, y, 6.5, 5, 0.5);
      ink(ctx, '#ffe14a', 2);
    }
  },
};
