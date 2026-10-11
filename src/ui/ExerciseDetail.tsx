import { getState } from '../store/store';
import { exerciseStrokes } from '../lib/hands';
import { useState } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { exText, groupLabel, useT } from '../i18n';
import { startSingle } from '../runtime';
import { setState, useStore } from '../store/store';
import { Chips, Dots, Modal } from './bits';
import { Strip } from './Strip';

export function ExerciseDetail({ exId, onClose }: { exId: string; onClose: () => void }) {
  const { t, lang } = useT();
  const ex = EXERCISE_BY_ID[exId];
  const tx = exText(ex, lang);
  const muted = useStore((s) => s.muted.includes(exId));
  const tempo = useStore((s) => s.tempo[exId]);
  const [min, setMin] = useState(ex.defaultMinutes);

  return (
    <Modal title={tx.title} onClose={onClose}>
      <div className="row wrap">
        <span className="badge">{groupLabel(ex.group, lang)}</span>
        <span className="badge">{t('ex.level', { n: ex.level })}</span>
        <span className="row" style={{ gap: 6 }}>
          <span className="note">{t('ex.leftLoad')}</span>
          <Dots n={ex.leftLoad} />
        </span>
      </div>
      <p>{tx.summary}</p>
      <Strip strokes={exerciseStrokes(ex, getState().weakHand)} active={-1} lang={lang} compact />
      <p className="note tnum">
        {ex.free ? t('ex.noMetro') : t('ex.tempoRange', { min: ex.bpm.min, max: ex.bpm.max, now: tempo ?? ex.bpm.start })}
      </p>
      <ol className="stack" style={{ paddingLeft: 20, margin: 0 }}>
        {tx.cues.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ol>
      {tx.why && <p className="warn">{tx.why}</p>}
      <div className="row wrap">
        <span className="mute">{t('ex.minutes')}</span>
        <Chips value={min} onChange={setMin} options={[2, 3, 5, 10, 15].map((m) => ({ value: m, label: m }))} />
      </div>
      <div className="row wrap">
        <button type="button" className="btn primary" onClick={() => { onClose(); startSingle(exId, min); }} data-testid="practice">{t('ex.practice')}</button>
        <button type="button" className="btn" onClick={() => setState((s) => ({ muted: muted ? s.muted.filter((x) => x !== exId) : [...s.muted, exId] }))}>
          {muted ? t('ex.unmute') : t('ex.mute')}
        </button>
        <button type="button" className="btn" onClick={onClose}>{t('common.close')}</button>
      </div>
    </Modal>
  );
}
