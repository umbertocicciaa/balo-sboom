import { damageZombie, healPlayer } from '../../domain/survival/model/actions';
import { maxHpOf } from '../../domain/survival/model/modifiers';
import type { PowerUpDefinition } from '../../domain/survival/model/definitions';

export const powerUps: readonly PowerUpDefinition[] = [
  { id: 'double-ammo', name: '{ammo} x2', icon: '✌️', weight: 5, duration: 15, modifiers: { projectileCount: 2 } },
  { id: 'coffee', name: 'Caffè doppio: fuoco rapido', icon: '☕', weight: 4, duration: 12, modifiers: { fireRate: 1.8 } },
  { id: 'chili', name: 'Peperoncino: danno x2', icon: '🌶️', weight: 4, duration: 12, modifiers: { damage: 2 } },
  { id: 'slippers', name: 'Ciabatte a razzo', icon: '🩴', weight: 3, duration: 14, modifiers: { speed: 1.4 } },
  { id: 'helmet', name: 'Casco da cantiere: -60% danni', icon: '⛑️', weight: 3, duration: 15, modifiers: { damageTaken: 0.4 } },
  {
    id: 'pizza', name: 'Pizza: +45 vita', icon: '🍕', weight: 5, duration: 0,
    onPickup: (world) => healPlayer(world, 45),
    isUseful: (player) => player.hp < maxHpOf(player),
  },
  {
    id: 'garlic', name: 'Alito all’aglio: 80 danni a tutti', icon: '🧄', weight: 2, duration: 0,
    onPickup: (world) => {
      for (const z of world.zombies.active) damageZombie(world, z, 80);
    },
  },
];
