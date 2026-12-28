import type { TurnContent } from '../../domain/turns/model/content';
import type { TypeDefinition } from '../../domain/turns/model/definitions';
import { toArena } from '../arenas';
import { maps } from '../maps';
import { creatures } from './creatures';
import { turnLevels, turnRules } from './rules';
import { cantiere, fascino, forza, ingegno, mare, muco, soldi } from './types';

/** Il tipo di casa in ogni luogo. */
const favours: Readonly<Record<string, TypeDefinition>> = {
  locri: ingegno,
  siderno: mare,
  capri: fascino,
  dublino: soldi,
  amantea: muco,
  pazzano: cantiere,
};

export const turnContent: TurnContent = {
  creatures,
  places: maps.map((map) => ({ id: map.id, name: map.name, description: map.description, scenery: map, arena: toArena(map), favours: favours[map.id] ?? forza })),
  levels: turnLevels,
  rules: turnRules,
};
