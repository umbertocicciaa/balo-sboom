import { describe, expect, it } from 'vitest';
import type { MatchResult } from '../../src/application/game-mode';
import { narrate } from '../../src/application/turns/narration';
import { TurnsMode } from '../../src/application/turns/turns-mode';
import type { TurnsMatch } from '../../src/application/turns/turns-mode';
import type { TurnsHudView } from '../../src/application/turns/turns-hud-view';
import type { TurnIntent } from '../../src/application/turns/intent';
import type { TurnEvent } from '../../src/domain/turns/model/events';
import { fakePorts } from '../fakes';
import { ring } from '../fight-helpers';
import { DT, field } from '../helpers';
import { creature, fire, grass, move, turnRules, water } from '../turns-helpers';

const strong = [move({ name: 'Mazzata', power: 300 }), move({ name: 'Fiammata', type: fire }), move({ name: 'Riposo', power: 0, heal: 0.5 })];

function setup({ moves = strong, foeMoves = [move({ power: 0 })] } = {}) {
  const ports = fakePorts();
  const pressed: Partial<TurnIntent> = {};
  ports.input.sample.mockImplementation((intent: TurnIntent) => {
    Object.assign(intent, { move: undefined, enter: undefined, hurry: false }, pressed);
    delete pressed.move;
    delete pressed.enter;
  });
  const mine = ['a', 'b'].map((id) => creature({ id, name: id.toUpperCase(), moves }));
  const others = ['x', 'y'].map((id) => creature({ id, name: id.toUpperCase(), types: [grass, water], stats: { attack: 100, defense: 100, speed: 10 }, moves: foeMoves }));
  const mode = new TurnsMode({
    ...ports,
    content: {
      creatures: [...mine, ...others],
      places: [{ id: 'qui', name: 'Qui', description: '', scenery: field(), arena: ring(), favours: fire }],
      levels: [{ id: 'facile', name: '', description: '', icon: '', cpu: { distraction: 0, foresight: 0 } }],
      rules: turnRules({ teamSize: 2 }),
    },
  });
  const start = (): TurnsMatch => mode.start({ member1: 'a', member2: 'b', place: 'qui', level: 'facile' });
  /** Aspetta che il racconto finisca e tocchi al giocatore. */
  const settle = (match: TurnsMatch): MatchResult | undefined => {
    for (let i = 0; i < 6000; i++) {
      const result = match.step(DT);
      if (result) return result;
      if (view(match).prompt) return undefined;
    }
    throw new Error('la sfida non aspetta più nessuno');
  };
  const view = (match: TurnsMatch): TurnsHudView => {
    match.render(1, 0);
    return ports.hud.update.mock.lastCall![0] as TurnsHudView;
  };
  const press = (match: TurnsMatch, choice: Partial<TurnIntent>): MatchResult | undefined => {
    Object.assign(pressed, choice);
    match.step(DT);
    return settle(match);
  };
  return { ports, pressed, mode, start, settle, view, press };
}

