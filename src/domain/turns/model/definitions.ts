/*
 * I "contratti" dei contenuti della sfida a turni.
 * Il motore non conosce nessun personaggio, tipo o mossa specifica.
 */

export interface TypeDefinition {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly color: string;
  /** Id dei tipi contro cui è superefficace. Da qui si ricava tutta la tabella: vedi `effectiveness`. */
  readonly beats: readonly string[];
}

export const STATS = ['attack', 'defense', 'speed'] as const;
export type Stat = (typeof STATS)[number];

/** `dazed`: salta il turno. `sticky`: è lento e perde un po' di vita a ogni turno. */
export type StatusId = 'dazed' | 'sticky';

/** Come si vede la mossa: lancio, rincorsa, pioggia di oggetti o gesto su sé stessi. */
export type MoveAnimation = 'throw' | 'charge' | 'storm' | 'gesture';

export interface MoveDefinition {
  readonly name: string;
  readonly description: string;
  readonly type: TypeDefinition;
  /** 0 = non fa danni. */
  readonly power: number;
  /** Probabilità di riuscire, da 0 a 1. */
  readonly accuracy: number;
  /** Quante volte si può usare in una sfida. */
  readonly uses: number;
  /** Chi ha priorità più alta agisce prima, qualunque sia la velocità. */
  readonly priority?: number;
  readonly status?: { readonly id: StatusId; readonly chance: number };
  /** Gradini guadagnati o persi, da `-maxStage` a `maxStage`. */
  readonly stages?: { readonly target: 'self' | 'foe'; readonly changes: Partial<Readonly<Record<Stat, number>>> };
  /** Quota di vita recuperata. */
  readonly heal?: number;
  /** Quota di vita persa da chi la usa. */
  readonly recoil?: number;
  readonly animation: MoveAnimation;
  /** Ciò che si lancia, per le mosse che lanciano qualcosa. */
  readonly sprite: string;
}

export interface CreatureDefinition {
  readonly id: string;
  readonly name: string;
  readonly sprite: string;
  readonly types: readonly [TypeDefinition, TypeDefinition];
  readonly maxHp: number;
  readonly stats: Readonly<Record<Stat, number>>;
  readonly moves: readonly MoveDefinition[];
}

export interface TurnRules {
  readonly teamSize: number;
  /** Danno di una mossa per punto di potenza, a parità di attacco e difesa. */
  readonly damageScale: number;
  /** Il danno varia a caso fra questi due fattori. */
  readonly damageSpread: readonly [number, number];
  /** Bonus a chi usa una mossa del proprio tipo. */
  readonly sameTypeBonus: number;
  readonly superEffective: number;
  readonly resisted: number;
  /** Bonus alle mosse del tipo favorito dal luogo. */
  readonly placeBonus: number;
  readonly criticalChance: number;
  readonly criticalBonus: number;
  readonly maxStage: number;
  /** Quanto vale un gradino. */
  readonly stageStep: number;
  /** Turni saltati da chi è imbambolato: minimo e massimo. */
  readonly dazedTurns: readonly [number, number];
  readonly stickyDamage: number;
  readonly stickySpeed: number;
  /** La mossa di chi ha finito tutte le altre. */
  readonly lastResort: MoveDefinition;
}
