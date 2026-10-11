// Генератор плана дня. Чистая функция: один и тот же ввод даёт один и тот же план.
import { EXERCISES } from '../data/exercises';
import type { Exercise, Grip, SkillId } from '../data/types';
import type { HandState, SessionLog } from '../store/store';

export type BlockKind = 'warm' | 'left' | 'main' | 'rudiment' | 'groove' | 'rest' | 'cool';

export interface PlanBlock {
  kind: BlockKind;
  exId: string;
  minutes: number;
  bpm: number;
  lead: 'R' | 'L';
  /** Тяжёлая для левой (leftLoad >= 2) */
  heavy: boolean;
}

export interface PlanInput {
  date: string;
  minutes: number;
  handState: HandState;
  leftBudgetMin: number;
  skill: Record<SkillId, number>;
  tempo: Record<string, number>;
  grip: Grip;
  muted: string[];
  sessions: SessionLog[];
}

export interface Plan {
  blocks: PlanBlock[];
  totalMin: number;
  heavyMin: number;
  budgetMin: number;
}

export const HAND_FACTOR: Record<HandState, number> = { fresh: 1, tired: 0.6, sore: 0.25 };
export const HEAVY_CHUNK_MAX = 5;
export const HEAVY_CHUNK_MIN = 2;

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));

