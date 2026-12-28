import { isFree } from '../navigation/collision';
import { distanceSq } from '../../math/vec2';
import type { BossDefinition, BossRules, ZombieDefinition } from '../model/definitions';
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
    if (wave.toSpawn === 0 && wave.bosses.length === 0) {
      if (!zombies.active.some((z) => z.alive)) {
        wave.breakTimer = rules.waves.breakDuration;
        world.events.push({ type: 'waveCleared', wave: wave.number });
      }
      return;
    }
    wave.spawnTimer -= dt;
    if (wave.spawnTimer > 0) return;
    wave.spawnTimer = rules.waves.spawnInterval(wave.number);
    const [boss] = wave.bosses;
    if (boss) {
      if (trySpawn(world, boss)) wave.bosses.shift();
      return;
    }
    const entry = rng.pickWeighted(rules.waves.spawnTable.filter((e) => e.fromWave <= wave.number));
    if (entry && trySpawn(world, entry.zombie, entry.pack)) wave.toSpawn--;
  },
};

function startNextWave({ wave, rules, events }: World): void {
  wave.number++;
  wave.breakTimer = 0;
  wave.spawnTimer = 0;
  wave.toSpawn = rules.waves.zombieCount(wave.number);
  wave.bosses = bossesOf(wave.number, rules.waves.bosses);
  events.push({ type: 'waveStarted', wave: wave.number, bosses: [...wave.bosses] });
}

function bossesOf(wave: number, { everyWaves, lineup, count }: BossRules): BossDefinition[] {
  if (wave % everyWaves !== 0) return [];
  const appearance = wave / everyWaves;
  return Array.from({ length: count(appearance) }, (_, i) => lineup[(appearance - 1 + i) % lineup.length]!);
}

/** Vero se ne è arrivato almeno uno; il resto del branco sbuca dallo stesso punto e si allarga da solo. */
function trySpawn(world: World, definition: ZombieDefinition, pack = 1): boolean {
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
    const hp = rules.waves.hpMultiplier(wave.number);
    const speed = rules.waves.speedMultiplier(wave.number);
    const first = spawnZombie(world, definition, x, y, hp, speed);
    for (let i = 1; i < pack; i++) spawnZombie(world, definition, x, y, hp, speed);
    return first !== undefined;
  }
  return false;
}
