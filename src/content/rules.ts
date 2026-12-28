import type { GameRules } from '../domain/model/definitions';
import { perks } from './perks';
import { powerUps } from './power-ups';
import { boss, brute, runner, walker } from './zombies';

/** Tutto il bilanciamento della partita in un solo posto. */
export const rules: GameRules = {
  waves: {
    firstDelay: 1.5,
    breakDuration: 4,
    zombieCount: (wave) => 8 + wave * 4,
    spawnInterval: (wave) => Math.max(0.22, 0.9 - wave * 0.08),
    hpMultiplier: (wave) => 1.1 + (wave - 1) * 0.1,
    spawnTable: [
      { zombie: walker, weight: 10, fromWave: 1 },
      { zombie: runner, weight: 5, fromWave: 2 },
      { zombie: brute, weight: 2, fromWave: 3 },
    ],
    boss: { zombie: boss, everyWaves: 5 },
  },
  chests: { firstDelay: 3, interval: 11, maxOnMap: 3 },
  powerUps,
  perks,
};
