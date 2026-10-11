import { getState, useStore, type Lang } from '../store/store';
import { forHand, type WeakHand } from '../lib/hands';
import { DICT } from './dict';
import { EXERCISES_EN, GROUP_LABEL_EN, SKILL_LABEL_EN, QUALITY_LABEL_EN } from '../data/exercises.en';
import { GROUP_LABEL, QUALITY_LABEL, SKILL_LABEL, type Exercise, type Group, type Quality, type SkillId } from '../data/types';

export type TFn = (key: string, vars?: Record<string, string | number>) => string;

// Strings about traditional grip describe the physical left hand and are never mirrored.
const NO_MIRROR = new Set(['grip.traditional', 'grip.matched', 'set.gripNote', 'set.weakL', 'set.weakR', 'set.weakNote']);

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>, weak: WeakHand = 'L'): string {
  const entry = DICT[key];
  let s = entry ? entry[lang === 'ru' ? 0 : 1] : key;
  if (!NO_MIRROR.has(key)) s = forHand(s, weak);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** Русское склонение: plural('ru', 5, ['минута','минуты','минут']). Для английского берутся первые две формы. */
export function plural(lang: Lang, n: number, forms: [string, string, string]): string {
  if (lang === 'en') return n === 1 ? forms[0] : forms[1];
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

export function useT(): { t: TFn; lang: Lang } {
  const lang = useStore((s) => s.lang);
  const weak = useStore((s) => s.weakHand);
  return { t: (k, v) => translate(lang, k, v, weak), lang };
}

export interface ExText {
  title: string;
  summary: string;
  cues: string[];
  why?: string;
}

function rawExText(ex: Exercise, lang: Lang): ExText {
  if (lang === 'en') {
    const e = EXERCISES_EN[ex.id];
    if (e) return e;
  }
  return { title: ex.title, summary: ex.summary, cues: ex.cues, why: ex.why };
}

/** Exercise text as the player reads it: mirrored for a right-weak player, except traditional-grip work. */
export function exText(ex: Exercise, lang: Lang, weak: WeakHand = getState().weakHand): ExText {
  const raw = rawExText(ex, lang);
  if (weak === 'L' || ex.tradOnly) return raw;
  const f = (s: string) => forHand(s, weak);
  return { title: f(raw.title), summary: f(raw.summary), cues: raw.cues.map(f), why: raw.why ? f(raw.why) : undefined };
}

export const groupLabel = (g: Group, lang: Lang) => forHand(lang === 'en' ? GROUP_LABEL_EN[g] : GROUP_LABEL[g], getState().weakHand);
export const skillLabel = (s: SkillId, lang: Lang) => forHand(lang === 'en' ? SKILL_LABEL_EN[s] : SKILL_LABEL[s], getState().weakHand);
export const qualityLabel = (q: Quality, lang: Lang) => (lang === 'en' ? QUALITY_LABEL_EN[q] : QUALITY_LABEL[q]);
