import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { zombies } from '../../src/content/zombies';
import { isFree } from '../../src/domain/survival/navigation/collision';
import { createWorld, spawnZombie } from '../../src/domain/survival/model/world';
import { defaultSystems, stepWorld } from '../../src/domain/survival/systems/pipeline';
import { zombieThrow } from '../../src/domain/survival/systems/zombie-throw';
import { DT, quietRules } from '../helpers';

const { characters, maps } = content;

// Uno zombie bloccato dietro un muro impedirebbe per sempre la fine dell'ondata.
/** Un file per gruppo di mappe, che Vitest esegue in parallelo. */
const SHARDS = 3;
/** Senza lanci: conta arrivare a toccarlo, non colpirlo da lontano. */
const onFoot = defaultSystems.filter((s) => s !== zombieThrow);

export const reachabilitySuite = (shard: number): void =>
  describe.each(maps.filter((_, i) => i % SHARDS === shard).map((m) => [m.id, m] as const))('sulla mappa %s nessuno zombie resta incastrato', (_, map) => {
  it.each(zombies.map((z) => [z.id, z] as const))('%s raggiunge il giocatore da ogni lato', (_id, definition) => {
    const margin = definition.radius + 4;
    const starts = [0.02, 0.25, 0.5, 0.75, 0.98].flatMap((t) => [
      [map.width * t, margin], [map.width * t, map.height - margin], [margin, map.height * t], [map.width - margin, map.height * t],
    ]);
    // Si prova anche con il giocatore a ridosso di ogni ostacolo.
    const hideouts = [map.playerStart, ...map.obstacles.map((o) => ({ x: o.x, y: o.y - (o.shape === 'rect' ? o.height / 2 : o.radius) - 19 }))].filter((h) => isFree(map, h.x, h.y, 18));
    for (const hideout of hideouts) {
      for (const [x, y] of starts) {
        if (!isFree(map, x!, y!, definition.radius)) continue;
        const world = createWorld({ map: { ...map, playerStart: hideout }, character: { ...characters[0]!, weapon: { ...characters[0]!.weapon, range: 0 } }, rules: quietRules(), seed: 1 });
        const z = spawnZombie(world, { ...definition, speed: 150 }, x!, y!)!;
        const hp = world.player.hp;
        for (let i = 0; i < 60 * 30 && world.player.hp === hp; i++) stepWorld(world, DT, onFoot);
        expect(world.player.hp, `da ${x},${y} a ${hideout.x},${hideout.y}, fermo in ${z.x.toFixed()},${z.y.toFixed()}`).toBeLessThan(hp);
      }
    }
  });
});
