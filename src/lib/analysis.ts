// Анализ записи с микрофона: поиск ударов, привязка к сетке, сравнение рук.
// Всё считается в относительных величинах (форма и громкость ударов друг относительно друга),
// поэтому задержка звуковой карты и положение микрофона роли не играют.
import type { Hand } from './pattern';

export interface Onset {
  t: number; // секунды от начала записи
  amp: number; // пик за первые ~15 мс после удара
}

export interface DetectOptions {
  /** Минимальная пауза между ударами, с */
  refractory?: number;
  /** Порог скачка лог-энергии */
  fluxThreshold?: number;
  /** Во сколько раз энергия кадра должна превышать шум */
  snr?: number;
}

export function detectOnsets(x: Float32Array, sr: number, opt: DetectOptions = {}): Onset[] {
  const refractory = opt.refractory ?? 0.04;
  const fluxThr = opt.fluxThreshold ?? 1.6;
  const snr = opt.snr ?? 25;
  const hop = Math.max(16, Math.round(sr * 0.002));
  const win = hop * 2;
  const nFrames = Math.floor((x.length - win) / hop);
  if (nFrames < 8) return [];

  const E = new Float64Array(nFrames);
  let prev = 0;
  // «Высокочастотная» энергия: разностный фильтр убирает гул и стук по столу.
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    y[i] = x[i] - 0.95 * prev;
    prev = x[i];
  }
  for (let f = 0; f < nFrames; f++) {
    let s = 0;
    const o = f * hop;
    for (let i = 0; i < win; i++) s += y[o + i] * y[o + i];
    E[f] = s / win;
  }
  const sorted = Array.from(E).sort((a, b) => a - b);
  const noise = Math.max(sorted[Math.floor(sorted.length * 0.25)], 1e-11);
  const floor = Math.max(noise * snr, 1e-9);
  const logE = Array.from(E, (v) => Math.log(v + 1e-12));

  const out: Onset[] = [];
  const refFrames = Math.round(refractory / (hop / sr));
  const attackSamples = Math.round(sr * 0.015);
  let f = 1;
  while (f < nFrames) {
    const flux = logE[f] - logE[f - 1];
    if (flux >= fluxThr && E[f] >= floor) {
      // ищем вершину скачка в ближайших кадрах
      let best = f;
      for (let g = f; g < Math.min(nFrames, f + 4); g++) if (logE[g] - logE[g - 1] > logE[best] - logE[best - 1]) best = g;
      const start = best * hop;
      let amp = 0;
      for (let i = start; i < Math.min(x.length, start + attackSamples); i++) amp = Math.max(amp, Math.abs(x[i]));
      out.push({ t: start / sr, amp });
      f = best + refFrames;
    } else {
      f++;
    }
  }
  return out;
}

export interface GridSlot extends Onset {
  k: number;
  residual: number; // секунды
}

export interface GridFit {
  slots: GridSlot[];
  period: number;
  offset: number;
  missed: number;
  extra: number;
}

/**
 * Привязка ударов к сетке. Номера ячеек назначаются последовательно с плавающей оценкой периода
 * (так плавное ускорение или замедление не сбивает счёт), затем период и фаза уточняются регрессией.
 */
export function fitGrid(onsets: Onset[], nominalPeriod: number): GridFit {
  if (onsets.length < 3) return { slots: [], period: nominalPeriod, offset: onsets[0]?.t ?? 0, missed: 0, extra: 0 };
  let p = nominalPeriod;
  let k = 0;
  let extra = 0;
  const assigned: { k: number; o: Onset }[] = [{ k: 0, o: onsets[0] }];
  for (let i = 1; i < onsets.length; i++) {
    const prev = assigned[assigned.length - 1];
    const dt = onsets[i].t - prev.o.t;
    const dk = Math.round(dt / p);
    if (dk < 1) {
      // два удара в одной ячейке: оставляем громкий, второй считаем лишним
      extra++;
      if (onsets[i].amp > prev.o.amp) assigned[assigned.length - 1] = { k: prev.k, o: onsets[i] };
      continue;
    }
    k = prev.k + dk;
    const est = dt / dk;
    if (Math.abs(est / p - 1) < 0.25) p = p * 0.85 + est * 0.15;
    assigned.push({ k, o: onsets[i] });
  }
  const n = assigned.length;
  let sk = 0, st = 0, skk = 0, skt = 0;
  for (const { k: kk, o } of assigned) {
    sk += kk;
    st += o.t;
    skk += kk * kk;
    skt += kk * o.t;
  }
  const den = n * skk - sk * sk;
  const b = den === 0 ? nominalPeriod : (n * skt - sk * st) / den;
  const a = (st - b * sk) / n;
  const slots: GridSlot[] = assigned.map(({ k: kk, o }) => ({ ...o, k: kk, residual: o.t - (a + b * kk) }));
  const kMax = slots[slots.length - 1].k;
  const missed = Math.max(0, kMax + 1 - slots.length);
  return { slots, period: b, offset: a, missed, extra };
}

