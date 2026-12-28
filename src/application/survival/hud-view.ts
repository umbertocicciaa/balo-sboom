import type { CharacterDefinition, PowerUpDefinition } from '../../domain/survival/model/definitions';
import { maxHpOf } from '../../domain/survival/model/modifiers';
import { machineInReach, nextCost, perkLevel } from '../../domain/survival/model/shop';
import type { World } from '../../domain/survival/model/world';

/** Ciò che vende il distributore vicino. Senza `cost` è già al livello massimo. */
export interface OfferView {
  readonly icon: string;
  readonly name: string;
  readonly effect: string;
  readonly level: number;
  readonly cost: number | undefined;
  readonly affordable: boolean;
}

export interface HudView {
  readonly hp: number;
  readonly maxHp: number;
  readonly wave: number;
  readonly score: number;
  readonly coins: number;
  readonly perks: readonly { readonly icon: string; readonly name: string; readonly level: number }[];
  readonly offer: OfferView | undefined;
  readonly character: CharacterDefinition;
  /** 0 = pronta, 1 = appena usata. */
  readonly abilityCooldown: number;
  readonly powerUps: readonly { readonly id: string; readonly icon: string; readonly name: string; readonly seconds: number }[];
}

export const powerUpLabel = (powerUp: PowerUpDefinition, character: CharacterDefinition): string =>
  powerUp.name.replace('{ammo}', character.ammoName);

function toOffer(world: World): OfferView | undefined {
  const perk = machineInReach(world)?.perk;
  if (!perk) return undefined;
  const cost = nextCost(world.player, perk);
  const { icon, name, effect } = perk;
  return { icon, name, effect, level: perkLevel(world.player, perk), cost, affordable: cost !== undefined && world.coins >= cost };
}

export function toHudView(world: World): HudView {
  const { player, wave, score, coins } = world;
  const { character } = player;
  return {
    hp: Math.ceil(player.hp),
    maxHp: maxHpOf(player),
    wave: wave.number,
    score,
    coins,
    perks: player.perks.map(({ definition: { icon, name }, level }) => ({ icon, name, level })),
    offer: toOffer(world),
    character,
    abilityCooldown: Math.min(1, (player.abilityCooldown * player.modifiers.abilityRate) / character.ability.cooldown),
    powerUps: player.powerUps.map(({ definition, remaining }) => ({
      id: definition.id,
      icon: definition.icon,
      name: powerUpLabel(definition, character),
      seconds: Math.ceil(remaining),
    })),
  };
}
