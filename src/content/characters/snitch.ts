import { coneBlast } from '../../domain/survival/abilities/cone-blast';
import { slow } from '../../domain/survival/hit-effects/slow';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const snitch: CharacterDefinition = {
  id: 'snitch',
  name: 'Lo Snitch',
  description: 'Informatore cinese, sa tutto di tutti. Lancia ventagli di soldi e gli zombie si fermano a raccoglierli.',
  sprite: 'snitch',
  ammoName: 'Soldi',
  maxHp: 95,
  speed: 205,
  radius: 18,
  weapon: {
    projectile: { sprite: 'cash', speed: 500, damage: 13, radius: 9, lifetime: 0.9, pierce: 0, bounces: 0, onHit: [slow(0.4, 1)] },
    fireInterval: 0.5,
    count: 3,
    spread: 0.16,
    range: 350,
  },
  ability: {
    name: 'Soffiata',
    description: 'Fa la spia: colpisce ogni zombie, ovunque si nasconda.',
    icon: '🤫',
    cooldown: 12,
    activate: coneBlast({ range: Infinity, arc: Math.PI * 2, damage: 38, force: 0, slow: { factor: 0.6, duration: 2 } }),
  },
};
