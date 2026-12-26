import type { ZombieBehavior } from '../model/definitions';
import { chase } from './chase';

/** Insegue sbandando a destra e sinistra: più difficile da colpire. */
export function zigzag(options: { amplitude: number; frequency: number }): ZombieBehavior {
  const pursue = chase();
  return (world, zombie, out) => {
    pursue(world, zombie, out);
    const angle = Math.sin(zombie.age * options.frequency + zombie.id) * options.amplitude;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const { x, y } = out;
    out.x = x * cos - y * sin;
    out.y = x * sin + y * cos;
  };
}
