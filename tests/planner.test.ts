import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../src/data/exercises';
import { adaptTempo, buildPlan, nextBudget, splitMinutes, type PlanInput } from '../src/lib/planner';
import { defaultState } from '../src/store/store';

const BY = new Map(EXERCISES.map((e) => [e.id, e]));
function input(over: Partial<PlanInput> = {}): PlanInput {
  const s = defaultState();
  return { date: '2026-10-10', minutes: 45, handState: 'fresh', leftBudgetMin: 8, skill: s.skill, tempo: {}, grip: 'matched', muted: [], sessions: [], ...over };
}

describe('splitMinutes', () => {
  it('сумма равна запрошенному времени', () => {
    for (const t of [15, 20, 30, 45, 60, 90, 120]) {
      const s = splitMinutes(t);
      expect(s.warm + s.left + s.main + s.rudiment + s.groove + s.cool).toBe(t);
      expect(Object.values(s).every((x) => x >= 0)).toBe(true);
    }
  });
});

describe('buildPlan', () => {
  it('детерминирован', () => {
    expect(buildPlan(input())).toEqual(buildPlan(input()));
  });
  it('другая дата даёт другой план (хотя бы иногда)', () => {
    const a = JSON.stringify(buildPlan(input({ date: '2026-10-10' })).blocks.map((b) => b.exId));
    const diff = ['2026-10-11', '2026-10-12', '2026-10-13', '2026-10-14'].some((d) => JSON.stringify(buildPlan(input({ date: d })).blocks.map((b) => b.exId)) !== a);
    expect(diff).toBe(true);
  });
  for (const minutes of [15, 30, 45, 60, 90, 120]) {
    it(`${minutes} мин: сумма, начало со сброса, остывание в конце, нет подряд повторов и коротких блоков`, () => {
      const p = buildPlan(input({ minutes }));
      expect(p.totalMin).toBe(minutes);
      expect(p.blocks[0].exId).toBe('relax-drop');
      expect(p.blocks[p.blocks.length - 1].exId).toBe('cool-slow');
      const work = p.blocks.filter((b) => b.kind !== 'rest').map((b) => b.exId);
      for (let i = 1; i < work.length; i++) expect(work[i]).not.toBe(work[i - 1]);
      if (minutes <= 30) expect(new Set(work).size).toBe(work.length);
      expect(p.blocks.filter((b) => b.kind !== 'rest').every((b) => b.minutes >= 2)).toBe(true);
      expect(p.blocks.every((b) => b.minutes >= 1)).toBe(true);
    });
  }
  it('тяжёлая нагрузка левой не превышает бюджет', () => {
    for (const hs of ['fresh', 'tired', 'sore'] as const) {
      for (const minutes of [30, 60, 120]) {
        const p = buildPlan(input({ minutes, handState: hs }));
        expect(p.heavyMin).toBeLessThanOrEqual(p.budgetMin);
        expect(p.blocks.filter((b) => b.heavy).every((b) => b.minutes <= 5)).toBe(true);
      }
    }
  });
  it('усталая рука получает меньший бюджет и мягкие темпы', () => {
    const f = buildPlan(input({ handState: 'fresh', tempo: { 'singles-8': 120 } }));
    const t = buildPlan(input({ handState: 'sore', tempo: { 'singles-8': 120 } }));
    expect(t.budgetMin).toBeLessThan(f.budgetMin);
  });
  it('тяжёлые блоки подряд разделены отдыхом', () => {
    for (const d of ['2026-10-10', '2026-10-11', '2026-10-12', '2026-10-13']) {
      const p = buildPlan(input({ date: d, minutes: 120, leftBudgetMin: 30 }));
      for (let i = 1; i < p.blocks.length; i++) {
        expect(p.blocks[i].heavy && p.blocks[i - 1].heavy).toBe(false);
      }
    }
  });
  it('традиционный хват добавляет блок trad-grip, matched нет', () => {
    expect(buildPlan(input({ grip: 'traditional' })).blocks.some((b) => b.exId === 'trad-grip')).toBe(true);
    expect(buildPlan(input({ grip: 'matched' })).blocks.some((b) => b.exId === 'trad-grip')).toBe(false);
  });
  it('скрытые упражнения не попадают в план', () => {
    const p = buildPlan(input({ muted: ['singles-8', 'groove-8beat'] }));
    expect(p.blocks.some((b) => b.exId === 'singles-8' || b.exId === 'groove-8beat')).toBe(false);
  });
  it('темпы в границах упражнения', () => {
    const p = buildPlan(input({ minutes: 90, tempo: { 'singles-8': 999 } }));
    for (const b of p.blocks) {
      const e = BY.get(b.exId)!;
      expect(b.bpm).toBeGreaterThanOrEqual(e.bpm.min);
      expect(b.bpm).toBeLessThanOrEqual(e.bpm.max);
    }
  });
});

