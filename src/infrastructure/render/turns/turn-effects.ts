import type { TurnEvent } from '../../../domain/turns/model/events';
import type { Effects } from '../effects';

const HIT_WORDS = ['POF!', 'SBAM!', 'SCIAFF!', 'TUMP!'];

/** Traduce i fatti della sfida in particelle e scritte. `at`: il centro del corpo di chi ne è protagonista. */
export function showTurnEvent(fx: Effects, event: TurnEvent, [x, y]: readonly [number, number]): void {
  switch (event.type) {
    case 'creatureEntered':
      fx.burst(x, y + 45, 14, '#ffffff', 200);
      fx.ring(x, y + 30, 70, '#ffffff');
      break;
    case 'moveUsed':
      if (event.move.animation === 'gesture') fx.ring(x, y, 90, event.move.type.color);
      fx.burst(x, y, 8, event.move.type.color, 190);
      break;
    case 'moveMissed':
      fx.word(x, y - 50, 'MANCATO', 20, '#ffffff');
      break;
    case 'creatureHurt': {
      const { cause, amount } = event;
      const strong = cause.kind === 'move' && (cause.effectiveness > 1 || cause.critical);
      fx.word(x, y - 30, `-${amount}`, strong ? 34 : 24, strong ? '#ff6b4a' : '#ffffff');
      fx.burst(x, y, strong ? 22 : 9, cause.kind === 'sticky' ? '#a9da55' : '#ffc42e', strong ? 380 : 220);
      fx.addShake(strong ? 12 : 4);
      if (!strong) break;
      fx.ring(x, y, 110, '#ffc42e');
      fx.word(x, y - 74, HIT_WORDS[Math.floor(Math.random() * HIT_WORDS.length)]!, 30);
      break;
    }
    case 'creatureHealed':
      fx.word(x, y - 40, `+${event.amount}`, 26, '#9bd13c');
      fx.burst(x, y, 18, '#9bd13c', 180);
      break;
    case 'stageChanged':
      fx.ring(x, y, 80, event.by > 0 ? '#ffc42e' : '#8fb8ff');
      if (event.by !== 0) fx.word(x, y - 50, event.by > 0 ? '▲' : '▼', 30, event.by > 0 ? '#ffc42e' : '#8fb8ff');
      break;
    case 'statusGained':
      fx.burst(x, y - 30, 14, event.status === 'dazed' ? '#ffe07a' : '#a9da55', 170);
      break;
    case 'creatureFainted':
      fx.addShake(10);
      fx.burst(x, y + 30, 20, '#e8dcc0', 260);
      break;
    default:
      break;
  }
}
