import { expect, it } from 'vitest';
import { content } from '../../src/content';
import { createWorld } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { botIntent } from '../bot';
import { DT } from '../helpers';
import { combinations } from './simulate';

/** Oltre si smette di simulare: conta solo che ci arrivino in pochi. */
const LAST_WAVE = 9;
/** Una combinazione ogni tre: ci sono comunque tutti i personaggi e tutte le mappe. */
const sample = combinations.filter((_, i) => i % 3 === 0);

it('il survival morde da subito: danni già dalle prime ondate, pochi arrivano lontano', () => {
  const reached: number[] = [];
  let earlyDamage = 0;
  let chests = 0;
  let minutes = 0;
  for (const [i, { map, character }] of sample.entries()) {
    const world = createWorld({ map, character, rules: content.rules, seed: i + 1 });
    while (world.player.hp > 0 && world.wave.number < LAST_WAVE) {
      botIntent(world);
      stepWorld(world, DT);
      for (const e of world.events) {
        if (e.type === 'playerHit' && world.wave.number <= 3) earlyDamage += e.damage;
        if (e.type === 'chestOpened') chests++;
      }
      world.events.length = 0;
    }
    reached.push(world.wave.number);
    minutes += world.time / 60;
  }
  reached.sort((a, b) => a - b);
  const median = reached[Math.floor(reached.length / 2)]!;
  expect(median, 'ondata raggiunta di solito').toBeGreaterThanOrEqual(4);
  expect(median, 'ondata raggiunta di solito').toBeLessThanOrEqual(8);
  expect(earlyDamage / sample.length, 'danni nelle prime tre ondate').toBeGreaterThan(20);
  expect(chests / minutes, 'chest raccolte al minuto').toBeLessThan(1.3);
});
