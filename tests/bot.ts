import { nextCost } from '../src/domain/survival/model/shop';
import type { World } from '../src/domain/survival/model/world';

/** Giocatore automatico: scappa dal branco, gira attorno al centro e raccoglie le chest e spende le monete ai distributori. */
export function botIntent(world: World): void {
  const { player, map, intent, zombies } = world;
  let x = (map.width / 2 - player.x) / 900;
  let y = (map.height / 2 - player.y) / 900;
  let threat = 0;
  for (const z of zombies.active) {
    const dx = player.x - z.x;
    const dy = player.y - z.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > 260) continue;
    const w = (260 - d) / 90;
    threat += w;
    x += (dx / d) * w - (dy / d) * w * 0.5;
    y += (dy / d) * w + (dx / d) * w * 0.5;
  }
  const shop = world.machines.find((m) => world.coins >= (nextCost(player, m.perk) ?? Infinity));
  const goal = shop ?? world.chests[0];
  if (goal && threat < 2) {
    const d = Math.hypot(goal.x - player.x, goal.y - player.y) || 1;
    x += (goal.x - player.x) / d;
    y += (goal.y - player.y) / d;
  }
  intent.moveX = x;
  intent.moveY = y;
  intent.ability = threat > 2;
  intent.buy = !player.buyHeld;
}
