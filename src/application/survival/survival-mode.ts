import { changeCharacter } from '../../domain/survival/model/actions';
import type { GameContent } from '../../domain/survival/model/content';
import type { PlayerIntent } from '../../domain/survival/model/entities';
import type { GameEvent } from '../../domain/survival/model/events';
import { ammoNameOf } from '../../domain/survival/model/weapon-box';
import type { World } from '../../domain/survival/model/world';
import { createWorld } from '../../domain/survival/model/world';
import { stepWorld } from '../../domain/survival/systems/pipeline';
import type { GameMode, Match, MatchResult, Selection, SetupSlot } from '../game-mode';
import { findOrFirst } from '../game-mode';
import type { AudioPort, HudPort, InputPort, RendererPort } from '../ports';
import { announcementOf } from './announcements';
import type { HudView } from './hud-view';
import { toHudView } from './hud-view';

export interface SurvivalDependencies {
  readonly content: GameContent;
  readonly renderer: RendererPort<World, GameEvent>;
  readonly input: InputPort<PlayerIntent>;
  readonly hud: HudPort<HudView>;
  readonly audio: Pick<AudioPort, 'handle'>;
  readonly createSeed: () => number;
}

/** Il tempo per vedere la caduta prima della schermata finale. */
const DEATH_DELAY = 0.9;

export class SurvivalMode implements GameMode {
  readonly id = 'survival';
  readonly name = 'Sopravvivenza';
  readonly description = 'Da solo contro ondate di zombie, sempre più grosse.';
  readonly picture = { kind: 'sprite', id: 'zombie-walker' } as const;
  readonly help = {
    touch: 'Trascina il dito dove vuoi per muoverti. Spari da solo; con un secondo dito miri tu. Con le monete compri potenziamenti ai distributori e armi a sorpresa alla cassa.',
    keys: 'WASD o frecce per muoverti, mouse premuto per mirare, spazio per l’abilità, E per comprare ai distributori e alla cassa delle armi, C per cambiare personaggio, Esc per la pausa.',
  };
  readonly swapSlot = 'character';
  readonly slots: readonly SetupSlot[];

  constructor(private readonly deps: SurvivalDependencies) {
    const { characters, maps } = deps.content;
    this.slots = [
      {
        id: 'character',
        title: 'Chi mandi in campo?',
        options: characters.map(({ id, name, ammoName, sprite, description, ability }) => ({
          id,
          name,
          caption: ammoName,
          picture: { kind: 'sprite', id: sprite },
          details: [`${name}. ${description}`, `${ability.icon} ${ability.name}: ${ability.description}`],
        })),
      },
      {
        id: 'map',
        title: 'Dove?',
        options: maps.map((map) => ({ id: map.id, name: map.name, caption: map.description, picture: { kind: 'scenery', scenery: map } })),
      },
    ];
  }

  describeRecord(record: number): string {
    return record > 0 ? `Record: ${record}` : 'Quante ondate riesci a superare?';
  }

  start(selection: Selection): SurvivalMatch {
    return new SurvivalMatch(this.deps, selection);
  }
}

export class SurvivalMatch implements Match {
  readonly world: World;
  private deathTimer = 0;

  constructor(private readonly deps: SurvivalDependencies, { character, map }: Selection) {
    const { characters, maps, rules } = deps.content;
    this.world = createWorld({ map: findOrFirst(maps, map), character: findOrFirst(characters, character), rules, seed: deps.createSeed() });
    deps.renderer.startMatch(this.world);
  }

  get pausable(): boolean {
    return this.world.player.hp > 0;
  }

  setActive(active: boolean): void {
    this.deps.input.setActive(active);
  }

  swap(characterId: string): void {
    changeCharacter(this.world, findOrFirst(this.deps.content.characters, characterId));
  }

  step(dt: number): MatchResult | undefined {
    const { world } = this;
    this.deps.input.sample(world.intent);
    stepWorld(world, dt);
    this.publishEvents();
    if (world.player.hp > 0) return undefined;
    this.deathTimer += dt;
    return this.deathTimer >= DEATH_DELAY ? toResult(world) : undefined;
  }

  render(alpha: number, frameTime: number): void {
    this.deps.renderer.render(this.world, alpha, frameTime);
    this.deps.hud.update(toHudView(this.world));
  }

  private publishEvents(): void {
    const { renderer, audio, hud } = this.deps;
    const { events, player } = this.world;
    for (const event of events) {
      renderer.handle(event);
      audio.handle(event);
      const text = announcementOf(event, ammoNameOf(player));
      if (text) hud.announce(text);
    }
    events.length = 0;
  }
}

const toResult = ({ score, kills, wave, time }: World): MatchResult => ({
  title: 'Ti hanno mangiato!',
  headline: String(score),
  details: `Ondata ${wave.number} · ${kills} zombie · ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`,
  score,
});
