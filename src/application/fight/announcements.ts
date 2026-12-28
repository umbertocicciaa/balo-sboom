import type { FighterDefinition } from '../../domain/fight/model/definitions';
import type { FightEvent } from '../../domain/fight/model/events';

/** La voce dell'arbitro. */
export function announcementOf(event: FightEvent, fighters: readonly { readonly definition: FighterDefinition }[]): string | undefined {
  switch (event.type) {
    case 'roundStarted':
      return event.final ? 'Round finale' : `Round ${event.round}`;
    case 'fightCalled':
      return 'Botte!';
    case 'superStarted':
      return `${event.name}!`;
    case 'knockedOut':
      return 'K.O.!';
    case 'timeUp':
      return 'Tempo scaduto!';
    case 'roundOver': {
      if (event.winner === undefined) return 'Pari!';
      const { name } = fighters[event.winner]!.definition;
      return event.perfect ? `${name}: perfetto!` : `Vince ${name}`;
    }
    default:
      return undefined;
  }
}
