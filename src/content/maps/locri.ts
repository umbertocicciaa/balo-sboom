import type { MapDefinition } from '../../domain/survival/model/definitions';

/** Il parco archeologico di Locri Epizefiri: tempio, teatro greco e ulivi. */
export const locri: MapDefinition = {
  id: 'locri',
  name: 'Locri',
  description: 'Tempio, teatro greco e ulivi.',
  theme: 'archaeological',
  width: 1900,
  height: 1400,
  playerStart: { x: 950, y: 760 },
  decorations: [
    { shape: 'rect', x: 950, y: 360, width: 600, height: 300, sprite: 'mosaic' },
    { shape: 'rect', x: 1560, y: 1180, width: 420, height: 230, sprite: 'greek-theatre' },
  ],
  obstacles: [
    { shape: 'circle', x: 710, y: 260, radius: 22, sprite: 'column' },
    { shape: 'circle', x: 870, y: 260, radius: 22, sprite: 'column' },
    { shape: 'circle', x: 1030, y: 260, radius: 22, sprite: 'broken-column' },
    { shape: 'circle', x: 1190, y: 260, radius: 22, sprite: 'column' },
    { shape: 'circle', x: 710, y: 460, radius: 22, sprite: 'column' },
    { shape: 'circle', x: 870, y: 460, radius: 22, sprite: 'broken-column' },
    { shape: 'circle', x: 1030, y: 460, radius: 22, sprite: 'column' },
    { shape: 'circle', x: 1190, y: 460, radius: 22, sprite: 'broken-column' },
    { shape: 'rect', x: 380, y: 700, width: 240, height: 40, sprite: 'ruin-wall' },
    { shape: 'rect', x: 1520, y: 640, width: 44, height: 220, sprite: 'ruin-wall' },
    { shape: 'rect', x: 640, y: 1080, width: 44, height: 200, sprite: 'ruin-wall' },
    { shape: 'rect', x: 1200, y: 1080, width: 220, height: 40, sprite: 'ruin-wall' },
    { shape: 'circle', x: 240, y: 330, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 480, y: 440, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 1650, y: 300, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 1700, y: 880, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 300, y: 1180, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 900, y: 1220, radius: 22, sprite: 'olive-tree' },
    { shape: 'circle', x: 740, y: 780, radius: 16, sprite: 'amphora' },
    { shape: 'circle', x: 1190, y: 800, radius: 16, sprite: 'amphora' },
  ],
  chestSpots: [
    { x: 180, y: 160 }, { x: 950, y: 360 }, { x: 1740, y: 150 }, { x: 160, y: 900 }, { x: 1560, y: 1190 },
    { x: 480, y: 1280 }, { x: 1060, y: 1290 }, { x: 1340, y: 860 }, { x: 450, y: 900 },
  ],
  perkSpots: [
    { x: 950, y: 610 }, { x: 560, y: 250 }, { x: 1370, y: 300 }, { x: 200, y: 540 }, { x: 780, y: 1060 }, { x: 1780, y: 1060 },
  ],
  weaponBoxSpot: { x: 600, y: 600 },
};
