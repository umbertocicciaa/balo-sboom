import { radialBurst } from '../../domain/survival/abilities/radial-burst';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import type { CharacterDefinition, ProjectileDefinition } from '../../domain/survival/model/definitions';

const culetto: ProjectileDefinition = {
  sprite: 'culetto', speed: 460, damage: 18, radius: 11, lifetime: 1.6, pierce: 1, bounces: 4, onHit: [knockback(120)],
};

export const pattinatrice: CharacterDefinition = {
  id: 'pattinatrice',
  name: 'La Pattinatrice',
  description: 'Bionda sui pattini, la più veloce di tutti. I suoi culetti rimbalzano ovunque.',
  sprite: 'pattinatrice',
  ammoName: 'Culetti',
  maxHp: 90,
  speed: 245,
  radius: 18,
  weapon: { projectile: culetto, fireInterval: 0.38, count: 1, spread: 0.24, range: 400 },
  ability: {
    name: 'Piroetta',
    description: 'Gira su sé stessa e lancia culetti tutto intorno.',
    icon: '🛼',
    cooldown: 8,
    activate: radialBurst({ projectile: { ...culetto, damage: 28, pierce: 2 }, count: 14 }),
  },
};
