import type { HitDefinition } from './definitions';
import type { Fighter, Side } from './fighter';
import { BODY, enterState, isGrounded } from './fighter';
import type { FightWorld } from './world';
import { rivalOf } from './world';

/** Breve: chi para torna libero prima di chi ha attaccato e può rispondere. */
const BLOCK_STUN = 0.06;
/** Un colpo in aria tiene sempre un po' sollevati. */
const MIN_JUGGLE = 190;
const KO_LAUNCH = 380;
const HEAVY_DAMAGE = 9;

/** Quanto rincula l'attaccante quando l'avversario è contro al bordo: niente combo infinite nell'angolo. */
const RECOIL = 0.55;

/** A round chiuso i colpi ancora in volo non contano. */
export const canBeHit = ({ phase }: FightWorld, f: Fighter): boolean =>
  phase === 'fight' && f.invulnerable <= 0 && f.state !== 'down' && f.state !== 'ko' && f.state !== 'win';

/** Para chi tiene la direzione opposta all'avversario, da terra e senza fare altro. */
export const isGuarding = (world: FightWorld, f: Fighter): boolean =>
  isGrounded(f) && !f.charging && (f.state === 'free' || f.state === 'block') && Math.sign(world.intents[f.side].move) === -f.facing;

export function gainEnergy(world: FightWorld, f: Fighter, amount: number): void {
  f.energy = Math.min(world.rules.maxEnergy, f.energy + amount);
}

/** Applica un colpo di `attacker` e dice se è andato a segno (false = parato). `direction` è il verso della spinta, `x` e `y` il punto d'impatto. */
export function applyHit(world: FightWorld, attacker: Side, hit: HitDefinition, direction: number, x: number, y: number): boolean {
  const source = world.fighters[attacker];
  const target = rivalOf(world, attacker);
  const { rules } = world;
  if (isCornered(world, target, direction) && source.state === 'attack' && isGrounded(source)) source.vx = -direction * hit.push * RECOIL;

  if (isGuarding(world, target)) {
    target.hp = Math.max(1, target.hp - hit.damage * rules.chipDamage);
    enterState(target, 'block', BLOCK_STUN + hit.stun * 0.2);
    target.vx = direction * hit.push * 0.8;
    world.freeze = Math.max(world.freeze, 0.04);
    world.events.push({ type: 'fighterBlocked', side: target.side, x, y });
    return false;
  }

  const damage = hit.damage * Math.max(rules.minComboDamage, 1 - rules.comboDecay * target.comboHits);
  target.comboHits++;
  target.hp = Math.max(0, target.hp - damage);
  gainEnergy(world, source, damage * rules.energyPerDamage.dealt);
  gainEnergy(world, target, damage * rules.energyPerDamage.taken);

  const airborne = !isGrounded(target);
  const falls = hit.launch > 0 || airborne || target.comboHits >= rules.maxComboHits;
  enterState(target, 'stun', hit.stun);
  target.vx = direction * hit.push;
  target.launched = falls;
  if (falls) target.vy = Math.max(hit.launch, MIN_JUGGLE);
  if (target.comboHits >= rules.maxComboHits) target.invulnerable = 1;
  world.freeze = Math.max(world.freeze, 0.045 + damage * 0.004);
  world.events.push({ type: 'fighterHit', side: target.side, damage, heavy: hit.damage >= HEAVY_DAMAGE, combo: target.comboHits, x, y });

  if (target.hp > 0) return true;
  enterState(target, 'ko');
  target.launched = true;
  target.vy = KO_LAUNCH;
  world.events.push({ type: 'knockedOut', side: target.side, x, y });
  return true;
}

const isCornered = ({ arena }: FightWorld, f: Fighter, direction: number): boolean =>
  direction < 0 ? f.x <= BODY.halfWidth + 2 : f.x >= arena.width - BODY.halfWidth - 2;
