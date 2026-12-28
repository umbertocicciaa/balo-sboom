import type { HudView } from '../../application/hud-view';
import { powerUpLabel } from '../../application/hud-view';
import type { SaveData, Screen, UiPort } from '../../application/ports';
import type { GameContent } from '../../domain/model/content';
import type { CharacterDefinition } from '../../domain/model/definitions';
import type { GameEvent } from '../../domain/model/events';
import { characterCard, characterDetails, mapCard, portrait } from './cards';
import { byId, el, setText } from './dom';

/** Cosa può chiedere l'utente. L'interfaccia non sa chi risponde. */
export interface UiActions {
  selectCharacter(id: string): void;
  selectMap(id: string): void;
  start(): void;
  pause(): void;
  resume(): void;
  openChooser(): void;
  quit(): void;
  toggleMute(): void;
}

const TOAST_MS = 1900;

export class DomUi implements UiPort {
  private readonly panels = {
    menu: byId('menu'),
    paused: byId('paused'),
    choosing: byId('choosing'),
    gameover: byId('gameover'),
  };
  private readonly hud = byId('hud');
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
  private readonly toast = byId('toast');
  private readonly cards: HTMLButtonElement[] = [];
  private current: Screen['name'] | undefined;
  private shownCharacter = '';
  private shownChips = '';
  private shownPerks = '';
  private shownOffer = '';
  private toastTimer = 0;

  constructor(private readonly content: GameContent, actions: UiActions) {
    for (const id of ['menu-characters', 'chooser-characters']) {
      byId(id).append(...content.characters.map((c) => this.register(characterCard(c, () => actions.selectCharacter(c.id)))));
    }
    byId('menu-maps').append(...content.maps.map((m) => this.register(mapCard(m, () => actions.selectMap(m.id)))));

    const onClick = (id: string, action: () => void): void => byId(id).addEventListener('click', action);
    onClick('play', () => actions.start());
    onClick('pause', () => actions.pause());
    onClick('swap', () => actions.openChooser());
    onClick('resume', () => actions.resume());
    onClick('chooser-back', () => actions.resume());
    onClick('retry', () => actions.start());
    for (const b of document.querySelectorAll('[data-action=quit]')) b.addEventListener('click', () => actions.quit());
    for (const b of document.querySelectorAll('[data-action=mute]')) b.addEventListener('click', () => actions.toggleMute());
  }

  show(screen: Screen, save: Readonly<SaveData>): void {
    for (const card of this.cards) card.setAttribute('aria-pressed', String(card.dataset.id === save.characterId || card.dataset.id === save.mapId));
    const chosen = this.content.characters.find((c) => c.id === save.characterId);
    if (chosen) byId('character-details').replaceChildren(...characterDetails(chosen));
    for (const b of document.querySelectorAll('[data-action=mute]')) {
      b.textContent = save.muted ? '🔇 Audio spento' : '🔊 Audio acceso';
    }
    setText(byId('best'), save.bestScore > 0 ? `Record: ${save.bestScore}` : 'Quante ondate riesci a superare?');
    if (screen.name === 'gameover') {
      const { score, wave, kills, time, isRecord } = screen.result;
      setText(byId('result-title'), isRecord ? 'Nuovo record!' : 'Ti hanno mangiato!');
      setText(byId('result-score'), String(score));
      setText(byId('result-details'), `Ondata ${wave} · ${kills} zombie · ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`);
    }
    if (screen.name === this.current) return;
    this.current = screen.name;
    document.body.dataset.screen = screen.name;
    for (const [name, panel] of Object.entries(this.panels)) panel.hidden = name !== screen.name;
    this.hud.hidden = screen.name === 'menu' || screen.name === 'gameover';
    this.hud.inert = screen.name !== 'playing';
    if (screen.name === 'menu') this.toast.hidden = true;
    // Il focus segue la schermata; in gioco lo si toglie, altrimenti lo spazio premerebbe l'ultimo pulsante.
    if (screen.name === 'playing') (document.activeElement as HTMLElement | null)?.blur();
    else this.panels[screen.name].querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }

  updateHud(hud: HudView): void {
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
    const chips = hud.powerUps.map((p) => `${p.icon} ${p.name} ${p.seconds}`).join('|');
    if (chips === this.shownChips) return;
    this.shownChips = chips;
    this.chips.replaceChildren(...hud.powerUps.map((p) => el('li', 'chip', `${p.icon} ${p.name.split(':')[0]} `, el('b', '', `${p.seconds}s`))));
  }

  handle(event: GameEvent, character: CharacterDefinition): void {
    switch (event.type) {
      case 'chestOpened':
        this.announce(`${event.powerUp.icon} ${powerUpLabel(event.powerUp, character)}`);
        break;
      case 'perkBought':
        this.announce(`${event.perk.icon} ${event.perk.name}`);
        break;
      case 'waveStarted':
        this.announce(event.boss ? `Ondata ${event.wave}: arriva il Re Zombie!` : `Ondata ${event.wave}`);
        break;
      case 'waveCleared':
        this.announce('Ondata superata!');
        break;
      default:
        break;
    }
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
    const key = offer ? `${offer.name}${offer.level}${offer.affordable}` : '';
    if (key === this.shownOffer) return;
    this.shownOffer = key;
    this.buy.hidden = !offer;
    if (!offer) return;
    this.buy.classList.toggle('affordable', offer.affordable);
    this.buy.replaceChildren(
      el('span', 'buy-name', `${offer.icon} ${offer.name}`),
      el('span', 'buy-effect', offer.level > 0 ? `Livello ${offer.level}: ${offer.effect}` : offer.effect),
      offer.cost === undefined ? el('strong', '', 'Al massimo') : el('strong', '', el('i', 'coin'), ` ${offer.cost} `, el('kbd', '', 'E')),
    );
  }

  private showCharacter(character: CharacterDefinition): void {
    this.shownCharacter = character.id;
    this.hud.dataset.character = character.id;
    this.swap.replaceChildren(portrait(character.sprite, 48));
    setText(byId('ability-icon'), character.ability.icon);
    this.ability.setAttribute('aria-label', `Abilità: ${character.ability.name}`);
  }

  private announce(text: string): void {
    this.toast.textContent = text;
    this.toast.hidden = false;
    // Riavvia l'animazione anche se il messaggio precedente è ancora visibile.
    this.toast.getAnimations().forEach((a) => {
      a.cancel();
      a.play();
    });
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => (this.toast.hidden = true), TOAST_MS);
  }

  private register(card: HTMLButtonElement): HTMLButtonElement {
    this.cards.push(card);
    return card;
  }
}
