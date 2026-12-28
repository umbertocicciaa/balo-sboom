import type { TurnLevel } from '../../domain/turns/model/content';
import type { TurnRules } from '../../domain/turns/model/definitions';
import { heavy } from './moves';
import { forza } from './types';

/** Tutto il bilanciamento della sfida a turni in un solo posto. */
export const turnRules: TurnRules = {
  teamSize: 3,
  damageScale: 0.47,
  damageSpread: [0.88, 1.08],
  sameTypeBonus: 1.2,
  superEffective: 1.7,
  resisted: 0.6,
  placeBonus: 1.15,
  criticalChance: 0.07,
  criticalBonus: 1.5,
  maxStage: 3,
  stageStep: 0.4,
  dazedTurns: [1, 2],
  stickyDamage: 1 / 14,
  stickySpeed: 0.6,
  lastResort: { ...heavy('Testata disperata', forza, 'Fa male anche a chi la dà.'), accuracy: 1, recoil: 0.25, sprite: '' },
};

export const turnLevels: readonly TurnLevel[] = [
  { id: 'facile', name: 'Facile', description: 'Va un po’ a caso.', icon: '🐣', cpu: { distraction: 0.7, foresight: 0 } },
  { id: 'medio', name: 'Medio', description: 'Conosce i tipi.', icon: '🧠', cpu: { distraction: 0.25, foresight: 0.3 } },
  { id: 'difficile', name: 'Difficile', description: 'Non sbaglia una mossa.', icon: '👑', cpu: { distraction: 0, foresight: 0.75 } },
];
