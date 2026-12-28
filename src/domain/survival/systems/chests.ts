import { distanceSq } from '../../math/vec2';
import { applyPowerUp } from '../model/actions';
import type { World } from '../model/world';
import type { System } from './system';

const CHEST_RADIUS = 22;
const MIN_SPAWN_DISTANCE = 200;

export const chests: System = {
  update(world, dt) {
    spawnChest(world, dt);
    openChests(world);
  },
};

function spawnChest(world: World, dt: number): void {
  const { rules, map, player, rng } = world;
  if (world.chests.length >= rules.chests.maxOnMap) return;
  world.chestTimer -= dt;
  if (world.chestTimer > 0) return;
  world.chestTimer = rules.chests.interval;
  if (rng.next() >= rules.chests.chance) return;
  const candidates = map.chestSpots
    .map((s, spot) => ({ x: s.x, y: s.y, spot }))
    .filter((s) => distanceSq(s.x, s.y, player.x, player.y) > MIN_SPAWN_DISTANCE ** 2 && !world.chests.some((c) => c.spot === s.spot));
  const chest = rng.pick(candidates);
  if (chest) world.chests.push(chest);
}

function openChests(world: World): void {
  const { player, rules, rng } = world;
  if (player.hp <= 0) return;
  const reach = CHEST_RADIUS + player.character.radius;
  const opened = world.chests.find((c) => distanceSq(c.x, c.y, player.x, player.y) < reach * reach);
  if (!opened) return;
  world.chests = world.chests.filter((c) => c !== opened);
  const powerUp = rng.pickWeighted(rules.powerUps.filter((p) => p.isUseful?.(player) ?? true));
  if (!powerUp) return;
  applyPowerUp(world, powerUp);
  world.events.push({ type: 'chestOpened', x: opened.x, y: opened.y, powerUp });
}