describe('nextBudget', () => {
  const heavyBlock = (tension: 0 | 1 | 2 | 3) => ({ exId: 'left-solo-8', planSec: 180, sec: 180, bpm: 70, tension, grip: 'matched' as const, lead: 'L' as const });
  it('растёт после спокойного занятия', () => expect(nextBudget(8, { blocks: [heavyBlock(1)], pain: false })).toBe(9));
  it('падает после зажима', () => expect(nextBudget(8, { blocks: [heavyBlock(3)], pain: false })).toBe(6));
  it('падает при боли и не уходит ниже 4', () => expect(nextBudget(5, { blocks: [], pain: true })).toBe(4));
  it('не растёт выше 30', () => expect(nextBudget(30, { blocks: [heavyBlock(0)], pain: false })).toBe(30));
  it('без тяжёлых блоков не меняется', () => expect(nextBudget(8, { blocks: [], pain: false })).toBe(8));
});

describe('adaptTempo', () => {
  const ex = BY.get('singles-8')!;
  it('шаг вверх после двух чистых подряд', () => {
    const a = adaptTempo(ex, 80, 'easy', 0);
    expect(a).toEqual({ bpm: 80, streak: 1 });
    expect(adaptTempo(ex, 80, 'easy', a.streak).bpm).toBe(80 + ex.bpm.step);
  });
  it('зажим снижает на два шага, не ниже минимума', () => {
    expect(adaptTempo(ex, 80, 'tense', 1).bpm).toBe(80 - 2 * ex.bpm.step);
    expect(adaptTempo(ex, ex.bpm.min, 'fail', 0).bpm).toBe(ex.bpm.min);
  });
});

describe('traditional-grip track', () => {
  const trad = (p: ReturnType<typeof buildPlan>) => p.blocks.filter((b) => BY.get(b.exId)?.tradOnly);
  const sum = (bs: { minutes: number }[]) => bs.reduce((a, b) => a + b.minutes, 0);

  it('appears only with traditional grip, 5–10 minutes depending on the session', () => {
    expect(trad(buildPlan(input({ grip: 'matched' })))).toEqual([]);
    expect(sum(trad(buildPlan(input({ grip: 'traditional', minutes: 15 }))))).toBe(5);
    expect(sum(trad(buildPlan(input({ grip: 'traditional', minutes: 45 }))))).toBe(7);
    expect(sum(trad(buildPlan(input({ grip: 'traditional', minutes: 120 }))))).toBe(10);
  });

  it('advances the ladder only after the previous step reached its goal tempo', () => {
    const first = trad(buildPlan(input({ grip: 'traditional' })));
    expect(first[0].exId).toBe('trad-grip');
    const next = trad(buildPlan(input({ grip: 'traditional', tempo: { 'trad-grip': 80, 'trad-taps': 90 } })));
    expect(next[0].exId).toBe('trad-doubles');
  });

  it('heavy trad work comes out of the weak-hand budget, and a sore hand gets none', () => {
    const tempo = { 'trad-grip': 80, 'trad-taps': 90 };
    for (const minutes of [30, 45, 90, 120]) {
      const p = buildPlan(input({ grip: 'traditional', minutes, tempo }));
      expect(p.heavyMin, `${minutes} min`).toBeLessThanOrEqual(p.budgetMin);
      expect(trad(p).every((b) => b.minutes <= 5 || !b.heavy)).toBe(true);
    }
    const sore = buildPlan(input({ grip: 'traditional', handState: 'sore', tempo }));
    expect(sore.heavyMin).toBe(0);
    expect(trad(sore).length).toBeGreaterThan(0);
    expect(trad(sore).every((b) => !b.heavy)).toBe(true);
  });

  it('plans still add up to the requested minutes', () => {
    for (const minutes of [15, 30, 45, 60, 90, 120]) {
      expect(buildPlan(input({ grip: 'traditional', minutes })).totalMin).toBe(minutes);
    }
  });
});
