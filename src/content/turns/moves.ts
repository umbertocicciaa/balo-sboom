import type { MoveDefinition, TypeDefinition } from '../../domain/turns/model/definitions';

/* Le mosse hanno forme standard: cambiano nome, tipo ed effetto, non l'equilibrio. */

type Extra = Partial<Pick<MoveDefinition, 'status' | 'stages' | 'heal' | 'priority' | 'power' | 'accuracy'>>;

/** Colpo base: affidabile, si usa spesso. */
export const quick = (name: string, type: TypeDefinition, description: string, extra: Extra = {}): Unarmed => ({
  name, type, description, power: 48, accuracy: 1, uses: 15, animation: 'throw', ...extra,
});

/** Colpo pesante, da vicino. */
export const heavy = (name: string, type: TypeDefinition, description: string, extra: Extra = {}): Unarmed => ({
  name, type, description, power: 62, accuracy: 0.92, uses: 10, animation: 'charge', ...extra,
});

/** Il colpo grosso: devastante, ma può mancare e si usa poche volte. */
export const finisher = (name: string, type: TypeDefinition, description: string, extra: Extra = {}): Unarmed => ({
  name, type, description, power: 92, accuracy: 0.78, uses: 4, animation: 'storm', ...extra,
});

/** Nessun danno: cura, prepara o disturba. */
export const trick = (name: string, type: TypeDefinition, description: string, extra: Extra): Unarmed => ({
  name, type, description, power: 0, accuracy: 1, uses: 5, animation: 'gesture', ...extra,
});

/** Lo sprite lo mette il personaggio: si lancia la sua arma. */
export type Unarmed = Omit<MoveDefinition, 'sprite'>;
