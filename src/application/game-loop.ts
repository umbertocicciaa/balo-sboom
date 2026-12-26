import type { FrameScheduler } from './ports';

export const STEP = 1 / 60;
/** Dopo un blocco del telefono non si recupera più di questo: evita la "spirale della morte". */
const MAX_FRAME_TIME = 0.1;

/** Simulazione a passo fisso e grafica alla frequenza dello schermo: stesso gioco a 30, 60 o 120 Hz. */
export class GameLoop {
  private handle: number | undefined;
  private last: number | undefined;
  private accumulator = 0;

  constructor(
    private readonly scheduler: FrameScheduler,
    private readonly step: (dt: number) => void,
    private readonly render: (alpha: number, frameTime: number) => void,
  ) {}

  get running(): boolean {
    return this.handle !== undefined;
  }

  start(): void {
    if (this.running) return;
    this.last = undefined;
    this.accumulator = 0;
    this.handle = this.scheduler.request(this.tick);
  }

  stop(): void {
    if (this.handle !== undefined) this.scheduler.cancel(this.handle);
    this.handle = undefined;
  }

  private readonly tick = (timeMs: number): void => {
    const frameTime = Math.min(MAX_FRAME_TIME, Math.max(0, (timeMs - (this.last ?? timeMs)) / 1000));
    this.last = timeMs;
    this.accumulator += frameTime;
    this.handle = this.scheduler.request(this.tick);
    // `step` può fermare il loop (pausa, game over): in quel caso ci si ferma subito.
    while (this.accumulator >= STEP && this.running) {
      this.step(STEP);
      this.accumulator -= STEP;
    }
    if (this.running) this.render(this.accumulator / STEP, frameTime);
  };
}
