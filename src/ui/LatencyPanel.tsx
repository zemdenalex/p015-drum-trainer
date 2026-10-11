import { useEffect, useRef, useState } from 'react';
import { Metronome } from '../audio/metronome';
import { outputLatency } from '../audio/engine';
import { resultFromRuns, runCueRun, type CueRun } from '../audio/calib';
import { clampManual, MANUAL_MAX, MANUAL_MIN, type CalibrationResult, type LatencyProfile } from '../audio/latency';
import { getState, setState, uid, updateProfile, useStore } from '../store/store';
import { useT } from '../i18n';
import { Chips, Field, Modal } from './bits';

export function LatencyPanel() {
  const { t } = useT();
  const profiles = useStore((s) => s.latency.profiles);
  const activeId = useStore((s) => s.latency.active);
  const prof = profiles.find((p) => p.id === activeId) ?? profiles[0];
  const [sys, setSys] = useState(0);
  const [naming, setNaming] = useState<null | 'new' | 'rename'>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [syncOn, setSyncOn] = useState(false);
  const [lit, setLit] = useState(false);
  const [calib, setCalib] = useState(false);

  useEffect(() => {
    const read = () => setSys(Math.round(outputLatency() * 1000));
    read();
    const id = window.setInterval(read, 1500);
    return () => clearInterval(id);
  }, []);

  // Проверка синхронности: свой экземпляр метронома, задержка берётся из профиля вживую.
  const syncRef = useRef<Metronome | null>(null);
  useEffect(() => {
    if (!syncOn) return;
    const m = new Metronome();
    syncRef.current = m;
    m.configure({ bpm: 100, beatsPerBar: 1, subdiv: 1, accents: ['A'], sound: 'wood', volume: 0.8, countInBars: 0 });
    let off = 0;
    const unsub = m.subscribe((tk) => {
      if (tk.sub !== 0) return;
      setLit(true);
      clearTimeout(off);
      off = window.setTimeout(() => setLit(false), 110);
    });
    void m.start();
    return () => {
      unsub();
      m.stop();
      setLit(false);
    };
  }, [syncOn]);

  const setManual = (ms: number) => updateProfile({ manualMs: clampManual(ms) });
  const setTrim = (ms: number) => updateProfile({ autoTrimMs: Math.max(-100, Math.min(200, Math.round(ms))) });

  function commitName() {
    const name = nameDraft.trim();
    if (!name) return setNaming(null);
    if (naming === 'new') {
      const p: LatencyProfile = { ...prof, id: uid(), name };
      setState((s) => ({ latency: { active: p.id, profiles: [...s.latency.profiles, p] } }));
    } else {
      updateProfile({ name });
    }
    setNaming(null);
  }

  function removeProfile() {
    const s = getState();
    if (s.latency.profiles.length < 2) return;
    const rest = s.latency.profiles.filter((p) => p.id !== prof.id);
    setState({ latency: { active: rest[0].id, profiles: rest } });
  }

  const label = (p: LatencyProfile) => (p.id === 'default' && p.name === 'default' ? t('lat.defaultName') : p.name);

  return (
    <section className="card" aria-labelledby="lat-h">
      <h2 id="lat-h">{t('lat.title')}</h2>
      <p className="note">{t('lat.intro')}</p>

      <div className="row wrap">
        <Field label={t('lat.profile')}>
          <select value={prof.id} onChange={(e) => setState((s) => ({ latency: { ...s.latency, active: e.target.value } }))}>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {label(p)}
              </option>
            ))}
          </select>
        </Field>
        <button type="button" className="btn sm" onClick={() => { setNameDraft(''); setNaming('new'); }}>{t('lat.new')}</button>
        <button type="button" className="btn sm" onClick={() => { setNameDraft(label(prof)); setNaming('rename'); }}>{t('lat.rename')}</button>
        {profiles.length > 1 && (
          <button type="button" className="btn sm danger" onClick={removeProfile}>{t('lat.delete')}</button>
        )}
      </div>

      <Chips
        value={prof.mode}
        onChange={(v) => updateProfile({ mode: v })}
        label={t('lat.mode')}
        options={[
          { value: 'auto', label: t('lat.auto') },
          { value: 'manual', label: t('lat.manual') },
        ]}
      />

      {prof.mode === 'auto' ? (
        <div className="stack">
          <p>{t('lat.sysReads', { ms: sys })}</p>
          <p className="note">{t('lat.autoNote')}</p>
          <Field label={t('lat.trim', { ms: prof.autoTrimMs })}>
            <div className="row">
              <button type="button" className="btn sm" onClick={() => setTrim(prof.autoTrimMs - 5)}>−5</button>
              <button type="button" className="btn sm" onClick={() => setTrim(prof.autoTrimMs - 1)}>−1</button>
              <input type="range" min={-100} max={200} value={prof.autoTrimMs} onChange={(e) => setTrim(Number(e.target.value))} aria-label={t('lat.trimLabel')} />
              <button type="button" className="btn sm" onClick={() => setTrim(prof.autoTrimMs + 1)}>+1</button>
              <button type="button" className="btn sm" onClick={() => setTrim(prof.autoTrimMs + 5)}>+5</button>
            </div>
          </Field>
        </div>
      ) : (
        <div className="stack">
          <Field label={t('lat.manualMs', { ms: prof.manualMs })}>
            <div className="row">
              <button type="button" className="btn sm" onClick={() => setManual(prof.manualMs - 10)}>−10</button>
              <button type="button" className="btn sm" onClick={() => setManual(prof.manualMs - 1)}>−1</button>
              <input type="range" min={MANUAL_MIN} max={MANUAL_MAX} value={prof.manualMs} onChange={(e) => setManual(Number(e.target.value))} aria-label={t('lat.manualLabel')} data-testid="lat-slider" />
              <button type="button" className="btn sm" onClick={() => setManual(prof.manualMs + 1)}>+1</button>
              <button type="button" className="btn sm" onClick={() => setManual(prof.manualMs + 10)}>+10</button>
            </div>
          </Field>
          <p className="note">{t('lat.manualNote')}</p>
        </div>
      )}

      <hr />
      <div className="row wrap between">
        <div className="stack" style={{ gap: 4, maxWidth: 520 }}>
          <h3>{t('lat.syncTitle')}</h3>
          <p className="note">{t('lat.syncNote')}</p>
        </div>
        <div className="row">
          <div className={`syncdot ${lit ? 'lit' : ''}`} style={{ width: 56, height: 56 }} aria-hidden="true" />
          <button type="button" className="btn" onClick={() => setSyncOn((v) => !v)} data-testid="sync-toggle">
            {syncOn ? t('lat.syncStop') : t('lat.syncStart')}
          </button>
        </div>
      </div>

      <div className="row wrap between">
        <div className="stack" style={{ gap: 4, maxWidth: 520 }}>
          <h3>{t('lat.tapTitle')}</h3>
          <p className="note">{t('lat.tapNote')}</p>
        </div>
        <button type="button" className="btn" onClick={() => setCalib(true)}>{t('lat.tapStart')}</button>
      </div>

      {naming && (
        <Modal title={naming === 'new' ? t('lat.newTitle') : t('lat.renameTitle')} onClose={() => setNaming(null)}>
          <Field label={t('lat.name')}>
            <input type="text" value={nameDraft} autoFocus onChange={(e) => setNameDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && commitName()} />
          </Field>
          <div className="row">
            <button type="button" className="btn primary" onClick={commitName}>{t('common.save')}</button>
            <button type="button" className="btn" onClick={() => setNaming(null)}>{t('common.cancel')}</button>
          </div>
        </Modal>
      )}
      {calib && <CalibrationModal onClose={() => setCalib(false)} />}
    </section>
  );
}

