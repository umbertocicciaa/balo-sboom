import type { InputPort } from '../../../application/ports';
import type { TurnIntent } from '../../../application/turns/intent';

const MOVE_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4'];
const TEAM_KEYS = ['KeyQ', 'KeyW', 'KeyE'];

/** Pulsanti `data-move` e `data-enter` del pannello, gli stessi dalla tastiera; campo o spazio tenuti premuti per fare in fretta. */
export class TurnsMenuInput implements InputPort<TurnIntent> {
  private move: number | undefined;
  private enter: number | undefined;
  private readonly holding = new Set<string>();
  private active = false;

  constructor(canvas: HTMLElement, panel: HTMLElement) {
    panel.addEventListener('click', (e) => {
      const button = (e.target as Element).closest<HTMLButtonElement>('button');
      if (!this.active || !button || button.disabled) return;
      if (button.dataset.move !== undefined) this.move = Number(button.dataset.move);
      if (button.dataset.enter !== undefined) this.enter = Number(button.dataset.enter);
    });
    addEventListener('keydown', (e) => {
      if (!this.active || e.repeat || e.metaKey || e.ctrlKey) return;
      if (MOVE_KEYS.includes(e.code)) this.move = MOVE_KEYS.indexOf(e.code);
      if (TEAM_KEYS.includes(e.code)) this.enter = TEAM_KEYS.indexOf(e.code);
      if (e.code === 'Space') this.holding.add('key');
    });
    addEventListener('keyup', (e) => {
      if (e.code === 'Space') this.holding.delete('key');
    });
    canvas.addEventListener('pointerdown', () => {
      if (this.active) this.holding.add('pointer');
    });
    for (const type of ['pointerup', 'pointercancel'] as const) addEventListener(type, () => this.holding.delete('pointer'));
    addEventListener('blur', () => this.holding.clear());
  }

  sample(intent: TurnIntent): void {
    intent.move = this.move;
    intent.enter = this.enter;
    intent.hurry = this.holding.size > 0;
    // Una scelta vale una volta sola: premuta mentre si racconta, non parte da sé al turno dopo.
    this.move = this.enter = undefined;
  }

  setActive(active: boolean): void {
    this.active = active;
    this.move = this.enter = undefined;
    this.holding.clear();
  }
}
