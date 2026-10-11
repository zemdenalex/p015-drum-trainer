import { useRef, useState } from 'react';
import { BPM_MAX, BPM_MIN, clampBpm, tapTempo } from '../audio/clock';
import { nudgeBpm, patchMetro, toggleMetro } from '../audio/controls';
import { useMetroState, useTick } from '../hooks/useMetro';
import { useT } from '../i18n';
import { setState, useStore } from '../store/store';
import { NumberField } from './bits';
import { SoundSelect, previewSound } from './MetronomeScreen';

/** Metronome reachable from every screen: a round button that opens a compact panel. */
export function FloatingMetro({ onOpenFull }: { onOpenFull: () => void }) {
  const { t } = useT();
  const m = useStore((s) => s.metro);
  const { running, bpm } = useMetroState();
  const tick = useTick();
  const [open, setOpen] = useState(false);
  const taps = useRef<number[]>([]);
  const shown = running ? Math.round(bpm) : m.bpm;
  const onBeat = running && tick && tick.sub === 0 && !tick.silent;

  function tap() {
    const now = performance.now();
    const last = taps.current[taps.current.length - 1];
    if (last !== undefined && now - last > 2000) taps.current = [];
    taps.current.push(now);
    const b = tapTempo(taps.current);
    if (b) patchMetro({ bpm: clampBpm(b) });
  }

  if (!open) {
    return (
      <button
        type="button"
        className={`fab ${running ? 'on' : ''}`}
        onClick={() => setOpen(true)}
        aria-label={t('fab.open', { bpm: shown })}
        data-testid="fab"
      >
        <span key={onBeat ? tick?.abs : 'idle'} className={onBeat ? 'pulse' : ''} />
        <b className="tnum">{shown}</b>
      </button>
    );
  }

  return (
    <section className="fab-panel card" aria-label={t('nav.metro')} data-testid="fab-panel">
      <div className="row between">
        <b>{t('nav.metro')}</b>
        <div className="row" style={{ gap: 6 }}>
          <button type="button" className="btn sm" onClick={onOpenFull}>{t('fab.full')}</button>
          <button type="button" className="btn sm" onClick={() => setOpen(false)} aria-label={t('fab.minimise')} title={t('fab.minimise')}>—</button>
        </div>
      </div>
      <div className="row between">
        <button type="button" className="btn round primary" onClick={toggleMetro} aria-label={running ? t('metro.stop') : t('metro.start')} data-testid="fab-startstop">
          {running ? '■' : '▶'}
        </button>
        <div className="bigbpm tnum" style={{ fontSize: 40 }}>{shown}</div>
        <span className="mute">{t('metro.bpm')}</span>
      </div>
      <input type="range" min={BPM_MIN} max={BPM_MAX} value={m.bpm} onChange={(e) => patchMetro({ bpm: Number(e.target.value) })} aria-label={t('metro.bpm')} />
      <div className="row wrap" style={{ gap: 6 }}>
        {[-5, -1, 1, 5].map((d) => (
          <button key={d} type="button" className="btn sm" onClick={() => nudgeBpm(d)}>{d > 0 ? `+${d}` : `−${Math.abs(d)}`}</button>
        ))}
        <button type="button" className="btn sm" onClick={tap}>{t('metro.tap')}</button>
      </div>
      <div className="grid2 keep">
        <NumberField label={t('metro.bpmExact')} value={m.bpm} min={BPM_MIN} max={BPM_MAX} onChange={(v) => patchMetro({ bpm: v })} />
        <label className="field">
          <span>{t('metro.sound')}</span>
          <SoundSelect value={m.sound} onChange={(v) => { patchMetro({ sound: v }); previewSound(v, 0, m.volume); }} label={t('metro.sound')} />
        </label>
      </div>
      <button type="button" className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setState({ metroFab: false })}>{t('fab.hide')}</button>
    </section>
  );
}
