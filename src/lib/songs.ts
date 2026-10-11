// Чистая логика режима песен: разметка тактов по разделам, циклы, лесенка скорости.
export interface Section {
  name: string;
  bars: number;
}

export function totalBars(sections: Section[]): number {
  return sections.reduce((a, s) => a + Math.max(0, s.bars), 0);
}

export interface SectionPos {
  index: number;
  barInSection: number;
  sectionBars: number;
  done: boolean;
}

/** В каком разделе находится такт `bar` (с нуля). Если треков больше нет, done = true. */
export function sectionAt(sections: Section[], bar: number): SectionPos {
  let start = 0;
  for (let i = 0; i < sections.length; i++) {
    const n = Math.max(0, sections[i].bars);
    if (bar < start + n) return { index: i, barInSection: bar - start, sectionBars: n, done: false };
    start += n;
  }
  const last = Math.max(0, sections.length - 1);
  return { index: last, barInSection: sections[last]?.bars ?? 0, sectionBars: sections[last]?.bars ?? 0, done: true };
}

/** Диапазон тактов [from, to) для зацикливания раздела или всей песни. */
export function loopRange(sections: Section[], loopSection: number | null): { from: number; to: number } {
  if (loopSection === null || !sections[loopSection]) return { from: 0, to: totalBars(sections) };
  let from = 0;
  for (let i = 0; i < loopSection; i++) from += sections[i].bars;
  return { from, to: from + sections[loopSection].bars };
}

/** Такт для показа при бесконечном метрономе: если цикл включён, номер заворачивается в диапазон. */
export function displayBar(bar: number, range: { from: number; to: number }, loop: boolean): number {
  const len = range.to - range.from;
  if (len <= 0) return bar;
  if (!loop) return bar;
  return range.from + (((bar % len) + len) % len);
}

export function nextSpeed(current: number, target: number, step: number): number {
  return Math.min(target, current + step);
}

export const SPEED_MIN = 40;
export const SPEED_MAX = 125;
export const clampSpeed = (s: number) => Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(s)));

export function secondsPerBar(bpm: number, beats: number, speedPct: number): number {
  return (60 / (bpm * (speedPct / 100))) * beats;
}

/** Метка раздела, к которой относится время t (для режима с аудио). */
export function markAt(marks: { name: string; t: number }[], t: number): number {
  let idx = -1;
  for (let i = 0; i < marks.length; i++) if (marks[i].t <= t + 0.001) idx = i;
  return idx;
}
