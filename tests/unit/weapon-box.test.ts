import { describe, expect, it } from 'vitest';
import { toHudView } from '../../src/application/survival/hud-view';
import { applyPowerUp, changeCharacter } from '../../src/domain/survival/model/actions';
import type { BoxWeaponDefinition } from '../../src/domain/survival/model/definitions';
import type { World } from '../../src/domain/survival/model/world';
import { spawnZombie } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { bazooka, boost, DT, dummy, eventsOf, field, hero, quietRules, world } from '../helpers';

const boxWorld = (coins: number, weapons: readonly BoxWeaponDefinition[] = [bazooka()]): World => {
  const w = world({ map: field({ weaponBoxSpot: { x: 1050, y: 1000 } }), rules: quietRules({ weaponBox: { cost: 100, rollTime: 1, offerTime: 2, weapons } }) });
  w.coins = coins;
  return w;
};
const run = (w: World, seconds: number): void => {
  for (let i = 0; i < Math.round(seconds * 60); i++) stepWorld(w, DT);
};
const press = (w: World): void => {
  for (const buy of [true, false]) {
    w.intent.buy = buy;
    stepWorld(w, DT);
  }
};

describe('cassa delle armi', () => {
  it('si paga, gira, mostra l’arma e la dà solo a chi la prende', () => {
    const w = boxWorld(150);
    expect(toHudView(w).offer).toMatchObject({ name: 'Cassa delle armi', cost: 100, affordable: true });
    press(w);
    expect(w).toMatchObject({ coins: 50, weaponBox: { phase: 'rolling' } });
    expect(toHudView(w).offer).toMatchObject({ name: 'Cassa delle armi', affordable: false });
    press(w);
    expect(w.weaponBox.phase, 'premere mentre gira non fa nulla').toBe('rolling');
    run(w, 1);
    expect(w.weaponBox.phase).toBe('offering');
    expect(w.player.boxWeapon).toBeUndefined();
    expect(toHudView(w).offer).toMatchObject({ name: 'Bazooka', cost: undefined, affordable: true, action: 'Prendila (2 s)' });
    press(w);
    expect(w).toMatchObject({ coins: 50, weaponBox: { phase: 'closed' }, player: { boxWeapon: { id: 'bazooka' } } });
    expect(toHudView(w).weapon).toEqual({ icon: '*', name: 'Bazooka' });
    for (const type of ['weaponBoxOpened', 'weaponRevealed', 'weaponTaken']) expect(eventsOf(w, type)).toHaveLength(1);
  });

  it('chi non la vuole la lascia lì: sparisce e resta l’arma di prima', () => {
    const w = boxWorld(100);
    press(w);
    run(w, 3.1);
    expect(w).toMatchObject({ coins: 0, weaponBox: { phase: 'closed' }, player: { boxWeapon: undefined } });
  });

  it('tenere premuto non la prende per sbaglio', () => {
    const w = boxWorld(500);
    w.intent.buy = true;
    run(w, 2);
    expect(w).toMatchObject({ coins: 400, weaponBox: { phase: 'offering' } });
  });

  it('senza monete o da lontano non si apre', () => {
    const poor = boxWorld(99);
    press(poor);
    expect(poor).toMatchObject({ coins: 99, weaponBox: { phase: 'closed' } });
    expect(eventsOf(poor, 'purchaseDenied')).toHaveLength(1);
    const far = boxWorld(500);
    far.player.x = 500;
    press(far);
    expect(far.coins).toBe(500);
    expect(toHudView(far).offer).toBeUndefined();
  });

  it('non ripropone l’arma che si ha già', () => {
    const other = bazooka({ id: 'altra', weight: 0.001 });
    const w = boxWorld(100, [bazooka(), other]);
    w.player.boxWeapon = w.rules.weaponBox.weapons[0];
    press(w);
    expect(w.weaponBox).toMatchObject({ weapon: { id: 'altra' } });
  });
});

describe('arma della cassa', () => {
  it('spara al posto di quella del personaggio, con i potenziamenti, e resta cambiando personaggio', () => {
    const w = world();
    w.player.boxWeapon = bazooka();
    applyPowerUp(w, boost({ modifiers: { damage: 2 } }));
    spawnZombie(w, dummy(), 1300, 1000);
    stepWorld(w, DT);
    expect(w.projectiles.active.map((p) => [p.definition.sprite, p.damage])).toEqual([['rocket', 50], ['rocket', 50]]);
    expect(toHudView(w).powerUps[0]!.name).toBe('Razzi x2');
    changeCharacter(w, hero({ id: 'altro' }));
    expect(w.player.boxWeapon.id).toBe('bazooka');
  });
});
