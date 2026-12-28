import { distanceSq } from '../../math/vec2';
import type { Zombie } from '../model/entities';
import type { World } from '../model/world';
import { weaponOf } from '../model/weapon-box';
import { spawnProjectile } from '../model/world';
import type { System } from './system';

export const playerWeapon: System = {
  update(world, dt) {
    const { player, intent } = world;
    player.fireCooldown = Math.max(0, player.fireCooldown - dt);
    if (player.hp <= 0) return;

    const weapon = weaponOf(player);
    const { radius } = player.character;
    let wantsToFire = intent.manualAim;
    if (intent.manualAim) {
      player.aimAngle = Math.atan2(intent.aimY, intent.aimX);
    } else {
      const target = nearestZombie(world, weapon.range);
      if (target) {
        player.aimAngle = Math.atan2(target.y - player.y, target.x - player.x);
        wantsToFire = true;
      } else if (player.moving) {
        player.aimAngle = Math.atan2(intent.moveY, intent.moveX);
      }
    }
    if (!wantsToFire || player.fireCooldown > 0) return;

    const count = Math.round(weapon.count * player.modifiers.projectileCount);
    const x = player.x + Math.cos(player.aimAngle) * radius;
    const y = player.y + Math.sin(player.aimAngle) * radius;
    for (let i = 0; i < count; i++) {
      spawnProjectile(world, weapon.projectile, x, y, player.aimAngle + (i - (count - 1) / 2) * weapon.spread);
    }
    player.fireCooldown = weapon.fireInterval / player.modifiers.fireRate;
    world.events.push({ type: 'shotFired', x, y, sprite: weapon.projectile.sprite });
  },
};

function nearestZombie({ zombies, player }: World, range: number): Zombie | undefined {
  let best: Zombie | undefined;
  let bestD = range * range;
  for (const z of zombies.active) {
    const d = distanceSq(z.x, z.y, player.x, player.y);
    if (z.alive && d < bestD) {
      best = z;
      bestD = d;
    }
  }
  return best;
}
