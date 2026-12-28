import type { Stat, StatusId } from '../../domain/turns/model/definitions';
import type { Side, TurnEvent } from '../../domain/turns/model/events';

const statNames: Readonly<Record<Stat, string>> = { attack: 'Attacco', defense: 'Difesa', speed: 'Velocità' };
const gained: Readonly<Record<StatusId, string>> = { dazed: 'resta a bocca aperta', sticky: 'è tutto un impiastro' };

/** La frase che racconta un fatto. Senza frase, il fatto si vede e basta. */
export function narrate(event: TurnEvent, nameOf: (side: Side) => string): string | undefined {
  switch (event.type) {
    case 'battleStarted':
      return 'Una squadra rivale ti sfida!';
    case 'creatureEntered':
      return event.side === 0 ? `Vai, ${nameOf(0)}!` : `Il rivale manda in campo ${nameOf(1)}`;
    case 'moveUsed':
      return `${nameOf(event.side)}: ${event.move.name}!`;
    case 'moveMissed':
      return 'Mancato!';
    case 'creatureHurt':
      return hurt(event, nameOf(event.side));
    case 'creatureHealed':
      return event.amount > 0 ? `${nameOf(event.side)} si riprende` : `${nameOf(event.side)} sta già benissimo`;
    case 'stageChanged': {
      if (event.by === 0) return `${nameOf(event.side)}: ${statNames[event.stat]} già al limite`;
      return `${nameOf(event.side)}: ${statNames[event.stat]} ${event.by > 0 ? 'su' : 'giù'}${Math.abs(event.by) > 1 ? ' di molto' : ''}`;
    }
    case 'statusGained':
      return `${nameOf(event.side)} ${gained[event.status]}!`;
    case 'statusEnded':
      return `${nameOf(event.side)} torna in sé`;
    case 'turnSkipped':
      return `${nameOf(event.side)} fissa il vuoto e perde il turno`;
    case 'creatureFainted':
      return `${nameOf(event.side)} è fuori combattimento!`;
    case 'battleOver':
      return event.winner === 0 ? 'Hai steso tutta la squadra!' : 'La tua squadra è al tappeto!';
  }
}

function hurt({ cause }: Extract<TurnEvent, { type: 'creatureHurt' }>, name: string): string | undefined {
  if (cause.kind !== 'move') return cause.kind === 'recoil' ? `${name} si fa male da sé` : `${name} soffre, tutto appiccicoso`;
  const { effectiveness, critical } = cause;
  const verdict = effectiveness > 1 ? 'È superefficace!' : effectiveness < 1 ? 'Non è molto efficace…' : undefined;
  return critical ? `Colpo da maestro! ${verdict ?? ''}`.trim() : verdict;
}
