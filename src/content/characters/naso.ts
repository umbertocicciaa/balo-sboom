import { coneBlast } from '../../domain/survival/abilities/cone-blast';
import { slow } from '../../domain/survival/hit-effects/slow';
import { splash } from '../../domain/survival/hit-effects/splash';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';

export const naso: CharacterDefinition = {
  id: 'naso',
  name: 'Il Naso',
  description: 'Un naso con le gambe. Le caccole rimbalzano, schizzano e rallentano.',
  sprite: 'naso',
  ammoName: 'Caccole',
  maxHp: 90,
  speed: 210,
  radius: 18,
  weapon: {
    projectile: {
      sprite: 'booger',
      speed: 430,
      damage: 15,
      radius: 9,
      lifetime: 1.2,
      pierce: 0,
      bounces: 2,
      onHit: [slow(0.55, 1.5), splash(60, 0.4)],
    },
    fireInterval: 0.32,
    count: 1,
    spread: 0.22,
    range: 400,
  },
  ability: {
    name: 'Starnuto',
    description: 'Un’onda che spazza via tutto ciò che ha davanti.',
    icon: '🤧',
    cooldown: 7,
    activate: coneBlast({ range: 300, arc: 1.9, damage: 45, force: 900, slow: { factor: 0.4, duration: 2.5 } }),
  },
};
