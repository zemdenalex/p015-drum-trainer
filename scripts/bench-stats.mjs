import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { stripTypeScriptTypes } from 'node:module';
import { deepStrictEqual } from 'node:assert';

// node scripts/bench-stats.mjs <base-revision> (Node 22.13+)
const file = 'src/lib/stats.ts';
const today = '2026-03-15';
const compile = (source) => import('data:text/javascript,' + encodeURIComponent(stripTypeScriptTypes(source)));
const initial = await compile(execFileSync('git', ['show', (process.argv[2] ?? 'HEAD') + ':' + file], { encoding: 'utf8' }));
const current = await compile(readFileSync(file, 'utf8'));
const median = (times) => times.sort((a, b) => a - b)[Math.floor(times.length / 2)];

for (const count of [0, 28, 365, 3650, 10000]) {
  const sessions = Array.from({ length: count }, (_, i) => ({
    date: initial.addDays(today, -Math.floor((count - i - 1) / 2)),
    sec: 60 + (i * 43) % 1200, blocks: [],
  }));
  const cases = [initial, current].map(api => ({ api, times: [] }));
  const expected = initial.minutesByWeek(sessions, today, 8);
  for (let i = 0; i < 21; i++) {
    for (const test of i % 2 ? cases : [...cases].reverse()) {
      const t = performance.now();
      let result;
      for (let j = 0; j < 5; j++) result = test.api.minutesByWeek(sessions, today, 8);
      const elapsed = (performance.now() - t) / 5;
      deepStrictEqual(result, expected);
      if (i >= 6) test.times.push(elapsed);
    }
  }
  const [before, after] = cases.map(test => median(test.times));
  console.log({ count, beforeMs: +before.toFixed(4), afterMs: +after.toFixed(4), speedup: +(before / after).toFixed(2) });
}
