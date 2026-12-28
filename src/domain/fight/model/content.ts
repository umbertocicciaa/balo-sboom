import type { Scenery } from '../../scenery';
import type { CpuLevel } from '../control/cpu';
import type { ArenaDefinition } from '../../scenery';
import type { FighterDefinition, FightRules } from './definitions';

export interface DifficultyDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly cpu: CpuLevel;
}

/** Un luogo da scegliere: l'arena e come presentarla nel menu. */
export interface FightPlace {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly scenery: Scenery;
  readonly arena: ArenaDefinition;
}

/** Tutto ciò che si può scegliere nel picchiaduro. */
export interface FightContent {
  readonly fighters: readonly FighterDefinition[];
  readonly places: readonly FightPlace[];
  readonly levels: readonly DifficultyDefinition[];
  readonly rules: FightRules;
}
