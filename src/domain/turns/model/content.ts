import type { ArenaDefinition, Scenery } from '../../scenery';
import type { CpuSkill } from '../control/cpu';
import type { CreatureDefinition, TurnRules, TypeDefinition } from './definitions';

export interface TurnPlace {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** La mappa vista dall'alto, per l'anteprima. */
  readonly scenery: Scenery;
  readonly arena: ArenaDefinition;
  /** Le mosse di questo tipo qui fanno più male. */
  readonly favours: TypeDefinition;
}

export interface TurnLevel {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly cpu: CpuSkill;
}

export interface TurnContent {
  readonly creatures: readonly CreatureDefinition[];
  readonly places: readonly TurnPlace[];
  readonly levels: readonly TurnLevel[];
  readonly rules: TurnRules;
}
