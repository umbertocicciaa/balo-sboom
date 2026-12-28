import { describe, expect, it } from 'vitest';
import { announcementOf } from '../../src/application/fight/announcements';
import { FightMode } from '../../src/application/fight/fight-mode';
import { toFightHudView } from '../../src/application/fight/fight-hud-view';
import type { MatchResult } from '../../src/application/game-mode';
import type { FightWorld } from '../../src/domain/fight/model/world';
import { fakePorts } from '../fakes';
import { bout, boxer, fightRules, ring } from '../fight-helpers';
import { DT, field } from '../helpers';

const cpu = { reaction: [1, 1], guard: 0, aggression: 0, combo: 0 } as const;

function setup() {
  const ports = fakePorts();
  const mode = new FightMode({
    ...ports,
    content: {
      fighters: [boxer(), boxer({}, { id: 'altro', name: 'Altro' })],
      places: [{ id: 'qui', name: '', description: '', scenery: field(), arena: ring() }, { id: 'la', name: '', description: '', scenery: field(), arena: ring({ id: 'la' }) }],
      levels: [{ id: 'facile', name: '', description: '', icon: '', cpu }],
      rules: fightRules({ overTime: 0.1 }),
    },
  });
  const play = (beaten: 0 | 1): MatchResult => {
    const match = mode.start({ player: 'boxer', rival: 'altro', place: 'qui', level: 'facile' });
    for (let i = 0; i < 2000; i++) {
      if (match.world.phase === 'fight') match.world.fighters[beaten].hp = 0;
      match.world.timer = Math.min(match.world.timer, 0.05);
      const result = match.step(DT);
      if (result) return result;
    }
    throw new Error('incontro infinito');
  };
  return { ports, mode, play };
}

describe('FightMode', () => {
  it('fa scegliere sé stessi, un avversario diverso, il luogo e la difficoltà', () => {
    const { mode } = setup();
    expect(mode.slots.map((s) => s.id)).toEqual(['player', 'rival', 'place', 'level']);
    expect(mode.slots[1]!.defaultId).toBe('altro');
    const { world } = mode.start({ player: 'altro', rival: 'altro', place: 'la', level: 'facile' });
    expect(world.fighters.map((f) => f.definition.id)).toEqual(['altro', 'altro']);
    expect(world.arena.id).toBe('la');
  });
  it('conta le vittorie di fila e riparte da zero dopo una sconfitta', () => {
    const { play, mode } = setup();
    expect(play(1)).toMatchObject({ title: 'Hai vinto!', headline: '2 - 0', score: 1 });
    expect(play(1)).toMatchObject({ score: 2, details: '2 vittorie di fila' });
    expect(play(0)).toMatchObject({ title: 'Al tappeto!', score: 0 });
    expect(play(1).score).toBe(1);
    expect([0, 1, 2].map((r) => mode.describeRecord(r))).toEqual(['Quanti ne stendi di fila?', 'Record: 1 vittoria di fila', 'Record: 2 vittorie di fila']);
  });
  it('fa arrivare i fatti a grafica, audio e annunci', () => {
    const { mode, ports } = setup();
    const match = mode.start({});
    match.step(DT);
    expect(ports.hud.announce).toHaveBeenCalledWith('Round 1');
    for (const port of [ports.audio, ports.renderer]) expect(port.handle).toHaveBeenCalledWith(expect.objectContaining({ type: 'roundStarted' }));
    match.render(1, 0);
    expect(ports.renderer.render).toHaveBeenCalledWith(match.world, 1, 0);
    match.setActive(true);
    expect(ports.input.setActive).toHaveBeenCalledWith(true);
  });
});

it('gli annunci dell’arbitro', () => {
  const { fighters } = bout();
  const say = (e: Parameters<typeof announcementOf>[0]) => announcementOf(e, fighters);
  expect(say({ type: 'roundStarted', round: 3, final: true })).toBe('Round finale');
  expect(say({ type: 'fightCalled' })).toBe('Botte!');
  expect(say({ type: 'superStarted', side: 0, name: 'Compasso', x: 0, y: 0 })).toBe('Compasso!');
  expect(say({ type: 'knockedOut', side: 0, x: 0, y: 0 })).toBe('K.O.!');
  expect(say({ type: 'timeUp' })).toContain('Tempo');
  expect(say({ type: 'roundOver', winner: undefined, perfect: false })).toBe('Pari!');
  expect(say({ type: 'roundOver', winner: 0, perfect: false })).toBe('Vince Pugile');
  expect(say({ type: 'roundOver', winner: 1, perfect: true })).toContain('perfetto');
  expect(say({ type: 'energyMissing', side: 0 })).toBeUndefined();
});

it('l’HUD dice cosa si può fare e chi sta facendo combo', () => {
  const w: FightWorld = bout();
  w.fighters[0].energy = 40;
  w.fighters[1].comboHits = 3;
  w.fighters[1].hp = 25;
  expect(toFightHudView(w)).toMatchObject({ canSpecial: true, canSuper: false, fighters: [{ combo: 3, energy: 0.4 }, { combo: 0, hp: 0.25 }] });
});
