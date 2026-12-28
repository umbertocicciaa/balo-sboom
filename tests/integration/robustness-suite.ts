import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { isFree } from '../../src/domain/survival/navigation/collision';
import { Rng } from '../../src/domain/math/rng';
import { changeCharacter } from '../../src/domain/survival/model/actions';
import { createWorld } from '../../src/domain/survival/model/world';
import { combinations, play } from './simulate';

const { characters, rules } = content;

/** Divise in più file, che Vitest esegue in parallelo. */
const SHARDS = 3;

export const robustnessSuite = (shard: number): void =>
  describe.each(combinations.filter((_, i) => i % SHARDS === shard))('$name', ({ map, character }) => {
  it('con comandi casuali lo stato resta sempre valido', () => {
    const world = createWorld({ map, character, rules, seed: 9 });
    const rng = new Rng(99);
    play(world, 90, (w) => {
      w.player.hp = Math.max(w.player.hp, 40);
      if (rng.next() < 0.05) Object.assign(w.intent, { moveX: rng.range(-1, 1), moveY: rng.range(-1, 1), ability: rng.next() < 0.5, manualAim: rng.next() < 0.3, aimX: rng.range(-1, 1), aimY: rng.range(-1, 1) });
      if (rng.next() < 0.01) changeCharacter(w, rng.pick(characters)!);
      if (!isFree(map, w.player.x, w.player.y, w.player.character.radius - 2)) throw new Error(`giocatore incastrato in ${w.player.x},${w.player.y}`);
      for (const z of w.zombies.active) if (!Number.isFinite(z.x + z.y + z.hp)) throw new Error('zombie con valori non validi');
    });
    expect(world.time).toBeCloseTo(90);
    expect(world.player.hp).toBeLessThanOrEqual(world.player.character.maxHp);
  });
});
