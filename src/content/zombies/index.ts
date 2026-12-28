import { chase } from '../../domain/survival/behaviors/chase';
import { zigzag } from '../../domain/survival/behaviors/zigzag';
import type { ZombieDefinition } from '../../domain/survival/model/definitions';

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

export const boss: ZombieDefinition = {
  id: 'boss', sprite: 'zombie-boss', hp: 1300, speed: 74, damage: 40, radius: 34, score: 250, coins: 200, knockbackResistance: 0.92, behavior: chase(),
};

export const zombies: readonly ZombieDefinition[] = [walker, runner, brute, boss];
