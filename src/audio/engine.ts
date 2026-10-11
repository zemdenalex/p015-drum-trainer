// Общий AudioContext, синтез звуков клика и «голосов» рук.
/** Synthesised metronome sounds. Recorded samples use their own ids (see data/samples.ts). */
export const SYNTH_SOUNDS = ['click', 'wood', 'hat', 'beep', 'cowbell', 'clave', 'rim', 'stick', 'block', 'kick', 'tri'] as const;
export type SynthSound = (typeof SYNTH_SOUNDS)[number];
/** Any sound id: a synth id or a sample id. */
export type ClickSound = string;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const bufCache = new Map<string, AudioBuffer>();

export function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
  }
  return ctx;
}

export function getMaster(): GainNode {
  getCtx();
  return master!;
}

export async function ensureRunning(): Promise<AudioContext> {
  const c = getCtx();
  if (c.state !== 'running') await c.resume();
  return c;
}

/** Задержка вывода звука, нужна, чтобы подсветка совпадала со слухом. */
export function outputLatency(): number {
  const c = getCtx();
  const anyCtx = c as AudioContext & { outputLatency?: number };
  return (anyCtx.outputLatency ?? 0) + (c.baseLatency ?? 0);
}

function makeBuffer(name: string, seconds: number, fn: (t: number, i: number, sr: number) => number): AudioBuffer {
  const c = getCtx();
  const cached = bufCache.get(name);
  if (cached) return cached;
  const len = Math.max(1, Math.floor(seconds * c.sampleRate));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = fn(i / c.sampleRate, i, c.sampleRate);
  bufCache.set(name, buf);
  return buf;
}

