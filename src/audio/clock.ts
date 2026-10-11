// Чистая логика метронома без Web Audio: удобно тестировать.
import type { Subdiv } from '../lib/pattern';

/** Tempo range of the whole app (beats per minute). */
export const BPM_MIN = 10;
export const BPM_MAX = 600;
export const clampBpm = (bpm: number) => Math.min(BPM_MAX, Math.max(BPM_MIN, bpm));

export type AccentLevel = 'A' | 'N' | 'M'; // акцент, обычный, без клика

export interface ClockConfig {
  bpm: number;
  beatsPerBar: number;
  subdiv: Subdiv;
  /** Тихие такты: играем barsOn, молчим barsOff */
  gap: { barsOn: number; barsOff: number } | null;
  /** Каждые everyBars тактов добавляем step BPM, пока не дойдём до maxBpm */
  trainer: { everyBars: number; step: number; maxBpm: number } | null;
  countInBars: number;
}

export interface TickInfo {
  /** Номер слота (подразделения). Отрицательный в отсчёте. */
  abs: number;
  time: number;
  bar: number;
  beat: number;
  sub: number;
  countIn: boolean;
  silent: boolean;
  bpm: number;
}

export class TickClock {
  cfg: ClockConfig;
  nextTime: number;
  abs: number;
  private lastTrainerBar = 0;

  constructor(cfg: ClockConfig, startTime: number) {
    this.cfg = { ...cfg, bpm: clampBpm(cfg.bpm) };
    this.nextTime = startTime;
    this.abs = -cfg.countInBars * cfg.beatsPerBar * cfg.subdiv;
  }

  setBpm(bpm: number) {
    this.cfg.bpm = clampBpm(bpm);
  }

  get bpm() {
    return this.cfg.bpm;
  }

  advance(horizon: number): TickInfo[] {
    const out: TickInfo[] = [];
    const c = this.cfg;
    const slotsPerBar = c.subdiv * c.beatsPerBar;
    while (this.nextTime < horizon) {
      const abs = this.abs;
      const bar = Math.floor(abs / slotsPerBar);
      const inBar = ((abs % slotsPerBar) + slotsPerBar) % slotsPerBar;
      const beat = Math.floor(inBar / c.subdiv);
      const sub = inBar % c.subdiv;

      if (c.trainer && inBar === 0 && bar > 0 && bar % c.trainer.everyBars === 0 && this.lastTrainerBar !== bar) {
        this.lastTrainerBar = bar;
        this.setBpm(Math.min(c.trainer.maxBpm, c.bpm + c.trainer.step));
      }

      const countIn = abs < 0;
      const silent = !!c.gap && bar >= 0 && bar % (c.gap.barsOn + c.gap.barsOff) >= c.gap.barsOn;
      out.push({ abs, time: this.nextTime, bar, beat, sub, countIn, silent, bpm: c.bpm });

      this.nextTime += 60 / c.bpm / c.subdiv;
      this.abs++;
    }
    return out;
  }
}

/** Темп по серии нажатий (мс). Берём последние 6, сбрасываем при паузе больше 2 с. */
export function tapTempo(taps: number[]): number | null {
  if (taps.length < 2) return null;
  const recent = taps.slice(-6);
  const gaps: number[] = [];
  for (let i = 1; i < recent.length; i++) gaps.push(recent[i] - recent[i - 1]);
  const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  if (avg <= 0) return null;
  return Math.round(60000 / avg);
}
