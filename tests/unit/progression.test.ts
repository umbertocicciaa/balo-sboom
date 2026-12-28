import { describe, expect, it } from 'vitest';
import type { World } from '../../src/domain/survival/model/world';
import { chests } from '../../src/domain/survival/systems/chests';
import { waveDirector } from '../../src/domain/survival/systems/wave-director';
import { zombieMovement } from '../../src/domain/survival/systems/zombie-movement';
import { boost, dummy, eventsOf, field, quietRules, thrower, world } from '../helpers';

const run = (w: World, seconds: number): void => {
  for (let i = 0; i < seconds * 60; i++) {
    waveDirector.update(w, 1 / 60);
    w.zombies.sweep();
  }
};
const killAll = (w: World): void => w.zombies.active.forEach((z) => (z.alive = false));

describe('ondate', () => {
  const rules = quietRules({ waves: { ...quietRules().waves, firstDelay: 1 } });

  it('generano il numero previsto di zombie, lontano dal giocatore', () => {
    const w = world({ rules });
    run(w, 0.9);
    expect(w.wave.number).toBe(0);
    run(w, 2);
    expect(w.zombies.active).toHaveLength(2);
    for (const z of w.zombies.active) expect(Math.hypot(z.x - 1000, z.y - 1000)).toBeGreaterThan(500);
  });

  it('la successiva parte solo dopo averli eliminati tutti; il boss arriva quando previsto', () => {
    const w = world({ rules });
    run(w, 10);
    expect(w.wave.number).toBe(1);
    killAll(w);
    run(w, 3);
    expect(eventsOf(w, 'waveCleared')).toEqual([{ type: 'waveCleared', wave: 1 }]);
    expect(eventsOf(w, 'waveStarted').at(-1)).toMatchObject({ type: 'waveStarted', wave: 2, bosses: [{ id: 'boss' }] });
    expect(w.zombies.active.filter((z) => z.definition.id === 'boss')).toHaveLength(1);
    expect(w.zombies.active).toHaveLength(3);
  });

  it('i boss si alternano e arrivano in numero crescente', () => {
    const lineup = [thrower({ id: 'a' }), thrower({ id: 'b' }), thrower({ id: 'c' })];
    const w = world({ rules: quietRules({ waves: { ...rules.waves, bosses: { lineup, everyWaves: 2, count: (n) => n } } }) });
    const arrived: string[][] = [];
    while (w.wave.number < 6) {
      run(w, 3);
      arrived[w.wave.number] = w.zombies.active.map((z) => z.definition.id).filter((id) => id !== 'dummy');
      killAll(w);
    }
    expect(arrived.slice(1)).toEqual([[], ['a'], [], ['b', 'c'], [], ['c', 'a', 'b']]);
  });

  it('un branco arriva tutto insieme e vale come un solo zombie', () => {
    const spawnTable = [{ zombie: dummy(), weight: 1, fromWave: 1, pack: 3 }];
    const w = world({ rules: quietRules({ waves: { ...rules.waves, spawnTable, spawnInterval: () => 1 } }) });
    run(w, 1.5);
    expect(w.zombies.active).toHaveLength(3);
    for (let i = 0; i < 30; i++) zombieMovement.update(w, 1 / 60);
    const [a, b] = w.zombies.active;
    expect(Math.hypot(a!.x - b!.x, a!.y - b!.y), 'si allargano').toBeGreaterThan(10);
    run(w, 5);
    expect(w.zombies.active).toHaveLength(6);
  });

  it('funzionano anche con il giocatore in un angolo', () => {
    const w = world({ rules, map: field({ playerStart: { x: 20, y: 20 } }) });
    run(w, 5);
    expect(w.zombies.active).toHaveLength(2);
  });
});

it('gli zombie delle ondate successive sono più veloci', () => {
  const rules = quietRules({ waves: { ...quietRules().waves, firstDelay: 0.1, breakDuration: 0.1, speedMultiplier: (wave) => wave } });
  const w = world({ rules });
  run(w, 1);
  const { speed } = w.zombies.active[0]!;
  for (const z of w.zombies.active) z.alive = false;
  run(w, 1);
  expect(w.wave.number).toBe(2);
  expect(w.zombies.active[0]!.speed).toBe(speed * 2);
});

describe('chest', () => {
  const map = field({ chestSpots: [{ x: 1010, y: 1000 }, { x: 300, y: 300 }, { x: 1700, y: 300 }, { x: 300, y: 1700 }] });
  const rules = quietRules({ chests: { firstDelay: 1, interval: 1, chance: 1, maxOnMap: 2 } });

  it('compaiono lontano, in posti diversi e mai oltre il massimo', () => {
    const w = world({ map, rules });
    for (let i = 0; i < 10; i++) chests.update(w, 1);
    expect(w.chests).toHaveLength(2);
    expect(new Set(w.chests.map((c) => c.spot)).size).toBe(2);
    expect(w.chests.every((c) => c.spot !== 0)).toBe(true);
  });

  it('la probabilità decide se ogni tentativo riesce', () => {
    const spawned = (chance: number): number => {
      let total = 0;
      const w = world({ map, rules: quietRules({ chests: { ...rules.chests, chance } }) });
      for (let i = 0; i < 1000; i++) {
        chests.update(w, 1);
        total += w.chests.length;
        w.chests = [];
      }
      return total;
    };
    expect(spawned(0)).toBe(0);
    expect(spawned(0.4) / 1000).toBeCloseTo(0.4, 1);
    expect(spawned(1)).toBe(1000);
  });

  it('toccandole si ottiene un potenziamento', () => {
    const w = world({ map, rules });
    w.chests = [{ x: 1000, y: 1000, spot: 0 }];
    chests.update(w, 0.01);
    expect(w.chests).toHaveLength(0);
    expect(w.player.powerUps).toHaveLength(1);
    expect(eventsOf(w, 'chestOpened')).toHaveLength(1);
  });

  it('non danno mai un potenziamento inutile', () => {
    const useless = boost({ id: 'useless', weight: 1000, isUseful: () => false });
    const w = world({ map, rules: { ...rules, powerUps: [useless, boost({ id: 'ok' })] } });
    w.chests = [{ x: 1000, y: 1000, spot: 0 }];
    chests.update(w, 0.01);
    expect(w.player.powerUps[0]!.definition.id).toBe('ok');
  });
});
