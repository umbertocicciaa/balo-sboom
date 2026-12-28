import type { Vec2 } from '../math/vec2';
import type { Player, Projectile, Zombie } from './entities';
import type { World } from './world';

/*
 * I "contratti" dei contenuti. Un personaggio, una mappa, uno zombie o un potenziamento
 * è un dato che rispetta una di queste interfacce: il motore non conosce nessun contenuto specifico.
 */

/** Cosa succede quando un proiettile colpisce uno zombie (oltre al danno). */
export type HitEffect = (world: World, target: Zombie, projectile: Projectile) => void;

/** L'abilità speciale di un personaggio. */
export type AbilityEffect = (world: World) => void;

/** Decide la direzione di marcia (unitaria) di uno zombie, scrivendola in `out`. */
export type ZombieBehavior = (world: World, zombie: Zombie, out: Vec2) => void;

export interface ProjectileDefinition {
  readonly sprite: string;
  readonly speed: number;
  readonly damage: number;
  readonly radius: number;
  readonly lifetime: number;
  /** Quanti zombie può attraversare oltre al primo. */
  readonly pierce: number;
  /** Quanti rimbalzi sugli ostacoli. */
  readonly bounces: number;
  readonly onHit: readonly HitEffect[];
}

export interface WeaponDefinition {
  readonly projectile: ProjectileDefinition;
  readonly fireInterval: number;
  readonly count: number;
  /** Angolo fra due proiettili dello stesso colpo (radianti). */
  readonly spread: number;
  readonly range: number;
}

export interface AbilityDefinition {
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly cooldown: number;
  readonly activate: AbilityEffect;
}

export interface CharacterDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly sprite: string;
  /** Nome delle munizioni, usato nei testi: "Caccole x2". */
  readonly ammoName: string;
  readonly maxHp: number;
  readonly speed: number;
  readonly radius: number;
  readonly weapon: WeaponDefinition;
  readonly ability: AbilityDefinition;
}

export interface ZombieDefinition {
  readonly id: string;
  readonly sprite: string;
  readonly hp: number;
  readonly speed: number;
  readonly damage: number;
  readonly radius: number;
  readonly score: number;
  /** Monete date a chi lo elimina. */
  readonly coins: number;
  /** 0 = si sposta facilmente, 1 = immune alle spinte. */
  readonly knockbackResistance: number;
  readonly behavior: ZombieBehavior;
}

export interface PlayerModifiers {
  readonly damage: number;
  readonly fireRate: number;
  readonly projectileCount: number;
  readonly speed: number;
  readonly damageTaken: number;
  readonly maxHp: number;
  /** Velocità di ricarica dell'abilità. */
  readonly abilityRate: number;
}

/** Un potenziamento comprato con le monete: vale fino alla fine della partita. */
export interface PerkDefinition {
  readonly id: string;
  readonly name: string;
  /** Cosa dà ogni livello, in due parole. */
  readonly effect: string;
  readonly icon: string;
  readonly sprite: string;
  /** Un prezzo per livello: la lunghezza è il livello massimo. */
  readonly costs: readonly number[];
  /** Applicati una volta per ogni livello posseduto. */
  readonly modifiers: Partial<PlayerModifiers>;
}

export interface PowerUpDefinition {
  readonly id: string;
  /** `{ammo}` viene sostituito con le munizioni del personaggio. */
  readonly name: string;
  readonly icon: string;
  /** Probabilità relativa di uscire da una chest. */
  readonly weight: number;
  /** Secondi; 0 = effetto istantaneo. */
  readonly duration: number;
  readonly modifiers?: Partial<PlayerModifiers>;
  readonly onPickup?: (world: World) => void;
  /** Se presente, esclude il potenziamento quando sarebbe inutile. */
  readonly isUseful?: (player: Player) => boolean;
}

interface ObstacleBase extends Vec2 {
  readonly sprite: string;
  /** Acqua e simili: ferma chi cammina, ma i proiettili ci passano sopra. */
  readonly low?: boolean;
}
export interface CircleObstacle extends ObstacleBase {
  readonly shape: 'circle';
  readonly radius: number;
}
export interface RectObstacle extends ObstacleBase {
  readonly shape: 'rect';
  readonly width: number;
  readonly height: number;
}
/** `x` e `y` sono sempre il centro. */
export type Obstacle = Readonly<CircleObstacle> | Readonly<RectObstacle>;

export interface MapDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  /** Aspetto del terreno. */
  readonly theme: string;
  readonly width: number;
  readonly height: number;
  readonly playerStart: Readonly<Vec2>;
  readonly obstacles: readonly Obstacle[];
  /** Disegni a terra su cui si cammina liberamente. */
  readonly decorations?: readonly Readonly<RectObstacle>[];
  readonly chestSpots: readonly Readonly<Vec2>[];
  /** Dove stanno i distributori, nell'ordine dei potenziamenti in vendita. */
  readonly perkSpots: readonly Readonly<Vec2>[];
}

export interface WaveRules {
  readonly firstDelay: number;
  readonly breakDuration: number;
  readonly zombieCount: (wave: number) => number;
  readonly spawnInterval: (wave: number) => number;
  readonly hpMultiplier: (wave: number) => number;
  readonly spawnTable: readonly { readonly zombie: ZombieDefinition; readonly weight: number; readonly fromWave: number }[];
  readonly boss: { readonly zombie: ZombieDefinition; readonly everyWaves: number };
}

export interface ChestRules {
  readonly firstDelay: number;
  readonly interval: number;
  readonly maxOnMap: number;
}

export interface GameRules {
  readonly waves: WaveRules;
  readonly chests: ChestRules;
  readonly powerUps: readonly PowerUpDefinition[];
  readonly perks: readonly PerkDefinition[];
}
