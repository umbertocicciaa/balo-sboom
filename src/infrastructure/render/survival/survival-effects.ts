import type { GameEvent } from '../../../domain/survival/model/events';
import type { Effects } from '../effects';
import { tierColors } from './weapon-tiers';
import { abilityVisuals, defaultAbilityVisual } from './ability-visuals';

const KILL_WORDS = ['SPLAT!', 'SBOOM!', 'POF!', 'SCIAFF!'];

/** Traduce ciò che accade nella partita in particelle, onde e scritte. */
export function showSurvivalEvent(fx: Effects, event: GameEvent): void {
  switch (event.type) {
    case 'zombieHit':
      fx.burst(event.x, event.y, 3, '#8fcf6a', 130);
      break;
    case 'zombieKilled': {
      const big = event.zombie.radius > 20;
      fx.burst(event.x, event.y, big ? 26 : 11, '#8fcf6a', big ? 330 : 220);
      fx.burst(event.x, event.y, 3, '#ff8fb1', 170);
      if (big) fx.addShake(9);
      fx.word(event.x, event.y - 6, `+${event.zombie.coins}`, 17);
      if (big || Math.random() < 0.16) fx.word(event.x, event.y - 30, KILL_WORDS[Math.floor(Math.random() * KILL_WORDS.length)]!);
      break;
    }
    case 'zombieThrew':
      fx.ring(event.x, event.y, event.zombie.radius * 2, '#ff5a3c');
      break;
    case 'playerHit':
      fx.addShake(8);
      break;
    case 'chestOpened':
      fx.burst(event.x, event.y, 22, '#ffc42e', 260);
      fx.ring(event.x, event.y, 80, '#ffe07a');
      break;
    case 'perkBought':
      fx.burst(event.x, event.y - 20, 26, '#ffc42e', 280);
      fx.ring(event.x, event.y, 100, '#9bd13c');
      break;
    case 'weaponBoxOpened':
      fx.burst(event.x, event.y - 10, 18, '#4fb3ff', 220);
      break;
    case 'weaponRevealed': {
      const color = tierColors[event.weapon.tier];
      fx.burst(event.x, event.y - 30, 24, color, 260);
      fx.ring(event.x, event.y - 30, 110, color);
      if (event.weapon.tier === 'legendary') fx.addShake(12);
      break;
    }
    case 'weaponTaken':
      fx.ring(event.x, event.y, 70, tierColors[event.weapon.tier]);
      break;
    case 'characterChanged':
      fx.burst(event.x, event.y, 16, '#ffffff', 180);
      fx.ring(event.x, event.y, 60, '#ffffff');
      break;
    case 'abilityUsed':
      fx.addShake(6);
      (abilityVisuals[event.character.sprite] ?? defaultAbilityVisual)(fx, event.x, event.y, event.angle);
      break;
    case 'waveStarted':
      if (event.bosses.length > 0) fx.addShake(14);
      break;
    default:
      break;
  }
}
