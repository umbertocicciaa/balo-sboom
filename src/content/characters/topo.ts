import { selfBuff } from '../../domain/survival/abilities/self-buff';
import { knockback } from '../../domain/survival/hit-effects/knockback';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const topo: CharacterDefinition = {
  id: 'topo',
  name: "L'Agente Topo",
  description: 'Topo poliziotto, piccolo e svelto. Spara kiwi a raffica.',
  sprite: 'topo',
  ammoName: 'Kiwi',
  maxHp: 85,
  speed: 225,
  radius: 16,
  weapon: {
    projectile: { sprite: 'kiwi', speed: 600, damage: 9, radius: 7, lifetime: 0.9, pierce: 0, bounces: 1, onHit: [knockback(40)] },
    fireInterval: 0.17,
    count: 1,
    spread: 0.14,
    range: 390,
  },
  ability: {
    name: 'Sirene spiegate',
    description: 'Per 5 secondi corre e spara molto più in fretta.',
    icon: '🚨',
    cooldown: 13,
    activate: selfBuff({ id: 'sirene', name: 'Sirene', icon: '🚨', duration: 5, modifiers: { speed: 1.4, fireRate: 2 } }),
  },
};
