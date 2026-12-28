import type { Ctx } from './sprites/sprite';
import { ellipse, line } from './sprites/sprite';

export const TILE = 320;

/** Come si disegna una piastrella ripetibile di terreno. */
export interface Theme {
  readonly ground: string;
  readonly outside: string;
  readonly paint: (ctx: Ctx) => void;
}

const spots = [[40, 60], [190, 34], [270, 130], [110, 170], [220, 230], [60, 270], [150, 290]] as const;

const tufts = (ctx: Ctx, color: string, every: number): void => {
  spots.forEach(([x, y], i) => {
    if (i % every === 0) line(ctx, 3, color, x - 7, y - 8, x - 3, y, x, y - 11, x + 3, y, x + 8, y - 7);
  });
};

const blotches = (ctx: Ctx, dark: string, light: string): void => {
  spots.forEach(([x, y], i) => {
    ellipse(ctx, x, y, 9 + (i % 3) * 6, 5 + (i % 3) * 3);
    ctx.fillStyle = i % 2 ? dark : light;
    ctx.fill();
  });
};

export const themes: Readonly<Record<string, Theme>> = {
  /** Terra secca ed erba bruciata dal sole. */
  archaeological: {
    ground: '#dcc487',
    outside: '#8c7a45',
    paint(ctx) {
      blotches(ctx, '#cfb471', '#e6d39d');
      tufts(ctx, '#9ea552', 2);
    },
  },
  sand: {
    ground: '#f3dba0',
    outside: '#b89a5c',
    paint(ctx) {
      blotches(ctx, '#e8ca86', '#fae8b9');
      line(ctx, 3, '#e0bf78', 90, 100, 104, 94, 118, 100, 132, 94);
      line(ctx, 3, '#e0bf78', 226, 180, 240, 174, 254, 180);
    },
  },
  /** Cotto chiaro con piastrelle di maiolica blu. */
  majolica: {
    ground: '#f4e6cb',
    outside: '#5f8f5a',
    paint(ctx) {
      for (let i = 0; i <= 4; i++) {
        line(ctx, 2, '#e4d1ac', i * 80, 0, i * 80, TILE);
        line(ctx, 2, '#e4d1ac', 0, i * 80, TILE, i * 80);
      }
      for (const [x, y] of [[40, 40], [200, 200]] as const) {
        for (let p = 0; p < 4; p++) {
          ellipse(ctx, x + Math.cos((p * Math.PI) / 2) * 13, y + Math.sin((p * Math.PI) / 2) * 13, 10, 5, (p * Math.PI) / 2);
          ctx.fillStyle = '#a5c6e2';
          ctx.fill();
        }
        ellipse(ctx, x, y, 5);
        ctx.fillStyle = '#f6cf5c';
        ctx.fill();
      }
    },
  },
  /** Selciato chiaro di un borgo di collina. */
  'old-town': {
    ground: '#e0cdb0',
    outside: '#8f8a5a',
    paint(ctx) {
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 5; col++) {
          if ((row * 2 + col * 3) % 5 === 0) continue;
          ctx.beginPath();
          ctx.roundRect(col * 64 + (row % 2) * 20 + 3, row * 40 + 3, 52, 33, 8);
          ctx.fillStyle = (row + col) % 3 ? '#e8d8be' : '#d6c1a1';
          ctx.fill();
        }
      }
    },
  },
  /** Pascolo di montagna con sassi affioranti. */
  mountain: {
    ground: '#a9bf7f',
    outside: '#5f6f55',
    paint(ctx) {
      blotches(ctx, '#9ab16f', '#b7ca90');
      tufts(ctx, '#7f9a56', 2);
      for (const [x, y] of [[130, 80], [250, 210], [30, 180]] as const) {
        ellipse(ctx, x, y, 8, 5.5);
        ctx.fillStyle = '#a59c93';
        ctx.fill();
        ellipse(ctx, x + 10, y + 5, 4.5, 3);
        ctx.fill();
      }
    },
  },
  cobblestone: {
    ground: '#b9bcc4',
    outside: '#5d6b62',
    paint(ctx) {
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
          if ((row * 3 + col * 5) % 4 === 0) continue;
          ctx.beginPath();
          ctx.roundRect(col * 40 + 3, row * 40 + 3, 34, 34, 9);
          ctx.fillStyle = (row + col * 2) % 3 ? '#c3c6cd' : '#aeb2bb';
          ctx.fill();
        }
      }
    },
  },
};

export function themeById(id: string): Theme {
  const theme = themes[id];
  if (!theme) throw new Error(`Tema mancante: "${id}" (registralo in render/themes.ts)`);
  return theme;
}

export function createGround(target: Ctx, theme: Theme): CanvasPattern {
  const tile = document.createElement('canvas');
  tile.width = tile.height = TILE;
  const ctx = tile.getContext('2d')!;
  ctx.fillStyle = theme.ground;
  ctx.fillRect(0, 0, TILE, TILE);
  theme.paint(ctx);
  return target.createPattern(tile, 'repeat')!;
}
