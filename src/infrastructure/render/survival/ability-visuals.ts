/** Il minimo che serve per disegnare un'abilità. */
export interface EffectsCanvas {
  particle(x: number, y: number, angle: number, speed: number, size: number, color: string, duration?: number): void;
  ring(x: number, y: number, radius: number, color: string): void;
}

export type AbilityVisual = (fx: EffectsCanvas, x: number, y: number, angle: number) => void;

export const defaultAbilityVisual: AbilityVisual = (fx, x, y) => fx.ring(x, y, 140, '#ffffff');

/** Effetto opzionale per personaggio; chi non è in elenco usa quello predefinito. */
export const abilityVisuals: Readonly<Record<string, AbilityVisual>> = {
  architetto(fx, x, y) {
    fx.ring(x, y, 90, '#7db7ff');
    fx.ring(x, y, 170, '#ffffff');
  },
  pescatore(fx, x, y) {
    fx.ring(x, y, 340, '#ff5d8f');
    for (let i = 0; i < 36; i++) fx.particle(x, y, (i / 36) * Math.PI * 2, 500 + Math.random() * 500, 5 + Math.random() * 5, i % 2 ? '#ff5d8f' : '#ffc2d6', 0.6);
  },
  naso(fx, x, y, angle) {
    for (let i = 0; i < 60; i++) {
      const a = angle + (Math.random() - 0.5) * 1.9;
      fx.particle(x, y, a, 500 + Math.random() * 800, 5 + Math.random() * 9, i % 3 ? '#9bd13c' : '#dff7a8', 0.45 + Math.random() * 0.3);
    }
  },
};
