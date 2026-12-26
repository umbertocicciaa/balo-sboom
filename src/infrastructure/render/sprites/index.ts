import { architetto } from './architetto';
import { ippopotamo } from './ippopotamo';
import { booger, chest, pencil } from './items';
import { maestra } from './maestra';
import { modella } from './modella';
import { naso } from './naso';
import { barrel, bench, bricks, crate, pond, tree } from './obstacles';
import { pattinatrice } from './pattinatrice';
import { barbell, cash, closedVenue, culetto, kiwi, lawBook } from './projectiles';
import { snitch } from './snitch';
import type { ObstacleSprite, Sprite } from './sprite';
import { topo } from './topo';
import { boss, brute, runner, walker } from './zombies';

/** Le chiavi sono i nomi usati dal campo `sprite` dei contenuti. */
export const sprites: Readonly<Record<string, Sprite>> = {
  architetto,
  naso,
  modella,
  ippopotamo,
  topo,
  pattinatrice,
  snitch,
  maestra,
  pencil,
  booger,
  'law-book': lawBook,
  barbell,
  kiwi,
  culetto,
  cash,
  'closed-venue': closedVenue,
  chest,
  'zombie-walker': walker,
  'zombie-runner': runner,
  'zombie-brute': brute,
  'zombie-boss': boss,
};

export const obstacleSprites: Readonly<Record<string, ObstacleSprite>> = { bricks, crate, barrel, tree, pond, bench };
