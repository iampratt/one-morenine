// Stops, slows and floods each part of each lesson diagram and checks the result. Argument "show": prints a sample.
import { lessons } from '../src/server/pages.js';
import { Stage } from '../src/lib/stage.js';
import { blockNotes } from '../src/content/block-notes/index.js';
import { addCopy, canBreak, crash, explain, guesses, nameOf, ruleFor } from '../src/lib/breakage.js';

globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });
const stage = Object.assign(Object.create(Stage.prototype), { host: { clientWidth: 828, clientHeight: 620 }, showCards: false, hudScale: 1 });
let count = 0, ruled = 0, copies = 0; const bad = [], sample = [], kinds = {};
for (const { id, steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  const copy = JSON.stringify(scene);
  for (const [key, e] of Object.entries(scene.entities)) {
    if (!canBreak(e)) continue;
    const at = `/${id}/${i + 1} ${key}`;
    if (!e.inspect || e.inspect.length > 230 || /[<>]|&\w+;/.test(e.inspect)) bad.push(`${at}: the text of the part is missing, too long or has HTML`);
    if (e.dead) continue;
    count++; if (ruleFor(e)) ruled++;
    const test = (from, kind, fixed) => {
      const r = crash(from, { [key]: kind }, new Set(fixed ? [key] : [])), say = explain(from, key, kind, r, fixed), off = new Set([...r.stopped, ...r.idle]), name = `${at} ${kind}${fixed ? ' fixed' : ''}`;
      if (!say.length || /undefined|NaN|\[object|<|&\w+;/.test(say.join(' '))) bad.push(`${name}: ${say.join(' ')}`);
      if (Math.abs(r.ok + r.late + r.lost - 1) > 1e-6) bad.push(`${name}: the shares are not 100%`);
      if (r.idle.some((x) => r.busy.includes(x) || r.stopped.includes(x))) bad.push(`${name}: a part is in two lists`);
      for (const f of r.scene.flows) for (const { path } of f.routes) if (!path.every((k) => r.scene.links[k]) || off.has(r.scene.links[path[0]].from)) bad.push(`${name}: a dot starts at a stopped part`);
      if (new Set(guesses(r)).size !== 3) bad.push(`${name}: the answers are not different`);
      return r;
    };
    const stop = test(scene, 'stop'), flood = test(scene, 'flood'), slow = test(scene, 'slow');
    test(scene, 'slow', true);
    if (test(scene, 'flood', true).ok < flood.ok - 1e-6) bad.push(`${at}: a rate limit makes it worse`);
    if (!stop.quiet(key)) { const [right] = guesses(stop); kinds[right] = (kinds[right] || 0) + 1; if (slow.late + slow.lost === 0 && scene.flows.some((f) => f.kind !== 'res') && Object.values(scene.links).some((l) => l.to === key) && !slow.quiet(key) && slow.waits.length) bad.push(`${at}: slow has no effect`); }
    const two = count % 3 === 0 && addCopy(scene, key, (next) => stage.layoutOf(next));
    if (two) { copies++; const r = test(two, 'stop'); if (r.ok < stop.ok - 1e-6 || r.fell.length > stop.fell.length) bad.push(`${at}: a copy makes it worse`); }
    if (stop.fell.length && count % 7 === 0) sample.push(`${at} ${nameOf(e)}: ${explain(scene, key, 'stop', stop).join(' ')}`);
  }
  if (JSON.stringify(scene) !== copy) bad.push(`/${id}/${i + 1}: the lesson diagram changed`);
});
// The well-known case: the cache stops, and the database gets all reads.
const known = crash(lessons.caching.steps[3].scene, { cache: 'stop' });
if (known.fell[0]?.id !== 'db') bad.push('/caching/4: the database must stop after the cache');
for (const [id, notes] of Object.entries(blockNotes)) for (const key of Object.keys(notes)) if (!lessons[id]?.steps.some((s) => s.scene.entities[key])) bad.push(`${id} ${key}: a text for a part that does not exist`);
console.log(`${count} parts, ${ruled} with a general rule, ${copies} with space for a copy, ${bad.length} faults`, kinds);
bad.slice(0, 20).forEach((b) => console.log(b));
if (process.argv[2] === 'show') console.log(sample.join('\n'));
if (bad.length) process.exitCode = 1;
