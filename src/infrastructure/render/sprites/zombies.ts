import type { Ctx, Sprite } from './sprite';
import { box, ellipse, eye, feet, INK, ink, line, shadow } from './sprite';

interface ZombieLook {
  readonly scale: number;
  readonly skin: string;
  readonly shirt: string;
  readonly width: number;
  readonly extra?: (ctx: Ctx) => void;
}

function zombie({ scale, skin, shirt, width, extra }: ZombieLook): Sprite {
  return {
    halfSize: Math.ceil(42 * scale),
    frames: 6,
    paint(ctx, phase) {
      const swing = Math.sin(phase * Math.PI * 2);
      ctx.scale(scale, scale);
      shadow(ctx, 24, width + 5);
      feet(ctx, phase, 22, width * 0.5, 6, '#57506e');
      ctx.rotate(swing * 0.06);
      // braccia tese in avanti, come da tradizione
      for (const y of [4, 10]) {
        line(ctx, 10, INK, 4, y, 25, y - 3 + swing * 2);
        line(ctx, 5, skin, 4, y, 25, y - 3 + swing * 2);
      }
      // maglietta strappata
      ctx.beginPath();
      ctx.moveTo(-width, 0);
      ctx.lineTo(width, 0);
      ctx.lineTo(width, 19);
      for (let i = 1; i <= 6; i++) ctx.lineTo(width - (i * width) / 3, i % 2 ? 14 : 20);
      ctx.closePath();
      ink(ctx, shirt);
      ellipse(ctx, 1, -12, 16, 15);
      ink(ctx, skin);
      // cervello in vista
      ctx.beginPath();
      ctx.moveTo(-13, -20);
      ctx.bezierCurveTo(-15, -31, -4, -31, -3, -27);
      ctx.bezierCurveTo(0, -33, 8, -30, 6, -24);
      ctx.quadraticCurveTo(-2, -19, -13, -20);
      ink(ctx, '#ff8fb1', 2.5);
      eye(ctx, 3, -13, 6.5, 0.2);
      eye(ctx, 14, -12, 4.5, 0.2);
      box(ctx, 1, -4, 14, 5, 2);
      ink(ctx, '#5c1f3a', 2);
      ctx.fillStyle = '#fff';
      ctx.fillRect(4, -4, 3, 3);
      ctx.fillRect(10, -2, 3, 3);
      extra?.(ctx);
    },
  };
}

export const walker = zombie({ scale: 0.95, skin: '#8fcf6a', shirt: '#4f7fd1', width: 12 });

export const runner = zombie({
  scale: 0.8, skin: '#c7dd55', shirt: '#e8503a', width: 10,
  extra: (ctx) => line(ctx, 5, '#e8503a', -15, -18, 16, -20),
});

export const brute = zombie({
  scale: 1.35, skin: '#5fae83', shirt: '#8a5cc2', width: 19,
  extra: (ctx) => line(ctx, 2.5, INK, -8, -12, -4, -6),
});

/** Testone, ciuccio e gambette: piccolo ma si riconosce subito. */
export const mini = zombie({
  scale: 0.56, skin: '#ff9d5c', shirt: '#fff6dc', width: 9,
  extra(ctx) {
    ellipse(ctx, 9, -2, 6.5);
    ink(ctx, '#3fa9f5', 3);
    ellipse(ctx, 11, -2, 2.5);
    ink(ctx, '#fff', 2);
    line(ctx, 4, INK, 0, -30, 3, -38);
  },
});

export const nonna = zombie({
  scale: 1.65, skin: '#b9cf8f', shirt: '#c2417c', width: 17,
  extra(ctx) {
    // chignon e capelli grigi
    ellipse(ctx, -9, -31, 7);
    ink(ctx, '#d5d3de', 2.5);
    ctx.beginPath();
    ctx.arc(0, -14, 16.5, Math.PI * 0.95, Math.PI * 1.8);
    ctx.quadraticCurveTo(0, -22, -16, -10);
    ink(ctx, '#d5d3de', 2.5);
    // occhiali
    for (const [x, r] of [[3, 7.5], [15, 5.5]] as const) {
      ellipse(ctx, x, -12, r);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#7a4a1e';
      ctx.stroke();
    }
    // grembiule a pois
    box(ctx, -9, 3, 18, 14, 3);
    ink(ctx, '#fff6dc', 2);
    ctx.fillStyle = '#e23e57';
    for (const [x, y] of [[-5, 7], [1, 11], [5, 6], [-4, 14]] as const) ctx.fillRect(x, y, 2, 2);
  },
});

export const pizzaiolo = zombie({
  scale: 1.8, skin: '#7fc4a0', shirt: '#ffffff', width: 19,
  extra(ctx) {
    // cappello da cuoco
    ctx.beginPath();
    ctx.moveTo(-11, -22);
    ctx.bezierCurveTo(-24, -34, -10, -42, -3, -36);
    ctx.bezierCurveTo(2, -44, 14, -41, 13, -34);
    ctx.bezierCurveTo(22, -31, 17, -23, 12, -22);
    ctx.closePath();
    ink(ctx, '#ffffff', 2.5);
    box(ctx, -12, -25, 25, 6, 2);
    ink(ctx, '#e23e57', 2);
    // baffi e macchia di pomodoro
    line(ctx, 4, INK, 8, -6, 0, -4);
    line(ctx, 4, INK, 8, -6, 17, -5);
    ellipse(ctx, -5, 8, 4, 3);
    ctx.fillStyle = '#e23e57';
    ctx.fill();
  },
});

export const king = zombie({
  scale: 1.85, skin: '#a884e0', shirt: '#2f2a45', width: 18,
  extra(ctx) {
    // corona
    ctx.beginPath();
    for (const [x, y] of [[-12, -22], [-14, -37], [-6, -30], [1, -40], [8, -30], [16, -36], [14, -22]] as const) ctx.lineTo(x, y);
    ctx.closePath();
    ink(ctx, '#ffc42e', 2.5);
  },
});
