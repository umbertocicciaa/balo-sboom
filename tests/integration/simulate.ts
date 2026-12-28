import { content } from '../../src/content';
import type { World } from '../../src/domain/survival/model/world';
import { stepWorld } from '../../src/domain/survival/systems/pipeline';
import { DT } from '../helpers';

/** Ogni personaggio su ogni mappa: i contenuti nuovi entrano nei test da soli. */
export const combinations = content.maps.flatMap((map) => content.characters.map((character) => ({ name: `${character.id} / ${map.id}`, map, character })));

export function play(world: World, seconds: number, control: (w: World) => void = () => undefined, done: (w: World) => boolean = () => false): void {
  for (let i = 0; i < seconds * 60 && world.player.hp > 0 && !done(world); i++) {
    control(world);
    stepWorld(world, DT);
    world.events.length = 0;
  }
}
