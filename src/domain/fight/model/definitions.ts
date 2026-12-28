import type { Obstacle } from '../../scenery';

/*
 * I "contratti" dei contenuti del picchiaduro. Misure in unità di gioco, tempi in secondi, `y` verso l'alto.
 * Il motore non conosce nessun lottatore, mossa o arena specifica.
 */

/** I pulsanti d'attacco. */
export const COMMANDS = ['punch', 'kick', 'special', 'super'] as const;
export type Command = (typeof COMMANDS)[number];

/** Cosa subisce chi viene colpito. */
export interface HitDefinition {
  readonly damage: number;
  readonly stun: number;
  /** Velocità con cui si viene spinti indietro. */
  readonly push: number;
  /** Velocità verso l'alto; 0 = si resta in piedi, altrimenti si vola e si finisce a terra. */
  readonly launch: number;
}

/** Un colpo ravvicinato: `reach` davanti a sé, fra le altezze `bottom` e `top`. */
export interface StrikeDefinition extends HitDefinition {
  readonly reach: number;
  readonly bottom: number;
  readonly top: number;
}

export interface FightProjectileDefinition {
  readonly sprite: string;
  /** Quanto ingrandire il disegno. */
  readonly scale: number;
  readonly speed: number;
  readonly gravity: number;
  readonly radius: number;
  readonly lifetime: number;
  /** true = distrugge gli altri proiettili che incontra. */
  readonly unstoppable: boolean;
  readonly hit: HitDefinition;
}

/** Il lancio di un proiettile a un certo istante della mossa. */
export interface Emission {
  readonly at: number;
  readonly projectile: FightProjectileDefinition;
  /** Dalla mano di chi lancia, oppure dal cielo sopra all'avversario. */
  readonly from: 'hand' | 'sky';
  /** Scostamento orizzontale dal punto di lancio. */
  readonly offset: number;
  /** Radianti rispetto alla direzione in cui si guarda; positivo = verso l'alto. */
  readonly angle: number;
}

/** Come si atteggia il corpo: la grafica ha una posa per ognuna. */
export type Pose = 'jab' | 'cross' | 'uppercut' | 'kick' | 'roundhouse' | 'air-punch' | 'air-kick' | 'cast' | 'super';

export interface MoveDefinition {
  readonly pose: Pose;
  /** Preparazione, colpo attivo, recupero. */
  readonly startup: number;
  readonly active: number;
  readonly recovery: number;
  /** Velocità in avanti finché il colpo non va a segno. */
  readonly advance: number;
  readonly strike?: StrikeDefinition;
  readonly emissions: readonly Emission[];
  /** Energia spesa. */
  readonly cost: number;
  /** Quanto si ferma il mondo all'inizio della mossa, per la scena da cinema. */
  readonly freeze: number;
  /** Se il colpo va a segno, quali comandi proseguono la combo e con quale mossa. */
  readonly cancels: Partial<Readonly<Record<Command, string>>>;
}

export interface FighterDefinition {
  readonly id: string;
  readonly name: string;
  readonly sprite: string;
  readonly maxHp: number;
  readonly walkSpeed: number;
  readonly jumpSpeed: number;
  readonly specialName: string;
  readonly superName: string;
  readonly moves: Readonly<Record<string, MoveDefinition>>;
  /** La mossa di ogni comando da terra e in salto. */
  readonly ground: Readonly<Record<Command, string>>;
  readonly air: Partial<Readonly<Record<Command, string>>>;
}

/** Un disegno di sfondo. `depth`: 1 = vicino alla linea di lotta, 0 = all'orizzonte. */
export interface ArenaProp {
  readonly depth: number;
  readonly obstacle: Obstacle;
}

export interface ArenaDefinition {
  readonly id: string;
  readonly theme: string;
  readonly width: number;
  /** Colori del cielo, dall'alto all'orizzonte. */
  readonly sky: readonly [string, string];
  /** Colore della striscia all'orizzonte: mare, colline... */
  readonly horizon: string;
  readonly props: readonly ArenaProp[];
}

export interface FightRules {
  readonly roundsToWin: number;
  /** Oltre questo numero di round vince chi è in vantaggio, oppure è pareggio. */
  readonly maxRounds: number;
  readonly roundTime: number;
  readonly introTime: number;
  readonly overTime: number;
  readonly maxEnergy: number;
  /** Energia al secondo mentre ci si concentra. */
  readonly chargeRate: number;
  /** Energia guadagnata per punto di danno, da chi colpisce e da chi subisce. */
  readonly energyPerDamage: { readonly dealt: number; readonly taken: number };
  /** Quota di danno che passa la guardia. Non può mai mandare KO. */
  readonly chipDamage: number;
  /** Quanto perde ogni colpo successivo della stessa combo, fino a `minComboDamage`. */
  readonly comboDecay: number;
  readonly minComboDamage: number;
  /** Colpi oltre i quali si cade comunque: nessuna combo infinita. */
  readonly maxComboHits: number;
  /** Pugni e calci che si possono dare a chi sta già volando. */
  readonly maxJuggles: number;
}
