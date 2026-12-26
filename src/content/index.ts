import type { GameContent } from '../domain/model/content';
import { characters } from './characters';
import { maps } from './maps';
import { rules } from './rules';

export const content: GameContent = { characters, maps, rules };
