import type { InputPort } from '../../../application/ports';
import type { Vec2 } from '../../../domain/math/vec2';
import type { PlayerIntent } from '../../../domain/survival/model/entities';

const MOVES: Readonly<Record<string, readonly [number, number]>> = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};

/** WASD/frecce per muoversi, mouse premuto per mirare, spazio per l'abilità, E per comprare. */
export class KeyboardMouseInput implements InputPort<PlayerIntent> {
  private readonly keys = new Set<string>();
  private pointer: Vec2 | undefined;
  private active = false;

  constructor(canvas: HTMLElement, private readonly playerOnScreen: () => Vec2) {
    addEventListener('keydown', (e) => {
      if (this.active && !e.metaKey && !e.ctrlKey) this.keys.add(e.code);
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.forget());
    canvas.addEventListener('pointerdown', (e) => {
      if (this.active && e.pointerType === 'mouse' && e.button === 0) this.pointer = { x: e.clientX, y: e.clientY };
    });
    addEventListener('pointermove', (e) => {
      if (this.pointer && e.pointerType === 'mouse') this.pointer = { x: e.clientX, y: e.clientY };
    });
    addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') this.pointer = undefined;
    });
  }

  sample(intent: PlayerIntent): void {
    for (const code of this.keys) {
      const move = MOVES[code];
      if (!move) continue;
      intent.moveX += move[0];
      intent.moveY += move[1];
    }
    intent.ability ||= this.keys.has('Space');
    intent.buy ||= this.keys.has('KeyE');
    if (!this.pointer) return;
    const origin = this.playerOnScreen();
    intent.aimX = this.pointer.x - origin.x;
    intent.aimY = this.pointer.y - origin.y;
    intent.manualAim = true;
  }

  setActive(active: boolean): void {
    this.active = active;
    this.forget();
  }

  private forget(): void {
    this.keys.clear();
    this.pointer = undefined;
  }
}
