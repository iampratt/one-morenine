// Uses the built site in Chromium, or in the browser that BROWSER names (firefox, webkit). It starts its own server, or uses the address in the first argument.
import { spawn } from 'node:child_process';
import assert from 'node:assert';
import * as playwright from 'playwright';

const port = 4950, own = !process.argv[2], base = process.argv[2] || `http://localhost:${port}`;
const server = own && spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], { stdio: 'ignore' });
for (let i = 0; i < 100; i++) { if (await fetch(base).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 100)); }
const browser = await playwright[process.env.BROWSER || 'chromium'].launch();
const ready = (page) => page.waitForSelector('html:not(.is-starting) .ent[tabindex]');
const heading = (page) => page.locator('#guide .guide__content:not(.guide__ghost) h2').innerText();
const saved = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`sdt:${k}`)), key);

const tests = {
  async 'status codes'() {
    const want = { '/caching/3': 200, '/caching': 308, '/caching/99': 404, '/nope/1': 404, '/practice/nope': 404, '/blueprints/saas/99': 404, '/data/caching/1': 200, '/data/nope/1': 404, '/storage-engines/2': 308, '/sitemap.xml': 200, '/preview.jpg': 200, '/preview/caching': 200, '/preview/nope': 404, '/manifest.webmanifest': 200, '/sw.js': 200 };
    await Promise.all(Object.entries(want).map(async ([path, code]) => assert.equal((await fetch(base + path, { redirect: 'manual' })).status, code, path)));
  },
  async 'error reports'(page) {
    const send = (body) => fetch(`${base}/api/error`, { method: 'POST', body }).then((r) => r.status);
    assert.deepEqual(await Promise.all([send('{"message":"test report"}'), send('no json'), send(`{"message":"${'x'.repeat(5000)}"}`)]), [204, 400, 413]);
    await page.goto(`${base}/caching/1`); await ready(page);
    const many = await Promise.all(Array.from({ length: 12 }, () => fetch(`${base}/api/error`, { method: 'POST', body: '{"message":"test report"}', headers: { 'x-forwarded-for': '192.0.2.7' } }).then((r) => r.status)));
    assert.equal(many.filter((code) => code === 429).length, 2, 'too many reports from one address stop');
    const sent = page.waitForRequest('**/api/error');
    await page.evaluate(() => { Promise.reject(new Error('test report')); });
    assert.equal((await sent).postDataJSON().path, '/caching/1');
  },
  async 'pages work without JavaScript'(page) {
    for (const path of ['/', '/caching/3', '/practice/db-melting', '/blueprints/saas/2', '/cheatsheets/foundations', '/interview/mocks']) {
      await page.goto(base + path);
      assert((await page.locator('main:not([hidden])').innerText()).length > 300, path);
    }
    await page.goto(`${base}/caching/3`);
    await page.goto(`${base}/lld-parking-lot/4`);
    assert(await page.locator('.guide__card svg').isVisible(), 'the info card is visible');
    await page.goto(`${base}/caching/3`);
    await page.click('#next');
    assert.equal(new URL(page.url()).pathname, '/caching/4');
    assert.equal(await page.locator('.stage .ent').count(), 4);
  },
  async 'interview coach tab'(page) {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto(`${base}/net-http-evolution/1`); await ready(page);
    const bars = () => page.evaluate(() => [document.querySelector('.rail'), ...document.querySelectorAll('.rail *')].filter((el) => el.getClientRects().length && /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1).length);
    const shown = async () => [await page.locator('#guide .guide__content:not(.guide__ghost)').isVisible(), await page.locator('#lens').isVisible()];
    assert.deepEqual(await shown(), [true, false]); assert(await bars() <= 1, 'lesson: one scroll bar');
    await page.click('[data-rail=coach]');
    assert.deepEqual(await shown(), [false, true]); assert(await bars() <= 1, 'coach: one scroll bar');
    await page.click('[data-rail=goals]'); assert(await page.locator('#goals').isVisible()); assert.deepEqual(await shown(), [false, false]); assert(await bars() <= 1, 'goals: one scroll bar');
    await page.keyboard.press('i'); assert.deepEqual(await shown(), [false, true]);
    await page.keyboard.press('i'); assert.deepEqual(await shown(), [true, false]);
    await page.keyboard.press('i'); await page.keyboard.press('ArrowRight'); await page.waitForURL('**/net-http-evolution/2');
    assert.deepEqual(await shown(), [true, false], 'a new step starts with the lesson text');
  },
  async 'number boxes keep their height when the values change'(page) {
    await page.goto(`${base}/deep-modules/1`); await ready(page);
    const height = () => page.evaluate(() => Math.round(document.querySelector('#hud .chip').getBoundingClientRect().height));
    const before = await height();
    await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => document.querySelector('#hud .chip.is-changed')?.style.width);
    assert.equal(await height(), before);
  },
  async 'steps, back button and keyboard'(page) {
    await page.goto(`${base}/caching/3`); await ready(page);
    const before = await heading(page);
    await page.keyboard.press('ArrowRight'); await page.waitForURL('**/caching/4');
    assert.notEqual(await heading(page), before);
    await page.goBack(); await page.waitForFunction((t) => document.querySelector('#guide .guide__content:not(.guide__ghost) h2').innerText === t, before);
    for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(1600);
    assert.equal(new URL(page.url()).pathname, '/caching/8');
    const same = await page.evaluate(() => document.querySelectorAll('.stage .ent').length);
    await page.reload(); await ready(page);
    assert.equal(await page.locator('.stage .ent').count(), same, 'fast steps leave the same parts as a new load');
    await page.locator('.ent[tabindex]').first().focus(); await page.keyboard.press('Enter');
    const card = await page.locator('.node-tip').innerText();
    assert.match(card, /Gets from:|Sends to:/); assert(card.includes(await page.evaluate(() => { const { steps } = JSON.parse(document.querySelector('#page-data').textContent).lesson; return steps[7].scene.entities[document.querySelector('.ent[tabindex]').dataset.id].inspect; })), 'the card tells what the part is');
  },
  async 'a page loads before the click'(page) {
    const asked = [];
    page.on('request', (r) => { const { pathname } = new URL(r.url()); if (pathname.startsWith('/data/')) asked.push(pathname); });
    await page.goto(`${base}/caching/3`); await ready(page);
    for (let i = 0; i < 60 && !asked.includes('/data/practice'); i++) await page.waitForTimeout(100); // The menu loads by itself when the browser is idle.
    await page.waitForTimeout(300);
    assert.equal(new URL(page.url()).pathname, '/caching/3', 'the page stays');
    await page.click('.nav [data-nav=practice]'); await page.waitForSelector('[data-ex]');
    assert.equal(asked.filter((path) => path === '/data/practice').length, 1, 'the click uses the data that is there');
  },
  async 'views and search'(page) {
    assert.equal((await fetch(`${base}/api/search?q=constructor`)).status, 200, 'a word that is also a name in JavaScript');
    await page.goto(`${base}/caching/3`); await ready(page);
    await page.mouse.move(900, 600); await page.waitForFunction(() => document.querySelector('.logo').style.getPropertyValue('--look-y')); // The eye in the logo follows the pointer.
    await page.click('.nav [data-nav=practice]'); await page.click('[data-ex=s-caching]'); await page.waitForSelector('[data-opt]');
    assert.equal(await page.locator('[data-opt]').count(), 3);
    for (const o of await page.locator('[data-opt]').all()) { await o.click(); await page.waitForTimeout(150); }
    assert.equal((await saved(page, 'practice'))['s-caching'].done, true);
    await page.click('.nav [data-nav=blueprints]'); await page.click('.bp-tile >> nth=0'); await page.click('#bp-next');
    await page.click('.nav [data-nav=cheatsheets]'); await page.waitForSelector('.window[data-section=cheatsheets]');
    await page.click('.nav [data-nav=interview]'); await page.waitForSelector('.window[data-section=interview]');
    await page.click('.nav [data-nav=learn]'); await page.waitForURL('**/caching/3'); await ready(page);
    await page.keyboard.press('Control+k'); await page.waitForSelector('.sx__item'); assert.equal(await page.locator('.sx__item').count() >= 129, true, 'the lesson list shows before the first letter');
    await page.fill('.sx__input', 'zzzzqq'); await page.waitForSelector('.sx__empty-title');
    await page.click('.sx__chips button'); await page.waitForSelector('.sx__item mark');
    for (const path of ['/data/search', '/data/search-rest']) assert.equal((await page.request.get(base + path)).status(), 404, `${path} does not give the full course`);
    await page.fill('.sx__input', 'raft'); await page.keyboard.press('Enter'); // Enter before the answer waits for the answer.
    await page.waitForFunction(() => !location.pathname.startsWith('/caching')); await ready(page);
  },
  async 'a lesson is complete only after all steps and the right answer'(page) {
    await page.goto(`${base}/cap/11`); await ready(page);
    const answer = page.locator('[data-check]');
    const right = JSON.parse(await page.locator('#page-data').textContent()).lesson.check.answer;
    await page.click(`[data-check="${right}"]`);
    assert.deepEqual(await saved(page, 'done') || [], []);
    for (let i = 1; i < 11; i++) await page.keyboard.press('ArrowLeft');
    for (let i = 1; i < 11; i++) await page.keyboard.press('ArrowRight');
    await page.waitForURL('**/cap/11'); await answer.first().waitFor(); await page.click(`[data-check="${right}"]`);
    assert.deepEqual(await saved(page, 'done'), ['cap']);
    const file = page.waitForEvent('download');
    await page.click('#menu-btn'); await page.click('.progress__head'); await page.click('#save-progress');
    assert.equal((await file).suggestedFilename(), 'one-more-nine-progress.json');
  },
  async 'hard words show their meaning'(page) {
    await page.goto(`${base}/latency-throughput/1`); await ready(page);
    let word = page.locator('#guide .word').first();
    for (let i = 0; i < 8 && !(await word.count()); i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400); }
    const meaning = await word.getAttribute('title');
    await word.click();
    assert((await page.locator('.word-tip').innerText()).includes(meaning));
    await page.keyboard.press('Escape');
    assert(!(await page.locator('.word-tip').isVisible()));
  },
  async 'break it: guess, see it spread, add a copy'(page) {
    await page.goto(`${base}/caching/4`); await ready(page);
    const parts = await page.locator('.stage .ent').count(), share = page.locator('.break-tip__share'), hit = async (id) => { await page.locator(`.ent[data-id="${id}"]`).focus(); await page.keyboard.press('Enter'); };
    await page.click('#break'); await page.waitForSelector('.break-tip');
    assert.match(await share.innerText(), /^100%/); assert(await page.locator('.ent.is-target').count() >= 3, 'the parts with traffic glow');
    await hit('cache');
    assert.equal(await page.locator('.break-tip__guess').count(), 3);
    await page.click('.break-tip__guess:has-text("Another part")');
    await page.waitForFunction(() => /Correct! 1 of 1.*21 times/s.test(document.querySelector('.break-tip__say').innerText));
    assert.match(await share.innerText(), /^50%|^[0-4]?\d%/);
    assert.equal(await page.locator('.stage .ent').count(), parts);
    await page.click('.break-tip__end.is-main'); await page.waitForFunction(() => /^100%/.test(document.querySelector('.break-tip__share').textContent) && /copy takes/.test(document.querySelector('.break-tip__say').innerText));
    assert.equal(await page.locator('.stage .ent').count(), parts + 1);
    await page.click('.break-tip__end:has-text("Repair all")'); await page.waitForFunction((n) => document.querySelectorAll('.stage .ent').length === n, parts);
    await page.click('[data-kind=slow]'); await hit('db'); await page.click('.break-tip__end:has-text("Just show me")');
    await page.waitForFunction(() => /waits/.test(document.querySelector('.break-tip__share').textContent) && document.querySelector('.break-tip__end.is-main'));
    await page.click('[data-kind=flood]'); await hit('app'); await page.waitForFunction(() => /fully down after 2 faults/.test(document.querySelector('.break-tip__say').innerText));
    await page.keyboard.press('ArrowRight'); await page.waitForURL('**/caching/5');
    assert.equal(await page.locator('.break-tip, .is-target').count(), 0);
  },
  async 'the speed button changes the speed of the dots'(page) {
    await page.goto(`${base}/caching/4`); await ready(page);
    // Counts the way of all dots on the screen in one second.
    const way = () => page.evaluate(() => new Promise((done) => {
      const at = new Map(), start = performance.now(); let sum = 0, n = 0;
      const look = () => { for (const p of document.querySelectorAll('#canvas .pkt')) { const m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(p.getAttribute('transform') || ''); if (!m) continue; const now = [+m[1], +m[2], performance.now()], old = at.get(p); if (old) { const d = Math.hypot(now[0] - old[0], now[1] - old[1]), t = now[2] - old[2]; if (d > 0 && d < 40) { sum += d; n += t; } } at.set(p, now); } if (performance.now() - start < 2500) requestAnimationFrame(look); else done(sum / n); };
      look();
    }));
    await page.waitForTimeout(1500); const normal = await way();
    await page.click('#speed'); await page.click('#speed'); assert.equal(await page.locator('#speed').innerText(), '2×');
    const fast = await way(); assert(fast > normal * 1.4, `the dots are faster: ${normal} and ${fast}`);
  },
  async 'autoplay shows a countdown and opens the next step'(page) {
    await page.goto(`${base}/caching/1`); await ready(page);
    await page.click('#speed'); await page.click('#speed'); await page.click('#watch');
    await page.waitForFunction(() => /^\d+s$/.test(document.querySelector('.tool__left')?.textContent));
    await page.waitForURL('**/caching/2', { timeout: 13000 });
    assert.match(await page.locator('#watch').innerText(), /Stop/);
    await page.click('#watch');
    assert.match(await page.locator('#watch').innerText(), /Autoplay/);
  },
  async 'full text: from the lesson and back, canonical address, sitemap'(page) {
    await page.goto(`${base}/caching/3`); await ready(page);
    assert.match(await page.locator('link[rel=canonical]').getAttribute('href'), /\/caching\/all$/);
    await page.click('#head .crumb a'); await page.waitForSelector('.rd h1');
    assert.equal(new URL(page.url()).pathname, '/caching/all');
    const steps = await page.locator('.rd__step').count(); assert.ok(steps > 5);
    assert.ok(await page.locator('.rd__art svg').isVisible());
    await page.locator('.rd__step').nth(4).click(); await ready(page);
    assert.equal(new URL(page.url()).pathname, '/caching/5');
    const map = await (await fetch(`${base}/sitemap.xml`)).text();
    assert.ok(map.includes('/caching/all<') && !map.includes('/caching/3<') && map.includes('<lastmod>'));
    assert.match(await (await fetch(`${base}/robots.txt`)).text(), /User-Agent: GPTBot/i);
  },
  async 'glossary: search, empty result and lesson link'(page) {
    await page.goto(`${base}/glossary`); await page.waitForSelector('html:not(.is-starting) #gl-find');
    for (const width of [320, 340, 390, 1200, 1250, 1301, 1440, 1560, 1920]) { await page.setViewportSize({ width, height: 800 }); assert.ok(await page.evaluate(() => document.querySelector('#theme-btn').getBoundingClientRect().right <= innerWidth - 8 && Math.max(...['.nav', '.brand'].map((s) => document.querySelector(s).getBoundingClientRect().right)) <= document.querySelector('.search').getBoundingClientRect().left), `header fits at ${width}`); }
    await page.fill('#gl-find', 'quorum'); assert.equal(await page.locator('.gl__word:visible').count(), 1);
    await page.fill('#gl-find', 'zzzz'); assert.ok(await page.locator('.gl__none').isVisible());
    await page.fill('#gl-find', 'quorum'); await page.click('.gl__word:visible a'); await page.waitForURL(/\/[\w-]+\/\d+$/);
  },
  async 'notes, progress page and progress link'(page, context) {
    await page.goto(`${base}/caching/2`); await ready(page);
    await page.click('[data-rail=notes]'); await page.fill('#note-text', 'Remember <b>this</b>');
    await page.goto(`${base}/progress`); await page.waitForSelector('html:not(.is-starting) .my__note');
    assert.equal(await page.locator('.my__note p').innerText(), 'Remember <b>this</b>');
    assert.equal(await page.locator('.my__card--go').getAttribute('href'), '/caching/2');
    const link = await page.evaluate(() => new Promise((done) => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => done(t) } });
      document.querySelector('#link-progress').click();
    }));
    const other = await context.browser().newContext(), page2 = await other.newPage();
    page2.on('dialog', (d) => d.accept());
    await page2.goto(link); await page2.waitForSelector('.my__note');
    assert.equal(new URL(page2.url()).hash, '');
    await other.close();
  },
  async 'build it yourself: wrong, then right'(page) {
    await page.goto(`${base}/build/load-balancing`); await page.waitForSelector('html:not(.is-starting) .bld__part');
    assert.ok(await page.locator('.nav [data-nav=build].is-active').isVisible(), 'the menu shows Build');
    const hint = () => page.evaluate(() => getComputedStyle(document.querySelector('#canvas'), '::after').content);
    assert.match(await hint(), /Choose a part/);
    const { parts, links } = JSON.parse(await page.locator('#page-data').textContent()).item, ids = Object.keys(parts);
    for (const id of ids) await page.click(`[data-part="${id}"]`);
    assert.equal(await hint(), 'none');
    await page.click('[data-do=check]');
    assert.match(await page.locator('.bld__faults').innerText(), /does not belong/);
    for (const id of ids.filter((x) => x.startsWith('extra'))) await page.click(`[data-part="${id}"]`);
    await page.waitForTimeout(1500);
    for (const l of links) for (const id of [l.from, l.to]) { await page.locator(`#canvas .ent[data-id="${id}"]`).focus(); await page.keyboard.press('Enter'); }
    assert.equal(await page.locator('.bld__arrows li').count(), links.length);
    await page.click('[data-do=check]');
    assert.match(await page.locator('.bld__say').innerText(), /Correct/);
    assert.deepEqual(await saved(page, 'built'), ['load-balancing']);
  },
  async 'interview questions: filters'(page) {
    await page.goto(`${base}/interview/questions`); await page.waitForSelector('html:not(.is-starting)');
    const cards = page.locator('[data-level]:visible'), choose = (name) => page.getByRole('button', { name, exact: true }).click();
    assert.equal(await cards.count(), 37);
    await choose('Bookings and money'); assert.equal(await cards.count(), 4);
    await choose('Beginner'); assert.equal(await cards.count(), 0); assert(await page.locator('#iv-q-none').isVisible());
    await choose('All topics'); await choose('All levels'); assert.equal(await cards.count(), 37);
  },
  async 'timed interview: reload, score and save'(page) {
    const start = async () => { await page.waitForSelector('html:not(.is-starting) #iv-start'); await page.click('#iv-start'); };
    await page.goto(`${base}/interview/mock/mock-url-shortener`); await start();
    await page.fill('#iv-answer', 'Ask about the link lifetime'); assert.match(await page.locator('#iv-clock').innerText(), /^3[45]:/);
    await page.click('#iv-next'); await page.reload(); await start();
    assert.equal(await page.locator('.iv-run__steps .is-past').count(), 1);
    for (let i = 0; i < 5; i++) await page.click('#iv-next');
    assert.match(await page.locator('.iv-run__mine').innerText(), /link lifetime/);
    for (const box of await page.locator('.iv-tick input').all()) await box.check();
    assert.equal(await page.locator('#iv-score').innerText(), '100%');
    await page.click('#iv-save'); await page.waitForSelector('#iv-start');
    assert.equal((await saved(page, 'mockScores'))['mock-url-shortener'].score, 100);
  },
  async 'system dark theme and the page for unknown addresses'(page) {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(`${base}/caching/3`); await ready(page); assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.click('#theme-btn'); await page.waitForFunction(() => document.documentElement.dataset.theme === 'light');
    await page.reload(); await ready(page); assert.notEqual(await page.locator('html').getAttribute('data-theme'), 'dark', 'the choice of the reader wins');
    await page.goto(`${base}/nope/1`); await page.waitForSelector('.lost');
    for (const path of ['/practice', '/build', '/glossary', '/#search']) assert.ok(await page.locator(`.lost a[href="${path}"]`).isVisible(), path);
    await page.goto('about:blank');
    await page.goto(`${base}/#search`); await page.waitForSelector('.sx__input');
  },
  async 'phone: a button shows the parts that are out of view'(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/caching/3`); await ready(page);
    const out = () => page.evaluate(() => { const b = document.querySelector('#canvas').getBoundingClientRect(); return [...document.querySelectorAll('#canvas .ent[tabindex]')].filter((e) => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2; return x < b.left || x > b.right; }).length; });
    assert.ok(await out() > 0);
    assert.equal(await page.locator('#fit').innerText(), 'See all 4');
    await page.click('#fit'); await page.waitForTimeout(600);
    assert.equal(await out(), 0); assert.ok(await page.locator('#fit').isHidden());
  },
  async 'old links and saved place'(page) {
    await page.goto(`${base}/#/caching/4`); await page.waitForURL('**/caching/4'); await ready(page);
    await page.goto(base); await page.waitForSelector('html:not(.is-starting) .ld-btn');
    await page.click('.ld-hero .ld-btn'); await page.waitForURL('**/caching/4'); await ready(page);
  },
  async 'first page: blocks, scroll story and the button'(page) {
    await page.goto(base); await page.waitForSelector('html:not(.is-starting) .ld-btn'); await page.waitForTimeout(1500);
    await page.mouse.click(700, 460); await page.waitForFunction(() => /blocks broken/.test(document.querySelector('#ld-tip').textContent));
    await page.fill('#ld-word', 'Zoë 42'); await page.waitForTimeout(2600);
    await page.click('#ld-sound'); assert.equal(await page.locator('#ld-sound').innerText(), 'Sound on'); await page.click('#ld-sound');
    await page.locator('.ld-button').scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    assert.match(await page.locator('#ld-count').innerText(), /^10,000,000$/);
    await page.click('#ld-kill'); await page.waitForSelector('.ld-down:not([hidden])'); await page.waitForSelector('.ld-why');
    assert.equal(await page.locator('.is-falling').count(), 0);
    // A letter of the last line goes below the page and comes back from above. It must not show between the two.
    const flash = await page.evaluate(() => {
      const end = document.querySelector('.ld-end').getBoundingClientRect(), i = document.querySelectorAll('#ld-last i')[8]; i.style.setProperty('--turn', '40deg'); i.classList.add('is-hit');
      const [fall] = i.getAnimations(); fall.pause();
      const seen = [0.45, 0.4525, 0.455, 0.4575, 0.4599].filter((at) => { fall.currentTime = 1500 * at; const r = i.getBoundingClientRect(); return r.top < end.bottom && r.bottom > end.top; });
      i.classList.remove('is-hit'); return seen;
    });
    assert.deepEqual(flash, [], 'a falling letter does not flash');
    assert.equal(await page.locator('.ld-by').innerText().then((t) => t.replace(/\s+/g, '')), 'CreatedbyPratyushSrivastava');
    await page.locator('.ld-by i').nth(3).hover(); await page.waitForSelector('.ld-by .is-hit');
    assert.equal(await page.locator('#sidebar .made-by').textContent(), 'Created by Pratyush Srivastava');
    await page.click('.nav [data-nav=practice]'); await page.waitForSelector('[data-ex]');
    await page.goBack(); await page.waitForSelector('.ld-hero');
    const ground = () => page.evaluate(() => getComputedStyle(document.querySelector('.ld-hero')).backgroundColor), day = await ground();
    await page.click('#theme-btn'); await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark'); assert.notEqual(await ground(), day, 'the first page has a dark theme');
  },
  async 'reduced motion, dark theme and full screen'(page) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${base}/caching/3`); await ready(page);
    const dots = () => page.locator('.stage svg').first().innerHTML();
    const a = await dots(); await page.waitForTimeout(500); assert.equal(await dots(), a, 'the diagram does not move');
    await page.click('#theme-btn'); assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.reload(); await ready(page); assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.keyboard.press('f');
    const box = await page.locator('.stage').boundingBox(); assert(box.width >= 1438 && box.height >= 898, `full screen is ${box.width} x ${box.height}`);
    await page.keyboard.press('Escape'); assert((await page.locator('.stage').boundingBox()).width < 1200);
  },
  async 'offline use'(page, context) {
    if (process.env.BROWSER && process.env.BROWSER !== 'chromium') return; // Playwright can cut the network of a service worker only in Chromium.
    await page.goto(`${base}/caching/3`); await ready(page);
    await page.waitForFunction(async () => navigator.serviceWorker.controller && (await caches.match('/offline-shell')));
    await page.click('#menu-btn'); await page.click('.progress__head'); await page.click('#save-offline');
    await page.waitForFunction(() => document.querySelector('#save-offline').textContent === 'Saved for offline', null, { timeout: 60000 });
    await context.setOffline(true);
    await page.goto(`${base}/sharding/2`); await ready(page);
    assert.equal(new URL(page.url()).pathname, '/sharding/2');
    assert.match(await page.title(), /Sharding/i);
    await page.keyboard.press('ArrowRight'); await page.waitForURL('**/sharding/3');
    await page.keyboard.press('Control+k'); await page.waitForSelector('.sx__item'); await page.fill('.sx__input', 'raft'); await page.waitForSelector('.sx__empty-title');
    await context.setOffline(false);
  },
  async 'phone, tablet and desktop: no jump and no side scroll'(page) {
    for (const [width, height] of [[390, 844], [1024, 768], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`${base}/caching/3`); await ready(page);
      const [strip, rail] = await Promise.all(['.made-strip', '.rail'].map((s) => page.locator(s).boundingBox()));
      assert(width < 900 ? strip.y >= rail.y + rail.height : strip.x >= rail.x + rail.width && strip.height > 600, `${width}: the credit is right of the text, or below it on a phone`);
      assert(await page.evaluate(() => document.fonts.ready.then(() => [...document.fonts].some((f) => f.family.includes('Bungee') && f.status === 'loaded'))), 'the font of the name loads');
      for (const path of ['/', '/caching/3', '/practice/s-cdn', '/practice', '/blueprints/saas/2', '/interview/mocks', '/progress', '/build', '/build/caching', '/glossary', '/caching/all']) {
        await page.goto(base + path); await page.waitForSelector('html:not(.is-starting) .toast', { state: 'attached' }); await page.waitForTimeout(150);
        const r = await page.evaluate(() => ({ cls: window.shift, wide: document.documentElement.scrollWidth - innerWidth }));
        assert(r.cls <= 0.05, `${width} ${path}: layout shift ${r.cls}`);
        assert(r.wide <= 0, `${width} ${path}: ${r.wide} px too wide`);
      }
    }
  },
};
let failed = 0;
// One test at a time: this keeps the memory use low.
for (const [name, run] of Object.entries(tests)) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: !name.includes('without') }), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => e.message.includes('test report') || errors.push(e.message));
  // Firefox writes this error when the page changes while the offline worker loads a file. The reader sees nothing. Chromium and WebKit still report a real failure.
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('ERR_INTERNET_DISCONNECTED') && !/^\[JavaScript Error: "Failed to load ‘.*’\. A ServiceWorker intercepted/.test(m.text()) && !m.location().url.endsWith('/nope/1') && errors.push(m.text()));
  if (!name.includes('without')) await page.addInitScript(() => { window.shift = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.shift += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  try { await run(page, context); assert.deepEqual(errors, []); console.log(`ok    ${name}`); } catch (error) { failed++; console.log(`FAIL  ${name}: ${error.message.slice(0, 400)}`); if (process.env.GITHUB_ACTIONS) console.log(`::error::${name}: ${error.message.slice(0, 400).replace(/\n/g, ' ')}`); }
  await context.close();
}
await browser.close();
if (server) server.kill();
process.exitCode = failed ? 1 : 0;
