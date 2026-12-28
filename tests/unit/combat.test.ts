import { describe, expect, it } from 'vitest';
import { coneBlast } from '../../src/domain/survival/abilities/cone-blast';
import { radialBurst } from '../../src/domain/survival/abilities/radial-burst';
import { selfBuff } from '../../src/domain/survival/abilities/self-buff';
import { zigzag } from '../../src/domain/survival/behaviors/zigzag';
import { knockback } from '../../src/domain/survival/hit-effects/knockback';
import { seekNext } from '../../src/domain/survival/hit-effects/seek-next';
import { slow } from '../../src/domain/survival/hit-effects/slow';
import { splash } from '../../src/domain/survival/hit-effects/splash';
import type { ProjectileDefinition } from '../../src/domain/survival/model/definitions';
import type { World } from '../../src/domain/survival/model/world';
import { spawnProjectile, spawnZombie } from '../../src/domain/survival/model/world';
import { projectileFlight } from '../../src/domain/survival/systems/projectile-flight';
import { zombieAttack } from '../../src/domain/survival/systems/zombie-attack';
import { zombieMovement } from '../../src/domain/survival/systems/zombie-movement';
import { dart, DT, dummy, eventsOf, field, world } from '../helpers';

/** Spara verso destra da (1000,1000) e lascia volare il colpo. */
function shoot(w: World, projectile: ProjectileDefinition, seconds = 0.8): void {
  spawnProjectile(w, projectile, 1000, 1000, 0);
  w.zombieGrid.rebuild(w.zombies.active);
  for (let t = 0; t < seconds; t += DT) projectileFlight.update(w, DT);
}

describe('proiettili', () => {
  it('danneggiano il primo zombie e spariscono', () => {
    const w = world();
    const a = spawnZombie(w, dummy(), 1100, 1000)!;
    const b = spawnZombie(w, dummy(), 1200, 1000)!;
    shoot(w, dart);
    expect([a.hp, b.hp]).toEqual([20, 30]);
    expect(w.projectiles.active[0]!.alive).toBe(false);
  });
  it('perforanti: colpiscono ogni zombie una sola volta', () => {
    const w = world();
    const targets = [1100, 1200, 1300].map((x) => spawnZombie(w, dummy(), x, 1000)!);
    shoot(w, { ...dart, pierce: 1 });
    expect(targets.map((z) => z.hp)).toEqual([20, 20, 30]);
  });
  it('rimbalzano sugli ostacoli quante volte previsto', () => {
    const map = field({ obstacles: [{ shape: 'rect', x: 1200, y: 1000, width: 40, height: 400, sprite: '' }] });
    const bouncing = world({ map });
    shoot(bouncing, { ...dart, bounces: 1 }, 0.5);
    expect(bouncing.projectiles.active[0]).toMatchObject({ alive: true, vx: -600, bouncesLeft: 0 });
    const plain = world({ map });
    shoot(plain, dart, 0.5);
    expect(plain.projectiles.active[0]!.alive).toBe(false);
  });
  it('passano sopra agli ostacoli bassi come l’acqua', () => {
    const w = world({ map: field({ obstacles: [{ shape: 'rect', x: 1100, y: 1000, width: 60, height: 400, sprite: '', low: true }] }) });
    const z = spawnZombie(w, dummy(), 1250, 1000)!;
    shoot(w, dart);
    expect(z.hp).toBe(20);
  });
  it('scadono e non escono dalla mappa', () => {
    const w = world();
    shoot(w, { ...dart, lifetime: 0.2 }, 0.3);
    spawnProjectile(w, { ...dart, lifetime: 99 }, 1990, 1000, 0);
    for (let i = 0; i < 5; i++) projectileFlight.update(w, DT);
    expect(w.projectiles.active.every((p) => !p.alive)).toBe(true);
  });
  it('uno zombie ucciso dà punti una volta sola', () => {
    const w = world();
    spawnZombie(w, dummy({ hp: 5 }), 1100, 1000);
    shoot(w, dart);
    shoot(w, dart);
    expect(w).toMatchObject({ score: 7, kills: 1 });
    expect(eventsOf(w, 'zombieKilled')).toHaveLength(1);
  });
});

