import { useState } from 'react';
import { TECHNIQUE } from '../data/technique';
import { EXERCISE_BY_ID } from '../data/exercises';
import { exText, useT } from '../i18n';
import { forHand } from '../lib/hands';
import { startSingle } from '../runtime';
import { useStore } from '../store/store';
import type { L10n, TechniqueTopic } from '../data/content-types';
import { Pic } from './Pic';

/** Grip and posture guide: what training alone does not fix. */
export function TechniqueGuide() {
  const { t, lang } = useT();
  const weak = useStore((s) => s.weakHand);
  const [open, setOpen] = useState<string | null>(null);
  // the traditional-grip topic is about the physical left hand and is never mirrored
  const tx = (topic: TechniqueTopic, s: L10n) => (topic.id === 'traditional-grip' ? s[lang] : forHand(s[lang], weak));
  const topic = TECHNIQUE.find((x) => x.id === open);

  if (topic) {
    return (
      <section className="card" data-testid="tech-topic">
        <div className="row between wrap">
          <h2>{tx(topic, topic.title)}</h2>
          <button type="button" className="btn sm" onClick={() => setOpen(null)}>{t('tech.back')}</button>
        </div>
        <p>{tx(topic, topic.intro)}</p>
        {topic.pictures.length > 0 && (
          <div className="pics">
            {topic.pictures.map((p) => <Pic key={p.id} pic={p} lang={lang} />)}
          </div>
        )}
        <h3>{t('tech.steps')}</h3>
        <ol className="stack" style={{ paddingLeft: 22 }}>
          {topic.steps.map((s, i) => <li key={i}>{tx(topic, s)}</li>)}
        </ol>
        <h3>{t('tech.selfCheck')}</h3>
        <ul className="checks">
          {topic.selfCheck.map((s, i) => <li key={i}>{tx(topic, s)}</li>)}
        </ul>
        <h3>{t('tech.mistakes')}</h3>
        <div className="stack">
          {topic.mistakes.map((m, i) => (
            <div key={i} className="mistake">
              <b>{tx(topic, m.mistake)}</b>
              <span>{tx(topic, m.fix)}</span>
            </div>
          ))}
        </div>
        {topic.relatedExercises.length > 0 && (
          <>
            <h3>{t('tech.practise')}</h3>
            <div className="row wrap">
              {topic.relatedExercises.filter((id) => EXERCISE_BY_ID[id]).map((id) => (
                <button key={id} type="button" className="btn sm" onClick={() => startSingle(id, EXERCISE_BY_ID[id].defaultMinutes)}>
                  ▶ {exText(EXERCISE_BY_ID[id], lang).title}
                </button>
              ))}
            </div>
          </>
        )}
        {topic.videos.length > 0 && (
          <>
            <h3>{t('tech.videos')}</h3>
            <ul className="stack" style={{ paddingLeft: 20 }}>
              {topic.videos.map((v) => (
                <li key={v.url}>
                  <a href={v.url} target="_blank" rel="noreferrer">{v.title}</a>{' '}
                  <span className="mute">· {v.author} · {v.lang.toUpperCase()}</span>
                  <div className="note">{v.note[lang]}</div>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="note">{t('tech.noDiagnosis')}</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>{t('tech.title')}</h2>
      <p className="note">{t('tech.lede')}</p>
      <div className="topics">
        {TECHNIQUE.map((x) => (
          <button key={x.id} type="button" className="list-btn" onClick={() => setOpen(x.id)} data-testid={`tech-${x.id}`}>
            <b>{tx(x, x.title)}</b>
            <span className="mute">{tx(x, x.intro).split(/(?<=[.!?])\s/)[0]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
