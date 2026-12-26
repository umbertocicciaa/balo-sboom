import type { CharacterDefinition, GameRules, MapDefinition } from './definitions';

export interface GameContent {
  readonly characters: readonly CharacterDefinition[];
  readonly maps: readonly MapDefinition[];
  readonly rules: GameRules;
}
