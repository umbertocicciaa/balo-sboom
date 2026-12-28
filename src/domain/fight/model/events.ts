import type { MoveDefinition } from './definitions';
import type { Side } from './fighter';

interface At {
  readonly x: number;
  readonly y: number;
}

/** Fatti accaduti nell'incontro. Grafica, audio e interfaccia reagiscono a questi. */
export type FightEvent =
  | { readonly type: 'roundStarted'; readonly round: number; readonly final: boolean }
  | { readonly type: 'fightCalled' }
  | { readonly type: 'moveStarted'; readonly side: Side; readonly move: MoveDefinition }
  | ({ readonly type: 'superStarted'; readonly side: Side; readonly name: string } & At)
  | ({ readonly type: 'projectileFired'; readonly side: Side } & At)
  | ({ readonly type: 'projectilesClashed' } & At)
  | ({ readonly type: 'fighterHit'; readonly side: Side; readonly damage: number; readonly heavy: boolean; readonly combo: number } & At)
  | ({ readonly type: 'fighterBlocked'; readonly side: Side } & At)
  | ({ readonly type: 'fighterJumped' } & At)
  | ({ readonly type: 'fighterFell' } & At)
  | { readonly type: 'energyMissing'; readonly side: Side }
  | ({ readonly type: 'knockedOut'; readonly side: Side } & At)
  | { readonly type: 'timeUp' }
  /** Senza `winner` è pari. */
  | { readonly type: 'roundOver'; readonly winner: Side | undefined; readonly perfect: boolean };
