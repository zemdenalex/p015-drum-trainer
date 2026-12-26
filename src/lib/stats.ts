// Статистика для экрана «Прогресс». Чистые функции от списка занятий.
import type { SessionLog } from '../store/store';

export function addDays(date: string, delta: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

/** Серия занятий подряд: считается до сегодня, а если сегодня ещё не играл, до вчера. */
export function streak(sessions: SessionLog[], today: string): number {
  const days = new Set(sessions.filter((s) => s.sec >= 120).map((s) => s.date));
  let d = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function minutesByDay(sessions: SessionLog[], today: string, days: number): { date: string; min: number }[] {
  const dates: string[] = [];
  const seconds = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    dates.push(date);
    seconds.set(date, 0);
  }
  for (const { date, sec } of sessions) {
    const total = seconds.get(date);
    if (total !== undefined) seconds.set(date, total + sec);
  }
  return dates.map((date) => ({ date, min: Math.round(seconds.get(date)! / 60) }));
}

export function minutesByWeek(sessions: SessionLog[], today: string, weeks: number): number[] {
  const per = minutesByDay(sessions, today, weeks * 7).map((d) => d.min);
  const out: number[] = [];
  for (let w = 0; w < weeks; w++) out.push(per.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0));
  return out;
}

/** Средний зажим левой по занятиям: берутся блоки, где игралась левая (любой блок, кроме отдыха). */
export function tensionTrend(sessions: SessionLog[], last = 14): { date: string; avg: number }[] {
  return sessions
    .filter((s) => s.blocks.length)
    .slice(-last)
    .map((s) => ({ date: s.date, avg: s.blocks.reduce((a, b) => a + b.tension, 0) / s.blocks.length }));
}

export interface GripStats {
  blocks: number;
  minutes: number;
  avgTension: number;
  easyShare: number;
}

export function gripCompare(sessions: SessionLog[]): Record<'matched' | 'traditional', GripStats> {
  const acc = {
    matched: { blocks: 0, sec: 0, tension: 0, rated: 0, easy: 0 },
    traditional: { blocks: 0, sec: 0, tension: 0, rated: 0, easy: 0 },
  };
  for (const s of sessions) {
    for (const b of s.blocks) {
      const a = acc[b.grip];
      a.blocks++;
      a.sec += b.sec;
      a.tension += b.tension;
      if (b.quality) {
        a.rated++;
        if (b.quality === 'easy') a.easy++;
      }
    }
  }
  const fin = (a: (typeof acc)['matched']): GripStats => ({
    blocks: a.blocks,
    minutes: Math.round(a.sec / 60),
    avgTension: a.blocks ? a.tension / a.blocks : 0,
    easyShare: a.rated ? a.easy / a.rated : 0,
  });
  return { matched: fin(acc.matched), traditional: fin(acc.traditional) };
}

/** Лучший чистый темп по упражнению. */
export function bestTempos(sessions: SessionLog[]): Record<string, number> {
  const best: Record<string, number> = {};
  for (const s of sessions) for (const b of s.blocks) if (b.quality === 'easy') best[b.exId] = Math.max(best[b.exId] ?? 0, b.bpm);
  return best;
}
