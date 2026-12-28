import type { Poolable } from '../../math/entity-pool';
import type { Command, FighterDefinition, FightProjectileDefinition, MoveDefinition } from './definitions';

export type Side = 0 | 1;
export type FighterState = 'free' | 'attack' | 'stun' | 'block' | 'down' | 'ko' | 'win';

/** Il corpo da colpire, uguale per tutti: nessun personaggio è avvantaggiato dal disegno. */
export const BODY = { halfWidth: 31, height: 96 } as const;

export interface Fighter {
  readonly side: Side;
  readonly definition: FighterDefinition;
  x: number;
  /** Altezza dei piedi da terra. */
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  energy: number;
  wins: number;
  state: FighterState;
  /** Secondi passati nello stato attuale. */
  stateTime: number;
  /** Quanto dura lo stato, per stordimento, parata e caduta. */
  stateDuration: number;
  charging: boolean;
  move: MoveDefinition | undefined;
  /** La mossa in corso ha già colpito, anche se è stata parata. */
  struck: boolean;
  /** La mossa in corso è andata a segno: si può proseguire la combo. */
  connected: boolean;
  /** Proiettili già lanciati dalla mossa in corso. */
  emitted: number;
  /** Colpito in aria: atterrando cade. */
  launched: boolean;
  /** Colpi ravvicinati presi mentre era in volo. */
  juggles: number;
  invulnerable: number;
  /** Colpi subiti di fila. */
  comboHits: number;
  /** Comandi tenuti premuti: conta solo il momento in cui si premono. */
  readonly held: Record<Command, boolean>;
  /** Ultimo comando premuto, ricordato per un attimo se non si può eseguire subito. */
  buffered: Command | undefined;
  bufferTime: number;
}

export interface FightProjectile extends Poolable {
  owner: Side;
  definition: FightProjectileDefinition;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
}

export const isGrounded = (f: Fighter): boolean => f.y <= 0;

export const isAttackOver = (f: Fighter): boolean => !f.move || f.stateTime >= f.move.startup + f.move.active + f.move.recovery;

export function enterState(f: Fighter, state: FighterState, duration = 0): void {
  f.state = state;
  f.stateTime = 0;
  f.stateDuration = duration;
  f.charging = false;
  f.move = undefined;
}
