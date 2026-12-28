import type { InputPort } from '../../../application/ports';
import type { FightIntent } from '../../../domain/fight/model/intent';

type Button = Exclude<keyof FightIntent, 'move'>;

const MOVES: Readonly<Record<string, number>> = { KeyA: -1, ArrowLeft: -1, KeyD: 1, ArrowRight: 1 };
const BUTTONS: Readonly<Record<string, Button>> = {
  KeyW: 'up', ArrowUp: 'up', Space: 'up',
  KeyS: 'down', ArrowDown: 'down',
  KeyJ: 'punch', KeyK: 'kick', KeyL: 'special', KeyI: 'super',
};

/** A/D o frecce per muoversi, W per saltare, S per caricare; J, K, L, I per colpire. */
export class FightKeyboardInput implements InputPort<FightIntent> {
  private readonly keys = new Set<string>();
  /** Premuti dall'ultima lettura: un tocco più breve di un fotogramma non va perso. */
  private readonly tapped = new Set<string>();
  private active = false;

  constructor() {
    addEventListener('keydown', (e) => {
      if (!this.active || e.repeat || e.metaKey || e.ctrlKey) return;
      this.keys.add(e.code);
      this.tapped.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.forget());
  }

  sample(intent: FightIntent): void {
    for (const code of new Set([...this.keys, ...this.tapped])) {
      intent.move += MOVES[code] ?? 0;
      const button = BUTTONS[code];
      if (button) intent[button] = true;
    }
    intent.move = Math.max(-1, Math.min(1, intent.move));
    this.tapped.clear();
  }

  setActive(active: boolean): void {
    this.active = active;
    this.forget();
  }

  private forget(): void {
    this.keys.clear();
    this.tapped.clear();
  }
}
