// Achievements, computed from the logs (never stored as "earned"): importing or editing data
// keeps them honest. Only the first time each was seen is stored, for the date and the toast.
// "left" in measurements means the weaker hand (see lib/hands.ts).
import type { L10n } from '../data/content-types';
import type { Exercise } from '../data/types';
import type { Etude } from '../data/content-types';
import type { Measurement, SessionLog } from '../store/store';
import { addDays } from './stats';
import { plural } from '../i18n';

export type AchGroup = 'hands' | 'habit' | 'tempo' | 'etudes';

export interface EtudePass {
  id: string;
  date: string;
  bpm: number;
}

export interface AchInput {
  sessions: SessionLog[];
  measurements: Measurement[];
  budgetMin: number;
  etudeLog: EtudePass[];
  exercises: Exercise[];
  etudes: Etude[];
}

export interface Achievement {
  id: string;
  group: AchGroup;
  title: L10n;
  desc: L10n;
  value: number;
  target: number;
  /** How to print value/target, e.g. '%' or ' min'. */
  unit?: L10n;
  earned: boolean;
}

const LADDER_EX = 'left-double-solo';

function best(ms: Measurement[], key: Measurement['key'], f: (m: Measurement) => number | null): number {
  let b = 0;
  for (const m of ms) if (m.key === key) { const v = f(m); if (v != null && v > b) b = v; }
  return b;
}

function longestStreak(sessions: SessionLog[]): number {
  const days = [...new Set(sessions.filter((s) => s.sec >= 120).map((s) => s.date))].sort();
  let bestRun = 0;
  let run = 0;
  let prev = '';
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    bestRun = Math.max(bestRun, run);
    prev = d;
  }
  return bestRun;
}

