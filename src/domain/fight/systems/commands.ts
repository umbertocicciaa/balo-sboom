import type { Command, MoveDefinition } from '../model/definitions';
import { COMMANDS } from '../model/definitions';
import type { Fighter } from '../model/fighter';
import { enterState, isAttackOver, isGrounded } from '../model/fighter';
import { gainEnergy } from '../model/hits';
import type { FightIntent } from '../model/intent';
import { idleFightIntent } from '../model/intent';
import type { FightWorld } from '../model/world';
import { rivalOf } from '../model/world';
import type { FightSystem } from './system';

/** Per quanto si ricorda un comando premuto in anticipo: rende le combo possibili anche su touch. */
const BUFFER = 0.22;
const BACK_SPEED = 0.8;
const AIR_CONTROL = 0.06;
const KNOCKDOWN = 0.55;
const WAKE_UP_SHIELD = 0.5;
const IDLE = idleFightIntent();

/** Nota i pulsanti appena premuti. Funziona anche mentre il mondo è fermo per un colpo. */
export const readCommands: FightSystem = (world, dt) => {
  for (const f of world.fighters) {
    const intent = world.intents[f.side];
    f.bufferTime += dt;
    if (f.bufferTime > BUFFER) f.buffered = undefined;
    for (const command of COMMANDS) {
      if (intent[command] && !f.held[command]) {
        f.buffered = command;
        f.bufferTime = 0;
      }
      f.held[command] = intent[command];
    }
  }
};

/** Fa scorrere gli stati dei lottatori e trasforma i comandi in mosse. */
export const controlFighters: FightSystem = (world, dt) => {
  for (const f of world.fighters) {
    const intent = world.phase === 'fight' ? world.intents[f.side] : IDLE;
    f.stateTime += dt;
    f.invulnerable = Math.max(0, f.invulnerable - dt);
    switch (f.state) {
      case 'free':
        act(world, f, intent, dt);
        break;
      case 'attack':
        if (isAttackOver(f)) enterState(f, 'free');
        else if (f.connected) followUp(world, f);
        break;
      case 'stun':
        if (f.stateTime >= f.stateDuration && !f.launched) recover(f);
        else if (f.launched && isGrounded(f) && f.vy <= 0) fall(world, f);
        break;
      case 'block':
        if (f.stateTime >= f.stateDuration) enterState(f, 'free');
        break;
      case 'down':
        if (f.stateTime < f.stateDuration) break;
        recover(f);
        f.invulnerable = WAKE_UP_SHIELD;
        break;
      case 'ko':
      case 'win':
        break;
    }
  }
};

function act(world: FightWorld, f: Fighter, intent: FightIntent, dt: number): void {
  const grounded = isGrounded(f);
  const rival = rivalOf(world, f.side);
  if (grounded && rival.x !== f.x) f.facing = rival.x > f.x ? 1 : -1;
  f.charging = false;

  const command = world.phase === 'fight' ? f.buffered : undefined;
  if (command) {
    const move = (grounded ? f.definition.ground : f.definition.air)[command];
    if (move && startMove(world, f, move)) return;
  }
  const speed = f.definition.walkSpeed * intent.move;
  if (!grounded) {
    f.vx += (speed - f.vx) * AIR_CONTROL;
    return;
  }
  f.vx = Math.sign(intent.move) === f.facing ? speed : speed * BACK_SPEED;
  if (intent.up) {
    f.vy = f.definition.jumpSpeed;
    f.vx = speed;
    world.events.push({ type: 'fighterJumped', x: f.x, y: f.y });
  } else if (intent.down) {
    f.charging = true;
    f.vx = 0;
    gainEnergy(world, f, world.rules.chargeRate * dt);
  }
}

/** Prosegue la combo: solo dopo aver colpito, e solo con le mosse previste. */
function followUp(world: FightWorld, f: Fighter): void {
  const next = f.buffered && f.move?.cancels[f.buffered];
  if (next) startMove(world, f, next);
}

function startMove(world: FightWorld, f: Fighter, id: string): boolean {
  const move = moveOf(f, id);
  f.buffered = undefined;
  if (f.energy < move.cost) {
    world.events.push({ type: 'energyMissing', side: f.side });
    return false;
  }
  f.energy -= move.cost;
  enterState(f, 'attack');
  f.move = move;
  f.struck = f.connected = false;
  f.emitted = 0;
  world.events.push({ type: 'moveStarted', side: f.side, move });
  if (move.freeze > 0) {
    world.freeze = move.freeze;
    world.events.push({ type: 'superStarted', side: f.side, name: f.definition.superName, x: f.x, y: f.y });
  }
  return true;
}

function moveOf(f: Fighter, id: string): MoveDefinition {
  const move = f.definition.moves[id];
  if (!move) throw new Error(`Mossa mancante: "${id}" di ${f.definition.id}`);
  return move;
}

function fall(world: FightWorld, f: Fighter): void {
  enterState(f, 'down', KNOCKDOWN);
  f.launched = false;
  world.events.push({ type: 'fighterFell', x: f.x, y: f.y });
}

function recover(f: Fighter): void {
  enterState(f, 'free');
  f.comboHits = f.juggles = 0;
}

/** Il comando che, nella mossa in corso, prosegue la combo. */
export const cancelOptions = (move: MoveDefinition | undefined): Command[] => COMMANDS.filter((c) => move?.cancels[c]);
