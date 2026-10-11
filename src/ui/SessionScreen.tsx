import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { metronome } from '../audio/metronome';
import { clickBuffer, ensureRunning, getCtx, playBuffer, playHand } from '../audio/engine';
import { EXERCISE_BY_ID } from '../data/exercises';
import type { Grip, Quality } from '../data/types';
import { exText, qualityLabel, useT } from '../i18n';
import { adaptTempo, nextBudget } from '../lib/planner';
import { barBeatsFor, parsePattern, swapHands } from '../lib/pattern';
import { physicalStrokes } from '../lib/hands';
import { endSession, type ActiveSession } from '../runtime';
import { getState, setState, useStore, todayStr, uid, type BlockLog, type SessionLog, type Tension } from '../store/store';
import { useTick } from '../hooks/useMetro';
import { Chips, Modal, Switch, fmtTime } from './bits';
import { Strip } from './Strip';

type Phase = 'play' | 'rate' | 'shake' | 'summary';
const QUALITIES: Quality[] = ['easy', 'tense', 'sloppy', 'fail'];
const NO_RATING = new Set(['rest', 'cool']);

export function SessionScreen({ session, visible = true }: { session: ActiveSession; visible?: boolean }) {
  const { t, lang } = useT();
  const blocks = session.blocks;
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('play');
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [bpm, setBpm] = useState(blocks[0].bpm);
  const [lead, setLead] = useState<'R' | 'L'>(blocks[0].lead);
  const [grip, setGrip] = useState<Grip>(getState().grip);
  const weakHand = useStore((s) => s.weakHand);
  const [hear, setHear] = useState(true);
  const [countIn, setCountIn] = useState(true);
  const [subClick, setSubClick] = useState(true);
  const [tension, setTension] = useState<Tension>(0);
  const [peak, setPeak] = useState<Tension>(0);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [cueI, setCueI] = useState(0);
  const [shake, setShake] = useState(30);
  const [pain, setPain] = useState(false);
  const [confirmPain, setConfirmPain] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const logs = useRef<BlockLog[]>([]);
  const startedAt = useRef(Date.now());
  const savedRef = useRef(false);
  const [summary, setSummary] = useState<{ sec: number; budgetFrom: number; budgetTo: number } | null>(null);

  // Leaving the lesson for another screen pauses it; the player resumes by hand.
  // Only a real visible -> hidden change counts: a lesson can mount while the app still hides it.
  const wasVisible = useRef(visible);
  useEffect(() => {
    if (wasVisible.current && !visible) setPaused(true);
    // coming back: a metronome someone else left running would click over the paused lesson
    if (visible && metronome.running && metronome.owner !== 'session') metronome.stopIf('session');
    wasVisible.current = visible;
  }, [visible]);

  const block = blocks[idx];
  const ex = EXERCISE_BY_ID[block.exId];
  const text = exText(ex, lang);
  const planSec = block.minutes * 60;
  const tradForced = !!ex.tradOnly;
  const gripNow: Grip = tradForced ? 'traditional' : grip;

  const strokes = useMemo(() => {
    const base = parsePattern(ex.pattern);
    const led = lead === 'L' && ex.canSwap ? swapHands(base) : base;
    // data is written with L = weaker hand; trad grip is always the physical left
    return ex.tradOnly ? led : physicalStrokes(led, weakHand);
  }, [ex, lead, weakHand]);
  const slots = strokes.length;
  const tick = useTick();
  const active = !ex.free && tick && !tick.countIn && metronome.owns('session') ? ((tick.abs % slots) + slots) % slots : -1;

  /** Переход к блоку i: всё состояние блока сбрасывается одним пакетом, без промежуточных отрисовок. */
  function enterBlock(i: number) {
    setElapsed(0);
    setBpm(blocks[i].bpm);
    setLead(blocks[i].lead);
    setTension(0);
    setPeak(0);
    setQuality(null);
    setCueI(0);
    setPhase('play');
    setIdx(i);
  }

  // ── экран не гаснет ──
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    let gone = false;
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => { if (gone) void l.release(); else lock = l; }).catch(() => undefined);
    return () => {
      gone = true;
      void lock?.release();
    };
  }, []);

  // ── метроном ──
  const modalOpen = confirmPain || confirmEnd;
  const running = phase === 'play' && !paused && !modalOpen && !ex.free;
  useEffect(() => {
    if (!running) {
      metronome.stopIf('session');
      return;
    }
    const st = getState().metro;
    const beats = barBeatsFor(slots, ex.subdiv);
    metronome.configure({
      bpm,
      beatsPerBar: beats,
      subdiv: ex.subdiv,
      accents: Array.from({ length: beats }, (_, i) => (i === 0 ? 'A' : 'N')),
      clickSub: ex.subdiv > 1 && subClick,
      countInBars: countIn ? 1 : 0,
      gap: null,
      trainer: null,
      volume: st.volume,
      subVolume: st.subVolume,
      sound: st.sound,
      voices: [],
    });
    metronome.voice = hear
      ? (tk, bus) => {
          if (tk.countIn || tk.silent) return;
          const s = strokes[((tk.abs % slots) + slots) % slots];
          if (s.hand === '-') return;
          playHand(s.hand, tk.time, { accent: s.accent, ghost: s.ghost, flam: s.flam, volume: 0.7, dest: bus });
        }
      : null;
    void metronome.start({ owner: 'session' });
    return () => metronome.stopIf('session');
    // Темп меняем на ходу отдельным эффектом, чтобы не перезапускать такт.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, idx, hear, countIn, subClick, strokes, slots]);

  useEffect(() => {
    if (running) metronome.configure({ bpm });
  }, [bpm, running]);

  useEffect(() => () => metronome.stopIf('session'), []);

  // ── таймер блока ──
  useEffect(() => {
    if (phase !== 'play' || paused || modalOpen) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      setElapsed((e) => e + dt);
    }, 200);
    return () => clearInterval(id);
  }, [phase, paused, modalOpen, idx]);

  const finishBlock = useCallback(() => {
    metronome.stopIf('session');
    if (NO_RATING.has(block.kind)) {
      commit(null, true);
    } else {
      setPhase('rate');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block, bpm, peak, gripNow, lead, elapsed]);

  useEffect(() => {
    if (phase === 'play' && !paused && !modalOpen && elapsed >= planSec) finishBlock();
  }, [elapsed, planSec, phase, paused, modalOpen, finishBlock]);

  // ── подсказки сменяются сами ──
  useEffect(() => {
    if (phase !== 'play' || paused) return;
    const id = window.setInterval(() => setCueI((c) => c + 1), 45000);
    return () => clearInterval(id);
  }, [phase, paused, idx]);

  // ── интервалы для свободных упражнений (работа/отдых) ──
  const iv = ex.intervals;
  const ivPos = iv ? elapsed % (iv.workSec + iv.restSec) : 0;
  const ivWork = iv ? ivPos < iv.workSec : true;
  const ivLeft = iv ? Math.ceil(ivWork ? iv.workSec - ivPos : iv.workSec + iv.restSec - ivPos) : 0;
  const lastWork = useRef(true);
  useEffect(() => {
    if (!iv || phase !== 'play' || paused) return;
    if (lastWork.current !== ivWork) {
      lastWork.current = ivWork;
      void ensureRunning().then(() => playBuffer(clickBuffer('wood', ivWork ? 'accent' : 'normal'), getCtx().currentTime, 0.7));
    }
  }, [ivWork, iv, phase, paused]);

  // ── отдых при зажиме ──
  useEffect(() => {
    if (phase !== 'shake') return;
    setShake(30);
    const id = window.setInterval(() => setShake((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  function onTension(v: Tension) {
    setTension(v);
    setPeak((p) => (v > p ? v : p) as Tension);
    if (v === 3 && !ex.free) {
      setBpm((b) => Math.max(ex.bpm.min, Math.round(b - ex.bpm.step * 2)));
      setPhase('shake');
    }
  }

  /** Свежие значения для сохранения при закрытии: замыкания в cleanup устаревают. */
  const live = useRef({ elapsed: 0, ex, planSec, bpm, peak, gripNow, lead });
  live.current = { elapsed, ex, planSec, bpm, peak, gripNow, lead };

  /** Записывает занятие в дневник один раз. Возвращает цифры для итогового экрана. */
  function saveSession(hurt: boolean): { sec: number; budgetFrom: number; budgetTo: number } {
    const st = getState();
    const all = logs.current;
    const l = live.current;
    // неоконченный блок тоже считается: нагрузка на левую была
    if (l.elapsed >= 5 && !savedRef.current) {
      all.push({ exId: l.ex.id, planSec: l.planSec, sec: Math.round(l.elapsed), bpm: l.bpm, tension: (hurt ? Math.max(l.peak, 2) : l.peak) as Tension, grip: l.gripNow, lead: l.lead });
    }
    savedRef.current = true;
    const sec = all.reduce((a, b) => a + b.sec, 0);
    const budgetTo = nextBudget(st.leftBudgetMin, { blocks: all, pain: hurt });
    if (all.length) {
      const rec: SessionLog = { id: uid(), date: todayStr(), startedAt: startedAt.current, planMin: session.planMin, sec, handState: st.handState, pain: hurt, blocks: all };
      setState({ sessions: [...st.sessions, rec], leftBudgetMin: budgetTo });
    } else if (budgetTo !== st.leftBudgetMin) {
      setState({ leftBudgetMin: budgetTo });
    }
    return { sec, budgetFrom: st.leftBudgetMin, budgetTo };
  }

  // закрыли приложение или ушли с экрана посреди занятия: то, что сыграно, не теряется
  useEffect(() => {
    const flush = () => {
      if (!savedRef.current && (logs.current.length || live.current.elapsed >= 5)) saveSession(false);
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function commit(q: Quality | null, auto = false) {
    // блок, который почти не играли (например, пропустили), не двигает ни темп, ни уровень
    const played = elapsed >= planSec * 0.5;
    if (elapsed >= 5) {
      logs.current.push({
        exId: ex.id,
        planSec,
        sec: Math.round(Math.min(elapsed, planSec + 30)),
        bpm,
        quality: q ?? undefined,
        tension: peak,
        grip: gripNow,
        lead,
      });
    }
    if (q && !ex.free && played) {
      const st = getState();
      const ad = adaptTempo(ex, bpm, q, st.streak[ex.id] ?? 0);
      const upd: Record<string, number> = { ...st.skill };
      if (q === 'easy' && bpm >= ex.bpm.max) upd[ex.skill] = Math.min(5, (upd[ex.skill] ?? 2) + 0.25);
      setState({
        tempo: { ...st.tempo, [ex.id]: ad.bpm },
        streak: { ...st.streak, [ex.id]: ad.streak },
        skill: upd as typeof st.skill,
      });
    }
    void auto;
    if (idx + 1 < blocks.length) enterBlock(idx + 1);
    else finishSession(false);
  }

  function finishSession(hurt: boolean) {
    metronome.stopIf('session');
    if (savedRef.current) return;
    // последний блок уже записан в commit, поэтому незаконченный сюда не добавляем
    live.current = { ...live.current, elapsed: 0 };
    setSummary(saveSession(hurt));
    setPain(hurt);
    setPhase('summary');
  }

  function stopForPain() {
    setConfirmPain(false);
    metronome.stopIf('session');
    if (savedRef.current) return;
    setSummary(saveSession(true));
    setPain(true);
    setPhase('summary');
  }

  /**
   * Leave without writing the session to the log (the player's explicit choice).
   * Safety: tension already reported still lowers the weak-hand budget; discarding never raises it.
   */
  function discard() {
    setConfirmEnd(false);
    metronome.stopIf('session');
    const st = getState();
    const l = live.current;
    const blocks = l.elapsed >= 5 ? [...logs.current, { exId: l.ex.id, planSec: l.planSec, sec: Math.round(l.elapsed), bpm: l.bpm, tension: l.peak, grip: l.gripNow, lead: l.lead }] : logs.current;
    const budgetTo = nextBudget(st.leftBudgetMin, { blocks, pain: false });
    if (budgetTo < st.leftBudgetMin) setState({ leftBudgetMin: budgetTo });
    savedRef.current = true;
    endSession();
  }

  function endEarly() {
    setConfirmEnd(false);
    metronome.stopIf('session');
    if (savedRef.current) return;
    setSummary(saveSession(false));
    setPain(false);
    setPhase('summary');
  }

  // клавиши
  useEffect(() => {
    if (!visible) return;
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return;
      if (phase !== 'play' || modalOpen) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'ArrowRight') setBpm((b) => Math.min(ex.bpm.max + 40, b + 5));
      else if (e.key === 'ArrowLeft') setBpm((b) => Math.max(20, b - 5));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [phase, ex, modalOpen, visible]);

  // ───── отрисовка ─────
  if (phase === 'summary' && summary) {
    const worst = logs.current.reduce((m, b) => Math.max(m, b.tension), 0);
    return (
      <div className="content-inner">
        <header>
          <h1>{pain ? t('ses.stopped') : t('ses.done')}</h1>
          <p className="lede">{t('ses.total', { min: Math.round(summary.sec / 60) })}</p>
        </header>
        {pain && <p className="warn">{t('ses.painAdvice')}</p>}
        {!pain && worst >= 3 && <p className="warn">{t('ses.lockAdvice')}</p>}
        {!pain && worst <= 1 && summary.sec > 600 && <p className="card">{t('ses.goodAdvice')}</p>}
        <section className="card">
          <h2>{t('ses.blocks')}</h2>
          {logs.current.map((b, i) => {
            const e = EXERCISE_BY_ID[b.exId];
            return (
              <div key={i} className="row between wrap">
                <span>{exText(e, lang).title}</span>
                <span className="mute tnum">
                  {fmtTime(b.sec)} · {b.bpm} {t('metro.bpm')}
                  {b.quality ? ` · ${qualityLabel(b.quality, lang)}` : ''}
                </span>
              </div>
            );
          })}
        </section>
        {summary.budgetTo !== summary.budgetFrom && (
          <p className="note">
            {summary.budgetTo > summary.budgetFrom ? t('ses.budgetUp', { n: summary.budgetTo }) : t('ses.budgetDown', { n: summary.budgetTo })}
          </p>
        )}
        <div className="row">
          <button type="button" className="btn primary" onClick={endSession}>{t('ses.back')}</button>
        </div>
      </div>
    );
  }

  const remaining = Math.max(0, planSec - elapsed);
  const cues = text.cues;
  const cue = cues[cueI % cues.length];

  return (
    <div className="session">
      <div className="stack" style={{ gap: 8 }}>
        <div className="segs" aria-label={t('ses.progress', { n: idx + 1, total: blocks.length })}>
          {blocks.map((_, i) => (
            <i key={i} className={i < idx ? 'done' : i === idx ? 'cur' : ''} />
          ))}
        </div>
        <div className="row between wrap">
          <span className="mute">{t('ses.progress', { n: idx + 1, total: blocks.length })}</span>
          <div className="row" style={{ gap: 12 }}>
            <span className="timer" data-testid="remaining">{fmtTime(remaining)}</span>
            <button type="button" className="btn sm" onClick={() => setConfirmEnd(true)} data-testid="exit">{t('ses.exit')}</button>
          </div>
        </div>
        <h1>{text.title}</h1>
        <p className="lede" style={{ marginTop: 0 }}>{text.summary}</p>
      </div>

      {phase === 'rate' ? (
        <section className="card">
          <h2>{t('ses.rateTitle')}</h2>
          <div className="stack">
            {QUALITIES.map((q) => (
              <button key={q} type="button" className="list-btn" aria-pressed={quality === q} onClick={() => setQuality(q)} style={quality === q ? { borderColor: 'var(--ink)', borderWidth: 2 } : undefined}>
                <b>{qualityLabel(q, lang)}</b>
              </button>
            ))}
          </div>
          <h3>{t('ses.tensionTitle')}</h3>
          <div className="tension">
            {[0, 1, 2, 3].map((v) => (
              <button key={v} type="button" aria-pressed={peak === v} onClick={() => setPeak(v as Tension)}>{t('ses.tension.' + v)}</button>
            ))}
          </div>
          <div className="row">
            <button type="button" className="btn primary" disabled={!quality} onClick={() => commit(quality)}>
              {idx + 1 < blocks.length ? t('ses.next') : t('ses.finish')}
            </button>
          </div>
        </section>
      ) : phase === 'shake' ? (
        <section className="card dark" role="status">
          <h2>{t('ses.shakeTitle')}</h2>
          <p>{t('ses.shakeText')}</p>
          <div className="bigbpm tnum">{Math.max(0, shake)}</div>
          <p style={{ opacity: 0.85, fontSize: 14 }}>{t('ses.shakeManual')}</p>
          <div className="row">
            <button type="button" className="btn on-dark" disabled={shake > 0} onClick={() => setPhase('play')}>{t('ses.shakeGo', { bpm })}</button>
          </div>
        </section>
      ) : (
        <>
          {ex.free ? (
            <section className="card">
              {iv ? (
                <>
                  <div className="row between">
                    <h2>{ivWork ? t('ses.work') : t('ses.rest')}</h2>
                    <span className="timer tnum">{ivLeft}</span>
                  </div>
                  <p className="note">{t('ses.freeNote')}</p>
                </>
              ) : (
                <p className="note">{t('ses.freeNote')}</p>
              )}
              <Strip strokes={strokes} active={-1} lang={lang} compact />
            </section>
          ) : (
            <>
              <Strip strokes={strokes} active={active} lang={lang} />
              <div className="row between wrap">
                <div className="row" style={{ gap: 14 }}>
                  <div className="bigbpm" data-testid="session-bpm">{Math.round(bpm)}</div>
                  <span className="mute">{t('metro.bpm')}</span>
                </div>
                <div className="row wrap">
                  <button type="button" className="btn round" onClick={() => setBpm((b) => Math.max(20, b - 5))} aria-label="−5">−5</button>
                  <button type="button" className="btn round" onClick={() => setBpm((b) => b + 5)} aria-label="+5">+5</button>
                  <button type="button" className="btn primary" onClick={() => setPaused((p) => !p)} data-testid="pause">
                    {paused ? t('ses.resume') : t('ses.pause')}
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="cue" aria-live="polite">{cue}</div>

          <div className="row wrap" style={{ gap: 18 }}>
            {ex.canSwap && (
              <Switch checked={lead === 'L'} onChange={(v) => setLead(v ? 'L' : 'R')}>{t('ses.leftLeads')}</Switch>
            )}
            {!ex.free && <Switch checked={hear} onChange={setHear}>{t('ses.hear')}</Switch>}
            {!ex.free && <Switch checked={countIn} onChange={setCountIn}>{t('ses.countIn')}</Switch>}
            {!ex.free && ex.subdiv > 1 && <Switch checked={subClick} onChange={setSubClick}>{t('ses.subClick')}</Switch>}
          </div>
          {ex.free && !iv && (
            <div className="row">
              <button type="button" className="btn primary" onClick={() => setPaused((p) => !p)}>{paused ? t('ses.resume') : t('ses.pause')}</button>
            </div>
          )}

          {!tradForced && (
            <div className="row wrap">
              <span className="mute">{t('ses.grip')}</span>
              <Chips value={grip} onChange={setGrip} options={[{ value: 'matched', label: t('grip.matched') }, { value: 'traditional', label: t('grip.traditional') }]} />
            </div>
          )}

          <section className="stack" aria-label={t('ses.tensionTitle')}>
            <h3>{t('ses.tensionNow')}</h3>
            <div className="tension">
              {[0, 1, 2, 3].map((v) => (
                <button key={v} type="button" aria-pressed={tension === v} onClick={() => onTension(v as Tension)} data-testid={`tension-${v}`}>
                  {t('ses.tension.' + v)}
                </button>
              ))}
            </div>
          </section>

          <details>
            <summary>{t('ses.howTo')}</summary>
            <ol className="stack" style={{ paddingLeft: 20 }}>
              {cues.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ol>
            {text.why && <p className="note">{text.why}</p>}
          </details>

        </>
      )}

      <div className="row wrap" style={{ marginTop: 'auto' }}>
        {phase === 'play' && (
          <button type="button" className="btn" onClick={() => (elapsed < planSec * 0.5 ? commit(null) : finishBlock())} data-testid="skip">{t('ses.skip')}</button>
        )}
        <button type="button" className="btn" onClick={() => setConfirmEnd(true)}>{t('ses.end')}</button>
        <button type="button" className="btn danger" onClick={() => setConfirmPain(true)} data-testid="pain">{t('ses.hurts')}</button>
      </div>

      {confirmPain && (
        <Modal title={t('ses.hurtsTitle')} onClose={() => setConfirmPain(false)}>
          <p>{t('ses.hurtsText')}</p>
          <div className="row">
            <button type="button" className="btn danger" onClick={stopForPain} data-testid="pain-confirm">{t('ses.hurtsStop')}</button>
            <button type="button" className="btn" onClick={() => setConfirmPain(false)}>{t('ses.hurtsKeep')}</button>
          </div>
        </Modal>
      )}
      {confirmEnd && (
        <Modal title={t('ses.endTitle')} onClose={() => setConfirmEnd(false)}>
          <p>{t('ses.endText')}</p>
          <div className="row">
            <button type="button" className="btn primary" onClick={endEarly}>{t('ses.endYes')}</button>
            <button type="button" className="btn" onClick={discard} data-testid="discard">{t('ses.discard')}</button>
            <button type="button" className="btn" onClick={() => setConfirmEnd(false)}>{t('ses.hurtsKeep')}</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
