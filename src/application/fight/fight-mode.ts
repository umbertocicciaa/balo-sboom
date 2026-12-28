import { CpuController } from '../../domain/fight/control/cpu';
import type { FightContent } from '../../domain/fight/model/content';
import type { FightEvent } from '../../domain/fight/model/events';
import type { FightIntent } from '../../domain/fight/model/intent';
import type { FightWorld } from '../../domain/fight/model/world';
import { createFight } from '../../domain/fight/model/world';
import { stepFight } from '../../domain/fight/systems/pipeline';
import type { GameMode, Match, MatchResult, Selection, SetupSlot } from '../game-mode';
import { findOrFirst } from '../game-mode';
import type { AudioPort, HudPort, InputPort, RendererPort } from '../ports';
import { announcementOf } from './announcements';
import type { FightHudView } from './fight-hud-view';
import { toFightHudView } from './fight-hud-view';

export interface FightDependencies {
  readonly content: FightContent;
  readonly renderer: RendererPort<FightWorld, FightEvent>;
  readonly input: InputPort<FightIntent>;
  readonly hud: HudPort<FightHudView>;
  readonly audio: Pick<AudioPort, 'handle'>;
  readonly createSeed: () => number;
}

/** Il giocatore sta a sinistra, il computer a destra. */
const PLAYER = 0;
const CPU = 1;

export class FightMode implements GameMode {
  readonly id = 'fight';
  readonly name = 'Uno contro uno';
  readonly description = 'Pugni, calci e mosse finali contro l’avversario che scegli tu.';
  readonly picture = { kind: 'icon', text: '🥊' } as const;
  readonly help = {
    touch: 'A sinistra trascini per muoverti: in su salti, in giù ti concentri e carichi energia, all’indietro pari. A destra i quattro colpi.',
    keys: 'A e D per muoverti, W per saltare, S per caricare energia, indietro per parare. J pugno, K calcio, L speciale, I mossa finale, Esc per la pausa.',
  };
  readonly slots: readonly SetupSlot[];
  /** Incontri vinti di fila. */
  private streak = 0;

  constructor(private readonly deps: FightDependencies) {
    const { fighters, places, levels } = deps.content;
    const roster = fighters.map(({ id, name, sprite, specialName, superName }) => ({
      id,
      name,
      caption: specialName,
      picture: { kind: 'sprite', id: sprite } as const,
      details: [`${name}. Speciale: ${specialName}. Mossa finale: ${superName}.`],
    }));
    this.slots = [
      { id: 'player', title: 'Chi sei?', options: roster },
      { id: 'rival', title: 'Contro chi?', options: roster, defaultId: roster[1]?.id },
      {
        id: 'place',
        title: 'Dove?',
        options: places.map(({ id, name, description, scenery }) => ({ id, name, caption: description, picture: { kind: 'scenery', scenery } })),
      },
      {
        id: 'level',
        title: 'Quanto è forte?',
        options: levels.map(({ id, name, description, icon }) => ({ id, name, caption: description, picture: { kind: 'icon', text: icon } })),
      },
    ];
  }

  describeRecord(record: number): string {
    return record > 0 ? `Record: ${record} ${record === 1 ? 'vittoria' : 'vittorie'} di fila` : 'Quanti ne stendi di fila?';
  }

  start(selection: Selection): FightMatch {
    return new FightMatch(this.deps, selection, (won) => (this.streak = won ? this.streak + 1 : 0));
  }
}

export class FightMatch implements Match {
  readonly pausable = true;
  readonly world: FightWorld;
  private readonly cpu: CpuController;

  /** `onEnd` riceve l'esito e restituisce le vittorie di fila. */
  constructor(private readonly deps: FightDependencies, { player, rival, place, level }: Selection, private readonly onEnd: (won: boolean) => number) {
    const { fighters, places, levels, rules } = deps.content;
    this.world = createFight({
      arena: findOrFirst(places, place).arena,
      rules,
      fighters: [findOrFirst(fighters, player), findOrFirst(fighters, rival)],
      seed: deps.createSeed(),
    });
    this.cpu = new CpuController(findOrFirst(levels, level).cpu);
    deps.renderer.startMatch(this.world);
  }

  setActive(active: boolean): void {
    this.deps.input.setActive(active);
  }

  step(dt: number): MatchResult | undefined {
    const { world } = this;
    this.deps.input.sample(world.intents[PLAYER]);
    this.cpu.control(world, CPU, dt);
    stepFight(world, dt);
    this.publishEvents();
    return world.phase === 'finished' ? this.toResult() : undefined;
  }

  render(alpha: number, frameTime: number): void {
    this.deps.renderer.render(this.world, alpha, frameTime);
    this.deps.hud.update(toFightHudView(this.world));
  }

  private publishEvents(): void {
    const { renderer, audio, hud } = this.deps;
    const { events, fighters } = this.world;
    for (const event of events) {
      renderer.handle(event);
      audio.handle(event);
      const text = announcementOf(event, fighters);
      if (text) hud.announce(text);
    }
    events.length = 0;
  }

  private toResult(): MatchResult {
    const { winner, fighters } = this.world;
    const won = winner === PLAYER;
    const streak = this.onEnd(won);
    return {
      title: won ? 'Hai vinto!' : winner === CPU ? 'Al tappeto!' : 'Pareggio!',
      headline: `${fighters[PLAYER].wins} - ${fighters[CPU].wins}`,
      details: won && streak > 1 ? `${streak} vittorie di fila` : `${fighters[PLAYER].definition.name} contro ${fighters[CPU].definition.name}`,
      score: streak,
    };
  }
}
