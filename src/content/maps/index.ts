import type { MapDefinition } from '../../domain/survival/model/definitions';
import { amantea } from './amantea';
import { capri } from './capri';
import { dublino } from './dublino';
import { locri } from './locri';
import { pazzano } from './pazzano';
import { siderno } from './siderno';

export const maps: readonly MapDefinition[] = [locri, siderno, capri, dublino, amantea, pazzano];
