import { GameLoop } from './game-loop';
import type { GameMode, Match, MatchResult, Selection, SetupSlot } from './game-mode';
import { findOrFirst } from './game-mode';
import type { AudioPort, FrameScheduler, SaveData, Screen, StoragePort, UiPort } from './ports';

export interface GameAppDependencies {
  readonly modes: readonly GameMode[];
  readonly audio: Pick<AudioPort, 'setMuted'>;
  readonly storage: StoragePort;
  readonly ui: UiPort;
  readonly scheduler: FrameScheduler;
}

/** Guida il giocatore fra le schermate: modalità, scelte, partita, risultato. Non conosce le regole di nessun gioco. */
export class GameApp {
  private readonly loop: GameLoop;
  private readonly save: SaveData;
  private screen: Screen = { name: 'home' };
  private mode: GameMode;
  private match: Match | undefined;

  constructor(private readonly deps: GameAppDependencies) {
    const { modes, storage, scheduler } = deps;
    const { muted = false, selections = {}, records = {} } = storage.load();
    this.save = { muted, selections: { ...selections }, records: { ...records } };
    this.mode = findOrFirst(modes, undefined);
    this.loop = new GameLoop(scheduler, (dt) => this.step(dt), (alpha, time) => this.match?.render(alpha, time));
  }

  get currentScreen(): Screen['name'] {
    return this.screen.name;
  }

  boot(): void {
    this.deps.audio.setMuted(this.save.muted);
    this.show({ name: 'home' });
  }

  openMode(id: string): void {
    if (this.screen.name !== 'home') return;
    this.mode = findOrFirst(this.deps.modes, id);
    this.show({ name: 'setup' });
  }

  /** Prima della partita sceglie; durante la partita sostituisce al volo, se la modalità lo permette. */
  choose(slotId: string, optionId: string): void {
    const slot = this.mode.slots.find((s) => s.id === slotId);
    if (!slot?.options.some((o) => o.id === optionId)) return;
    this.giveBack(slot, optionId);
    this.save.selections[this.keyOf(slot)] = optionId;
    this.persist();
    if (this.match && slotId === this.mode.swapSlot) this.match.swap?.(optionId);
    if (this.screen.name === 'choosing') this.resume();
    else this.refresh();
  }

  /** Chi aveva già questa opzione, negli slot senza ripetizioni, prende quella che si sta lasciando. */
  private giveBack(slot: SetupSlot, optionId: string): void {
    if (slot.distinct === undefined) return;
    const selection = this.selection();
    const other = this.mode.slots.find((s) => s !== slot && s.distinct === slot.distinct && selection[s.id] === optionId);
    if (other) this.save.selections[this.keyOf(other)] = selection[slot.id]!;
  }

  /** Scambio rapido da tastiera: l'ennesima opzione dello slot che si può cambiare in partita. */
  quickSwap(index: number): void {
    const slot = this.mode.slots.find((s) => s.id === this.mode.swapSlot);
    const option = slot?.options[index];
    if (slot && option && this.screen.name === 'playing') this.choose(slot.id, option.id);
  }

  startMatch(): void {
    if (this.screen.name !== 'setup' && this.screen.name !== 'gameover') return;
    this.match = this.mode.start(this.selection());
    this.play();
  }

  pause(): void {
    this.suspend('paused');
  }

  openChooser(): void {
    if (this.mode.swapSlot) this.suspend('choosing');
  }

  resume(): void {
    if (this.screen.name === 'paused' || this.screen.name === 'choosing') this.play();
  }

  /** Torna alle scelte della modalità corrente. */
  quitToSetup(): void {
    this.leaveMatch();
    this.show({ name: 'setup' });
  }

  goHome(): void {
    this.leaveMatch();
    this.show({ name: 'home' });
  }

  toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.deps.audio.setMuted(this.save.muted);
    this.persist();
    this.refresh();
  }

  /** Ridisegna il fotogramma fermo, ad esempio quando si ruota il telefono in pausa. */
  redraw(): void {
    if (!this.loop.running) this.match?.render(1, 0);
  }

  private play(): void {
    this.match?.setActive(true);
    this.show({ name: 'playing' });
    this.loop.start();
  }

  private suspend(name: 'paused' | 'choosing'): void {
    if (this.screen.name !== 'playing' || !this.match?.pausable) return;
    this.halt();
    this.show({ name });
  }

  private halt(): void {
    this.loop.stop();
    this.match?.setActive(false);
  }

  private leaveMatch(): void {
    this.halt();
    this.match = undefined;
  }

  private step(dt: number): void {
    const result = this.match?.step(dt);
    if (result) this.finish(result);
  }

  private finish(result: MatchResult): void {
    this.halt();
    const isRecord = result.score > (this.save.records[this.mode.id] ?? 0);
    if (isRecord) {
      this.save.records[this.mode.id] = result.score;
      this.persist();
    }
    this.show({ name: 'gameover', result, isRecord });
  }

  private selection(): Selection {
    return Object.fromEntries(
      this.mode.slots.map((slot) => {
        const saved = slot.options.find((o) => o.id === this.save.selections[this.keyOf(slot)]);
        return [slot.id, (saved ?? findOrFirst(slot.options, slot.defaultId)).id];
      }),
    );
  }

  private keyOf(slot: SetupSlot): string {
    return `${this.mode.id}.${slot.id}`;
  }

  private show(screen: Screen): void {
    this.screen = screen;
    this.refresh();
  }

  private refresh(): void {
    const { screen, mode, save, deps } = this;
    deps.ui.show({ screen, mode, modes: deps.modes, selection: this.selection(), records: save.records, muted: save.muted });
  }

  private persist(): void {
    this.deps.storage.save(structuredClone(this.save));
  }
}
