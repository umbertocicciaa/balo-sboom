import type { CpuSkill } from '../src/domain/turns/control/cpu';
import { chooseAction, chooseReplacement } from '../src/domain/turns/control/cpu';
import type { Battle } from '../src/domain/turns/model/battle';
import { createBattle, needsReplacement } from '../src/domain/turns/model/battle';
import type { CreatureDefinition, MoveDefinition, TurnRules, TypeDefinition } from '../src/domain/turns/model/definitions';
import { playTurn, replaceFainted } from '../src/domain/turns/systems/turn';

/* Contenuti finti della sfida a turni, senza fortuna: ogni conto torna a mano. */
export const fire: TypeDefinition = { id: 'fire', name: 'Fuoco', icon: '🔥', color: '#f00', beats: ['grass'] };
export const grass: TypeDefinition = { id: 'grass', name: 'Erba', icon: '🌱', color: '#0f0', beats: ['water'] };
export const water: TypeDefinition = { id: 'water', name: 'Acqua', icon: '💧', color: '#00f', beats: ['fire'] };
export const plain: TypeDefinition = { id: 'plain', name: 'Normale', icon: '⚪', color: '#fff', beats: [] };
/** Di nessun personaggio: contro chiunque fa il danno esatto. */
const raw: TypeDefinition = { id: 'raw', name: 'Grezzo', icon: '✊', color: '#999', beats: [] };

export const move = (over: Partial<MoveDefinition> = {}): MoveDefinition => ({
  name: 'Botta', description: '', type: raw, power: 20, accuracy: 1, uses: 10, animation: 'throw', sprite: 'rock', ...over,
});

export const creature = (over: Partial<CreatureDefinition> = {}): CreatureDefinition => ({
  id: 'tizio', name: 'Tizio', sprite: 'hero', types: [plain, plain], maxHp: 100, stats: { attack: 100, defense: 100, speed: 100 }, moves: [move()], ...over,
});

export const turnRules = (over: Partial<TurnRules> = {}): TurnRules => ({
  teamSize: 3, damageScale: 1, damageSpread: [1, 1], sameTypeBonus: 1, superEffective: 2, resisted: 0.5, placeBonus: 1.5, criticalChance: 0, criticalBonus: 2,
  maxStage: 2, stageStep: 0.5, dazedTurns: [1, 1], stickyDamage: 0.1, stickySpeed: 0.5, lastResort: move({ name: 'Disperazione', recoil: 0.25 }), ...over,
});

export const duel = (mine: readonly CreatureDefinition[] = [creature()], theirs: readonly CreatureDefinition[] = [creature({ id: 'caio', name: 'Caio' })], over: { rules?: TurnRules; favoured?: string; seed?: number } = {}): Battle =>
  createBattle({ teams: [mine, theirs], rules: over.rules ?? turnRules(), favoured: over.favoured ?? 'nessuno', seed: over.seed ?? 1 });

/** Fa giocare la sfida al computer da entrambe le parti; restituisce il numero di turni. */
export function autoplay(battle: Battle, skills: readonly [CpuSkill, CpuSkill], maxTurns = 200): number {
  let turns = 0;
  while (battle.phase !== 'over' && turns < maxTurns) {
    if (battle.phase === 'replace') {
      for (const side of [0, 1] as const) if (needsReplacement(battle, side)) replaceFainted(battle, side, chooseReplacement(battle, side, skills[side]));
      continue;
    }
    playTurn(battle, [chooseAction(battle, 0, skills[0]), chooseAction(battle, 1, skills[1])]);
    turns++;
  }
  return turns;
}
