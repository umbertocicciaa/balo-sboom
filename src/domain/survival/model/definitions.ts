import type { Vec2 } from '../../math/vec2';
import type { Scenery } from '../../scenery';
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

export type WeaponTier = 'weak' | 'good' | 'strong' | 'legendary';

/** Un'arma che può uscire dalla cassa: prende il posto di quella del personaggio. */
export interface BoxWeaponDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly icon: string;
  readonly tier: WeaponTier;
  /** Probabilità relativa di uscire. */
  readonly weight: number;
  /** Nome delle munizioni, usato nei testi: "Coriandoli x2". */
  readonly ammoName: string;
  readonly weapon: WeaponDefinition;
}

export interface WeaponBoxRules {
  readonly cost: number;
  /** Secondi in cui la cassa gira prima di mostrare l'arma. */
  readonly rollTime: number;
  /** Secondi per decidere se prenderla. */
  readonly offerTime: number;
  readonly weapons: readonly BoxWeaponDefinition[];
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

/** Un oggetto lanciato contro il giocatore: vola dritto e si rompe contro gli ostacoli, quindi si può schivare. */
export type HazardDefinition = Pick<ProjectileDefinition, 'sprite' | 'speed' | 'damage' | 'radius' | 'lifetime'>;

export interface ThrowDefinition {
  readonly hazard: HazardDefinition;
  /** Secondi fra un lancio e il successivo, caricamento compreso. */
  readonly interval: number;
  /** Secondi in cui sta fermo a caricare: il preavviso per chi deve schivare. */
  readonly windup: number;
  readonly range: number;
  readonly count: number;
  /** Angolo fra un oggetto e il successivo, in radianti. */
  readonly spread: number;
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
  /** Se presente, si ferma ogni tanto a lanciare qualcosa. */
  readonly throws?: ThrowDefinition;
}

export interface BossDefinition extends ZombieDefinition {
  /** Come viene annunciato, articolo compreso: "la Nonna Zombie". */
  readonly name: string;
  readonly throws: ThrowDefinition;
}

export interface SpawnEntry {
  readonly zombie: ZombieDefinition;
  readonly weight: number;
  readonly fromWave: number;
  /** Quanti ne arrivano insieme; il branco vale come un solo zombie dell'ondata. */
  readonly pack?: number;
}

export interface BossRules {
  /** Si alternano in quest'ordine. */
  readonly lineup: readonly BossDefinition[];
  readonly everyWaves: number;
  /** Quanti arrivano insieme; `appearance` conta le ondate con boss, da 1. */
  readonly count: (appearance: number) => number;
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

export interface MapDefinition extends Scenery {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly playerStart: Readonly<Vec2>;
  readonly chestSpots: readonly Readonly<Vec2>[];
  /** Dove stanno i distributori, nell'ordine dei potenziamenti in vendita. */
  readonly perkSpots: readonly Readonly<Vec2>[];
  readonly weaponBoxSpot: Readonly<Vec2>;
}

export interface WaveRules {
  readonly firstDelay: number;
  readonly breakDuration: number;
  readonly zombieCount: (wave: number) => number;
  readonly spawnInterval: (wave: number) => number;
  readonly hpMultiplier: (wave: number) => number;
  readonly speedMultiplier: (wave: number) => number;
  readonly spawnTable: readonly SpawnEntry[];
  readonly bosses: BossRules;
}

export interface ChestRules {
  readonly firstDelay: number;
  /** Ogni quanti secondi si prova a farne apparire una. */
  readonly interval: number;
  /** Probabilità che ogni tentativo riesca, da 0 a 1. */
  readonly chance: number;
  readonly maxOnMap: number;
}

export interface GameRules {
  readonly waves: WaveRules;
  readonly chests: ChestRules;
  readonly powerUps: readonly PowerUpDefinition[];
  readonly perks: readonly PerkDefinition[];
  readonly weaponBox: WeaponBoxRules;
}
