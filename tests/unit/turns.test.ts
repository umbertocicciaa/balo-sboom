import { describe, expect, it } from 'vitest';
import { chooseAction, chooseReplacement } from '../../src/domain/turns/control/cpu';
import type { Battle } from '../../src/domain/turns/model/battle';
import { activeOf } from '../../src/domain/turns/model/battle';
import { effectiveness, expectedDamage } from '../../src/domain/turns/model/damage';
import type { TurnEvent } from '../../src/domain/turns/model/events';
import { isLegal, playTurn, replaceFainted } from '../../src/domain/turns/systems/turn';
import { autoplay, creature, duel, fire, grass, move, plain, turnRules, water } from '../turns-helpers';

const attack = { kind: 'move', index: 0 } as const;
const second = { kind: 'move', index: 1 } as const;
const enter = (index: number) => ({ kind: 'switch', index }) as const;
/** I fatti dall'ultima lettura, senza quelli dell'ingresso. */
const drain = (b: Battle): TurnEvent[] => b.events.splice(0);
const kinds = (b: Battle): string[] => drain(b).map((e) => ('side' in e ? `${e.type}:${e.side}` : e.type));
const fresh = (...args: Parameters<typeof duel>): Battle => {
  const b = duel(...args);
  drain(b);
  return b;
};
const slow = { attack: 100, defense: 100, speed: 50 };

describe('tipi', () => {
  it('chi batte fa di più, chi è battuto o uguale fa di meno, e i due tipi si moltiplicano', () => {
    const rules = turnRules();
    expect(effectiveness(fire, [grass, plain], rules)).toBe(2);
    expect(effectiveness(fire, [water, plain], rules)).toBe(0.5);
    expect(effectiveness(fire, [fire, plain], rules)).toBe(0.5);
    expect(effectiveness(fire, [grass, water], rules)).toBe(1);
    expect(effectiveness(fire, [grass, grass], rules)).toBe(4);
  });

  it('contano anche il proprio tipo, il luogo e i gradini', () => {
    const b = fresh([creature({ types: [fire, plain] })], undefined, { rules: turnRules({ sameTypeBonus: 1.2 }), favoured: 'fire' });
    const [me, foe] = [activeOf(b, 0), activeOf(b, 1)];
    expect(expectedDamage(b, me, foe, move({ type: fire }))).toBeCloseTo(20 * 1.2 * 1.5);
    expect(expectedDamage(b, me, foe, move({ type: water }))).toBe(20);
    me.stages.attack = 2;
    foe.stages.defense = -2;
    expect(expectedDamage(b, me, foe, move({ type: water }))).toBeCloseTo(80);
    expect(expectedDamage(b, me, foe, move({ power: 0 }))).toBe(0);
  });
});

describe('turno', () => {
  it('agisce prima il più veloce, a meno di una mossa con priorità', () => {
    const b = fresh([creature({ stats: slow, moves: [move(), move({ priority: 1 })] })]);
    playTurn(b, [attack, attack]);
    expect(kinds(b)).toEqual(['moveUsed:1', 'creatureHurt:0', 'moveUsed:0', 'creatureHurt:1']);
    playTurn(b, [second, attack]);
    expect(kinds(b)[0]).toBe('moveUsed:0');
    expect(activeOf(b, 0)).toMatchObject({ hp: 60, uses: [9, 9] });
  });

  it('chi cambia lo fa prima di tutto: il colpo lo prende chi entra', () => {
    const b = fresh([creature({ stats: slow }), creature({ id: 'due' })]);
    activeOf(b, 0).stages.attack = 2;
    playTurn(b, [enter(1), attack]);
    expect(kinds(b)).toEqual(['creatureEntered:0', 'moveUsed:1', 'creatureHurt:0']);
    expect(b.teams[0].members.map((m) => m.hp)).toEqual([100, 80]);
    expect(b.teams[0].members[0]!.stages.attack, 'chi esce dimentica i gradini').toBe(0);
  });

  it('chi va a terra non risponde e va sostituito prima del turno dopo', () => {
    const b = fresh([creature({ moves: [move({ power: 200 })] })], [creature({ stats: slow }), creature({ id: 'due' }), creature({ id: 'tre' })]);
    playTurn(b, [attack, attack]);
    expect(kinds(b)).toContain('creatureFainted:1');
    expect(b.phase).toBe('replace');
    expect(activeOf(b, 0).hp).toBe(100);
    playTurn(b, [attack, attack]);
    replaceFainted(b, 0, 0);
    replaceFainted(b, 1, 0);
    expect(drain(b), 'mosse e sostituzioni non valide non fanno nulla').toEqual([]);
    replaceFainted(b, 1, 2);
    expect(b).toMatchObject({ phase: 'choose', teams: [{}, { active: 2 }] });
  });

  it('finisce quando una squadra è tutta a terra; se cadono insieme perde chi cade per primo', () => {
    const b = fresh([creature({ moves: [move({ power: 200 })] })], [creature({ stats: slow })]);
    playTurn(b, [attack, attack]);
    expect(b).toMatchObject({ phase: 'over', winner: 0 });
    expect(drain(b).at(-1)).toEqual({ type: 'battleOver', winner: 0 });
    expect(isLegal(b, 0, attack)).toBe(false);
    const both = fresh([creature({ moves: [move({ power: 200, recoil: 1 })] })], [creature({ stats: slow })]);
    playTurn(both, [attack, attack]);
    expect(both.winner).toBe(0);
  });

  it('a mosse finite resta l’ultima risorsa, che fa male anche a chi la usa', () => {
    const b = fresh([creature({ moves: [move({ uses: 1 })] })]);
    playTurn(b, [attack, attack]);
    drain(b);
    playTurn(b, [attack, attack]);
    const used = drain(b).find((e) => e.type === 'moveUsed' && e.side === 0);
    expect(used).toMatchObject({ move: { name: 'Disperazione' } });
    expect(activeOf(b, 0).hp).toBe(100 - 20 - 20 - 25);
  });

  it('non si può usare una mossa finita, né far entrare chi è a terra o già in campo', () => {
    const b = fresh([creature({ moves: [move({ uses: 1 }), move()] }), creature({ id: 'due' })]);
    b.teams[0].members[0]!.uses[0] = 0;
    b.teams[0].members[1]!.hp = 0;
    expect([attack, second, enter(0), enter(1), enter(7)].map((a) => isLegal(b, 0, a))).toEqual([false, true, false, false, false]);
  });
});

