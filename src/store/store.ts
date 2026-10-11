// Всё состояние приложения: один JSON в localStorage. Аудио песен лежат в IndexedDB (см. songs).
import { useSyncExternalStore } from 'react';
import type { Grip, Quality, SkillId } from '../data/types';
import { defaultProfile, type LatencyProfile } from '../audio/latency';

export type Lang = 'ru' | 'en';
export type ThemePref = 'system' | 'light' | 'dark';
export type HandState = 'fresh' | 'tired' | 'sore';
export type Tension = 0 | 1 | 2 | 3;

export interface BlockLog {
  exId: string;
  planSec: number;
  sec: number;
  bpm: number;
  quality?: Quality;
  tension: Tension;
  grip: Grip;
  lead: 'R' | 'L';
}

export interface SessionLog {
  id: string;
  date: string; // YYYY-MM-DD, локальная
  startedAt: number;
  planMin: number;
  sec: number;
  handState: HandState;
  pain: boolean;
  blocks: BlockLog[];
}

/** Результаты замеров левой/правой руки. */
export type MetricKey = 'drop' | 'second' | 'volume' | 'tension' | 'timing' | 'lag';
export interface Measurement {
  id: string;
  date: string;
  key: MetricKey;
  left?: number;
  right?: number;
  grip: Grip;
  source: 'self' | 'mic';
}

export type SectionStatus = 'work' | 'better' | 'ready';

export interface SongMeta {
  id: string;
  title: string;
  /** есть ли аудиофайл в IndexedDB */
  hasAudio: boolean;
  bpm: number;
  beatsPerBar: number;
  /** Rehearsal map: optional per-section note, status and best speed (%) reached in a full looped pass. */
  sections: { name: string; bars: number; note?: string; status?: SectionStatus; best?: number }[];
  /** ручные отметки для режима с аудио, секунды */
  marks: { name: string; t: number }[];
  targetSpeed: number;
  lastSpeed: number;
  note?: string;
}

/** Per-beat click voice: 'default' uses MetroPrefs.sound; pitch in semitones (−12..+12). */
export interface BeatVoice {
  sound: string;
  pitch: number;
}

export function fitVoices(v: BeatVoice[] | undefined, beats: number): BeatVoice[] {
  const out = (v ?? []).slice(0, beats);
  while (out.length < beats) out.push({ sound: 'default', pitch: 0 });
  return out;
}

export interface MetroPrefs {
  bpm: number;
  beatsPerBar: number;
  subdiv: 1 | 2 | 3 | 4;
  accents: ('A' | 'N' | 'M')[];
  clickSub: boolean;
  volume: number;
  subVolume: number;
  /** Default sound id (synth or sample). */
  sound: string;
  voices: BeatVoice[];
  countInBars: number;
  gap: { barsOn: number; barsOff: number } | null;
  trainer: { everyBars: number; step: number; maxBpm: number } | null;
}

export interface AppState {
  v: 1;
  lang: Lang;
  theme: ThemePref;
  grip: Grip;
  latency: { active: string; profiles: LatencyProfile[] };
  leftBudgetMin: number;
  handState: HandState;
  planMin: number;
  sessions: SessionLog[];
  measurements: Measurement[];
  /** Последний темп упражнения (уд/мин) */
  tempo: Record<string, number>;
  /** Подряд чистых заходов по упражнению */
  streak: Record<string, number>;
  /** Уровень навыка 0..5 */
  skill: Record<SkillId, number>;
  /** Пройдена ли первичная диагностика */
  diagnosed: boolean;
  songs: SongMeta[];
  metro: MetroPrefs;
  micDeviceId: string;
  /** Упражнения, которые пользователь скрыл из плана */
  muted: string[];
  /** Floating metronome button on every screen */
  metroFab: boolean;
  /** The weaker hand. Data is written with L = weaker; 'R' mirrors it on screen and in sound. */
  weakHand: 'L' | 'R';
  /** Etudes played all the way through: id, date, slowest tempo during the pass. */
  etudeLog: { id: string; date: string; bpm: number }[];
  /** Achievement id -> date first seen earned. Earned state itself is computed from the logs. */
  achSeen: Record<string, string>;
  /** Set after the first evaluation, so an existing diary is recorded without a burst of toasts. */
  achInit: boolean;
}

export const SKILLS: SkillId[] = ['relax', 'singles', 'leftSolo', 'doubles', 'paradiddles', 'rudiments', 'dynamics', 'groove', 'endurance'];

export function defaultState(): AppState {
  const skill = {} as Record<SkillId, number>;
  for (const s of SKILLS) skill[s] = 2;
  return {
    v: 1,
    lang: navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'en',
    theme: 'system',
    grip: 'matched',
    latency: { active: 'default', profiles: [defaultProfile()] },
    leftBudgetMin: 8,
    handState: 'fresh',
    planMin: 45,
    sessions: [],
    measurements: [],
    tempo: {},
    streak: {},
    skill,
    diagnosed: false,
    songs: [],
    metro: {
      bpm: 90,
      beatsPerBar: 4,
      subdiv: 1,
      accents: ['A', 'N', 'N', 'N'],
      clickSub: false,
      volume: 0.8,
      subVolume: 0.4,
      sound: 'click',
      voices: fitVoices([], 4),
      countInBars: 0,
      gap: null,
      trainer: null,
    },
    micDeviceId: '',
    muted: [],
    metroFab: true,
    weakHand: 'L',
    etudeLog: [],
    achSeen: {},
    achInit: false,
  };
}

const KEY = 'drumtrainer.v1';

function load(): AppState {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    return merge(base, JSON.parse(raw));
  } catch {
    return base;
  }
}

/** Мягкое слияние: недостающие поля берём из значений по умолчанию. */
export function merge(base: AppState, saved: Partial<AppState>): AppState {
  const out: AppState = { ...base, ...saved, v: 1 };
  out.skill = { ...base.skill, ...(saved.skill ?? {}) };
  out.metro = { ...base.metro, ...(saved.metro ?? {}) };
  out.metro.voices = fitVoices(out.metro.voices, out.metro.beatsPerBar);
  out.latency = saved.latency?.profiles?.length ? saved.latency : base.latency;
  if (!out.latency.profiles.some((p) => p.id === out.latency.active)) out.latency.active = out.latency.profiles[0].id;
  return out;
}

let state: AppState = load();
const subs = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function persist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* переполнено или запрещено: молча */
    }
  }, 150);
}

export function getState(): AppState {
  return state;
}

export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  const p = typeof patch === 'function' ? patch(state) : patch;
  state = { ...state, ...p };
  persist();
  for (const f of subs) f();
}

export function useStore<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => sel(state),
  );
}

export function flushNow() {
  if (saveTimer) clearTimeout(saveTimer);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function exportJSON(): string {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text: string): boolean {
  try {
    const obj = JSON.parse(text) as Partial<AppState>;
    if (!obj || obj.v !== 1) return false;
    state = merge(defaultState(), obj);
    flushNow();
    for (const f of subs) f();
    return true;
  } catch {
    return false;
  }
}

export function resetAll() {
  state = defaultState();
  flushNow();
  for (const f of subs) f();
}

export function activeProfile(s: AppState = state): LatencyProfile {
  return s.latency.profiles.find((p) => p.id === s.latency.active) ?? s.latency.profiles[0];
}

export function updateProfile(patch: Partial<LatencyProfile>) {
  setState((s) => ({
    latency: {
      ...s.latency,
      profiles: s.latency.profiles.map((p) => (p.id === s.latency.active ? { ...p, ...patch } : p)),
    },
  }));
}

export function todayStr(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
