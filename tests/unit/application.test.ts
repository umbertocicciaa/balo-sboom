import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GameApp } from '../../src/application/game-app';
import { GameLoop, STEP } from '../../src/application/game-loop';
import { powerUpLabel, toHudView } from '../../src/application/hud-view';
import type { SaveData, Screen } from '../../src/application/ports';
import { applyPowerUp, damagePlayer } from '../../src/domain/model/actions';
import { boost, field, hero, quietRules, world } from '../helpers';

/** Sostituisce requestAnimationFrame: il tempo avanza solo quando lo dice il test. */
class FakeScheduler {
  private callback: ((t: number) => void) | undefined;
  private now = 0;
  request = (cb: (t: number) => void): number => {
    this.callback = cb;
    return 1;
  };
  cancel = (): void => {
    this.callback = undefined;
  };
  frame(ms = 1000 / 60): void {
    this.now += ms;
    const cb = this.callback;
    this.callback = undefined;
    cb?.(this.now);
  }
  get idle(): boolean {
    return !this.callback;
  }
}

describe('GameLoop', () => {
  it.each([30, 60, 120, 144])('a %d Hz simula lo stesso tempo di gioco', (hz) => {
    const scheduler = new FakeScheduler();
    let simulated = 0;
    const loop = new GameLoop(scheduler, (dt) => (simulated += dt), () => undefined);
    loop.start();
    for (let i = 0; i <= hz * 2; i++) scheduler.frame(1000 / hz);
    expect(simulated).toBeGreaterThan(2 - STEP * 2);
    expect(simulated).toBeLessThan(2 + STEP);
  });

  it('dopo un lungo blocco non prova a recuperare tutto', () => {
    const scheduler = new FakeScheduler();
    const step = vi.fn();
    const loop = new GameLoop(scheduler, step, () => undefined);
    loop.start();
    scheduler.frame();
    scheduler.frame(60_000);
    expect(step.mock.calls.length).toBeLessThanOrEqual(6);
  });

  it('se fermato durante un passo non continua né disegna', () => {
    const scheduler = new FakeScheduler();
    const render = vi.fn();
    const step = vi.fn(() => loop.stop());
    const loop: GameLoop = new GameLoop(scheduler, step, render);
    loop.start();
    scheduler.frame();
    render.mockClear();
    scheduler.frame(100);
    expect(step).toHaveBeenCalledTimes(1);
    expect(render).not.toHaveBeenCalled();
    expect(scheduler.idle).toBe(true);
  });
});

function setup(stored: Partial<SaveData> = {}) {
  const scheduler = new FakeScheduler();
  const screens: Screen[] = [];
  const deps = {
    content: { characters: [hero(), hero({ id: 'altro', maxHp: 50 })], maps: [field(), field({ id: 'bis' })], rules: quietRules() },
    renderer: { startMatch: vi.fn(), handle: vi.fn(), render: vi.fn() },
    input: { sample: vi.fn(), reset: vi.fn() },
    audio: { handle: vi.fn(), setMuted: vi.fn() },
    storage: { load: () => stored, save: vi.fn() },
    ui: { show: (s: Screen) => void screens.push(s), updateHud: vi.fn(), handle: vi.fn() },
    scheduler,
    createSeed: () => 1,
  };
  const app = new GameApp(deps);
  app.boot();
  const die = (): void => {
    damagePlayer(app.currentWorld!, 9999);
    for (let i = 0; i < 70; i++) scheduler.frame();
  };
  return { app, deps, scheduler, screens, die };
}

describe('GameApp', () => {
  let s: ReturnType<typeof setup>;
  beforeEach(() => {
    s = setup();
  });

  it('usa personaggio e mappa scelti prima della partita', () => {
    s.app.selectCharacter('altro');
    s.app.selectMap('bis');
    s.app.startMatch();
    expect(s.app.currentWorld).toMatchObject({ map: { id: 'bis' }, player: { character: { id: 'altro' } } });
  });

  it('cambia personaggio durante la partita e riprende subito', () => {
    s.app.startMatch();
    s.app.openCharacterChooser();
    expect(s.scheduler.idle).toBe(true);
    s.app.selectCharacter('altro');
    expect(s.app.currentWorld!.player.character.id).toBe('altro');
    expect(s.app.currentScreen).toBe('playing');
    s.scheduler.frame();
    s.scheduler.frame();
    expect(s.deps.audio.handle).toHaveBeenCalledWith(expect.objectContaining({ type: 'characterChanged' }));
  });

  it('in pausa il tempo si ferma e non consuma fotogrammi', () => {
    s.app.startMatch();
    s.app.pause();
    const before = s.app.currentWorld!.time;
    s.scheduler.frame(500);
    expect(s.app.currentWorld!.time).toBe(before);
    expect(s.scheduler.idle).toBe(true);
    s.app.redraw();
    expect(s.deps.renderer.render).toHaveBeenCalledTimes(1);
    s.app.resume();
    expect(s.scheduler.idle).toBe(false);
  });

  it('alla morte mostra il risultato e salva il record', () => {
    s.app.startMatch();
    (s.app.currentWorld as { score: number }).score = 120;
    s.die();
    expect(s.screens.at(-1)).toMatchObject({ name: 'gameover', result: { score: 120, isRecord: true } });
    expect(s.deps.storage.save).toHaveBeenLastCalledWith(expect.objectContaining({ bestScore: 120 }));
    s.app.startMatch();
    s.die();
    expect(s.screens.at(-1)).toMatchObject({ result: { isRecord: false } });
  });

  it('non si può mettere in pausa dal menu né da morti', () => {
    s.app.pause();
    expect(s.app.currentScreen).toBe('menu');
    s.app.resume();
    expect(s.app.currentScreen).toBe('menu');
    s.app.startMatch();
    damagePlayer(s.app.currentWorld!, 9999);
    s.app.pause();
    expect(s.app.currentScreen).toBe('playing');
  });

  it('torna al menu e ricorda l’audio spento', () => {
    s.app.startMatch();
    s.app.pause();
    s.app.quitToMenu();
    expect(s.app.currentWorld).toBeUndefined();
    s.app.redraw();
    s.app.toggleMute();
    expect(s.deps.audio.setMuted).toHaveBeenLastCalledWith(true);
    expect(s.deps.storage.save).toHaveBeenLastCalledWith(expect.objectContaining({ muted: true }));
  });

  it('un salvataggio con contenuti rimossi non blocca il gioco', () => {
    const { app } = setup({ characterId: 'cancellato', mapId: 'cancellata' });
    app.startMatch();
    expect(app.currentWorld).toMatchObject({ map: { id: 'field' }, player: { character: { id: 'hero' } } });
  });
});

describe('HUD', () => {
  it('chiama il potenziamento con le munizioni del personaggio', () => {
    expect(powerUpLabel(boost(), hero({ ammoName: 'Caccole' }))).toBe('Caccole x2');
  });
  it('un filo di vita non viene mostrato come zero', () => {
    const w = world();
    w.player.hp = 0.2;
    applyPowerUp(w, boost());
    expect(toHudView(w)).toMatchObject({ hp: 1, abilityCooldown: 0, powerUps: [{ name: 'Dardi x2', seconds: 5 }] });
  });
});
