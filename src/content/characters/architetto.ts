import { radialBurst } from '../../domain/survival/abilities/radial-burst';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import type { CharacterDefinition, ProjectileDefinition } from '../../domain/survival/model/definitions';

const pencil: ProjectileDefinition = {
  sprite: 'pencil',
  speed: 640,
  damage: 20,
  radius: 7,
  lifetime: 1.1,
  pierce: 2,
  bounces: 0,
  onHit: [knockback(90)],
};

export const architetto: CharacterDefinition = {
  id: 'architetto',
  name: "L'Architetto",
  description: 'Nano pelato. Le sue matite trapassano gli zombie in fila.',
  sprite: 'architetto',
  ammoName: 'Matite',
  maxHp: 120,
  speed: 180,
  radius: 18,
  weapon: { projectile: pencil, fireInterval: 0.4, count: 1, spread: 0.14, range: 460 },
  ability: {
    name: 'Compasso',
    description: 'Una raggiera di matite in ogni direzione.',
    icon: '📐',
    cooldown: 9,
    activate: radialBurst({ projectile: { ...pencil, damage: 34, pierce: 5 }, count: 20 }),
  },
};
