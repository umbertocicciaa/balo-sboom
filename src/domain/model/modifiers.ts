import type { PlayerModifiers } from './definitions';
import type { ActivePowerUp } from './entities';

export function combineModifiers(active: readonly ActivePowerUp[]): PlayerModifiers {
  const total = { damage: 1, fireRate: 1, projectileCount: 1, speed: 1, damageTaken: 1 };
  for (const { definition } of active) {
    for (const key of Object.keys(definition.modifiers ?? {}) as (keyof PlayerModifiers)[]) {
      total[key] *= definition.modifiers?.[key] ?? 1;
    }
  }
  return total;
}
