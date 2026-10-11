import { metronome } from './metronome';
import { clampBpm } from './clock';
import { pushPrefs } from './glue';
import { getState, setState, type MetroPrefs } from '../store/store';

/** Меняет настройки метронома в хранилище и в движке сразу. */
export function patchMetro(patch: Partial<MetroPrefs>) {
  setState((s) => ({ metro: { ...s.metro, ...patch } }));
  // a lesson or etude owns the engine right now: keep its settings, apply ours on the next start
  if (!metronome.running || metronome.owner === 'user') pushPrefs(getState().metro);
}

export function toggleMetro() {
  if (metronome.running) {
    metronome.stop();
    return;
  }
  // экран метронома мог остаться с настройками последнего занятия: берём то, что показано в интерфейсе
  metronome.voice = null;
  pushPrefs(getState().metro);
  void metronome.start({ owner: 'user' });
}

export function nudgeBpm(delta: number) {
  const bpm = clampBpm(getState().metro.bpm + delta);
  patchMetro({ bpm });
}
