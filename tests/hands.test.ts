import { describe, expect, it } from 'vitest';
import { forHand, patternFor, swapHandWords } from '../src/lib/hands';

describe('swapHandWords', () => {
  it.each([
    ['Свободный удар левой, четверти', 'Свободный удар правой, четверти'],
    ['Правая показывает, левая повторяет', 'Левая показывает, правая повторяет'],
    ['Сравни левую руку с правой', 'Сравни правую руку с левой'],
    ['слева и справа', 'справа и слева'],
    ['Играй правильно, это правило, без поправки', 'Играй правильно, это правило, без поправки'],
    ['Right shows, left copies', 'Left shows, right copies'],
    ['the LEFT hand', 'the RIGHT hand'],
    ['Three-two (RLL RRL)', 'Three-two (LRR LLR)'],
    ['flam: lR then rL, accent R>', 'flam: rL then lR, accent L>'],
    ['Rudiments are basic', 'Rudiments are basic'],
  ])('%s', (src, want) => {
    expect(swapHandWords(src)).toBe(want);
  });

  it('is its own inverse', () => {
    const s = 'Левая ведёт: RLL RRL, then the right hand answers слева';
    expect(swapHandWords(swapHandWords(s))).toBe(s);
  });

  it('leaves text untouched when the weaker hand is the left', () => {
    expect(forHand('левая рука', 'L')).toBe('левая рука');
  });
});

describe('patternFor', () => {
  it('mirrors strokes for a right-weak player and keeps accents, ghosts and flams', () => {
    const s = patternFor('R> l fL -', 'R');
    expect(s.map((x) => x.hand)).toEqual(['L', 'R', 'R', '-']);
    expect(s.map((x) => [x.accent, x.ghost, x.flam])).toEqual([[true, false, false], [false, true, false], [false, false, true], [false, false, false]]);
    expect(patternFor('R L', 'L').map((x) => x.hand)).toEqual(['R', 'L']);
  });
});
