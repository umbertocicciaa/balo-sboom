import type { BossDefinition, BoxWeaponDefinition, CharacterDefinition, PerkDefinition, PowerUpDefinition, ZombieDefinition } from './definitions';

/** Fatti accaduti nella simulazione. Grafica, audio e interfaccia reagiscono a questi. */
export type GameEvent =
  | { readonly type: 'shotFired'; readonly x: number; readonly y: number; readonly sprite: string }
  | { readonly type: 'zombieHit'; readonly x: number; readonly y: number; readonly damage: number }
  | { readonly type: 'zombieKilled'; readonly x: number; readonly y: number; readonly zombie: ZombieDefinition }
  | { readonly type: 'zombieThrew'; readonly x: number; readonly y: number; readonly zombie: ZombieDefinition }
  | { readonly type: 'playerHit'; readonly x: number; readonly y: number; readonly damage: number }
  | { readonly type: 'playerDied' }
  | { readonly type: 'abilityUsed'; readonly x: number; readonly y: number; readonly angle: number; readonly character: CharacterDefinition }
  | { readonly type: 'characterChanged'; readonly x: number; readonly y: number; readonly character: CharacterDefinition }
  | { readonly type: 'chestOpened'; readonly x: number; readonly y: number; readonly powerUp: PowerUpDefinition }
  | { readonly type: 'perkBought'; readonly x: number; readonly y: number; readonly perk: PerkDefinition; readonly level: number }
  | { readonly type: 'purchaseDenied' }
  | { readonly type: 'weaponBoxOpened'; readonly x: number; readonly y: number }
  | { readonly type: 'weaponRevealed' | 'weaponTaken'; readonly x: number; readonly y: number; readonly weapon: BoxWeaponDefinition }
  | { readonly type: 'waveStarted'; readonly wave: number; readonly bosses: readonly BossDefinition[] }
  | { readonly type: 'waveCleared'; readonly wave: number };
