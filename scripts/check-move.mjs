// Checks the move to a new address. "localhost" is the old address and "127.0.0.1" is the new one, so one server is enough.
// It builds the site with the setting, and builds it again without the setting at the end.
import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';

const port = 4952, from = `http://localhost:${port}`, to = `http://127.0.0.1:${port}`;
const build = (env) => execSync('npm run build', { stdio: 'pipe', env: { ...process.env, ...env } });
build({ NEXT_PUBLIC_MOVE: `${from} ${to}` });
const server = spawn('node_modules/.bin/next', ['start', '-p', port], { stdio: 'ignore' }), browser = await chromium.launch();
try {
  for (let i = 0; i < 80 && !(await fetch(from).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 250));
  const context = await browser.newContext(), page = await context.newPage(), asked = [];
  page.setDefaultTimeout(15000);
  page.on('dialog', (d) => { asked.push(d.message()); d.dismiss(); });
  const ready = () => page.waitForSelector('html[data-ready]'), read = (key) => page.evaluate((k) => JSON.parse(localStorage.getItem(`sdt:${k}`)), key);
  const write = (all) => page.evaluate((x) => { for (const [k, v] of Object.entries(x)) localStorage.setItem(`sdt:${k}`, JSON.stringify(v)); }, all);

  // Progress on the old address. A page without our script keeps the reader there.
  await page.goto(`${from}/robots.txt`);
  await write({ done: ['caching', 'cdn'], notes: { 'caching/2': { text: 'old note', at: 1 }, 'cdn/1': { text: 'only old', at: 1 } } });
  // Newer progress on the new address.
  await page.goto(`${to}/robots.txt`);
  await write({ done: ['queues'], notes: { 'caching/2': { text: 'new note', at: 2 } } });

  await page.goto(`${from}/sharding/2`); await page.waitForURL(`${to}/sharding/2`); await ready();
  await page.waitForFunction(() => localStorage.getItem('sdt:movedIn'));
  assert.deepEqual((await read('done')).sort(), ['caching', 'cdn', 'queues'], 'both parts of the progress are here');
  assert.equal((await read('notes'))['caching/2'].text, 'new note', 'the newer note stays');
  assert.equal((await read('notes'))['cdn/1'].text, 'only old');
  assert.deepEqual(asked, [], 'no question for our own move');

  // A second visit to the old address does not bring back what the reader removed.
  await write({ done: ['queues'] });
  await page.goto(`${from}/caching/1`); await page.waitForURL(`${to}/caching/1`); await ready();
  await page.waitForTimeout(500);
  assert.deepEqual(await read('done'), ['queues']);

  // A link from somewhere else still asks first.
  const link = await page.evaluate(() => new Promise((done) => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => done(t) } }); document.body.insertAdjacentHTML('beforeend', '<button id="link-progress"></button>'); document.querySelector('body > #link-progress').click(); }));
  await page.goto('about:blank'); await page.goto(link); await ready(); await page.waitForTimeout(500);
  assert.equal(asked.length, 1, 'a normal link asks the reader');
  console.log('ok    move: progress arrives, newer notes stay, no second copy, strange links ask');
} finally { await browser.close(); server.kill(); build({ NEXT_PUBLIC_MOVE: '' }); }
