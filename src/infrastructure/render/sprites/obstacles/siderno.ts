import type { ObstacleSprite } from '../sprite';
import { box, ellipse, INK, ink, line } from '../sprite';
import { roundedDoor, shutters } from './common';

const FACADES = ['#f7b267', '#f4845f', '#f7e08a'];

export const seasideHouse: ObstacleSprite = {
  margin: 66,
  paint(ctx, w, h) {
    const bottom = h / 2;
    const part = w / 3;
    FACADES.forEach((color, i) => {
      const x = -w / 2 + i * part;
      const top = -h / 2 - 38 - (i % 2) * 16;
      box(ctx, x, top, part, bottom - top, 2);
      ink(ctx, color);
      box(ctx, x - 1, top - 8, part + 2, 10, 2);
      ink(ctx, '#c4553b', 2.5);
      const c = x + part / 2;
      shutters(ctx, c - 22, top + 34, '#3f9e58');
      shutters(ctx, c + 22, top + 34, '#3f9e58');
      roundedDoor(ctx, c, bottom, '#8f5a2b');
    });
  },
};

export const palm: ObstacleSprite = {
  margin: 120,
  paint(ctx, w) {
    const r = w / 2;
    ellipse(ctx, 0, 6, r * 1.9, r * 0.9);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, 10);
    ctx.quadraticCurveTo(-6, -40, 2, -82);
    ctx.lineTo(13, -80);
    ctx.quadraticCurveTo(7, -40, 10, 10);
    ctx.closePath();
    ink(ctx, '#b07a45');
    for (let y = -4; y > -74; y -= 13) line(ctx, 2.5, '#7d5229', -6, y, 1, y + 3, 8, y);
    for (const [x, y] of [[-46, -70], [-38, -100], [54, -70], [48, -100], [6, -118], [-24, -54], [34, -54]] as const) {
      ctx.beginPath();
      ctx.moveTo(6, -84);
      ctx.quadraticCurveTo(x * 0.55, y - 24, x, y);
      ctx.quadraticCurveTo(x * 0.6, y + 4, 6, -84);
      ink(ctx, '#3f9e58', 2.5);
    }
    for (const x of [1, 12]) {
      ellipse(ctx, x, -78, 5);
      ink(ctx, '#e8a13c', 2);
    }
  },
};

export const lido: ObstacleSprite = {
  margin: 64,
  paint(ctx, w, h) {
    const top = -h / 2 - 30;
    box(ctx, -w / 2 + 6, top, w - 12, h + 30, 3);
    ink(ctx, '#fff6dc');
    box(ctx, -w / 2 + 16, top + 34, w - 32, 32, 2);
    ink(ctx, '#57506e');
    box(ctx, -w / 2 + 6, h / 2 - 32, w - 12, 32, 3);
    ink(ctx, '#d99a55');
    const stripe = w / 8;
    for (let i = 0; i < 8; i++) {
      box(ctx, -w / 2 + i * stripe, top + 12, stripe, 24, 4);
      ink(ctx, i % 2 ? '#fff' : '#35a7dc', 2.5);
    }
    box(ctx, -40, top - 20, 80, 28, 5);
    ink(ctx, '#ffc42e');
    ctx.fillStyle = INK;
    ctx.font = "bold 20px 'Lilita One', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LIDO', 0, top - 5);
  },
};

export const boat: ObstacleSprite = {
  margin: 28,
  paint(ctx, w, h) {
    const hw = w / 2;
    ctx.beginPath();
    ctx.moveTo(-hw, -h / 2 - 8);
    ctx.quadraticCurveTo(0, -h / 2 + 12, hw + 8, -h / 2 - 16);
    ctx.quadraticCurveTo(hw - 6, h / 2, hw - 44, h / 2);
    ctx.lineTo(-hw + 28, h / 2);
    ctx.quadraticCurveTo(-hw + 4, h / 2 - 8, -hw, -h / 2 - 8);
    ink(ctx, '#3f8fd6');
    ctx.beginPath();
    ctx.moveTo(-hw + 8, -h / 2 + 2);
    ctx.quadraticCurveTo(0, -h / 2 + 18, hw, -h / 2 - 6);
    ctx.quadraticCurveTo(0, h / 2 - 12, -hw + 8, -h / 2 + 2);
    ink(ctx, '#d99a55', 2.5);
    line(ctx, 5, '#fff', -hw + 16, 10, hw - 22, 10);
    line(ctx, 7, INK, -26, 14, 34, -34);
    line(ctx, 3, '#ffe2b8', -26, 14, 34, -34);
  },
};

export const beachUmbrella: ObstacleSprite = {
  margin: 80,
  paint(ctx) {
    ellipse(ctx, 0, 6, 36, 13);
    ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
    ctx.fill();
    line(ctx, 7, INK, 0, 8, 0, -66);
    line(ctx, 3, '#fff', 0, 8, 0, -66);
    const edges = [-46, -28, -10, 10, 28, 46];
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -74);
      ctx.quadraticCurveTo(edges[i]! * 0.95, -70, edges[i]!, -38);
      ctx.quadraticCurveTo((edges[i]! + edges[i + 1]!) / 2, -31, edges[i + 1]!, -38);
      ctx.quadraticCurveTo(edges[i + 1]! * 0.95, -70, 0, -74);
      ink(ctx, i % 2 ? '#fff' : '#e23e57', 2.5);
    }
  },
};

export const beachTowel: ObstacleSprite = {
  margin: 4,
  flat: true,
  paint(ctx, w, h) {
    box(ctx, -w / 2, -h / 2, w, h, 3);
    ink(ctx, '#2fb5b0', 2.5);
    for (let y = -h / 2 + 12; y < h / 2 - 6; y += 14) line(ctx, 5, '#fff', -w / 2 + 5, y, w / 2 - 5, y);
  },
};

/** Il lungomare lastricato, con il muretto verso la spiaggia. */
export const promenade: ObstacleSprite = {
  margin: 4,
  flat: true,
  paint(ctx, w, h) {
    ctx.fillStyle = '#e9b89a';
    ctx.fillRect(-w / 2 - 2, -h / 2, w + 4, h);
    for (let x = -w / 2; x < w / 2; x += 50) {
      for (let y = -h / 2, row = 0; y < h / 2 - 10; y += 50, row++) {
        if ((Math.round((x + w / 2) / 50) + row) % 2) continue;
        ctx.fillStyle = '#dfa585';
        ctx.fillRect(x, y, 50, Math.min(50, h / 2 - y));
      }
    }
    ctx.fillStyle = '#fff6dc';
    ctx.fillRect(-w / 2 - 2, h / 2 - 12, w + 4, 12);
    ctx.fillStyle = INK;
    ctx.fillRect(-w / 2 - 2, h / 2 - 1, w + 4, 3);
  },
};