describe('effetti delle mosse', () => {
  const use = (over: Parameters<typeof move>[0], rules = turnRules()): Battle => {
    const b = fresh([creature({ moves: [move(over)] })], [creature({ stats: slow })], { rules });
    playTurn(b, [attack, attack]);
    return b;
  };

  it('può mancare e può essere un colpo da maestro', () => {
    expect(kinds(use({ accuracy: 0 })).slice(0, 2)).toEqual(['moveUsed:0', 'moveMissed:0']);
    expect(activeOf(use({}, turnRules({ criticalChance: 1 })), 1).hp).toBe(60);
  });

  it('cura senza superare il massimo', () => {
    const b = fresh([creature({ moves: [move({ power: 0, heal: 0.5 })] })], [creature({ stats: slow })]);
    activeOf(b, 0).hp = 70;
    playTurn(b, [attack, attack]);
    expect(drain(b)).toContainEqual({ type: 'creatureHealed', side: 0, hp: 100, amount: 30 });
  });

  it('i gradini hanno un limite, e lo si dice', () => {
    const b = fresh([creature({ moves: [move({ power: 0, stages: { target: 'foe', changes: { defense: -2 } } })] })]);
    playTurn(b, [attack, attack]);
    playTurn(b, [attack, attack]);
    expect(activeOf(b, 1).stages.defense).toBe(-2);
    expect(drain(b).filter((e) => e.type === 'stageChanged').map((e) => e.by)).toEqual([-2, 0]);
  });

  it('imbambolato salta un turno, poi torna in sé', () => {
    const b = use({ power: 0, status: { id: 'dazed', chance: 1 } });
    expect(kinds(b)).toEqual(['moveUsed:0', 'statusGained:1', 'turnSkipped:1']);
    activeOf(b, 0).uses[0] = 0;
    playTurn(b, [attack, attack]);
    expect(kinds(b)).toEqual(expect.arrayContaining(['statusEnded:1', 'moveUsed:1']));
  });

  it('appiccicoso perde vita a ogni turno e rallenta; uno stato alla volta', () => {
    const b = fresh([creature({ moves: [move({ power: 0, status: { id: 'sticky', chance: 1 } }), move({ power: 0, status: { id: 'dazed', chance: 1 } })], stats: { ...slow, speed: 90 } })]);
    playTurn(b, [attack, attack]);
    expect(activeOf(b, 1)).toMatchObject({ hp: 90, status: { id: 'sticky' } });
    drain(b);
    playTurn(b, [second, attack]);
    expect(activeOf(b, 1)).toMatchObject({ hp: 80, status: { id: 'sticky' } });
    expect(kinds(b)[0], 'ora è più lento').toBe('moveUsed:0');
  });
});

describe('computer', () => {
  const sharp = { distraction: 0, foresight: 1 };
  const moves = [move({ type: fire }), move({ type: water }), move({ power: 0, heal: 0.5 })];

  it('sceglie la mossa più efficace, e si cura quando serve', () => {
    const b = fresh([creature({ moves })], [creature({ types: [fire, plain] })]);
    expect(chooseAction(b, 0, sharp)).toEqual(second);
    activeOf(b, 0).hp = 20;
    expect(chooseAction(b, 0, sharp)).toEqual({ kind: 'move', index: 2 });
  });

  it('se è messo male cambia, e manda il più adatto', () => {
    const wet = creature({ id: 'wet', types: [water, plain], moves: [move({ type: water, power: 40 })] });
    const team = [creature({ types: [grass, plain], moves: [move({ type: grass })] }), creature({ id: 'boh' }), wet];
    const foe = [creature({ types: [fire, plain], moves: [move({ type: fire, power: 40 })] })];
    const b = fresh(team, foe);
    expect(chooseAction(b, 0, sharp)).toEqual(enter(2));
    expect(chooseAction(b, 0, { distraction: 0, foresight: 0 })).toEqual(attack);
    expect(chooseReplacement(b, 0, sharp)).toBe(2);
    expect(chooseReplacement(b, 0, { distraction: 1, foresight: 0 })).toBe(1);
  });

  it('a mosse finite gioca comunque, e ogni sfida arriva in fondo', () => {
    const b = fresh([creature({ moves: [move({ uses: 1, power: 1 })] })], [creature({ moves: [move({ uses: 1, power: 1 })] })]);
    expect(autoplay(b, [sharp, { distraction: 1, foresight: 0 }])).toBeLessThan(10);
    expect(b.phase).toBe('over');
  });
});

it('stesso seme, stessa sfida', () => {
  const play = (seed: number): string => {
    const b = duel([creature({ moves: [move({ accuracy: 0.7 }), move({ power: 30, accuracy: 0.5 })] })], undefined, { seed, rules: turnRules({ damageSpread: [0.5, 1.5] }) });
    autoplay(b, [{ distraction: 0.5, foresight: 0 }, { distraction: 0.5, foresight: 0 }]);
    return JSON.stringify(b.events);
  };
  expect(play(3)).toBe(play(3));
  expect(play(3)).not.toBe(play(4));
});
