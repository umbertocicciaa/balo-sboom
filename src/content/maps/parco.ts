import type { MapDefinition } from '../../domain/model/definitions';

export const parco: MapDefinition = {
  id: 'parco',
  name: 'Il Parco',
  description: 'Alberi e laghetti: più spazio per scappare.',
  theme: 'grass',
  width: 2000,
  height: 1500,
  playerStart: { x: 1000, y: 750 },
  obstacles: [
    { shape: 'circle', x: 620, y: 500, radius: 110, sprite: 'pond' },
    { shape: 'circle', x: 1430, y: 1010, radius: 110, sprite: 'pond' },
    { shape: 'circle', x: 1000, y: 380, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1330, y: 520, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1610, y: 330, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1750, y: 700, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 290, y: 240, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 270, y: 780, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 640, y: 960, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 420, y: 1230, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1010, y: 1180, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1740, y: 1270, radius: 24, sprite: 'tree' },
    { shape: 'rect', x: 1000, y: 930, width: 130, height: 34, sprite: 'bench' },
    { shape: 'rect', x: 1180, y: 190, width: 130, height: 34, sprite: 'bench' },
  ],
  chestSpots: [
    { x: 180, y: 420 }, { x: 820, y: 180 }, { x: 1820, y: 200 }, { x: 1560, y: 720 },
    { x: 1830, y: 1080 }, { x: 1230, y: 1340 }, { x: 760, y: 1330 }, { x: 180, y: 1300 }, { x: 430, y: 860 },
  ],
};
