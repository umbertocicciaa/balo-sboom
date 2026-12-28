import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { bosses } from '../../src/content/zombies';
import { spawnZombie } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { dodgeDirection } from '../bot';
import { DT, field, world } from '../helpers';

const slowest = [...content.characters].sort((a, b) => a.speed - b.speed)[0]!;

/** Da quanti lanci viene colpito, su tutti quelli subiti, il personaggio più lento e ingombrante. */
function hitRate(boss: (typeof bosses)[number], dodge: boolean): number {
  const character = { ...slowest, maxHp: 1e6, weapon: { ...slowest.weapon, range: 0 } };
  const w = world({ character, map: field() });
  // Il boss non cammina: si misura solo ciò che lancia.
  spawnZombie(w, { ...boss, speed: 0 }, 1330, 1000);
  let hits = 0;
  let throws = 0;
  while (throws < 20) {
    const { x, y } = dodge ? dodgeDirection(w) : { x: 0, y: 0 };
    w.intent.moveX = x;
    w.intent.moveY = y;
    stepWorld(w, DT);
    for (const e of w.events) {
      if (e.type === 'playerHit') hits++;
      if (e.type === 'zombieThrew') throws++;
    }
    w.events.length = 0;
  }
  return hits / throws;
}

describe.each(bosses.map((b) => [b.id, b] as const))('i lanci di %s', (_, boss) => {
  it('colpiscono chi sta fermo', () => expect(hitRate(boss, false)).toBeGreaterThan(0.8));
  it('si schivano anche col personaggio più lento', () => expect(hitRate(boss, true)).toBeLessThan(0.25));
});
