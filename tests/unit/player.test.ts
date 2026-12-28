import { describe, expect, it, vi } from 'vitest';
import { isFree } from '../../src/domain/survival/navigation/collision';
import { applyPowerUp, changeCharacter, damagePlayer, healPlayer } from '../../src/domain/survival/model/actions';
import { spawnZombie } from '../../src/domain/survival/model/world';
import { playerAbility } from '../../src/domain/survival/systems/player-ability';
import { playerMovement } from '../../src/domain/survival/systems/player-movement';
import { playerWeapon } from '../../src/domain/survival/systems/player-weapon';
import { powerUpTimers } from '../../src/domain/survival/systems/power-up-timers';
import { boost, dart, dummy, eventsOf, field, hero, world } from '../helpers';

describe('movimento', () => {
  it('in diagonale non va più veloce che in linea retta', () => {
    const w = world();
    Object.assign(w.intent, { moveX: 1, moveY: 1 });
    playerMovement.update(w, 1);
    expect(Math.hypot(w.player.x - 1000, w.player.y - 1000)).toBeCloseTo(200);
  });
  it('con la levetta a metà va a metà velocità', () => {
    const w = world();
    w.intent.moveX = 0.5;
    playerMovement.update(w, 1);
    expect(w.player.x).toBeCloseTo(1100);
  });
  it('da morto non si muove', () => {
    const w = world();
    w.player.hp = 0;
    w.intent.moveX = 1;
    playerMovement.update(w, 1);
    expect(w.player.x).toBe(1000);
  });
});

describe('arma', () => {
  it('mira da sola allo zombie più vicino', () => {
    const w = world();
    spawnZombie(w, dummy(), 1300, 1000);
    spawnZombie(w, dummy(), 1000, 900);
    playerWeapon.update(w, 0.01);
    expect(w.player.aimAngle).toBeCloseTo(-Math.PI / 2);
    expect(w.projectiles.active).toHaveLength(1);
  });
  it('non spreca colpi se non c’è nessuno a tiro', () => {
    const w = world();
    spawnZombie(w, dummy(), 1900, 1000);
    playerWeapon.update(w, 0.01);
    expect(w.projectiles.active).toHaveLength(0);
  });
  it('la mira manuale vince su quella automatica', () => {
    const w = world();
    spawnZombie(w, dummy(), 1100, 1000);
    Object.assign(w.intent, { manualAim: true, aimX: -1, aimY: 0 });
    playerWeapon.update(w, 0.01);
    expect(w.projectiles.active[0]!.vx).toBeLessThan(0);
  });
  it('rispetta la cadenza di tiro', () => {
    const w = world();
    Object.assign(w.intent, { manualAim: true, aimX: 1 });
    for (let i = 0; i < 120; i++) playerWeapon.update(w, 1 / 60);
    expect(eventsOf(w, 'shotFired').length).toBeGreaterThanOrEqual(4);
    expect(eventsOf(w, 'shotFired').length).toBeLessThanOrEqual(5);
  });
  it('"munizioni x2" raddoppia i proiettili, a ventaglio simmetrico', () => {
    const w = world();
    applyPowerUp(w, boost({ modifiers: { projectileCount: 2 } }));
    Object.assign(w.intent, { manualAim: true, aimX: 1 });
    playerWeapon.update(w, 0.01);
    const angles = w.projectiles.active.map((p) => Math.atan2(p.vy, p.vx));
    expect(angles).toHaveLength(2);
    expect(angles[0]).toBeCloseTo(-0.1);
    expect(angles[1]).toBeCloseTo(0.1);
  });
});

describe('abilità', () => {
  it('parte una volta e poi aspetta la ricarica', () => {
    const activate = vi.fn();
    const w = world({ character: hero({ ability: { name: '', description: '', icon: '', cooldown: 2, activate } }) });
    w.intent.ability = true;
    playerAbility.update(w, 0.1);
    playerAbility.update(w, 0.1);
    expect(activate).toHaveBeenCalledTimes(1);
    playerAbility.update(w, 2);
    expect(activate).toHaveBeenCalledTimes(2);
  });
});

