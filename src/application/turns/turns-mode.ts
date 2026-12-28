import { Rng } from '../../domain/math/rng';
import type { CpuSkill } from '../../domain/turns/control/cpu';
import { chooseAction, chooseReplacement } from '../../domain/turns/control/cpu';
import type { Battle } from '../../domain/turns/model/battle';
import { createBattle, needsReplacement } from '../../domain/turns/model/battle';
import type { TurnContent } from '../../domain/turns/model/content';
import type { CreatureDefinition } from '../../domain/turns/model/definitions';
import { draftRivals } from '../../domain/turns/model/draft';
import type { TurnEvent } from '../../domain/turns/model/events';
import type { TurnAction } from '../../domain/turns/systems/turn';
import { isLegal, playTurn, replaceFainted } from '../../domain/turns/systems/turn';
import type { GameMode, Match, MatchResult, Selection, SetupOption, SetupSlot } from '../game-mode';
import { findOrFirst } from '../game-mode';
import type { AudioPort, HudPort, InputPort, RendererPort } from '../ports';
import type { TurnIntent } from './intent';
import { idleTurnIntent } from './intent';
import { narrate } from './narration';
import { durationOf } from './pace';
import { BattleStage } from './stage';
import type { TurnsHudView } from './turns-hud-view';
import { toTurnsHudView } from './turns-hud-view';

export interface TurnsDependencies {
  readonly content: TurnContent;
  readonly renderer: RendererPort<BattleStage, TurnEvent>;
  readonly input: InputPort<TurnIntent>;
  readonly hud: HudPort<TurnsHudView>;
  readonly audio: Pick<AudioPort, 'handle'>;
  readonly createSeed: () => number;
}

const HURRY = 3;
const ORDINALS = ['Chi entra per primo?', 'Chi è il secondo?', 'E il terzo?'] as const;
const memberSlot = (index: number): string => `member${index + 1}`;

export class TurnsMode implements GameMode {
  readonly id = 'turns';
  readonly name = 'Sfida a turni';
  readonly description = 'Squadre da tre, tipi e mosse: vince chi sceglie meglio.';
  readonly picture = { kind: 'icon', text: '🧢' } as const;
  readonly help = {
    touch: 'Tocca una mossa per attaccare o un compagno per cambiarlo. ▲ vuol dire superefficace, ▼ poco efficace. Tieni premuto il campo per andare più in fretta.',
    keys: 'Da 1 a 4 le mosse, Q, W, E per cambiare compagno, spazio per andare più in fretta, Esc per la pausa. ▲ vuol dire superefficace, ▼ poco efficace.',
  };
  readonly slots: readonly SetupSlot[];
  /** Sfide vinte di fila. */
  private streak = 0;

  constructor(private readonly deps: TurnsDependencies) {
    const { creatures, places, levels, rules } = deps.content;
    const roster = creatures.map(toOption);
    this.slots = [
      ...Array.from({ length: rules.teamSize }, (_, i) => ({ id: memberSlot(i), title: ORDINALS[i] ?? 'E poi?', options: roster, defaultId: roster[i]?.id, distinct: 'team' })),
      {
        id: 'place',
        title: 'Dove?',
        options: places.map(({ id, name, description, scenery, favours }) => ({
          id,
          name,
          caption: description,
          picture: { kind: 'scenery' as const, scenery },
          details: [`${name} favorisce le mosse di tipo ${favours.icon} ${favours.name}.`],
        })),
      },
      {
        id: 'level',
        title: 'Quanto è furbo il rivale?',
        options: levels.map(({ id, name, description, icon }) => ({ id, name, caption: description, picture: { kind: 'icon' as const, text: icon } })),
      },
    ];
  }

  describeRecord(record: number): string {
    return record > 0 ? `Record: ${record} ${record === 1 ? 'sfida vinta' : 'sfide vinte'} di fila` : 'Quante sfide vinci di fila?';
  }

  start(selection: Selection): TurnsMatch {
    return new TurnsMatch(this.deps, selection, (won) => (this.streak = won ? this.streak + 1 : 0));
  }
}

