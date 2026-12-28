import { describe, expect, it } from 'vitest';
import { turnContent } from '../../src/content/turns';
import type { TurnLevel } from '../../src/domain/turns/model/content';
import { Rng } from '../../src/domain/math/rng';
import { createBattle } from '../../src/domain/turns/model/battle';
import { draftRivals } from '../../src/domain/turns/model/draft';
import { autoplay } from '../turns-helpers';

const { creatures, levels, places, rules } = turnContent;

/** Sfide fra squadre a caso. */
function tournament(matches: number, left: TurnLevel, right: TurnLevel) {
  const rng = new Rng(7);
  const tally = new Map(creatures.map((c) => [c.id, { played: 0, won: 0 }]));
  let wins = 0;
  const turns: number[] = [];
  for (let i = 0; i < matches; i++) {
    const mine = draftRivals(creatures, [], rules.teamSize, rng);
    const theirs = draftRivals(creatures, mine, rules.teamSize, rng);
    const battle = createBattle({ teams: [mine, theirs], rules, favoured: places[i % places.length]!.favours.id, seed: i + 1 });
    turns.push(autoplay(battle, [left.cpu, right.cpu]));
    expect(battle.phase).toBe('over');
    if (battle.winner === 0) wins++;
    for (const [side, team] of [mine, theirs].entries()) {
      for (const { id } of team) {
        const entry = tally.get(id)!;
        entry.played++;
        if (battle.winner === side) entry.won++;
      }
    }
  }
  turns.sort((a, b) => a - b);
  const rates = Object.fromEntries([...tally].map(([id, t]) => [id, t.won / t.played]));
  return { winRate: wins / matches, median: turns[matches >> 1]!, longest: turns.at(-1)!, rates };
}

describe('equilibrio della sfida a turni', () => {
  const [easy, medium, hard] = levels as readonly [TurnLevel, TurnLevel, TurnLevel];

  it('nessun personaggio è troppo forte o troppo debole, e le sfide durano il giusto', () => {
    const { rates, median, longest } = tournament(1500, hard, hard);
    for (const [id, rate] of Object.entries(rates)) {
      expect(rate, id).toBeGreaterThan(0.4);
      expect(rate, id).toBeLessThan(0.6);
    }
    expect(median).toBeGreaterThanOrEqual(8);
    expect(median).toBeLessThanOrEqual(20);
    expect(longest).toBeLessThan(80);
  });

  it('i livelli di difficoltà sono davvero uno più forte dell’altro', () => {
    expect(tournament(400, medium, easy).winRate).toBeGreaterThan(0.6);
    expect(tournament(400, hard, medium).winRate).toBeGreaterThan(0.53);
    expect(tournament(400, hard, easy).winRate).toBeGreaterThan(0.7);
  });
});
