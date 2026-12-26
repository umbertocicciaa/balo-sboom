import type { CharacterDefinition } from '../../domain/model/definitions';
import { architetto } from './architetto';
import { naso } from './naso';

/** L'ordine è quello mostrato nei menu e dei tasti 1, 2, 3... */
export const characters: readonly CharacterDefinition[] = [architetto, naso];