describe('potenziamenti', () => {
  it('potenziamenti diversi si moltiplicano, lo stesso si ricarica soltanto', () => {
    const w = world();
    const chili = boost({ id: 'a', modifiers: { damage: 2 } });
    applyPowerUp(w, chili);
    powerUpTimers.update(w, 4);
    applyPowerUp(w, chili);
    expect(w.player.modifiers.damage).toBe(2);
    expect(w.player.powerUps).toMatchObject([{ remaining: 5 }]);
    applyPowerUp(w, boost({ id: 'b', modifiers: { damage: 3 } }));
    expect(w.player.modifiers.damage).toBe(6);
  });
  it('alla scadenza tutto torna normale', () => {
    const w = world();
    applyPowerUp(w, boost({ modifiers: { speed: 2 } }));
    powerUpTimers.update(w, 5);
    expect(w.player.powerUps).toEqual([]);
    expect(w.player.modifiers.speed).toBe(1);
  });
  it('quelli istantanei non restano attivi', () => {
    const w = world();
    const onPickup = vi.fn();
    applyPowerUp(w, boost({ duration: 0, onPickup }));
    expect(onPickup).toHaveBeenCalledWith(w);
    expect(w.player.powerUps).toEqual([]);
  });
});

describe('vita', () => {
  it('dopo un colpo c’è un attimo di invulnerabilità', () => {
    const w = world();
    damagePlayer(w, 10);
    damagePlayer(w, 10);
    expect(w.player.hp).toBe(90);
  });
  it('il casco riduce i danni', () => {
    const w = world();
    applyPowerUp(w, boost({ modifiers: { damageTaken: 0.4 } }));
    damagePlayer(w, 10);
    expect(w.player.hp).toBe(96);
  });
  it('muore una sola volta e poi non si cura più', () => {
    const w = world();
    damagePlayer(w, 999);
    damagePlayer(w, 999);
    healPlayer(w, 50);
    expect(w.player.hp).toBe(0);
    expect(eventsOf(w, 'playerDied')).toHaveLength(1);
  });
  it('la cura non supera il massimo', () => {
    const w = world();
    w.player.hp = 90;
    healPlayer(w, 50);
    expect(w.player.hp).toBe(100);
  });
});

describe('cambio personaggio', () => {
  const tank = hero({ id: 'tank', maxHp: 200, weapon: { ...hero().weapon, projectile: { ...dart, damage: 99 } } });
  it('mantiene percentuale di vita, posizione, potenziamenti e ricarica', () => {
    const w = world();
    applyPowerUp(w, boost());
    w.player.hp = 50;
    w.player.abilityCooldown = 3;
    changeCharacter(w, tank);
    expect(w.player).toMatchObject({ character: tank, hp: 100, x: 1000, abilityCooldown: 3 });
    expect(w.player.powerUps).toHaveLength(1);
  });
  it('chi è più grosso non finisce dentro al muro', () => {
    const map = field({ obstacles: [{ shape: 'rect', x: 1000, y: 1040, width: 200, height: 50, sprite: '' }] });
    const w = world({ map });
    changeCharacter(w, hero({ id: 'grosso', radius: 24 }));
    expect(isFree(map, w.player.x, w.player.y, 23.99)).toBe(true);
  });
  it('avanti e indietro non cura', () => {
    const w = world();
    const first = w.player.character;
    w.player.hp = 33;
    for (let i = 0; i < 10; i++) {
      changeCharacter(w, tank);
      changeCharacter(w, first);
    }
    expect(w.player.hp).toBeCloseTo(33);
  });
  it('da morto o verso sé stesso non fa nulla', () => {
    const w = world();
    changeCharacter(w, w.player.character);
    w.player.hp = 0;
    changeCharacter(w, tank);
    expect(eventsOf(w, 'characterChanged')).toHaveLength(0);
  });
});
