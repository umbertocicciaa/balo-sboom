import type { FightEvent } from '../../../domain/fight/model/events';
import type { Tone } from '../web-audio';

export const fightTones: Partial<Record<FightEvent['type'], Tone>> = {
  roundStarted: { from: 330, to: 335, duration: 0.12, volume: 0.14, wave: 'square', melody: [1, 1.25, 1.5] },
  fightCalled: { from: 880, to: 870, duration: 0.3, volume: 0.16, wave: 'triangle' },
  moveStarted: { from: 420, to: 190, duration: 0.07, volume: 0.05, wave: 'triangle' },
  superStarted: { from: 110, to: 980, duration: 0.6, volume: 0.17, wave: 'sawtooth' },
  projectileFired: { from: 640, to: 210, duration: 0.12, volume: 0.08, wave: 'square' },
  projectilesClashed: { from: 900, to: 120, duration: 0.2, volume: 0.13, wave: 'square' },
  fighterHit: { from: 210, to: 55, duration: 0.13, volume: 0.2, wave: 'sawtooth' },
  fighterBlocked: { from: 520, to: 380, duration: 0.06, volume: 0.1, wave: 'square' },
  fighterJumped: { from: 260, to: 520, duration: 0.1, volume: 0.07, wave: 'triangle' },
  fighterFell: { from: 110, to: 40, duration: 0.2, volume: 0.18, wave: 'triangle' },
  energyMissing: { from: 160, to: 120, duration: 0.12, volume: 0.13, wave: 'square', melody: [1, 0.8] },
  knockedOut: { from: 300, to: 40, duration: 0.6, volume: 0.24, wave: 'sawtooth' },
  timeUp: { from: 700, to: 690, duration: 0.16, volume: 0.15, wave: 'square', melody: [1, 1, 1] },
  roundOver: { from: 520, to: 530, duration: 0.13, volume: 0.15, wave: 'triangle', melody: [1, 1.25, 1.5, 2] },
};
