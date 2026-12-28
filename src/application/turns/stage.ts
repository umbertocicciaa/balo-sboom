import type { Battle } from '../../domain/turns/model/battle';
import type { StatusId } from '../../domain/turns/model/definitions';
import type { Side, TurnEvent } from '../../domain/turns/model/events';
import type { ArenaDefinition } from '../../domain/scenery';

export interface StageCreature {
  readonly name: string;
  readonly sprite: string;
  readonly maxHp: number;
  hp: number;
  status: StatusId | undefined;
}

export interface StageTeam {
  readonly members: readonly StageCreature[];
  /** Chi si vede in campo; nessuno prima dell'ingresso. */
  active: number | undefined;
}

/**
 * Ciò che si vede, che resta indietro rispetto alla sfida vera: il dominio risolve il turno all'istante,
 * qui i fatti si applicano uno alla volta mentre vengono raccontati.
 */
export class BattleStage {
  readonly teams: readonly [StageTeam, StageTeam];

  constructor(battle: Battle, readonly arena: ArenaDefinition) {
    const toTeam = (side: Side): StageTeam => ({
      active: undefined,
      members: battle.teams[side].members.map(({ definition: { name, sprite, maxHp }, hp }) => ({ name, sprite, maxHp, hp, status: undefined })),
    });
    this.teams = [toTeam(0), toTeam(1)];
  }

  activeOf(side: Side): StageCreature | undefined {
    const { members, active } = this.teams[side];
    return active === undefined ? undefined : members[active];
  }

  nameOf(side: Side): string {
    return this.activeOf(side)?.name ?? '';
  }

  apply(event: TurnEvent): void {
    if (event.type === 'creatureEntered') {
      this.teams[event.side].active = event.index;
      return;
    }
    if (!('side' in event)) return;
    const creature = this.activeOf(event.side);
    if (!creature) return;
    if (event.type === 'creatureHurt' || event.type === 'creatureHealed') creature.hp = event.hp;
    else if (event.type === 'statusGained') creature.status = event.status;
    else if (event.type === 'statusEnded') creature.status = undefined;
  }
}
