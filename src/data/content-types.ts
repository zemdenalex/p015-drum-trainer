// Shapes for reference content: technique guide, glossary, etudes.
// Text is bilingual inline ({ ru, en }) so content files stay self-contained.
import type { Subdiv } from '../lib/pattern';

export interface L10n {
  ru: string;
  en: string;
}

/** Optional picture. `src` is relative to public/ (e.g. 'img/tech/fulcrum.webp'); missing files are hidden. */
export interface Picture {
  id: string;
  src: string;
  alt: L10n;
}

export interface VideoLink {
  title: string;
  /** Channel or author as shown on the site. */
  author: string;
  url: string;
  lang: 'ru' | 'en';
  note: L10n;
}

export interface TechniqueTopic {
  id: string;
  title: L10n;
  /** One or two sentences: what this is and why it matters. */
  intro: L10n;
  /** Setup steps in order. */
  steps: L10n[];
  /** Things to check in a mirror or by feel. */
  selfCheck: L10n[];
  /** Typical mistakes and how to correct each one. */
  mistakes: { mistake: L10n; fix: L10n }[];
  pictures: Picture[];
  videos: VideoLink[];
  /** Exercise ids from data/exercises.ts that train this topic. */
  relatedExercises: string[];
}

export interface GlossaryEntry {
  id: string;
  term: L10n;
  /** Other names (English originals, slang). */
  aka?: string[];
  category: 'kit' | 'stick' | 'stroke' | 'rudiment' | 'notation' | 'technique' | 'rhythm';
  definition: L10n;
  /** Sticking in pattern.ts notation, when the term is a rudiment or stroke. */
  pattern?: string;
  subdiv?: Subdiv;
  picture?: Picture;
}

/** Pad or snare etude: a list of bars in pattern.ts notation. */
export interface PadEtude {
  kind: 'pad';
  id: string;
  title: L10n;
  level: 1 | 2 | 3 | 4 | 5;
  /** 'original' = written for this app; 'public-domain' = transcribed from a PD source. */
  origin: 'original' | 'public-domain';
  /** Required for public-domain pieces: book, author, year, where the scan lives. */
  source?: string;
  beatsPerBar: number;
  subdiv: Subdiv;
  bpm: { min: number; start: number; max: number };
  /** Each string is one bar; its token count must equal beatsPerBar * subdiv. */
  bars: string[];
  /** Repeat structure shown to the player, e.g. "A A B A". Optional. */
  form?: string;
  notes: L10n;
}

export type KitVoice = 'HH' | 'HHf' | 'RD' | 'CR' | 'SD' | 'T1' | 'T2' | 'FT' | 'BD';

/**
 * Kit piece on a step grid. Each bar maps a voice to a string of steps,
 * length beatsPerBar * subdiv: 'x' hit, 'X' accent, 'o' open hi-hat, 'g' ghost, '-' rest.
 */
export interface KitPiece {
  kind: 'kit';
  id: string;
  title: L10n;
  level: 1 | 2 | 3 | 4 | 5;
  origin: 'original';
  style: string;
  beatsPerBar: number;
  subdiv: Subdiv;
  bpm: { min: number; start: number; max: number };
  bars: Partial<Record<KitVoice, string>>[];
  form?: string;
  notes: L10n;
}

export type Etude = PadEtude | KitPiece;
