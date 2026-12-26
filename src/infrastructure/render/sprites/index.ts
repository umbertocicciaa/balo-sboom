import { architetto } from './architetto';
import { booger, chest, pencil } from './items';
import { naso } from './naso';
import { barrel, bench, bricks, crate, pond, tree } from './obstacles';
import type { ObstacleSprite, Sprite } from './sprite';
import { boss, brute, runner, walker } from './zombies';

/** Le chiavi sono i nomi usati dal campo `sprite` dei contenuti. */
export const sprites: Readonly<Record<string, Sprite>> = {
  architetto,
  naso,
  pencil,
  booger,
  chest,
  'zombie-walker': walker,
  'zombie-runner': runner,
  'zombie-brute': brute,
  'zombie-boss': boss,
};

export const obstacleSprites: Readonly<Record<string, ObstacleSprite>> = { bricks, crate, barrel, tree, pond, bench };
