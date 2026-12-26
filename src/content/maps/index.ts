import type { MapDefinition } from '../../domain/model/definitions';
import { capri } from './capri';
import { dublino } from './dublino';
import { locri } from './locri';
import { siderno } from './siderno';

export const maps: readonly MapDefinition[] = [locri, siderno, capri, dublino];
