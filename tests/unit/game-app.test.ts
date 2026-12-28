import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from '../../src/application/game-app';
import type { GameMode, Match, MatchResult, SetupOption } from '../../src/application/game-mode';
import type { AppView, SaveData } from '../../src/application/ports';
import { FakeScheduler } from '../fakes';

const option = (id: string): SetupOption => ({ id, name: id, caption: '', picture: { kind: 'icon', text: '' } });

/** Una modalità qualunque: l'app deve saperla guidare senza conoscerne le regole. */
function fakeMode(over: Partial<GameMode> = {}) {
  const match = { pausable: true, step: vi.fn<Match['step']>(), render: vi.fn(), setActive: vi.fn(), swap: vi.fn() };
  const mode = {
    id: 'uno', name: '', description: '', picture: { kind: 'icon', text: '' }, help: { touch: '', keys: '' },
    slots: [
      { id: 'chi', title: '', options: [option('a'), option('b')] },
      { id: 'dove', title: '', options: [option('x'), option('y')], defaultId: 'y' },
    ],
    swapSlot: 'chi',
    describeRecord: String,
    start: vi.fn(() => match),
    ...over,
  } satisfies GameMode;
  return { match, mode };
}

function setup(stored: Partial<SaveData> = {}, over: Partial<GameMode> = {}) {
  const scheduler = new FakeScheduler();
  const { match, mode } = fakeMode(over);
  const views: AppView[] = [];
  const storage = { load: () => stored, save: vi.fn() };
  const audio = { setMuted: vi.fn() };
  const other = fakeMode({ id: 'due' });
  const app = new GameApp({ modes: [mode, other.mode], audio, storage, ui: { show: (v) => void views.push(v) }, scheduler });
  app.boot();
  const end = (score: number): void => {
    match.step.mockReturnValueOnce({ title: '', headline: '', details: '', score } satisfies MatchResult);
    scheduler.frame();
    scheduler.frame();
    scheduler.frame();
  };
  return { app, match, mode, other: other.mode, storage, audio, scheduler, end, view: () => views.at(-1)! };
}

