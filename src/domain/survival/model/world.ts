import { EntityPool } from '../../math/entity-pool';
import { FlowField } from '../navigation/flow-field';
import { Rng } from '../../math/rng';
import { SpatialGrid } from '../../math/spatial-grid';
import type { BossDefinition, CharacterDefinition, GameRules, HazardDefinition, MapDefinition, ProjectileDefinition, ZombieDefinition } from './definitions';
import type { Chest, Flying, Hazard, PerkMachine, Player, PlayerIntent, Projectile, WeaponBoxState, Zombie } from './entities';
import { idleIntent } from './entities';
import type { GameEvent } from './events';
import { neutralModifiers } from './modifiers';

export const MAX_ZOMBIES = 140;
export const MAX_PROJECTILES = 300;
export const MAX_HAZARDS = 80;

/** Lo stato completo di una partita. Solo dati: le regole stanno nei sistemi. */
export interface World {
  readonly map: MapDefinition;
  readonly rules: GameRules;
  readonly rng: Rng;
  readonly player: Player;
  readonly zombies: EntityPool<Zombie>;
  readonly projectiles: EntityPool<Projectile>;
  /** Oggetti lanciati dagli zombie. */
  readonly hazards: EntityPool<Hazard>;
  readonly zombieGrid: SpatialGrid<Zombie>;
  readonly flowField: FlowField;
  readonly intent: PlayerIntent;
  readonly events: GameEvent[];
  readonly wave: { number: number; toSpawn: number; bosses: BossDefinition[]; spawnTimer: number; breakTimer: number };
  readonly machines: readonly PerkMachine[];
  weaponBox: WeaponBoxState;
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
      boxWeapon: undefined,
      buyHeld: false,
      modifiers: neutralModifiers(),
    },
    zombies: new EntityPool(blankZombie, MAX_ZOMBIES),
    projectiles: new EntityPool(blankProjectile, MAX_PROJECTILES),
    hazards: new EntityPool(blankHazard, MAX_HAZARDS),
    zombieGrid: new SpatialGrid(map.width, map.height, 80, MAX_ZOMBIES),
    flowField: new FlowField(map),
    intent: idleIntent(),
    events: [],
    wave: { number: 0, toSpawn: 0, bosses: [], spawnTimer: 0, breakTimer: rules.waves.firstDelay },
    machines: rules.perks.flatMap((perk, i) => {
      const spot = map.perkSpots[i];
      return spot ? [{ x: spot.x, y: spot.y, perk }] : [];
    }),
    weaponBox: { phase: 'closed' },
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
  z.throwIn = definition.throws?.interval ?? Infinity;
  z.winding = false;
  return z;
}

export function spawnProjectile(world: World, definition: ProjectileDefinition, x: number, y: number, angle: number): Projectile | undefined {
  const p = world.projectiles.spawn();
  if (!p) return undefined;
  p.definition = definition;
  launch(p, definition, x, y, angle);
  p.damage = definition.damage * world.player.modifiers.damage;
  p.pierceLeft = definition.pierce;
  p.bouncesLeft = definition.bounces;
  p.hitIds.length = 0;
  return p;
}

export function spawnHazard(world: World, definition: HazardDefinition, x: number, y: number, angle: number): Hazard | undefined {
  const h = world.hazards.spawn();
  if (!h) return undefined;
  h.definition = definition;
  launch(h, definition, x, y, angle);
  return h;
}

function launch(body: Flying, { speed, lifetime }: HazardDefinition, x: number, y: number, angle: number): void {
  body.x = body.prevX = x;
  body.y = body.prevY = y;
  body.vx = Math.cos(angle) * speed;
  body.vy = Math.sin(angle) * speed;
  body.remaining = lifetime;
}

// Il pool crea gusci vuoti: le funzioni `spawn...` riempiono sempre tutti i campi.
const blankZombie = (): Zombie => ({ alive: false }) as Zombie;
const blankProjectile = (): Projectile => ({ alive: false, hitIds: [] as number[] }) as unknown as Projectile;
const blankHazard = (): Hazard => ({ alive: false }) as Hazard;
