import { describe, expect, it, vi } from 'vitest';
import { GameLoop, STEP } from '../../src/application/game-loop';
import { FakeScheduler } from '../fakes';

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
