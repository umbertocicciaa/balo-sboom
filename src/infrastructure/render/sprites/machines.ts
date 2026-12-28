import type { Sprite } from './sprite';
import { box, ellipse, ink, line, shadow } from './sprite';

/** Distributore automatico: cambia solo colore e simbolo. */
export function machine(color: string, icon: string): Sprite {
  return {
    halfSize: 58,
    frames: 1,
    paint(ctx) {
      shadow(ctx, 22, 34);
      box(ctx, -26, -48, 52, 70, 7);
      ink(ctx, color);
      box(ctx, -20, -30, 40, 28, 4);
      ink(ctx, '#fff6dc', 2.5);
      ctx.font = '21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1d1a2b';
      ctx.fillText(icon, 0, -15);
      // insegna luminosa, fessura per le monete e sportello
      box(ctx, -30, -56, 60, 16, 6);
      ink(ctx, '#ffc42e');
      for (const x of [-18, -6, 6, 18]) {
        ellipse(ctx, x, -48, 2.4);
        ctx.fillStyle = '#fff';
        ctx.fill();
      }
      box(ctx, -18, 5, 24, 10, 3);
      ink(ctx, '#3a3550', 2.5);
      line(ctx, 3, '#1d1a2b', 15, 5, 15, 12);
    },
  };
}
