import { radialBurst } from '../../domain/survival/abilities/radial-burst';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import { seekNext } from '../../domain/survival/hit-effects/seek-next';
import type { CharacterDefinition, ProjectileDefinition } from '../../domain/survival/model/definitions';

const heroine: ProjectileDefinition = {
  sprite: 'heroine', speed: 520, damage: 19, radius: 12, lifetime: 1.3, pierce: 2, bounces: 0, onHit: [knockback(140), seekNext(220)],
};

export const g: CharacterDefinition = {
  id: 'g',
  name: 'G',
  description: 'Il playboy. Lancia donne che volano come supereroine: stendono uno zombie e passano da sole al prossimo.',
  sprite: 'g',
  ammoName: 'Donne',
  maxHp: 95,
  speed: 205,
  radius: 18,
  weapon: { projectile: heroine, fireInterval: 0.55, count: 1, spread: 0.3, range: 410 },
  ability: {
    name: 'Festa in villa',
    description: 'Chiama tutte le amiche, che partono in ogni direzione.',
    icon: '🥂',
    cooldown: 10,
    activate: radialBurst({ projectile: { ...heroine, damage: 26, pierce: 3 }, count: 10 }),
  },
};
