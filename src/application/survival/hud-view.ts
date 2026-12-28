import type { CharacterDefinition, PowerUpDefinition, WeaponTier } from '../../domain/survival/model/definitions';
import { maxHpOf } from '../../domain/survival/model/modifiers';
import { machineInReach, nextCost, perkLevel } from '../../domain/survival/model/shop';
import { ammoNameOf, weaponBoxInReach } from '../../domain/survival/model/weapon-box';
import type { World } from '../../domain/survival/model/world';

/** Ciò che si può comprare o prendere qui. Senza `cost` né `action` è già al livello massimo. */
export interface OfferView {
  readonly icon: string;
  readonly name: string;
  readonly effect: string;
  readonly level: number;
  readonly cost: number | undefined;
  readonly affordable: boolean;
  /** Al posto del prezzo, quando non c'è da pagare. */
  readonly action?: string;
}

export interface HudView {
  readonly hp: number;
  readonly maxHp: number;
  readonly wave: number;
  readonly score: number;
  readonly coins: number;
  readonly perks: readonly { readonly icon: string; readonly name: string; readonly level: number }[];
  readonly offer: OfferView | undefined;
  /** Arma presa dalla cassa. */
  readonly weapon: { readonly icon: string; readonly name: string } | undefined;
  readonly character: CharacterDefinition;
  /** 0 = pronta, 1 = appena usata. */
  readonly abilityCooldown: number;
  readonly powerUps: readonly { readonly id: string; readonly icon: string; readonly name: string; readonly seconds: number }[];
}

export const powerUpLabel = (powerUp: PowerUpDefinition, ammoName: string): string => powerUp.name.replace('{ammo}', ammoName);

export const tierLabels: Readonly<Record<WeaponTier, string>> = { weak: 'scarsa', good: 'buona', strong: 'forte', legendary: 'leggendaria' };

function toOffer(world: World): OfferView | undefined {
  const perk = machineInReach(world)?.perk;
  if (!perk) return weaponBoxInReach(world) ? toWeaponOffer(world) : undefined;
  const cost = nextCost(world.player, perk);
  const { icon, name, effect } = perk;
  return { icon, name, effect, level: perkLevel(world.player, perk), cost, affordable: cost !== undefined && world.coins >= cost };
}

function toWeaponOffer({ weaponBox: box, coins, rules }: World): OfferView {
  const closed = { icon: '🎁', name: 'Cassa delle armi', level: 0, cost: undefined };
  if (box.phase === 'closed') {
    const { cost } = rules.weaponBox;
    return { ...closed, effect: 'Un’arma a caso: scarsa o fortissima', cost, affordable: coins >= cost };
  }
  if (box.phase === 'rolling') return { ...closed, effect: 'Vediamo cosa esce', affordable: false, action: 'Gira…' };
  const { icon, name, tier, description } = box.weapon;
  return { icon, name, level: 0, cost: undefined, effect: `Arma ${tierLabels[tier]}. ${description}`, affordable: true, action: `Prendila (${Math.ceil(box.remaining)} s)` };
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
    weapon: player.boxWeapon && { icon: player.boxWeapon.icon, name: player.boxWeapon.name },
    character,
    abilityCooldown: Math.min(1, (player.abilityCooldown * player.modifiers.abilityRate) / character.ability.cooldown),
    powerUps: player.powerUps.map(({ definition, remaining }) => ({
      id: definition.id,
      icon: definition.icon,
      name: powerUpLabel(definition, ammoNameOf(player)),
      seconds: Math.ceil(remaining),
    })),
  };
}