export function evaluate(inp: AchInput): Achievement[] {
  const { sessions, measurements: ms, etudeLog } = inp;
  const out: Achievement[] = [];
  const add = (a: Omit<Achievement, 'earned'>) => out.push({ ...a, value: Math.max(0, a.value), earned: a.value >= a.target });
  const pct: L10n = { ru: '%', en: '%' };

  // ── the gap between the hands ──
  const drop = Math.round(100 * best(ms, 'drop', (m) => (m.left != null && m.right ? m.left / m.right : null)));
  for (const [n, title] of [[60, ['Отскок просыпается', 'Rebound wakes up']], [80, ['Почти как сильная', 'Nearly the strong hand']], [95, ['Руки сравнялись', 'Hands even']]] as const) {
    add({ id: `drop-${n}`, group: 'hands', title: { ru: title[0], en: title[1] }, desc: { ru: `Сброс палочки: слабая рука даёт ${n}% отскоков сильной`, en: `Stick drop: the weaker hand gets ${n}% of the strong hand's bounces` }, value: drop, target: n, unit: pct });
  }
  const second = Math.round(100 * best(ms, 'second', (m) => m.left ?? null));
  for (const n of [80, 90]) {
    add({ id: `second-${n}`, group: 'hands', title: { ru: n === 80 ? 'Вторая нота слышна' : 'Ровные двойки', en: n === 80 ? 'Second note heard' : 'Even doubles' }, desc: { ru: `Микрофон: вторая нота двойки слабой рукой — ${n}% от первой`, en: `Mic: the weaker hand's second double-stroke note is ${n}% of the first` }, value: second, target: n, unit: pct });
  }
  const vol = Math.round(100 * best(ms, 'volume', (m) => (m.left ? Math.min(m.left, 1 / m.left) : null)));
  add({ id: 'volume-90', group: 'hands', title: { ru: 'Одна громкость', en: 'One volume' }, desc: { ru: 'Микрофон: руки звучат одинаково громко (90% и ближе)', en: 'Mic: both hands equally loud (within 90%)' }, value: vol, target: 90, unit: pct });

  const ladder = new Set<number>();
  for (const s of sessions) for (const b of s.blocks) if (b.exId === LADDER_EX && b.quality === 'easy') ladder.add(Math.round(b.bpm / 5) * 5);
  for (const n of [3, 6, 10]) {
    add({ id: `ladder-${n}`, group: 'hands', title: { ru: `Лесенка: ${n} ступеней`, en: `Ladder: ${n} steps` }, desc: { ru: `Двойные слабой рукой чисто и легко на ${n} разных темпах`, en: `Weaker-hand doubles clean and easy at ${n} different tempos` }, value: ladder.size, target: n });
  }
  const min: L10n = { ru: ' мин', en: ' min' };
  for (const n of [12, 16, 20]) {
    add({ id: `budget-${n}`, group: 'hands', title: { ru: `Выносливость: ${n} минут`, en: `Stamina: ${n} minutes` }, desc: { ru: `Бюджет тяжёлой работы слабой руки вырос до ${n} минут (растёт только после спокойных занятий)`, en: `Weaker-hand heavy-work budget grew to ${n} minutes (it grows only after calm sessions)` }, value: inp.budgetMin, target: n, unit: min });
  }

  // ── habit ──
  const run = longestStreak(sessions);
  for (const n of [3, 7, 30]) {
    const days = plural('ru', n, ['день', 'дня', 'дней']);
    add({ id: `streak-${n}`, group: 'habit', title: { ru: `${n} ${days} подряд`, en: `${n} days in a row` }, desc: { ru: `Занимался ${n} ${days} подряд (от 2 минут в день)`, en: `Practised ${n} days in a row (2+ minutes a day)` }, value: run, target: n });
  }
  const hours = sessions.reduce((a, s) => a + s.sec, 0) / 3600;
  for (const n of [1, 10, 50, 100]) {
    add({ id: `hours-${n}`, group: 'habit', title: { ru: `${n} ч за пэдом`, en: `${n} h on the pad` }, desc: { ru: `Всего ${n} ч занятий`, en: `${n} h of practice in total` }, value: Math.floor(hours * 10) / 10, target: n, unit: { ru: ' ч', en: ' h' } });
  }
  const byDay = new Map<string, number>();
  for (const s of sessions) byDay.set(s.date, (byDay.get(s.date) ?? 0) + s.sec);
  const longest = Math.round(Math.max(0, ...byDay.values()) / 60);
  add({ id: 'long-day', group: 'habit', title: { ru: 'Большой день', en: 'Big day' }, desc: { ru: 'Два часа занятий за один день', en: 'Two hours of practice in one day' }, value: longest, target: 120, unit: min });
  const calm = sessions.filter((s) => s.blocks.length && !s.pain && s.blocks.every((b) => b.tension <= 1)).length;
  add({ id: 'calm-10', group: 'habit', title: { ru: 'Без зажима', en: 'No clamping' }, desc: { ru: '10 занятий без напряжения выше «немного»', en: '10 sessions with tension never above "a little"' }, value: calm, target: 10 });

  // ── tempo ──
  const exById = new Map(inp.exercises.map((e) => [e.id, e]));
  const atGoal = new Set<string>();
  let singlesBest = 0;
  for (const s of sessions) for (const b of s.blocks) {
    const ex = exById.get(b.exId);
    if (!ex || b.quality !== 'easy') continue;
    if (!ex.free && b.bpm >= ex.bpm.max) atGoal.add(ex.id);
    if (ex.group === 'singles') singlesBest = Math.max(singlesBest, b.bpm);
  }
  for (const n of [1, 5, 15, 30]) {
    add({ id: `goal-${n}`, group: 'tempo', title: { ru: n === 1 ? 'Первая цель' : `Цели: ${n}`, en: n === 1 ? 'First goal' : `Goals: ${n}` }, desc: { ru: `${n} упр. чисто и легко на целевом темпе`, en: `${n} exercise(s) clean and easy at goal tempo` }, value: atGoal.size, target: n });
  }
  const bpm: L10n = { ru: ' уд/мин', en: ' BPM' };
  for (const n of [150, 200, 300]) {
    add({ id: `singles-${n}`, group: 'tempo', title: { ru: `Одиночные ${n}`, en: `Singles ${n}` }, desc: { ru: `Одиночные чисто и легко на ${n} уд/мин`, en: `Singles clean and easy at ${n} BPM` }, value: singlesBest, target: n, unit: bpm });
  }

  // ── etudes ──
  const passed = new Set<string>();
  const etById = new Map(inp.etudes.map((e) => [e.id, e]));
  for (const p of etudeLog) { const e = etById.get(p.id); if (e && p.bpm >= e.bpm.max) passed.add(e.id); }
  add({ id: 'etude-first', group: 'etudes', title: { ru: 'Первый этюд', en: 'First etude' }, desc: { ru: 'Этюд целиком на целевом темпе', en: 'An etude all the way through at goal tempo' }, value: [...passed].filter((id) => etById.get(id)?.kind === 'pad').length, target: 1 });
  add({ id: 'kit-first', group: 'etudes', title: { ru: 'За установкой', en: 'Behind the kit' }, desc: { ru: 'Пьеса для установки целиком на целевом темпе', en: 'A kit piece all the way through at goal tempo' }, value: [...passed].filter((id) => etById.get(id)?.kind === 'kit').length, target: 1 });
  for (const lvl of [1, 2, 3, 4, 5] as const) {
    const all = inp.etudes.filter((e) => e.level === lvl);
    if (!all.length) continue;
    add({ id: `etudes-level-${lvl}`, group: 'etudes', title: { ru: `Уровень ${lvl} пройден`, en: `Level ${lvl} cleared` }, desc: { ru: `Все этюды и пьесы уровня ${lvl} на целевом темпе`, en: `Every etude and piece of level ${lvl} at goal tempo` }, value: all.filter((e) => passed.has(e.id)).length, target: all.length });
  }
  return out;
}

/** Ids earned now but not recorded yet. */
export function newlyEarned(list: Achievement[], seen: Record<string, string>): string[] {
  return list.filter((a) => a.earned && !seen[a.id]).map((a) => a.id);
}
