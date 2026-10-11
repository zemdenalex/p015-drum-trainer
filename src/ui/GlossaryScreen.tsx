import { useMemo, useState } from 'react';
import { GLOSSARY } from '../data/glossary';
import type { GlossaryEntry } from '../data/content-types';
import { useT } from '../i18n';
import { parsePattern } from '../lib/pattern';
import { Chips } from './bits';
import { Pic } from './Pic';
import { Strip } from './Strip';

type Cat = GlossaryEntry['category'] | 'all';
const CATS: Cat[] = ['all', 'kit', 'stick', 'stroke', 'rudiment', 'technique', 'rhythm', 'notation'];

/** Drum terms with pictures and stickings. Stickings are shown as written (reference), not mirrored. */
export function GlossaryScreen() {
  const { t, lang } = useT();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Cat>('all');
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return GLOSSARY.filter((g) => cat === 'all' || g.category === cat)
      .filter((g) => !needle || [g.term.ru, g.term.en, ...(g.aka ?? []), g.definition[lang]].some((s) => s.toLowerCase().includes(needle)))
      .sort((a, b) => a.term[lang].localeCompare(b.term[lang], lang));
  }, [q, cat, lang]);

  return (
    <div className="content-inner">
      <header>
        <h1>{t('nav.glossary')}</h1>
        <p className="lede">{t('gl.lede')}</p>
      </header>
      <section className="card">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('gl.search')} aria-label={t('gl.search')} data-testid="gl-search" />
        <Chips value={cat} onChange={setCat} options={CATS.map((c) => ({ value: c, label: t('gl.cat.' + c) }))} label={t('gl.cats')} />
      </section>
      {list.length === 0 && <p className="note">{t('gl.none')}</p>}
      <div className="gloss">
        {list.map((g) => (
          <article key={g.id} className="card gl-entry" data-testid={`gl-${g.id}`}>
            {g.picture && <Pic pic={g.picture} lang={lang} className="pic sm" />}
            <h3>{g.term[lang]}</h3>
            <p className="mute" style={{ margin: 0, fontSize: 14 }}>
              {t('gl.cat.' + g.category)}
              {lang === 'ru' ? ` · ${g.term.en}` : ''}
              {g.aka?.length ? ` · ${g.aka.join(', ')}` : ''}
            </p>
            <p>{g.definition[lang]}</p>
            {g.pattern && <Strip strokes={parsePattern(g.pattern)} active={-1} lang={lang} compact />}
          </article>
        ))}
      </div>
    </div>
  );
}
