import type { Pose } from '../../../domain/fight/model/definitions';
import type { Fighter } from '../../../domain/fight/model/fighter';

/** Il guanto o lo stivale che colpisce, davanti al corpo. */
export interface Limb {
  readonly kind: 'glove' | 'boot';
  /** Spalla o anca, e punto d'arrivo; `y` verso il basso, piedi a 0. */
  readonly from: readonly [number, number];
  readonly to: readonly [number, number];
  readonly size: number;
}

/** Come deformare il disegno del personaggio, che guarda sempre a destra. */
export interface BodyPose {
  rotation: number;
  scaleX: number;
  scaleY: number;
  dx: number;
  dy: number;
  limbs: readonly Limb[];
}

interface Attack {
  readonly lean: number;
  readonly lunge: number;
  readonly lift?: number;
  readonly limb?: { readonly kind: Limb['kind']; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly size: number };
}

const SHOULDER = [14, -50] as const;
const HIP = [6, -20] as const;

const ATTACKS: Readonly<Record<Pose, Attack>> = {
  jab: { lean: 0.08, lunge: 6, limb: { kind: 'glove', from: SHOULDER, to: [62, -62], size: 13 } },
  cross: { lean: 0.18, lunge: 12, limb: { kind: 'glove', from: SHOULDER, to: [66, -58], size: 15 } },
  uppercut: { lean: -0.22, lunge: 10, lift: 16, limb: { kind: 'glove', from: SHOULDER, to: [44, -112], size: 17 } },
  kick: { lean: -0.2, lunge: 8, limb: { kind: 'boot', from: HIP, to: [78, -42], size: 14 } },
  roundhouse: { lean: -0.42, lunge: 14, limb: { kind: 'boot', from: HIP, to: [82, -76], size: 17 } },
  'air-punch': { lean: 0.3, lunge: 6, limb: { kind: 'glove', from: SHOULDER, to: [54, -34], size: 15 } },
  'air-kick': { lean: 0.32, lunge: 6, limb: { kind: 'boot', from: HIP, to: [64, 2], size: 16 } },
  cast: { lean: 0.12, lunge: 8, limb: { kind: 'glove', from: SHOULDER, to: [42, -58], size: 13 } },
  super: { lean: -0.06, lunge: 4, limb: { kind: 'glove', from: SHOULDER, to: [46, -58], size: 16 } },
};

/** Posa di riposo riusata a ogni fotogramma: niente oggetti nuovi durante il gioco. */
const pose: BodyPose = { rotation: 0, scaleX: 1, scaleY: 1, dx: 0, dy: 0, limbs: [] };

export function poseOf(f: Fighter, time: number): Readonly<BodyPose> {
  Object.assign(pose, { rotation: 0, scaleX: 1, scaleY: 1, dx: 0, dy: 0, limbs: [] });
  switch (f.state) {
    case 'free':
      if (f.y > 0) {
        pose.scaleY = 1.06;
        pose.rotation = f.vy > 0 ? -0.1 : 0.1;
      } else if (f.charging) {
        pose.scaleX = 1.06 + Math.sin(time * 40) * 0.015;
        pose.scaleY = 0.93;
      } else {
        // Il molleggio di chi è in guardia.
        pose.scaleY = 1 + Math.sin(time * 6 + f.side) * 0.018;
        pose.rotation = f.vx * f.facing * 0.0004;
      }
      break;
    case 'attack':
      if (f.move) attack(f.move.pose, f.stateTime, f.move.startup, f.move.active, f.move.recovery);
      break;
    case 'stun': {
      const shake = Math.sin(f.stateTime * 60) * 3 * Math.max(0, 1 - f.stateTime * 4);
      pose.dx = shake;
      pose.rotation = f.launched ? -0.9 : -0.24;
      pose.scaleX = 0.96;
      break;
    }
    case 'block':
      pose.rotation = -0.1;
      pose.scaleY = 0.94;
      pose.limbs = [
        { kind: 'glove', from: SHOULDER, to: [26, -70], size: 13 },
        { kind: 'glove', from: SHOULDER, to: [28, -50], size: 13 },
      ];
      break;
    case 'down':
      layDown();
      break;
    case 'ko':
      if (f.y > 0) pose.rotation = -1.1;
      else layDown();
      break;
    case 'win':
      pose.dy = -Math.abs(Math.sin(f.stateTime * 8)) * 14;
      pose.limbs = [{ kind: 'glove', from: SHOULDER, to: [24, -112], size: 14 }];
      break;
  }
  return pose;
}

function layDown(): void {
  pose.rotation = -Math.PI / 2;
  pose.dy = -16;
}

function attack(id: Pose, t: number, startup: number, active: number, recovery: number): void {
  const { lean, lunge, lift = 0, limb } = ATTACKS[id];
  const extension = extensionAt(t, startup, active, recovery);
  pose.rotation = lean * extension;
  pose.dx = lunge * extension;
  pose.dy = -lift * extension;
  if (!limb) return;
  const { kind, from, to, size } = limb;
  pose.limbs = [{ kind, from, size, to: [from[0] + (to[0] - from[0]) * extension, from[1] + (to[1] - from[1]) * extension] }];
}

/** Da un po' indietro (carica) a tutto fuori (colpo) e ritorno. */
function extensionAt(t: number, startup: number, active: number, recovery: number): number {
  if (t < startup) {
    const p = t / startup;
    return p < 0.4 ? -0.35 * (p / 0.4) : -0.35 + 1.35 * ((p - 0.4) / 0.6);
  }
  if (t < startup + active) return 1;
  return Math.max(0, 1 - (t - startup - active) / recovery);
}
