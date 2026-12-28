import { distanceSq } from '../../math/vec2';
import type { PerkDefinition } from './definitions';
import type { PerkMachine, Player } from './entities';
import { maxHpOf, refreshModifiers } from './modifiers';
import type { World } from './world';

const REACH = 80;

export const perkLevel = (player: Player, perk: PerkDefinition): number =>
  player.perks.find((p) => p.definition === perk)?.level ?? 0;

/** Prezzo del prossimo livello; `undefined` se è già al massimo. */
export const nextCost = (player: Player, perk: PerkDefinition): number | undefined => perk.costs[perkLevel(player, perk)];

/** Il distributore a portata di mano, se c'è. */
export function machineInReach({ player, machines }: World): PerkMachine | undefined {
  let nearest: PerkMachine | undefined;
  let best = REACH * REACH;
  for (const machine of machines) {
    const d = distanceSq(machine.x, machine.y, player.x, player.y);
    if (d < best) [best, nearest] = [d, machine];
  }
  return nearest;
}

/** Compra un livello; restituisce false se mancano le monete o si è già al massimo. */
export function buyPerk(world: World, { perk, x, y }: PerkMachine): boolean {
  const { player } = world;
  const cost = nextCost(player, perk);
  if (cost === undefined || world.coins < cost) {
    world.events.push({ type: 'purchaseDenied' });
    return false;
  }
  world.coins -= cost;
  const owned = player.perks.find((p) => p.definition === perk);
  if (owned) owned.level++;
  else player.perks.push({ definition: perk, level: 1 });

  const before = maxHpOf(player);
  refreshModifiers(player);
  // La vita massima guadagnata arriva già piena.
  player.hp += maxHpOf(player) - before;
  world.events.push({ type: 'perkBought', x, y, perk, level: perkLevel(player, perk) });
  return true;
}
