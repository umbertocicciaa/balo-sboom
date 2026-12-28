import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { createWorld } from '../../src/domain/survival/model/world';
import { botIntent } from '../bot';
import { combinations, play } from './simulate';

const { rules } = content;

/** Raggiunta questa ondata il personaggio è promosso: inutile simulare oltre. */
const TARGET_WAVE = 5;
/** Il giocatore simulato non sa aggirare i fiumi: gli basta superare di solito le prime due ondate. */
const MIN_AVERAGE_WAVE = 2.5;

/** Le partite lunghe sono divise in più file, che Vitest esegue in parallelo. */
const SHARDS = 6;

export const playthroughSuite = (shard: number): void =>
  describe.each(combinations.filter((_, i) => i % SHARDS === shard))('$name', ({ map, character }) => {
  it('un giocatore che si muove supera le prime ondate, uno fermo prima o poi perde', () => {
    let waves = 0;
    for (const seed of [1, 2, 3]) {
      const active = createWorld({ map, character, rules, seed });
      play(active, 600, botIntent, (w) => w.wave.number >= TARGET_WAVE);
      waves += active.wave.number;
      const idle = createWorld({ map, character, rules, seed });
      play(idle, 600);
      expect(idle.player.hp).toBe(0);
    }
    expect(waves / 3).toBeGreaterThanOrEqual(MIN_AVERAGE_WAVE);
  });
});