describe('effetti al contatto', () => {
  it('schizzo: danno ridotto solo ai vicini', () => {
    const w = world();
    const hit = spawnZombie(w, dummy(), 1100, 1000)!;
    const near = spawnZombie(w, dummy(), 1100, 1045)!;
    const far = spawnZombie(w, dummy(), 1100, 1200)!;
    shoot(w, { ...dart, onHit: [splash(60, 0.5)] });
    expect([hit.hp, near.hp, far.hp]).toEqual([20, 25, 30]);
  });
  it('spinta negativa: tira verso chi ha sparato', () => {
    const w = world();
    const z = spawnZombie(w, dummy({ speed: 0 }), 1200, 1000)!;
    knockback(-160)(w, z, spawnProjectile(w, dart, 1000, 1000, 0)!);
    for (let i = 0; i < 60; i++) zombieMovement.update(w, DT);
    expect(z.x).toBeLessThan(1185);
    expect(z.x).toBeGreaterThan(1150);
  });
  it('inseguimento: dopo il colpo vira sullo zombie successivo, mai due volte sullo stesso', () => {
    const w = world();
    const targets = [[1100, 1000], [1100, 1120], [1220, 1120]].map(([x, y]) => spawnZombie(w, dummy(), x!, y!)!);
    const outside = spawnZombie(w, dummy(), 1100, 1500)!;
    shoot(w, { ...dart, pierce: 5, onHit: [seekNext(200)] });
    expect(targets.map((z) => z.hp)).toEqual([20, 20, 20]);
    expect(outside.hp).toBe(30);
  });
  it('rallentamento: metà strada, poi velocità normale', () => {
    const w = world();
    const z = spawnZombie(w, dummy(), 1600, 1000)!;
    slow(0.5, 1)(w, z, w.projectiles.active[0]!);
    for (let i = 0; i < 60; i++) zombieMovement.update(w, DT);
    expect(Math.abs(1600 - z.x - 30)).toBeLessThan(1.5);
    for (let i = 0; i < 60; i++) zombieMovement.update(w, DT);
    expect(Math.abs(1600 - z.x - 90)).toBeLessThan(2);
  });
  it('spinta: allontana, ma non chi è immune', () => {
    const w = world();
    const light = spawnZombie(w, dummy({ speed: 0 }), 1100, 1000)!;
    const heavy = spawnZombie(w, dummy({ speed: 0, knockbackResistance: 1 }), 1100, 1300)!;
    const shot = spawnProjectile(w, dart, 1000, 1000, 0)!;
    for (const z of [light, heavy]) knockback(300)(w, z, shot);
    for (let i = 0; i < 30; i++) zombieMovement.update(w, DT);
    expect(light.x).toBeGreaterThan(1120);
    expect(heavy.x).toBeCloseTo(1100);
  });
});

describe('abilità riutilizzabili', () => {
  it('la raggiera copre tutto il cerchio', () => {
    const w = world();
    radialBurst({ projectile: dart, count: 8 })(w);
    const sum = w.projectiles.active.reduce((s, p) => ({ x: s.x + p.vx, y: s.y + p.vy }), { x: 0, y: 0 });
    expect(w.projectiles.active).toHaveLength(8);
    expect(Math.hypot(sum.x, sum.y)).toBeCloseTo(0);
  });
  it('il potenziamento personale agisce subito e compare fra quelli attivi', () => {
    const w = world();
    selfBuff({ id: 'b', name: 'B', icon: '', duration: 5, modifiers: { fireRate: 2 } })(w);
    expect(w.player.modifiers.fireRate).toBe(2);
    expect(w.player.powerUps).toMatchObject([{ remaining: 5 }]);
  });
  it('con raggio infinito e giro completo il cono raggiunge tutti', () => {
    const w = world();
    const all = [[10, 10], [1990, 1000], [900, 1000]].map(([x, y]) => spawnZombie(w, dummy(), x!, y!)!);
    coneBlast({ range: Infinity, arc: Math.PI * 2, damage: 5, force: 0, slow: { factor: 0, duration: 1 } })(w);
    expect(all.map((z) => z.hp)).toEqual([25, 25, 25]);
  });
  it('il cono colpisce davanti e non dietro o lontano', () => {
    const w = world();
    const front = spawnZombie(w, dummy(), 1100, 1000)!;
    const back = spawnZombie(w, dummy(), 900, 1000)!;
    const far = spawnZombie(w, dummy(), 1500, 1000)!;
    coneBlast({ range: 200, arc: 1, damage: 12, force: 100, slow: { factor: 0.5, duration: 1 } })(w);
    expect([front.hp, back.hp, far.hp]).toEqual([18, 30, 30]);
    expect(front.pushX).toBeGreaterThan(0);
    expect(front.slowRemaining).toBe(1);
  });
});

describe('zombie', () => {
  it('sovrapposti si separano', () => {
    const w = world();
    const a = spawnZombie(w, dummy({ speed: 0 }), 500, 500)!;
    const b = spawnZombie(w, dummy({ speed: 0 }), 500, 500)!;
    for (let i = 0; i < 60; i++) zombieMovement.update(w, DT);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20);
  });
  it('a zigzag sbandano ma arrivano', () => {
    const w = world();
    const z = spawnZombie(w, dummy({ speed: 120, behavior: zigzag({ amplitude: 0.7, frequency: 5 }) }), 1500, 1000)!;
    let drift = 0;
    for (let i = 0; i < 360; i++) {
      zombieMovement.update(w, DT);
      drift = Math.max(drift, Math.abs(z.y - 1000));
    }
    expect(drift).toBeGreaterThan(3);
    expect(Math.hypot(z.x - 1000, z.y - 1000)).toBeLessThan(60);
  });
  it('feriscono solo al contatto', () => {
    const w = world();
    const z = spawnZombie(w, dummy(), 1100, 1000)!;
    zombieAttack.update(w, DT);
    expect(w.player.hp).toBe(100);
    z.x = 1020;
    zombieAttack.update(w, DT);
    expect(w.player.hp).toBe(90);
    expect(z.pushX, 'rimbalza dopo il morso').toBeGreaterThan(0);
  });
  it('si fermano a contatto, senza entrare nel personaggio', () => {
    const w = world();
    const z = spawnZombie(w, dummy(), 1000, 1000)!;
    zombieMovement.update(w, DT);
    expect(Math.hypot(z.x - 1000, z.y - 1000)).toBeCloseTo(27);
  });
});
