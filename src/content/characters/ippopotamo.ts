import { selfBuff } from '../../domain/survival/abilities/self-buff';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const ippopotamo: CharacterDefinition = {
  id: 'ippopotamo',
  name: "L'Ippopotamo",
  description: 'Lento ma durissimo. I bilancieri da palestra travolgono file intere.',
  sprite: 'ippopotamo',
  ammoName: 'Bilancieri',
  maxHp: 170,
  speed: 155,
  radius: 22,
  weapon: {
    projectile: { sprite: 'barbell', speed: 390, damage: 46, radius: 16, lifetime: 1.1, pierce: 3, bounces: 0, onHit: [knockback(320)] },
    fireInterval: 0.9,
    count: 1,
    spread: 0.3,
    range: 360,
  },
  ability: {
    name: 'Massimale',
    description: 'Per 6 secondi danni doppi e pelle di ferro.',
    icon: '🏋️',
    cooldown: 14,
    activate: selfBuff({ id: 'massimale', name: 'Massimale', icon: '🏋️', duration: 6, modifiers: { damage: 2, damageTaken: 0.3 } }),
  },
};
