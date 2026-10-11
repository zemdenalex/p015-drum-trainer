import { describe, expect, it } from 'vitest';
import { analyzeRun, detectOnsets, fitGrid, synthHits } from '../src/lib/analysis';
import type { Hand } from '../src/lib/pattern';

const SR = 44100;

/** Строит серию ударов по рисунку: amp по рукам, jitter в мс, темп уходит на drift%. */
function makeRun(opts: { bpm: number; subdiv: number; pattern: Hand[]; bars: number; ampL: number; ampR: number; second?: { L: number; R: number }; jitterMs?: number; drift?: number; noise?: number; drop?: number[]; start?: number; seed?: number }) {
  const P = 60 / opts.bpm / opts.subdiv;
  const n = opts.pattern.length;
  const hits: { t: number; amp: number }[] = [];
  let seed = opts.seed ?? 5;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296 - 0.5;
  };
  const total = opts.bars * n;
  for (let k = 0; k < total; k++) {
    if (opts.drop?.includes(k)) continue;
    const h = opts.pattern[k % n];
    if (h === '-') continue;
    const prevSame = opts.pattern[(k - 1 + n) % n] === h && k > 0;
    let amp = h === 'L' ? opts.ampL : opts.ampR;
    if (prevSame && opts.second) amp *= opts.second[h as 'L' | 'R'];
    const drift = 1 + (opts.drift ?? 0) / 100 * (k / total);
    const t = (opts.start ?? 1) + k * P * drift + (rnd() * 2 * (opts.jitterMs ?? 0)) / 1000;
    hits.push({ t, amp });
  }
  const dur = (opts.start ?? 1) + total * P * 1.1 + 1;
  return synthHits({ sr: SR, durationSec: dur, hits, noise: opts.noise ?? 0.002, seed: 9 });
}

const ALT: Hand[] = ['R', 'L'];
const DBL: Hand[] = ['R', 'R', 'L', 'L'];

describe('detectOnsets', () => {
  it('находит удары на ровной сетке с шумом', () => {
    const x = makeRun({ bpm: 80, subdiv: 2, pattern: ALT, bars: 24, ampL: 0.5, ampR: 0.5 });
    const o = detectOnsets(x, SR);
    expect(o.length).toBe(48);
    const P = 60 / 80 / 2;
    expect(Math.abs(o[10].t - o[9].t - P)).toBeLessThan(0.004);
  });
  it('тишина даёт ноль ударов', () => {
    const x = synthHits({ sr: SR, durationSec: 3, hits: [], noise: 0.002, seed: 3 });
    expect(detectOnsets(x, SR)).toEqual([]);
  });
});

describe('fitGrid', () => {
  it('считает пропущенные и лишние удары', () => {
    const x = makeRun({ bpm: 90, subdiv: 2, pattern: ALT, bars: 20, ampL: 0.5, ampR: 0.5, drop: [7, 8, 20] });
    const f = fitGrid(detectOnsets(x, SR), 60 / 90 / 2);
    expect(f.missed).toBe(3);
    expect(f.extra).toBe(0);
  });
});

describe('analyzeRun', () => {
  it('громкость левой к правой восстанавливается', () => {
    const x = makeRun({ bpm: 80, subdiv: 2, pattern: ALT, bars: 30, ampL: 0.3, ampR: 0.5, jitterMs: 3 });
    const r = analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT });
    expect(r.ok).toBe(true);
    expect(r.volumeRatio!).toBeGreaterThan(0.52);
    expect(r.volumeRatio!).toBeLessThan(0.68);
    expect(r.missed).toBe(0);
  });

  it('отношение второго удара пары: левая проседает, правая нет', () => {
    const x = makeRun({ bpm: 70, subdiv: 2, pattern: DBL, bars: 14, ampL: 0.5, ampR: 0.5, second: { L: 0.6, R: 0.95 }, jitterMs: 2 });
    const r = analyzeRun(x, SR, { bpm: 70, subdiv: 2, pattern: DBL });
    expect(r.ok).toBe(true);
    expect(r.secondL!).toBeGreaterThan(0.5);
    expect(r.secondL!).toBeLessThan(0.72);
    expect(r.secondR!).toBeGreaterThan(0.88);
    expect(r.secondR!).toBeLessThan(1.05);
  });

  it('разброс по времени растёт вместе с джиттером', () => {
    const tight = analyzeRun(makeRun({ bpm: 90, subdiv: 2, pattern: ALT, bars: 40, ampL: 0.5, ampR: 0.5, jitterMs: 2, seed: 2 }), SR, { bpm: 90, subdiv: 2, pattern: ALT });
    const loose = analyzeRun(makeRun({ bpm: 90, subdiv: 2, pattern: ALT, bars: 40, ampL: 0.5, ampR: 0.5, jitterMs: 18, seed: 2 }), SR, { bpm: 90, subdiv: 2, pattern: ALT });
    expect(tight.timingSdMs).toBeLessThan(3);
    expect(loose.timingSdMs).toBeGreaterThan(6);
    expect(loose.timingSdPct).toBeGreaterThan(tight.timingSdPct);
  });

  it('уход темпа виден', () => {
    const x = makeRun({ bpm: 80, subdiv: 2, pattern: ALT, bars: 60, ampL: 0.5, ampR: 0.5, drift: 6 });
    const r = analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT });
    expect(r.driftPct).toBeGreaterThan(2);
  });

  it('левая позже правой на 20 мс', () => {
    const P = 60 / 80 / 2;
    const hits: { t: number; amp: number }[] = [];
    for (let k = 0; k < 60; k++) hits.push({ t: 1 + k * P + (k % 2 ? 0.02 : 0), amp: 0.5 });
    const x = synthHits({ sr: SR, durationSec: 1 + 62 * P, hits, noise: 0.002, seed: 4 });
    const r = analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT });
    expect(r.lagLMs!).toBeGreaterThan(15);
    expect(r.lagLMs!).toBeLessThan(25);
  });

  it('пропуски отсчёта: skipSec отбрасывает начало', () => {
    const x = makeRun({ bpm: 80, subdiv: 2, pattern: ALT, bars: 30, ampL: 0.4, ampR: 0.4, start: 3 });
    const r = analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT, skipSec: 2.5 });
    expect(r.ok).toBe(true);
    expect(r.strokes).toBe(60);
  });

  it('пропущенные удары не сбивают назначение рук', () => {
    const x = makeRun({ bpm: 80, subdiv: 2, pattern: ALT, bars: 40, ampL: 0.25, ampR: 0.5, drop: [10, 11, 31, 52], jitterMs: 3 });
    const r = analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT });
    expect(r.missed).toBe(4);
    expect(r.volumeRatio!).toBeGreaterThan(0.44);
    expect(r.volumeRatio!).toBeLessThan(0.56);
  });

  it('слишком тихая запись отклоняется', () => {
    const x = synthHits({ sr: SR, durationSec: 5, hits: [], noise: 0.0005, seed: 1 });
    expect(analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT })).toMatchObject({ ok: false, reason: 'tooQuiet' });
  });

  it('мало ударов: tooFew', () => {
    const x = synthHits({ sr: SR, durationSec: 5, hits: [{ t: 1, amp: 0.5 }, { t: 2, amp: 0.5 }], noise: 0.002, seed: 1 });
    expect(analyzeRun(x, SR, { bpm: 80, subdiv: 2, pattern: ALT })).toMatchObject({ ok: false, reason: 'tooFew' });
  });
});
