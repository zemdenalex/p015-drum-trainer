import { getState } from '../store/store';
import { exerciseStrokes } from '../lib/hands';
import { useState } from 'react';
import { EXERCISES } from '../data/exercises';
import type { Group } from '../data/types';
import { exText, groupLabel, useT } from '../i18n';
import { describeLoad } from '../lib/pattern';
import { useStore } from '../store/store';
import { Chips, Dots } from './bits';
import { ExerciseDetail } from './ExerciseDetail';
import { EtudePlayer } from './EtudePlayer';
import { ETUDES } from '../data/etudes';
import { forHand } from '../lib/hands';
import { handLetter } from './Strip';

const GROUPS: Group[] = ['relax', 'left', 'singles', 'doubles', 'paradiddles', 'rolls', 'flams', 'accents', 'groove', 'endurance'];

export function ExercisesScreen() {
  const { t, lang } = useT();
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [level, setLevel] = useState<number | 0>(0);
  const [tab, setTab] = useState<'ex' | 'etudes'>('ex');
  const [kind, setKind] = useState<'all' | 'pad' | 'kit'>('all');
  const [etudeId, setEtudeId] = useState<string | null>(null);
  const weak = useStore((s) => s.weakHand);
  const [open, setOpen] = useState<string | null>(null);
  const muted = useStore((s) => s.muted);
  const tempo = useStore((s) => s.tempo);
  const list = EXERCISES.filter((e) => (group === 'all' || e.group === group) && (!level || e.level === level));
  const levels = [1, 2, 3, 4, 5].filter((n) => list.some((e) => e.level === n));

  return (
    <div className="content-inner">
      <header>
        <h1>{t('ex.title')}</h1>
        <p className="lede">{t('ex.lede', { n: EXERCISES.length })}</p>
      </header>
      <Chips value={tab} onChange={setTab} label={t('ex.tabs')} cls="tab" options={[{ value: 'ex', label: t('ex.tabEx') }, { value: 'etudes', label: t('ex.tabEtudes', { n: ETUDES.length }) }]} />
      {tab === 'etudes' ? (
        etudeId ? (
          <EtudePlayer key={etudeId} etude={ETUDES.find((e) => e.id === etudeId)!} onClose={() => setEtudeId(null)} />
        ) : (
          <>
            <p className="note">{t('et.lede')}</p>
            <div className="row wrap" style={{ gap: 10 }}>
              <Chips value={kind} onChange={setKind} label={t('et.kinds')} options={[{ value: 'all', label: t('ex.all') }, { value: 'pad', label: t('et.pad') }, { value: 'kit', label: t('et.kit') }]} />
              <Chips value={level} onChange={setLevel} label={t('ex.levels')} options={[{ value: 0, label: t('ex.allLevels') }, ...[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))]} />
            </div>
            {[1, 2, 3, 4, 5].filter((n) => !level || n === level).map((n) => {
              const items = ETUDES.filter((e) => e.level === n && (kind === 'all' || e.kind === kind));
              if (!items.length) return null;
              return (
                <section key={n} className="stack">
                  <h2>{t('ex.levelName.' + n)}</h2>
                  <div className="grid2">
                    {items.map((e) => (
                      <button key={e.id} type="button" className="list-btn" onClick={() => setEtudeId(e.id)} data-testid={`et-${e.id}`}>
                        <div className="row between">
                          <b>{e.origin === 'original' ? forHand(e.title[lang], weak) : e.title[lang]}</b>
                          <span className="badge">{e.kind === 'kit' ? t('et.kit') : t('et.pad')}</span>
                        </div>
                        <span className="note">
                          {e.bars.length} {t('et.bars')} · {e.bpm.start}–{e.bpm.max} {t('metro.bpm')}
                          {e.kind === 'kit' ? ` · ${e.style}` : ''}
                          {e.origin === 'public-domain' ? ` · ${t('et.pdShort')}` : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </>
        )
      ) : (
      <>
      <Chips
        value={group}
        onChange={setGroup}
        label={t('ex.groups')}
        options={[{ value: 'all' as const, label: t('ex.all') }, ...GROUPS.map((g) => ({ value: g, label: groupLabel(g, lang) }))]}
      />
      <Chips
        value={level}
        onChange={setLevel}
        label={t('ex.levels')}
        options={[{ value: 0, label: t('ex.allLevels') }, ...[1, 2, 3, 4, 5].map((n) => ({ value: n, label: t('ex.levelName.' + n) }))]}
      />
      {list.length === 0 && <p className="note">{t('ex.none')}</p>}
      {levels.map((n) => (
      <section key={n} className="stack" aria-label={t('ex.levelName.' + n)}>
      <h2>{t('ex.levelName.' + n)} <span className="mute" style={{ fontWeight: 400, fontSize: 15 }}>· {t('ex.levelHint.' + n)}</span></h2>
      <div className="grid2">
        {list.filter((e) => e.level === n).map((e) => {
          const ld = describeLoad(exerciseStrokes(e, getState().weakHand));
          return (
            <button key={e.id} type="button" className="list-btn" onClick={() => setOpen(e.id)} style={muted.includes(e.id) ? { opacity: 0.55 } : undefined} data-testid={`ex-${e.id}`}>
              <div className="row between">
                <b>{exText(e, lang).title}</b>
                <span className="badge">{t('ex.level', { n: e.level })}</span>
              </div>
              <span className="note">{exText(e, lang).summary}</span>
              <div className="row between">
                <span className="glyph">
                  {ld.left + ld.both > 0 && <span className="L">{handLetter('L', lang)}</span>}
                  {ld.right + ld.both > 0 && <span className="R">{handLetter('R', lang)}</span>}
                </span>
                <span className="row" style={{ gap: 10 }}>
                  {tempo[e.id] && <span className="note tnum">{tempo[e.id]}</span>}
                  <Dots n={e.leftLoad} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
      </section>
      ))}
      </>
      )}
      {open && <ExerciseDetail exId={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
