import { expect, it } from 'vitest';
import { content } from '../../src/content';
import { mini } from '../../src/content/zombies';
import { spawnZombie } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { DT, world } from '../helpers';

const cases = content.characters.flatMap((c) => [[c.id, 'fermo', 0, c], [c.id, 'in fuga', 1, c]] as const);

// Un mini zombie dentro al personaggio era fuori tiro: i colpi partono dal bordo.
it.each(cases)('%s %s si libera dei mini zombie che gli sono addosso', (_id, _how, moveX, character) => {
  const w = world({ character });
  for (let i = 0; i < 3; i++) spawnZombie(w, mini, w.player.x, w.player.y);
  w.intent.moveX = moveX;
  for (let t = 0; t < 4; t += DT) stepWorld(w, DT);
  expect(w.kills).toBe(3);
});
