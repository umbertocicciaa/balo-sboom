import '@fontsource/lilita-one/latin-400.css';
import './style.css';
import { GameApp } from './application/game-app';
import { FightMode } from './application/fight/fight-mode';
import { TurnsMode } from './application/turns/turns-mode';
import { SurvivalMode } from './application/survival/survival-mode';
import { content } from './content';
import { fightContent } from './content/fight';
import { turnContent } from './content/turns';
import { idleFightIntent } from './domain/fight/model/intent';
import { idleIntent } from './domain/survival/model/entities';
import { fightTones } from './infrastructure/audio/fight/tones';
import { survivalTones } from './infrastructure/audio/survival/tones';
import { turnsTones } from './infrastructure/audio/turns/tones';
import { WebAudio } from './infrastructure/audio/web-audio';
import { CompositeInput } from './infrastructure/input/composite';
import { FightKeyboardInput } from './infrastructure/input/fight/keyboard';
import { FightTouchInput } from './infrastructure/input/fight/touch';
import { KeyboardMouseInput } from './infrastructure/input/survival/keyboard-mouse';
import { TouchInput } from './infrastructure/input/survival/touch';
import { TurnsMenuInput } from './infrastructure/input/turns/menu';
import { FightRenderer } from './infrastructure/render/fight/fight-renderer';
import { CanvasSurface } from './infrastructure/render/surface';
import { SurvivalRenderer } from './infrastructure/render/survival/survival-renderer';
import { TurnsRenderer } from './infrastructure/render/turns/turns-renderer';
import { LocalSaveStorage } from './infrastructure/storage/local-storage';
import { byId } from './infrastructure/ui/dom';
import { DomUi } from './infrastructure/ui/dom-ui';
import { FightHud } from './infrastructure/ui/fight/fight-hud';
import { SurvivalHud } from './infrastructure/ui/survival/survival-hud';
import { TurnsHud } from './infrastructure/ui/turns/turns-hud';
import { Toast } from './infrastructure/ui/toast';

/* Composition root: l'unico file che conosce tutte le implementazioni concrete e le collega. */

const canvas = byId<HTMLCanvasElement>('game');
const surface = new CanvasSurface(canvas);
const toast = new Toast();
const audio = new WebAudio({ ...survivalTones, ...fightTones, ...turnsTones });
const createSeed = (): number => Math.floor(Math.random() * 2 ** 32);

function survival(): SurvivalMode {
  const renderer = new SurvivalRenderer(surface);
  const input = new CompositeInput(idleIntent, [
    new KeyboardMouseInput(canvas, () => renderer.playerOnScreen()),
    new TouchInput(canvas, byId('sticks'), byId('ability'), byId('buy')),
  ]);
  return new SurvivalMode({ content, renderer, input, hud: new SurvivalHud(toast), audio, createSeed });
}

function fight(): FightMode {
  const input = new CompositeInput(idleFightIntent, [new FightTouchInput(canvas, byId('sticks'), byId('fight-pad')), new FightKeyboardInput()]);
  return new FightMode({ content: fightContent, renderer: new FightRenderer(surface), input, hud: new FightHud(toast), audio, createSeed });
}

function turns(): TurnsMode {
  const input = new TurnsMenuInput(canvas, byId('turns-panel'));
  return new TurnsMode({ content: turnContent, renderer: new TurnsRenderer(surface), input, hud: new TurnsHud(), audio, createSeed });
}

const app: GameApp = new GameApp({
  // L'ordine è quello mostrato nella home.
  modes: [survival(), fight(), turns()],
  audio,
  storage: new LocalSaveStorage(() => localStorage),
  ui: new DomUi(toast, {
    openMode: (id) => app.openMode(id),
    choose: (slotId, optionId) => app.choose(slotId, optionId),
    start: () => app.startMatch(),
    pause: () => app.pause(),
    resume: () => app.resume(),
    openChooser: () => app.openChooser(),
    quit: () => app.quitToSetup(),
    home: () => app.goHome(),
    toggleMute: () => app.toggleMute(),
  }),
  scheduler: { request: (cb) => requestAnimationFrame(cb), cancel: (handle) => cancelAnimationFrame(handle) },
});

addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const playing = app.currentScreen === 'playing';
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (playing) app.pause();
    else if (app.currentScreen === 'setup') app.goHome();
    else app.resume();
  } else if (playing && e.code === 'KeyC') {
    app.openChooser();
  } else if (playing && /^Digit[0-9]$/.test(e.code)) {
    // Come sulla tastiera: 1, 2, ... 9 e poi 0 per il decimo.
    app.quickSwap((Number(e.code.slice(5)) + 9) % 10);
  } else if (playing && (e.code === 'Space' || e.code.startsWith('Arrow'))) {
    e.preventDefault();
  }
});

// Notifica, chiamata o cambio scheda: il gioco si ferma da solo e smette di consumare.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) app.pause();
});
new ResizeObserver(() => {
  surface.resize();
  app.redraw();
}).observe(canvas);
// iOS: niente zoom con due dita né menu contestuale durante il gioco.
for (const type of ['gesturestart', 'contextmenu']) document.addEventListener(type, (e) => e.preventDefault());

app.boot();
