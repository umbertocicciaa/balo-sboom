import { EntityPool } from '../../math/entity-pool';
import { Rng } from '../../math/rng';
import type { ArenaDefinition } from '../../scenery';
import type { FighterDefinition, FightRules } from './definitions';
import type { FightEvent } from './events';
import type { Fighter, FightProjectile, Side } from './fighter';
import { enterState } from './fighter';
import type { FightIntent } from './intent';
import { idleFightIntent } from './intent';

export type FightPhase = 'intro' | 'fight' | 'over' | 'finished';

export interface FightWorld {
  readonly arena: ArenaDefinition;
  readonly rules: FightRules;
  readonly rng: Rng;
  readonly fighters: readonly [Fighter, Fighter];
  readonly intents: readonly [FightIntent, FightIntent];
  readonly projectiles: EntityPool<FightProjectile>;
  readonly events: FightEvent[];
  time: number;
  round: number;
  phase: FightPhase;
  phaseTime: number;
  /** Secondi rimasti nel round. */
  timer: number;
  /** Il mondo è fermo per dare peso a un colpo o a una super. */
  freeze: number;
  /** Chi ha vinto l'incontro; senza valore a fine incontro è pareggio. */
  winner: Side | undefined;
}

export interface FightSetup {
  readonly arena: ArenaDefinition;
  readonly rules: FightRules;
  readonly fighters: readonly [FighterDefinition, FighterDefinition];
  readonly seed: number;
}

const MAX_PROJECTILES = 48;
const START_DISTANCE = 260;

export function createFight({ arena, rules, fighters, seed }: FightSetup): FightWorld {
  const world: FightWorld = {
    arena,
    rules,
    rng: new Rng(seed),
    fighters: [createFighter(fighters[0], 0), createFighter(fighters[1], 1)],
    intents: [idleFightIntent(), idleFightIntent()],
    projectiles: new EntityPool<FightProjectile>(createProjectile, MAX_PROJECTILES),
    events: [],
    time: 0,
    round: 0,
    phase: 'intro',
    phaseTime: 0,
    timer: 0,
    freeze: 0,
    winner: undefined,
  };
  startRound(world);
  return world;
}

/** Rimette tutti in posizione. Vittorie ed energia restano. */
export function startRound(world: FightWorld): void {
  const { arena, rules, fighters, projectiles } = world;
  world.round++;
  world.phase = 'intro';
  world.phaseTime = world.freeze = 0;
  world.timer = rules.roundTime;
  for (const p of projectiles.active) p.alive = false;
  projectiles.sweep();
  for (const f of fighters) {
    enterState(f, 'free');
    f.facing = f.side === 0 ? 1 : -1;
    f.x = f.prevX = arena.width / 2 - (f.facing * START_DISTANCE) / 2;
    f.y = f.prevY = f.vx = f.vy = 0;
    f.hp = f.definition.maxHp;
    f.launched = false;
    f.invulnerable = f.comboHits = f.juggles = 0;
    f.buffered = undefined;
  }
  world.events.push({ type: 'roundStarted', round: world.round, final: world.round === rules.roundsToWin * 2 - 1 });
}

export const rivalOf = (world: FightWorld, side: Side): Fighter => world.fighters[side === 0 ? 1 : 0];

const createFighter = (definition: FighterDefinition, side: Side): Fighter => ({
  side, definition,
  x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, facing: 1,
  hp: definition.maxHp, energy: 0, wins: 0,
  state: 'free', stateTime: 0, stateDuration: 0, charging: false,
  move: undefined, struck: false, connected: false, emitted: 0,
  launched: false, juggles: 0, invulnerable: 0, comboHits: 0,
  held: { punch: false, kick: false, special: false, super: false }, buffered: undefined, bufferTime: 0,
});

const createProjectile = (): FightProjectile => ({
  alive: false, owner: 0, definition: undefined!, x: 0, y: 0, prevX: 0, prevY: 0, vx: 0, vy: 0, life: 0,
});
