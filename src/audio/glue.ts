import { metronome, setVisualDelayProvider } from './metronome';
import { outputLatency } from './engine';
import { loadRecordedSounds } from './sounds';
import { effectiveDelaySec } from './latency';
import { activeProfile, getState, type MetroPrefs } from '../store/store';

/** Подключаем настройки к движку. Вызывается один раз при старте. */
export function initAudioGlue() {
  setVisualDelayProvider(() => effectiveDelaySec(activeProfile(getState()), outputLatency()));
  pushPrefs(getState().metro);
  void loadRecordedSounds();
}

export function pushPrefs(m: MetroPrefs) {
  metronome.configure({
    bpm: m.bpm,
    beatsPerBar: m.beatsPerBar,
    subdiv: m.subdiv,
    accents: m.accents,
    clickSub: m.clickSub,
    volume: m.volume,
    subVolume: m.subVolume,
    sound: m.sound,
    voices: m.voices,
    countInBars: m.countInBars,
    gap: m.gap,
    trainer: m.trainer,
  });
}