describe('TurnsMode', () => {
  it('fa scegliere una squadra senza doppioni, il luogo e la difficoltà', () => {
    const { mode, start } = setup();
    expect(mode.slots.map((s) => [s.id, s.defaultId, s.distinct])).toEqual([['member1', 'a', 'team'], ['member2', 'b', 'team'], ['place', undefined, undefined], ['level', undefined, undefined]]);
    const { battle } = start();
    expect(battle.teams[0].members.map((m) => m.definition.id)).toEqual(['a', 'b']);
    expect(battle.teams[1].members.map((m) => m.definition.id).sort(), 'i rivali sono gli altri').toEqual(['x', 'y']);
    expect(battle.favoured).toBe('fire');
  });

  it('racconta un fatto alla volta e poi aspetta la scelta', () => {
    const { start, settle, view, ports } = setup();
    const match = start();
    match.step(DT);
    expect(view(match)).toMatchObject({ foe: undefined, mine: undefined, prompt: undefined });
    settle(match);
    expect(ports.renderer.handle.mock.calls.map(([e]) => (e as TurnEvent).type)).toEqual(['battleStarted', 'creatureEntered', 'creatureEntered']);
    const v = view(match);
    expect(v).toMatchObject({ prompt: 'A: cosa fai?', mine: { name: 'A', hp: 100 }, team: [{ active: true, enabled: false }, { active: false, enabled: true }] });
    expect(v.moves.map((m) => [m.outlook, m.enabled])).toEqual([['normal', true], ['normal', true], [undefined, true]]);
    for (let i = 0; i < 300; i++) match.step(DT);
    expect(match.battle.events).toEqual([]);
  });

  it('la vita mostrata scende quando il colpo viene raccontato, non prima', () => {
    const { start, settle, view, pressed } = setup({ moves: [move({ power: 40 })] });
    const match = start();
    settle(match);
    pressed.move = 0;
    match.step(DT);
    match.step(DT);
    expect(match.battle.teams[1].members[0]!.hp).toBe(60);
    expect(view(match)).toMatchObject({ foe: { hp: 100 }, prompt: undefined, moves: [{ enabled: false }] });
    settle(match);
    expect(view(match).foe!.hp).toBe(60);
  });

  it('tenendo premuto si va più in fretta', () => {
    const count = (hurry: boolean): number => {
      const { start, view, pressed } = setup();
      const match = start();
      pressed.hurry = hurry;
      let steps = 0;
      while (!view(match).prompt) {
        match.step(DT);
        steps++;
      }
      return steps;
    };
    expect(count(true)).toBeLessThan(count(false) * 0.4);
  });

  it('chi va a terra va sostituito a mano, il rivale ci pensa da sé', () => {
    const { start, settle, press, view } = setup({ moves: [move({ power: 0 })], foeMoves: [move({ power: 300 })] });
    const match = start();
    settle(match);
    press(match, { move: 0 });
    expect(view(match)).toMatchObject({ prompt: 'Chi mandi in campo?', moves: [{ enabled: false }], team: [{ hp: 0, enabled: false }, { enabled: true }] });
    press(match, { enter: 1 });
    expect(view(match)).toMatchObject({ prompt: 'B: cosa fai?', mine: { name: 'B', standing: [false, true] } });
    const result = press(match, { move: 0 });
    expect(result).toMatchObject({ title: 'Ti hanno steso!', headline: '0 - 2', score: 0 });
  });

  it('conta le vittorie di fila', () => {
    const { mode, start, settle, press } = setup();
    const win = (): MatchResult => {
      const match = start();
      settle(match);
      press(match, { move: 0 });
      return press(match, { move: 0 })!;
    };
    expect(win()).toMatchObject({ title: 'Hai vinto la sfida!', headline: '2 - 0', score: 1 });
    expect(win()).toMatchObject({ score: 2, details: '2 sfide vinte di fila' });
    expect([0, 1, 2].map((r) => mode.describeRecord(r))).toEqual(['Quante sfide vinci di fila?', 'Record: 1 sfida vinta di fila', 'Record: 2 sfide vinte di fila']);
  });

  it('mostra stati, cambi e mosse finite, e passa i comandi', () => {
    const { start, settle, press, view, ports } = setup({ moves: [move({ power: 0, uses: 1, status: { id: 'sticky', chance: 1 } })] });
    const match = start();
    settle(match);
    press(match, { move: 0 });
    expect(view(match)).toMatchObject({ foe: { status: 'sticky', hp: 90 }, prompt: 'A non ha più mosse: resta la testata!', moves: [{ uses: 0, enabled: true }] });
    press(match, { enter: 1 });
    expect(view(match).mine!.name).toBe('B');
    match.setActive(true);
    expect(ports.input.setActive).toHaveBeenCalledWith(true);
  });
});

it('ogni fatto ha la sua frase', () => {
  const say = (e: TurnEvent) => narrate(e, (side) => ['Io', 'Tu'][side]!);
  const hit = (effectiveness: number, critical = false): TurnEvent => ({ type: 'creatureHurt', side: 1, hp: 1, amount: 1, cause: { kind: 'move', effectiveness, critical } });
  expect(say({ type: 'moveUsed', side: 0, move: move() })).toBe('Io: Botta!');
  expect([hit(1), hit(2), hit(0.5), hit(1, true), hit(2, true)].map(say)).toEqual([
    undefined, 'È superefficace!', 'Non è molto efficace…', 'Colpo da maestro!', 'Colpo da maestro! È superefficace!',
  ]);
  for (const kind of ['recoil', 'sticky'] as const) expect(say({ type: 'creatureHurt', side: 1, hp: 1, amount: 1, cause: { kind } })).toContain('Tu');
  expect([2, 1, -1, -2, 0].map((by) => say({ type: 'stageChanged', side: 0, stat: 'attack', by }))).toEqual([
    'Io: Attacco su di molto', 'Io: Attacco su', 'Io: Attacco giù', 'Io: Attacco giù di molto', 'Io: Attacco già al limite',
  ]);
  expect(say({ type: 'creatureHealed', side: 0, hp: 9, amount: 3 })).toContain('riprende');
  expect(say({ type: 'creatureHealed', side: 0, hp: 9, amount: 0 })).toContain('benissimo');
  for (const type of ['statusGained', 'statusEnded', 'turnSkipped'] as const) expect(say({ type, side: 1, status: 'dazed' })).toContain('Tu');
  expect(say({ type: 'moveMissed', side: 0 })).toBe('Mancato!');
  expect(say({ type: 'battleOver', winner: 1 })).toContain('tappeto');
});
