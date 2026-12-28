import type { Vec2 } from '../../math/vec2';
import type { BoxWeaponDefinition, CharacterDefinition, HazardDefinition, PerkDefinition, PlayerModifiers, PowerUpDefinition, ProjectileDefinition, ZombieDefinition } from './definitions';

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

/** La cassa delle armi. L'arma estratta c'è già mentre gira, ma si scopre solo quando viene offerta. */
export type WeaponBoxState =
  | { readonly phase: 'closed' }
  | { readonly phase: 'rolling' | 'offering'; readonly weapon: BoxWeaponDefinition; remaining: number };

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
  /** Arma presa dalla cassa; senza, si usa quella del personaggio. */
  boxWeapon: BoxWeaponDefinition | undefined;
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
  /** Secondi al prossimo lancio, per chi lancia. */
  throwIn: number;
  /** Sta caricando il lancio: fermo e ben visibile. */
  winding: boolean;
}

/** Ciò che vola, di chiunque sia. */
export interface Flying extends Body {
  alive: boolean;
  vx: number;
  vy: number;
  remaining: number;
}

export interface Hazard extends Flying {
  definition: HazardDefinition;
}

export interface Projectile extends Flying {
  definition: ProjectileDefinition;
  damage: number;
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
