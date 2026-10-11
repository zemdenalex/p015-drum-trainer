import { describe, expect, it } from 'vitest';
import { evaluate, newlyEarned, type AchInput } from '../src/lib/achievements';
import type { Exercise } from '../src/data/types';
import type { Etude } from '../src/data/content-types';
import type { BlockLog, SessionLog } from '../src/store/store';

const ex = (id: string, group: Exercise['group'], max: number): Exercise =>
  ({ id, title: id, group, skill: 'singles', pattern: 'R L', subdiv: 2, bpm: { min: 40, start: 60, max, step: 5 }, level: 2, leftLoad: 1, summary: '', cues: [], defaultMinutes: 2 }) as Exercise;
const block = (exId: string, bpm: number, quality: BlockLog['quality'] = 'easy', tension: BlockLog['tension'] = 0): BlockLog =>
  ({ exId, planSec: 120, sec: 120, bpm, quality, tension, grip: 'matched', lead: 'R' }) as BlockLog;
const session = (date: string, blocks: BlockLog[], sec = 600): SessionLog =>
  ({ id: date + Math.random(), date, startedAt: 0, planMin: 10, sec, handState: 'fresh', pain: false, blocks }) as SessionLog;

const base = (over: Partial<AchInput> = {}): AchInput => ({
  sessions: [],
  measurements: [],
  budgetMin: 8,
  etudeLog: [],
  exercises: [ex('singles-8', 'singles', 120), ex('left-double-solo', 'left', 110)],
  etudes: [{ kind: 'pad', id: 'e1', level: 1, bpm: { min: 50, start: 60, max: 90 } } as Etude, { kind: 'kit', id: 'k1', level: 1, bpm: { min: 50, start: 60, max: 100 } } as Etude],
  ...over,
});
const byId = (inp: AchInput) => Object.fromEntries(evaluate(inp).map((a) => [a.id, a]));

describe('achievements', () => {
  it('nothing is earned on an empty log', () => {
    expect(evaluate(base()).filter((a) => a.earned)).toEqual([]);
  });

  it('streak counts the longest run of consecutive days, not total days', () => {
    const days = ['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-05'];
    const a = byId(base({ sessions: days.map((d) => session(d, [])) }));
    expect(a['streak-3'].earned).toBe(true);
    expect(a['streak-3'].value).toBe(3);
    expect(a['streak-7'].earned).toBe(false);
    expect(a['streak-3'].title.ru).toBe('3 дня подряд');
    expect(a['streak-30'].title.ru).toBe('30 дней подряд');
  });

  it('a tempo goal needs a clean block at or above the exercise max', () => {
    const tense = byId(base({ sessions: [session('2026-10-01', [block('singles-8', 120, 'tense')])] }));
    expect(tense['goal-1'].earned).toBe(false);
    const clean = byId(base({ sessions: [session('2026-10-01', [block('singles-8', 120)])] }));
    expect(clean['goal-1'].earned).toBe(true);
    expect(clean['singles-150'].earned).toBe(false);
  });

  it('weaker-hand drop ratio and the doubles ladder close the gap', () => {
    const a = byId(base({
      measurements: [{ id: 'm', date: '2026-10-01', key: 'drop', left: 5, right: 6, grip: 'matched', source: 'self' }],
      sessions: [session('2026-10-01', [block('left-double-solo', 60), block('left-double-solo', 65), block('left-double-solo', 70), block('left-double-solo', 70)])],
    }));
    expect(a['drop-80'].earned).toBe(true);
    expect(a['drop-95'].earned).toBe(false);
    expect(a['ladder-3'].value).toBe(3);
  });

  it('etudes count only at goal tempo, and a level clears when all its pieces are passed', () => {
    const slow = byId(base({ etudeLog: [{ id: 'e1', date: '2026-10-01', bpm: 80 }] }));
    expect(slow['etude-first'].earned).toBe(false);
    const full = byId(base({ etudeLog: [{ id: 'e1', date: '2026-10-01', bpm: 90 }, { id: 'k1', date: '2026-10-01', bpm: 100 }] }));
    expect(full['etude-first'].earned && full['kit-first'].earned && full['etudes-level-1'].earned).toBe(true);
  });

  it('newlyEarned skips what was already seen', () => {
    const list = evaluate(base({ sessions: ['2026-10-01', '2026-10-02', '2026-10-03'].map((d) => session(d, [])) }));
    expect(newlyEarned(list, {})).toContain('streak-3');
    expect(newlyEarned(list, { 'streak-3': '2026-10-03' })).not.toContain('streak-3');
  });
});
