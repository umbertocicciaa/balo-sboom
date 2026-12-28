import { expect, it } from 'vitest';
import { content } from '../../src/content';
import type { World } from '../../src/domain/survival/model/world';
import { createWorld } from '../../src/domain/survival/model/world';
import { botIntent } from '../bot';
import { play } from './simulate';

const { characters, maps, rules } = content;

it('stesso seme e stessi comandi danno la stessa partita', () => {
  const run = (): World => {
    const w = createWorld({ map: maps[0]!, character: characters[0]!, rules, seed: 1234 });
    play(w, 60, botIntent);
    return w;
  };
  const [a, b] = [run(), run()];
  expect([a.score, a.time, a.player.x, a.player.y]).toEqual([b.score, b.time, b.player.x, b.player.y]);
});
