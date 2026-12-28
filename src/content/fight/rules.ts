import type { FightRules } from '../../domain/fight/model/definitions';

/** Tutto il bilanciamento dell'incontro in un solo posto. */
export const fightRules: FightRules = {
  roundsToWin: 2,
  maxRounds: 5,
  roundTime: 60,
  introTime: 1.6,
  overTime: 2.6,
  maxEnergy: 100,
  chargeRate: 34,
  energyPerDamage: { dealt: 0.8, taken: 0.55 },
  chipDamage: 0.12,
  comboDecay: 0.1,
  minComboDamage: 0.35,
  maxComboHits: 14,
  maxJuggles: 1,
};
