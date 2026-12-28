import type { BossDefinition, BoxWeaponDefinition, CharacterDefinition, GameRules, MapDefinition, PerkDefinition, PowerUpDefinition, ProjectileDefinition, ZombieDefinition } from '../src/domain/survival/model/definitions';
import type { World } from '../src/domain/survival/model/world';
import { createWorld } from '../src/domain/survival/model/world';
import { chase } from '../src/domain/survival/behaviors/chase';

/* Contenuti finti: i test del motore non si rompono quando si ribilancia il gioco. */
export const DT = 1 / 60;

export const dart: ProjectileDefinition = { sprite: 'dart', speed: 600, damage: 10, radius: 5, lifetime: 1, pierce: 0, bounces: 0, onHit: [] };

export const hero = (over: Partial<CharacterDefinition> = {}): CharacterDefinition => ({
  id: 'hero', name: 'Eroe', description: '', sprite: 'hero', ammoName: 'Dardi', maxHp: 100, speed: 200, radius: 15,
  weapon: { projectile: dart, fireInterval: 0.5, count: 1, spread: 0.2, range: 400 },
  ability: { name: 'A', description: '', icon: '*', cooldown: 5, activate: () => undefined },
  ...over,
});

export const dummy = (over: Partial<ZombieDefinition> = {}): ZombieDefinition => ({
  id: 'dummy', sprite: 'dummy', hp: 30, speed: 60, damage: 10, radius: 15, score: 7, coins: 3, knockbackResistance: 0, behavior: chase(), ...over,
});

export const thrower = (over: Partial<BossDefinition> = {}): BossDefinition => ({
  ...dummy(), id: 'boss', name: 'il Capo',
  throws: { hazard: { sprite: 'sasso', speed: 300, damage: 10, radius: 10, lifetime: 2 }, interval: 2, windup: 0.5, range: 500, count: 1, spread: 0 }, ...over,
});

export const field = (over: Partial<MapDefinition> = {}): MapDefinition => ({
  id: 'field', name: '', description: '', theme: '', width: 2000, height: 2000, playerStart: { x: 1000, y: 1000 }, obstacles: [], chestSpots: [], perkSpots: [], weaponBoxSpot: { x: 100, y: 100 }, ...over,
});

export const boost = (over: Partial<PowerUpDefinition> = {}): PowerUpDefinition => ({ id: 'boost', name: '{ammo} x2', icon: '', weight: 1, duration: 5, ...over });

export const perk = (over: Partial<PerkDefinition> = {}): PerkDefinition => ({
  id: 'perk', name: 'Perk', effect: '', icon: '', sprite: '', costs: [100, 200], modifiers: { damage: 2 }, ...over,
});

export const bazooka = (over: Partial<BoxWeaponDefinition> = {}): BoxWeaponDefinition => ({
  id: 'bazooka', name: 'Bazooka', description: 'Fa male', icon: '*', tier: 'strong', weight: 1, ammoName: 'Razzi',
  weapon: { projectile: { ...dart, sprite: 'rocket', damage: 25 }, fireInterval: 1, count: 2, spread: 0.2, range: 400 }, ...over,
});

export const quietRules = (over: Partial<GameRules> = {}): GameRules => ({
  waves: {
    firstDelay: Infinity, breakDuration: 1, zombieCount: () => 2, spawnInterval: () => 0.1, hpMultiplier: () => 1, speedMultiplier: () => 1,
    spawnTable: [{ zombie: dummy(), weight: 1, fromWave: 1 }], bosses: { lineup: [thrower()], everyWaves: 2, count: () => 1 },
  },
  chests: { firstDelay: Infinity, interval: 1, chance: 1, maxOnMap: 2 },
  powerUps: [boost()],
  perks: [],
  weaponBox: { cost: 100, rollTime: 1, offerTime: 2, weapons: [bazooka()] },
  ...over,
});

export const world = (over: { map?: MapDefinition; character?: CharacterDefinition; rules?: GameRules; seed?: number } = {}): World =>
  createWorld({ map: over.map ?? field(), character: over.character ?? hero(), rules: over.rules ?? quietRules(), seed: over.seed ?? 1 });

export const eventsOf = (w: World, type: string): unknown[] => w.events.filter((e) => e.type === type);
