import type { InputPort } from '../../../application/ports';
import type { PlayerIntent } from '../../../domain/survival/model/entities';
import { Stick } from '../stick';

const AIM_DEADZONE = 0.35;

/** Metà sinistra: movimento. Metà destra: mira manuale (facoltativa). Pulsanti: abilità e acquisto. */
export class TouchInput implements InputPort<PlayerIntent> {
  private readonly move: Stick;
  private readonly aim: Stick;
  private active = false;
  private abilityHeld = false;
  private buyTapped = false;

  constructor(canvas: HTMLElement, overlay: HTMLElement, abilityButton: HTMLElement, buyButton: HTMLElement) {
    this.move = new Stick(overlay, 'move');
    this.aim = new Stick(overlay, 'aim');

    canvas.addEventListener('pointerdown', (e) => {
      if (!this.active || e.pointerType === 'mouse') return;
      const stick = e.clientX < innerWidth / 2 ? this.move : this.aim;
      if (stick.pointerId === undefined) stick.press(e);
    });
    addEventListener('pointermove', (e) => this.stickOf(e)?.drag(e));
    for (const type of ['pointerup', 'pointercancel'] as const) {
      addEventListener(type, (e) => {
        this.stickOf(e)?.release();
      });
    }
    // Un tocco può durare meno di un fotogramma: lo si ricorda fino alla lettura successiva.
    buyButton.addEventListener('pointerdown', () => (this.buyTapped = true));
    abilityButton.addEventListener('pointerdown', () => (this.abilityHeld = true));
    for (const type of ['pointerup', 'pointercancel', 'pointerleave'] as const) {
      abilityButton.addEventListener(type, () => (this.abilityHeld = false));
    }
  }

  sample(intent: PlayerIntent): void {
    intent.moveX += this.move.x;
    intent.moveY += this.move.y;
    intent.ability ||= this.abilityHeld;
    intent.buy ||= this.buyTapped;
    this.buyTapped = false;
    if (Math.hypot(this.aim.x, this.aim.y) < AIM_DEADZONE) return;
    intent.aimX = this.aim.x;
    intent.aimY = this.aim.y;
    intent.manualAim = true;
  }

  setActive(active: boolean): void {
    this.active = active;
    this.move.release();
    this.aim.release();
    this.abilityHeld = false;
    this.buyTapped = false;
  }

  private stickOf(e: PointerEvent): Stick | undefined {
    return [this.move, this.aim].find((s) => s.pointerId === e.pointerId);
  }
}
