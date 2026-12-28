import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { createWorld } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { botIntent } from '../bot';
import { DT } from '../helpers';
import { combinations } from './simulate';

/** Oltre si smette di simulare: conta solo che ci arrivino in pochi. */
const LAST_WAVE = 9;
/** Una combinazione ogni tre: ci sono comunque tutti i personaggi e tutte le mappe. */
const sample = combinations.filter((_, i) => i % 3 === 0).map((c, i) => ({ ...c, seed: i + 1 }));

describe('difficoltà del survival', () => {
  const reached: number[] = [];
  let earlyDamage = 0;
  let chests = 0;
  let minutes = 0;

  // Una prova per mappa: su una macchina lenta tutte insieme supererebbero il tempo massimo.
  it.each(content.maps.map((m) => [m.id, m] as const))('partite su %s', (_, played) => {
    for (const { map, character, seed } of sample.filter((c) => c.map === played)) {
      const world = createWorld({ map, character, rules: content.rules, seed });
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
  });

  it('morde da subito: danni già dalle prime ondate, pochi arrivano lontano', () => {
    expect(reached, 'partite giocate').toHaveLength(sample.length);
    reached.sort((a, b) => a - b);
    const median = reached[Math.floor(reached.length / 2)]!;
    expect(median, 'ondata raggiunta di solito').toBeGreaterThanOrEqual(4);
    expect(median, 'ondata raggiunta di solito').toBeLessThanOrEqual(8);
    expect(earlyDamage / sample.length, 'danni nelle prime tre ondate').toBeGreaterThan(20);
    expect(chests / minutes, 'chest raccolte al minuto').toBeLessThan(1.3);
  });
});
