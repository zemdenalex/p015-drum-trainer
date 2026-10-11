import { describe, expect, it } from 'vitest';
import { ETUDES } from '../src/data/etudes';
import { EXERCISES } from '../src/data/exercises';
import { EXERCISES_EN } from '../src/data/exercises.en';
import { GLOSSARY } from '../src/data/glossary';
import { TECHNIQUE } from '../src/data/technique';
import { parsePattern } from '../src/lib/pattern';

// Content is data typed by hand; one wrong token breaks playback. These guard the data contract.
describe('content data', () => {
  it('every pad etude bar parses and fills the bar exactly', () => {
    for (const e of ETUDES) {
      if (e.kind !== 'pad') continue;
      for (const [i, bar] of e.bars.entries()) {
        expect(parsePattern(bar).length, `${e.id} bar ${i + 1}`).toBe(e.beatsPerBar * e.subdiv);
      }
    }
  });

  it('every kit voice line fills the bar with known step symbols', () => {
    for (const e of ETUDES) {
      if (e.kind !== 'kit') continue;
      for (const [i, bar] of e.bars.entries()) {
        for (const [voice, steps] of Object.entries(bar)) {
          expect(steps, `${e.id} bar ${i + 1} ${voice}`).toMatch(new RegExp(`^[xXog-]{${e.beatsPerBar * e.subdiv}}$`));
        }
      }
    }
  });

  it('ids are unique and public-domain items name their source', () => {
    const ids = [...ETUDES.map((e) => e.id), ...EXERCISES.map((e) => e.id)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of ETUDES) if (e.origin === 'public-domain') expect(e.kind === 'pad' && e.source).toBeTruthy();
  });

  it('every exercise has an English text with the same number of cues and a parseable pattern', () => {
    for (const e of EXERCISES) {
      const en = EXERCISES_EN[e.id];
      expect(en, e.id).toBeDefined();
      expect(en.cues.length, e.id).toBe(e.cues.length);
      expect(() => parsePattern(e.pattern), e.id).not.toThrow();
    }
  });

  it('reference content points at real exercises and valid stickings', () => {
    const ids = new Set(EXERCISES.map((e) => e.id));
    for (const t of TECHNIQUE) for (const id of t.relatedExercises) expect(ids.has(id), `${t.id} → ${id}`).toBe(true);
    for (const g of GLOSSARY) if (g.pattern) expect(() => parsePattern(g.pattern!), g.id).not.toThrow();
  });
});
