// Запись рисунка: токены через пробел.
//   R / L — удар правой / левой, B — обеими руками сразу, - — пауза
//   r / l — тихая («призрачная») нота
//   R> — акцент, fR — флэм (тихая грейс-нота перед основной)
export type Hand = 'R' | 'L' | 'B' | '-';

export interface Stroke {
  hand: Hand;
  accent: boolean;
  ghost: boolean;
  flam: boolean;
}

export type Subdiv = 1 | 2 | 3 | 4;

const TOKEN = /^(f?)([RLBrl-])(>?)$/;

export function parsePattern(src: string): Stroke[] {
  return src
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const m = TOKEN.exec(tok);
      if (!m) throw new Error(`Неверный токен рисунка: «${tok}» в «${src}»`);
      const [, f, letter, acc] = m;
      const ghost = letter === 'r' || letter === 'l';
      const hand = letter.toUpperCase() as Hand;
      return { hand, accent: acc === '>', ghost, flam: f === 'f' };
    });
}

export function swapHands(strokes: Stroke[]): Stroke[] {
  return strokes.map((s) => ({
    ...s,
    hand: s.hand === 'R' ? 'L' : s.hand === 'L' ? 'R' : s.hand,
  }));
}

/** Сколько долей занимает рисунок. */
export function patternBeats(slots: number, subdiv: Subdiv): number {
  return slots / subdiv;
}

/**
 * Размер такта для метронома: короткие рисунки повторяются внутри такта на 4 доли,
 * чтобы акцент клика не ставился на каждую долю.
 */
export function barBeatsFor(slots: number, subdiv: Subdiv): number {
  const pb = Math.max(1, Math.round(slots / subdiv));
  if (pb >= 4) return pb;
  if (4 % pb === 0) return 4;
  return pb;
}

export function describeLoad(strokes: Stroke[]): { left: number; right: number; both: number } {
  let left = 0;
  let right = 0;
  let both = 0;
  for (const s of strokes) {
    if (s.hand === 'L') left++;
    else if (s.hand === 'R') right++;
    else if (s.hand === 'B') both++;
  }
  return { left, right, both };
}

export function hasBothHands(strokes: Stroke[]): boolean {
  const l = strokes.some((s) => s.hand === 'L' || s.hand === 'B');
  const r = strokes.some((s) => s.hand === 'R' || s.hand === 'B');
  return l && r;
}
