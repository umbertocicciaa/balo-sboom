import type { Rng } from '../../math/rng';
import type { Command } from '../model/definitions';
import type { Fighter, Side } from '../model/fighter';
import { isGrounded } from '../model/fighter';
import type { FightIntent } from '../model/intent';
import { idleFightIntent } from '../model/intent';
import type { FightWorld } from '../model/world';
import { rivalOf } from '../model/world';
import { cancelOptions } from '../systems/commands';

/** Quanto è bravo il computer. Le probabilità vanno da 0 a 1. */
export interface CpuLevel {
  /** Secondi fra una decisione e l'altra, minimo e massimo. */
  readonly reaction: readonly [number, number];
  /** Probabilità di parare un attacco. */
  readonly guard: number;
  /** Probabilità di agire invece di aspettare. */
  readonly aggression: number;
  /** Probabilità di proseguire una combo a ogni colpo e di rispondere dopo una parata. */
  readonly combo: number;
}

interface Plan {
  readonly weight: number;
  readonly intent: Partial<FightIntent>;
}

const CLOSE = 112;
const FAR = 300;

/** Gioca con le stesse regole e gli stessi comandi di una persona: nessun trucco. */
export class CpuController {
  private wait = 0;
  private plan: Partial<FightIntent> = {};
  private threat: unknown;
  private guards = false;
  private counters = false;
  private comboMove: unknown;
  private followUp: Command | undefined;

  constructor(private readonly level: CpuLevel) {}

  /** Scrive in `world.intents[side]` cosa vuole fare. */
  control(world: FightWorld, side: Side, dt: number): void {
    const { rng } = world;
    const self = world.fighters[side];
    const intent = Object.assign(world.intents[side], idleFightIntent());
    if (world.phase !== 'fight') return;

    const threat = threatTo(world, self);
    if (threat !== this.threat) {
      this.threat = threat;
      // Chi sta già parando continua: si scopre solo quando l'attacco è finito.
      this.guards = threat !== undefined && (self.state === 'block' || rng.next() < this.level.guard);
    }
    if (self.state === 'block') this.counters = true;
    if (this.guards) {
      intent.move = -self.facing;
      return;
    }
    // Parato il colpo, l'avversario è scoperto: è il momento di rispondere.
    if (this.counters && self.state === 'free') {
      this.counters = false;
      if (rng.next() < this.level.combo) {
        intent[rng.next() < 0.6 ? 'punch' : 'kick'] = true;
        return;
      }
    }
    if (self.state === 'attack') {
      if (self.connected && self.move !== this.comboMove) {
        this.comboMove = self.move;
        const options = cancelOptions(self.move).filter((c) => canAfford(self, c));
        this.followUp = rng.next() < this.level.combo ? rng.pick(options) : undefined;
      }
      if (self.connected && this.followUp) intent[this.followUp] = true;
      return;
    }
    this.comboMove = undefined;
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = rng.range(...this.level.reaction);
      this.plan = this.decide(world, self, rng);
      Object.assign(intent, this.plan);
      return;
    }
    // Si mantiene la direzione, ma i pulsanti si premono una volta sola.
    intent.move = this.plan.move ?? 0;
    intent.down = this.plan.down ?? false;
  }

  private decide(world: FightWorld, self: Fighter, rng: Rng): Partial<FightIntent> {
    if (rng.next() > this.level.aggression) return {};
    const rival = rivalOf(world, self.side);
    const distance = Math.abs(rival.x - self.x);
    const [forward, back] = [self.facing, -self.facing];
    if (!isGrounded(self)) return distance < CLOSE + 30 ? { move: forward, [rng.next() < 0.6 ? 'kick' : 'punch']: true } : { move: forward };

    const special = canAfford(self, 'special') ? 1 : 0;
    const finisher = canAfford(self, 'super') ? 1 : 0;
    const plans: Plan[] =
      distance < CLOSE
        ? [
            { weight: 6, intent: { punch: true } },
            { weight: 4, intent: { kick: true } },
            { weight: 1.5, intent: { move: back } },
            { weight: 1, intent: { move: forward, up: true } },
            { weight: 4 * finisher, intent: { super: true } },
          ]
        : [
            { weight: distance > FAR ? 5 : 7, intent: { move: forward } },
            { weight: 1.5, intent: { move: forward, up: true } },
            { weight: distance > FAR ? 3 : 0.6, intent: { down: true } },
            { weight: 3 * special, intent: { special: true } },
            { weight: 4 * finisher, intent: { super: true } },
          ];
    return rng.pickWeighted(plans)?.intent ?? {};
  }
}

const canAfford = (f: Fighter, command: Command): boolean => f.energy >= (f.definition.moves[f.definition.ground[command]]?.cost ?? 0);

/** L'attacco che sta per arrivare, se c'è: la mossa ravvicinata del rivale o un suo proiettile. */
function threatTo(world: FightWorld, self: Fighter): unknown {
  const rival = rivalOf(world, self.side);
  const reach = rival.move?.strike?.reach;
  if (rival.state === 'attack' && reach !== undefined && !rival.struck && Math.abs(rival.x - self.x) < reach + 60) return rival.move;
  return world.projectiles.active.find((p) => p.owner !== self.side && Math.abs(p.x - self.x) < 190);
}
