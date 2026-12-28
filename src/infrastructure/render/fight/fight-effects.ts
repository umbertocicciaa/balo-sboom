import type { FightEvent } from '../../../domain/fight/model/events';
import type { Effects } from '../effects';

const HIT_WORDS = ['POW!', 'BAM!', 'SBAM!', 'SCIAFF!', 'TUMP!'];
const any = (words: readonly string[]): string => words[Math.floor(Math.random() * words.length)]!;

/** Traduce ciò che accade nell'incontro in particelle, onde e scritte. Lo schermo ha `y` verso il basso. */
export function showFightEvent(fx: Effects, event: FightEvent): void {
  switch (event.type) {
    case 'fighterHit':
      fx.burst(event.x, -event.y, event.heavy ? 16 : 8, '#ffc42e', event.heavy ? 380 : 240);
      fx.ring(event.x, -event.y, event.heavy ? 70 : 40, '#ffffff');
      if (event.heavy) {
        fx.addShake(9);
        fx.word(event.x, -event.y - 40, any(HIT_WORDS), 30);
      } else fx.addShake(3);
      break;
    case 'fighterBlocked':
      fx.burst(event.x, -event.y, 5, '#bfe3ff', 160);
      fx.ring(event.x, -event.y, 34, '#7db7ff');
      break;
    case 'superStarted':
      fx.addShake(12);
      fx.ring(event.x, -event.y - 50, 190, '#ffc42e');
      fx.burst(event.x, -event.y - 50, 26, '#ffe07a', 420);
      break;
    case 'projectilesClashed':
      fx.burst(event.x, -event.y, 18, '#ffffff', 300);
      fx.ring(event.x, -event.y, 80, '#7db7ff');
      break;
    case 'fighterFell':
      fx.burst(event.x, -4, 9, '#e8dcc0', 170);
      fx.addShake(6);
      break;
    case 'fighterJumped':
      fx.burst(event.x, -3, 4, '#e8dcc0', 110);
      break;
    case 'knockedOut':
      fx.addShake(18);
      fx.ring(event.x, -event.y, 260, '#ffffff');
      fx.burst(event.x, -event.y, 34, '#ff6b4a', 520);
      break;
    default:
      break;
  }
}
