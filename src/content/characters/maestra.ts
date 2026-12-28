import { coneBlast } from '../../domain/survival/abilities/cone-blast';
import { slow } from '../../domain/survival/hit-effects/slow';
import { splash } from '../../domain/survival/hit-effects/splash';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const maestra: CharacterDefinition = {
  id: 'maestra',
  name: 'La Maestra',
  description: 'Bionda e severa. Lancia interi locali chiusi: chi li prende in testa si ferma, e anche i vicini si fanno male.',
  sprite: 'maestra',
  ammoName: 'Locali chiusi',
  maxHp: 105,
  speed: 185,
  radius: 18,
  weapon: {
    projectile: { sprite: 'closed-venue', speed: 370, damage: 38, radius: 15, lifetime: 1.2, pierce: 0, bounces: 0, onHit: [slow(0.2, 1.2), splash(80, 0.5)] },
    fireInterval: 0.85,
    count: 1,
    spread: 0.32,
    range: 380,
  },
  ability: {
    name: 'Tutti in castigo',
    description: 'Blocca sul posto gli zombie vicini per 3 secondi.',
    icon: '🍎',
    cooldown: 11,
    activate: coneBlast({ range: 340, arc: Math.PI * 2, damage: 15, force: 0, slow: { factor: 0, duration: 3 } }),
  },
};
