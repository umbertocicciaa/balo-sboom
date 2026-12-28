import { describe, expect, it } from 'vitest';
import { toHudView } from '../../src/application/survival/hud-view';
import { applyPowerUp, changeCharacter, damagePlayer, damageZombie, healPlayer } from '../../src/domain/survival/model/actions';
import type { PerkDefinition } from '../../src/domain/survival/model/definitions';
import { maxHpOf } from '../../src/domain/survival/model/modifiers';
import type { World } from '../../src/domain/survival/model/world';
import { spawnZombie } from '../../src/domain/survival/model/world';
import { purchases } from '../../src/domain/survival/systems/purchases';
import { playerAbility } from '../../src/domain/survival/systems/player-ability';
import { boost, dummy, eventsOf, field, hero, perk, quietRules, world } from '../helpers';

/** Il giocatore parte accanto all'unico distributore. */
const shopWorld = (definition: PerkDefinition, coins: number): World => {
  const w = world({ map: field({ perkSpots: [{ x: 1040, y: 1000 }] }), rules: quietRules({ perks: [definition] }) });
  w.coins = coins;
  return w;
};
const press = (w: World): void => {
  for (const buy of [true, false]) {
    w.intent.buy = buy;
    purchases.update(w, 0.01);
  }
};

describe('monete', () => {
  it('ogni zombie eliminato le dà una volta sola', () => {
    const w = world();
    const z = spawnZombie(w, dummy(), 1100, 1000)!;
    damageZombie(w, z, 1);
    expect(w.coins).toBe(0);
    damageZombie(w, z, 999);
    damageZombie(w, z, 999);
    expect(w.coins).toBe(3);
  });
});

describe('distributori', () => {
  it('ogni pressione compra un livello, sempre più caro, fino al massimo', () => {
    const w = shopWorld(perk(), 1000);
    press(w);
    expect([w.coins, w.player.modifiers.damage]).toEqual([900, 2]);
    press(w);
    expect([w.coins, w.player.modifiers.damage]).toEqual([700, 4]);
    press(w);
    expect(w.coins).toBe(700);
    expect(eventsOf(w, 'purchaseDenied')).toHaveLength(1);
    expect(toHudView(w).offer).toMatchObject({ level: 2, cost: undefined, affordable: false });
  });
  it('tenere premuto compra una volta sola', () => {
    const w = shopWorld(perk(), 1000);
    w.intent.buy = true;
    for (let i = 0; i < 60; i++) purchases.update(w, 0.01);
    expect(w.coins).toBe(900);
  });
  it('senza monete sufficienti non cambia nulla', () => {
    const w = shopWorld(perk(), 99);
    press(w);
    expect(w).toMatchObject({ coins: 99, player: { perks: [] } });
    expect(toHudView(w).offer).toMatchObject({ cost: 100, affordable: false });
  });
  it('da lontano o da morti non si compra', () => {
    const far = shopWorld(perk(), 1000);
    far.player.x = 500;
    press(far);
    expect(far.coins).toBe(1000);
    expect(toHudView(far).offer).toBeUndefined();
    const dead = shopWorld(perk(), 1000);
    damagePlayer(dead, 999);
    press(dead);
    expect(dead.coins).toBe(1000);
  });
});

describe('effetti degli acquisti', () => {
  it('la vita massima aumenta, arriva piena e resta cambiando personaggio', () => {
    const w = shopWorld(perk({ modifiers: { maxHp: 1.5 } }), 100);
    w.player.hp = 40;
    press(w);
    expect([w.player.hp, maxHpOf(w.player)]).toEqual([90, 150]);
    healPlayer(w, 999);
    expect(w.player.hp).toBe(150);
    changeCharacter(w, hero({ id: 'altro', maxHp: 200 }));
    expect([w.player.hp, maxHpOf(w.player)]).toEqual([300, 300]);
  });
  it('si moltiplicano con i potenziamenti delle chest', () => {
    const w = shopWorld(perk(), 100);
    applyPowerUp(w, boost({ modifiers: { damage: 3 } }));
    press(w);
    expect(w.player.modifiers.damage).toBe(6);
  });
  it('accorciano la ricarica dell’abilità', () => {
    const w = shopWorld(perk({ modifiers: { abilityRate: 2 } }), 100);
    press(w);
    w.intent.ability = true;
    playerAbility.update(w, 0.01);
    expect(w.player.abilityCooldown).toBe(2.5);
    expect(toHudView(w).abilityCooldown).toBe(1);
  });
});
