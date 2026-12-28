import type { HudPort } from '../../../application/ports';
import type { HudView, OfferView } from '../../../application/survival/hud-view';
import type { CharacterDefinition } from '../../../domain/survival/model/definitions';
import { portrait } from '../cards';
import { byId, el, setText } from '../dom';
import type { Toast } from '../toast';

export class SurvivalHud implements HudPort<HudView> {
  private readonly root = byId('hud');
  private readonly hpBar = byId('hp-bar');
  private readonly hpText = byId('hp-text');
  private readonly waveText = byId('wave');
  private readonly scoreText = byId('score');
  private readonly chips = byId('power-ups');
  private readonly ability = byId<HTMLButtonElement>('ability');
  private readonly coins = byId('coins');
  private readonly perks = byId('perks');
  private readonly buy = byId<HTMLButtonElement>('buy');
  private readonly swap = byId<HTMLButtonElement>('swap');
  private shownCharacter = '';
  private shownChips = '';
  private shownPerks = '';
  private shownOffer = '';

  constructor(private readonly toast: Toast) {}

  announce(text: string): void {
    this.toast.show(text);
  }

  update(hud: HudView): void {
    this.hpBar.style.transform = `scaleX(${hud.hp / hud.maxHp})`;
    setText(this.hpText, `${hud.hp}/${hud.maxHp}`);
    setText(this.waveText, `Ondata ${Math.max(1, hud.wave)}`);
    setText(this.scoreText, String(hud.score));
    setText(this.coins, String(hud.coins));
    this.showPerks(hud.perks);
    this.showOffer(hud.offer);
    this.ability.style.setProperty('--cooldown', hud.abilityCooldown.toFixed(2));
    this.ability.classList.toggle('ready', hud.abilityCooldown === 0);
    if (hud.character.id !== this.shownCharacter) this.showCharacter(hud.character);
    const chips = [hud.weapon?.name, ...hud.powerUps.map((p) => `${p.icon} ${p.name} ${p.seconds}`)].join('|');
    if (chips === this.shownChips) return;
    this.shownChips = chips;
    const weapon = hud.weapon ? [el('li', 'chip chip-weapon', `${hud.weapon.icon} ${hud.weapon.name}`)] : [];
    this.chips.replaceChildren(...weapon, ...hud.powerUps.map((p) => el('li', 'chip', `${p.icon} ${p.name.split(':')[0]} `, el('b', '', `${p.seconds}s`))));
  }

  private showPerks(perks: HudView['perks']): void {
    const key = perks.map((p) => `${p.icon}${p.level}`).join();
    if (key === this.shownPerks) return;
    this.shownPerks = key;
    this.perks.replaceChildren(
      ...perks.map((p) => {
        const item = el('li', 'perk', p.icon, el('b', '', String(p.level)));
        item.setAttribute('aria-label', `${p.name}, livello ${p.level}`);
        return item;
      }),
    );
  }

  private showOffer(offer: HudView['offer']): void {
    const key = offer ? `${offer.name}${offer.level}${offer.affordable}${offer.action}` : '';
    if (key === this.shownOffer) return;
    this.shownOffer = key;
    this.buy.hidden = !offer;
    if (!offer) return;
    this.buy.classList.toggle('affordable', offer.affordable);
    this.buy.replaceChildren(
      el('span', 'buy-name', `${offer.icon} ${offer.name}`),
      el('span', 'buy-effect', offer.level > 0 ? `Livello ${offer.level}: ${offer.effect}` : offer.effect),
      priceTag(offer),
    );
  }

  private showCharacter(character: CharacterDefinition): void {
    this.shownCharacter = character.id;
    this.root.dataset.character = character.id;
    this.swap.replaceChildren(portrait(character.sprite, 48));
    setText(byId('ability-icon'), character.ability.icon);
    this.ability.setAttribute('aria-label', `Abilità: ${character.ability.name}`);
  }
}

function priceTag({ action, cost, affordable }: OfferView): HTMLElement {
  if (action) return el('strong', '', `${action} `, ...(affordable ? [el('kbd', '', 'E')] : []));
  return cost === undefined ? el('strong', '', 'Al massimo') : el('strong', '', el('i', 'coin'), ` ${cost} `, el('kbd', '', 'E'));
}
