import type { MapDefinition } from '../../domain/survival/model/definitions';

/** Dublino: il Liffey con i suoi ponti, case georgiane, pub, lo Spire e un parco. */
export const dublino: MapDefinition = {
  id: 'dublino',
  name: 'Dublino',
  description: 'Pub, ponti sul Liffey e bus gialli.',
  theme: 'cobblestone',
  width: 2000,
  height: 1500,
  playerStart: { x: 1000, y: 560 },
  decorations: [
    { shape: 'rect', x: 1000, y: 1240, width: 900, height: 400, sprite: 'lawn' },
    { shape: 'rect', x: 465, y: 850, width: 170, height: 190, sprite: 'bridge' },
    { shape: 'rect', x: 1000, y: 850, width: 170, height: 190, sprite: 'bridge' },
    { shape: 'rect', x: 1535, y: 850, width: 170, height: 190, sprite: 'bridge' },
  ],
  obstacles: [
    { shape: 'rect', x: 190, y: 850, width: 380, height: 150, sprite: 'river', low: true },
    { shape: 'rect', x: 732.5, y: 850, width: 365, height: 150, sprite: 'river', low: true },
    { shape: 'rect', x: 1267.5, y: 850, width: 365, height: 150, sprite: 'river', low: true },
    { shape: 'rect', x: 1810, y: 850, width: 380, height: 150, sprite: 'river', low: true },
    { shape: 'rect', x: 330, y: 55, width: 360, height: 110, sprite: 'georgian-house' },
    { shape: 'rect', x: 1000, y: 55, width: 360, height: 110, sprite: 'georgian-house' },
    { shape: 'rect', x: 1670, y: 55, width: 360, height: 110, sprite: 'georgian-house' },
    { shape: 'rect', x: 440, y: 450, width: 220, height: 100, sprite: 'pub' },
    { shape: 'rect', x: 1560, y: 450, width: 220, height: 100, sprite: 'pub' },
    { shape: 'circle', x: 1000, y: 340, radius: 18, sprite: 'spire' },
    { shape: 'circle', x: 720, y: 640, radius: 16, sprite: 'post-box' },
    { shape: 'circle', x: 1280, y: 640, radius: 16, sprite: 'post-box' },
    { shape: 'rect', x: 310, y: 1190, width: 210, height: 70, sprite: 'city-bus' },
    { shape: 'rect', x: 1690, y: 1230, width: 210, height: 70, sprite: 'city-bus' },
    { shape: 'circle', x: 690, y: 1130, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1310, y: 1130, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 720, y: 1350, radius: 24, sprite: 'tree' },
    { shape: 'circle', x: 1280, y: 1350, radius: 24, sprite: 'tree' },
    { shape: 'rect', x: 1000, y: 1140, width: 130, height: 34, sprite: 'bench' },
  ],
  chestSpots: [
    { x: 110, y: 260 }, { x: 670, y: 250 }, { x: 1330, y: 250 }, { x: 1890, y: 640 }, { x: 110, y: 660 },
    { x: 110, y: 1400 }, { x: 1000, y: 1280 }, { x: 1890, y: 1400 }, { x: 480, y: 1040 },
  ],
  perkSpots: [
    { x: 1000, y: 680 }, { x: 200, y: 420 }, { x: 1800, y: 420 }, { x: 680, y: 1010 }, { x: 1870, y: 1080 }, { x: 500, y: 1400 },
  ],
  weaponBoxSpot: { x: 1400, y: 1000 },
};
