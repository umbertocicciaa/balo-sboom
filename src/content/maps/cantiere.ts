import type { MapDefinition } from '../../domain/model/definitions';

export const cantiere: MapDefinition = {
  id: 'cantiere',
  name: 'Il Cantiere',
  description: 'Muri a metà e mattoni ovunque: ottimo per i rimbalzi.',
  theme: 'dirt',
  width: 1800,
  height: 1400,
  playerStart: { x: 900, y: 700 },
  obstacles: [
    { shape: 'rect', x: 520, y: 380, width: 260, height: 44, sprite: 'bricks' },
    { shape: 'rect', x: 1300, y: 1010, width: 260, height: 44, sprite: 'bricks' },
    { shape: 'rect', x: 1390, y: 420, width: 48, height: 220, sprite: 'bricks' },
    { shape: 'rect', x: 400, y: 960, width: 48, height: 220, sprite: 'bricks' },
    { shape: 'rect', x: 900, y: 470, width: 90, height: 60, sprite: 'crate' },
    { shape: 'rect', x: 860, y: 960, width: 90, height: 60, sprite: 'crate' },
    { shape: 'rect', x: 1130, y: 230, width: 90, height: 60, sprite: 'crate' },
    { shape: 'rect', x: 650, y: 1190, width: 90, height: 60, sprite: 'crate' },
    { shape: 'circle', x: 640, y: 660, radius: 26, sprite: 'barrel' },
    { shape: 'circle', x: 1160, y: 740, radius: 26, sprite: 'barrel' },
    { shape: 'circle', x: 220, y: 600, radius: 26, sprite: 'barrel' },
    { shape: 'circle', x: 1600, y: 760, radius: 26, sprite: 'barrel' },
    { shape: 'circle', x: 1050, y: 1190, radius: 26, sprite: 'barrel' },
  ],
  chestSpots: [
    { x: 200, y: 200 }, { x: 900, y: 160 }, { x: 1620, y: 200 }, { x: 160, y: 960 },
    { x: 1640, y: 1220 }, { x: 900, y: 1260 }, { x: 240, y: 1260 }, { x: 1240, y: 520 }, { x: 560, y: 820 },
  ],
};
