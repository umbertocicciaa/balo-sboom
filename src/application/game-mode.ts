import type { Scenery } from '../domain/scenery';

/*
 * Il contratto di una modalità di gioco. App, menu e salvataggi conoscono solo questo:
 * una modalità nuova si aggiunge all'elenco in `main.ts` senza toccare le altre.
 */

export type Picture =
  | { readonly kind: 'sprite'; readonly id: string }
  | { readonly kind: 'scenery'; readonly scenery: Scenery }
  | { readonly kind: 'icon'; readonly text: string };

export interface SetupOption {
  readonly id: string;
  readonly name: string;
  readonly caption: string;
  readonly picture: Picture;
  /** Righe mostrate sotto alla griglia quando è l'opzione scelta. */
  readonly details?: readonly string[];
}

/** Una domanda da fare prima di giocare: chi, contro chi, dove... */
export interface SetupSlot {
  readonly id: string;
  readonly title: string;
  readonly options: readonly SetupOption[];
  /** Senza, vale la prima opzione. */
  readonly defaultId?: string;
  /** Fra gli slot con la stessa etichetta non si ripete la stessa scelta: prendere quella di un altro fa a scambio. */
  readonly distinct?: string;
}

/** Per ogni `SetupSlot`, l'id dell'opzione scelta. */
export type Selection = Readonly<Record<string, string>>;

export interface MatchResult {
  readonly title: string;
  readonly headline: string;
  readonly details: string;
  /** Confrontato col record della modalità. */
  readonly score: number;
}

export interface Match {
  /** false nei momenti che non si possono interrompere, come la caduta finale. */
  readonly pausable: boolean;
  /** Avanza di un passo; quando la partita è finita restituisce il risultato. */
  step(dt: number): MatchResult | undefined;
  /** `alpha` in [0,1]: a che punto siamo fra due passi di simulazione. */
  render(alpha: number, frameTime: number): void;
  /** Ascolta o ignora i comandi del giocatore. */
  setActive(active: boolean): void;
  /** Cambia al volo l'opzione di `GameMode.swapSlot`. */
  swap?(optionId: string): void;
}

export interface GameMode {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly picture: Picture;
  readonly help: { readonly touch: string; readonly keys: string };
  readonly slots: readonly SetupSlot[];
  /** Lo slot che si può cambiare anche a partita iniziata. */
  readonly swapSlot?: string;
  /** `record` vale 0 se non si è mai giocato. */
  describeRecord(record: number): string;
  start(selection: Selection): Match;
}

/** Trova un elemento per id, col primo come ripiego: un salvataggio può citare contenuti rimossi. */
export function findOrFirst<T extends { readonly id: string }>(items: readonly T[], id: string | undefined): T {
  const found = items.find((i) => i.id === id) ?? items[0];
  if (!found) throw new Error('Nessun contenuto disponibile');
  return found;
}
