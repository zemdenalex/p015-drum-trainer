import { describe, expect, it } from 'vitest';
import { addDays, bestTempos, gripCompare, minutesByDay, minutesByWeek, streak, tensionTrend } from '../src/lib/stats';
import type { SessionLog } from '../src/store/store';

const S = (date: string, sec: number, blocks: SessionLog['blocks'] = []): SessionLog => ({ id: date + sec, date, startedAt: 0, planMin: 30, sec, handState: 'fresh', pain: false, blocks });
const B = (grip: 'matched' | 'traditional', tension: 0 | 1 | 2 | 3, quality?: 'easy' | 'tense', bpm = 80, exId = 'singles-8') => ({ exId, planSec: 120, sec: 120, bpm, quality, tension, grip, lead: 'R' as const });

describe('stats', () => {
  it('addDays через границу месяца и года', () => {
    expect(addDays('2026-10-31', 1)).toBe('2026-11-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
  it('streak: до сегодня или вчера, короткие занятия не считаются', () => {
    const s = [S('2026-10-08', 600), S('2026-10-09', 600), S('2026-10-10', 600)];
    expect(streak(s, '2026-10-10')).toBe(3);
    expect(streak(s.slice(0, 2), '2026-10-10')).toBe(2);
    expect(streak([S('2026-10-09', 60)], '2026-10-10')).toBe(0);
    expect(streak([S('2026-10-07', 600), S('2026-10-09', 600)], '2026-10-10')).toBe(1);
  });
  it('totals unordered sessions by day before rounding and ignores dates outside the window', () => {
    const sessions = [
      S('2024-03-01', 29), S('2024-02-29', 15), S('2024-02-27', 600),
      S('2024-03-02', 600), S('2024-02-29', 16),
    ];
    expect(minutesByDay(sessions, '2024-03-01', 3)).toEqual([
      { date: '2024-02-28', min: 0 },
      { date: '2024-02-29', min: 1 },
      { date: '2024-03-01', min: 0 },
    ]);
    expect(minutesByDay(sessions, '2024-03-01', 0)).toEqual([]);
    expect(minutesByWeek([], '2024-03-01', 2)).toEqual([0, 0]);
    expect(minutesByWeek([S('2024-02-29', 29), S('2024-03-01', 29)], '2024-03-01', 1)).toEqual([0]);
  });
  it('minutesByWeek', () => {
    const w = minutesByWeek([S('2026-10-10', 1800), S('2026-10-03', 600)], '2026-10-10', 2);
    expect(w).toEqual([10, 30]);
  });
  it('tensionTrend', () => {
    const t = tensionTrend([S('2026-10-09', 600, [B('matched', 1), B('matched', 3)]), S('2026-10-10', 600, [])]);
    expect(t).toEqual([{ date: '2026-10-09', avg: 2 }]);
  });
  it('gripCompare', () => {
    const g = gripCompare([S('2026-10-09', 600, [B('matched', 0, 'easy'), B('matched', 2, 'tense'), B('traditional', 3, 'tense')])]);
    expect(g.matched.blocks).toBe(2);
    expect(g.matched.avgTension).toBe(1);
    expect(g.matched.easyShare).toBe(0.5);
    expect(g.traditional.avgTension).toBe(3);
    expect(g.traditional.easyShare).toBe(0);
  });
  it('bestTempos', () => {
    expect(bestTempos([S('d', 1, [B('matched', 0, 'easy', 80), B('matched', 0, 'easy', 90), B('matched', 0, 'tense', 120)])])).toEqual({ 'singles-8': 90 });
  });
});
