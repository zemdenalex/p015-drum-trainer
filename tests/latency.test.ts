import { describe, expect, it } from 'vitest';
import {
  clampManual,
  computeDelay,
  defaultProfile,
  effectiveDelaySec,
  median,
  tapOffsets,
  trimOutliers,
} from '../src/audio/latency';

// Детерминированный «шум» ±jit
function noise(n: number, jit: number, seed = 1): number[] {
  let s = seed;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    out.push((s / 4294967296 - 0.5) * 2 * jit);
  }
  return out;
}

describe('latency', () => {
  it('медиана', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });

  it('tapOffsets: ближайший сигнал, пропуск разгона, один тап на сигнал', () => {
    const cues = [0, 750, 1500, 2250, 3000];
    const taps = [10, 760, 1520, 2230, 2240, 3005];
    const o = tapOffsets(cues, taps, 300, 2);
    // пропущены сигналы 0 и 750; тапы 10 и 760 лежат дальше окна от оставшихся? 10 далеко от 1500
    expect(o).toEqual([20, -20, 5]);
  });

  it('computeDelay восстанавливает известную разницу', () => {
    const trueSound = 180; // звук слышен на 180 мс позже
    const trueFlash = 20; // экран отстаёт на 20 мс
    const bias = -15; // человек стучит чуть раньше
    const s = noise(16, 12, 3).map((n) => trueSound + bias + n);
    const f = noise(16, 12, 7).map((n) => trueFlash + bias + n);
    const r = computeDelay(s, f);
    expect(r.quality).toBe('good');
    expect(Math.abs(r.delayMs - (trueSound - trueFlash))).toBeLessThanOrEqual(8);
  });

  it('computeDelay отсекает выбросы', () => {
    const s = [...noise(14, 8, 2).map((n) => 100 + n), 400, -300];
    const f = noise(14, 8, 5).map((n) => 10 + n);
    const r = computeDelay(s, f);
    expect(Math.abs(r.delayMs - 90)).toBeLessThanOrEqual(8);
    expect(trimOutliers(s)).not.toContain(400);
  });

  it('мало данных даёт bad', () => {
    expect(computeDelay([1, 2, 3], [1, 2, 3]).quality).toBe('bad');
  });

  it('шумные тапы дают shaky', () => {
    const s = noise(16, 90, 11).map((n) => 100 + n);
    const f = noise(16, 90, 13).map((n) => 10 + n);
    expect(computeDelay(s, f).quality).toBe('shaky');
  });

  it('effectiveDelaySec: авто и ручной режим', () => {
    const p = defaultProfile();
    expect(effectiveDelaySec(p, 0.05)).toBeCloseTo(0.05, 6);
    expect(effectiveDelaySec({ ...p, autoTrimMs: 20 }, 0.05)).toBeCloseTo(0.07, 6);
    expect(effectiveDelaySec({ ...p, mode: 'manual', manualMs: 140 }, 0.05)).toBeCloseTo(0.14, 6);
    expect(effectiveDelaySec({ ...p, mode: 'manual', manualMs: -30 }, 0.05)).toBe(0);
  });

  it('clampManual', () => {
    expect(clampManual(9999)).toBe(500);
    expect(clampManual(-999)).toBe(-50);
    expect(clampManual(12.6)).toBe(13);
  });
});
