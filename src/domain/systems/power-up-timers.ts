import { combineModifiers } from '../model/modifiers';
import type { System } from './system';

export const powerUpTimers: System = {
  update({ player }, dt) {
    if (player.powerUps.length === 0) return;
    for (const p of player.powerUps) p.remaining -= dt;
    if (player.powerUps.every((p) => p.remaining > 0)) return;
    player.powerUps = player.powerUps.filter((p) => p.remaining > 0);
    player.modifiers = combineModifiers(player.powerUps);
  },
};
