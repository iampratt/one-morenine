// Calculates the place of each label in each diagram and looks for labels on other labels or text. It needs no browser.
import { lessons, exercises } from '../src/server/pages.js';
import { depth, rectQuad } from '../src/lib/labels.js';
import { Stage } from '../src/lib/stage.js';

const stage = Object.assign(Object.create(Stage.prototype), { host: { clientWidth: 828, clientHeight: 620 }, showCards: false, hudScale: 1 });
const scenes = [...Object.values(lessons).flatMap((l) => l.steps.map((s, i) => [`/${l.id}/${i + 1}`, s.scene])), ...exercises.flatMap((e) => [e.start, ...(e.options || [])].flatMap((o, i) => (o?.scene?.entities ? [[`/practice/${e.id} (${i})`, o.scene]] : [])))];
// The dark theme draws other borders, so both themes are checked.
const dark = { documentElement: { dataset: { theme: 'dark' } }, createElement: () => ({ getContext: () => ({ font: '', measureText(text) { return { width: [...text].length * parseFloat(/([\d.]+)px/.exec(this.font)[1]) * 0.6 }; } }) }) };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
for (const theme of ['light', 'dark']) {
if (theme === 'dark') globalThis.document = dark;
const bad = [];
for (const [name, scene] of scenes) {
  const { placed: { pills, texts }, linkRects } = stage.layoutOf(scene), boxes = [...pills, ...linkRects.map(rectQuad)];
  if (scene.entities && Object.values(scene.entities).some((e) => e.tags?.length) && !pills.length) bad.push([99, `${name}: no label boxes found`]);
  if (Object.values(scene.entities || {}).some((e) => e.tray && e.n > 0 && !e.label)) bad.push([98, `${name}: a tray has no name`]);
  let worst = 0;
  boxes.forEach((a, i) => { for (const b of boxes.slice(i + 1)) worst = Math.max(worst, depth(a, b)); });
  for (const a of linkRects.map(rectQuad)) for (const b of texts) worst = Math.max(worst, depth(a, b));
  if (worst > 1) bad.push([worst, name]);
}
console.log(`${theme}: ${scenes.length} diagrams, ${bad.length} with labels on other text`);
for (const [d, name] of bad.sort((a, b) => b[0] - a[0]).slice(0, 25)) console.log(`${d.toFixed(1)} px ${name}`);
if (bad.length) process.exitCode = 1;
}
