import '@fontsource/lilita-one/latin-400.css';
import './style.css';
import { GameApp } from './application/game-app';
import { content } from './content';
import { WebAudio } from './infrastructure/audio/web-audio';
import { CompositeInput } from './infrastructure/input/composite';
import { KeyboardMouseInput } from './infrastructure/input/keyboard-mouse';
import { TouchInput } from './infrastructure/input/touch';
import { CanvasRenderer } from './infrastructure/render/canvas-renderer';
import { LocalSaveStorage } from './infrastructure/storage/local-storage';
import { byId } from './infrastructure/ui/dom';
import { DomUi } from './infrastructure/ui/dom-ui';

/* Composition root: l'unico file che conosce tutte le implementazioni concrete e le collega. */

const canvas = byId<HTMLCanvasElement>('game');
const renderer = new CanvasRenderer(canvas);

const app: GameApp = new GameApp({
  content,
  renderer,
  input: new CompositeInput([
    new KeyboardMouseInput(canvas, () => renderer.playerOnScreen()),
    new TouchInput(canvas, byId('sticks'), byId('ability'), byId('buy')),
  ]),
  audio: new WebAudio(),
  storage: new LocalSaveStorage(() => localStorage),
  ui: new DomUi(content, {
    selectCharacter: (id) => app.selectCharacter(id),
    selectMap: (id) => app.selectMap(id),
    start: () => app.startMatch(),
    pause: () => app.pause(),
    resume: () => app.resume(),
    openChooser: () => app.openCharacterChooser(),
    quit: () => app.quitToMenu(),
    toggleMute: () => app.toggleMute(),
  }),
  scheduler: { request: (cb) => requestAnimationFrame(cb), cancel: (handle) => cancelAnimationFrame(handle) },
  createSeed: () => Math.floor(Math.random() * 2 ** 32),
});

addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const playing = app.currentScreen === 'playing';
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (playing) app.pause();
    else app.resume();
  } else if (playing && e.code === 'KeyC') {
    app.openCharacterChooser();
  } else if (playing && /^Digit[0-9]$/.test(e.code)) {
    // Come sulla tastiera: 1, 2, ... 9 e poi 0 per il decimo.
    const character = content.characters[(Number(e.code.slice(5)) + 9) % 10];
    if (character) app.selectCharacter(character.id);
  } else if (playing && (e.code === 'Space' || e.code.startsWith('Arrow'))) {
    e.preventDefault();
  }
});

// Notifica, chiamata o cambio scheda: il gioco si ferma da solo e smette di consumare.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) app.pause();
});
new ResizeObserver(() => {
  renderer.resize();
  app.redraw();
}).observe(canvas);
// iOS: niente zoom con due dita né menu contestuale durante il gioco.
for (const type of ['gesturestart', 'contextmenu']) document.addEventListener(type, (e) => e.preventDefault());

app.boot();