/** Простой детерминированный генератор (mulberry32). */
export function rng(seedStr: string): () => number {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startBpm(ex: Exercise, tempo: Record<string, number>, hand: HandState): number {
  let b = tempo[ex.id] ?? ex.bpm.start;
  if (hand === 'tired') b *= 0.9;
  if (hand === 'sore') b *= 0.8;
  b = Math.round(b / ex.bpm.step) * ex.bpm.step;
  return Math.min(ex.bpm.max, Math.max(ex.bpm.min, b));
}

function recentIds(sessions: SessionLog[], n: number): Set<string> {
  const ids = new Set<string>();
  for (const s of sessions.slice(-n)) for (const b of s.blocks) ids.add(b.exId);
  return ids;
}

function pickWeighted<T>(items: T[], weight: (x: T) => number, rand: () => number): T | null {
  const w = items.map((x) => Math.max(0.01, weight(x)));
  const sum = w.reduce((a, b) => a + b, 0);
  if (!items.length) return null;
  let r = rand() * sum;
  for (let i = 0; i < items.length; i++) {
    r -= w[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

/** Распределение минут по этапам: сумма всегда равна total. */
export function splitMinutes(total: number): { warm: number; left: number; main: number; rudiment: number; groove: number; cool: number } {
  const warm = Math.max(3, Math.min(10, Math.round(total * 0.12)));
  const cool = Math.max(2, Math.min(6, Math.round(total * 0.07)));
  let rest = total - warm - cool;
  const short = total <= 20;
  const left = Math.round(rest * (short ? 0.4 : 0.3));
  const main = Math.round(rest * (short ? 0.6 : 0.33));
  const rudiment = short ? 0 : Math.round(rest * 0.15);
  let groove = short ? 0 : rest - left - main - rudiment;
  if (!short && groove < 0) groove = 0;
  rest = left + main + rudiment + groove;
  // добиваем остаток в main, чтобы сумма сошлась
  const diff = total - warm - cool - rest;
  return { warm, left, main: main + diff, rudiment, groove, cool };
}

export function buildPlan(input: PlanInput): Plan {
  const rand = rng(`${input.date}|${input.minutes}|${input.handState}`);
  const budget = input.handState === 'sore' ? 0 : Math.max(2, Math.round(input.leftBudgetMin * HAND_FACTOR[input.handState]));
  const heavyCap = Math.min(budget, Math.round(input.minutes * 0.45));
  const split = splitMinutes(input.minutes);
  const recent = recentIds(input.sessions, 3);
  const usable = EXERCISES.filter((e) => !input.muted.includes(e.id) && (!e.tradOnly || input.grip === 'traditional'));
  const lvl = (e: Exercise) => input.skill[e.skill] ?? 2;
  const fits = (e: Exercise) => e.level <= Math.round(lvl(e)) + 1;
  const weight = (e: Exercise) => {
    const weak = 1 + Math.max(0, 3.5 - lvl(e));
    const fresh = recent.has(e.id) ? 0.45 : 1.4;
    return weak * fresh;
  };

  const used = new Set<string>();
  const blocks: PlanBlock[] = [];
  let heavyLeft = heavyCap;

  const mk = (kind: BlockKind, ex: Exercise, minutes: number): PlanBlock => ({
    kind,
    exId: ex.id,
    minutes,
    bpm: startBpm(ex, input.tempo, input.handState),
    lead: kind === 'left' && ex.canSwap ? 'L' : 'R',
    heavy: ex.leftLoad >= 2,
  });

  const scale = Math.min(2, Math.max(0.8, input.minutes / 45));
  const light = usable.filter((e) => e.leftLoad < 2 && !e.tradOnly && e.id !== 'relax-drop' && e.id !== 'cool-slow' && e.group !== 'endurance');

  /** Заполняет этап упражнениями, пока есть минуты и бюджет тяжёлой нагрузки. Возвращает остаток минут. */
  function fill(kind: BlockKind, minutes: number, pool: Exercise[], chunk: [number, number]) {
    let left = minutes;
    let guard = 0;
    const lastWork = () => [...blocks].reverse().find((b) => b.kind !== 'rest')?.exId;
    while (left >= 1 && guard++ < 60) {
      if (left < 2) {
        // не создаём минутных блоков: хвост уходит в предыдущий лёгкий блок этого же этапа
        const last = blocks[blocks.length - 1];
        if (last && last.kind === kind && !last.heavy) {
          last.minutes += left;
          left = 0;
        }
        break;
      }
      const prevHeavy = !!blocks[blocks.length - 1]?.heavy;
      const heavyOk = heavyLeft >= HEAVY_CHUNK_MIN && (!prevHeavy || left >= HEAVY_CHUNK_MIN + 1);
      const ok = (e: Exercise) => !used.has(e.id) && fits(e) && e.id !== lastWork() && (e.leftLoad < 2 || heavyOk);
      let cand = pool.filter(ok);
      if (!cand.length) {
        // пул исчерпан: разрешаем второй проход (плотные планы на 60-120 минут)
        for (const e of pool) used.delete(e.id);
        cand = pool.filter(ok);
      }
      if (!cand.length) cand = light.filter((e) => fits(e) && e.id !== lastWork());
      const ex = pickWeighted(cand, weight, rand);
      if (!ex) break;
      const want = Math.round((chunk[0] + chunk[1]) / 2 * scale);
      let m = Math.min(left, Math.max(chunk[0], Math.min(chunk[1] * 2, want)), 8);
      if (ex.leftLoad >= 2) m = Math.min(m, HEAVY_CHUNK_MAX, heavyLeft);
      if (m < 1) break;
      if (left - m < 2 && ex.leftLoad < 2) m = left; // не оставляем мелких хвостов
      used.add(ex.id);
      const prev = blocks[blocks.length - 1];
      if (ex.leftLoad >= 2 && prev?.heavy) {
        // после тяжёлого блока подряд ещё один: вставляем минуту отдыха
        const rest = BY_ID.get('relax-drop')!;
        blocks.push({ kind: 'rest', exId: rest.id, minutes: 1, bpm: rest.bpm.start, lead: 'R', heavy: false });
        left = Math.max(0, left - 1);
        if (left < m) m = left;
        if (m < 1) break;
      }
      blocks.push(mk(kind, ex, m));
      if (ex.leftLoad >= 2) heavyLeft -= m;
      left -= m;
    }
    return left;
  }

  const isWarm = (e: Exercise) => e.group === 'relax' && e.id !== 'cool-slow' && !e.tradOnly;
  const warmPool = usable.filter(isWarm);
  const leftPool = usable.filter((e) => (e.group === 'left' || e.skill === 'doubles') && e.id !== 'endur-left-80');
  const mainPool = usable.filter((e) => (['singles', 'paradiddles', 'accents'].includes(e.group) && e.id !== 'acc-ghost') || e.id === 'doubles-trip');
  const rudPool = usable.filter((e) => e.group === 'rolls' || e.group === 'flams');
  const groovePool = usable.filter((e) => e.group === 'groove' || e.id === 'acc-ghost');

  // Разминка всегда начинается со сброса палочки (главный ориентир)
  const drop = BY_ID.get('relax-drop');
  let warmLeft = split.warm;
  if (drop && !input.muted.includes(drop.id)) {
    const m = Math.min(2, warmLeft);
    used.add(drop.id);
    blocks.push(mk('warm', drop, m));
    warmLeft -= m;
  }
  fill('warm', warmLeft, warmPool, [2, 3]);

  // Традиционный хват (решение Дениса 11.10): свой ежедневный блок 5–10 минут после разминки,
  // своя лесенка упражнений, тяжёлая часть идёт из того же бюджета слабой руки
  if (input.grip === 'traditional') {
    const track = tradTrack(input.tempo, input.muted);
    const tradMin = tradMinutes(input.minutes);
    const parts: [Exercise, number][] = [];
    const cur = track.current;
    const curHeavy = cur.leftLoad >= 2;
    const curMin = Math.min(HEAVY_CHUNK_MAX, tradMin, curHeavy ? heavyLeft : tradMin);
    if (curMin >= HEAVY_CHUNK_MIN) parts.push([cur, curMin]);
    const restMin = tradMin - (parts[0]?.[1] ?? 0);
    // остаток — лёгкие четверти трад-хватом (повторение основы, без нагрузки)
    const base = BY_ID.get('trad-grip');
    if (restMin >= 1 && base && !input.muted.includes(base.id) && base.id !== cur.id) parts.push([base, restMin]);
    else if (restMin >= 1 && parts.length) parts[0][1] += restMin;
    else if (restMin >= 1 && base && !input.muted.includes(base.id)) parts.push([base, restMin]);
    let tradTotal = 0;
    for (const [ex, m] of parts) {
      used.add(ex.id);
      blocks.push(mk('warm', ex, m));
      if (ex.leftLoad >= 2) heavyLeft -= m;
      tradTotal += m;
    }
    split.main = Math.max(0, split.main - tradTotal);
  }

  const warmDone = blocks.reduce((a, b) => a + b.minutes, 0);
  void warmDone;
  const leftRest = fill('left', split.left, leftPool, [2, 4]);
  const mainRest = fill('main', split.main + leftRest, mainPool, [4, 6]);
  const rudRest = fill('rudiment', split.rudiment + mainRest, rudPool, [4, 6]);
  fill('groove', split.groove + rudRest, groovePool, [4, 7]);

  const cool = BY_ID.get('cool-slow');
  if (cool) blocks.push(mk('cool', cool, split.cool));

  // Подгоняем сумму: разница уходит в последний лёгкий блок перед остыванием, а если его нет, в остывание
  const sum = blocks.reduce((a, b) => a + b.minutes, 0);
  if (sum !== input.minutes && blocks.length > 1) {
    const diff = input.minutes - sum;
    const target = [...blocks.slice(0, -1)].reverse().find((b) => !b.heavy && b.kind !== 'rest') ?? blocks[blocks.length - 1];
    target.minutes = Math.max(1, target.minutes + diff);
  }

  const heavyMin = blocks.filter((b) => b.heavy).reduce((a, b) => a + b.minutes, 0);
  return { blocks, totalMin: blocks.reduce((a, b) => a + b.minutes, 0), heavyMin, budgetMin: budget };
}

/** Minutes of the traditional-grip block: 5–10 a day, never more than a third of a short session. */
export function tradMinutes(sessionMin: number): number {
  if (sessionMin < 30) return 5;
  if (sessionMin < 60) return 7;
  return 10;
}

/** Trad exercises in order; the next opens once the previous reached its goal tempo cleanly. */
export const TRAD_LADDER = ['trad-grip', 'trad-taps', 'trad-doubles', 'trad-accents'];

export function tradTrack(tempo: Record<string, number>, muted: string[]): { current: Exercise; step: number } {
  const ladder = TRAD_LADDER.map((id) => BY_ID.get(id)).filter((e): e is Exercise => !!e && !muted.includes(e.id));
  let i = 0;
  while (i < ladder.length - 1 && (tempo[ladder[i].id] ?? 0) >= ladder[i].bpm.max) i++;
  return { current: ladder[i] ?? BY_ID.get('trad-grip')!, step: i };
}

/** Бюджет левой: растёт после спокойных занятий, падает после зажимов. */
export function nextBudget(current: number, session: Pick<SessionLog, 'blocks' | 'pain'>): number {
  if (session.pain) return Math.max(4, current - 2);
  const heavy = session.blocks.filter((b) => (BY_ID.get(b.exId)?.leftLoad ?? 0) >= 2);
  if (!heavy.length) return current;
  const worst = Math.max(...heavy.map((b) => b.tension));
  if (worst >= 3) return Math.max(4, current - 2);
  if (worst <= 1) return Math.min(30, current + 1);
  return current;
}

/** Адаптация темпа по оценке блока: два чистых подхода подряд дают шаг вверх, зажим даёт два шага вниз. */
export function adaptTempo(ex: Exercise, bpm: number, quality: 'easy' | 'tense' | 'sloppy' | 'fail', streak: number): { bpm: number; streak: number } {
  const st = ex.bpm.step;
  const clamp = (x: number) => Math.min(ex.bpm.max, Math.max(ex.bpm.min, Math.round(x)));
  if (quality === 'easy') {
    const s = streak + 1;
    return s >= 2 ? { bpm: clamp(bpm + st), streak: 0 } : { bpm, streak: s };
  }
  if (quality === 'tense') return { bpm: clamp(bpm - 2 * st), streak: 0 };
  if (quality === 'sloppy') return { bpm: clamp(bpm - st), streak: 0 };
  return { bpm: clamp(bpm - 2 * st), streak: 0 };
}
