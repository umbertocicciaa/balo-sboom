import { resolveAgainstMap } from '../navigation/collision';
import type { CharacterDefinition, PowerUpDefinition } from './definitions';
import type { Zombie } from './entities';
import { maxHpOf, refreshModifiers } from './modifiers';
import type { World } from './world';

/* Azioni condivise da sistemi, abilità ed effetti: l'unico posto in cui cambiano vita e punteggio. */

const INVULNERABILITY_AFTER_HIT = 0.6;

export function damageZombie(world: World, zombie: Zombie, damage: number): void {
  if (!zombie.alive) return;
  zombie.hp -= damage;
  zombie.hitFlash = 0.1;
  world.events.push({ type: 'zombieHit', x: zombie.x, y: zombie.y, damage });
  if (zombie.hp > 0) return;
  zombie.alive = false;
  world.kills++;
  world.score += zombie.definition.score;
  world.coins += zombie.definition.coins;
  world.events.push({ type: 'zombieKilled', x: zombie.x, y: zombie.y, zombie: zombie.definition });
}

export function pushZombie(zombie: Zombie, angle: number, force: number): void {
  const strength = force * (1 - zombie.definition.knockbackResistance);
  zombie.pushX += Math.cos(angle) * strength;
  zombie.pushY += Math.sin(angle) * strength;
}

export function slowZombie(zombie: Zombie, factor: number, duration: number): void {
  zombie.slowFactor = factor;
  zombie.slowRemaining = Math.max(zombie.slowRemaining, duration);
}

/** Vero se il colpo è andato a segno. */
export function damagePlayer(world: World, amount: number): boolean {
  const { player } = world;
  if (player.hp <= 0 || player.invulnerable > 0) return false;
  const damage = amount * player.modifiers.damageTaken;
  player.hp = Math.max(0, player.hp - damage);
  player.invulnerable = INVULNERABILITY_AFTER_HIT;
  world.events.push({ type: 'playerHit', x: player.x, y: player.y, damage });
  if (player.hp === 0) world.events.push({ type: 'playerDied' });
  return true;
}

export function healPlayer(world: World, amount: number): void {
  const { player } = world;
  if (player.hp > 0) player.hp = Math.min(maxHpOf(player), player.hp + amount);
}

/** Raccogliere due volte lo stesso potenziamento ne ricarica la durata. */
export function applyPowerUp(world: World, definition: PowerUpDefinition): void {
  const { player } = world;
  definition.onPickup?.(world);
  if (definition.duration <= 0) return;
  const active = player.powerUps.find((p) => p.definition === definition);
  if (active) active.remaining = definition.duration;
  else player.powerUps.push({ definition, remaining: definition.duration });
  refreshModifiers(player);
}

/** Cambia personaggio mantenendo posizione, potenziamenti, acquisti e percentuale di vita (così non si usa per curarsi). */
export function changeCharacter(world: World, character: CharacterDefinition): void {
  const { player } = world;
  if (player.hp <= 0 || player.character === character) return;
  const ratio = player.hp / maxHpOf(player);
  player.character = character;
  player.hp = ratio * maxHpOf(player);
  // Chi entra può essere più grosso di chi esce: accanto a un muro va spostato fuori.
  resolveAgainstMap(world.map, player, character.radius);
  player.fireCooldown = 0;
  world.events.push({ type: 'characterChanged', x: player.x, y: player.y, character });
}
