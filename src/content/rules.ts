import type { GameRules } from '../domain/survival/model/definitions';
import { perks } from './perks';
import { powerUps } from './power-ups';
import { boss, brute, runner, walker } from './zombies';

/** Tutto il bilanciamento della partita in un solo posto. */
export const rules: GameRules = {
  waves: {
    firstDelay: 1.5,
    breakDuration: 4,
    zombieCount: (wave) => 15 + wave * 5,
    spawnInterval: (wave) => Math.max(0.16, 0.5 - wave * 0.04),
    hpMultiplier: (wave) => 1 + (wave - 1) * 0.12,
    // Il tetto lascia sempre una via di fuga anche ai personaggi più lenti.
    speedMultiplier: (wave) => Math.min(1.3, 1 + (wave - 1) * 0.04),
    spawnTable: [
      { zombie: walker, weight: 10, fromWave: 1 },
      { zombie: runner, weight: 4, fromWave: 1 },
      { zombie: brute, weight: 2, fromWave: 2 },
    ],
    boss: { zombie: boss, everyWaves: 5 },
  },
  chests: { firstDelay: 20, interval: 18, chance: 0.4, maxOnMap: 2 },
  powerUps,
  perks,
};
