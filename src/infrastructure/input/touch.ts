import type { InputPort } from '../../application/ports';
import type { PlayerIntent } from '../../domain/model/entities';

const RADIUS = 52;
const AIM_DEADZONE = 0.35;

/** Levetta che nasce sotto al dito, così funziona con mani e schermi di ogni misura. */
class Stick {
  x = 0;
  y = 0;
  pointerId: number | undefined;
  private originX = 0;
  private originY = 0;
  private readonly base = document.createElement('div');
  private readonly knob = document.createElement('div');

  constructor(parent: HTMLElement, name: string) {
    this.base.className = `stick stick-${name}`;
    this.base.hidden = true;
    this.knob.className = 'stick-knob';
    this.base.append(this.knob);
    parent.append(this.base);
  }

  press(e: PointerEvent): void {
    this.pointerId = e.pointerId;
    this.originX = e.clientX;
    this.originY = e.clientY;
    this.base.hidden = false;
    this.base.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    this.drag(e);
  }

  drag(e: PointerEvent): void {
    const dx = (e.clientX - this.originX) / RADIUS;
    const dy = (e.clientY - this.originY) / RADIUS;
    const length = Math.max(1, Math.hypot(dx, dy));
    this.x = dx / length;
    this.y = dy / length;
    this.knob.style.transform = `translate(${this.x * RADIUS}px, ${this.y * RADIUS}px)`;
  }

  release(): void {
    this.pointerId = undefined;
    this.x = this.y = 0;
    this.base.hidden = true;
  }
}

/** Metà sinistra: movimento. Metà destra: mira manuale (facoltativa). Pulsanti: abilità e acquisto. */
export class TouchInput implements InputPort {
  private readonly move: Stick;
  private readonly aim: Stick;
  private abilityHeld = false;
  private buyTapped = false;

  constructor(canvas: HTMLElement, overlay: HTMLElement, abilityButton: HTMLElement, buyButton: HTMLElement) {
    this.move = new Stick(overlay, 'move');
    this.aim = new Stick(overlay, 'aim');

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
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

  reset(): void {
    this.move.release();
    this.aim.release();
    this.abilityHeld = false;
    this.buyTapped = false;
  }

  private stickOf(e: PointerEvent): Stick | undefined {
    return [this.move, this.aim].find((s) => s.pointerId === e.pointerId);
  }
}
