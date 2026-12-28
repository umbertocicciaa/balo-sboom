import type { InputPort } from '../../../application/ports';
import type { Command } from '../../../domain/fight/model/definitions';
import { COMMANDS } from '../../../domain/fight/model/definitions';
import type { FightIntent } from '../../../domain/fight/model/intent';
import { Stick } from '../stick';

const WALK = 0.3;
/** Su e giù chiedono un gesto deciso, per non saltare camminando. */
const VERTICAL = 0.6;

/** A sinistra la levetta, a destra i quattro colpi: `pad` contiene un pulsante per ogni `data-command`. */
export class FightTouchInput implements InputPort<FightIntent> {
  private readonly stick: Stick;
  private readonly held = new Set<Command>();
  /** Premuti dall'ultima lettura: un tocco più breve di un fotogramma non va perso. */
  private readonly tapped = new Set<Command>();
  private active = false;

  constructor(canvas: HTMLElement, overlay: HTMLElement, pad: HTMLElement) {
    this.stick = new Stick(overlay, 'move');
    canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || e.pointerType === 'mouse' || e.clientX > innerWidth / 2) return;
      if (this.stick.pointerId === undefined) this.stick.press(e);
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerId === this.stick.pointerId) this.stick.drag(e);
    });
    for (const type of ['pointerup', 'pointercancel'] as const) {
      addEventListener(type, (e) => {
        if (e.pointerId === this.stick.pointerId) this.stick.release();
      });
    }
    for (const command of COMMANDS) {
      const button = pad.querySelector(`[data-command=${command}]`);
      if (!button) throw new Error(`Manca il pulsante "${command}" nel pannello dei colpi`);
      button.addEventListener('pointerdown', () => {
        this.held.add(command);
        this.tapped.add(command);
      });
      for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) button.addEventListener(type, () => this.held.delete(command));
    }
  }

  sample(intent: FightIntent): void {
    const { x, y } = this.stick;
    if (Math.abs(x) > WALK) intent.move = Math.sign(x);
    if (y < -VERTICAL) intent.up = true;
    if (y > VERTICAL) intent.down = true;
    for (const command of COMMANDS) if (this.held.has(command) || this.tapped.has(command)) intent[command] = true;
    this.tapped.clear();
  }

  setActive(active: boolean): void {
    this.active = active;
    this.stick.release();
    this.held.clear();
    this.tapped.clear();
  }
}
