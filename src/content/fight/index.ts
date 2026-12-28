import type { FightContent } from '../../domain/fight/model/content';
import { maps } from '../maps';
import { toArena } from './arenas';
import { fighters } from './fighters';
import { levels } from './levels';
import { fightRules } from './rules';

export const fightContent: FightContent = {
  fighters,
  places: maps.map((map) => ({ id: map.id, name: map.name, description: map.description, scenery: map, arena: toArena(map) })),
  levels,
  rules: fightRules,
};
