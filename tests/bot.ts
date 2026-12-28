import type { Vec2 } from '../src/domain/math/vec2';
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
  const dodge = dodgeDirection(world);
  x += dodge.x * 3;
  y += dodge.y * 3;
  const shop = world.machines.find((m) => world.coins >= (nextCost(player, m.perk) ?? Infinity));
  // Dopo qualche potenziamento prova la cassa delle armi, e aspetta lì ciò che esce.
  const wantsBox = world.weaponBox.phase !== 'closed' || (!player.boxWeapon && player.perks.length >= 2 && world.coins >= world.rules.weaponBox.cost);
  const goal = (wantsBox ? map.weaponBoxSpot : undefined) ?? shop ?? world.chests[0];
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

/** Di fianco alla traiettoria degli oggetti che stanno per colpirlo; zero se nessuno è in arrivo. */
export function dodgeDirection({ player, hazards }: World): Vec2 {
  const out = { x: 0, y: 0 };
  for (const h of hazards.active) {
    const dx = player.x - h.x;
    const dy = player.y - h.y;
    const speed = Math.hypot(h.vx, h.vy);
    const ahead = (dx * h.vx + dy * h.vy) / speed;
    const side = (dy * h.vx - dx * h.vy) / speed;
    if (ahead < 0 || ahead > 260 || Math.abs(side) > 50) continue;
    const away = side < 0 ? -1 : 1;
    out.x -= (h.vy / speed) * away;
    out.y += (h.vx / speed) * away;
  }
  return out;
}
