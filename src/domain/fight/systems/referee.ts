import type { Side } from '../model/fighter';
import { enterState, isGrounded } from '../model/fighter';
import type { FightWorld } from '../model/world';
import { startRound } from '../model/world';
import type { FightSystem } from './system';

/** A che punto della pausa fra i round si proclama il vincitore: prima ci si gode il KO. */
const VERDICT = 0.4;

/** L'arbitro: annuncia, conta il tempo, assegna round e incontro. */
export const referee: FightSystem = (world, dt) => {
  const { rules, fighters } = world;
  world.phaseTime += dt;
  switch (world.phase) {
    case 'intro':
      if (world.phaseTime < rules.introTime) return;
      changePhase(world, 'fight');
      world.events.push({ type: 'fightCalled' });
      return;
    case 'fight': {
      world.timer = Math.max(0, world.timer - dt);
      const knockedOut = fighters.some((f) => f.state === 'ko');
      if (!knockedOut && world.timer > 0) return;
      if (!knockedOut) world.events.push({ type: 'timeUp' });
      closeRound(world);
      return;
    }
    case 'over': {
      const verdictAt = rules.overTime * VERDICT;
      if (world.phaseTime >= verdictAt && world.phaseTime - dt < verdictAt) announceWinner(world);
      if (world.phaseTime >= verdictAt) celebrate(world);
      if (world.phaseTime < rules.overTime) return;
      if (isDecided(world)) finish(world);
      else startRound(world);
      return;
    }
    case 'finished':
      return;
  }
};

function changePhase(world: FightWorld, phase: FightWorld['phase']): void {
  world.phase = phase;
  world.phaseTime = 0;
}

function closeRound(world: FightWorld): void {
  const winner = leaderOf(world);
  if (winner !== undefined) world.fighters[winner].wins++;
  changePhase(world, 'over');
}

function announceWinner(world: FightWorld): void {
  const winner = leaderOf(world);
  const perfect = winner !== undefined && world.fighters[winner].hp === world.fighters[winner].definition.maxHp;
  world.events.push({ type: 'roundOver', winner, perfect });
}

/** Il vincitore esulta appena finisce ciò che stava facendo. */
function celebrate(world: FightWorld): void {
  const winner = leaderOf(world);
  const f = winner === undefined ? undefined : world.fighters[winner];
  if (f?.state === 'free' && isGrounded(f)) enterState(f, 'win');
}

/** Chi ha più vita rimasta, in proporzione alla propria. */
function leaderOf({ fighters: [a, b] }: FightWorld): Side | undefined {
  const difference = a.hp / a.definition.maxHp - b.hp / b.definition.maxHp;
  if (difference === 0) return undefined;
  return difference > 0 ? 0 : 1;
}

const isDecided = ({ rules, round, fighters }: FightWorld): boolean => round >= rules.maxRounds || fighters.some((f) => f.wins >= rules.roundsToWin);

function finish(world: FightWorld): void {
  const [a, b] = world.fighters;
  world.winner = a.wins === b.wins ? undefined : a.wins > b.wins ? 0 : 1;
  changePhase(world, 'finished');
}
