import { describe, expect, it } from 'vitest';
import { MAX_DISTANCE } from '../../src/domain/fight/systems/motion';
import { BODY } from '../../src/domain/fight/model/fighter';
import { ball, bout, boxer, hold, move, typesOf } from '../fight-helpers';
import { DT } from '../helpers';

const press = { punch: true } as const;

describe('movimento', () => {
  it('cammina, salta e torna a terra', () => {
    const w = bout({ gap: 300 });
    const [a] = w.fighters;
    hold(w, 0.5, { move: 1 });
    expect(a.x).toBeCloseTo(350 + 100, -1);
    expect(typesOf(hold(w, 0.1, { up: true }))).toContain('fighterJumped');
    expect(a.y).toBeGreaterThan(20);
    hold(w, 1);
    expect(a.y).toBe(0);
  });
  it('si gira verso l’avversario quando lo scavalca', () => {
    const w = bout({ gap: 60 });
    hold(w, 0.05, { up: true, move: 1 });
    hold(w, 1, { move: 1 });
    expect(w.fighters[0].x).toBeGreaterThan(w.fighters[1].x);
    expect([w.fighters[0].facing, w.fighters[1].facing]).toEqual([-1, 1]);
  });
  it('i corpi non si attraversano e nessuno esce dall’arena', () => {
    const w = bout({ gap: 100 });
    hold(w, 6, { move: 1 }, { move: 1 });
    const [a, b] = w.fighters;
    expect(b.x).toBe(1000 - BODY.halfWidth);
    expect(b.x - a.x).toBeGreaterThanOrEqual(BODY.halfWidth * 2 - 0.01);
  });
  it('non ci si allontana oltre ciò che la telecamera può mostrare', () => {
    const w = bout({ gap: 300 });
    hold(w, 5, { move: -1 }, { move: 1 });
    expect(Math.abs(w.fighters[0].x - w.fighters[1].x)).toBeLessThanOrEqual(MAX_DISTANCE + 0.01);
  });
});

describe('colpi', () => {
  it('un pugno colpisce solo se arriva a segno', () => {
    const far = bout({ gap: 200 });
    expect(typesOf(hold(far, 0.4, press))).not.toContain('fighterHit');
    const near = bout();
    hold(near, 0.15, press);
    expect(near.fighters[1]).toMatchObject({ hp: 90, state: 'stun', comboHits: 1 });
    expect(near.freeze).toBeGreaterThan(0);
    hold(near, 1);
    expect(near.fighters[1]).toMatchObject({ hp: 90, state: 'free', comboHits: 0 });
  });
  it('tenere premuto non ripete il colpo', () => {
    const w = bout();
    expect(typesOf(hold(w, 3, press)).filter((t) => t === 'moveStarted')).toHaveLength(1);
  });
  it('un salto evita i colpi bassi e il calcio in volo colpisce', () => {
    const w = bout({ gap: 80 });
    hold(w, 0.1, {}, { up: true });
    expect(typesOf(hold(w, 0.15, press))).not.toContain('fighterHit');
    const v = bout({ gap: 90 });
    hold(v, 0.1, { up: true });
    expect(typesOf(hold(v, 0.7, { kick: true }))).toContain('fighterHit');
  });
  it('due pugni nello stesso istante vanno a segno entrambi', () => {
    const w = bout();
    hold(w, 0.3, press, press);
    expect(w.fighters.map((f) => f.hp)).toEqual([90, 90]);
  });
  it('contro al bordo rincula chi attacca', () => {
    const shove = move({ strike: { damage: 1, stun: 0.3, push: 400, launch: 0, reach: 60, bottom: 40, top: 80 } });
    const w = bout({ fighters: [boxer({ punch: shove }), boxer()] });
    w.fighters[1].x = 1000 - BODY.halfWidth;
    w.fighters[0].x = w.fighters[1].x - 60;
    const before = w.fighters[0].x;
    hold(w, 0.5, press);
    expect(w.fighters[0].x).toBeLessThan(before - 15);
  });
});

