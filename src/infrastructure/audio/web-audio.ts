import type { AudioPort } from '../../application/ports';

export interface Tone {
  readonly from: number;
  readonly to: number;
  readonly duration: number;
  readonly volume: number;
  readonly wave: OscillatorType;
  /** Note successive, come rapporto sulla frequenza iniziale. */
  readonly melody?: readonly number[];
}

const MIN_GAP = 0.05;

/** Effetti sintetizzati: nessun file audio da scaricare. */
export class WebAudio implements AudioPort {
  private context: AudioContext | undefined;
  private muted = false;
  private readonly lastPlayed = new Map<string, number>();

  /** `tones`: che suono fa ogni tipo di evento. */
  constructor(private readonly tones: Readonly<Record<string, Tone>>) {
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

  handle(event: { readonly type: string }): void {
    const tone = this.tones[event.type];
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
