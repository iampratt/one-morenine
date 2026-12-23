// Calculates the place of each label in each diagram and looks for labels on other labels or text. It needs no browser.
import { lessons, exercises } from '../src/server/pages.js';
import { depth, move, rectQuad, textQuads } from '../src/lib/labels.js';
import { lineLength, roomFor, Stage } from '../src/lib/stage.js';

const stage = Object.assign(Object.create(Stage.prototype), { host: { clientWidth: 828, clientHeight: 620 }, showCards: false, hudScale: 1 });
const scenes = [...Object.values(lessons).flatMap((l) => l.steps.map((s, i) => [`/${l.id}/${i + 1}`, s.scene])), ...exercises.flatMap((e) => [e.start, ...(e.options || [])].flatMap((o, i) => (o?.scene?.entities ? [[`/practice/${e.id} (${i})`, o.scene]] : [])))];
// The dark theme draws other borders, so both themes are checked.
const dark = { documentElement: { dataset: { theme: 'dark' } }, createElement: () => ({ getContext: () => ({ font: '', measureText(text) { return { width: [...text].length * parseFloat(/([\d.]+)px/.exec(this.font)[1]) * 0.6 }; } }) }) };
const crosses = ([x, y], [u, v], [x0, y0, x1, y1]) => Array.from({ length: 41 }, (_, k) => [x + (u - x) * k / 40, y + (v - y) * k / 40]).some(([a, b]) => a > x0 + 2 && a < x1 - 2 && b > y0 + 3 && b < y1 - 2);
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
for (const theme of ['light', 'dark']) {
if (theme === 'dark') globalThis.document = dark;
const bad = [];
for (const [name, scene] of scenes) {
  const { placed: { pills, texts }, linkRects, arts, paths, shift } = stage.layoutOf(scene), boxes = [...pills, ...linkRects.map(rectQuad)];
  if (scene.entities && Object.values(scene.entities).some((e) => ['block', 'db', 'device'].includes(e.type) && e.tags?.length) && !pills.length) bad.push([99, `${name}: no label boxes found`]);
  if (Object.values(scene.entities || {}).some((e) => e.tray && e.n > 0 && !e.label)) bad.push([98, `${name}: a tray has no name`]);
  let worst = 0;
  boxes.forEach((a, i) => { for (const b of boxes.slice(i + 1)) worst = Math.max(worst, depth(a, b)); });
  for (const a of linkRects.map(rectQuad)) for (const b of texts) worst = Math.max(worst, depth(a, b));
  if (worst > 1) bad.push([worst, name]);
  // An arrow needs a line that you can see, and a label box must not cover a block.
  for (const [link, points] of Object.entries(paths)) if (lineLength(points) < roomFor(scene.links[link])) bad.push([95, `${name}: the arrow ${link} is too short`]);
  for (const [id, art] of Object.entries(arts)) for (const box of textQuads(art.over).pills) for (const [other, { solid }] of Object.entries(arts)) if (solid && depth(move(box, shift[id] || [0, 0]), solid) > 6) bad.push([94, `${name}: a label of "${id}" covers "${other}"`]);
  // The name of a part must not lie under another block, on another name or on an arrow.
  for (const [id, { name: box }] of Object.entries(arts)) {
    if (!box) continue;
    const text = rectQuad([box[0] + 2, box[1] + 3, box[2] - 2, box[3] - 2]);
    for (const [other, art] of Object.entries(arts)) if (other !== id && (art.solid && depth(text, art.solid) > 1 || art.name && depth(text, rectQuad(art.name)) > 1)) bad.push([97, `${name}: the name of "${id}" is too near to "${other}"`]);
    for (const [link, points] of Object.entries(paths)) if (points.slice(1).some((p, i) => crosses(points[i], p, box))) bad.push([96, `${name}: the arrow ${link} crosses the name of "${id}"`]);
  }
}
console.log(`${theme}: ${scenes.length} diagrams, ${bad.length} with labels on other text`);
for (const [d, name] of bad.sort((a, b) => b[0] - a[0]).slice(0, 25)) console.log(`${d.toFixed(1)} px ${name}`);
if (bad.length) process.exitCode = 1;
}
