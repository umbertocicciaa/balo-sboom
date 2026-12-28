import type { TurnEvent } from '../../../domain/turns/model/events';
import type { Tone } from '../web-audio';

export const turnsTones: Partial<Record<TurnEvent['type'], Tone>> = {
  battleStarted: { from: 392, to: 396, duration: 0.11, volume: 0.14, wave: 'square', melody: [1, 1.19, 1.5, 1.19, 1.5, 2] },
  creatureEntered: { from: 300, to: 640, duration: 0.18, volume: 0.13, wave: 'triangle' },
  moveUsed: { from: 520, to: 190, duration: 0.22, volume: 0.11, wave: 'sawtooth' },
  moveMissed: { from: 320, to: 200, duration: 0.14, volume: 0.1, wave: 'triangle', melody: [1, 0.8] },
  creatureHurt: { from: 200, to: 55, duration: 0.16, volume: 0.2, wave: 'sawtooth' },
  creatureHealed: { from: 520, to: 540, duration: 0.09, volume: 0.13, wave: 'triangle', melody: [1, 1.25, 1.5, 2] },
  stageChanged: { from: 440, to: 520, duration: 0.09, volume: 0.11, wave: 'square', melody: [1, 1.33] },
  statusGained: { from: 340, to: 250, duration: 0.13, volume: 0.13, wave: 'square', melody: [1, 0.84, 1, 0.84] },
  turnSkipped: { from: 220, to: 190, duration: 0.2, volume: 0.1, wave: 'triangle', melody: [1, 0.9] },
  creatureFainted: { from: 420, to: 60, duration: 0.55, volume: 0.2, wave: 'sawtooth' },
  battleOver: { from: 520, to: 530, duration: 0.14, volume: 0.15, wave: 'triangle', melody: [1, 1.25, 1.5, 1.25, 1.5, 2] },
};
