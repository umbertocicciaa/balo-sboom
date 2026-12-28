import { isFree } from '../navigation/collision';
import { distanceSq } from '../../math/vec2';
import type { ZombieDefinition } from '../model/definitions';
import type { World } from '../model/world';
import { spawnZombie } from '../model/world';
import type { System } from './system';

/** Appena fuori dallo schermo: vedi VISIBLE_AREA nella camera. */
export const SPAWN_DISTANCE = 640;

/** Alterna pausa e ondata; l'ondata finisce quando tutti gli zombie sono stati generati ed eliminati. */
export const waveDirector: System = {
  update(world, dt) {
    const { wave, zombies, rules, rng } = world;
    if (wave.breakTimer > 0) {
      wave.breakTimer -= dt;
      if (wave.breakTimer <= 0) startNextWave(world);
      return;
    }
    if (wave.toSpawn === 0 && !wave.bossPending) {
      if (!zombies.active.some((z) => z.alive)) {
        wave.breakTimer = rules.waves.breakDuration;
        world.events.push({ type: 'waveCleared', wave: wave.number });
      }
      return;
    }
    wave.spawnTimer -= dt;
    if (wave.spawnTimer > 0) return;
    wave.spawnTimer = rules.waves.spawnInterval(wave.number);
    if (wave.bossPending) {
      if (trySpawn(world, rules.waves.boss.zombie)) wave.bossPending = false;
      return;
    }
    const entry = rng.pickWeighted(rules.waves.spawnTable.filter((e) => e.fromWave <= wave.number));
    if (entry && trySpawn(world, entry.zombie)) wave.toSpawn--;
  },
};

function startNextWave({ wave, rules, events }: World): void {
  wave.number++;
  wave.breakTimer = 0;
  wave.spawnTimer = 0;
  wave.toSpawn = rules.waves.zombieCount(wave.number);
  wave.bossPending = wave.number % rules.waves.boss.everyWaves === 0;
  events.push({ type: 'waveStarted', wave: wave.number, boss: wave.bossPending });
}

function trySpawn(world: World, definition: ZombieDefinition): boolean {
  const { map, rng, player, rules, wave } = world;
  for (let attempt = 0; attempt < 24; attempt++) {
    const angle = rng.range(0, Math.PI * 2);
    let x = player.x + Math.cos(angle) * SPAWN_DISTANCE;
    let y = player.y + Math.sin(angle) * SPAWN_DISTANCE;
    // Oltre il bordo si ripiega sul bordo stesso, purché resti lontano dal giocatore.
    const margin = definition.radius + 4;
    x = Math.max(margin, Math.min(map.width - margin, x));
    y = Math.max(margin, Math.min(map.height - margin, y));
    if (distanceSq(x, y, player.x, player.y) < (SPAWN_DISTANCE * 0.8) ** 2) continue;
    if (!isFree(map, x, y, definition.radius)) continue;
    return spawnZombie(world, definition, x, y, rules.waves.hpMultiplier(wave.number), rules.waves.speedMultiplier(wave.number)) !== undefined;
  }
  return false;
}
