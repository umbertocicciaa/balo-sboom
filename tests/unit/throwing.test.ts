import { describe, expect, it } from 'vitest';
import type { MapDefinition } from '../../src/domain/survival/model/definitions';
import { MAX_HAZARDS, spawnHazard, spawnZombie } from '../../src/domain/survival/model/world';
import type { World } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { DT, eventsOf, field, hero, thrower, world } from '../helpers';

const disarmed = hero({ weapon: { ...hero().weapon, range: 0 } });
const run = (w: World, seconds: number): void => {
  for (let t = 0; t < seconds - DT / 2; t += DT) stepWorld(w, DT);
};
const arena = (map: Partial<MapDefinition> = {}, boss = thrower({ speed: 0 })) => {
  const w = world({ character: disarmed, map: field(map) });
  return { w, z: spawnZombie(w, boss, 1300, 1000)! };
};
const wall = { shape: 'rect', x: 1150, y: 1000, width: 40, height: 400, sprite: '' } as const;

describe('chi lancia', () => {
  it('avvisa caricando da fermo, poi tira verso il giocatore', () => {
    const { w, z } = arena({}, thrower({ speed: 60 }));
    run(w, 1.4);
    expect(z.winding).toBe(false);
    run(w, 0.2);
    expect(z.winding).toBe(true);
    const { x } = z;
    run(w, 0.3);
    expect(z.x).toBe(x);
    expect(w.hazards.active).toHaveLength(0);
    run(w, 0.2);
    expect(z.winding).toBe(false);
    expect(w.hazards.active).toHaveLength(1);
    expect(w.hazards.active[0]!.vx).toBeCloseTo(-300);
    expect(eventsOf(w, 'zombieThrew')).toHaveLength(1);
  });

  it('apre a ventaglio attorno alla mira', () => {
    const boss = thrower({ speed: 0 });
    const { w } = arena({}, { ...boss, throws: { ...boss.throws, count: 3, spread: 0.4 } });
    run(w, 2.1);
    const angles = w.hazards.active.map((h) => Math.atan2(h.vy, -h.vx));
    expect(angles).toHaveLength(3);
    [0.4, 0, -0.4].forEach((a, i) => expect(angles[i]).toBeCloseTo(a));
  });

  it('aspetta se il giocatore è lontano o dietro un muro, ma tira sopra all’acqua', () => {
    const far = arena();
    far.w.player.x = 600;
    run(far.w, 4);
    expect(eventsOf(far.w, 'zombieThrew')).toHaveLength(0);
    const hidden = arena({ obstacles: [wall] });
    run(hidden.w, 4);
    expect(eventsOf(hidden.w, 'zombieThrew')).toHaveLength(0);
    const river = arena({ obstacles: [{ ...wall, low: true }] });
    run(river.w, 3.5);
    expect(river.w.player.hp).toBe(90);
  });

  it('morto mentre carica, non lancia più', () => {
    const { w, z } = arena();
    run(w, 1.7);
    z.alive = false;
    run(w, 1);
    expect(w.hazards.active).toHaveLength(0);
  });
});

describe('oggetti lanciati', () => {
  const { hazard } = thrower().throws;

  it('colpiscono una volta sola, senza risentire dei potenziamenti del giocatore', () => {
    const w = world({ character: disarmed });
    w.player.modifiers = { ...w.player.modifiers, damage: 5 };
    spawnHazard(w, hazard, 1200, 1000, Math.PI);
    run(w, 1.5);
    expect(w.player.hp).toBe(90);
    expect(w.hazards.active).toHaveLength(0);
  });

  it('si schivano spostandosi e si rompono sui muri, non sull’acqua', () => {
    const dodged = world({ character: disarmed });
    spawnHazard(dodged, hazard, 1300, 1000, Math.PI);
    dodged.intent.moveY = 1;
    run(dodged, 1.5);
    expect(dodged.player.hp).toBe(100);

    for (const [low, hp] of [[false, 100], [true, 90]] as const) {
      const w = world({ character: disarmed, map: field({ obstacles: [{ ...wall, low }] }) });
      spawnHazard(w, hazard, 1300, 1000, Math.PI);
      run(w, 1.5);
      expect(w.player.hp).toBe(hp);
    }
  });

  it('hanno un numero massimo', () => {
    const w = world();
    for (let i = 0; i < MAX_HAZARDS; i++) expect(spawnHazard(w, hazard, 100, 100, 0)).toBeDefined();
    expect(spawnHazard(w, hazard, 100, 100, 0)).toBeUndefined();
  });
});
