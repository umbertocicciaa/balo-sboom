import type { PlayerModifiers } from './definitions';
import type { ActivePowerUp, OwnedPerk, Player } from './entities';

export const neutralModifiers = (): Record<keyof PlayerModifiers, number> => ({
  damage: 1, fireRate: 1, projectileCount: 1, speed: 1, damageTaken: 1, maxHp: 1, abilityRate: 1,
});

/** Potenziamenti temporanei e acquisti si moltiplicano fra loro; un acquisto conta una volta per livello. */
export function combineModifiers(active: readonly ActivePowerUp[], perks: readonly OwnedPerk[]): PlayerModifiers {
  const total = neutralModifiers();
  const apply = (modifiers: Partial<PlayerModifiers> | undefined, times: number): void => {
    for (const key of Object.keys(modifiers ?? {}) as (keyof PlayerModifiers)[]) total[key] *= (modifiers?.[key] ?? 1) ** times;
  };
  for (const { definition } of active) apply(definition.modifiers, 1);
  for (const { definition, level } of perks) apply(definition.modifiers, level);
  return total;
}

export function refreshModifiers(player: Player): void {
  player.modifiers = combineModifiers(player.powerUps, player.perks);
}

export const maxHpOf = (player: Pick<Player, 'character' | 'modifiers'>): number =>
  Math.round(player.character.maxHp * player.modifiers.maxHp);
