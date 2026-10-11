import { describe, expect, it } from 'vitest';
import { BPM_MAX, BPM_MIN, TickClock, type ClockConfig } from '../src/audio/clock';

const cfg = (bpm: number, subdiv: 1 | 2 | 3 | 4 = 1): ClockConfig => ({ bpm, beatsPerBar: 4, subdiv, gap: null, trainer: null, countInBars: 0 });

function gaps(c: TickClock, seconds: number): number[] {
  const t = c.advance(seconds).map((x) => x.time);
  return t.slice(1).map((v, i) => v - t[i]);
}

describe('TickClock tempo range', () => {
  it('spaces slots exactly at the slowest and fastest tempo, with subdivisions', () => {
    for (const [bpm, sub] of [[BPM_MIN, 1], [BPM_MIN, 4], [BPM_MAX, 1], [BPM_MAX, 4]] as const) {
      const g = gaps(new TickClock(cfg(bpm, sub), 0), (60 / bpm) * 8);
      expect(g.length).toBeGreaterThan(4);
      for (const d of g) expect(d).toBeCloseTo(60 / bpm / sub, 9);
    }
  });

  it('reaches 500 BPM and clamps outside the range', () => {
    expect(BPM_MAX).toBeGreaterThanOrEqual(500);
    const c = new TickClock(cfg(500), 0);
    expect(c.bpm).toBe(500);
    c.setBpm(BPM_MAX + 100);
    expect(c.bpm).toBe(BPM_MAX);
    c.setBpm(1);
    expect(c.bpm).toBe(BPM_MIN);
    expect(new TickClock(cfg(2000), 0).bpm).toBe(BPM_MAX);
  });

  it('keeps beat/sub positions right at 600 BPM sixteenths over many bars', () => {
    const ticks = new TickClock(cfg(BPM_MAX, 4), 0).advance(10);
    ticks.forEach((t, i) => {
      expect(t.sub).toBe(i % 4);
      expect(t.beat).toBe(Math.floor(i / 4) % 4);
    });
  });
});
