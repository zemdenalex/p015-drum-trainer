import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DICT } from '../src/i18n/dict';
import { EXERCISES } from '../src/data/exercises';
import { EXERCISES_EN } from '../src/data/exercises.en';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) ? [p] : [];
  });
}

describe('i18n', () => {
  it('все статические ключи t(...) есть в словаре', () => {
    const missing: string[] = [];
    for (const f of walk('src/ui').concat(walk('src'))) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bt\(\s*'([a-zA-Z0-9_.]+)'\s*[,)]/g)) if (!DICT[m[1]]) missing.push(`${f}: ${m[1]}`);
    }
    expect([...new Set(missing)]).toEqual([]);
  });
  it('нет пустых переводов, плейсхолдеры совпадают', () => {
    for (const [k, [ru, en]] of Object.entries(DICT)) {
      expect(ru.trim(), k).not.toBe('');
      expect(en.trim(), k).not.toBe('');
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
      expect(ph(en), k).toBe(ph(ru));
    }
  });
  it('английские тексты упражнений полны', () => {
    for (const e of EXERCISES) {
      const en = EXERCISES_EN[e.id];
      expect(en, e.id).toBeTruthy();
      expect(en.cues.length, e.id).toBe(e.cues.length);
    }
  });
});
