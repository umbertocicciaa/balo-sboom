import { describe, expect, it } from 'vitest';
import { announcementOf } from '../../src/application/survival/announcements';
import { powerUpLabel, toHudView } from '../../src/application/survival/hud-view';
import { SurvivalMode } from '../../src/application/survival/survival-mode';
import { applyPowerUp, damagePlayer } from '../../src/domain/survival/model/actions';
import { fakePorts } from '../fakes';
import { bazooka, boost, DT, field, hero, perk, quietRules, thrower, world } from '../helpers';

function setup() {
  const ports = fakePorts();
  const content = { characters: [hero(), hero({ id: 'altro', maxHp: 50 })], maps: [field(), field({ id: 'bis' })], rules: quietRules() };
  const mode = new SurvivalMode({ content, ...ports });
  return { ports, mode, match: mode.start({ character: 'hero', map: 'field' }) };
}

describe('SurvivalMode', () => {
  it('propone personaggi e mappe e gioca con quelli scelti', () => {
    const { mode } = setup();
    expect(mode.slots.map((s) => s.options.map((o) => o.id))).toEqual([['hero', 'altro'], ['field', 'bis']]);
    expect(mode.start({ character: 'altro', map: 'bis' }).world).toMatchObject({ map: { id: 'bis' }, player: { character: { id: 'altro' } } });
    expect(mode.describeRecord(0)).toContain('?');
    expect(mode.describeRecord(7)).toContain('7');
  });

  it('cambia personaggio durante la partita e lo racconta a grafica e audio', () => {
    const { match, ports } = setup();
    match.swap('altro');
    match.step(DT);
    expect(match.world.player.character.id).toBe('altro');
    for (const port of [ports.audio, ports.renderer]) expect(port.handle).toHaveBeenCalledWith(expect.objectContaining({ type: 'characterChanged' }));
    expect(match.world.events).toEqual([]);
    match.render(1, 0);
    expect(ports.hud.update).toHaveBeenCalledWith(expect.objectContaining({ maxHp: 50 }));
    match.setActive(false);
    expect(ports.input.setActive).toHaveBeenCalledWith(false);
  });

  it('alla morte lascia vedere la caduta, poi dà il risultato', () => {
    const { match } = setup();
    match.world.score = 120;
    expect(match.pausable).toBe(true);
    damagePlayer(match.world, 9999);
    expect(match.pausable).toBe(false);
    expect(match.step(DT)).toBeUndefined();
    expect(match.step(1)).toMatchObject({ score: 120, headline: '120' });
  });
});

describe('annunci', () => {
  it('raccontano solo ciò che conta', () => {
    const say = (e: Parameters<typeof announcementOf>[0]) => announcementOf(e, 'Caccole');
    expect(say({ type: 'waveStarted', wave: 5, bosses: [thrower()] })).toBe('Ondata 5: arriva il Capo!');
    expect(say({ type: 'waveStarted', wave: 9, bosses: [thrower(), thrower({ name: 'la Zia' }), thrower({ name: 'il Nonno' })] })).toBe('Ondata 9: arrivano il Capo, la Zia e il Nonno!');
    expect(say({ type: 'waveStarted', wave: 2, bosses: [] })).toBe('Ondata 2');
    expect(say({ type: 'waveCleared', wave: 2 })).toContain('superata');
    expect(say({ type: 'chestOpened', x: 0, y: 0, powerUp: boost() })).toContain('Caccole x2');
    expect(say({ type: 'perkBought', x: 0, y: 0, perk: perk(), level: 1 })).toContain('Perk');
    expect(say({ type: 'weaponRevealed', x: 0, y: 0, weapon: bazooka() })).toBe('* Bazooka: forte!');
    expect(say({ type: 'purchaseDenied' })).toBeUndefined();
  });
});

describe('HUD', () => {
  it('chiama il potenziamento con le munizioni del personaggio', () => {
    expect(powerUpLabel(boost(), 'Caccole')).toBe('Caccole x2');
  });
  it('un filo di vita non viene mostrato come zero', () => {
    const w = world();
    w.player.hp = 0.2;
    applyPowerUp(w, boost());
    expect(toHudView(w)).toMatchObject({ hp: 1, abilityCooldown: 0, powerUps: [{ name: 'Dardi x2', seconds: 5 }] });
  });
});
