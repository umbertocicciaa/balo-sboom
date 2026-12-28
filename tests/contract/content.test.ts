import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { bosses, mini, walker, zombies } from '../../src/content/zombies';
import { FlowField } from '../../src/domain/survival/navigation/flow-field';
import { isFree } from '../../src/domain/survival/navigation/collision';
import { obstacleSprites, sprites } from '../../src/infrastructure/render/sprites';
import { themes } from '../../src/infrastructure/render/themes';

/*
 * Regole che ogni contenuto deve rispettare. Valgono da sole per ogni nuovo personaggio,
 * mappa, zombie o potenziamento: se dimentichi qualcosa, il messaggio dice cosa.
 */
const { characters, maps, rules } = content;

it.each(Object.entries({ characters, maps, zombies, powerUps: rules.powerUps, perks: rules.perks, weapons: rules.weaponBox.weapons }))('gli id di %s sono unici', (_, items) => {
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
    for (const v of [z.hp, z.speed, z.damage, z.score, z.coins]) expect(v).toBeGreaterThan(0);
    expect(z.radius).toBeLessThanOrEqual(50);
  });
});

describe.each(bosses.map((b) => [b.id, b] as const))('boss %s', (_, b) => {
  it('lancia qualcosa di disegnato, con preavviso e più lento dei colpi del giocatore', () => {
    const { hazard, windup, interval, range, count } = b.throws;
    expect(sprites).toHaveProperty([hazard.sprite]);
    expect(b.name).not.toBe('');
    expect(windup).toBeGreaterThanOrEqual(0.4);
    expect(interval).toBeGreaterThan(windup);
    expect(count).toBeGreaterThan(0);
    expect(hazard.speed).toBeLessThan(400);
    // Deve arrivare almeno fin dove il boss prova a lanciarlo.
    expect(hazard.speed * hazard.lifetime).toBeGreaterThan(range);
  });
});

it('i mini zombie corrono più di qualsiasi personaggio', () => {
  expect(mini.speed).toBeGreaterThan(Math.max(...characters.map((c) => c.speed)));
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

describe.each(rules.perks.map((p, i) => [p.id, p, i] as const))('acquisto %s', (_, p, i) => {
  it('ha disegno, effetto e prezzi crescenti', () => {
    expect(sprites).toHaveProperty([p.sprite]);
    expect(Object.keys(p.modifiers).length).toBeGreaterThan(0);
    expect(p.costs.length).toBeGreaterThan(0);
    expect([...p.costs].sort((a, b) => a - b)).toEqual(p.costs);
    expect(p.costs[0]).toBeGreaterThan(0);
  });
  it.each(maps.map((m) => [m.id, m] as const))('ha un posto libero, raggiungibile e lontano dalle chest su %s', (_id, m) => {
    const spot = m.perkSpots[i]!;
    expect(isFree(m, spot.x, spot.y, 45)).toBe(true);
    const flow = new FlowField(m);
    flow.setTarget(m.playerStart.x, m.playerStart.y);
    expect(flow.direction(spot.x, spot.y, { x: 0, y: 0 })).toBe(true);
    for (const c of m.chestSpots) expect(Math.hypot(c.x - spot.x, c.y - spot.y), `chest in ${c.x},${c.y}`).toBeGreaterThan(90);
  });
});

describe.each(rules.weaponBox.weapons.map((w) => [w.id, w] as const))('arma %s', (_, w) => {
  it('ha disegno, testi e valori sensati', () => {
    expect(sprites).toHaveProperty([w.weapon.projectile.sprite]);
    for (const text of [w.name, w.description, w.icon, w.ammoName]) expect(text).not.toBe('');
    for (const v of [w.weight, w.weapon.fireInterval, w.weapon.count, w.weapon.range, w.weapon.projectile.damage]) expect(v).toBeGreaterThan(0);
  });
});

describe('cassa delle armi', () => {
  const { weapons } = rules.weaponBox;
  const chance = (...tiers: string[]): number => weapons.filter((w) => tiers.includes(w.tier)).reduce((s, w) => s + w.weight, 0) / weapons.reduce((s, w) => s + w.weight, 0);
  const power = (w: { weapon: (typeof weapons)[number]['weapon'] }): number => (w.weapon.projectile.damage * w.weapon.count) / w.weapon.fireInterval;

  it('le armi forti escono di rado, le scarse spesso', () => {
    expect(chance('weak')).toBeGreaterThan(0.4);
    expect(chance('strong', 'legendary')).toBeLessThan(0.15);
    expect(chance('legendary')).toBeGreaterThan(0);
  });
  it('le scarse sono peggio di ogni personaggio, le forti meglio di tutti', () => {
    const own = characters.map(power);
    for (const w of weapons) {
      if (w.tier === 'weak') expect(power(w), w.id).toBeLessThan(Math.min(...own));
      if (w.tier === 'strong' || w.tier === 'legendary') expect(power(w), w.id).toBeGreaterThan(Math.max(...own));
    }
  });
  it.each(maps.map((m) => [m.id, m] as const))('su %s sta in un posto libero, raggiungibile e lontano dal resto', (_id, m) => {
    const { x, y } = m.weaponBoxSpot;
    expect(isFree(m, x, y, 55)).toBe(true);
    const flow = new FlowField(m);
    flow.setTarget(m.playerStart.x, m.playerStart.y);
    expect(flow.direction(x, y, { x: 0, y: 0 })).toBe(true);
    // Abbastanza da non avere mai due acquisti a portata insieme.
    for (const s of [...m.perkSpots, ...m.chestSpots]) expect(Math.hypot(s.x - x, s.y - y)).toBeGreaterThan(170);
  });
});

it('le chest non sono una certezza', () => {
  expect(rules.chests.chance).toBeGreaterThan(0);
  expect(rules.chests.chance).toBeLessThanOrEqual(1);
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
    expect(rules.waves.bosses.count(w)).toBeGreaterThan(0);
    expect(rules.waves.bosses.count(w)).toBeLessThanOrEqual(bosses.length);
    expect(rules.waves.hpMultiplier(w)).toBeGreaterThanOrEqual(1);
    expect(rules.waves.speedMultiplier(w + 1)).toBeGreaterThanOrEqual(rules.waves.speedMultiplier(w));
    // Dallo zombie comune si deve sempre poter scappare, anche col personaggio più lento.
    expect(walker.speed * rules.waves.speedMultiplier(w)).toBeLessThan(Math.min(...characters.map((c) => c.speed)));
  }
});
