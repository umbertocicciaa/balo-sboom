import type { GameMode, MatchResult, Selection } from './game-mode';

/* Ciò che il gioco chiede al mondo esterno. Browser, canvas e audio sono dettagli sostituibili. */

export interface RendererPort<World, Event> {
  startMatch(world: World): void;
  handle(event: Event): void;
  /** `alpha` in [0,1]: a che punto siamo fra due passi di simulazione. */
  render(world: World, alpha: number, frameTime: number): void;
}

export interface InputPort<Intent> {
  /** Aggiorna `intent` con lo stato corrente dei comandi. */
  sample(intent: Intent): void;
  /** Accende o spegne i comandi, dimenticando in ogni caso tasti e tocchi in corso. */
  setActive(active: boolean): void;
}

/** Le informazioni sopra al campo di gioco. */
export interface HudPort<View> {
  update(view: View): void;
  announce(text: string): void;
}

export interface AudioPort {
  handle(event: { readonly type: string }): void;
  setMuted(muted: boolean): void;
}

export interface SaveData {
  muted: boolean;
  /** Ultime scelte, con chiave `modalità.slot`. */
  selections: Record<string, string>;
  /** Il miglior risultato di ogni modalità. */
  records: Record<string, number>;
}

export interface StoragePort {
  load(): Partial<SaveData>;
  save(data: SaveData): void;
}

export type Screen =
  | { readonly name: 'home' }
  | { readonly name: 'setup' }
  | { readonly name: 'playing' }
  | { readonly name: 'paused' }
  | { readonly name: 'choosing' }
  | { readonly name: 'gameover'; readonly result: MatchResult; readonly isRecord: boolean };

/** Tutto ciò che serve per disegnare i menu. */
export interface AppView {
  readonly screen: Screen;
  readonly modes: readonly GameMode[];
  readonly records: Readonly<Record<string, number>>;
  readonly mode: GameMode;
  readonly selection: Selection;
  readonly muted: boolean;
}

export interface UiPort {
  show(view: AppView): void;
}

export interface FrameScheduler {
  request(callback: (timeMs: number) => void): number;
  cancel(handle: number): void;
}
