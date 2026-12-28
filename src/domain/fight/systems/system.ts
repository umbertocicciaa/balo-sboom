import type { FightWorld } from '../model/world';

/** Un pezzo di regolamento, eseguito a ogni passo. */
export type FightSystem = (world: FightWorld, dt: number) => void;
