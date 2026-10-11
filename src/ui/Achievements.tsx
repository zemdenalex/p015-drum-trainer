import { useEffect, useMemo, useState } from 'react';
import { ETUDES } from '../data/etudes';
import { EXERCISES } from '../data/exercises';
import { useT } from '../i18n';
import { forHand } from '../lib/hands';
import { evaluate, newlyEarned, type AchGroup, type Achievement } from '../lib/achievements';
import { getState, setState, todayStr, useStore } from '../store/store';
import { Bar, fmtDate } from './bits';

const GROUPS: AchGroup[] = ['hands', 'habit', 'tempo', 'etudes'];

/** All achievements, recomputed whenever the logs change. */
export function useAchievements(): Achievement[] {
  const sessions = useStore((s) => s.sessions);
  const measurements = useStore((s) => s.measurements);
  const budgetMin = useStore((s) => s.leftBudgetMin);
  const etudeLog = useStore((s) => s.etudeLog);
  return useMemo(() => evaluate({ sessions, measurements, budgetMin, etudeLog, exercises: EXERCISES, etudes: ETUDES }), [sessions, measurements, budgetMin, etudeLog]);
}

const fmtVal = (a: Achievement, lang: 'ru' | 'en') => `${Math.min(a.value, a.target)}${a.unit?.[lang] ?? ''} / ${a.target}${a.unit?.[lang] ?? ''}`;

export function AchievementsSection() {
  const { t, lang } = useT();
  const list = useAchievements();
  const seen = useStore((s) => s.achSeen);
  const weak = useStore((s) => s.weakHand);
  const earned = list.filter((a) => a.earned).length;
  return (
    <section className="card" data-testid="achievements">
      <div className="row between wrap">
        <h2>{t('ach.title')}</h2>
        <span className="mute tnum">{t('ach.count', { n: earned, total: list.length })}</span>
      </div>
      {GROUPS.map((g) => (
        <div key={g} className="stack">
          <h3>{t('ach.group.' + g)}</h3>
          <div className="ach-grid">
            {list.filter((a) => a.group === g).map((a) => (
              <div key={a.id} className={`ach ${a.earned ? 'earned' : ''}`} data-testid={`ach-${a.id}`}>
                <div className="row between" style={{ gap: 8 }}>
                  <b>{forHand(a.title[lang], weak)}</b>
                  {a.earned && <span className="ach-mark" aria-label={t('ach.earned')}>✓</span>}
                </div>
                <span className="note">{forHand(a.desc[lang], weak)}</span>
                {a.earned ? (
                  <span className="mute" style={{ fontSize: 13 }}>{seen[a.id] ? t('ach.on', { date: fmtDate(seen[a.id], lang) }) : t('ach.earned')}</span>
                ) : (
                  <>
                    <Bar pct={(a.value / a.target) * 100} color="var(--R)" />
                    <span className="mute tnum" style={{ fontSize: 13 }}>{fmtVal(a, lang)}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

/**
 * Records newly earned achievements and shows a short toast for each.
 * On the very first run (achSeen empty and the log not empty) everything already earned is
 * recorded silently, so an existing diary does not burst into a dozen toasts.
 */
export function AchievementToasts() {
  const { t, lang } = useT();
  const list = useAchievements();
  const weak = useStore((s) => s.weakHand);
  const [queue, setQueue] = useState<Achievement[]>([]);
  useEffect(() => {
    const st = getState();
    const fresh = newlyEarned(list, st.achSeen);
    if (!fresh.length) {
      if (!st.achInit) setState({ achInit: true });
      return;
    }
    const today = todayStr();
    const seen = { ...st.achSeen };
    for (const id of fresh) seen[id] = today;
    const silent = !st.achInit;
    setState({ achSeen: seen, achInit: true });
    if (!silent) setQueue((q) => [...q, ...list.filter((a) => fresh.includes(a.id))]);
  }, [list]);
  useEffect(() => {
    if (!queue.length) return;
    const id = window.setTimeout(() => setQueue((q) => q.slice(1)), 5000);
    return () => clearTimeout(id);
  }, [queue]);
  const a = queue[0];
  if (!a) return null;
  return (
    <div className="ach-toast" role="status" data-testid="ach-toast">
      <span className="ach-mark">✓</span>
      <div>
        <b>{t('ach.new')}: {forHand(a.title[lang], weak)}</b>
        <div className="note">{forHand(a.desc[lang], weak)}</div>
      </div>
      <button type="button" className="btn sm" onClick={() => setQueue((q) => q.slice(1))} aria-label={t('ach.close')}>×</button>
    </div>
  );
}
