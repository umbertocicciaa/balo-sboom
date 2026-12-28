import type { Picture, SetupOption } from '../../application/game-mode';
import type { Scenery } from '../../domain/scenery';
import { obstacleById, spriteById } from '../render/sprite-cache';
import { themeById } from '../render/themes';
import { el } from './dom';

/** Riquadro da premere con disegno, titolo e didascalie. */
export function card(id: string, picture: Picture, size: number, title: string, lines: readonly string[], onSelect: () => void): HTMLButtonElement {
  const button = el('button', 'card', paintPicture(picture, size), el('span', 'card-text', el('strong', '', title), ...lines.map((l) => el('span', '', l))));
  button.type = 'button';
  button.dataset.id = id;
  button.addEventListener('click', onSelect);
  return button;
}

/** La griglia di uno slot: la forma dipende da cosa mostrano le opzioni. */
export function optionGrid(options: readonly SetupOption[], onSelect: (id: string) => void): HTMLElement {
  const grid = el('div', `cards of-${options[0]?.picture.kind ?? 'icon'}`);
  grid.append(
    ...options.map((o) => {
      const button = card(o.id, o.picture, 64, o.name, [o.caption], () => onSelect(o.id));
      button.classList.add('tile');
      return button;
    }),
  );
  return grid;
}

function paintPicture(picture: Picture, size: number): HTMLElement {
  switch (picture.kind) {
    case 'sprite':
      return portrait(picture.id, size);
    case 'scenery':
      return minimap(picture.scenery);
    case 'icon': {
      const icon = el('span', 'card-icon', picture.text);
      icon.setAttribute('aria-hidden', 'true');
      return icon;
    }
  }
}

export function portrait(spriteId: string, size: number): HTMLCanvasElement {
  const sprite = spriteById(spriteId);
  const { canvas, ctx } = blank(size, size);
  ctx.scale(size / (sprite.halfSize * 2), size / (sprite.halfSize * 2));
  ctx.translate(sprite.halfSize, sprite.halfSize + 3);
  sprite.paint(ctx, 0);
  return canvas;
}

function minimap(map: Scenery): HTMLCanvasElement {
  const width = 112;
  const { canvas, ctx } = blank(width, (width * map.height) / map.width);
  ctx.scale(width / map.width, width / map.width);
  ctx.fillStyle = themeById(map.theme).ground;
  ctx.fillRect(0, 0, map.width, map.height);
  // Gli stessi disegni del gioco, in miniatura: l'anteprima è sempre fedele alla mappa.
  const flatFirst = [...map.obstacles].sort((p, q) => Number(!!obstacleById(q.sprite).flat) - Number(!!obstacleById(p.sprite).flat) || p.y - q.y);
  for (const o of [...(map.decorations ?? []), ...flatFirst]) {
    ctx.save();
    ctx.translate(o.x, o.y);
    if (o.shape === 'circle') obstacleById(o.sprite).paint(ctx, o.radius * 2, o.radius * 2);
    else obstacleById(o.sprite).paint(ctx, o.width, o.height);
    ctx.restore();
  }
  return canvas;
}

function blank(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 2);
  canvas.height = Math.round(height * 2);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  return { canvas, ctx };
}
