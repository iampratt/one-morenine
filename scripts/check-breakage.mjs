// Stops each part of each lesson diagram and checks the result. Argument "show": prints a sample.
import { lessons } from '../src/server/pages.js';
import { blockNotes } from '../src/content/block-notes/index.js';
import { breakPart, canBreak, explain, nameOf, ruleFor } from '../src/lib/breakage.js';

let count = 0, ruled = 0; const bad = [], names = {}, sample = [];
for (const { id, steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  const copy = JSON.stringify(scene);
  for (const [key, e] of Object.entries(scene.entities)) {
    if (!canBreak(e)) continue;
    const r = breakPart(scene, key), say = explain(scene, key, r), rule = ruleFor(e), at = `/${id}/${i + 1} ${key}`;
    if (!e.inspect || e.inspect.length > 230 || /[<>]|&\w+;/.test(e.inspect)) bad.push(`${at}: the text of the part is missing, too long or has HTML`);
    count++; if (rule) ruled++; else (names[nameOf(e)] ||= []).push(at);
    if (!say.length || /undefined|\[object|<|&\w+;/.test(say.join(' '))) bad.push(`${at}: ${say.join(' ')}`);
    if (r.idle.includes(key) || r.busy.includes(key) || r.idle.some((x) => r.busy.includes(x))) bad.push(`${at}: a part is in two lists`);
    // No dot may start at the stopped part or at a part with no work.
    for (const f of r.scene.flows) for (const first of (f.routes ? f.routes.map((x) => x.path[0]) : [f.route[0]])) if ([].concat(first).every((k) => [key, ...r.idle].includes(scene.links[k]?.from))) bad.push(`${at}: a dot starts at a stopped part`);
    if (count % 397 === 0) sample.push(`${at} ${nameOf(e)}: ${say.join(' ')} | ${rule}`);
  }
  if (JSON.stringify(scene) !== copy) bad.push(`/${id}/${i + 1}: the lesson diagram changed`);
});
for (const [id, notes] of Object.entries(blockNotes)) for (const key of Object.keys(notes)) if (!lessons[id]?.steps.some((s) => s.scene.entities[key])) bad.push(`${id} ${key}: a text for a part that does not exist`);
console.log(`${count} parts stopped, ${ruled} with a general rule, ${bad.length} faults`);
bad.slice(0, 20).forEach((b) => console.log(b));
if (process.argv[2] === 'show') { console.log(sample.join('\n')); console.log(Object.entries(names).sort((a, b) => b[1].length - a[1].length).slice(0, 60).map(([n, l]) => `${n}:${l.length}`).join(', ')); }
if (bad.length) process.exitCode = 1;
