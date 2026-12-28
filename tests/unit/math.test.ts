import { describe, expect, it } from 'vitest';
import { circleVsObstacle, hasClearPath, isFree, resolveAgainstMap } from '../../src/domain/survival/navigation/collision';
import { EntityPool } from '../../src/domain/math/entity-pool';
import { FlowField, SIGHT_CLEARANCE, SIGHT_RANGE } from '../../src/domain/survival/navigation/flow-field';
import { Rng } from '../../src/domain/math/rng';
import { SpatialGrid } from '../../src/domain/math/spatial-grid';
import { angleBetween, normalize } from '../../src/domain/math/vec2';
import { field } from '../helpers';

describe('Rng', () => {
  it('con lo stesso seme ripete la stessa sequenza', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    expect(Array.from({ length: 20 }, () => a.next())).toEqual(Array.from({ length: 20 }, () => b.next()));
  });

  it('rispetta i pesi', () => {
    const rng = new Rng(7);
    const items = [{ id: 'raro', weight: 1 }, { id: 'comune', weight: 9 }, { id: 'mai', weight: 0 }];
    const seen: Record<string, number> = { raro: 0, comune: 0, mai: 0 };
    for (let i = 0; i < 10_000; i++) seen[rng.pickWeighted(items)!.id]!++;
    expect(seen.raro! / 10_000).toBeCloseTo(0.1, 1);
    expect(seen.mai).toBe(0);
  });

  it('su una lista vuota non sceglie nulla', () => {
    expect(new Rng(1).pick([])).toBeUndefined();
    expect(new Rng(1).pickWeighted([])).toBeUndefined();
  });
});

describe('EntityPool', () => {
  it('riusa gli oggetti morti e rispetta la capacità', () => {
    const pool = new EntityPool(() => ({ alive: false }), 2);
    const a = pool.spawn()!;
    const b = pool.spawn()!;
    expect(pool.spawn()).toBeUndefined();
    a.alive = false;
    pool.sweep();
    expect(pool.active).toEqual([b]);
    expect(pool.spawn()).toBe(a);
  });
});

describe('SpatialGrid', () => {
  it('trova tutti e soli i vicini che troverebbe il confronto diretto', () => {
    const rng = new Rng(3);
    const items = Array.from({ length: 200 }, () => ({ x: rng.range(0, 1000), y: rng.range(0, 700) }));
    const grid = new SpatialGrid<{ x: number; y: number }>(1000, 700, 80, 200);
    grid.rebuild(items);
    for (let i = 0; i < 50; i++) {
      const x = rng.range(-50, 1050);
      const y = rng.range(-50, 750);
      const near = (p: { x: number; y: number }): boolean => Math.hypot(p.x - x, p.y - y) < 120;
      const found = new Set<object>();
      grid.query(x, y, 120, (p) => {
        if (near(p)) found.add(p);
      });
      expect(found).toEqual(new Set(items.filter(near)));
    }
  });

  it('si ferma quando il visitatore restituisce true', () => {
    const grid = new SpatialGrid<{ x: number; y: number }>(100, 100, 50, 3);
    grid.rebuild([{ x: 10, y: 10 }, { x: 11, y: 11 }, { x: 12, y: 12 }]);
    let visits = 0;
    grid.query(10, 10, 5, () => ++visits === 1);
    expect(visits).toBe(1);
  });
});

describe('vettori e angoli', () => {
  it('normalizza senza NaN sul vettore nullo', () => {
    expect(normalize({ x: 0, y: 0 })).toEqual({ x: 0, y: 0 });
    expect(normalize({ x: 3, y: 4 })).toEqual({ x: 0.6, y: 0.8 });
  });
  it('misura gli angoli attraverso il salto di 360 gradi', () => {
    expect(angleBetween(Math.PI - 0.1, -Math.PI + 0.1)).toBeCloseTo(0.2);
  });
});

const wall = { shape: 'rect', x: 500, y: 500, width: 200, height: 40, sprite: '' } as const;
const rock = { shape: 'circle', x: 200, y: 200, radius: 30, sprite: '' } as const;
const map = field({ width: 1000, height: 1000, obstacles: [wall, rock] });

describe('collisioni', () => {
  it.each([[500, 500], [401, 500], [500, 470], [595, 515], [200, 200], [225, 200], [-50, 5000]])('spinge fuori un corpo in (%d, %d)', (x, y) => {
    const body = { x, y };
    resolveAgainstMap(map, body, 15);
    expect(isFree(map, body.x, body.y, 14.99)).toBe(true);
  });

  it('indica la normale del lato colpito', () => {
    const c = { nx: 0, ny: 0, depth: 0 };
    expect(circleVsObstacle(wall, 500, 475, 10, c)).toBe(true);
    expect(c).toEqual({ nx: 0, ny: -1, depth: 5 });
  });

  it('riconosce i percorsi ostruiti, tenendo conto della larghezza', () => {
    expect(hasClearPath(map, { x: 500, y: 300 }, { x: 500, y: 700 }, 10)).toBe(false);
    expect(hasClearPath(map, { x: 300, y: 300 }, { x: 300, y: 700 }, 10)).toBe(true);
    expect(hasClearPath(map, { x: 100, y: 235 }, { x: 300, y: 235 }, 2)).toBe(true);
    expect(hasClearPath(map, { x: 100, y: 235 }, { x: 300, y: 235 }, 10)).toBe(false);
  });
});

describe('FlowField', () => {
  it('guida attorno a un muro fino a vedere il bersaglio', () => {
    const flow = new FlowField(map);
    const target = { x: 500, y: 400 };
    flow.setTarget(target.x, target.y);
    const p = { x: 500, y: 620 };
    const dir = { x: 0, y: 0 };
    const arrived = (): boolean => Math.hypot(p.x - target.x, p.y - target.y) < SIGHT_RANGE && hasClearPath(map, p, target, SIGHT_CLEARANCE);
    for (let i = 0; i < 300 && !arrived(); i++) {
      expect(flow.direction(p.x, p.y, dir)).toBe(true);
      p.x += dir.x * 5;
      p.y += dir.y * 5;
      expect(isFree(map, p.x, p.y, 5)).toBe(true);
    }
    expect(arrived()).toBe(true);
  });

  it('raggiunge anche un bersaglio appoggiato al muro', () => {
    const flow = new FlowField(map);
    flow.setTarget(500, 465);
    expect(flow.direction(500, 700, { x: 0, y: 0 })).toBe(true);
  });
});
