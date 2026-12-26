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

export const themes: Readonly<Record<string, Theme>> = {
  dirt: {
    ground: '#e3bd82',
    outside: '#8d6a43',
    paint(ctx) {
      spots.forEach(([x, y], i) => {
        ellipse(ctx, x, y, 9 + (i % 3) * 6, 5 + (i % 3) * 3);
        ctx.fillStyle = i % 2 ? '#d4aa6c' : '#eccb97';
        ctx.fill();
      });
      line(ctx, 3, '#c79b5c', 96, 96, 112, 104, 108, 118);
      line(ctx, 3, '#c79b5c', 240, 180, 256, 174);
    },
  },
  grass: {
    ground: '#8ed06c',
    outside: '#4b8a48',
    paint(ctx) {
      spots.forEach(([x, y], i) => {
        if (i % 3 === 0) {
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            ellipse(ctx, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.4);
            ctx.fillStyle = '#fff6dc';
            ctx.fill();
          }
          ellipse(ctx, x, y, 3);
          ctx.fillStyle = '#ffc42e';
          ctx.fill();
        } else {
          line(ctx, 3, '#6fb552', x - 7, y - 8, x - 3, y, x, y - 11, x + 3, y, x + 8, y - 7);
        }
      });
    },
  },
};
