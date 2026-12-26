import { applyPowerUp } from '../model/actions';
import type { AbilityEffect, PowerUpDefinition } from '../model/definitions';

/** Potenzia il personaggio per qualche secondo, con le stesse regole dei potenziamenti delle chest. */
export function selfBuff(options: Pick<PowerUpDefinition, 'id' | 'name' | 'icon' | 'duration' | 'modifiers'>): AbilityEffect {
  const buff: PowerUpDefinition = { ...options, weight: 0 };
  return (world) => applyPowerUp(world, buff);
}
