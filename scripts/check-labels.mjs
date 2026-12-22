// Calculates the place of each label in each diagram and looks for labels on other labels or text. It needs no browser.
import { lessons, exercises } from '../src/server/pages.js';
import { depth, rectQuad } from '../src/lib/labels.js';
import { Stage } from '../src/lib/stage.js';

const stage = Object.assign(Object.create(Stage.prototype), { host: { clientWidth: 828, clientHeight: 620 }, showCards: false, hudScale: 1 });
const scenes = [...Object.values(lessons).flatMap((l) => l.steps.map((s, i) => [`/${l.id}/${i + 1}`, s.scene])), ...exercises.flatMap((e) => [e.start, ...(e.options || [])].flatMap((o, i) => (o?.scene?.entities ? [[`/practice/${e.id} (${i})`, o.scene]] : [])))];
const bad = [];
for (const [name, scene] of scenes) {
  const { placed: { pills, texts }, linkRects } = stage.layoutOf(scene), boxes = [...pills, ...linkRects.map(rectQuad)];
  let worst = 0;
  boxes.forEach((a, i) => { for (const b of boxes.slice(i + 1)) worst = Math.max(worst, depth(a, b)); });
  for (const a of linkRects.map(rectQuad)) for (const b of texts) worst = Math.max(worst, depth(a, b));
  if (worst > 1) bad.push([worst, name]);
}
console.log(`${scenes.length} diagrams, ${bad.length} with labels on other text`);
for (const [d, name] of bad.sort((a, b) => b[0] - a[0]).slice(0, 25)) console.log(`${d.toFixed(1)} px ${name}`);
process.exitCode = bad.length ? 1 : 0;
