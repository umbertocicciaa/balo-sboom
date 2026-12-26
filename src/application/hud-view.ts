import type { CharacterDefinition, PowerUpDefinition } from '../domain/model/definitions';
import type { World } from '../domain/model/world';

export interface HudView {
  readonly hp: number;
  readonly maxHp: number;
  readonly wave: number;
  readonly score: number;
  readonly character: CharacterDefinition;
  /** 0 = pronta, 1 = appena usata. */
  readonly abilityCooldown: number;
  readonly powerUps: readonly { readonly id: string; readonly icon: string; readonly name: string; readonly seconds: number }[];
}

export const powerUpLabel = (powerUp: PowerUpDefinition, character: CharacterDefinition): string =>
  powerUp.name.replace('{ammo}', character.ammoName);

export function toHudView({ player, wave, score }: World): HudView {
  const { character } = player;
  return {
    hp: Math.ceil(player.hp),
    maxHp: character.maxHp,
    wave: wave.number,
    score,
    character,
    abilityCooldown: Math.min(1, player.abilityCooldown / character.ability.cooldown),
    powerUps: player.powerUps.map(({ definition, remaining }) => ({
      id: definition.id,
      icon: definition.icon,
      name: powerUpLabel(definition, character),
      seconds: Math.ceil(remaining),
    })),
  };
}
