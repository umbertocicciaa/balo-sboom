import type { FightHudView, FighterView } from '../../../application/fight/fight-hud-view';
import type { HudPort } from '../../../application/ports';
import { portrait } from '../cards';
import { byId, el, setText } from '../dom';
import type { Toast } from '../toast';

/** Vita, energia, round vinti e combo di un lottatore. */
class Corner {
  private readonly portrait = el('div', 'corner-portrait');
  private readonly name = el('strong', 'corner-name');
  private readonly hp = el('i', 'corner-hp');
  /** La vita appena persa, che si consuma in ritardo. */
  private readonly ghost = el('i', 'corner-ghost');
  private readonly energy = el('i', 'corner-energy');
  private readonly wins = el('span', 'corner-wins');
  private readonly combo = el('b', 'corner-combo');
  private sprite = '';

  constructor(root: HTMLElement) {
    root.append(
      this.portrait,
      el('div', 'corner-bars', this.name, el('div', 'corner-life', this.ghost, this.hp), el('div', 'corner-row', el('div', 'corner-power', this.energy), this.wins)),
      this.combo,
    );
  }

  update(view: FighterView, roundsToWin: number): void {
    if (view.sprite !== this.sprite) {
      this.sprite = view.sprite;
      this.portrait.replaceChildren(portrait(view.sprite, 46));
      setText(this.name, view.name);
    }
    this.hp.style.transform = this.ghost.style.transform = `scaleX(${view.hp.toFixed(3)})`;
    this.energy.style.transform = `scaleX(${view.energy.toFixed(2)})`;
    this.energy.classList.toggle('full', view.energy >= 1);
    setText(this.wins, '●'.repeat(view.wins) + '○'.repeat(Math.max(0, roundsToWin - view.wins)));
    this.wins.setAttribute('aria-label', `Round vinti: ${view.wins}`);
    this.combo.hidden = view.combo === 0;
    if (view.combo > 0) setText(this.combo, `${view.combo} colpi!`);
  }
}

export class FightHud implements HudPort<FightHudView> {
  private readonly corners = [new Corner(byId('corner-left')), new Corner(byId('corner-right'))] as const;
  private readonly timer = byId('fight-timer');
  private readonly special = byId('fight-pad').querySelector('[data-command=special]')!;
  private readonly finisher = byId('fight-pad').querySelector('[data-command=super]')!;

  constructor(private readonly toast: Toast) {}

  announce(text: string): void {
    this.toast.show(text);
  }

  update({ fighters, roundsToWin, seconds, canSpecial, canSuper }: FightHudView): void {
    this.corners.forEach((corner, side) => corner.update(fighters[side]!, roundsToWin));
    setText(this.timer, String(seconds));
    this.special.classList.toggle('ready', canSpecial);
    this.finisher.classList.toggle('ready', canSuper);
  }
}
