import { architetto } from './architetto';
import { g } from './g';
import { ippopotamo } from './ippopotamo';
import { booger, chest, pencil } from './items';
import { maestra } from './maestra';
import { modella } from './modella';
import { machine } from './machines';
import { naso } from './naso';
import { beach, castle, cavePark, figTree, fishCrate, oldHouse, porticoChurch, seaRock, seaWest, watchtower } from './obstacles/amantea';
import { blueGrotto, cafeTable, clockTower, faraglione, flowerWall, lemonTree, whiteHouse } from './obstacles/capri';
import { bench, sea, tree } from './obstacles/common';
import { bridge, cityBus, georgianHouse, lawn, postBox, pub, river, spire } from './obstacles/dublino';
import { amphora, brokenColumn, column, greekTheatre, mosaic, oliveTree, ruinWall } from './obstacles/locri';
import { fountain, ironOre, mineCart, mineEntrance, pine, rails, rockSanctuary, stoneHouse, stream } from './obstacles/pazzano';
import { beachTowel, beachUmbrella, boat, lido, palm, promenade, seasideHouse } from './obstacles/siderno';
import { pattinatrice } from './pattinatrice';
import { barbell, cash, closedVenue, culetto, heroine, hook, kiwi, lawBook } from './projectiles';
import { pescatore } from './pescatore';
import { snitch } from './snitch';
import type { ObstacleSprite, Sprite } from './sprite';
import { topo } from './topo';
import { crown, pizza, slipper } from './hazards';
import { arancino, confetti, ndujaBomb, pea, salami, sboomRay, waterDrop, weaponBox, weaponBoxOpen } from './weapons';
import { brute, king, mini, nonna, pizzaiolo, runner, walker } from './zombies';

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
  g,
  pescatore,
  pencil,
  booger,
  'law-book': lawBook,
  barbell,
  kiwi,
  culetto,
  cash,
  heroine,
  hook,
  'closed-venue': closedVenue,
  chest,
  'weapon-box': weaponBox,
  'weapon-box-open': weaponBoxOpen,
  pea,
  'water-drop': waterDrop,
  confetti,
  arancino,
  salami,
  'nduja-bomb': ndujaBomb,
  'sboom-ray': sboomRay,
  'machine-bergamotto': machine('#8fcf3a', '🍋'),
  'machine-gassosa': machine('#3f8fd6', '🥤'),
  'machine-nduja': machine('#d8432f', '🔥'),
  'machine-liquirizia': machine('#57506e', '⚡'),
  'machine-camomilla': machine('#e8a13c', '🍵'),
  'machine-fotocopia': machine('#a884e0', '📠'),
  'zombie-walker': walker,
  'zombie-runner': runner,
  'zombie-brute': brute,
  'zombie-mini': mini,
  'zombie-nonna': nonna,
  'zombie-pizzaiolo': pizzaiolo,
  'zombie-king': king,
  slipper,
  pizza,
  crown,
};

/** Ostacoli e decorazioni delle mappe. */
export const obstacleSprites: Readonly<Record<string, ObstacleSprite>> = {
  tree,
  bench,
  sea,
  column,
  'broken-column': brokenColumn,
  'ruin-wall': ruinWall,
  'olive-tree': oliveTree,
  amphora,
  mosaic,
  'greek-theatre': greekTheatre,
  'seaside-house': seasideHouse,
  palm,
  lido,
  boat,
  'beach-umbrella': beachUmbrella,
  'beach-towel': beachTowel,
  promenade,
  faraglione,
  'blue-grotto': blueGrotto,
  'clock-tower': clockTower,
  'cafe-table': cafeTable,
  'white-house': whiteHouse,
  'flower-wall': flowerWall,
  'lemon-tree': lemonTree,
  river,
  bridge,
  'georgian-house': georgianHouse,
  pub,
  spire,
  'post-box': postBox,
  'city-bus': cityBus,
  lawn,
  'sea-west': seaWest,
  'sea-rock': seaRock,
  beach,
  castle,
  watchtower,
  'portico-church': porticoChurch,
  'cave-park': cavePark,
  'old-house': oldHouse,
  'fig-tree': figTree,
  'fish-crate': fishCrate,
  'mine-entrance': mineEntrance,
  rails,
  'mine-cart': mineCart,
  'rock-sanctuary': rockSanctuary,
  fountain,
  'stone-house': stoneHouse,
  'iron-ore': ironOre,
  pine,
  stream,
};