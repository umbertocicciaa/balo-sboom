import { coneBlast } from '../../domain/survival/abilities/cone-blast';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import { splash } from '../../domain/survival/hit-effects/splash';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const modella: CharacterDefinition = {
  id: 'modella',
  name: 'La Modella',
  description: 'Mora, elegante e quasi avvocata. I suoi libri di giurisprudenza respingono chiunque.',
  sprite: 'modella',
  ammoName: 'Libri',
  maxHp: 95,
  speed: 200,
  radius: 18,
  weapon: {
    projectile: { sprite: 'law-book', speed: 480, damage: 34, radius: 11, lifetime: 1.1, pierce: 0, bounces: 0, onHit: [knockback(260), splash(50, 0.4)] },
    fireInterval: 0.62,
    count: 1,
    spread: 0.24,
    range: 420,
  },
  ability: {
    name: 'Obiezione!',
    description: 'Respinge tutti gli zombie intorno.',
    icon: '⚖️',
    cooldown: 8,
    activate: coneBlast({ range: 230, arc: Math.PI * 2, damage: 35, force: 1100, slow: { factor: 0.6, duration: 1.5 } }),
  },
};