describe('parata', () => {
  it('tenendo indietro si para: poco danno, e mai il KO', () => {
    const w = bout();
    w.fighters[1].hp = 1.5;
    const events = hold(w, 0.2, press, { move: 1 });
    expect(typesOf(events)).toContain('fighterBlocked');
    expect(w.fighters[1]).toMatchObject({ hp: 1, state: 'block', comboHits: 0 });
  });
  it('un colpo parato non apre la combo e chi para è libero per primo', () => {
    const w = bout();
    hold(w, 0.2, press, { move: 1 });
    expect(typesOf(hold(w, 0.05, { kick: true }))).not.toContain('moveStarted');
    let guardFree = 0;
    while (w.fighters[1].state !== 'free' && guardFree++ < 60) hold(w, DT);
    expect(w.fighters[0].state).toBe('attack');
  });
  it('non si para mentre ci si concentra né in volo', () => {
    const w = bout();
    hold(w, 0.05, {}, { down: true });
    hold(w, 0.2, press, { move: 1, down: true });
    expect(w.fighters[1].state).toBe('stun');
  });
});

describe('combo', () => {
  it('prosegue premendo in anticipo, con danno calante', () => {
    const w = bout();
    hold(w, 0.05, press);
    const events = hold(w, 0.6, { kick: true });
    expect(events.filter((e) => e.type === 'fighterHit').map((e) => e.combo)).toEqual([1, 2]);
    expect(w.fighters[1].hp).toBeCloseTo(100 - 10 - 20 * 0.9);
  });
  it('chi viene lanciato in aria cade, poi è protetto mentre si rialza', () => {
    const w = bout();
    const events = hold(w, 1.1, { kick: true });
    expect(typesOf(events)).toContain('fighterFell');
    const [, b] = w.fighters;
    expect(b.state).toBe('down');
    hold(w, 0.45);
    expect(b.state).toBe('free');
    expect(b.invulnerable).toBeGreaterThan(0);
  });
  it('chi vola si può riprendere solo un numero limitato di volte', () => {
    const w = bout();
    hold(w, 0.2, { kick: true });
    w.fighters[1].juggles = 1;
    w.fighters[1].y = 40;
    w.fighters[0].state = 'free';
    expect(typesOf(hold(w, 0.2, press))).not.toContain('fighterHit');
  });
  it('dopo troppi colpi si cade comunque', () => {
    const w = bout();
    w.fighters[1].comboHits = 5;
    hold(w, 0.15, press);
    expect(w.fighters[1]).toMatchObject({ launched: true, comboHits: 6 });
    expect(w.fighters[1].invulnerable).toBeGreaterThan(0);
  });
});

describe('energia e proiettili', () => {
  it('si carica concentrandosi e colpendo, fino al massimo', () => {
    const w = bout();
    hold(w, 1, { down: true });
    expect(w.fighters[0]).toMatchObject({ charging: true });
    expect(w.fighters[0].energy).toBeCloseTo(50, 0);
    hold(w, 5, { down: true });
    expect(w.fighters[0].energy).toBe(100);
    const v = bout();
    hold(v, 0.2, press);
    expect(v.fighters.map((f) => f.energy)).toEqual([10, 5]);
  });
  it('senza energia la speciale non parte', () => {
    const w = bout({ gap: 300 });
    expect(typesOf(hold(w, 0.3, { special: true }))).toEqual(['energyMissing']);
    expect(w.fighters[0].state).toBe('free');
  });
  it('la speciale costa energia e colpisce da lontano', () => {
    const w = bout({ gap: 300 });
    w.fighters[0].energy = 40;
    const events = hold(w, 0.8, { special: true });
    expect(typesOf(events)).toEqual(expect.arrayContaining(['projectileFired', 'fighterHit']));
    expect(w.fighters[1].hp).toBe(90);
    expect(w.projectiles.active).toHaveLength(0);
  });
  it('due speciali si annullano, la mossa finale passa', () => {
    const w = bout({ gap: 400 });
    w.fighters[0].energy = w.fighters[1].energy = 100;
    expect(typesOf(hold(w, 1, { special: true }, { special: true }))).toContain('projectilesClashed');
    expect(w.fighters.map((f) => f.hp)).toEqual([100, 100]);
    w.fighters[0].energy = w.fighters[1].energy = 100;
    const freeze = hold(w, 0.05, { super: true });
    expect(typesOf(freeze)).toContain('superStarted');
    expect(w.freeze).toBeGreaterThan(0.3);
    hold(w, 0.5);
    hold(w, 1, {}, { special: true });
    expect(w.fighters.map((f) => f.hp)).toEqual([100, 90]);
  });
  it('ciò che cade dal cielo parte sopra all’avversario', () => {
    const rain = move({ strike: undefined, emissions: [{ at: 0.1, projectile: ball(), from: 'sky', offset: 0, angle: -Math.PI / 2 }] });
    const w = bout({ gap: 400, fighters: [boxer({ punch: rain }), boxer()] });
    hold(w, 0.15, press);
    expect(w.projectiles.active[0]!.x).toBeCloseTo(w.fighters[1].x);
    hold(w, 1);
    expect(w.fighters[1].hp).toBe(90);
  });
  it('una mossa non definita si nota subito', () => {
    const w = bout({ fighters: [boxer({}, { ground: { punch: 'boh', kick: 'kick', special: 'special', super: 'super' } }), boxer()] });
    expect(() => hold(w, 0.1, press)).toThrow(/Mossa mancante/);
  });
});

