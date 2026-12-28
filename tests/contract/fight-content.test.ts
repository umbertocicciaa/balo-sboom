import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { fightContent } from '../../src/content/fight';
import { toArena } from '../../src/content/fight/arenas';
import { toFighter } from '../../src/content/fight/fighters';
import type { FighterDefinition } from '../../src/domain/fight/model/definitions';
import { COMMANDS } from '../../src/domain/fight/model/definitions';
import { obstacleSprites, sprites } from '../../src/infrastructure/render/sprites';
import { themes } from '../../src/infrastructure/render/themes';
import { hero } from '../helpers';

const { fighters, places, levels, rules } = fightContent;

it('tutti i personaggi combattono e tutte le mappe sono arene', () => {
  expect(fighters.map((f) => f.id)).toEqual(content.characters.map((c) => c.id));
  expect(places.map((p) => p.id)).toEqual(content.maps.map((m) => m.id));
});

const isValid = (f: FighterDefinition): void => {
  for (const id of [...COMMANDS.map((c) => f.ground[c]), ...Object.values(f.air)]) expect(f.moves, id).toHaveProperty([id]);
  for (const [id, m] of Object.entries(f.moves)) {
    expect(m.strike || m.emissions.length > 0, `${id} colpisce`).toBeTruthy();
    expect(m.cost, id).toBeLessThanOrEqual(rules.maxEnergy);
    for (const next of Object.values(m.cancels)) expect(f.moves, `${id} → ${next}`).toHaveProperty([next]);
    const times = m.emissions.map((e) => e.at);
    expect([...times].sort((a, b) => a - b), `${id}: lanci in ordine`).toEqual(times);
    // Un lancio dopo la fine della mossa non partirebbe mai.
    for (const at of times) expect(at, id).toBeLessThan(m.startup + m.active + m.recovery);
  }
};

describe.each(fighters.map((f) => [f.id, f] as const))('lottatore %s', (_, f) => {
  it('ha mosse complete e coerenti', () => isValid(f));
  it('ha tutti i disegni', () => {
    expect(sprites).toHaveProperty([f.sprite]);
    for (const m of Object.values(f.moves)) for (const e of m.emissions) expect(sprites).toHaveProperty([e.projectile.sprite]);
  });
});

describe.each(places.map((p) => [p.id, p.arena] as const))('arena %s', (_, arena) => {
  it('ha terreno e sfondo disegnabili', () => {
    expect(themes).toHaveProperty([arena.theme]);
    expect(arena.props.length).toBeGreaterThan(3);
    for (const { obstacle, depth } of arena.props) {
      expect(obstacleSprites).toHaveProperty([obstacle.sprite]);
      expect(obstacleSprites[obstacle.sprite]!.flat, obstacle.sprite).toBeFalsy();
      expect(depth).toBeGreaterThanOrEqual(0);
      expect(depth).toBeLessThan(1);
    }
  });
});

it('un personaggio e una mappa nuovi funzionano senza scrivere altro', () => {
  isValid(toFighter(hero({ id: 'nuovo' })));
  const arena = toArena({ ...content.maps[0]!, id: 'nuova' });
  expect(arena.props.length).toBeGreaterThan(3);
});

it('le difficoltà sono in ordine crescente', () => {
  for (const key of ['guard', 'aggression', 'combo'] as const) {
    const values = levels.map((l) => l.cpu[key]);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  }
});
