import type { ArenaDefinition } from '../src/domain/scenery';
import type { FighterDefinition, FightProjectileDefinition, FightRules, MoveDefinition } from '../src/domain/fight/model/definitions';
import type { FightEvent } from '../src/domain/fight/model/events';
import type { FightIntent } from '../src/domain/fight/model/intent';
import type { FightWorld } from '../src/domain/fight/model/world';
import { createFight } from '../src/domain/fight/model/world';
import { stepFight } from '../src/domain/fight/systems/pipeline';
import { DT } from './helpers';

/* Lottatori finti con numeri tondi: i test del motore non si rompono quando si ribilancia il gioco. */
export const move = (over: Partial<MoveDefinition> = {}): MoveDefinition => ({
  pose: 'jab', startup: 0.1, active: 0.1, recovery: 0.1, advance: 0, emissions: [], cost: 0, freeze: 0, cancels: {},
  strike: { damage: 10, stun: 0.4, push: 0, launch: 0, reach: 60, bottom: 40, top: 80 },
  ...over,
});

export const ball = (over: Partial<FightProjectileDefinition> = {}): FightProjectileDefinition => ({
  sprite: 'ball', scale: 1, speed: 600, gravity: 0, radius: 10, lifetime: 2, unstoppable: false, hit: { damage: 10, stun: 0.4, push: 0, launch: 0 }, ...over,
});

const cast = (over: Partial<MoveDefinition>, projectile = ball()): MoveDefinition =>
  move({ pose: 'cast', strike: undefined, emissions: [{ at: 0.1, projectile, from: 'hand', offset: 0, angle: 0 }], ...over });

export const boxer = (moves: Record<string, MoveDefinition> = {}, over: Partial<FighterDefinition> = {}): FighterDefinition => ({
  id: 'boxer', name: 'Pugile', sprite: 'boxer', maxHp: 100, walkSpeed: 200, jumpSpeed: 600, specialName: 'Palla', superName: 'Pallone',
  moves: {
    punch: move({ cancels: { kick: 'kick' } }),
    kick: move({ pose: 'kick', strike: { damage: 20, stun: 0.5, push: 0, launch: 400, reach: 80, bottom: 20, top: 60 } }),
    special: cast({ cost: 30 }),
    super: cast({ cost: 100, freeze: 0.5 }, ball({ unstoppable: true })),
    air: move({ pose: 'air-kick', active: 1, strike: { damage: 10, stun: 0.3, push: 0, launch: 0, reach: 70, bottom: -20, top: 60 } }),
    ...moves,
  },
  ground: { punch: 'punch', kick: 'kick', special: 'special', super: 'super' },
  air: { kick: 'air' },
  ...over,
});

export const ring = (over: Partial<ArenaDefinition> = {}): ArenaDefinition => ({ id: 'ring', theme: '', width: 1000, sky: ['', ''], horizon: '', props: [], ...over });

export const fightRules = (over: Partial<FightRules> = {}): FightRules => ({
  roundsToWin: 2, maxRounds: 3, roundTime: 10, introTime: 0, overTime: 1, maxEnergy: 100, chargeRate: 50, energyPerDamage: { dealt: 1, taken: 0.5 },
  chipDamage: 0.1, comboDecay: 0.1, minComboDamage: 0.3, maxComboHits: 6, maxJuggles: 1, ...over,
});

/** Un incontro già iniziato, coi lottatori alla distanza indicata. */
export function bout({ gap = 60, fighters = [boxer(), boxer()], rules = {} }: { gap?: number; fighters?: [FighterDefinition, FighterDefinition]; rules?: Partial<FightRules> } = {}): FightWorld {
  const world = createFight({ arena: ring(), rules: fightRules(rules), fighters, seed: 1 });
  stepFight(world, DT);
  world.fighters[0].x = 500 - gap / 2;
  world.fighters[1].x = 500 + gap / 2;
  world.events.length = 0;
  return world;
}

type Commands = Partial<FightIntent>;

/** Fa scorrere il tempo tenendo premuti i comandi indicati, poi li rilascia. Restituisce i fatti accaduti. */
export function hold(world: FightWorld, seconds: number, ...commands: [Commands?, Commands?]): FightEvent[] {
  const events: FightEvent[] = [];
  world.intents.forEach((intent, side) => Object.assign(intent, commands[side]));
  for (let t = 0; t < seconds - DT / 2; t += DT) {
    stepFight(world, DT);
    events.push(...world.events);
    world.events.length = 0;
  }
  for (const intent of world.intents) Object.assign(intent, { move: 0, up: false, down: false, punch: false, kick: false, special: false, super: false });
  return events;
}

export const typesOf = (events: readonly FightEvent[]): string[] => events.map((e) => e.type);
