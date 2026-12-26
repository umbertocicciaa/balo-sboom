import type { CharacterDefinition, MapDefinition } from '../../domain/model/definitions';
import { spriteById } from '../render/sprite-cache';
import { themes } from '../render/themes';
import { el } from './dom';

export function characterCard(character: CharacterDefinition, onSelect: () => void): HTMLButtonElement {
  const button = card(character.id, onSelect, portrait(character.sprite, 64), character.name, character.ammoName);
  button.classList.add('tile');
  return button;
}

/** Descrizione estesa del personaggio scelto, sotto alla griglia. */
export function characterDetails({ name, description, ability }: CharacterDefinition): Node[] {
  return [el('p', '', `${name}. ${description}`), el('p', '', `${ability.icon} ${ability.name}: ${ability.description}`)];
}

export function mapCard(map: MapDefinition, onSelect: () => void): HTMLButtonElement {
  return card(map.id, onSelect, minimap(map), map.name, map.description);
}

function card(id: string, onSelect: () => void, picture: HTMLCanvasElement, title: string, ...lines: string[]): HTMLButtonElement {
  const button = el('button', 'card', picture, el('span', 'card-text', el('strong', '', title), ...lines.map((l) => el('span', '', l))));
  button.type = 'button';
  button.dataset.id = id;
  button.addEventListener('click', onSelect);
  return button;
}

export function portrait(spriteId: string, size = 88): HTMLCanvasElement {
  const sprite = spriteById(spriteId);
  const { canvas, ctx } = picture(size, size);
  ctx.scale(size / (sprite.halfSize * 2), size / (sprite.halfSize * 2));
  ctx.translate(sprite.halfSize, sprite.halfSize + 3);
  sprite.paint(ctx, 0);
  return canvas;
}

function minimap(map: MapDefinition): HTMLCanvasElement {
  const width = 104;
  const { canvas, ctx } = picture(width, (width * map.height) / map.width);
  ctx.scale(width / map.width, width / map.width);
  ctx.fillStyle = themes[map.theme]?.ground ?? '#ccc';
  ctx.fillRect(0, 0, map.width, map.height);
  ctx.fillStyle = '#1d1a2b';
  for (const o of map.obstacles) {
    ctx.beginPath();
    if (o.shape === 'circle') ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
    else ctx.rect(o.x - o.width / 2, o.y - o.height / 2, o.width, o.height);
    ctx.fill();
  }
  return canvas;
}

function picture(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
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
