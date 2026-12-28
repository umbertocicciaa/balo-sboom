import { chase } from '../../domain/behaviors/chase';
import { zigzag } from '../../domain/behaviors/zigzag';
import type { ZombieDefinition } from '../../domain/model/definitions';

export const walker: ZombieDefinition = {
  id: 'walker', sprite: 'zombie-walker', hp: 38, speed: 70, damage: 10, radius: 17, score: 10, coins: 10, knockbackResistance: 0, behavior: chase(),
};

export const runner: ZombieDefinition = {
  id: 'runner', sprite: 'zombie-runner', hp: 24, speed: 132, damage: 8, radius: 14, score: 15, coins: 15, knockbackResistance: 0,
  behavior: zigzag({ amplitude: 0.7, frequency: 5 }),
};

export const brute: ZombieDefinition = {
  id: 'brute', sprite: 'zombie-brute', hp: 170, speed: 46, damage: 22, radius: 25, score: 40, coins: 40, knockbackResistance: 0.7, behavior: chase(),
};

export const boss: ZombieDefinition = {
  id: 'boss', sprite: 'zombie-boss', hp: 850, speed: 58, damage: 32, radius: 34, score: 250, coins: 200, knockbackResistance: 0.92, behavior: chase(),
};

export const zombies: readonly ZombieDefinition[] = [walker, runner, brute, boss];
