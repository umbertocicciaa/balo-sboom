/** Cosa ha premuto il giocatore in questo passo. */
export interface TurnIntent {
  /** Mossa scelta, da 0. */
  move: number | undefined;
  /** Chi mandare in campo, da 0. */
  enter: number | undefined;
  /** Il racconto va più in fretta finché si tiene premuto. */
  hurry: boolean;
}

export const idleTurnIntent = (): TurnIntent => ({ move: undefined, enter: undefined, hurry: false });
