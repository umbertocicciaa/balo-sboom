import type { HudPort } from '../../../application/ports';
import type { CreatureView, MoveView, TeammateView, TurnsHudView } from '../../../application/turns/turns-hud-view';
import type { StatusId } from '../../../domain/turns/model/definitions';
import { portrait } from '../cards';
import { byId, el, setText } from '../dom';

const statusChips: Readonly<Record<StatusId, string>> = { dazed: '💫 Imbambolato', sticky: '🫠 Appiccicoso' };
const outlooks = { strong: ['▲', 'superefficace'], weak: ['▼', 'poco efficace'], normal: ['', ''] } as const;

/** Nome, tipi, vita e stato di chi è in campo. */
class CreatureCard {
  private readonly name = el('strong', 'creature-name');
  private readonly types = el('span', 'creature-types');
  private readonly bar = el('i', 'creature-hp');
  private readonly numbers = el('span', 'creature-numbers');
  private readonly status = el('span', 'creature-status');
  private readonly standing = el('span', 'creature-standing');
  private shownName = '';

  constructor(private readonly root: HTMLElement) {
    root.append(el('div', 'creature-row', this.name, this.types), el('div', 'creature-life', this.bar), el('div', 'creature-row', this.standing, this.status, this.numbers));
  }

  update(view: CreatureView | undefined): void {
    this.root.hidden = !view;
    if (!view) return;
    const ratio = view.hp / view.maxHp;
    if (view.name !== this.shownName) {
      this.shownName = view.name;
      setText(this.name, view.name);
      this.types.replaceChildren(...view.types.map((t) => typeBadge(t)));
    }
    this.bar.style.transform = `scaleX(${ratio.toFixed(3)})`;
    this.bar.dataset.level = ratio > 0.5 ? 'high' : ratio > 0.2 ? 'mid' : 'low';
    setText(this.numbers, `${view.hp}/${view.maxHp}`);
    setText(this.status, view.status ? statusChips[view.status] : '');
    setText(this.standing, view.standing.map((up) => (up ? '●' : '○')).join(''));
    labelled(this.standing, `In piedi: ${view.standing.filter(Boolean).length} su ${view.standing.length}`);
  }
}

export class TurnsHud implements HudPort<TurnsHudView> {
  private readonly foe = new CreatureCard(byId('turns-foe'));
  private readonly mine = new CreatureCard(byId('turns-mine'));
  private readonly message = byId('turns-message');
  private readonly moves = byId('turns-moves');
  private readonly team = byId('turns-team');
  private shownMoves = '';
  private shownTeam = '';

  announce(text: string): void {
    setText(this.message, text);
  }

  update({ foe, mine, moves, team, prompt }: TurnsHudView): void {
    this.foe.update(foe);
    this.mine.update(mine);
    if (prompt) setText(this.message, prompt);
    this.showMoves(moves);
    this.showTeam(team);
  }

  private showMoves(moves: readonly MoveView[]): void {
    const key = moves.map((m) => `${m.name}${m.uses}${m.outlook}${m.enabled}`).join();
    if (key === this.shownMoves) return;
    this.shownMoves = key;
    this.moves.replaceChildren(
      ...moves.map((m, i) => {
        const [mark, meaning] = outlooks[m.outlook ?? 'normal'];
        const button = el(
          'button', 'move',
          el('strong', '', m.name),
          el('span', 'move-info', `${m.type.icon} ${m.type.name}`, ...(mark ? [labelled(el('b', `outlook-${m.outlook}`, mark), meaning)] : []), el('span', 'move-uses', `${m.uses}/${m.maxUses}`)),
          el('span', 'move-text', m.description),
        );
        button.type = 'button';
        button.dataset.move = String(i);
        button.disabled = !m.enabled;
        button.style.setProperty('--type', m.type.color);
        return button;
      }),
    );
  }

  private showTeam(team: readonly TeammateView[]): void {
    const key = team.map((t) => `${t.name}${t.hp}${t.active}${t.enabled}`).join();
    if (key === this.shownTeam) return;
    this.shownTeam = key;
    this.team.replaceChildren(
      ...team.map((t, i) => {
        const life = el('i', 'mate-hp');
        life.style.transform = `scaleX(${t.hp.toFixed(3)})`;
        const button = el('button', 'mate', portrait(t.sprite, 40), el('span', 'mate-life', life));
        button.type = 'button';
        button.dataset.enter = String(i);
        button.disabled = !t.enabled;
        button.classList.toggle('active', t.active);
        button.classList.toggle('down', t.hp <= 0);
        button.setAttribute('aria-label', `${t.name}, ${t.hp <= 0 ? 'fuori combattimento' : t.active ? 'in campo' : `manda in campo, vita ${Math.round(t.hp * 100)}%`}`);
        return button;
      }),
    );
  }
}

function typeBadge({ name, icon, color }: CreatureView['types'][number]): HTMLElement {
  const badge = el('span', 'type-badge', icon);
  badge.style.background = color;
  return labelled(badge, name);
}

/** Dà un nome a un simbolo, per chi usa un lettore di schermo. */
function labelled(element: HTMLElement, name: string): HTMLElement {
  element.setAttribute('role', 'img');
  element.setAttribute('aria-label', name);
  return element;
}
