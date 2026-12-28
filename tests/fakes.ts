import { vi } from 'vitest';

/** Sostituisce requestAnimationFrame: il tempo avanza solo quando lo dice il test. */
export class FakeScheduler {
  private callback: ((t: number) => void) | undefined;
  private now = 0;
  request = (cb: (t: number) => void): number => {
    this.callback = cb;
    return 1;
  };
  cancel = (): void => {
    this.callback = undefined;
  };
  frame(ms = 1000 / 60): void {
    this.now += ms;
    const cb = this.callback;
    this.callback = undefined;
    cb?.(this.now);
  }
  get idle(): boolean {
    return !this.callback;
  }
}

/** Grafica, comandi, audio e HUD finti: registrano le chiamate e basta. */
export const fakePorts = () => ({
  renderer: { startMatch: vi.fn(), handle: vi.fn(), render: vi.fn() },
  input: { sample: vi.fn(), setActive: vi.fn() },
  audio: { handle: vi.fn(), setMuted: vi.fn() },
  hud: { update: vi.fn(), announce: vi.fn() },
  createSeed: () => 1,
});
