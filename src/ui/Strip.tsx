import type { Stroke } from '../lib/pattern';
import type { Lang } from '../store/store';

export function handLetter(h: 'R' | 'L' | 'B' | '-', lang: Lang): string {
  if (h === '-') return '·';
  if (lang === 'ru') return h === 'R' ? 'П' : h === 'L' ? 'Л' : 'Об';
  return h;
}

export function stripCols(slots: number): number {
  if (slots <= 8) return slots;
  for (const c of [8, 6, 5, 4]) if (slots % c === 0) return c;
  return 8;
}

/** Полоса с рисунком. `active` — индекс подсвеченной ячейки, -1 если нет. */
export function Strip({ strokes, active, lang, compact }: { strokes: Stroke[]; active: number; lang: Lang; compact?: boolean }) {
  const cols = stripCols(strokes.length);
  return (
    <div className="strip" style={{ ['--cells' as string]: cols, gap: compact ? 4 : 8 }} role="img" aria-label={strokes.map((s) => handLetter(s.hand, lang)).join(' ')}>
      {strokes.map((s, i) => (
        <div
          key={i}
          className={`cell h${s.hand === '-' ? 'x' : s.hand} ${s.hand === '-' ? 'rest' : ''} ${s.ghost ? 'ghost' : ''} ${i === active ? 'on' : ''}`}
          style={compact ? { height: 40, fontSize: 18 } : undefined}
        >
          {s.flam ? <small style={{ fontSize: '0.5em', marginRight: 2 }}>f</small> : null}
          {s.ghost ? `(${handLetter(s.hand, lang)})` : handLetter(s.hand, lang)}
          {s.accent ? <small style={{ fontSize: '0.6em' }}>&gt;</small> : null}
        </div>
      ))}
    </div>
  );
}
