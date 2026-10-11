import { describe, expect, it } from 'vitest';
import { clampSpeed, displayBar, loopRange, markAt, nextSpeed, secondsPerBar, sectionAt, totalBars } from '../src/lib/songs';

const S = [{ name: 'Intro', bars: 4 }, { name: 'Verse', bars: 8 }, { name: 'Chorus', bars: 8 }];

describe('songs', () => {
  it('totalBars и sectionAt', () => {
    expect(totalBars(S)).toBe(20);
    expect(sectionAt(S, 0)).toMatchObject({ index: 0, barInSection: 0, done: false });
    expect(sectionAt(S, 3)).toMatchObject({ index: 0, barInSection: 3 });
    expect(sectionAt(S, 4)).toMatchObject({ index: 1, barInSection: 0 });
    expect(sectionAt(S, 19)).toMatchObject({ index: 2, barInSection: 7 });
    expect(sectionAt(S, 20).done).toBe(true);
  });
  it('loopRange и displayBar', () => {
    expect(loopRange(S, 1)).toEqual({ from: 4, to: 12 });
    expect(loopRange(S, null)).toEqual({ from: 0, to: 20 });
    const r = loopRange(S, 1);
    expect(displayBar(0, r, true)).toBe(4);
    expect(displayBar(9, r, true)).toBe(5);
    expect(displayBar(9, r, false)).toBe(9);
  });
  it('скорость', () => {
    expect(nextSpeed(60, 100, 5)).toBe(65);
    expect(nextSpeed(98, 100, 5)).toBe(100);
    expect(clampSpeed(10)).toBe(40);
    expect(clampSpeed(300)).toBe(125);
    expect(secondsPerBar(120, 4, 100)).toBeCloseTo(2, 6);
    expect(secondsPerBar(120, 4, 50)).toBeCloseTo(4, 6);
  });
  it('markAt', () => {
    const m = [{ name: 'A', t: 0 }, { name: 'B', t: 30 }, { name: 'C', t: 60 }];
    expect(markAt(m, -1)).toBe(-1);
    expect(markAt(m, 29.9)).toBe(0);
    expect(markAt(m, 30)).toBe(1);
    expect(markAt(m, 100)).toBe(2);
  });
});
