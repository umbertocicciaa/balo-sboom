import type { InputPort } from '../../application/ports';

/** Somma più dispositivi: un gamepad futuro è solo un altro elemento della lista. */
export class CompositeInput<Intent extends object> implements InputPort<Intent> {
  constructor(private readonly idle: () => Intent, private readonly sources: readonly InputPort<Intent>[]) {}

  sample(intent: Intent): void {
    Object.assign(intent, this.idle());
    for (const source of this.sources) source.sample(intent);
  }

  setActive(active: boolean): void {
    for (const source of this.sources) source.setActive(active);
  }
}
