import { slowZombie } from '../model/actions';
import type { HitEffect } from '../model/definitions';

export const slow = (factor: number, duration: number): HitEffect => (_world, target) => slowZombie(target, factor, duration);
