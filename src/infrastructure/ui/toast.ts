import { byId } from './dom';

const TOAST_MS = 1900;

/** Scritta grande al centro che sparisce da sola. */
export class Toast {
  private readonly element = byId('toast');
  private timer = 0;

  show(text: string): void {
    this.element.textContent = text;
    this.element.hidden = false;
    // Riavvia l'animazione anche se il messaggio precedente è ancora visibile.
    for (const animation of this.element.getAnimations()) {
      animation.cancel();
      animation.play();
    }
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.hide(), TOAST_MS);
  }

  hide(): void {
    this.element.hidden = true;
  }
}
