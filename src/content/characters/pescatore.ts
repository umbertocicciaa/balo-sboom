import { coneBlast } from '../../domain/survival/abilities/cone-blast';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import { slow } from '../../domain/survival/hit-effects/slow';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const pescatore: CharacterDefinition = {
  id: 'pescatore',
  name: 'Il Pescatore',
  description: 'Pescatore e modello, così bello che le pesca tutte. I suoi ami agganciano gli zombie, li tirano e li lasciano imbambolati.',
  sprite: 'pescatore',
  ammoName: 'Ami',
  maxHp: 100,
  speed: 205,
  radius: 18,
  weapon: {
    // Spinta negativa: chi viene colpito è tirato verso il pescatore.
    projectile: { sprite: 'hook', speed: 560, damage: 25, radius: 10, lifetime: 1, pierce: 2, bounces: 0, onHit: [knockback(-160), slow(0.35, 1.1)] },
    fireInterval: 0.5,
    count: 1,
    spread: 0.18,
    range: 430,
  },
  ability: {
    name: 'Le pesca tutte',
    description: 'Un sorriso e tutti gli zombie vicini restano incantati per 2 secondi e mezzo.',
    icon: '😍',
    cooldown: 10,
    activate: coneBlast({ range: 340, arc: Math.PI * 2, damage: 32, force: -200, slow: { factor: 0, duration: 2.5 } }),
  },
};
