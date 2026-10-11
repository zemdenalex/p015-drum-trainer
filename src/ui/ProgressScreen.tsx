import { AchievementsSection } from './Achievements';
import { EXERCISE_BY_ID } from '../data/exercises';
import { exText, plural, skillLabel, useT } from '../i18n';
import { bestTempos, gripCompare, minutesByWeek, streak, tensionTrend } from '../lib/stats';
import { SKILLS, todayStr, useStore } from '../store/store';
import { Bar, fmtDate } from './bits';

export function ProgressScreen() {
  const { t, lang } = useT();
  const sessions = useStore((s) => s.sessions);
  const skill = useStore((s) => s.skill);
  const budget = useStore((s) => s.leftBudgetMin);
  const today = todayStr();

  const totalSec = sessions.reduce((a, s) => a + s.sec, 0);
  const hours = Math.round((totalSec / 3600) * 10) / 10;
  const weeks = minutesByWeek(sessions, today, 8);
  const maxW = Math.max(30, ...weeks);
  const trend = tensionTrend(sessions);
  const grip = gripCompare(sessions);
  const best = Object.entries(bestTempos(sessions)).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const hasBothGrips = grip.matched.blocks >= 5 && grip.traditional.blocks >= 5;

  const W = 560, H = 140, PAD = 18;
  const pts = trend.map((p, i) => {
    const x = trend.length > 1 ? PAD + (i / (trend.length - 1)) * (W - 2 * PAD) : W / 2;
    const y = H - PAD - (p.avg / 3) * (H - 2 * PAD);
    return { x, y, ...p };
  });

  return (
    <div className="content-inner">
      <header>
        <h1>{t('prog.title')}</h1>
        <p className="lede">{t('prog.lede')}</p>
      </header>

      <AchievementsSection />

      <section className="grid3">
        <Stat label={t('prog.streak')} value={`${streak(sessions, today)}`} unit={plural(lang, streak(sessions, today), [t('u.day1'), t('u.day2'), t('u.day5')])} />
        <Stat label={t('prog.total')} value={`${hours}`} unit={t('prog.hours')} />
        <Stat label={t('prog.budget')} value={`${budget}`} unit={t('common.min')} />
      </section>

      <section className="card">
        <h2>{t('prog.weeks')}</h2>
        <div className="row" style={{ alignItems: 'flex-end', gap: 8, height: 110 }} role="img" aria-label={t('prog.weeks')}>
          {weeks.map((m, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
              <span className="note tnum">{m || ''}</span>
              <div style={{ width: '100%', height: `${(m / maxW) * 80}%`, minHeight: m ? 3 : 0, background: 'var(--R)', borderRadius: 4 }} />
            </div>
          ))}
        </div>
        <p className="note">{t('prog.weeksNote')}</p>
      </section>

      <section className="card">
        <h2>{t('prog.tension')}</h2>
        {trend.length < 2 ? (
          <p className="note">{t('prog.needMore')}</p>
        ) : (
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }} role="img" aria-label={t('prog.tension')}>
            {[0, 1, 2, 3].map((v) => {
              const y = H - PAD - (v / 3) * (H - 2 * PAD);
              return <line key={v} x1={PAD} x2={W - PAD} y1={y} y2={y} stroke="var(--rule)" strokeWidth="1" />;
            })}
            <text x="2" y={H - PAD + 4} fontSize="11" fill="var(--mute)">0</text>
            <text x="2" y={PAD + 4} fontSize="11" fill="var(--mute)">3</text>
            <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="var(--L)" strokeWidth="3" strokeLinejoin="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--L)" />
            ))}
          </svg>
        )}
        <p className="note">{t('prog.tensionNote')}</p>
      </section>

      <section className="card">
        <h2>{t('prog.skills')}</h2>
        <div className="stack">
          {SKILLS.map((s) => (
            <div key={s} className="stack" style={{ gap: 4 }}>
              <div className="row between"><span>{skillLabel(s, lang)}</span><b className="tnum">{skill[s].toFixed(1)}</b></div>
              <Bar pct={(skill[s] / 5) * 100} color={['relax', 'leftSolo', 'doubles', 'endurance'].includes(s) ? 'var(--L)' : 'var(--R)'} />
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>{t('prog.grip')}</h2>
        <div className="grid2 keep">
          {(['matched', 'traditional'] as const).map((g) => (
            <div key={g} className="stack" style={{ gap: 4 }}>
              <h3>{t('grip.' + g)}</h3>
              <span className="note tnum">{t('prog.gripBlocks', { n: grip[g].blocks, min: grip[g].minutes })}</span>
              <span className="tnum">{t('prog.gripTension', { v: grip[g].avgTension.toFixed(1) })}</span>
              <span className="tnum">{t('prog.gripEasy', { pct: Math.round(grip[g].easyShare * 100) })}</span>
            </div>
          ))}
        </div>
        <p className="note">{hasBothGrips ? t('prog.gripNote') : t('prog.gripWait')}</p>
      </section>

      {best.length > 0 && (
        <section className="card">
          <h2>{t('prog.best')}</h2>
          {best.map(([id, bpm]) => (
            <div key={id} className="row between">
              <span>{exText(EXERCISE_BY_ID[id], lang).title}</span>
              <b className="tnum">{bpm}</b>
            </div>
          ))}
        </section>
      )}

      <section className="card">
        <h2>{t('prog.log')}</h2>
        {sessions.length === 0 && <p className="note">{t('prog.logEmpty')}</p>}
        {[...sessions].reverse().slice(0, 20).map((s) => {
          const avg = s.blocks.length ? s.blocks.reduce((a, b) => a + b.tension, 0) / s.blocks.length : 0;
          return (
            <div key={s.id} className="row between wrap">
              <span>{fmtDate(s.date, lang)} · {Math.round(s.sec / 60)} {t('common.min')}</span>
              <span className="note">
                {t('prog.logTension', { v: avg.toFixed(1) })}
                {s.pain ? ` · ${t('prog.logPain')}` : ''}
              </span>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="card">
      <span className="note">{label}</span>
      <div className="row" style={{ alignItems: 'baseline', gap: 8 }}>
        <b className="tnum" style={{ fontSize: 40, lineHeight: 1 }}>{value}</b>
        <span className="mute">{unit}</span>
      </div>
    </div>
  );
}
