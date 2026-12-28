import type { FighterDefinition, FightProjectileDefinition, MoveDefinition } from '../../domain/fight/model/definitions';
import { clamp } from '../../domain/math/vec2';
import type { CharacterDefinition } from '../../domain/survival/model/definitions';
import { characters } from '../characters';
import type { SuperStyle } from './moves';
import { airCommands, barrage, basicMoves, giant, groundCommands, meteor, rain, specialMove } from './moves';

interface FighterTraits {
  readonly superStyle: SuperStyle;
  /** Moltiplica il danno di pugni e calci. */
  readonly strength: number;
}

const DEFAULT_TRAITS: FighterTraits = { superStyle: barrage, strength: 1 };

/** Ciò che non si può ricavare dal personaggio. Chi non è in elenco combatte comunque, coi valori predefiniti. */
const traits: Readonly<Record<string, Partial<FighterTraits>>> = {
  architetto: { superStyle: giant },
  naso: { superStyle: giant, strength: 1.04 },
  modella: { strength: 1.03 },
  ippopotamo: { superStyle: meteor, strength: 0.89 },
  topo: { strength: 1.12 },
  pattinatrice: { superStyle: rain, strength: 1.06 },
  snitch: { superStyle: rain, strength: 1.04 },
  maestra: { superStyle: meteor, strength: 0.97 },
  g: { strength: 1.1 },
  pescatore: { strength: 1.04 },
};

/** Ogni personaggio del gioco è anche un lottatore: vita, passo e proiettile vengono dalla sua scheda. */
export function toFighter(character: CharacterDefinition): FighterDefinition {
  const { superStyle, strength } = { ...DEFAULT_TRAITS, ...traits[character.id] };
  const projectile = toProjectile(character);
  const { count, spread } = character.weapon;
  return {
    id: character.id,
    name: character.name,
    sprite: character.sprite,
    maxHp: Math.round(90 + character.maxHp * 0.15),
    walkSpeed: 110 + character.speed * 0.7,
    jumpSpeed: 560 + character.speed * 0.3,
    specialName: character.ammoName,
    superName: character.ability.name,
    moves: {
      ...Object.fromEntries(Object.entries(basicMoves).map(([id, move]) => [id, strengthen(move, strength)])),
      special: specialMove(projectile, count, Math.min(spread, 0.16)),
      super: superStyle(projectile),
    },
    ground: groundCommands,
    air: airCommands,
  };
}

/** Un colpo che nel survival fa più male, qui è più grosso e lento ma non molto più forte. */
function toProjectile({ weapon: { projectile } }: CharacterDefinition): FightProjectileDefinition {
  return {
    sprite: projectile.sprite,
    scale: 1.6,
    radius: projectile.radius * 1.5,
    speed: clamp(projectile.speed * 0.85, 330, 520),
    gravity: 0,
    lifetime: 1.6,
    unstoppable: false,
    hit: { damage: clamp(8 + projectile.damage * 0.12, 9, 13), stun: 0.42, push: 260, launch: 0 },
  };
}

const strengthen = (move: MoveDefinition, factor: number): MoveDefinition =>
  move.strike ? { ...move, strike: { ...move.strike, damage: move.strike.damage * factor } } : move;

export const fighters: readonly FighterDefinition[] = characters.map(toFighter);
