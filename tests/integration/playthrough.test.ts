import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import type { World } from '../../src/domain/model/world';
import { createWorld } from '../../src/domain/model/world';
import { botIntent } from '../bot';
import { combinations, play } from './simulate';

const { characters, maps, rules } = content;

/** Raggiunta questa ondata il personaggio è promosso: inutile simulare oltre. */
const TARGET_WAVE = 5;

describe.each(combinations)('$name', ({ map, character }) => {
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
    expect(waves / 3).toBeGreaterThanOrEqual(TARGET_WAVE - 1);
  });
});

it('stesso seme e stessi comandi danno la stessa partita', () => {
  const run = (): World => {
    const w = createWorld({ map: maps[0]!, character: characters[0]!, rules, seed: 1234 });
    play(w, 60, botIntent);
    return w;
  };
  const [a, b] = [run(), run()];
  expect([a.score, a.time, a.player.x, a.player.y]).toEqual([b.score, b.time, b.player.x, b.player.y]);
});
