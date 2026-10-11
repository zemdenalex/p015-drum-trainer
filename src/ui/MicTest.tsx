import { useEffect, useRef, useState } from 'react';
import { analyzeRun, type AnalysisReport } from '../lib/analysis';
import { listInputs, MicError, startMic, type MicSession } from '../audio/mic';
import { metronome } from '../audio/metronome';
import { useT } from '../i18n';
import type { Hand } from '../lib/pattern';
import { setState, todayStr, uid, getState, type Measurement } from '../store/store';
import { Field } from './bits';

export type MicKind = 'alt' | 'dbl';

const CFG: Record<MicKind, { bpm: number; pattern: Hand[]; label: string; sec: number }> = {
  alt: { bpm: 80, pattern: ['R', 'L'], label: 'RLRL', sec: 24 },
  dbl: { bpm: 70, pattern: ['R', 'R', 'L', 'L'], label: 'RRLL', sec: 24 },
};

type Stage = 'idle' | 'check' | 'count' | 'rec' | 'result' | 'error';

export function MicTest({ kind, onSaved }: { kind: MicKind; onSaved?: (r: AnalysisReport) => void }) {
  const { t } = useT();
  const cfg = CFG[kind];
  const [stage, setStage] = useState<Stage>('idle');
  const [inputs, setInputs] = useState<{ id: string; label: string }[]>([]);
  const [dev, setDev] = useState(getState().micDeviceId);
  const [level, setLevel] = useState(0);
  const [left, setLeft] = useState(0);
  const [err, setErr] = useState('');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [saved, setSaved] = useState(false);
  const mic = useRef<MicSession | null>(null);
  const timers = useRef<number[]>([]);
  const tickRef = useRef<number | null>(null);
  const alive = useRef(true);

  const cleanup = () => {
    timers.current.forEach((x) => clearTimeout(x));
    timers.current = [];
    if (tickRef.current != null) clearInterval(tickRef.current);
    tickRef.current = null;
    mic.current?.cancel();
    mic.current = null;
    metronome.stopIf('mic');
  };
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      cleanup();
    };
  }, []);

  // индикатор уровня
  useEffect(() => {
    if (stage !== 'check' && stage !== 'count' && stage !== 'rec') return;
    const id = window.setInterval(() => setLevel(mic.current?.level() ?? 0), 60);
    return () => clearInterval(id);
  }, [stage]);

  async function openMic() {
    cleanup();
    setErr('');
    try {
      const m = await startMic(dev || undefined);
      if (!alive.current) {
        m.cancel();
        return;
      }
      mic.current = m;
      setInputs(await listInputs());
      if (alive.current) setStage('check');
    } catch (e) {
      if (!alive.current) return;
      setErr(e instanceof MicError ? t('mic.err.' + e.code) : t('mic.err.other'));
      setStage('error');
    }
  }

  async function run() {
    if (!mic.current) return;
    setReport(null);
    setSaved(false);
    const countInBars = 2;
    metronome.configure({ bpm: cfg.bpm, beatsPerBar: 4, subdiv: 2, accents: ['A', 'N', 'N', 'N'], clickSub: false, countInBars, gap: null, trainer: null, volume: 0.7, voices: [] });
    await metronome.start({ owner: 'mic' });
    if (!alive.current || !mic.current) {
      metronome.stopIf('mic');
      return;
    }
    const startSample = mic.current.position();
    const micSr = mic.current.sampleRate;
    const countSec = (countInBars * 4 * 60) / cfg.bpm;
    setStage('count');
    const total = countSec + cfg.sec;
    setLeft(Math.ceil(total));
    const t0 = performance.now();
    const tick = window.setInterval(() => setLeft(Math.max(0, Math.ceil(total - (performance.now() - t0) / 1000))), 250);
    tickRef.current = tick;
    timers.current.push(window.setTimeout(() => setStage('rec'), countSec * 1000));
    timers.current.push(
      window.setTimeout(async () => {
        clearInterval(tick);
        tickRef.current = null;
        metronome.stopIf('mic');
        const m = mic.current;
        mic.current = null;
        if (!m) return;
        const { samples, sampleRate } = await m.stop();
        const r = analyzeRun(samples, sampleRate, {
          bpm: cfg.bpm,
          subdiv: 2,
          pattern: cfg.pattern,
          skipSec: startSample / micSr + countSec - 0.15,
          useSec: cfg.sec,
        });
        if (!alive.current) return;
        setReport(r);
        setStage('result');
      }, total * 1000 + 300),
    );
  }

  function abort() {
    cleanup();
    setStage('idle');
  }

  function save() {
    if (!report?.ok) return;
    const date = todayStr();
    const grip = getState().grip;
    const mk = (key: Measurement['key'], l?: number, r?: number): Measurement => ({ id: uid(), date, key, left: l, right: r, grip, source: 'mic' });
    const add: Measurement[] = [mk('timing', report.timingSdPct)];
    if (report.lagLMs != null) add.push(mk('lag', report.lagLMs));
    if (kind === 'alt' && report.volumeRatio != null) add.push(mk('volume', report.volumeRatio, 1));
    if (kind === 'dbl' && (report.secondL != null || report.secondR != null)) add.push(mk('second', report.secondL ?? undefined, report.secondR ?? undefined));
    setState((s) => ({ measurements: [...s.measurements, ...add], micDeviceId: dev }));
    setSaved(true);
    onSaved?.(report);
  }

  const lvlPct = Math.min(100, level * 140);
  const lvlState = level > 0.95 ? 'clip' : level < 0.03 ? 'low' : 'ok';

  return (
    <div className="stack">
      <p className="note">{t('mic.headphones')}</p>
      <p>{t('mic.task.' + kind, { bpm: cfg.bpm, sec: cfg.sec })}</p>

      {stage === 'idle' || stage === 'error' ? (
        <div className="stack">
          {inputs.length > 1 && (
            <Field label={t('mic.input')}>
              <select value={dev} onChange={(e) => setDev(e.target.value)}>
                <option value="">{t('mic.default')}</option>
                {inputs.map((i) => (
                  <option key={i.id} value={i.id}>{i.label}</option>
                ))}
              </select>
            </Field>
          )}
          {err && <p className="warn" role="alert">{err}</p>}
          <div className="row">
            <button type="button" className="btn primary" onClick={() => void openMic()} data-testid="mic-open">{t('mic.enable')}</button>
          </div>
        </div>
      ) : null}

      {(stage === 'check' || stage === 'count' || stage === 'rec') && (
        <div className="stack">
          <div className="bar" aria-label={t('mic.level')}><i style={{ width: `${lvlPct}%`, background: lvlState === 'ok' ? 'var(--ok)' : 'var(--L)' }} /></div>
          {stage === 'check' && (
            <p className={lvlState === 'ok' ? 'note' : 'warn'} role="status">
              {lvlState === 'low' ? t('mic.low') : lvlState === 'clip' ? t('mic.clip') : t('mic.okLevel')}
            </p>
          )}
          {stage === 'count' && <p className="warn">{t('mic.count')}</p>}
          {stage === 'rec' && <p className="warn" role="status">{t('mic.rec', { sticking: cfg.label })}</p>}
          <div className="row">
            {stage === 'check' && <button type="button" className="btn primary" onClick={() => void run()} data-testid="mic-run">{t('mic.start')}</button>}
            {stage !== 'check' && <span className="timer tnum">{left}</span>}
            <button type="button" className="btn" onClick={abort}>{t('common.cancel')}</button>
          </div>
        </div>
      )}

      {stage === 'result' && report && (
        <div className="stack" data-testid="mic-result">
          {!report.ok ? (
            <p className="warn" role="alert">{t('mic.fail.' + report.reason)}</p>
          ) : (
            <>
              <p>{t('mic.detected', { n: report.strokes, missed: report.missed, extra: report.extra })}</p>
              <ul className="stack" style={{ margin: 0, paddingLeft: 20 }}>
                <li>{t('mic.r.timing', { ms: report.timingSdMs.toFixed(1), pct: report.timingSdPct.toFixed(1) })}</li>
                {Math.abs(report.driftPct) > 12 && <li className="warn">{t('mic.r.offtempo')}</li>}
                {Math.abs(report.driftPct) > 2 && Math.abs(report.driftPct) <= 12 && <li>{t(report.driftPct > 0 ? 'mic.r.slow' : 'mic.r.fast', { pct: Math.abs(report.driftPct).toFixed(1) })}</li>}
                {report.volumeRatio != null && <li>{t('mic.r.volume', { pct: Math.round(report.volumeRatio * 100) })}</li>}
                {(report.secondL != null || report.secondR != null) && (
                  <li>{t('mic.r.second', { l: report.secondL != null ? report.secondL.toFixed(2) : '–', r: report.secondR != null ? report.secondR.toFixed(2) : '–' })}</li>
                )}
                {report.lagLMs != null && <li>{t('mic.r.lag', { ms: Math.round(report.lagLMs) })}</li>}
              </ul>
              <p className="note">{t('mic.interp')}</p>
            </>
          )}
          <div className="row">
            {report.ok && !saved && <button type="button" className="btn primary" onClick={save} data-testid="mic-save">{t('mic.save')}</button>}
            {saved && <span role="status">{t('mic.saved')}</span>}
            <button type="button" className="btn" onClick={() => void openMic()}>{t('mic.again')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
