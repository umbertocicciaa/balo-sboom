import { describe, expect, it } from 'vitest';
import { fightContent } from '../../src/content/fight';
import { CpuController } from '../../src/domain/fight/control/cpu';
import { BODY } from '../../src/domain/fight/model/fighter';
import type { FightWorld } from '../../src/domain/fight/model/world';
import { createFight } from '../../src/domain/fight/model/world';
import { MAX_DISTANCE } from '../../src/domain/fight/systems/motion';
import { stepFight } from '../../src/domain/fight/systems/pipeline';
import { DT } from '../helpers';
import { levelOf, simulateFight } from './fight-simulate';

const { fighters, places, rules } = fightContent;
const medium = levelOf('medio');

function checkInvariants({ fighters: [a, b], arena, projectiles }: FightWorld): void {
  for (const f of [a, b]) {
    if (!(f.x >= BODY.halfWidth && f.x <= arena.width - BODY.halfWidth && f.y >= 0 && f.y < 600)) throw new Error(`fuori posto: ${f.x},${f.y}`);
    if (!(f.hp >= 0 && f.hp <= f.definition.maxHp && f.energy >= 0 && f.energy <= rules.maxEnergy)) throw new Error(`vita ${f.hp}, energia ${f.energy}`);
  }
  if (Math.abs(a.x - b.x) > MAX_DISTANCE + 60) throw new Error(`troppo lontani: ${Math.abs(a.x - b.x)}`);
  if (projectiles.active.length > 40) throw new Error('troppi proiettili');
}

describe('incontri fra computer', () => {
  it('tutti contro tutti: ogni incontro finisce, le regole reggono e nessuno domina', () => {
    const wins = fighters.map(() => 0);
    const fights = fighters.map(() => 0);
    let timeouts = 0;
    for (const [i, a] of fighters.entries()) {
      for (const [j, b] of fighters.entries()) {
        if (i === j) continue;
        for (let s = 0; s < 6; s++) {
          const { world, events } = simulateFight({ fighters: [a, b], levels: [medium, medium], seed: i * 1000 + j * 10 + s, place: (i + j) % places.length, onStep: checkInvariants });
          expect(world.phase).toBe('finished');
          timeouts += events.filter((e) => e.type === 'timeUp').length;
          fights[i]!++;
          fights[j]!++;
          if (world.winner !== undefined) wins[world.winner === 0 ? i : j]!++;
        }
      }
    }
    fighters.forEach((f, i) => {
      const rate = wins[i]! / fights[i]!;
      expect(rate, `${f.id} vince il ${Math.round(rate * 100)}%`).toBeGreaterThan(0.3);
      expect(rate, `${f.id} vince il ${Math.round(rate * 100)}%`).toBeLessThan(0.7);
    });
    // Gli incontri si decidono a botte, non aspettando il tempo.
    expect(timeouts).toBeLessThan(20);
  });

  it('stesso seme, stesso incontro', () => {
    const run = () => simulateFight({ fighters: [fighters[0]!, fighters[1]!], levels: [medium, medium], seed: 99 }).events;
    expect(run()).toEqual(run());
  });

  it('un livello più alto batte quasi sempre quello più basso', () => {
    for (const [strong, weak] of [['medio', 'facile'], ['difficile', 'medio']] as const) {
      let won = 0;
      for (let s = 0; s < 30; s++) {
        const pair = [fighters[s % 10]!, fighters[(s * 3 + 1) % 10]!] as const;
        if (simulateFight({ fighters: pair, levels: [levelOf(strong), levelOf(weak)], seed: s }).world.winner === 0) won++;
      }
      expect(won, `${strong} contro ${weak}`).toBeGreaterThan(24);
    }
  });
});

/** Una persona che si avvicina e pigia sempre pugno, oppure che non fa niente. */
function humanWins(level: string, punches: boolean): number {
  let won = 0;
  for (let s = 0; s < 30; s++) {
    const world = createFight({ arena: places[0]!.arena, rules, fighters: [fighters[s % 10]!, fighters[(s * 3 + 1) % 10]!], seed: s });
    const cpu = new CpuController(levelOf(level));
    const [me, rival] = world.fighters;
    const [intent] = world.intents;
    for (let i = 0; world.phase !== 'finished'; i++) {
      intent.move = punches && Math.abs(me.x - rival.x) > 90 ? me.facing : 0;
      intent.punch = punches && i % 16 < 3;
      cpu.control(world, 1, DT);
      stepFight(world, DT);
      world.events.length = 0;
    }
    if (world.winner === 0) won++;
  }
  return won / 30;
}

describe('difficoltà per una persona', () => {
  it('a facile basta pigiare, a difficile no', () => {
    expect(humanWins('facile', true)).toBeGreaterThan(0.8);
    expect(humanWins('difficile', true)).toBeLessThan(0.35);
  });
  it('chi non fa niente perde sempre', () => {
    expect(humanWins('facile', false)).toBe(0);
  });
});
