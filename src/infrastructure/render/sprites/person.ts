import type { Ctx, Sprite } from './sprite';
import { ellipse, eye, feet, INK, ink, line, shadow } from './sprite';

export interface PersonLook {
  readonly skin: string;
  readonly shoes: string;
  readonly brows: string;
  /** Capelli dietro alla testa. */
  readonly back?: (ctx: Ctx, swing: number) => void;
  readonly outfit: (ctx: Ctx) => void;
  /** Tutto ciò che sta sopra al viso: frangia, occhiali, cappello. */
  readonly front: (ctx: Ctx) => void;
  /** Sostituisce le scarpe normali. */
  readonly footwear?: (ctx: Ctx, phase: number) => void;
}

/** Corporatura comune dei personaggi umani: ogni personaggio aggiunge solo ciò che lo distingue. */
export function person(look: PersonLook): Sprite {
  return {
    halfSize: 40,
    frames: 6,
    paint(ctx, phase) {
      const swing = Math.sin(phase * Math.PI * 2);
      shadow(ctx, 24, 18);
      line(ctx, 4, INK, -5, 14, -5, 21);
      line(ctx, 4, INK, 6, 14, 6, 21);
      if (look.footwear) look.footwear(ctx, phase);
      else feet(ctx, phase, 22, 7, 6, look.shoes);
      ctx.translate(0, Math.abs(swing) * -1.5);
      look.back?.(ctx, swing);
      look.outfit(ctx);
      for (const [x, side] of [[-12, 1], [12, -1]] as const) {
        line(ctx, 8, INK, x, 5, x - side * 5, 13 + swing * side * 2);
        line(ctx, 3.5, look.skin, x, 5, x - side * 5, 13 + swing * side * 2);
      }
      ellipse(ctx, 1, -12, 15, 15);
      ink(ctx, look.skin);
      eye(ctx, 2, -11, 5);
      eye(ctx, 12, -11, 4.5);
      line(ctx, 2.5, look.brows, -2, -18, 4, -19);
      line(ctx, 2.5, look.brows, 10, -19, 15, -18);
      line(ctx, 2, INK, 4, -3, 8, -2, 12, -4);
      look.front(ctx);
    },
  };
}
