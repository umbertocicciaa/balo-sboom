import type { Sprite } from './sprite';
import { box, ellipse, INK, ink, line, shadow } from './sprite';

/* La cassa delle armi e ciò che sparano le armi che ne escono. */

function crate(open: boolean): Sprite {
  return {
    halfSize: 62,
    frames: 1,
    paint(ctx) {
      shadow(ctx, 24, 50);
      if (open) {
        box(ctx, -46, -36, 92, 20, 5);
        ink(ctx, '#2c6fa8');
        box(ctx, -42, -16, 84, 14, 2);
        ink(ctx, '#1d1a2b');
      }
      box(ctx, -46, -8, 92, 34, 5);
      ink(ctx, '#3f8fd6');
      for (const y of [4, 15]) line(ctx, 2, '#2c6fa8', -42, y, 42, y);
      if (!open) {
        box(ctx, -49, -26, 98, 20, 7);
        ink(ctx, '#4fb3ff');
      }
      for (const x of [-34, 26]) {
        box(ctx, x, open ? -8 : -26, 8, open ? 34 : 52, 1);
        ink(ctx, '#ffc42e', 2);
      }
      ellipse(ctx, 0, 6, 13);
      ink(ctx, '#ffc42e', 2.5);
      ctx.fillStyle = INK;
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 7);
    },
  };
}

export const weaponBox = crate(false);
export const weaponBoxOpen = crate(true);

export const pea: Sprite = {
  halfSize: 9,
  frames: 1,
  paint(ctx) {
    ellipse(ctx, 0, 0, 6);
    ink(ctx, '#7ccf3f', 2);
    ellipse(ctx, 2, -2, 1.6);
    ctx.fillStyle = '#efffd0';
    ctx.fill();
  },
};

export const waterDrop: Sprite = {
  halfSize: 13,
  frames: 1,
  paint(ctx) {
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-1, -8, 5, -6);
    ctx.quadraticCurveTo(12, 0, 5, 6);
    ctx.quadraticCurveTo(-1, 8, -11, 0);
    ink(ctx, '#6fd0ff', 2);
    ellipse(ctx, 4, -2, 2, 1.4);
    ctx.fillStyle = '#fff';
    ctx.fill();
  },
};

export const confetti: Sprite = {
  halfSize: 13,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    for (const [x, y, color] of [[-5, -5, '#ff5d8f'], [5, -3, '#ffc42e'], [-3, 5, '#4fb3ff'], [6, 6, '#9bd13c']] as const) {
      box(ctx, x - 3.5, y - 2.5, 7, 5, 1);
      ink(ctx, color, 1.5);
    }
  },
};

export const arancino: Sprite = {
  halfSize: 18,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(15, 0, 12, 9);
    ctx.quadraticCurveTo(0, 16, -12, 9);
    ctx.quadraticCurveTo(-15, 0, 0, -14);
    ink(ctx, '#e8962e', 2.5);
    for (const [x, y] of [[-5, 1], [2, -5], [6, 5], [-3, 8], [1, 2]] as const) line(ctx, 2, '#a85f14', x, y, x + 1.5, y + 1);
  },
};

export const salami: Sprite = {
  halfSize: 13,
  frames: 1,
  motion: 'spin',
  paint(ctx) {
    ellipse(ctx, 0, 0, 9.5, 8.5);
    ink(ctx, '#c2324a', 2.5);
    ctx.fillStyle = '#ffd9d2';
    for (const [x, y] of [[-4, -3], [3, -4], [4, 3], [-2, 4], [0, 0]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

export const ndujaBomb: Sprite = {
  halfSize: 24,
  frames: 4,
  paint(ctx, phase) {
    // scintille della miccia, alle spalle della bomba
    const flick = Math.sin(phase * Math.PI * 2) * 2;
    line(ctx, 3, INK, -12, 0, -19, -4);
    ellipse(ctx, -20, -5, 3.5 + flick * 0.5);
    ink(ctx, '#ffc42e', 1.5);
    ellipse(ctx, 1, 0, 15);
    ink(ctx, '#d8432f', 3);
    for (const x of [-6, 1, 8]) line(ctx, 1.8, '#ffd9b0', x, -11, x, 11);
    ellipse(ctx, 6, -6, 3.5, 2.5, 0.6);
    ctx.fillStyle = '#fff';
    ctx.fill();
  },
};

export const sboomRay: Sprite = {
  halfSize: 28,
  frames: 4,
  paint(ctx, phase) {
    const pulse = Math.sin(phase * Math.PI * 2) * 1.5;
    line(ctx, 15 + pulse, INK, -18, 0, 16, 0);
    line(ctx, 10 + pulse, '#ffc42e', -18, 0, 16, 0);
    line(ctx, 4, '#ffffff', -14, 0, 16, 0);
    for (const x of [-10, 4]) {
      ellipse(ctx, x, 0, 4, 13);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ff5d8f';
      ctx.stroke();
    }
  },
};
