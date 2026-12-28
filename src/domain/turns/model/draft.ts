import type { Rng } from '../../math/rng';
import type { CreatureDefinition } from './definitions';

/** Squadra rivale a sorpresa, senza doppioni; se si può, nemmeno con chi sta già nella squadra del giocatore. */
export function draftRivals(roster: readonly CreatureDefinition[], taken: readonly CreatureDefinition[], size: number, rng: Rng): CreatureDefinition[] {
  const free = roster.filter((c) => !taken.includes(c));
  const pool = [...(free.length >= size ? free : roster)];
  const team: CreatureDefinition[] = [];
  while (team.length < size && pool.length > 0) team.push(...pool.splice(Math.floor(rng.next() * pool.length), 1));
  return team;
}
