import { getState } from '../store/store';
import { exerciseStrokes } from '../lib/hands';
import { useMemo, useState } from 'react';
import { EXERCISE_BY_ID } from '../data/exercises';
import { exText, plural, skillLabel, useT } from '../i18n';
import { buildPlan } from '../lib/planner';
import { describeLoad } from '../lib/pattern';
import { startSession } from '../runtime';
import { SKILLS, setState, todayStr, useStore, type HandState } from '../store/store';
import { Chips, Dots, fmtTime } from './bits';
import { ExerciseDetail } from './ExerciseDetail';
import { handLetter } from './Strip';
import type { Route } from '../App';

const MINUTES = [15, 30, 45, 60, 90, 120];

export function TodayScreen({ go }: { go: (r: Route) => void }) {
  const { t, lang } = useT();
  const st = useStore((s) => s);
  const [variant, setVariant] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const date = todayStr();

  const plan = useMemo(
    () =>
      buildPlan({
        date: `${date}#${variant}`,
        minutes: st.planMin,
        handState: st.handState,
        leftBudgetMin: st.leftBudgetMin,
        skill: st.skill,
        tempo: st.tempo,
        grip: st.grip,
        muted: st.muted,
        sessions: st.sessions,
      }),
    [date, variant, st.planMin, st.handState, st.leftBudgetMin, st.skill, st.tempo, st.grip, st.muted, st.sessions],
  );

  const weak = [...SKILLS].sort((a, b) => st.skill[a] - st.skill[b]).slice(0, 2);
  const week = useMemo(() => {
    const out: { date: string; min: number; label: string; today: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const ds = todayStr(d);
      const sec = st.sessions.filter((s) => s.date === ds).reduce((a, s) => a + s.sec, 0);
      out.push({ date: ds, min: Math.round(sec / 60), label: d.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { weekday: 'short' }), today: i === 0 });
    }
    return out;
  }, [st.sessions, lang]);
  const weekMax = Math.max(30, ...week.map((w) => w.min));
  const doneToday = st.sessions.filter((s) => s.date === date).reduce((a, s) => a + s.sec, 0);

  let offset = 0;
  const dateLabel = new Date().toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="content-inner">
      <header>
        <p className="note" style={{ textTransform: 'capitalize' }}>{dateLabel}</p>
        <h1>{t('today.title')}</h1>
        <p className="lede">{t('today.lede')}</p>
      </header>

      {!st.diagnosed && (
        <section className="card" style={{ borderColor: 'var(--L)' }}>
          <h2>{t('today.diagTitle')}</h2>
          <p>{t('today.diagText')}</p>
          <div className="row">
            <button type="button" className="btn primary" onClick={() => go('left')} data-testid="to-diag">{t('today.diagGo')}</button>
          </div>
        </section>
      )}

      <section className="card">
        <div className="row wrap" style={{ gap: 24 }}>
          <div className="stack" style={{ gap: 8 }}>
            <h3>{t('today.minutes')}</h3>
            <Chips value={st.planMin} onChange={(v) => setState({ planMin: v })} label={t('today.minutes')} options={MINUTES.map((m) => ({ value: m, label: m }))} />
          </div>
          <div className="stack" style={{ gap: 8 }}>
            <h3>{t('today.hand')}</h3>
            <Chips<HandState>
              value={st.handState}
              onChange={(v) => setState({ handState: v })}
              label={t('today.hand')}
              options={[
                { value: 'fresh', label: t('today.fresh') },
                { value: 'tired', label: t('today.tired') },
                { value: 'sore', label: t('today.sore') },
              ]}
            />
          </div>
        </div>
        {st.handState === 'sore' && <p className="warn">{t('today.soreNote')}</p>}
      </section>

      <div className="grid2" style={{ gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)' }}>
        <section className="card" aria-label={t('today.plan')}>
          <div className="row between">
            <h2>{t('today.plan')}</h2>
            <button type="button" className="btn sm" onClick={() => setVariant((v) => v + 1)}>{t('today.reroll')}</button>
          </div>
          <div>
            {plan.blocks.map((b, i) => {
              const ex = EXERCISE_BY_ID[b.exId];
              const ld = describeLoad(exerciseStrokes(ex, getState().weakHand));
              const start = offset;
              offset += b.minutes;
              return (
                <div key={i} className="plan-row">
                  <span className="plan-time">{fmtTime(start * 60)}</span>
                  <button type="button" className="list-btn" style={{ border: 0, padding: 0, background: 'transparent' }} onClick={() => setOpen(ex.id)}>
                    <span className="plan-title">{exText(ex, lang).title}</span>
                    <span className="note">
                      {t('today.kind.' + b.kind)}
                      {!ex.free ? ` · ${b.bpm} ${t('metro.bpm')}` : ''}
                      {b.lead === 'L' ? ` · ${t('ses.leftLeads').toLowerCase()}` : ''}
                    </span>
                  </button>
                  <span className="row" style={{ gap: 10 }}>
                    <span className="glyph">
                      {ld.left + ld.both > 0 && <span className="L">{handLetter('L', lang)}</span>}
                      {ld.right + ld.both > 0 && <span className="R">{handLetter('R', lang)}</span>}
                    </span>
                    <Dots n={ex.leftLoad} />
                    <b className="tnum">{b.minutes}′</b>
                  </span>
                </div>
              );
            })}
          </div>
          <p className="note">{t('today.budgetNote', { heavy: plan.heavyMin, budget: plan.budgetMin })}</p>
        </section>

        <div className="stack">
          <section className="card dark">
            <h2>{t('today.startTitle', { n: plan.totalMin })}</h2>
            <p style={{ opacity: 0.85, fontSize: 14 }}>
              {doneToday > 0 ? t('today.doneToday', { n: Math.round(doneToday / 60) }) : t('today.startText')}
            </p>
            <button
              type="button"
              className="btn on-dark"
              data-testid="start-plan"
              onClick={() => startSession({ blocks: plan.blocks, planMin: st.planMin, single: false })}
            >
              {t('today.start')}
            </button>
          </section>

          <section className="card">
            <h2>{t('today.focus')}</h2>
            <p>{t('today.focusText', { a: skillLabel(weak[0], lang).toLowerCase(), b: skillLabel(weak[1], lang).toLowerCase() })}</p>
            <p className="note">{t('today.focusLeft')}</p>
          </section>

          <section className="card">
            <h2>{t('today.week')}</h2>
            <div className="week" aria-label={t('today.week')}>
              {week.map((w) => (
                <div key={w.date} title={`${w.min} ${t('common.min')}`}>
                  <b className={w.today ? 'today' : ''}>
                    <i style={{ height: `${Math.min(100, (w.min / weekMax) * 100)}%` }} />
                  </b>
                  {w.label}
                </div>
              ))}
            </div>
            <p className="note">
              {t('today.weekTotal', { n: week.reduce((a, w) => a + w.min, 0), unit: plural(lang, week.reduce((a, w) => a + w.min, 0), [t('u.minute1'), t('u.minute2'), t('u.minute5')]) })}
            </p>
          </section>
        </div>
      </div>

      {open && <ExerciseDetail exId={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
