import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { turnContent } from '../../src/content/turns';
import { toCreature } from '../../src/content/turns/creatures';
import { types } from '../../src/content/turns/types';
import { sprites } from '../../src/infrastructure/render/sprites';

/* Regole che valgono per ogni tipo, mossa e personaggio della sfida a turni, presenti e futuri. */
const { creatures, places, rules } = turnContent;

describe('tipi', () => {
  it('ognuno ne batte due ed è battuto da due, mai a vicenda', () => {
    expect(new Set(types.map((t) => t.id)).size).toBe(types.length);
    for (const t of types) {
      expect(t.beats, t.id).toHaveLength(2);
      expect(types.filter((o) => o.beats.includes(t.id)), `chi batte ${t.id}`).toHaveLength(2);
      for (const id of t.beats) {
        const beaten = types.find((o) => o.id === id)!;
        expect(beaten.beats, `${t.id} e ${id}`).not.toContain(t.id);
        expect(id).not.toBe(t.id);
      }
    }
  });
  it('ognuno ha almeno un personaggio e una mossa che fa danni', () => {
    for (const t of types) {
      expect(creatures.some((c) => c.types.includes(t)), t.id).toBe(true);
      expect(creatures.some((c) => c.moves.some((m) => m.type === t && m.power > 0)), t.id).toBe(true);
    }
  });
});

it('ci sono tutti i personaggi e tutte le mappe del gioco', () => {
  expect(creatures.map((c) => c.id)).toEqual(content.characters.map((c) => c.id));
  expect(places.map((p) => p.id)).toEqual(content.maps.map((m) => m.id));
  expect(new Set(creatures.map((c) => c.types.map((t) => t.id).sort().join())).size, 'coppie di tipi tutte diverse').toBe(creatures.length);
});

// Anche un personaggio appena aggiunto, ancora senza scheda, deve poter giocare.
const newcomer = toCreature({ ...content.characters[0]!, id: 'nuovo-arrivato' });

describe.each([...creatures, newcomer].map((c) => [c.id, c] as const))('%s', (_, c) => {
  it('ha due tipi diversi e quattro mosse, almeno una per ognuno dei suoi tipi', () => {
    expect(new Set(c.types).size).toBe(2);
    expect(c.moves).toHaveLength(4);
    expect(new Set(c.moves.map((m) => m.name)).size).toBe(4);
    for (const t of c.types) expect(c.moves.some((m) => m.type === t && m.power > 0), t.id).toBe(true);
    expect(c.moves.some((m) => m.power === 0), 'una mossa di strategia').toBe(true);
  });
  it('ha valori sensati e disegni registrati', () => {
    expect(sprites).toHaveProperty([c.sprite]);
    expect(c.maxHp).toBeGreaterThan(0);
    for (const value of Object.values(c.stats)) expect(value).toBeGreaterThan(0);
    for (const m of c.moves) {
      expect(sprites, m.name).toHaveProperty([m.sprite]);
      expect(m.description).not.toBe('');
      expect(m.accuracy).toBeGreaterThan(0.5);
      expect(m.accuracy).toBeLessThanOrEqual(1);
      expect(m.uses).toBeGreaterThan(0);
      if (m.power === 0) expect(m.heal ?? m.status ?? m.stages, `${m.name} deve fare qualcosa`).toBeDefined();
    }
  });
});

it('i nomi delle mosse stanno nei pulsanti', () => {
  for (const { moves } of creatures) for (const { name } of moves) expect(name.length, name).toBeLessThanOrEqual(22);
});

it('nessun colpo abbatte da solo un avversario intatto, se non in condizioni estreme', () => {
  const strongest = Math.max(...creatures.flatMap((c) => c.moves.map((m) => m.power * c.stats.attack)));
  const frailest = Math.min(...creatures.map((c) => c.maxHp * c.stats.defense));
  expect((strongest / frailest) * rules.damageScale * rules.sameTypeBonus * rules.superEffective).toBeLessThan(1);
});
