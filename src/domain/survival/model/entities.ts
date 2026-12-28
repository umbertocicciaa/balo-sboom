import type { Vec2 } from '../../math/vec2';
import type { CharacterDefinition, PerkDefinition, PlayerModifiers, PowerUpDefinition, ProjectileDefinition, ZombieDefinition } from './definitions';

/** `prevX/prevY` servono al renderer per interpolare fra due passi di simulazione. */
interface Body extends Vec2 {
  prevX: number;
  prevY: number;
}

export interface ActivePowerUp {
  readonly definition: PowerUpDefinition;
  remaining: number;
}

export interface OwnedPerk {
  readonly definition: PerkDefinition;
  level: number;
}

/** Un distributore sulla mappa. */
export interface PerkMachine extends Readonly<Vec2> {
  readonly perk: PerkDefinition;
}

export interface Player extends Body {
  character: CharacterDefinition;
  hp: number;
  aimAngle: number;
  moving: boolean;
  fireCooldown: number;
  abilityCooldown: number;
  invulnerable: number;
  powerUps: ActivePowerUp[];
  perks: OwnedPerk[];
  buyHeld: boolean;
  /** Prodotto dei modificatori attivi, ricalcolato solo quando cambiano. */
  modifiers: PlayerModifiers;
}

export interface Zombie extends Body {
  alive: boolean;
  id: number;
  definition: ZombieDefinition;
  hp: number;
  maxHp: number;
  speed: number;
  age: number;
  pushX: number;
  pushY: number;
  slowFactor: number;
  slowRemaining: number;
  /** Tempo dall'ultimo colpo subìto, per il lampeggio. */
  hitFlash: number;
}

export interface Projectile extends Body {
  alive: boolean;
  definition: ProjectileDefinition;
  vx: number;
  vy: number;
  damage: number;
  remaining: number;
  pierceLeft: number;
  bouncesLeft: number;
  hitIds: number[];
}

export interface Chest extends Vec2 {
  readonly spot: number;
}

/** Cosa vuole fare il giocatore in questo passo, da qualsiasi dispositivo arrivi. */
export interface PlayerIntent {
  moveX: number;
  moveY: number;
  aimX: number;
  aimY: number;
  /** false = mira automatica verso lo zombie più vicino. */
  manualAim: boolean;
  ability: boolean;
  buy: boolean;
}

export const idleIntent = (): PlayerIntent => ({ moveX: 0, moveY: 0, aimX: 0, aimY: 0, manualAim: false, ability: false, buy: false });
