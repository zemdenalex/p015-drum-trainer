// The weaker hand. All exercise data is written with L = the weaker hand and R = the
// stronger one (planner budgets, leftLoad, lead 'L', analysis "left" all mean "weaker").
// When the player's weaker hand is the right one, patterns and texts are mirrored only
// at the edges: what is shown and what is played. Planner and analysis stay untouched.
import { parsePattern, swapHands, type Stroke } from './pattern';

export type WeakHand = 'L' | 'R';

// Adjective endings after лев-/прав-. Requiring one keeps «правильно», «правило», «поправка» intact.
const RU_ADJ = /^(ая|ой|ую|ое|ые|ых|ым|ыми|ом|ый|ого|ому|ее|ей|ша|ши|шу|шой)$/;
const RU_ADV: Record<string, string> = { слева: 'справа', справа: 'слева', налево: 'направо', направо: 'налево', влево: 'вправо', вправо: 'влево' };

function swapRuWord(w: string): string {
  const lower = w.toLowerCase();
  const cap = w[0] !== lower[0];
  const fix = (s: string) => (cap ? s[0].toUpperCase() + s.slice(1) : s);
  if (RU_ADV[lower]) return fix(RU_ADV[lower]);
  if (lower.startsWith('лев') && RU_ADJ.test(lower.slice(3))) return fix('прав' + lower.slice(3));
  if (lower.startsWith('прав') && RU_ADJ.test(lower.slice(4))) return fix('лев' + lower.slice(4));
  return w;
}

const EN_MAP: Record<string, string> = { left: 'right', right: 'left', Left: 'Right', Right: 'Left', LEFT: 'RIGHT', RIGHT: 'LEFT' };

/** Mirror hand words and sticking letters in a user-facing text. */
export function swapHandWords(s: string): string {
  return s.replace(/[A-Za-zА-Яа-яЁё]+(?:>)?/g, (w) => {
    if (/[А-Яа-яЁё]/.test(w)) return swapRuWord(w);
    if (EN_MAP[w]) return EN_MAP[w];
    // sticking tokens: RLRL, RRLL, R>, lR, fR. Only all-hand-letter tokens with an uppercase R/L.
    if (/^f?[RLrl]+>?$/.test(w) && /[RL]/.test(w)) return w.replace(/[RLrl]/g, (c) => ({ R: 'L', L: 'R', r: 'l', l: 'r' })[c] as string);
    return w;
  });
}

/** Text as the player should read it. */
export function forHand(s: string, weak: WeakHand): string {
  return weak === 'R' ? swapHandWords(s) : s;
}

/** Strokes as the player should play them. */
export function physicalStrokes(strokes: Stroke[], weak: WeakHand): Stroke[] {
  return weak === 'R' ? swapHands(strokes) : strokes;
}

export function patternFor(pattern: string, weak: WeakHand): Stroke[] {
  return physicalStrokes(parsePattern(pattern), weak);
}

/** Strokes of an exercise as played: traditional-grip work is about the physical left hand and stays as written. */
export function exerciseStrokes(ex: { pattern: string; tradOnly?: boolean }, weak: WeakHand): Stroke[] {
  return ex.tradOnly ? parsePattern(ex.pattern) : patternFor(ex.pattern, weak);
}