describe('arbitro', () => {
  it('KO: assegna il round, rimette tutti in posizione e tiene l’energia', () => {
    const w = bout();
    w.fighters[1].hp = 5;
    const events = hold(w, 0.3, press);
    expect(typesOf(events)).toContain('knockedOut');
    expect(w.phase).toBe('over');
    // Il verdetto arriva dopo il KO, una volta sola, e il vincitore esulta.
    const verdict = hold(w, 1.1);
    expect(verdict.filter((e) => e.type === 'roundOver')).toEqual([{ type: 'roundOver', winner: 0, perfect: true }]);
    expect(w.fighters[0].state).toBe('win');
    hold(w, 1.3);
    expect(w).toMatchObject({ round: 2, phase: 'fight' });
    expect(w.fighters[0]).toMatchObject({ wins: 1, hp: 100 });
    expect(w.fighters[0].energy).toBeGreaterThan(0);
    expect(w.fighters[1]).toMatchObject({ wins: 0, hp: 100, state: 'free' });
  });
  it('chi vince due round vince l’incontro, e poi tutto si ferma', () => {
    const w = bout();
    for (let i = 0; i < 2; i++) {
      hold(w, 0.05);
      w.fighters[0].hp = 1;
      w.fighters[0].x = w.fighters[1].x - 60;
      hold(w, 3, {}, press);
    }
    expect(w).toMatchObject({ phase: 'finished', winner: 1, round: 2 });
    const { time } = w;
    hold(w, 1);
    expect(w.time).toBe(time);
  });
  it('a tempo scaduto conta la vita rimasta in proporzione', () => {
    const w = bout({ fighters: [boxer({}, { maxHp: 200 }), boxer()], rules: { roundTime: 1 } });
    w.fighters[0].hp = 120;
    w.fighters[1].hp = 70;
    const events = hold(w, 2.5);
    expect(typesOf(events)).toContain('timeUp');
    expect(events.find((e) => e.type === 'roundOver')).toMatchObject({ winner: 1, perfect: false });
  });
  it('a parità non segna nessuno e dopo l’ultimo round è pareggio', () => {
    const w = bout({ rules: { roundTime: 0.5, overTime: 0.1, maxRounds: 2 } });
    hold(w, 4);
    expect(w).toMatchObject({ phase: 'finished', winner: undefined, round: 2 });
  });
  it('durante la presentazione non ci si muove', () => {
    const w = bout({ gap: 300, rules: { introTime: 1 } });
    const { x } = w.fighters[0];
    hold(w, 0.5, { move: 1, punch: true });
    expect(w.fighters[0]).toMatchObject({ x, state: 'free' });
  });
  it('a round chiuso i colpi in volo non contano', () => {
    const w = bout({ gap: 300 });
    w.fighters[1].energy = 30;
    hold(w, 0.2, {}, { special: true });
    w.phase = 'over';
    w.phaseTime = 0.6;
    hold(w, 0.3);
    expect(w.fighters[0].hp).toBe(100);
  });
});
