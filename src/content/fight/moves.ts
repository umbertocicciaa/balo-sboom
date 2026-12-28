import type { Command, Emission, FightProjectileDefinition, MoveDefinition } from '../../domain/fight/model/definitions';

/** Le mosse di base, comuni a tutti. Il nome è la chiave usata da `cancels`. */
export const basicMoves = {
  jab: {
    pose: 'jab', startup: 0.07, active: 0.06, recovery: 0.13, advance: 90, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 4, stun: 0.3, push: 100, launch: 0, reach: 62, bottom: 45, top: 85 },
    cancels: { punch: 'cross', kick: 'roundhouse', special: 'special', super: 'super' },
  },
  cross: {
    pose: 'cross', startup: 0.09, active: 0.06, recovery: 0.18, advance: 170, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 5, stun: 0.34, push: 120, launch: 0, reach: 66, bottom: 45, top: 85 },
    cancels: { punch: 'uppercut', kick: 'roundhouse', special: 'special', super: 'super' },
  },
  uppercut: {
    pose: 'uppercut', startup: 0.12, active: 0.09, recovery: 0.32, advance: 150, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 9, stun: 0.5, push: 90, launch: 470, reach: 58, bottom: 40, top: 130 },
    cancels: { special: 'special', super: 'super' },
  },
  kick: {
    pose: 'kick', startup: 0.11, active: 0.07, recovery: 0.21, advance: 110, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 7, stun: 0.34, push: 150, launch: 0, reach: 82, bottom: 25, top: 65 },
    cancels: { kick: 'roundhouse', special: 'special', super: 'super' },
  },
  roundhouse: {
    pose: 'roundhouse', startup: 0.16, active: 0.08, recovery: 0.32, advance: 170, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 10, stun: 0.5, push: 380, launch: 240, reach: 86, bottom: 40, top: 95 },
    cancels: {},
  },
  'air-punch': {
    pose: 'air-punch', startup: 0.07, active: 0.2, recovery: 0.1, advance: 0, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 6, stun: 0.34, push: 130, launch: 0, reach: 58, bottom: 10, top: 80 },
    cancels: {},
  },
  'air-kick': {
    pose: 'air-kick', startup: 0.09, active: 0.24, recovery: 0.1, advance: 0, emissions: [], cost: 0, freeze: 0,
    strike: { damage: 8, stun: 0.38, push: 190, launch: 0, reach: 70, bottom: -15, top: 55 },
    cancels: {},
  },
} as const satisfies Record<string, MoveDefinition>;

export const groundCommands: Readonly<Record<Command, string>> = { punch: 'jab', kick: 'kick', special: 'special', super: 'super' };
export const airCommands: Partial<Readonly<Record<Command, string>>> = { punch: 'air-punch', kick: 'air-kick' };

/** Un ventaglio di `count` proiettili, che si dividono il danno. */
export function specialMove(projectile: FightProjectileDefinition, count: number, spread: number): MoveDefinition {
  const shared = { ...projectile, hit: { ...projectile.hit, damage: projectile.hit.damage / count } };
  return {
    pose: 'cast', startup: 0.2, active: 0.05, recovery: 0.3, advance: 0, cost: 30, freeze: 0, cancels: {},
    emissions: Array.from({ length: count }, (_, i) => shot(shared, 0.2, (i - (count - 1) / 2) * spread)),
  };
}

/** Trasforma il proiettile di un personaggio nella sua mossa finale. Per uno stile nuovo basta un'altra funzione così. */
export type SuperStyle = (projectile: FightProjectileDefinition) => MoveDefinition;

const SUPER = { pose: 'super', active: 0.05, advance: 0, cost: 100, freeze: 0.75, cancels: {} } as const;
const START = 0.12;

/** Una raffica di colpi in fila: l'ultimo scaraventa via. */
export const barrage: SuperStyle = (projectile) => {
  const count = 11;
  const small: FightProjectileDefinition = { ...projectile, speed: Math.max(projectile.speed, 620), gravity: 0, hit: { damage: 5.4, stun: 0.42, push: 40, launch: 0 } };
  const last: FightProjectileDefinition = { ...small, scale: small.scale * 1.8, radius: small.radius * 1.6, unstoppable: true, hit: { damage: 14, stun: 0.6, push: 480, launch: 380 } };
  return {
    ...SUPER, startup: START, recovery: 1.35,
    emissions: Array.from({ length: count }, (_, i) => shot(i === count - 1 ? last : small, START + i * 0.085, i === count - 1 ? 0 : ((i % 3) - 1) * 0.05)),
  };
};

/** Un solo colpo enorme, che niente può fermare. */
export const giant: SuperStyle = (projectile) => ({
  ...SUPER, startup: 0.2, recovery: 0.75,
  emissions: [shot({ ...projectile, scale: projectile.scale * 4, radius: 52, speed: 560, gravity: 0, unstoppable: true, hit: { damage: 32, stun: 0.7, push: 520, launch: 430 } }, 0.2, 0)],
});

/** Piove dal cielo, sopra e attorno all'avversario. */
export const rain: SuperStyle = (projectile) => {
  const count = 12;
  const drop: FightProjectileDefinition = { ...projectile, scale: projectile.scale * 1.3, radius: projectile.radius * 1.3, speed: 640, gravity: 300, hit: { damage: 9, stun: 0.45, push: 25, launch: 0 } };
  return {
    ...SUPER, startup: START, recovery: 1.3,
    emissions: Array.from({ length: count }, (_, i): Emission => ({ at: START + i * 0.08, projectile: drop, from: 'sky', offset: [0, -45, 40, -20, 65, 15][i % 6]!, angle: -Math.PI / 2 })),
  };
};

/** Uno solo, gigantesco, dritto in testa. */
export const meteor: SuperStyle = (projectile) => ({
  ...SUPER, startup: 0.2, recovery: 0.85,
  emissions: [{
    at: 0.2, from: 'sky', offset: 0, angle: -Math.PI / 2,
    projectile: { ...projectile, scale: projectile.scale * 4, radius: 64, speed: 620, gravity: 500, unstoppable: true, hit: { damage: 27, stun: 0.7, push: 260, launch: 480 } },
  }],
});

const shot = (projectile: FightProjectileDefinition, at: number, angle: number): Emission => ({ at, projectile, from: 'hand', offset: 0, angle });
