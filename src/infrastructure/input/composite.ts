import type { InputPort } from '../../application/ports';
import type { PlayerIntent } from '../../domain/model/entities';
import { idleIntent } from '../../domain/model/entities';

/** Somma più dispositivi: un gamepad futuro è solo un altro elemento della lista. */
export class CompositeInput implements InputPort {
  constructor(private readonly sources: readonly InputPort[]) {}

  sample(intent: PlayerIntent): void {
    Object.assign(intent, idleIntent());
    for (const source of this.sources) source.sample(intent);
  }

  reset(): void {
    for (const source of this.sources) source.reset();
  }
}
