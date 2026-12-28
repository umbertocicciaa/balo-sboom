import { distanceSq } from '../../math/vec2';
import type { WeaponDefinition } from './definitions';
import type { Player } from './entities';
import type { World } from './world';

const REACH = 85;

export const weaponOf = (player: Player): WeaponDefinition => player.boxWeapon?.weapon ?? player.character.weapon;

export const ammoNameOf = (player: Player): string => player.boxWeapon?.ammoName ?? player.character.ammoName;

export function weaponBoxInReach({ player, map: { weaponBoxSpot } }: World): boolean {
  return distanceSq(weaponBoxSpot.x, weaponBoxSpot.y, player.x, player.y) < REACH * REACH;
}

/** Chiusa: si paga e comincia a girare. Con un'arma in mostra: la si prende. Mentre gira non succede nulla. */
export function useWeaponBox(world: World): void {
  const { weaponBox: box, map: { weaponBoxSpot: { x, y } }, player, rules, events } = world;
  if (box.phase === 'offering') {
    player.boxWeapon = box.weapon;
    player.fireCooldown = 0;
    world.weaponBox = { phase: 'closed' };
    events.push({ type: 'weaponTaken', x: player.x, y: player.y, weapon: box.weapon });
    return;
  }
  if (box.phase === 'rolling') return;
  const { cost, rollTime, weapons } = rules.weaponBox;
  // Pagare per l'arma che si ha già in mano sarebbe una beffa.
  const weapon = world.coins >= cost ? world.rng.pickWeighted(weapons.filter((w) => w !== player.boxWeapon)) : undefined;
  if (!weapon) {
    events.push({ type: 'purchaseDenied' });
    return;
  }
  world.coins -= cost;
  world.weaponBox = { phase: 'rolling', weapon, remaining: rollTime };
  events.push({ type: 'weaponBoxOpened', x, y });
}
