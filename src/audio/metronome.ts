import { TickClock, type AccentLevel, type ClockConfig, type TickInfo } from './clock';
import { SAMPLE_KIND_GAIN, clickBuffer, ensureRunning, getCtx, getMaster, isSample, pitchRate, playBuffer, type ClickKind, type ClickSound } from './engine';
import { fitVoices, type BeatVoice } from '../store/store';
import { createTicker } from './ticker';

export interface MetroConfig extends ClockConfig {
  accents: AccentLevel[];
  clickSub: boolean;
  volume: number;
  subVolume: number;
  sound: ClickSound;
  voices: BeatVoice[];
}

export type TickListener = (t: TickInfo) => void;
export type VoiceHook = (tick: TickInfo, bus: AudioNode) => void;

const LOOKAHEAD = 0.16;
const PUMP_MS = 25;

/** Задержка подсветки в секундах (задаётся из настроек калибровки). */
let visualDelayProvider: () => number = () => 0;
export function setVisualDelayProvider(fn: () => number) {
  visualDelayProvider = fn;
}

export const defaultMetroConfig: MetroConfig = {
  bpm: 90,
  beatsPerBar: 4,
  subdiv: 1,
  gap: null,
  trainer: null,
  countInBars: 0,
  accents: ['A', 'N', 'N', 'N'],
  clickSub: false,
  volume: 0.8,
  subVolume: 0.4,
  sound: 'click',
  voices: fitVoices([], 4),
};

export class Metronome {
  cfg: MetroConfig = { ...defaultMetroConfig };
  private clock: TickClock | null = null;
  private ticker = createTicker();
  private raf = 0;
  private queue: TickInfo[] = [];
  private listeners = new Set<TickListener>();
  private stateListeners = new Set<() => void>();
  /** Вызывается в момент планирования каждого слота: можно подмешивать свои звуки. */
  voice: VoiceHook | null = null;
  running = false;
  /** Who started the current run ('user', 'session', 'etude', ...). Cleared by stop(). */
  owner: string | null = null;
  private gen = 0;
  private bus: GainNode | null = null;
  currentBpm = defaultMetroConfig.bpm;

  configure(patch: Partial<MetroConfig>) {
    // only a real change of bar shape restarts the bar; re-sending the same values must not
    const structural =
      (patch.beatsPerBar !== undefined && patch.beatsPerBar !== this.cfg.beatsPerBar) ||
      (patch.subdiv !== undefined && patch.subdiv !== this.cfg.subdiv);
    this.cfg = { ...this.cfg, ...patch };
    if (patch.beatsPerBar !== undefined || patch.accents === undefined) {
      this.cfg.accents = fitAccents(this.cfg.accents, this.cfg.beatsPerBar);
    }
    this.cfg.voices = fitVoices(this.cfg.voices, this.cfg.beatsPerBar);
    if (patch.bpm !== undefined) {
      this.currentBpm = patch.bpm;
      this.clock?.setBpm(patch.bpm);
    }
    if (this.clock) {
      // живые параметры
      this.clock.cfg.gap = this.cfg.gap;
      this.clock.cfg.trainer = this.cfg.trainer;
      if (structural && this.running) {
        const wasBpm = this.currentBpm;
        void this.start({ keepBpm: wasBpm });
      }
    }
    this.emitState();
  }

  subscribe(fn: TickListener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onState(fn: () => void) {
    this.stateListeners.add(fn);
    return () => this.stateListeners.delete(fn);
  }

  private emitState() {
    for (const f of this.stateListeners) f();
  }

  async start(opts: { keepBpm?: number; owner?: string } = {}) {
    if (opts.owner) this.owner = opts.owner;
    this.stopInternal();
    const g = this.gen;
    const ctx = await ensureRunning();
    // пока ждали контекст, могли нажать «стоп» или запустить заново: тогда этот запуск устарел
    if (g !== this.gen) return;
    const bus = ctx.createGain();
    bus.connect(getMaster());
    this.bus = bus;
    if (opts.keepBpm) this.cfg.bpm = opts.keepBpm;
    this.currentBpm = this.cfg.bpm;
    this.clock = new TickClock(this.cfg, ctx.currentTime + 0.08);
    this.queue = [];
    this.running = true;
    this.pump();
    this.ticker.start(PUMP_MS, () => this.pump());
    const loop = () => {
      this.drain();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    this.emitState();
  }

  /** Stops whoever is playing and detaches their sound hook. */
  stop() {
    this.stopInternal();
    this.voice = null;
    this.owner = null;
    this.emitState();
  }

  /** Stops only a run started by `owner`; leaves anyone else's metronome alone. */
  stopIf(owner: string) {
    if (this.owner === owner || (!this.running && this.owner === null)) this.stop();
  }

  owns(owner: string): boolean {
    return this.running && this.owner === owner;
  }

  private stopInternal() {
    this.gen++;
    this.ticker.stop();
    if (this.bus) {
      // уже запланированные щелчки (до 160 мс вперёд) глушим вместе с шиной
      const b = this.bus;
      b.gain.setValueAtTime(0, getCtx().currentTime);
      window.setTimeout(() => b.disconnect(), 400);
      this.bus = null;
    }
    cancelAnimationFrame(this.raf);
    this.queue = [];
    this.running = false;
    this.clock = null;
  }

  private pump() {
    if (!this.clock) return;
    const ctx = getCtx();
    const ticks = this.clock.advance(ctx.currentTime + LOOKAHEAD);
    this.currentBpm = this.clock.bpm;
    for (const t of ticks) {
      this.scheduleSound(t);
      if (this.bus) this.voice?.(t, this.bus);
      this.queue.push(t);
    }
  }

  private scheduleSound(t: TickInfo) {
    if (t.silent) return;
    const c = this.cfg;
    const bus = this.bus ?? undefined;
    const play = (sound: ClickSound, kind: ClickKind, gain: number, pitch: number) => {
      const g = isSample(sound) ? gain * SAMPLE_KIND_GAIN[kind] : gain;
      playBuffer(clickBuffer(sound, kind), t.time, g, pitchRate(pitch), bus);
    };
    const voice = c.voices[t.beat];
    const sound = voice && voice.sound !== 'default' ? voice.sound : c.sound;
    const pitch = voice?.pitch ?? 0;
    if (t.sub === 0) {
      const level = c.accents[t.beat] ?? 'N';
      if (level === 'M' && !t.countIn) return;
      const kind = level === 'A' || (t.countIn && t.beat === 0) ? 'accent' : 'normal';
      play(sound, kind, c.volume, pitch);
    } else if (c.clickSub && !t.countIn) {
      play(sound, 'sub', c.subVolume * c.volume, pitch);
    }
  }

  private drain() {
    if (!this.queue.length) return;
    const now = getCtx().currentTime - visualDelayProvider();
    while (this.queue.length && this.queue[0].time <= now) {
      const t = this.queue.shift()!;
      for (const l of this.listeners) l(t);
    }
  }
}

export function fitAccents(a: AccentLevel[], beats: number): AccentLevel[] {
  const out = a.slice(0, beats);
  while (out.length < beats) out.push('N');
  if (out.length && !out.includes('A') && !out.every((x) => x === 'M')) out[0] = 'A';
  return out;
}

/** Один общий метроном на всё приложение. */
export const metronome = new Metronome();
