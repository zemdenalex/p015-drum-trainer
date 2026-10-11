// One list of every metronome sound the UI can offer: synths plus recorded samples.
import { SYNTH_SOUNDS, preloadSamples } from './engine';
import type { L10n } from '../data/content-types';
import { SAMPLES } from '../data/samples';

export interface SoundOption {
  id: string;
  /** i18n key for synths, inline label for samples */
  key?: string;
  label?: L10n;
  recorded: boolean;
}

// Recorded CC0 one-shots, see docs/sources-samples.md.
const SAMPLE_LIST: { id: string; file: string; label: L10n }[] = SAMPLES;

export const SOUND_OPTIONS: SoundOption[] = [
  ...SYNTH_SOUNDS.map((id) => ({ id, key: 'metro.s.' + id, recorded: false })),
  ...SAMPLE_LIST.map((s) => ({ id: s.id, label: s.label, recorded: true })),
];

export function loadRecordedSounds(): Promise<void> {
  return preloadSamples(SAMPLE_LIST);
}