function CalibrationModal({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const [phase, setPhase] = useState<'intro' | 'sound' | 'flash' | 'done'>('intro');
  const [flash, setFlash] = useState(false);
  const [prog, setProg] = useState('');
  const [result, setResult] = useState<CalibrationResult | null>(null);
  const soundRun = useRef<CueRun | null>(null);
  const pad = useRef<HTMLButtonElement>(null);
  const abort = useRef(new AbortController());

  useEffect(() => () => abort.current.abort(), []);

  async function go(kind: 'sound' | 'flash') {
    setPhase(kind);
    const run = await runCueRun(pad.current!, {
      kind,
      onFlash: setFlash,
      onProgress: (i, n) => setProg(`${i}/${n}`),
      signal: abort.current.signal,
    });
    if (abort.current.signal.aborted) return;
    if (kind === 'sound') {
      soundRun.current = run;
      void go('flash');
    } else {
      const r = resultFromRuns(soundRun.current!, run);
      setResult(r);
      setPhase('done');
    }
  }

  function apply() {
    if (result && result.quality !== 'bad') updateProfile({ mode: 'manual', manualMs: result.delayMs });
    onClose();
  }

  return (
    <Modal title={t('lat.tapTitle')} onClose={onClose}>
      {phase === 'intro' && (
        <>
          <p>{t('lat.tapHow')}</p>
          <p className="note">{t('lat.tapHeadphones')}</p>
        </>
      )}
      {(phase === 'sound' || phase === 'flash') && (
        <p className="note" role="status">
          {phase === 'sound' ? t('lat.phaseSound') : t('lat.phaseFlash')} · {prog}
        </p>
      )}
      <button
        ref={pad}
        type="button"
        className={`syncdot ${flash ? 'lit' : ''}`}
        style={{ alignSelf: 'center', width: 160, height: 160, display: phase === 'done' ? 'none' : 'block' }}
        aria-label={t('lat.tapPad')}
        disabled={phase === 'intro'}
      />
      {phase === 'done' && result && (
        <div className="stack">
          {result.quality === 'bad' ? (
            <p className="warn">{t('lat.tapBad')}</p>
          ) : (
            <>
              <p style={{ fontSize: 22, fontWeight: 700 }} className="tnum">{result.delayMs} {t('common.ms')}</p>
              <p className={result.quality === 'good' ? 'note' : 'warn'}>
                {result.quality === 'good' ? t('lat.tapGood', { spread: Math.round(result.spreadMs) }) : t('lat.tapShaky', { spread: Math.round(result.spreadMs) })}
              </p>
              <p className="note">{t('lat.tapRefine')}</p>
            </>
          )}
        </div>
      )}
      <div className="row">
        {phase === 'intro' && <button type="button" className="btn primary" onClick={() => void go('sound')}>{t('lat.tapGo')}</button>}
        {phase === 'done' && result && result.quality !== 'bad' && <button type="button" className="btn primary" onClick={apply}>{t('lat.tapApply')}</button>}
        {phase === 'done' && <button type="button" className="btn" onClick={() => { setPhase('intro'); setResult(null); }}>{t('lat.tapAgain')}</button>}
        <button type="button" className="btn" onClick={onClose}>{t('common.close')}</button>
      </div>
    </Modal>
  );
}

