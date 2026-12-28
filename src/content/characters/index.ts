import type { CharacterDefinition } from '../../domain/survival/model/definitions';
import { architetto } from './architetto';
import { g } from './g';
import { ippopotamo } from './ippopotamo';
import { maestra } from './maestra';
import { modella } from './modella';
import { naso } from './naso';
import { pattinatrice } from './pattinatrice';
import { pescatore } from './pescatore';
import { snitch } from './snitch';
import { topo } from './topo';

/** L'ordine è quello mostrato nei menu e dei tasti 1, 2, 3... */
export const characters: readonly CharacterDefinition[] = [architetto, naso, modella, ippopotamo, topo, pattinatrice, snitch, maestra, g, pescatore];
