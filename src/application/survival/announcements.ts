import type { BossDefinition, CharacterDefinition } from '../../domain/survival/model/definitions';
import type { GameEvent } from '../../domain/survival/model/events';
import { powerUpLabel } from './hud-view';

/** Il messaggio da mostrare in grande quando succede qualcosa di importante. */
export function announcementOf(event: GameEvent, character: CharacterDefinition): string | undefined {
  switch (event.type) {
    case 'chestOpened':
      return `${event.powerUp.icon} ${powerUpLabel(event.powerUp, character)}`;
    case 'perkBought':
      return `${event.perk.icon} ${event.perk.name}`;
    case 'waveStarted':
      return event.bosses.length > 0 ? `Ondata ${event.wave}: ${arrival(event.bosses)}!` : `Ondata ${event.wave}`;
    case 'waveCleared':
      return 'Ondata superata!';
    default:
      return undefined;
  }
}

function arrival(bosses: readonly BossDefinition[]): string {
  const names = bosses.map((b) => b.name);
  const last = names.pop();
  return names.length > 0 ? `arrivano ${names.join(', ')} e ${last}` : `arriva ${last}`;
}
