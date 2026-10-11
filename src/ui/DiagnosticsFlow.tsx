import { useEffect, useRef, useState } from 'react';
import { metronome } from '../audio/metronome';
import { skillLabel, useT } from '../i18n';
import { adviceFor, estimateSkills, mergeSkills, type DiagInputs } from '../lib/levels';
import { SKILLS, getState, setState, todayStr, uid, type Measurement } from '../store/store';
import { Bar, Chips, NumberField, fmtTime } from './bits';
import { MicTest } from './MicTest';

type Step = 'drop' | 'tempos' | 'endurance' | 'rudiments' | 'mic' | 'result';
const STEPS: Step[] = ['drop', 'tempos', 'endurance', 'rudiments', 'mic', 'result'];
const CAP_SEC = 15 * 60;
const TEMPO_MAX = 400;
const DRAFT_KEY = 'drumtrainer.diagDraft';

interface Draft {
  step: Step;
  inp: DiagInputs;
}

function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    return STEPS.includes(d.step) && d.step !== 'result' ? d : null;
  } catch {
    return null;
  }
}

function saveDraft(d: Draft | null) {
  try {
    if (d) localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage unavailable: the draft is a convenience only */
  }
}

export function hasDiagDraft(): boolean {
  return loadDraft() !== null;
}

export function DiagnosticsFlow({ onClose }: { onClose: () => void }) {
  const { t, lang } = useT();
  const [draft] = useState(loadDraft);
  const [step, setStep] = useState<Step>(draft?.step ?? 'drop');
  const [inp, setInp] = useState<DiagInputs>(draft?.inp ?? {});
  // answers survive leaving the test; the draft is dropped once the result is saved
  useEffect(() => {
    saveDraft(step === 'result' ? null : { step, inp });
  }, [step, inp]);
  const restart = () => {
    saveDraft(null);
    setInp({});
    setStep('drop');
  };
  const upd = (p: Partial<DiagInputs>) => setInp((x) => ({ ...x, ...p }));
  const idx = STEPS.indexOf(step);
  const go = (d: number) => setStep(STEPS[Math.max(0, Math.min(STEPS.length - 1, idx + d))]);

  return (
    <div className="content-inner">
      <header>
        <p className="note">{t('diag.step', { n: idx + 1, total: STEPS.length })}</p>
        <h1>{t('diag.title.' + step)}</h1>
        {draft && idx > 0 && step !== 'result' && (
          <p className="note">
            {t('diag.resumed')}{' '}
            <button type="button" className="btn sm" onClick={restart}>{t('diag.restart')}</button>
          </p>
        )}
        <div className="segs" style={{ marginTop: 10 }}>
          {STEPS.map((s, i) => (
            <i key={s} className={i < idx ? 'done' : i === idx ? 'cur' : ''} />
          ))}
        </div>
      </header>

      <section className="card">
        {step === 'drop' && (
          <>
            <p>{t('diag.drop.how')}</p>
            <div className="grid2 keep">
              <NumberField label={t('diag.drop.left')} optional value={inp.dropL} placeholder={6} min={0} max={30} onChange={(v) => upd({ dropL: v })} />
              <NumberField label={t('diag.drop.right')} optional value={inp.dropR} placeholder={6} min={0} max={30} onChange={(v) => upd({ dropR: v })} />
            </div>
            <p className="note">{t('diag.drop.note')}</p>
          </>
        )}

        {step === 'tempos' && (
          <>
            <p>{t('diag.tempos.how')}</p>
            <div className="grid2 keep">
              <NumberField label={t('diag.tempos.singles')} optional value={inp.singlesBpm} placeholder={120} min={0} max={TEMPO_MAX} onChange={(v) => upd({ singlesBpm: v || undefined })} />
              <NumberField label={t('diag.tempos.leftSolo')} optional value={inp.leftSoloBpm} placeholder={100} min={0} max={TEMPO_MAX} onChange={(v) => upd({ leftSoloBpm: v || undefined })} />
              <NumberField label={t('diag.tempos.doubles')} optional value={inp.doublesBpm} placeholder={90} min={0} max={TEMPO_MAX} onChange={(v) => upd({ doublesBpm: v || undefined })} />
              <NumberField label={t('diag.tempos.para')} optional value={inp.paraBpm} placeholder={100} min={0} max={TEMPO_MAX} onChange={(v) => upd({ paraBpm: v || undefined })} />
            </div>
            <p className="note">{t('diag.tempos.note')}</p>
          </>
        )}

        {step === 'endurance' && <EnduranceTest value={inp.tensionSec} onResult={(s) => upd({ tensionSec: s })} />}

        {step === 'rudiments' && (
          <>
            <p>{t('diag.rud.how')}</p>
            <Chips value={inp.rudiments ?? 0} onChange={(v) => upd({ rudiments: v })} options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: `${n}` }))} />
            <p className="note">{t('diag.rud.scale')}</p>
          </>
        )}

        {step === 'mic' && (
          <MicStep
            onReport={(kind, r) => {
              if (kind === 'alt') upd({ volumeRatio: r.volumeRatio, timingSdPct: r.timingSdPct, lagLMs: r.lagLMs });
              else upd({ secondL: r.secondL, secondR: r.secondR, timingSdPct: inp.timingSdPct ?? r.timingSdPct });
            }}
          />
        )}

        {step === 'result' && <Result inp={inp} lang={lang} onDone={onClose} />}
      </section>

      <div className="row wrap">
        {idx > 0 && step !== 'result' && <button type="button" className="btn" onClick={() => go(-1)}>{t('diag.back')}</button>}
        {step !== 'result' && (
          <button type="button" className="btn primary" onClick={() => go(1)} data-testid="diag-next">
            {step === 'mic' ? t('diag.toResult') : t('diag.next')}
          </button>
        )}
        {step !== 'result' && <button type="button" className="btn" onClick={onClose}>{t('diag.cancel')}</button>}
      </div>
    </div>
  );
}

