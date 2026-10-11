import { describe, expect, it } from 'vitest';
import { adviceFor, estimateSkills, lerpLevel, mergeSkills } from '../src/lib/levels';
import { defaultState } from '../src/store/store';

describe('levels', () => {
  it('lerpLevel ограничен 1..5 и монотонен', () => {
    expect(lerpLevel(0, 60, 150)).toBe(1);
    expect(lerpLevel(999, 60, 150)).toBe(5);
    expect(lerpLevel(100, 60, 150)).toBeGreaterThan(lerpLevel(90, 60, 150));
  });
  it('картина Дениса: правая лёгкая, левая слабее', () => {
    // singles 300 and left solo 250 are Denis's own numbers (11.10); doubles are his stated weak spot
    const e = estimateSkills({ dropL: 4, dropR: 8, singlesBpm: 300, leftSoloBpm: 250, doublesBpm: 60, tensionSec: 600, secondL: 0.72, volumeRatio: 0.83, timingSdPct: 4 });
    expect(e.relax!).toBeLessThan(2.5);
    expect(e.doubles!).toBeLessThan(e.singles!);
    expect(e.groove!).toBeGreaterThan(4);
    expect(e.endurance!).toBeGreaterThan(3.5);
  });
  it('отсутствующие замеры не трогают навык', () => {
    expect(Object.keys(estimateSkills({ singlesBpm: 90 }))).toEqual(['singles']);
  });
  it('mergeSkills: первый раз заменяет, потом сдвигает', () => {
    const s = defaultState().skill;
    expect(mergeSkills(s, { singles: 4 }, true).singles).toBe(4);
    expect(mergeSkills(s, { singles: 4 }, false).singles).toBeCloseTo(2 * 0.3 + 4 * 0.7, 6);
  });
  it('adviceFor: приоритеты и ограничение до трёх', () => {
    const a = adviceFor({ dropL: 4, dropR: 8, secondL: 0.7, tensionSec: 200, volumeRatio: 0.6, timingSdPct: 9, lagLMs: 30 });
    expect(a).toHaveLength(3);
    expect(a[0]).toBe('relax');
    expect(adviceFor({ dropL: 8, dropR: 8 })).toEqual(['ok']);
  });

  it('fast tempos are told apart: 150 is mid-scale, 300 singles is the top', () => {
    const mid = estimateSkills({ singlesBpm: 150, leftSoloBpm: 150, doublesBpm: 120, paraBpm: 150 });
    const top = estimateSkills({ singlesBpm: 300, leftSoloBpm: 250, doublesBpm: 220, paraBpm: 250 });
    for (const k of ['singles', 'leftSolo', 'doubles', 'paradiddles'] as const) {
      expect(mid[k]!, k).toBeLessThan(4);
      expect(top[k]!, k).toBe(5);
    }
  });
});
