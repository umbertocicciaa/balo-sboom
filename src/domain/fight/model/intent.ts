import type { Command } from './definitions';

/** Cosa vuole fare chi controlla un lottatore, persona o computer. */
export interface FightIntent extends Record<Command, boolean> {
  /** -1 sinistra, 1 destra. Allontanarsi dall'avversario significa anche parare. */
  move: number;
  up: boolean;
  /** Si concentra per caricare energia. */
  down: boolean;
}

export const idleFightIntent = (): FightIntent => ({ move: 0, up: false, down: false, punch: false, kick: false, special: false, super: false });
