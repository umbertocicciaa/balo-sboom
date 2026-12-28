import type { WeaponTier } from '../../../domain/survival/model/definitions';

/** Il colore della luce che esce dalla cassa dice subito quanto vale l'arma. */
export const tierColors: Readonly<Record<WeaponTier, string>> = { weak: '#cfcbdd', good: '#4fb3ff', strong: '#c86bff', legendary: '#ffc42e' };
