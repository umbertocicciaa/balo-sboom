import type { AudioPort } from '../../application/ports';
import type { GameEvent } from '../../domain/model/events';

interface Tone {
  readonly from: number;
  readonly to: number;
  readonly duration: number;
  readonly volume: number;
  readonly wave: OscillatorType;
  /** Note successive, come rapporto sulla frequenza iniziale. */
  readonly melody?: readonly number[];
}

/** Effetti sintetizzati: nessun file audio da scaricare. */
const TONES: Partial<Record<GameEvent['type'], Tone>> = {
  shotFired: { from: 620, to: 240, duration: 0.07, volume: 0.05, wave: 'square' },
  zombieHit: { from: 190, to: 90, duration: 0.06, volume: 0.06, wave: 'triangle' },
  zombieKilled: { from: 260, to: 50, duration: 0.18, volume: 0.12, wave: 'sawtooth' },
  playerHit: { from: 170, to: 60, duration: 0.25, volume: 0.22, wave: 'sawtooth' },
  playerDied: { from: 440, to: 400, duration: 0.18, volume: 0.18, wave: 'triangle', melody: [1, 0.84, 0.67, 0.5] },
  abilityUsed: { from: 130, to: 900, duration: 0.3, volume: 0.16, wave: 'sawtooth' },
  characterChanged: { from: 440, to: 460, duration: 0.08, volume: 0.14, wave: 'triangle', melody: [1, 1.5] },
  chestOpened: { from: 520, to: 530, duration: 0.09, volume: 0.15, wave: 'triangle', melody: [1, 1.25, 1.5, 2] },
  perkBought: { from: 660, to: 670, duration: 0.08, volume: 0.15, wave: 'square', melody: [1, 1.33, 1, 1.33, 2] },
  purchaseDenied: { from: 160, to: 120, duration: 0.12, volume: 0.15, wave: 'square', melody: [1, 0.8] },
  waveStarted: { from: 200, to: 205, duration: 0.14, volume: 0.15, wave: 'square', melody: [1, 1, 1.5] },
  waveCleared: { from: 390, to: 395, duration: 0.1, volume: 0.14, wave: 'triangle', melody: [1, 1.33, 1.67] },
};
const MIN_GAP = 0.05;

export class WebAudio implements AudioPort {
  private context: AudioContext | undefined;
  private muted = false;
  private readonly lastPlayed = new Map<string, number>();

  constructor() {
    // I browser permettono l'audio solo dopo un gesto dell'utente.
    const unlock = (): void => {
      if (typeof AudioContext === 'undefined') return;
      this.context ??= new AudioContext();
      if (this.context.state !== 'running') void this.context.resume().catch(() => undefined);
    };
    for (const type of ['pointerup', 'keydown'] as const) addEventListener(type, unlock);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  handle(event: GameEvent): void {
    const tone = TONES[event.type];
    const { context } = this;
    if (!tone || !context || this.muted || context.state !== 'running') return;
    const now = context.currentTime;
    if (now - (this.lastPlayed.get(event.type) ?? -1) < MIN_GAP) return;
    this.lastPlayed.set(event.type, now);
    (tone.melody ?? [1]).forEach((ratio, i) => playNote(context, tone, ratio, now + i * tone.duration));
  }
}

function playNote(context: AudioContext, tone: Tone, ratio: number, start: number): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = tone.wave;
  oscillator.frequency.setValueAtTime(tone.from * ratio, start);
  oscillator.frequency.exponentialRampToValueAtTime(tone.to * ratio, start + tone.duration);
  gain.gain.setValueAtTime(tone.volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + tone.duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + tone.duration);
}
