import type { Sprite } from './sprite';
import { box, ellipse, eye, INK, ink, line } from './sprite';

export const lawBook: Sprite = {
  halfSize: 20,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    box(ctx, -12, -14, 25, 29, 3);
    ink(ctx, '#fff6dc', 2.5);
    box(ctx, -14, -15, 24, 28, 3);
    ink(ctx, '#a3283f', 2.5);
    line(ctx, 2.5, '#ffc42e', -10, -12, -10, 10);
    // il simbolo di paragrafo dei codici di legge
    ctx.fillStyle = '#ffc42e';
    ctx.font = 'bold 19px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('§', 0.5, 0);
  },
};

export const barbell: Sprite = {
  halfSize: 28,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    line(ctx, 7, INK, -24, 0, 24, 0);
    line(ctx, 3, '#d5d3de', -24, 0, 24, 0);
    for (const side of [-1, 1]) {
      box(ctx, side * 14 - 3.5, -14, 7, 28, 2);
      ink(ctx, '#e8503a', 2.5);
      box(ctx, side * 20 - 2.5, -9, 5, 18, 2);
      ink(ctx, '#57506e', 2.5);
    }
  },
};

export const kiwi: Sprite = {
  halfSize: 13,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    ellipse(ctx, 0, 0, 10, 8.5);
    ink(ctx, '#8a5a2e', 2.5);
    ellipse(ctx, 0, 0, 7, 5.8);
    ctx.fillStyle = '#8fd13a';
    ctx.fill();
    ellipse(ctx, 0, 0, 2.5, 2);
    ctx.fillStyle = '#f4ffd6';
    ctx.fill();
    ctx.fillStyle = INK;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillRect(Math.cos(a) * 4.4 - 0.7, Math.sin(a) * 3.6 - 0.7, 1.4, 1.4);
    }
  },
};

/** Culetto da cartone animato, in mutande a pois. */
export const culetto: Sprite = {
  halfSize: 18,
  frames: 4,
  motion: 'upright',
  paint(ctx, phase) {
    ctx.rotate(Math.sin(phase * Math.PI * 2) * 0.25);
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.bezierCurveTo(9, -15, 17, -5, 13, 5);
    ctx.bezierCurveTo(10, 12, 3, 11, 0, 7);
    ctx.bezierCurveTo(-3, 11, -10, 12, -13, 5);
    ctx.bezierCurveTo(-17, -5, -9, -15, 0, -10);
    ink(ctx, '#ff7eb0', 2.5);
    line(ctx, 2, INK, 0, -5, 0, 7);
    ctx.fillStyle = '#fff';
    for (const [x, y] of [[-8, -4], [-5, 4], [7, -5], [6, 4], [11, 1], [-11, 2]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

export const cash: Sprite = {
  halfSize: 17,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    for (const offset of [3, 0]) {
      box(ctx, -14 + offset, -8 + offset, 26, 14, 2);
      ink(ctx, offset ? '#4f9e5b' : '#8fd18b', 2);
    }
    ellipse(ctx, -1, -1, 4.5);
    ink(ctx, '#dff7d0', 1.5);
    line(ctx, 1.5, '#2f7a3d', -1, -3.5, -1, 1.5);
  },
};

/** Un locale con la serranda abbassata e il cartello "chiuso". */
export const closedVenue: Sprite = {
  halfSize: 26,
  frames: 1,
  motion: 'upright',
  paint(ctx) {
    box(ctx, -18, -14, 36, 33, 2);
    ink(ctx, '#e8a15c', 2.5);
    box(ctx, -13, -1, 26, 20, 1);
    ink(ctx, '#a9a6b8', 2);
    for (const y of [4, 9, 14]) line(ctx, 1.5, '#6d6982', -12, y, 12, y);
    for (let i = 0; i < 5; i++) {
      box(ctx, -21 + i * 8.4, -14, 8.4, 9, 2);
      ink(ctx, i % 2 ? '#fff' : '#3f8fd6', 2);
    }
    ctx.save();
    ctx.rotate(-0.12);
    box(ctx, -16, 2, 32, 11, 2);
    ink(ctx, '#e23e57', 2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 8px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHIUSO', 0, 8);
    ctx.restore();
  },
};

/** Una supereroina in volo, pugno in avanti e mantello al vento. */
export const heroine: Sprite = {
  halfSize: 34,
  frames: 4,
  motion: 'flying',
  paint(ctx, phase) {
    const flap = Math.sin(phase * Math.PI * 2) * 3;
    // mantello
    ctx.beginPath();
    ctx.moveTo(2, -6);
    ctx.quadraticCurveTo(-12, -17 + flap, -30, -13 - flap);
    ctx.lineTo(-25, -2 + flap);
    ctx.quadraticCurveTo(-10, 0, 2, 3);
    ctx.closePath();
    ink(ctx, '#ffc42e', 2.5);
    // gambe e stivali
    for (const y of [2, 7]) {
      line(ctx, 8, INK, -8, 3, -22, y);
      line(ctx, 4, '#3f6fd1', -8, 3, -22, y);
      ellipse(ctx, -24, y, 4.5, 3.5);
      ink(ctx, '#e23e57', 2);
    }
    box(ctx, -11, -5, 18, 13, 5);
    ink(ctx, '#3f6fd1', 2.5);
    line(ctx, 3, '#ffc42e', -7, -3, -7, 6);
    line(ctx, 8, INK, 4, 4, 24, 4);
    line(ctx, 4, '#f0b98d', 4, 4, 22, 4);
    ellipse(ctx, 25, 4, 4.5);
    ink(ctx, '#e23e57', 2);
    // capelli, viso e maschera
    ctx.beginPath();
    ctx.moveTo(12, -18);
    ctx.bezierCurveTo(-2, -23, -8, -14, -14, -15 + flap);
    ctx.quadraticCurveTo(-8, -3, 5, -2);
    ctx.closePath();
    ink(ctx, '#a8442a', 2.5);
    ellipse(ctx, 9, -8, 8.5, 8);
    ink(ctx, '#f0b98d', 2.5);
    ctx.beginPath();
    ctx.arc(9, -9, 8.5, Math.PI, -0.35);
    ctx.quadraticCurveTo(8, -13, 1, -9);
    ink(ctx, '#a8442a', 2);
    eye(ctx, 12, -8, 3.2);
    line(ctx, 1.5, INK, 10, -3, 14, -3);
  },
};

/** Amo da pesca con un cuore come esca. */
export const hook: Sprite = {
  halfSize: 24,
  frames: 1,
  motion: 'flying',
  paint(ctx) {
    line(ctx, 1.5, INK, -22, 0, -10, 0);
    for (const [width, color] of [[7, INK], [3, '#dfe3ec']] as const) {
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(8, 0);
      ctx.bezierCurveTo(22, 0, 22, 15, 8, 14);
      ctx.lineTo(4, 9);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-5, 7);
    ctx.bezierCurveTo(-19, -3, -12, -14, -5, -7);
    ctx.bezierCurveTo(2, -14, 9, -3, -5, 7);
    ink(ctx, '#ff5d8f', 2.5);
  },
};