export interface AnalysisInput {
  bpm: number; // удары в минуту (четверти)
  subdiv: number;
  /** Рисунок по ячейкам, '-' для паузы */
  pattern: Hand[];
  /** Сколько секунд записи не учитывать (отсчёт) */
  skipSec?: number;
  /** Сколько секунд записи учитывать после пропуска */
  useSec?: number;
}

export interface AnalysisReport {
  ok: boolean;
  reason?: 'tooQuiet' | 'tooFew' | 'clipped';
  strokes: number;
  missed: number;
  extra: number;
  /** Разброс по времени, мс и в долях периода */
  timingSdMs: number;
  timingSdPct: number;
  /** Уход темпа за запись, % (плюс значит ускорился) */
  driftPct: number;
  /** Медианные пики по рукам */
  ampL: number;
  ampR: number;
  /** Громкость левой к правой (1 значит поровну) */
  volumeRatio: number | null;
  /** Второй удар пары к первому: для левой и правой */
  secondL: number | null;
  secondR: number | null;
  /** На сколько мс левая в среднем позже правой (минус значит раньше) */
  lagLMs: number | null;
  peak: number;
}

function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function mean(xs: number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}
function sd(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

export function analyzeRun(samples: Float32Array, sr: number, inp: AnalysisInput): AnalysisReport {
  const skip = inp.skipSec ?? 0;
  const from = Math.floor(skip * sr);
  const to = inp.useSec ? Math.min(samples.length, from + Math.floor(inp.useSec * sr)) : samples.length;
  const seg = samples.subarray(from, to);
  let peak = 0;
  for (let i = 0; i < seg.length; i += 1) peak = Math.max(peak, Math.abs(seg[i]));
  const empty = (reason: AnalysisReport['reason']): AnalysisReport => ({
    ok: false, reason, strokes: 0, missed: 0, extra: 0, timingSdMs: 0, timingSdPct: 0, driftPct: 0,
    ampL: 0, ampR: 0, volumeRatio: null, secondL: null, secondR: null, lagLMs: null, peak,
  });
  if (peak < 0.004) return empty('tooQuiet');

  const onsets = detectOnsets(seg, sr);
  if (onsets.length < 8) return empty('tooFew');

  const P = 60 / inp.bpm / inp.subdiv;
  const fit = fitGrid(onsets, P);
  if (fit.slots.length < 8) return empty('tooFew');

  const n = inp.pattern.length;
  const handAt = (k: number): Hand => inp.pattern[((k % n) + n) % n];
  const L: number[] = [], R: number[] = [];
  const resL: number[] = [], resR: number[] = [];
  for (const s of fit.slots) {
    const h = handAt(s.k);
    if (h === 'L') { L.push(s.amp); resL.push(s.residual); }
    else if (h === 'R') { R.push(s.amp); resR.push(s.residual); }
  }

  // пары «первый-второй удар одной рукой»
  const first = new Map<number, GridSlot>();
  for (const s of fit.slots) first.set(s.k, s);
  const rL: number[] = [], rR: number[] = [];
  for (const s of fit.slots) {
    const h = handAt(s.k);
    if (h !== 'L' && h !== 'R') continue;
    if (handAt(s.k - 1) === h) continue; // не начало серии
    const nxt = first.get(s.k + 1);
    if (nxt && handAt(s.k + 1) === h) (h === 'L' ? rL : rR).push(nxt.amp / Math.max(s.amp, 1e-9));
  }

  const resAll = fit.slots.map((s) => s.residual);
  const ampL = median(L), ampR = median(R);
  return {
    ok: true,
    strokes: fit.slots.length,
    missed: fit.missed,
    extra: fit.extra,
    timingSdMs: sd(resAll) * 1000,
    timingSdPct: (sd(resAll) / P) * 100,
    driftPct: (fit.period / P - 1) * 100,
    ampL: Number.isFinite(ampL) ? ampL : 0,
    ampR: Number.isFinite(ampR) ? ampR : 0,
    volumeRatio: L.length >= 3 && R.length >= 3 ? ampL / ampR : null,
    secondL: rL.length >= 3 ? median(rL) : null,
    secondR: rR.length >= 3 ? median(rR) : null,
    lagLMs: resL.length >= 3 && resR.length >= 3 ? (mean(resL) - mean(resR)) * 1000 : null,
    peak,
  };
}

/** Генератор тестовых сигналов: удары как затухающие всплески шума и тона. */
export function synthHits(opts: {
  sr: number;
  durationSec: number;
  hits: { t: number; amp: number }[];
  noise?: number;
  seed?: number;
}): Float32Array {
  const { sr, durationSec, hits } = opts;
  const x = new Float32Array(Math.floor(sr * durationSec));
  let s = opts.seed ?? 1;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296 - 0.5;
  };
  for (const h of hits) {
    const start = Math.floor(h.t * sr);
    const len = Math.floor(sr * 0.06);
    for (let i = 0; i < len && start + i < x.length; i++) {
      const t = i / sr;
      x[start + i] += h.amp * Math.exp(-t * 90) * (0.7 * rnd() * 2 + 0.5 * Math.sin(2 * Math.PI * 1800 * t));
    }
  }
  if (opts.noise) for (let i = 0; i < x.length; i++) x[i] += rnd() * 2 * opts.noise;
  return x;
}
