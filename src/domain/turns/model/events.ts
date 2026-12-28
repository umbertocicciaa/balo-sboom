import type { MoveDefinition, Stat, StatusId } from './definitions';

/** 0 = il giocatore, 1 = il rivale. */
export type Side = 0 | 1;

/**
 * Ciò che succede in un turno, nell'ordine in cui va raccontato. Il dominio risolve il turno in un colpo solo:
 * ogni fatto porta con sé i valori da mostrare, così chi lo racconta può prendersi il tempo che vuole.
 */
export type TurnEvent =
  | { readonly type: 'battleStarted' }
  | { readonly type: 'creatureEntered'; readonly side: Side; readonly index: number }
  | { readonly type: 'moveUsed'; readonly side: Side; readonly move: MoveDefinition }
  | { readonly type: 'moveMissed'; readonly side: Side }
  | { readonly type: 'creatureHurt'; readonly side: Side; readonly hp: number; readonly amount: number; readonly cause: HurtCause }
  | { readonly type: 'creatureHealed'; readonly side: Side; readonly hp: number; readonly amount: number }
  | { readonly type: 'stageChanged'; readonly side: Side; readonly stat: Stat; readonly by: number }
  | { readonly type: 'statusGained' | 'statusEnded' | 'turnSkipped'; readonly side: Side; readonly status: StatusId }
  | { readonly type: 'creatureFainted'; readonly side: Side }
  | { readonly type: 'battleOver'; readonly winner: Side };

export type HurtCause = { readonly kind: 'move'; readonly effectiveness: number; readonly critical: boolean } | { readonly kind: 'recoil' | 'sticky' };
