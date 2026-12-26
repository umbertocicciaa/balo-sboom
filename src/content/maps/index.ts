import type { MapDefinition } from '../../domain/model/definitions';
import { cantiere } from './cantiere';
import { parco } from './parco';

export const maps: readonly MapDefinition[] = [cantiere, parco];
