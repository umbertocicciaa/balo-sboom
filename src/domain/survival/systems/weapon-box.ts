import type { System } from './system';

/** Fa passare la cassa da "gira" a "ecco l'arma"; se nessuno la prende in tempo, si richiude. */
export const weaponBox: System = {
  update(world, dt) {
    const { weaponBox: box, rules, map: { weaponBoxSpot: { x, y } }, events } = world;
    if (box.phase === 'closed') return;
    box.remaining -= dt;
    if (box.remaining > 0) return;
    if (box.phase === 'offering') {
      world.weaponBox = { phase: 'closed' };
      return;
    }
    world.weaponBox = { phase: 'offering', weapon: box.weapon, remaining: rules.weaponBox.offerTime };
    events.push({ type: 'weaponRevealed', x, y, weapon: box.weapon });
  },
};
