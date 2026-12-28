import { buyPerk, machineInReach } from '../model/shop';
import type { System } from './system';

/** Un acquisto per ogni pressione: tenere premuto non svuota il portafoglio. */
export const perkShop: System = {
  update(world) {
    const { player, intent } = world;
    const pressed = intent.buy && !player.buyHeld;
    player.buyHeld = intent.buy;
    if (!pressed || player.hp <= 0) return;
    const machine = machineInReach(world);
    if (machine) buyPerk(world, machine);
  },
};
