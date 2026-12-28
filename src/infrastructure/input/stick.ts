const RADIUS = 52;

/** Levetta che nasce sotto al dito, così funziona con mani e schermi di ogni misura. */
export class Stick {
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
