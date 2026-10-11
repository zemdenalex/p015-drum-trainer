// Visual smoke run: drives the web build in headless Edge and saves screenshots.
// Usage: node tools/shots.mjs <baseUrl> <outDir> [lang=en|ru]
// Prints console errors and page errors; exit code 1 if any appeared.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [base = 'http://127.0.0.1:5173/', out = 'shots', lang = 'en', weak = 'L'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge' });
let errors = 0;

async function page(width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, locale: lang === 'ru' ? 'ru-RU' : 'en-US' });
  const p = await ctx.newPage();
  p.on('console', (m) => { if (m.type() === 'error') { errors++; console.log('CONSOLE', m.text()); } });
  p.on('pageerror', (e) => { errors++; console.log('PAGEERROR', e.message); });
  await p.addInitScript(([l, w]) => {
    if (!localStorage.getItem('drumtrainer.v1')) localStorage.setItem('drumtrainer.v1', JSON.stringify({ lang: l, weakHand: w }));
  }, [lang, weak]);
  await p.goto(base);
  await p.waitForTimeout(600);
  return p;
}

const nav = (p, name) => p.locator('nav.rail button', { hasText: name }).first().click();
function check(ok, what) {
  if (!ok) { errors++; console.log('CHECK FAILED', what); } else console.log('ok', what);
}
const shot = (p, name) => p.screenshot({ path: join(out, name + '.png'), fullPage: false });

const L = lang === 'ru'
  ? { metro: 'Метроном', today: 'Сегодня', ex: 'Упражнения', start: 'Начать', hands: 'Разница рук', gl: 'Словарь' }
  : { metro: 'Metronome', today: 'Today', ex: 'Exercises', start: 'Start', hands: 'Hand difference', gl: 'Glossary' };

{
  const p = await page(1440, 900);
  await shot(p, 'd-today');
  await p.getByTestId('fab').click();
  await shot(p, 'd-fab-panel');
  await nav(p, L.metro);
  await p.locator('details summary').first().click();
  await p.waitForTimeout(200);
  await shot(p, 'd-metro');
  await p.locator('main').evaluate((m) => m.scrollTo(0, m.scrollHeight));
  await shot(p, 'd-metro-bottom');
  await nav(p, L.ex);
  await shot(p, 'd-exercises');
  await p.locator('button.chip', { hasText: lang === 'ru' ? 'Этюды' : 'Etudes' }).click();
  await shot(p, 'd-etudes');
  await p.locator('[data-testid^="et-pad-"]').first().click();
  await p.getByTestId('etude-play').click();
  await p.waitForTimeout(5200);
  await shot(p, 'd-etude-pad-playing');
  await p.getByTestId('etude-play').click();
  await p.locator('button', { hasText: lang === 'ru' ? 'Все этюды' : 'All etudes' }).click();
  await p.locator('[data-testid^="et-kit-"]').nth(3).click();
  await p.getByTestId('etude-play').click();
  await p.waitForTimeout(3500);
  await shot(p, 'd-etude-kit-playing');
  // stopping from the floating panel must stop the etude too (one shared metronome)
  await p.getByTestId('fab').click();
  await p.getByTestId('fab-startstop').click();
  await p.waitForTimeout(300);
  check((await p.getByTestId('etude-play').innerText()).trim() === (lang === 'ru' ? 'Играть' : 'Play'), 'floating stop also stops the etude');
  await p.locator('button[title]', { hasText: '—' }).click();
  await nav(p, L.hands);
  await p.getByTestId('tech-finger-lift').click();
  await shot(p, 'd-tech-topic');
  await nav(p, L.gl);
  await shot(p, 'd-glossary');
  await nav(p, L.today);
  await p.locator('button', { hasText: new RegExp(`^${L.start}$`) }).first().click();
  await p.waitForTimeout(400);
  await shot(p, 'd-lesson');
  // the first block is a free warm-up without a pause button: skip to the first metronome block
  for (let i = 0; i < 4 && !(await p.getByTestId('pause').count()); i++) { await p.getByTestId('skip').click(); await p.waitForTimeout(300); }
  const pauseTxt = (await p.getByTestId('pause').innerText()).trim();
  check(pauseTxt !== (lang === 'ru' ? 'Продолжить' : 'Resume'), `lesson started after navigation is not paused (button: ${pauseTxt})`);
  await nav(p, L.metro);
  await shot(p, 'd-lesson-banner');
  await p.context().close();
}
async function seeded(init) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { errors++; console.log('PAGEERROR', e.message); });
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  const sessions = [2, 1, 0].map((n) => ({ id: 's' + n, date: day(n), startedAt: 0, planMin: 15, sec: 900, handState: 'fresh', pain: false, blocks: [] }));
  await p.addInitScript(([st]) => localStorage.setItem('drumtrainer.v1', JSON.stringify(st)), [{ lang, sessions, achInit: init, achSeen: {} }]);
  await p.goto(base);
  await p.waitForTimeout(800);
  return p;
}
{
  const p = await seeded(true);
  check(await p.getByTestId('ach-toast').count() === 1, 'toast appears for a newly earned achievement');
  await shot(p, 'd-ach-toast');
  await nav(p, lang === 'ru' ? 'Прогресс' : 'Progress');
  check(await p.locator('[data-testid="ach-streak-3"].earned').count() === 1, 'streak-3 shown as earned on Progress');
  await shot(p, 'd-progress');
  await p.context().close();
  const q = await seeded(false);
  check(await q.getByTestId('ach-toast').count() === 0, 'first run records existing achievements silently');
  await q.context().close();
}
{
  // rehearsal map: status chip, section loop records the best speed
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { errors++; console.log('PAGEERROR', e.message); });
  const song = { id: 'm1', title: 'Метель', hasAudio: false, bpm: 240, beatsPerBar: 4, sections: [{ name: 'Intro', bars: 4 }, { name: 'B', bars: 1 }], marks: [], targetSpeed: 100, lastSpeed: 100 };
  await p.addInitScript(([st]) => localStorage.setItem('drumtrainer.v1', JSON.stringify(st)), [{ lang, songs: [song], achInit: true }]);
  await p.goto(base);
  await p.waitForTimeout(600);
  await nav(p, lang === 'ru' ? 'Песни' : 'Songs');
  await p.getByTestId('song-Метель').click();
  await p.getByTestId('map-status-0').click();
  await p.getByTestId('map-status-0').click();
  check((await p.getByTestId('map-status-0').innerText()).trim() === (lang === 'ru' ? 'Получается' : 'Getting there'), 'section status cycles');
  await p.getByTestId('map-1').locator('.list-btn').click();
  await p.getByTestId('song-play').click();
  await p.waitForTimeout(4500);
  await p.getByTestId('song-play').click();
  check(/(лучшее|best) [0-9]+%/.test(await p.getByTestId('map-1').innerText()), 'a full looped pass records the section best');
  await shot(p, 'd-song-map');
  await ctx.close();
}
{
  const p = await page(375, 812);
  await shot(p, 'm-today');
  await p.getByTestId('fab').click();
  await shot(p, 'm-fab-panel');
  await p.context().close();
}

await browser.close();
console.log(errors ? `ERRORS: ${errors}` : 'no console errors');
process.exit(errors ? 1 : 0);
