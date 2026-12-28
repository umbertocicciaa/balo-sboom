import { chase } from '../../domain/survival/behaviors/chase';
import { zigzag } from '../../domain/survival/behaviors/zigzag';
import type { BossDefinition, ZombieDefinition } from '../../domain/survival/model/definitions';

export const walker: ZombieDefinition = {
  id: 'walker', sprite: 'zombie-walker', hp: 48, speed: 88, damage: 14, radius: 17, score: 10, coins: 10, knockbackResistance: 0, behavior: chase(),
};

export const runner: ZombieDefinition = {
  id: 'runner', sprite: 'zombie-runner', hp: 28, speed: 148, damage: 11, radius: 14, score: 15, coins: 15, knockbackResistance: 0,
  behavior: zigzag({ amplitude: 0.7, frequency: 5 }),
};

export const brute: ZombieDefinition = {
  id: 'brute', sprite: 'zombie-brute', hp: 210, speed: 60, damage: 28, radius: 25, score: 40, coins: 40, knockbackResistance: 0.7, behavior: chase(),
};

/** Più veloce di tutti i personaggi: non si semina, va colpito prima che arrivi. */
export const mini: ZombieDefinition = {
  id: 'mini', sprite: 'zombie-mini', hp: 12, speed: 255, damage: 8, radius: 11, score: 12, coins: 8, knockbackResistance: 0, behavior: chase(),
};

/** Un colpo solo, mirato e frequente. */
export const nonna: BossDefinition = {
  id: 'nonna', name: 'la Nonna Zombie', sprite: 'zombie-nonna', hp: 700, speed: 76, damage: 28, radius: 30, score: 200, coins: 150, knockbackResistance: 0.9, behavior: chase(),
  throws: { hazard: { sprite: 'slipper', speed: 330, damage: 13, radius: 13, lifetime: 2.2 }, interval: 1.7, windup: 0.5, range: 560, count: 1, spread: 0 },
};

/** Pizze in tutte le direzioni: si passa nei varchi. */
export const pizzaiolo: BossDefinition = {
  id: 'pizzaiolo', name: 'il Pizzaiolo Zombie', sprite: 'zombie-pizzaiolo', hp: 950, speed: 70, damage: 34, radius: 33, score: 225, coins: 175, knockbackResistance: 0.92, behavior: chase(),
  throws: { hazard: { sprite: 'pizza', speed: 210, damage: 14, radius: 15, lifetime: 3 }, interval: 3, windup: 0.7, range: 480, count: 9, spread: (Math.PI * 2) / 9 },
};

/** Un ventaglio di corone. */
export const king: BossDefinition = {
  id: 'king', name: 'il Re Zombie', sprite: 'zombie-king', hp: 1300, speed: 74, damage: 40, radius: 34, score: 250, coins: 200, knockbackResistance: 0.92, behavior: chase(),
  throws: { hazard: { sprite: 'crown', speed: 270, damage: 16, radius: 14, lifetime: 2.5 }, interval: 2.6, windup: 0.6, range: 540, count: 3, spread: 0.38 },
};

export const bosses: readonly BossDefinition[] = [nonna, pizzaiolo, king];
export const zombies: readonly ZombieDefinition[] = [walker, runner, brute, mini, ...bosses];
