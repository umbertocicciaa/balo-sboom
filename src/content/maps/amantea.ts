import type { MapDefinition } from '../../domain/survival/model/definitions';

/** Amantea: il castello e la torre sopra al borgo, il Parco della Grotta e la spiaggia sul Tirreno. */
export const amantea: MapDefinition = {
  id: 'amantea',
  name: 'Amantea',
  description: 'Castello, grotta e Tirreno.',
  theme: 'old-town',
  width: 2000,
  height: 1400,
  playerStart: { x: 1000, y: 700 },
  decorations: [{ shape: 'rect', x: 400, y: 700, width: 400, height: 1400, sprite: 'beach' }],
  obstacles: [
    { shape: 'rect', x: 110, y: 700, width: 220, height: 1400, sprite: 'sea-west', low: true },
    { shape: 'circle', x: 115, y: 330, radius: 55, sprite: 'sea-rock' },
    { shape: 'circle', x: 95, y: 980, radius: 45, sprite: 'sea-rock' },
    { shape: 'rect', x: 1500, y: 60, width: 420, height: 120, sprite: 'castle' },
    { shape: 'circle', x: 1760, y: 480, radius: 44, sprite: 'watchtower' },
    { shape: 'rect', x: 900, y: 300, width: 240, height: 90, sprite: 'portico-church' },
    { shape: 'rect', x: 1500, y: 760, width: 240, height: 110, sprite: 'cave-park' },
    { shape: 'rect', x: 780, y: 1000, width: 210, height: 90, sprite: 'old-house' },
    { shape: 'rect', x: 1250, y: 1080, width: 210, height: 90, sprite: 'old-house' },
    { shape: 'rect', x: 1700, y: 1120, width: 210, height: 90, sprite: 'old-house' },
    { shape: 'rect', x: 420, y: 420, width: 160, height: 56, sprite: 'boat' },
    { shape: 'rect', x: 430, y: 1020, width: 160, height: 56, sprite: 'boat' },
    { shape: 'circle', x: 330, y: 680, radius: 14, sprite: 'beach-umbrella' },
    { shape: 'circle', x: 470, y: 800, radius: 14, sprite: 'beach-umbrella' },
    { shape: 'circle', x: 660, y: 430, radius: 16, sprite: 'fish-crate' },
    { shape: 'circle', x: 560, y: 1200, radius: 16, sprite: 'fish-crate' },
    { shape: 'circle', x: 720, y: 660, radius: 22, sprite: 'fig-tree' },
    { shape: 'circle', x: 1250, y: 400, radius: 22, sprite: 'fig-tree' },
    { shape: 'circle', x: 1230, y: 800, radius: 22, sprite: 'fig-tree' },
    { shape: 'circle', x: 1850, y: 800, radius: 22, sprite: 'fig-tree' },
    { shape: 'circle', x: 1010, y: 1230, radius: 22, sprite: 'fig-tree' },
    { shape: 'circle', x: 1480, y: 1260, radius: 22, sprite: 'fig-tree' },
  ],
  chestSpots: [
    { x: 310, y: 150 }, { x: 310, y: 1250 }, { x: 1130, y: 150 }, { x: 1870, y: 250 }, { x: 1880, y: 1000 },
    { x: 1010, y: 1060 }, { x: 1720, y: 1310 }, { x: 1620, y: 580 }, { x: 570, y: 620 },
  ],
  perkSpots: [
    { x: 1000, y: 560 }, { x: 620, y: 230 }, { x: 1480, y: 370 }, { x: 600, y: 880 }, { x: 1480, y: 960 }, { x: 840, y: 1260 },
  ],
};