describe('GameApp', () => {
  let s: ReturnType<typeof setup>;
  beforeEach(() => {
    s = setup();
  });
  const play = (): void => {
    s.app.openMode('uno');
    s.app.startMatch();
  };

  it('chiede la modalità prima di tutto', () => {
    expect(s.view().screen.name).toBe('home');
    expect(s.view().modes.map((m) => m.id)).toEqual(['uno', 'due']);
    s.app.startMatch();
    expect(s.view().screen.name).toBe('home');
    s.app.openMode('due');
    expect(s.view()).toMatchObject({ screen: { name: 'setup' }, mode: { id: 'due' } });
    s.app.startMatch();
    expect(s.other.start).toHaveBeenCalled();
    expect(s.mode.start).not.toHaveBeenCalled();
  });

  it('parte con le scelte fatte, e le ricorda per ogni modalità', () => {
    s.app.openMode('uno');
    expect(s.view().selection).toEqual({ chi: 'a', dove: 'y' });
    s.app.choose('chi', 'b');
    s.app.choose('dove', 'x');
    s.app.startMatch();
    expect(s.mode.start).toHaveBeenCalledWith({ chi: 'b', dove: 'x' });
    expect(s.storage.save).toHaveBeenLastCalledWith(expect.objectContaining({ selections: { 'uno.chi': 'b', 'uno.dove': 'x' } }));
    s.app.goHome();
    s.app.openMode('due');
    expect(s.view().selection).toEqual({ chi: 'a', dove: 'y' });
  });

  it('ignora scelte inesistenti, anche dal salvataggio', () => {
    s = setup({ selections: { 'uno.chi': 'cancellato', 'uno.dove': 'x' } });
    s.app.openMode('uno');
    s.app.choose('chi', 'boh');
    s.app.choose('boh', 'a');
    expect(s.view().selection).toEqual({ chi: 'a', dove: 'x' });
  });

  it('cambia al volo durante la partita e riprende subito', () => {
    play();
    s.app.openChooser();
    expect(s.scheduler.idle).toBe(true);
    s.app.choose('chi', 'b');
    expect(s.match.swap).toHaveBeenCalledWith('b');
    expect(s.app.currentScreen).toBe('playing');
    s.app.quickSwap(0);
    expect(s.match.swap).toHaveBeenLastCalledWith('a');
    s.app.quickSwap(9);
    expect(s.match.swap).toHaveBeenCalledTimes(2);
  });

  it('se la modalità non lo prevede, in partita non si cambia', () => {
    s = setup({}, { swapSlot: undefined });
    play();
    s.app.openChooser();
    s.app.quickSwap(1);
    expect(s.app.currentScreen).toBe('playing');
    expect(s.match.swap).not.toHaveBeenCalled();
  });

  it('in pausa il tempo si ferma, i comandi tacciono e non si consumano fotogrammi', () => {
    play();
    s.scheduler.frame();
    s.app.pause();
    const steps = s.match.step.mock.calls.length;
    s.scheduler.frame(500);
    expect(s.match.step).toHaveBeenCalledTimes(steps);
    expect(s.scheduler.idle).toBe(true);
    expect(s.match.setActive).toHaveBeenLastCalledWith(false);
    s.match.render.mockClear();
    s.app.redraw();
    expect(s.match.render).toHaveBeenCalledTimes(1);
    s.app.resume();
    expect(s.scheduler.idle).toBe(false);
    expect(s.match.setActive).toHaveBeenLastCalledWith(true);
  });

  it('non si può mettere in pausa dai menu né quando la partita non lo permette', () => {
    s.app.pause();
    s.app.resume();
    expect(s.app.currentScreen).toBe('home');
    play();
    s.match.pausable = false;
    s.app.pause();
    expect(s.app.currentScreen).toBe('playing');
  });

  it('a fine partita mostra il risultato e salva solo i record', () => {
    play();
    s.end(12);
    expect(s.view()).toMatchObject({ screen: { name: 'gameover', isRecord: true, result: { score: 12 } }, records: { uno: 12 } });
    expect(s.storage.save).toHaveBeenLastCalledWith(expect.objectContaining({ records: { uno: 12 } }));
    expect(s.match.setActive).toHaveBeenLastCalledWith(false);
    s.app.startMatch();
    s.end(5);
    expect(s.view()).toMatchObject({ screen: { name: 'gameover', isRecord: false }, records: { uno: 12 } });
  });

  it('torna alle scelte o alla home e ricorda l’audio spento', () => {
    play();
    s.app.pause();
    s.app.quitToSetup();
    expect(s.app.currentScreen).toBe('setup');
    s.match.render.mockClear();
    s.app.redraw();
    expect(s.match.render).not.toHaveBeenCalled();
    s.app.goHome();
    expect(s.app.currentScreen).toBe('home');
    s.app.toggleMute();
    expect(s.audio.setMuted).toHaveBeenLastCalledWith(true);
    expect(s.storage.save).toHaveBeenLastCalledWith(expect.objectContaining({ muted: true }));
  });
});

it('negli slot senza ripetizioni, prendere la scelta di un altro fa a scambio', () => {
  const slot = (id: string, defaultId: string) => ({ id, title: id, options: ['a', 'b', 'c'].map(option), defaultId, distinct: 'squadra' });
  const s = setup({}, { slots: [slot('primo', 'a'), slot('secondo', 'b'), { id: 'altro', title: '', options: [option('a')] }] });
  s.app.openMode('uno');
  s.app.choose('primo', 'b');
  expect(s.view().selection).toEqual({ primo: 'b', secondo: 'a', altro: 'a' });
  s.app.choose('primo', 'c');
  expect(s.view().selection).toEqual({ primo: 'c', secondo: 'a', altro: 'a' });
});
