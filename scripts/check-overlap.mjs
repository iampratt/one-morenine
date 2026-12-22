// Looks for text that overlaps other text in the diagrams, at rest and during the movement.
// Usage: check-overlap.mjs [address of a running site] [--moving] [--only=caching,cdn]
import { chromium } from 'playwright';
import { allLessons } from '../src/lib/course.js';
import { lessons } from '../src/server/pages.js';

const base = process.argv[2] || 'http://localhost:3000', moving = process.argv.includes('--moving');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const sizes = moving ? [[1440, 900]] : [[1440, 900], [1024, 768], [390, 844]];
const measure = () => {
  const quads = [...document.querySelectorAll('.stage .stage-svg text')].filter((t) => t.textContent.trim() && t.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((t) => {
    let o = 1; for (let n = t; n && n.tagName !== 'svg'; n = n.parentElement) o *= +getComputedStyle(n).opacity;
    if (o < 0.35) return null;
    const b = t.getBBox(), m = t.getScreenCTM(), dx = Math.min(1, b.width / 6), dy = b.height * 0.2;
    const at = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
    return { text: t.textContent.trim(), group: t.parentElement, p: [at(b.x + dx, b.y + dy), at(b.x + b.width - dx, b.y + dy), at(b.x + b.width - dx, b.y + b.height - dy), at(b.x + dx, b.y + b.height - dy)] };
  }).filter(Boolean);
  // Two convex shapes are apart when one side of a shape separates them.
  const depth = (a, b) => {
    let least = Infinity;
    for (const s of [a, b]) for (let i = 0; i < 4; i++) {
      const [x, y] = s[i], [u, v] = s[(i + 1) % 4], l = Math.hypot(u - x, v - y) || 1, n = [(v - y) / l, (x - u) / l];
      const A = a.map((q) => q[0] * n[0] + q[1] * n[1]), B = b.map((q) => q[0] * n[0] + q[1] * n[1]);
      least = Math.min(least, Math.min(Math.max(...A), Math.max(...B)) - Math.max(Math.min(...A), Math.min(...B)));
    }
    return least;
  };
  const out = [];
  // A label box can also cover the text of another part.
  for (const r of document.querySelectorAll('.stage .stage-svg :is(rect[stroke-width="1.3"], rect[stroke-width="1.4"])[rx="10.5"]')) {
    const b = r.getBBox(), m = r.getScreenCTM(), at = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], box = [at(b.x, b.y), at(b.x + b.width, b.y), at(b.x + b.width, b.y + b.height), at(b.x, b.y + b.height)];
    const own = r.parentElement, name = own.querySelector('text')?.textContent.trim();
    if (!quads.some((q) => q.group === own || own.contains(q.group))) continue;
    for (const q of quads) if (q.group !== own && !own.contains(q.group)) { const d = depth(q.p, box); if (d > 2) out.push([q.text, `(${name})`, Math.round(d)]); }
  }
  for (let i = 0; i < quads.length; i++) for (let j = i + 1; j < quads.length; j++) {
    const d = depth(quads[i].p, quads[j].p);
    if (d > 1.5) out.push([quads[i].text, quads[j].text, Math.round(d)]);
  }
  // The tools and the numbers are HTML on top of the diagram.
  const over = [...document.querySelectorAll('.stage .chip, .stage .tool, .stage #legend li, .stage #legend > *')].map((e) => [e.textContent.trim() || e.id, e.getBoundingClientRect()]).filter(([, r]) => r.width);
  for (const q of quads) for (const [name, r] of over) {
    const d = depth(q.p, [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]]);
    if (d > 1.5) out.push([q.text, `[${name}]`, Math.round(d)]);
  }
  return out;
};
const browser = await chromium.launch(), found = [];
let steps = 0;
const jobs = sizes.flatMap((size) => allLessons.filter((l) => !only || only.includes(l.id)).map((l) => [size, l.id]));
await Promise.all(Array.from({ length: 1 }, async () => {
  const context = await browser.newContext({ reducedMotion: moving ? 'no-preference' : 'reduce' }), page = await context.newPage();
  if (process.argv.includes('--dark')) await page.addInitScript(() => localStorage.setItem('sdt:theme', '"dark"'));
  for (let job = jobs.pop(); job; job = jobs.pop()) {
    const [[width, height], id] = job;
    await page.setViewportSize({ width, height });
    await page.goto(`${base}/${id}/1`);
    await page.waitForSelector('html:not(.is-starting) .stage-svg:not(.stage-svg--server)');
    for (let s = 1; s <= lessons[id].steps.length; s++) {
      if (s > 1) await page.keyboard.press('ArrowRight');
      for (const wait of moving ? [180, 260] : [30]) {
        await page.waitForTimeout(wait);
        for (const hit of await page.evaluate(measure)) found.push([`${width} /${id}/${s}`, ...hit]);
      }
      steps++;
    }
  }
}));
await browser.close();
const pages = new Set(found.map((f) => f[0]));
console.log(`${steps} steps, ${pages.size} with overlap`);
for (const f of found) console.log(f.join(' | '));
process.exitCode = found.length ? 1 : 0;
