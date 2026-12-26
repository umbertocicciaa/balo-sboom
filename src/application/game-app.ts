import type { GameContent } from '../domain/model/content';
import { changeCharacter } from '../domain/model/actions';
import type { World } from '../domain/model/world';
import { createWorld } from '../domain/model/world';
import { stepWorld } from '../domain/systems/pipeline';
import { GameLoop } from './game-loop';
import { toHudView } from './hud-view';
import type { AudioPort, FrameScheduler, InputPort, RendererPort, SaveData, Screen, StoragePort, UiPort } from './ports';

export interface GameAppDependencies {
  readonly content: GameContent;
  readonly renderer: RendererPort;
  readonly input: InputPort;
  readonly audio: AudioPort;
  readonly storage: StoragePort;
  readonly ui: UiPort;
  readonly scheduler: FrameScheduler;
  readonly createSeed: () => number;
}

/** Il tempo per vedere la caduta prima della schermata finale. */
const DEATH_DELAY = 0.9;

/** Coordina una partita: menu, gioco, pausa, cambio personaggio, fine. */
export class GameApp {
  private readonly loop: GameLoop;
  private readonly save: SaveData;
  private screen: Screen = { name: 'menu' };
  private world: World | undefined;
  private deathTimer = 0;

  constructor(private readonly deps: GameAppDependencies) {
    const { content, storage, scheduler } = deps;
    const stored = storage.load();
    this.save = {
      bestScore: stored.bestScore ?? 0,
      muted: stored.muted ?? false,
      // Un salvataggio può citare contenuti che non esistono più.
      characterId: find(content.characters, stored.characterId).id,
      mapId: find(content.maps, stored.mapId).id,
    };
    this.loop = new GameLoop(scheduler, (dt) => this.step(dt), (alpha, time) => this.render(alpha, time));
  }

  get currentScreen(): Screen['name'] {
    return this.screen.name;
  }

  get currentWorld(): Readonly<World> | undefined {
    return this.world;
  }

  boot(): void {
    this.deps.audio.setMuted(this.save.muted);
    this.show({ name: 'menu' });
  }

  selectMap(id: string): void {
    this.save.mapId = find(this.deps.content.maps, id).id;
    this.persistAndRefresh();
  }

  /** Prima della partita sceglie, durante la partita sostituisce al volo. */
  selectCharacter(id: string): void {
    const character = find(this.deps.content.characters, id);
    this.save.characterId = character.id;
    this.persistAndRefresh();
    if (!this.world || this.screen.name === 'menu' || this.screen.name === 'gameover') return;
    changeCharacter(this.world, character);
    if (this.screen.name === 'choosing') this.resume();
  }

  startMatch(): void {
    const { content, renderer, createSeed } = this.deps;
    this.world = createWorld({
      map: find(content.maps, this.save.mapId),
      character: find(content.characters, this.save.characterId),
      rules: content.rules,
      seed: createSeed(),
    });
    this.deathTimer = 0;
    renderer.startMatch(this.world);
    this.play();
  }

  pause(): void {
    this.suspend('paused');
  }

  openCharacterChooser(): void {
    this.suspend('choosing');
  }

  resume(): void {
    if (this.screen.name === 'paused' || this.screen.name === 'choosing') this.play();
  }

  quitToMenu(): void {
    this.loop.stop();
    this.world = undefined;
    this.show({ name: 'menu' });
  }

  toggleMute(): void {
    this.save.muted = !this.save.muted;
    this.deps.audio.setMuted(this.save.muted);
    this.persistAndRefresh();
  }

  /** Ridisegna il fotogramma fermo, ad esempio quando si ruota il telefono in pausa. */
  redraw(): void {
    if (this.world && !this.loop.running) this.render(1, 0);
  }

  private play(): void {
    this.deps.input.reset();
    this.show({ name: 'playing' });
    this.loop.start();
  }

  private suspend(name: 'paused' | 'choosing'): void {
    if (this.screen.name !== 'playing' || !this.world || this.world.player.hp <= 0) return;
    this.loop.stop();
    this.show({ name });
  }

  private step(dt: number): void {
    const { world } = this;
    if (!world) return;
    this.deps.input.sample(world.intent);
    stepWorld(world, dt);
    this.publishEvents(world);
    if (world.player.hp > 0) return;
    this.deathTimer += dt;
    if (this.deathTimer >= DEATH_DELAY) this.finish(world);
  }

  private publishEvents(world: World): void {
    const { renderer, audio, ui } = this.deps;
    for (const event of world.events) {
      renderer.handle(event);
      audio.handle(event);
      ui.handle(event, world.player.character);
    }
    world.events.length = 0;
  }

  private render(alpha: number, frameTime: number): void {
    if (!this.world) return;
    this.deps.renderer.render(this.world, alpha, frameTime);
    this.deps.ui.updateHud(toHudView(this.world));
  }

  private finish({ score, kills, wave, time }: World): void {
    this.loop.stop();
    const isRecord = score > this.save.bestScore;
    if (isRecord) this.save.bestScore = score;
    this.persist();
    this.show({ name: 'gameover', result: { score, kills, wave: wave.number, time, isRecord } });
  }

  private show(screen: Screen): void {
    this.screen = screen;
    this.deps.ui.show(screen, this.save);
  }

  private persistAndRefresh(): void {
    this.persist();
    this.deps.ui.show(this.screen, this.save);
  }

  private persist(): void {
    this.deps.storage.save({ ...this.save });
  }
}

/** Cerca per id, con il primo elemento come ripiego. */
function find<T extends { readonly id: string }>(items: readonly T[], id: string | undefined): T {
  const found = items.find((i) => i.id === id) ?? items[0];
  if (!found) throw new Error('Nessun contenuto disponibile');
  return found;
}
