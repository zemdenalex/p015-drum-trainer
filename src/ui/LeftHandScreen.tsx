import { useMemo, useState } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { exText, useT } from '../i18n';
import { adviceFor } from '../lib/levels';
import { startSingle } from '../runtime';
import { useStore, type Measurement, type MetricKey } from '../store/store';
import { Bar, fmtDate, fmtTime } from './bits';
import { DiagnosticsFlow, hasDiagDraft } from './DiagnosticsFlow';
import { TechniqueGuide } from './TechniqueGuide';
import { MicTest } from './MicTest';

function latestTwo(ms: Measurement[], key: MetricKey): [Measurement | undefined, Measurement | undefined] {
  const list = ms.filter((m) => m.key === key);
  return [list[list.length - 1], list[list.length - 2]];
}

export function LeftHandScreen() {
  const { t, lang } = useT();
  const ms = useStore((s) => s.measurements);
  const sessions = useStore((s) => s.sessions);
  const tempo = useStore((s) => s.tempo);
  const [diag, setDiag] = useState(false);
  const [micOpen, setMicOpen] = useState<null | 'alt' | 'dbl'>(null);

  const [drop, dropPrev] = latestTwo(ms, 'drop');
  const [second] = latestTwo(ms, 'second');
  const [vol] = latestTwo(ms, 'volume');
  const [tens, tensPrev] = latestTwo(ms, 'tension');
  const [timing] = latestTwo(ms, 'timing');
  const [lag] = latestTwo(ms, 'lag');
  const lastDate = ms.length ? ms[ms.length - 1].date : null;

  // лесенка: двойные левой. Состояние ступеньки по записям в дневнике
  const exId = 'left-double-solo';
  const ex = EXERCISE_BY_ID[exId];
  const ladder = useMemo(() => {
    const steps: number[] = [];
    for (let b = ex.bpm.min + 10; b <= ex.bpm.max - 10 + 1; b += 5) steps.push(b);
    const best: Record<number, 'easy' | 'tense'> = {};
    for (const s of sessions) {
      for (const b of s.blocks) {
        if (b.exId !== exId || !b.quality) continue;
        const key = Math.round(b.bpm / 5) * 5;
        const st = b.quality === 'easy' ? 'easy' : b.quality === 'tense' ? 'tense' : null;
        if (!st) continue;
        if (st === 'easy' || !best[key]) best[key] = st;
      }
    }
    return steps.map((b) => ({ bpm: b, state: best[b] ?? 'todo' }));
  }, [sessions, ex]);

  const nextBpm = tempo[exId] ?? ex.bpm.start;

  const advice = adviceFor({
    dropL: drop?.left,
    dropR: drop?.right,
    secondL: second?.left ?? null,
    volumeRatio: vol?.left ?? null,
    tensionSec: tens?.left,
    timingSdPct: timing?.left ?? null,
    lagLMs: lag?.left ?? null,
  });

  if (diag) return <DiagnosticsFlow onClose={() => setDiag(false)} />;

  const pair = (name: string, l: number, r: number, fmt: (v: number) => string, max: number) => (
    <>
      <Row name={t('hand.left')} cls="L" val={fmt(l)} pct={(l / max) * 100} color="var(--L)" />
      <Row name={name} cls="R" val={fmt(r)} pct={(r / max) * 100} color="var(--R)" />
    </>
  );

  return (
    <div className="content-inner">
      <header>
        <h1>{t('hand.title')}</h1>
        <p className="lede">{lastDate ? t('hand.lede', { date: fmtDate(lastDate, lang), hint: t('advice.short.' + advice[0]) }) : t('hand.ledeEmpty')}</p>
      </header>

      <div className="row wrap">
        <button type="button" className="btn primary" onClick={() => setDiag(true)} data-testid="start-diag">{hasDiagDraft() ? t('hand.continueDiag') : ms.length ? t('hand.remeasure') : t('hand.measure')}</button>
        <button type="button" className="btn" onClick={() => setMicOpen(micOpen ? null : 'alt')}>{t('hand.micOnly')}</button>
      </div>

      {micOpen && (
        <section className="card">
          <div className="row wrap">
            <button type="button" className="chip" aria-pressed={micOpen === 'alt'} onClick={() => setMicOpen('alt')}>{t('diag.mic.alt')}</button>
            <button type="button" className="chip" aria-pressed={micOpen === 'dbl'} onClick={() => setMicOpen('dbl')}>{t('diag.mic.dbl')}</button>
          </div>
          <MicTest key={micOpen} kind={micOpen} />
        </section>
      )}

      <section className="grid2" aria-label={t('hand.compare')}>
        <Card title={t('hand.c.drop')} empty={!drop} emptyText={t('hand.noData')}>
          {drop && pair(t('hand.right'), drop.left ?? 0, drop.right ?? 0, (v) => String(Math.round(v)), Math.max(drop.left ?? 0, drop.right ?? 0, 1))}
        </Card>
        <Card title={t('hand.c.second')} empty={!second} emptyText={t('hand.noMic')}>
          {second && pair(t('hand.right'), second.left ?? 0, second.right ?? 0, (v) => v.toFixed(2).replace('.', lang === 'ru' ? ',' : '.'), 1)}
        </Card>
        <Card title={t('hand.c.volume')} empty={!vol} emptyText={t('hand.noMic')}>
          {vol && pair(t('hand.right'), (vol.left ?? 0) * 100, 100, (v) => `${Math.round(v)}%`, Math.max(100, (vol.left ?? 0) * 100))}
        </Card>
        <Card title={t('hand.c.tension')} empty={!tens} emptyText={t('hand.noData')}>
          {tens && (
            <>
              <Row name={t('hand.now')} cls="L" val={fmtTime(tens.left ?? 0)} pct={((tens.left ?? 0) / Math.max(tens.left ?? 0, tensPrev?.left ?? 0, 1)) * 100} color="var(--L)" />
              {tensPrev && <Row name={fmtDate(tensPrev.date, lang)} cls="" val={fmtTime(tensPrev.left ?? 0)} pct={((tensPrev.left ?? 0) / Math.max(tens.left ?? 0, tensPrev.left ?? 0, 1)) * 100} color="var(--old)" />}
            </>
          )}
        </Card>
      </section>
      {dropPrev && drop && <p className="note">{t('hand.prevDrop', { l: dropPrev.left ?? 0, r: dropPrev.right ?? 0, date: fmtDate(dropPrev.date, lang) })}</p>}

      <section className="card">
        <div className="row between">
          <h2>{t('hand.ladder', { title: exText(ex, lang).title.toLowerCase() })}</h2>
          <span className="note">{t('metro.bpm')}</span>
        </div>
        <div className="row wrap">
          {ladder.map((p) => (
            <span key={p.bpm} className={`pill ${p.state === 'easy' ? 'easy' : p.state === 'tense' ? 'tense' : ''}`}>{p.bpm}</span>
          ))}
        </div>
        <p className="note">{t('hand.ladderNote')}</p>
      </section>

      <section className="card dark">
        <h2>{t('hand.next')}</h2>
        <p style={{ opacity: 0.85 }}>{t('hand.nextText', { bpm: nextBpm })}</p>
        <div className="row">
          <button type="button" className="btn on-dark" onClick={() => startSingle(exId, 3)} data-testid="start-next">{t('hand.nextGo')}</button>
        </div>
      </section>

      <section className="card">
        <h2>{t('hand.advice')}</h2>
        <ol className="stack" style={{ paddingLeft: 20, margin: 0 }}>
          {advice.map((a) => (
            <li key={a}>{t('advice.' + a)}</li>
          ))}
        </ol>
      </section>

      <TechniqueGuide />
    </div>
  );
}

function Card({ title, children, empty, emptyText }: { title: string; children: React.ReactNode; empty: boolean; emptyText: string }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {empty ? <p className="note">{emptyText}</p> : children}
    </div>
  );
}

function Row({ name, cls, val, pct, color }: { name: string; cls: string; val: string; pct: number; color: string }) {
  return (
    <div className="stack" style={{ gap: 4 }}>
      <div className="row between">
        <span className={cls} style={{ fontSize: 12, fontWeight: 600, color: cls ? undefined : 'var(--old)' }}>{name}</span>
        <b className="tnum" style={{ fontSize: 17 }}>{val}</b>
      </div>
      <Bar pct={pct} color={color} />
    </div>
  );
}