// детерминированный шум, чтобы звук не менялся между запусками
function noiseAt(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

export type ClickKind = 'accent' | 'normal' | 'sub';

const isSynth = (id: string): id is SynthSound => (SYNTH_SOUNDS as readonly string[]).includes(id);

function synthBuffer(sound: SynthSound, kind: ClickKind): AudioBuffer {
  const freq = { accent: 1.0, normal: 0.72, sub: 0.55 }[kind];
  const name = `${sound}-${kind}`;
  const sin = (f: number, t: number) => Math.sin(2 * Math.PI * f * t);
  switch (sound) {
    case 'click': {
      const f = 1760 * freq;
      return makeBuffer(name, 0.045, (t) => sin(f, t) * Math.exp(-t * 120));
    }
    case 'wood': {
      const f = 1250 * freq;
      return makeBuffer(name, 0.07, (t) => {
        const drop = f * (1 + 0.35 * Math.exp(-t * 90));
        return (sin(drop, t) * 0.8 + sin(drop * 2.4, t) * 0.25) * Math.exp(-t * 75);
      });
    }
    case 'hat': {
      // noise through a crude high-pass
      const decay = kind === 'accent' ? 55 : kind === 'normal' ? 80 : 110;
      return makeBuffer(name, 0.09, (t, i) => (noiseAt(i) - noiseAt(i - 1) * 0.9) * 0.6 * Math.exp(-t * decay));
    }
    case 'beep': {
      const f = 1000 * (kind === 'accent' ? 1.5 : kind === 'normal' ? 1 : 0.8);
      return makeBuffer(name, 0.06, (t) => sin(f, t) * Math.min(1, t * 2000) * Math.exp(-t * 40) * 0.8);
    }
    case 'cowbell': {
      // two detuned square-ish partials, the classic analog cowbell recipe
      const a = 540 * (0.85 + 0.15 * freq);
      const b = 800 * (0.85 + 0.15 * freq);
      const sq = (f: number, t: number) => Math.tanh(sin(f, t) * 4);
      return makeBuffer(name, 0.25, (t) => (sq(a, t) + sq(b, t)) * 0.3 * (Math.exp(-t * 30) * 0.7 + Math.exp(-t * 9) * 0.3));
    }
    case 'clave': {
      const f = 2500 * (0.8 + 0.2 * freq);
      return makeBuffer(name, 0.05, (t) => sin(f, t) * Math.exp(-t * 110));
    }
    case 'rim': {
      const f = 1700 * (0.85 + 0.15 * freq);
      return makeBuffer(name, 0.06, (t, i) => (sin(f, t) * 0.6 + noiseAt(i) * 0.5 * Math.exp(-t * 300)) * Math.exp(-t * 90));
    }
    case 'stick': {
      const f = 3200 * (0.85 + 0.15 * freq);
      return makeBuffer(name, 0.03, (t, i) => (sin(f, t) * 0.5 + (noiseAt(i) - noiseAt(i - 1)) * 0.4) * Math.exp(-t * 220));
    }
    case 'block': {
      const f = 620 * freq + 180;
      return makeBuffer(name, 0.09, (t) => (sin(f, t) * 0.85 + sin(f * 2.7, t) * 0.2) * Math.exp(-t * 55));
    }
    case 'kick': {
      return makeBuffer(name, 0.18, (t) => {
        // pitch sweep 150 -> 50 Hz; phase integrated so the sweep stays click-free
        const f0 = 50 * (0.8 + 0.2 * freq);
        const phase = 2 * Math.PI * (f0 * t + (100 / 35) * (1 - Math.exp(-t * 35)));
        return Math.sin(phase) * Math.exp(-t * 18);
      });
    }
    case 'tri': {
      const f = 4200 * (0.9 + 0.1 * freq);
      return makeBuffer(name, 0.35, (t) => (sin(f, t) + sin(f * 1.51, t) * 0.4) * 0.4 * Math.exp(-t * 9));
    }
  }
}

/** Decoded recorded samples, filled by preloadSamples(). */
const sampleBufs = new Map<string, AudioBuffer>();

export async function preloadSamples(list: { id: string; file: string }[]) {
  const c = getCtx();
  await Promise.all(
    list.map(async (s) => {
      if (sampleBufs.has(s.id)) return;
      try {
        const res = await fetch(s.file);
        if (!res.ok) return;
        sampleBufs.set(s.id, await c.decodeAudioData(await res.arrayBuffer()));
      } catch {
        // a missing or undecodable sample falls back to the synth click
      }
    }),
  );
}

/** Gain per click kind for recorded samples (synths vary the timbre instead). */
export const SAMPLE_KIND_GAIN: Record<ClickKind, number> = { accent: 1, normal: 0.7, sub: 0.45 };

export function isSample(sound: ClickSound): boolean {
  return !isSynth(sound);
}

export function clickBuffer(sound: ClickSound, kind: ClickKind): AudioBuffer {
  if (isSynth(sound)) return synthBuffer(sound, kind);
  return sampleBufs.get(sound) ?? synthBuffer('click', kind);
}

/** Semitones to playback rate. */
export function pitchRate(semitones: number): number {
  return Math.pow(2, semitones / 12);
}

export function playBuffer(buf: AudioBuffer, time: number, gain: number, rate = 1, dest?: AudioNode) {
  const c = getCtx();
  const src = c.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(g).connect(dest ?? getMaster());
  src.start(Math.max(time, c.currentTime));
}

/** Голос руки для «озвучить рисунок»: правая выше, левая ниже. */
export function handBuffer(hand: 'R' | 'L'): AudioBuffer {
  const f = hand === 'R' ? 520 : 330;
  return makeBuffer(`hand-${hand}`, 0.12, (t, i) => {
    const body = Math.sin(2 * Math.PI * f * (1 + 0.5 * Math.exp(-t * 60)) * t) * Math.exp(-t * 38);
    const snap = noiseAt(i) * Math.exp(-t * 160) * 0.5;
    return body * 0.9 + snap;
  });
}

export function playHand(
  hand: 'R' | 'L' | 'B',
  time: number,
  opts: { accent?: boolean; ghost?: boolean; flam?: boolean; volume?: number; dest?: AudioNode },
) {
  const base = (opts.volume ?? 0.8) * (opts.ghost ? 0.22 : opts.accent ? 1.0 : 0.6);
  const play = (h: 'R' | 'L', t: number, v: number) => playBuffer(handBuffer(h), t, v, 1, opts.dest);
  const hands: ('R' | 'L')[] = hand === 'B' ? ['R', 'L'] : [hand];
  if (opts.flam && hand !== 'B') {
    const grace = hand === 'R' ? 'L' : 'R';
    play(grace, time - 0.04, base * 0.35);
  }
  for (const h of hands) play(h, time, base);
}

/** Synthesised drum-kit voices for kit pieces. Ids match KitVoice in data/content-types.ts. */
export type KitSound = 'HH' | 'HHo' | 'HHf' | 'RD' | 'CR' | 'SD' | 'T1' | 'T2' | 'FT' | 'BD';

export function kitBuffer(v: KitSound): AudioBuffer {
  const sin = (f: number, t: number) => Math.sin(2 * Math.PI * f * t);
  const hp = (i: number) => noiseAt(i) - noiseAt(i - 1) * 0.92;
  switch (v) {
    case 'BD':
      return makeBuffer('kit-BD', 0.3, (t) => Math.sin(2 * Math.PI * (48 * t + (90 / 30) * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 11));
    case 'SD':
      return makeBuffer('kit-SD', 0.22, (t, i) => (sin(190, t) * 0.5 * Math.exp(-t * 30) + noiseAt(i) * 0.6 * Math.exp(-t * 18)));
    case 'HH':
      return makeBuffer('kit-HH', 0.06, (t, i) => hp(i) * 0.55 * Math.exp(-t * 90));
    case 'HHo':
      return makeBuffer('kit-HHo', 0.4, (t, i) => hp(i) * 0.45 * Math.exp(-t * 9));
    case 'HHf':
      return makeBuffer('kit-HHf', 0.05, (t, i) => hp(i) * 0.4 * Math.exp(-t * 120) * Math.min(1, t * 400));
    case 'RD':
      return makeBuffer('kit-RD', 0.6, (t, i) => (sin(3100, t) * 0.25 + sin(4830, t) * 0.15 + hp(i) * 0.12) * Math.exp(-t * 6));
    case 'CR':
      return makeBuffer('kit-CR', 1.2, (t, i) => hp(i) * 0.5 * Math.exp(-t * 3.5));
    case 'T1':
    case 'T2':
    case 'FT': {
      const f = v === 'T1' ? 200 : v === 'T2' ? 150 : 100;
      return makeBuffer(`kit-${v}`, 0.4, (t) => Math.sin(2 * Math.PI * (f * t + (f * 0.6 / 20) * (1 - Math.exp(-t * 20)))) * Math.exp(-t * 9));
    }
  }
}
