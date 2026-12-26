import type { World } from '../src/domain/model/world';

/** Giocatore automatico: scappa dal branco, gira attorno al centro e raccoglie le chest. */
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
  const chest = world.chests[0];
  if (chest && threat < 2) {
    const d = Math.hypot(chest.x - player.x, chest.y - player.y) || 1;
    x += (chest.x - player.x) / d;
    y += (chest.y - player.y) / d;
  }
  intent.moveX = x;
  intent.moveY = y;
  intent.ability = threat > 2;
}
