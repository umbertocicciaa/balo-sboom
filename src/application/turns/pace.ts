import type { TurnEvent } from '../../domain/turns/model/events';

/** Quanto dura ogni fatto sullo schermo, in secondi: il tempo di vederlo e di leggere la frase. */
const durations: Readonly<Record<TurnEvent['type'], number>> = {
  battleStarted: 1.3,
  creatureEntered: 1.1,
  moveUsed: 1.05,
  moveMissed: 0.9,
  creatureHurt: 0.75,
  creatureHealed: 1,
  stageChanged: 0.95,
  statusGained: 1.1,
  statusEnded: 0.9,
  turnSkipped: 1.2,
  creatureFainted: 1.3,
  battleOver: 1.8,
};

/** I colpi con qualcosa da dire restano un po' di più. */
export function durationOf(event: TurnEvent): number {
  const remark = event.type === 'creatureHurt' && (event.cause.kind !== 'move' || event.cause.effectiveness !== 1 || event.cause.critical);
  return durations[event.type] + (remark ? 0.45 : 0);
}
