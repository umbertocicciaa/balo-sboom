import type { CharacterDefinition } from '../domain/model/definitions';
import type { PlayerIntent } from '../domain/model/entities';
import type { GameEvent } from '../domain/model/events';
import type { World } from '../domain/model/world';
import type { HudView } from './hud-view';

/* Ciò che il gioco chiede al mondo esterno. Browser, canvas e audio sono dettagli sostituibili. */

export interface RendererPort {
  startMatch(world: World): void;
  handle(event: GameEvent): void;
  /** `alpha` in [0,1]: a che punto siamo fra due passi di simulazione. */
  render(world: World, alpha: number, frameTime: number): void;
}

export interface InputPort {
  /** Aggiorna `intent` con lo stato corrente dei comandi. */
  sample(intent: PlayerIntent): void;
  /** Dimentica tasti e tocchi in corso (pausa, cambio schermata). */
  reset(): void;
}

export interface AudioPort {
  handle(event: GameEvent): void;
  setMuted(muted: boolean): void;
}

export interface SaveData {
  bestScore: number;
  muted: boolean;
  characterId: string;
  mapId: string;
}

export interface StoragePort {
  load(): Partial<SaveData>;
  save(data: SaveData): void;
}

export interface MatchResult {
  readonly score: number;
  readonly kills: number;
  readonly wave: number;
  readonly time: number;
  readonly isRecord: boolean;
}

export type Screen =
  | { readonly name: 'menu' }
  | { readonly name: 'playing' }
  | { readonly name: 'paused' }
  | { readonly name: 'choosing' }
  | { readonly name: 'gameover'; readonly result: MatchResult };

export interface UiPort {
  show(screen: Screen, save: Readonly<SaveData>): void;
  updateHud(hud: HudView): void;
  handle(event: GameEvent, character: CharacterDefinition): void;
}

export interface FrameScheduler {
  request(callback: (timeMs: number) => void): number;
  cancel(handle: number): void;
}
