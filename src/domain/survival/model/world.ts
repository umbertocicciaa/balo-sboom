import { EntityPool } from '../../math/entity-pool';
import { FlowField } from '../navigation/flow-field';
import { Rng } from '../../math/rng';
import { SpatialGrid } from '../../math/spatial-grid';
import type { CharacterDefinition, GameRules, MapDefinition, ProjectileDefinition, ZombieDefinition } from './definitions';
import type { Chest, PerkMachine, Player, PlayerIntent, Projectile, Zombie } from './entities';
import { idleIntent } from './entities';
import type { GameEvent } from './events';
import { neutralModifiers } from './modifiers';

export const MAX_ZOMBIES = 140;
export const MAX_PROJECTILES = 300;

/** Lo stato completo di una partita. Solo dati: le regole stanno nei sistemi. */
export interface World {
  readonly map: MapDefinition;
  readonly rules: GameRules;
  readonly rng: Rng;
  readonly player: Player;
  readonly zombies: EntityPool<Zombie>;
  readonly projectiles: EntityPool<Projectile>;
  readonly zombieGrid: SpatialGrid<Zombie>;
  readonly flowField: FlowField;
  readonly intent: PlayerIntent;
  readonly events: GameEvent[];
  readonly wave: { number: number; toSpawn: number; bossPending: boolean; spawnTimer: number; breakTimer: number };
  readonly machines: readonly PerkMachine[];
  chests: Chest[];
  chestTimer: number;
  nextZombieId: number;
  time: number;
  score: number;
  kills: number;
  coins: number;
}

export interface WorldOptions {
  readonly map: MapDefinition;
  readonly character: CharacterDefinition;
  readonly rules: GameRules;
  readonly seed: number;
}

export function createWorld({ map, character, rules, seed }: WorldOptions): World {
  const { x, y } = map.playerStart;
  return {
    map,
    rules,
    rng: new Rng(seed),
    player: {
      x, y, prevX: x, prevY: y,
      character,
      hp: character.maxHp,
      aimAngle: 0,
      moving: false,
      fireCooldown: 0,
      abilityCooldown: 0,
      invulnerable: 0,
      powerUps: [],
      perks: [],
      buyHeld: false,
      modifiers: neutralModifiers(),
    },
    zombies: new EntityPool(blankZombie, MAX_ZOMBIES),
    projectiles: new EntityPool(blankProjectile, MAX_PROJECTILES),
    zombieGrid: new SpatialGrid(map.width, map.height, 80, MAX_ZOMBIES),
    flowField: new FlowField(map),
    intent: idleIntent(),
    events: [],
    wave: { number: 0, toSpawn: 0, bossPending: false, spawnTimer: 0, breakTimer: rules.waves.firstDelay },
    machines: rules.perks.flatMap((perk, i) => {
      const spot = map.perkSpots[i];
      return spot ? [{ x: spot.x, y: spot.y, perk }] : [];
    }),
    chests: [],
    chestTimer: rules.chests.firstDelay,
    nextZombieId: 1,
    time: 0,
    score: 0,
    kills: 0,
    coins: 0,
  };
}

export function spawnZombie(world: World, definition: ZombieDefinition, x: number, y: number, hpMultiplier = 1, speedMultiplier = 1): Zombie | undefined {
  const z = world.zombies.spawn();
  if (!z) return undefined;
  z.id = world.nextZombieId++;
  z.definition = definition;
  z.x = z.prevX = x;
  z.y = z.prevY = y;
  z.hp = z.maxHp = definition.hp * hpMultiplier;
  z.speed = definition.speed * speedMultiplier;
  z.age = z.pushX = z.pushY = z.slowRemaining = z.hitFlash = 0;
  z.slowFactor = 1;
  return z;
}

export function spawnProjectile(world: World, definition: ProjectileDefinition, x: number, y: number, angle: number): Projectile | undefined {
  const p = world.projectiles.spawn();
  if (!p) return undefined;
  p.definition = definition;
  p.x = p.prevX = x;
  p.y = p.prevY = y;
  p.vx = Math.cos(angle) * definition.speed;
  p.vy = Math.sin(angle) * definition.speed;
  p.damage = definition.damage * world.player.modifiers.damage;
  p.remaining = definition.lifetime;
  p.pierceLeft = definition.pierce;
  p.bouncesLeft = definition.bounces;
  p.hitIds.length = 0;
  return p;
}

// Il pool crea gusci vuoti: `spawnZombie`/`spawnProjectile` riempiono sempre tutti i campi.
const blankZombie = (): Zombie => ({ alive: false }) as Zombie;
const blankProjectile = (): Projectile => ({ alive: false, hitIds: [] as number[] }) as unknown as Projectile;
