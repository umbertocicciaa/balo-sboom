import type { GameEvent } from '../../../domain/survival/model/events';
import type { Tone } from '../web-audio';

export const survivalTones: Partial<Record<GameEvent['type'], Tone>> = {
  shotFired: { from: 620, to: 240, duration: 0.07, volume: 0.05, wave: 'square' },
  zombieHit: { from: 190, to: 90, duration: 0.06, volume: 0.06, wave: 'triangle' },
  zombieKilled: { from: 260, to: 50, duration: 0.18, volume: 0.12, wave: 'sawtooth' },
  zombieThrew: { from: 380, to: 760, duration: 0.16, volume: 0.13, wave: 'triangle' },
  playerHit: { from: 170, to: 60, duration: 0.25, volume: 0.22, wave: 'sawtooth' },
  playerDied: { from: 440, to: 400, duration: 0.18, volume: 0.18, wave: 'triangle', melody: [1, 0.84, 0.67, 0.5] },
  abilityUsed: { from: 130, to: 900, duration: 0.3, volume: 0.16, wave: 'sawtooth' },
  characterChanged: { from: 440, to: 460, duration: 0.08, volume: 0.14, wave: 'triangle', melody: [1, 1.5] },
  chestOpened: { from: 520, to: 530, duration: 0.09, volume: 0.15, wave: 'triangle', melody: [1, 1.25, 1.5, 2] },
  perkBought: { from: 660, to: 670, duration: 0.08, volume: 0.15, wave: 'square', melody: [1, 1.33, 1, 1.33, 2] },
  weaponBoxOpened: { from: 330, to: 340, duration: 0.17, volume: 0.13, wave: 'triangle', melody: [1, 1.19, 1.5, 1.19, 1.5, 1.78, 1.5, 1.78, 2, 1.78, 2, 2.38, 2, 2.38, 2.67, 3] },
  weaponRevealed: { from: 520, to: 540, duration: 0.12, volume: 0.17, wave: 'square', melody: [1, 1.5, 2] },
  weaponTaken: { from: 240, to: 620, duration: 0.14, volume: 0.17, wave: 'sawtooth', melody: [1, 1.5] },
  purchaseDenied: { from: 160, to: 120, duration: 0.12, volume: 0.15, wave: 'square', melody: [1, 0.8] },
  waveStarted: { from: 200, to: 205, duration: 0.14, volume: 0.15, wave: 'square', melody: [1, 1, 1.5] },
  waveCleared: { from: 390, to: 395, duration: 0.1, volume: 0.14, wave: 'triangle', melody: [1, 1.33, 1.67] },
};
