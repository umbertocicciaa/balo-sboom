import type { GameRules } from '../domain/survival/model/definitions';
import { perks } from './perks';
import { powerUps } from './power-ups';
import { weapons } from './weapons';
import { bosses, brute, mini, runner, walker } from './zombies';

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
      { zombie: mini, weight: 1, fromWave: 2, pack: 3 },
    ],
    bosses: { lineup: bosses, everyWaves: 3, count: (appearance) => Math.min(3, appearance) },
  },
  chests: { firstDelay: 20, interval: 18, chance: 0.4, maxOnMap: 2 },
  powerUps,
  perks,
  weaponBox: { cost: 950, rollTime: 3, offerTime: 9, weapons },
};