function MicStep({ onReport }: { onReport: (k: 'alt' | 'dbl', r: import('../lib/analysis').AnalysisReport) => void }) {
  const { t } = useT();
  const [kind, setKind] = useState<'alt' | 'dbl'>('alt');
  return (
    <div className="stack">
      <p>{t('diag.mic.intro')}</p>
      <Chips value={kind} onChange={setKind} options={[{ value: 'alt', label: t('diag.mic.alt') }, { value: 'dbl', label: t('diag.mic.dbl') }]} />
      <MicTest key={kind} kind={kind} onSaved={(r) => onReport(kind, r)} />
      <p className="note">{t('diag.mic.optional')}</p>
    </div>
  );
}

function EnduranceTest({ value, onResult }: { value?: number; onResult: (s: number) => void }) {
  const { t } = useT();
  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(0);
  const t0 = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const s = (performance.now() - t0.current) / 1000;
      setSec(s);
      if (s >= CAP_SEC) stop(true);
    }, 250);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  useEffect(() => () => metronome.stopIf('diag'), []);

  async function start() {
    metronome.configure({ bpm: 80, beatsPerBar: 4, subdiv: 2, accents: ['A', 'N', 'N', 'N'], clickSub: false, countInBars: 1, gap: null, trainer: null, volume: 0.7, voices: [] });
    await metronome.start({ owner: 'diag' });
    t0.current = performance.now() + (4 * 60) / 80 * 1000;
    setSec(0);
    setRunning(true);
  }

  function stop(capped = false) {
    // во время отсчёта (до первого удара) нажатие не считается
    if (!capped && performance.now() < t0.current) return;
    metronome.stopIf('diag');
    setRunning(false);
    const s = Math.max(5, Math.round(Math.min(CAP_SEC, (performance.now() - t0.current) / 1000)));
    onResult(capped ? CAP_SEC : s);
  }

  return (
    <div className="stack">
      <p>{t('diag.end.how')}</p>
      <p className="warn">{t('diag.end.safe')}</p>
      <div className="row wrap">
        <span className="bigbpm tnum" style={{ fontSize: 56 }}>{fmtTime(running ? Math.max(0, sec) : value ?? 0)}</span>
        {!running ? (
          <button type="button" className="btn primary" onClick={() => void start()} data-testid="end-start">{value ? t('diag.end.again') : t('diag.end.start')}</button>
        ) : (
          <>
            <button type="button" className="btn primary" onClick={() => stop()} data-testid="end-tense">{t('diag.end.tense')}</button>
            <button type="button" className="btn danger" onClick={() => { metronome.stopIf('diag'); setRunning(false); }}>{t('diag.end.pain')}</button>
          </>
        )}
      </div>
      <p className="note">{t('diag.end.skip')}</p>
    </div>
  );
}

function Result({ inp, lang, onDone }: { inp: DiagInputs; lang: 'ru' | 'en'; onDone: () => void }) {
  const { t } = useT();
  const est = estimateSkills(inp);
  const first = !getState().diagnosed;
  const merged = mergeSkills(getState().skill, est, first);
  const advice = adviceFor(inp);
  const [done, setDone] = useState(false);

  function apply() {
    const date = todayStr();
    const grip = getState().grip;
    const add: Measurement[] = [];
    if (inp.dropL !== undefined && inp.dropR) add.push({ id: uid(), date, key: 'drop', left: inp.dropL, right: inp.dropR, grip, source: 'self' });
    if (inp.tensionSec) add.push({ id: uid(), date, key: 'tension', left: inp.tensionSec, grip, source: 'self' });
    setState((s) => ({ skill: mergeSkills(s.skill, est, first), diagnosed: true, measurements: [...s.measurements, ...add] }));
    setDone(true);
  }

  return (
    <div className="stack">
      <h2>{t('diag.res.levels')}</h2>
      <div className="stack">
        {SKILLS.map((s) => (
          <div key={s} className="stack" style={{ gap: 4 }}>
            <div className="row between">
              <span>{skillLabel(s, lang)}</span>
              <b className="tnum">{merged[s].toFixed(1)}{est[s] === undefined ? ' ·' : ''}</b>
            </div>
            <Bar pct={(merged[s] / 5) * 100} color={s === 'leftSolo' || s === 'doubles' || s === 'relax' || s === 'endurance' ? 'var(--L)' : 'var(--R)'} />
          </div>
        ))}
      </div>
      <p className="note">{t('diag.res.note')}</p>
      <h2>{t('diag.res.next')}</h2>
      <ol className="stack" style={{ paddingLeft: 20, margin: 0 }}>
        {advice.map((a) => (
          <li key={a}>{t('advice.' + a)}</li>
        ))}
      </ol>
      <div className="row">
        {!done ? (
          <button type="button" className="btn primary" onClick={apply} data-testid="diag-apply">{t('diag.res.apply')}</button>
        ) : (
          <button type="button" className="btn primary" onClick={onDone} data-testid="diag-done">{t('diag.res.done')}</button>
        )}
      </div>
    </div>
  );
}
