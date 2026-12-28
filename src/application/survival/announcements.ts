import type { BossDefinition } from '../../domain/survival/model/definitions';
import type { GameEvent } from '../../domain/survival/model/events';
import { powerUpLabel, tierLabels } from './hud-view';

/** Il messaggio da mostrare in grande quando succede qualcosa di importante. */
export function announcementOf(event: GameEvent, ammoName: string): string | undefined {
  switch (event.type) {
    case 'chestOpened':
      return `${event.powerUp.icon} ${powerUpLabel(event.powerUp, ammoName)}`;
    case 'perkBought':
      return `${event.perk.icon} ${event.perk.name}`;
    case 'weaponRevealed':
      return `${event.weapon.icon} ${event.weapon.name}: ${tierLabels[event.weapon.tier]}!`;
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