function toOption({ id, name, sprite, types, moves }: CreatureDefinition): SetupOption {
  return {
    id,
    name,
    caption: types.map((t) => t.icon).join(' '),
    picture: { kind: 'sprite', id: sprite },
    details: [`${name}: ${types.map((t) => `${t.icon} ${t.name}`).join(' e ')}.`, `Mosse: ${moves.map((m) => m.name).join(', ')}.`],
  };
}

/** Alterna le scelte al racconto di ciò che ne è venuto fuori. */
export class TurnsMatch implements Match {
  readonly pausable = true;
  readonly battle: Battle;
  readonly stage: BattleStage;
  private readonly cpu: CpuSkill;
  private readonly intent = idleTurnIntent();
  private readonly story: TurnEvent[] = [];
  /** Quanto resta del fatto che si sta raccontando. */
  private remaining = 0;

  /** `onEnd` riceve l'esito e restituisce le vittorie di fila. */
  constructor(private readonly deps: TurnsDependencies, selection: Selection, private readonly onEnd: (won: boolean) => number) {
    const { creatures, places, levels, rules } = deps.content;
    const seed = deps.createSeed();
    const team = Array.from({ length: rules.teamSize }, (_, i) => findOrFirst(creatures, selection[memberSlot(i)]));
    const place = findOrFirst(places, selection.place);
    this.battle = createBattle({ teams: [team, draftRivals(creatures, team, rules.teamSize, new Rng(seed))], rules, favoured: place.favours.id, seed });
    this.cpu = findOrFirst(levels, selection.level).cpu;
    this.stage = new BattleStage(this.battle, place.arena);
    deps.renderer.startMatch(this.stage);
  }

  setActive(active: boolean): void {
    this.deps.input.setActive(active);
  }

  step(dt: number): MatchResult | undefined {
    this.deps.input.sample(this.intent);
    this.remaining -= dt * (this.intent.hurry ? HURRY : 1);
    this.story.push(...this.battle.events.splice(0));
    if (this.remaining > 0) return undefined;
    const next = this.story.shift();
    if (next) this.tell(next);
    else if (this.battle.phase === 'over') return this.toResult();
    else this.decide();
    return undefined;
  }

  render(alpha: number, frameTime: number): void {
    this.deps.renderer.render(this.stage, alpha, frameTime);
    this.deps.hud.update(toTurnsHudView(this.battle, this.stage, this.isWaiting()));
  }

  private isWaiting(): boolean {
    return this.remaining <= 0 && this.story.length === 0 && this.battle.events.length === 0;
  }

  private tell(event: TurnEvent): void {
    const { renderer, audio, hud } = this.deps;
    this.stage.apply(event);
    this.remaining = durationOf(event);
    renderer.handle(event);
    audio.handle(event);
    const text = narrate(event, (side) => this.stage.nameOf(side));
    if (text) hud.announce(text);
  }

  private decide(): void {
    const { battle, intent } = this;
    if (battle.phase === 'replace') {
      // Prima sceglie il giocatore: il rivale gli risponde.
      if (needsReplacement(battle, 0)) {
        if (intent.enter !== undefined) replaceFainted(battle, 0, intent.enter);
      } else replaceFainted(battle, 1, chooseReplacement(battle, 1, this.cpu));
      return;
    }
    const action = toAction(intent);
    if (action && isLegal(battle, 0, action)) playTurn(battle, [action, chooseAction(battle, 1, this.cpu)]);
  }

  private toResult(): MatchResult {
    const { winner, teams } = this.battle;
    const won = winner === 0;
    const streak = this.onEnd(won);
    const [mine, theirs] = teams.map((t) => t.members.filter((m) => m.hp > 0).length);
    return {
      title: won ? 'Hai vinto la sfida!' : 'Ti hanno steso!',
      headline: `${mine} - ${theirs}`,
      details: won && streak > 1 ? `${streak} sfide vinte di fila` : 'Chi è rimasto in piedi',
      score: streak,
    };
  }
}

function toAction({ move, enter }: TurnIntent): TurnAction | undefined {
  if (move !== undefined) return { kind: 'move', index: move };
  return enter === undefined ? undefined : { kind: 'switch', index: enter };
}
