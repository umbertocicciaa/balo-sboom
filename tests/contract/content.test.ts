import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { zombies } from '../../src/content/zombies';
import { FlowField } from '../../src/domain/math/flow-field';
import { isFree } from '../../src/domain/math/collision';
import { obstacleSprites, sprites } from '../../src/infrastructure/render/sprites';
import { themes } from '../../src/infrastructure/render/themes';

/*
 * Regole che ogni contenuto deve rispettare. Valgono da sole per ogni nuovo personaggio,
 * mappa, zombie o potenziamento: se dimentichi qualcosa, il messaggio dice cosa.
 */
const { characters, maps, rules } = content;

it.each(Object.entries({ characters, maps, zombies, powerUps: rules.powerUps }))('gli id di %s sono unici', (_, items) => {
  expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
});

it('personaggi e mappe non condividono id', () => {
  expect(characters.filter((c) => maps.some((m) => m.id === c.id))).toEqual([]);
});

describe.each(characters.map((c) => [c.id, c] as const))('personaggio %s', (_, c) => {
  it('ha i disegni registrati', () => {
    expect(sprites).toHaveProperty([c.sprite]);
    expect(sprites).toHaveProperty([c.weapon.projectile.sprite]);
  });
  it('ha valori sensati', () => {
    for (const v of [c.maxHp, c.speed, c.radius, c.weapon.fireInterval, c.weapon.count, c.weapon.range, c.weapon.projectile.damage, c.ability.cooldown]) {
      expect(v).toBeGreaterThan(0);
    }
    // Più largo di così non passerebbe fra gli ostacoli.
    expect(c.radius).toBeLessThanOrEqual(24);
    for (const text of [c.name, c.description, c.ammoName, c.ability.name, c.ability.description]) expect(text).not.toBe('');
  });
});

describe.each(zombies.map((z) => [z.id, z] as const))('zombie %s', (_, z) => {
  it('ha disegno e valori sensati', () => {
    expect(sprites).toHaveProperty([z.sprite]);
    for (const v of [z.hp, z.speed, z.damage, z.score]) expect(v).toBeGreaterThan(0);
    expect(z.radius).toBeLessThanOrEqual(50);
  });
});

describe.each(maps.map((m) => [m.id, m] as const))('mappa %s', (_, m) => {
  it('ha tema e ostacoli disegnabili', () => {
    expect(themes).toHaveProperty([m.theme]);
    for (const o of m.obstacles) expect(obstacleSprites).toHaveProperty([o.sprite]);
    // Una decorazione alta coprirebbe i personaggi che ci camminano sopra.
    for (const d of m.decorations ?? []) expect(obstacleSprites[d.sprite]?.flat, d.sprite).toBe(true);
  });
  it('ha partenza e chest libere e raggiungibili', () => {
    expect(isFree(m, m.playerStart.x, m.playerStart.y, 30)).toBe(true);
    const flow = new FlowField(m);
    flow.setTarget(m.playerStart.x, m.playerStart.y);
    for (const s of m.chestSpots) {
      expect(isFree(m, s.x, s.y, 45), `chest in ${s.x},${s.y}`).toBe(true);
      expect(flow.direction(s.x, s.y, { x: 0, y: 0 }), `chest in ${s.x},${s.y}`).toBe(true);
    }
    expect(m.chestSpots.length).toBeGreaterThan(rules.chests.maxOnMap);
  });
});

it('ogni potenziamento fa qualcosa', () => {
  for (const p of rules.powerUps) {
    expect(p.weight).toBeGreaterThan(0);
    expect(p.duration > 0 ? p.modifiers : p.onPickup, p.id).toBeDefined();
  }
});

it('le ondate diventano più difficili e restano possibili', () => {
  expect(rules.waves.spawnTable.some((e) => e.fromWave <= 1)).toBe(true);
  for (let w = 1; w < 60; w++) {
    expect(rules.waves.zombieCount(w + 1)).toBeGreaterThanOrEqual(rules.waves.zombieCount(w));
    expect(rules.waves.spawnInterval(w)).toBeGreaterThan(0);
    expect(rules.waves.hpMultiplier(w)).toBeGreaterThanOrEqual(1);
  }
});
