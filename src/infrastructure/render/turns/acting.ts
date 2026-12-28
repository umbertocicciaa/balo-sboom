import type { TurnEvent } from '../../../domain/turns/model/events';

/** Il gesto in corso di chi è in campo. */
export type Gesture = 'idle' | 'enter' | 'throw' | 'charge' | 'gesture' | 'hurt' | 'faint';

export interface Acting {
  gesture: Gesture;
  time: number;
}

/** Spostamento, rotazione e opacità rispetto alla posizione di riposo. `towards`: 1 se il rivale è a destra. */
export interface Placement {
  dx: number;
  dy: number;
  rotation: number;
  squash: number;
  alpha: number;
}

const DURATIONS: Readonly<Record<Gesture, number>> = { idle: Infinity, enter: 0.5, throw: 0.5, charge: 0.75, gesture: 0.8, hurt: 0.45, faint: Infinity };

/** Quale gesto fa partire un fatto, e a chi. */
export function gestureFor(event: TurnEvent): Gesture | undefined {
  switch (event.type) {
    case 'creatureEntered':
      return 'enter';
    case 'moveUsed':
      return event.move.animation === 'storm' ? 'gesture' : event.move.animation;
    case 'creatureHurt':
      return 'hurt';
    case 'creatureFainted':
      return 'faint';
    default:
      return undefined;
  }
}

export function place({ gesture, time }: Acting, clock: number, towards: 1 | -1, reach: number): Placement {
  const t = Math.min(1, time / DURATIONS[gesture]);
  // Il respiro di chi aspetta.
  const rest: Placement = { dx: 0, dy: 0, rotation: 0, squash: 1 + Math.sin(clock * 3 + towards) * 0.018, alpha: 1 };
  if (t >= 1) return rest;
  switch (gesture) {
    case 'enter': {
      const drop = (1 - t) ** 2;
      return { ...rest, dy: -170 * drop, alpha: Math.min(1, t * 3), squash: t > 0.8 ? 0.9 : 1 };
    }
    case 'throw':
      return { ...rest, dx: towards * Math.sin(t * Math.PI) * 16, rotation: towards * (t < 0.35 ? -0.25 * (t / 0.35) : 0.3 * (1 - t)) };
    case 'charge': {
      // Prende la rincorsa, travolge e torna al posto.
      const dash = t < 0.25 ? -0.12 * (t / 0.25) : t < 0.55 ? -0.12 + 1.02 * ((t - 0.25) / 0.3) : 0.9 * (1 - (t - 0.55) / 0.45);
      return { ...rest, dx: towards * reach * dash, dy: t > 0.25 ? -Math.sin(((t - 0.25) / 0.75) * Math.PI) * 26 : 0, rotation: towards * dash * 0.25 };
    }
    case 'gesture':
      return { ...rest, dy: -Math.abs(Math.sin(t * Math.PI * 2)) * 24, squash: 1 + Math.sin(t * Math.PI * 4) * 0.06 };
    case 'hurt':
      return { ...rest, dx: Math.sin(t * Math.PI * 7) * 9 * (1 - t) - towards * 12 * Math.sin(t * Math.PI), alpha: Math.floor(t * 8) % 2 ? 0.55 : 1 };
    case 'faint': {
      const fall = Math.min(1, time / 0.6);
      return { ...rest, dy: fall * 10, rotation: -towards * fall * 1.45, alpha: Math.max(0, 1 - Math.max(0, time - 0.6) / 0.5) };
    }
    case 'idle':
      return rest;
  }
}
