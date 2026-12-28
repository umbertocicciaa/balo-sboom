import type { MapDefinition } from '../../domain/survival/model/definitions';

/** Capri: la Piazzetta con la torre dell'orologio, i limoni, la Grotta Azzurra e i Faraglioni. */
export const capri: MapDefinition = {
  id: 'capri',
  name: 'Capri',
  description: 'Piazzetta, limoni e Faraglioni.',
  theme: 'majolica',
  width: 1900,
  height: 1500,
  playerStart: { x: 950, y: 760 },
  obstacles: [
    { shape: 'rect', x: 1450, y: 1400, width: 900, height: 200, sprite: 'sea', low: true },
    { shape: 'circle', x: 1340, y: 1390, radius: 55, sprite: 'faraglione' },
    { shape: 'circle', x: 1510, y: 1400, radius: 70, sprite: 'faraglione' },
    { shape: 'circle', x: 1690, y: 1385, radius: 60, sprite: 'faraglione' },
    { shape: 'circle', x: 270, y: 1290, radius: 90, sprite: 'blue-grotto', low: true },
    { shape: 'rect', x: 950, y: 420, width: 96, height: 80, sprite: 'clock-tower' },
    { shape: 'circle', x: 750, y: 340, radius: 20, sprite: 'cafe-table' },
    { shape: 'circle', x: 750, y: 540, radius: 20, sprite: 'cafe-table' },
    { shape: 'circle', x: 1150, y: 340, radius: 20, sprite: 'cafe-table' },
    { shape: 'circle', x: 1150, y: 540, radius: 20, sprite: 'cafe-table' },
    { shape: 'rect', x: 400, y: 300, width: 260, height: 90, sprite: 'white-house' },
    { shape: 'rect', x: 1530, y: 300, width: 260, height: 90, sprite: 'white-house' },
    { shape: 'rect', x: 420, y: 850, width: 48, height: 240, sprite: 'flower-wall' },
    { shape: 'rect', x: 1330, y: 920, width: 260, height: 44, sprite: 'flower-wall' },
    { shape: 'circle', x: 640, y: 740, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 1270, y: 700, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 1660, y: 700, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 200, y: 560, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 700, y: 1180, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 1010, y: 1080, radius: 22, sprite: 'lemon-tree' },
    { shape: 'circle', x: 1720, y: 1080, radius: 22, sprite: 'lemon-tree' },
  ],
  chestSpots: [
    { x: 140, y: 140 }, { x: 950, y: 170 }, { x: 1770, y: 140 }, { x: 1500, y: 540 }, { x: 180, y: 820 },
    { x: 520, y: 1390 }, { x: 860, y: 1360 }, { x: 1480, y: 1130 }, { x: 600, y: 980 },
  ],
  perkSpots: [
    { x: 950, y: 620 }, { x: 560, y: 520 }, { x: 1370, y: 480 }, { x: 180, y: 1000 }, { x: 1520, y: 760 }, { x: 820, y: 1010 },
  ],
  weaponBoxSpot: { x: 1160, y: 1000 },
};
