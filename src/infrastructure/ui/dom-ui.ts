import type { GameMode, SetupSlot } from '../../application/game-mode';
import type { AppView, Screen, UiPort } from '../../application/ports';
import { card, optionGrid } from './cards';
import { byId, el, setText } from './dom';
import type { Toast } from './toast';

/** Cosa può chiedere l'utente. L'interfaccia non sa chi risponde. */
export interface UiActions {
  openMode(id: string): void;
  choose(slotId: string, optionId: string): void;
  start(): void;
  pause(): void;
  resume(): void;
  openChooser(): void;
  quit(): void;
  home(): void;
  toggleMute(): void;
}

/** I pulsanti di `index.html` dicono cosa fanno con `data-action`. */
type ButtonAction = Exclude<keyof UiActions, 'openMode' | 'choose'>;

/** Menu e finestre, costruiti da ciò che ogni modalità dichiara: nessuna modalità è nominata qui. */
export class DomUi implements UiPort {
  private readonly panels = {
    home: byId('home'),
    setup: byId('setup'),
    paused: byId('paused'),
    choosing: byId('choosing'),
    gameover: byId('gameover'),
  };
  private readonly huds = [...document.querySelectorAll<HTMLElement>('[data-hud]')];
  private current: Screen['name'] | undefined;
  private shownMode: GameMode | undefined;

  constructor(private readonly toast: Toast, private readonly actions: UiActions) {
    for (const button of document.querySelectorAll<HTMLElement>('[data-action]')) {
      button.addEventListener('click', () => actions[button.dataset.action as ButtonAction]());
    }
  }

  show(view: AppView): void {
    const { screen, mode, muted } = view;
    this.showModes(view);
    if (mode !== this.shownMode) this.buildSetup(mode);
    this.showSelection(view);
    for (const b of document.querySelectorAll('[data-action=toggleMute]')) b.textContent = muted ? '🔇 Audio spento' : '🔊 Audio acceso';
    if (screen.name === 'gameover') {
      setText(byId('result-title'), screen.result.title);
      setText(byId('result-score'), screen.result.headline);
      setText(byId('result-details'), screen.result.details);
      byId('result-record').hidden = !screen.isRecord;
    }
    if (screen.name !== this.current) this.switchTo(screen.name, mode);
  }

  private switchTo(name: Screen['name'], mode: GameMode): void {
    this.current = name;
    document.body.dataset.screen = name;
    for (const [id, panel] of Object.entries(this.panels)) panel.hidden = id !== name;
    const inMatch = name === 'playing' || name === 'paused' || name === 'choosing';
    for (const hud of this.huds) {
      hud.hidden = !inMatch || hud.dataset.hud !== mode.id;
      hud.inert = name !== 'playing';
    }
    if (!inMatch) this.toast.hide();
    if (name === 'setup') this.panels.setup.scrollTop = 0;
    // Il focus segue la schermata; in gioco lo si toglie, altrimenti lo spazio premerebbe l'ultimo pulsante.
    if (name === 'playing') (document.activeElement as HTMLElement | null)?.blur();
    else this.panels[name].querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }

  private showModes({ modes, records }: AppView): void {
    const list = byId('modes');
    if (list.childElementCount === 0) {
      list.append(...modes.map((m) => card(m.id, m.picture, 96, m.name, [m.description, ''], () => this.actions.openMode(m.id))));
    }
    modes.forEach((m, i) => setText(list.children[i]!.querySelector('.card-text > :last-child')!, m.describeRecord(records[m.id] ?? 0)));
  }

  private buildSetup(mode: GameMode): void {
    this.shownMode = mode;
    setText(byId('setup-title'), mode.name);
    setText(byId('help-touch'), mode.help.touch);
    setText(byId('help-keys'), mode.help.keys);
    byId('slots').replaceChildren(...mode.slots.map((slot) => this.slotSection(slot)));
    const swap = mode.slots.find((s) => s.id === mode.swapSlot);
    const chooser = byId('chooser');
    chooser.replaceChildren(...(swap ? [this.grid(swap)] : []));
  }

  private slotSection(slot: SetupSlot): HTMLElement {
    const title = el('h3', '', slot.title);
    title.id = `slot-${slot.id}`;
    const section = el('section', 'slot', title, this.grid(slot));
    section.setAttribute('aria-labelledby', title.id);
    if (slot.options.some((o) => o.details)) {
      const details = el('div', 'details');
      details.setAttribute('aria-live', 'polite');
      section.append(details);
    }
    return section;
  }

  private grid(slot: SetupSlot): HTMLElement {
    const grid = optionGrid(slot.options, (id) => this.actions.choose(slot.id, id));
    grid.dataset.slot = slot.id;
    return grid;
  }

  private showSelection({ mode, selection, records }: AppView): void {
    setText(byId('best'), mode.describeRecord(records[mode.id] ?? 0));
    for (const slot of mode.slots) {
      const chosen = slot.options.find((o) => o.id === selection[slot.id]);
      for (const grid of document.querySelectorAll(`[data-slot=${slot.id}]`)) {
        for (const option of grid.children) option.setAttribute('aria-pressed', String((option as HTMLElement).dataset.id === chosen?.id));
        grid.parentElement?.querySelector('.details')?.replaceChildren(...(chosen?.details ?? []).map((text) => el('p', '', text)));
      }
    }
  }
}
