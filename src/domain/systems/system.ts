import type { World } from '../model/world';

/** Una singola regola del gioco. Per aggiungerne una basta un nuovo file e una riga in `pipeline.ts`. */
export interface System {
  update(world: World, dt: number): void;
}
