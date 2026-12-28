import { expect, it } from 'vitest';
import { content } from '../../src/content';
import { walker } from '../../src/content/zombies';
import { Rng } from '../../src/domain/math/rng';
import { createWorld, MAX_ZOMBIES, spawnProjectile, spawnZombie } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { DT, quietRules } from '../helpers';

it('un passo con la mappa piena sta largamente nel tempo di un fotogramma', () => {
  const character = content.characters[0]!;
  const world = createWorld({ map: content.maps[0]!, character, rules: quietRules(), seed: 1 });
  const rng = new Rng(5);
  const samples: number[] = [];
  for (let i = 0; i < 900; i++) {
    while (world.zombies.active.length < MAX_ZOMBIES) spawnZombie(world, walker, rng.range(50, 1750), rng.range(50, 1350));
    for (let n = 0; n < 4; n++) spawnProjectile(world, character.weapon.projectile, world.player.x, world.player.y, rng.range(0, 6.28));
    world.player.hp = character.maxHp;
    world.events.length = 0;
    const start = performance.now();
    stepWorld(world, DT);
    samples.push(performance.now() - start);
  }
  const median = samples.sort((a, b) => a - b)[samples.length / 2]!;
  console.info(`passo mediano: ${median.toFixed(3)} ms`);
  // 16,7 ms per fotogramma: 2 ms lasciano margine anche a un telefono 5 volte più lento.
  expect(median).toBeLessThan(2);
});
