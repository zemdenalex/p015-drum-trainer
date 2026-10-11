import type { Subdiv } from '../lib/pattern';

export type Grip = 'matched' | 'traditional';
export type Lead = 'R' | 'L';

/** Навыки, по которым считается уровень. */
export type SkillId =
  | 'relax'
  | 'singles'
  | 'leftSolo'
  | 'doubles'
  | 'paradiddles'
  | 'rudiments'
  | 'dynamics'
  | 'groove'
  | 'endurance';

export type Group =
  | 'relax'
  | 'left'
  | 'singles'
  | 'doubles'
  | 'paradiddles'
  | 'rolls'
  | 'flams'
  | 'accents'
  | 'groove'
  | 'endurance';

export interface Exercise {
  id: string;
  title: string;
  group: Group;
  skill: SkillId;
  /** Рисунок в записи из pattern.ts */
  pattern: string;
  subdiv: Subdiv;
  /** Темп в ударах (четвертях) в минуту */
  bpm: { min: number; start: number; max: number; step: number };
  level: 1 | 2 | 3 | 4 | 5;
  /** Нагрузка на левую: 0 нет, 1 лёгкая, 2 заметная, 3 тяжёлая */
  leftLoad: 0 | 1 | 2 | 3;
  summary: string;
  cues: string[];
  why?: string;
  defaultMinutes: number;
  /** Без метронома: только таймер и подсказки */
  free?: boolean;
  /** Можно переворачивать (вести левой) */
  canSwap?: boolean;
  /** Всегда играть традиционным хватом */
  tradOnly?: boolean;
  intervals?: { workSec: number; restSec: number };
}

export const GROUP_LABEL: Record<Group, string> = {
  relax: 'Расслабление',
  left: 'Левая рука',
  singles: 'Одиночные',
  doubles: 'Двойные',
  paradiddles: 'Парадиддлы',
  rolls: 'Россыпи',
  flams: 'Флэмы',
  accents: 'Акценты и динамика',
  groove: 'Грувы',
  endurance: 'Выносливость',
};

export const SKILL_LABEL: Record<SkillId, string> = {
  relax: 'Расслабление',
  singles: 'Одиночные',
  leftSolo: 'Левая соло',
  doubles: 'Двойные',
  paradiddles: 'Парадиддлы',
  rudiments: 'Рудименты',
  dynamics: 'Динамика',
  groove: 'Грув',
  endurance: 'Выносливость',
};

export type Quality = 'easy' | 'tense' | 'sloppy' | 'fail';

export const QUALITY_LABEL: Record<Quality, string> = {
  easy: 'Чисто и легко',
  tense: 'Чисто, но с напряжением',
  sloppy: 'Сбивался',
  fail: 'Не получилось',
};
