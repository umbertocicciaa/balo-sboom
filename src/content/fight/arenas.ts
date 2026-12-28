import type { ArenaDefinition, ArenaProp } from '../../domain/fight/model/definitions';
import type { Obstacle } from '../../domain/scenery';
import type { MapDefinition } from '../../domain/survival/model/definitions';

const WIDTH = 1100;

type Backdrop = Pick<ArenaDefinition, 'sky' | 'horizon' | 'props'>;

const round = (sprite: string, x: number, radius: number, depth: number): ArenaProp => ({ depth, obstacle: { shape: 'circle', x, y: 0, radius, sprite } });
const wide = (sprite: string, x: number, width: number, height: number, depth: number): ArenaProp => ({ depth, obstacle: { shape: 'rect', x, y: 0, width, height, sprite } });

/** Lo sfondo di ogni luogo, con gli stessi disegni della mappa. */
const backdrops: Readonly<Record<string, Backdrop>> = {
  locri: {
    sky: ['#6fb7e6', '#fbe3b0'], horizon: '#a8ad62',
    props: [
      ...[300, 420, 540, 660, 780].map((x, i) => round(i === 3 ? 'broken-column' : 'column', x, 22, 0.35)),
      round('olive-tree', 60, 22, 0.7), wide('ruin-wall', 280, 240, 40, 0.75), round('amphora', 480, 16, 0.85), round('broken-column', 820, 22, 0.8), round('olive-tree', 1020, 22, 0.75),
    ],
  },
  siderno: {
    sky: ['#4aa9e8', '#d6f1fb'], horizon: '#2f9ec9',
    props: [
      wide('seaside-house', 180, 280, 100, 0.3), wide('seaside-house', 880, 280, 100, 0.3),
      round('palm', 40, 18, 0.75), wide('lido', 540, 180, 80, 0.55), round('beach-umbrella', 330, 14, 0.8), round('beach-umbrella', 760, 14, 0.8), round('palm', 1050, 18, 0.75),
    ],
  },
  capri: {
    sky: ['#3f9fe6', '#cdeefb'], horizon: '#2b7fc4',
    props: [
      round('faraglione', 330, 70, 0.1), round('faraglione', 520, 55, 0.12), round('faraglione', 730, 62, 0.1),
      wide('white-house', 120, 260, 90, 0.5), wide('clock-tower', 930, 96, 80, 0.5), round('lemon-tree', 350, 22, 0.8), round('cafe-table', 620, 20, 0.85), round('lemon-tree', 1060, 22, 0.8),
    ],
  },
  dublino: {
    sky: ['#8fa3b8', '#dfe5ea'], horizon: '#7a9a6c',
    props: [
      wide('georgian-house', 160, 360, 110, 0.3), wide('georgian-house', 920, 360, 110, 0.3), round('spire', 540, 18, 0.25),
      wide('pub', 330, 220, 100, 0.55), wide('city-bus', 760, 210, 70, 0.7), round('post-box', 520, 16, 0.85), round('tree', 40, 24, 0.75), round('tree', 1060, 24, 0.75),
    ],
  },
  amantea: {
    sky: ['#f08a5d', '#ffe0a3'], horizon: '#2f86b5',
    props: [
      wide('castle', 760, 420, 120, 0.2), round('sea-rock', 180, 55, 0.1), wide('portico-church', 480, 240, 90, 0.4),
      wide('old-house', 170, 210, 90, 0.55), round('watchtower', 990, 44, 0.55), wide('boat', 720, 160, 56, 0.8), round('fig-tree', 350, 22, 0.75), round('fish-crate', 560, 16, 0.88),
    ],
  },
  pazzano: {
    sky: ['#7fb4d8', '#eef3e2'], horizon: '#6d8a5b',
    props: [
      wide('rock-sanctuary', 540, 340, 140, 0.25), wide('mine-entrance', 170, 300, 120, 0.4), wide('stone-house', 900, 220, 90, 0.5),
      round('pine', 340, 22, 0.65), round('pine', 750, 22, 0.65), wide('mine-cart', 250, 84, 54, 0.85), round('iron-ore', 820, 30, 0.85), round('pine', 1070, 22, 0.75),
    ],
  },
};

/** Ogni mappa del gioco è anche un'arena. Senza uno sfondo su misura lo si compone coi suoi ostacoli. */
export const toArena = (map: MapDefinition): ArenaDefinition => ({ id: map.id, theme: map.theme, width: WIDTH, ...(backdrops[map.id] ?? improvise(map)) });

function improvise({ obstacles }: MapDefinition): Backdrop {
  const distinct = new Map<string, Obstacle>();
  for (const o of obstacles) if (!o.low && !distinct.has(o.sprite)) distinct.set(o.sprite, o);
  const chosen = [...distinct.values()].slice(0, 6);
  return {
    sky: ['#5fb2ea', '#e4f4fb'],
    horizon: '#7fa566',
    props: chosen.map((o, i) => ({ depth: i % 2 ? 0.75 : 0.35, obstacle: { ...o, x: ((i + 0.5) * WIDTH) / chosen.length, y: 0 } })),
  };
}
