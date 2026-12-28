import { resolveAgainstMap } from '../navigation/collision';
import type { System } from './system';

export const playerMovement: System = {
  update({ player, intent, map, flowField }, dt) {
    player.prevX = player.x;
    player.prevY = player.y;
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    // Lo stick analogico può chiedere mezza velocità, la diagonale da tastiera non deve superarla.
    const length = Math.hypot(intent.moveX, intent.moveY);
    player.moving = player.hp > 0 && length > 0.05;
    if (player.moving) {
      const step = (player.character.speed * player.modifiers.speed * dt) / Math.max(1, length);
      player.x += intent.moveX * step;
      player.y += intent.moveY * step;
      resolveAgainstMap(map, player, player.character.radius);
    }
    flowField.setTarget(player.x, player.y);
  },
};
