// "Build it yourself": the learner adds the parts of a known design and draws the arrows. The page compares the result with the lesson.
import { courseModules, lessonMeta } from '../lib/course.js';
import { icon } from '../lib/icons.js';
import { env, rand } from './env.js';

const SOLID = ['block', 'db', 'device', 'crowd', 'queue', 'ghost'];
const nameOf = (e) => [].concat(e.label || []).join(' ').replace(/<[^>]+>/g, '').trim();
// The first line of a label is the name. A later line that starts with a small letter or a number is a detail.
const splitName = (e) => {
  const lines = [].concat(e.label || []).map((l) => nameOf({ label: l })), at = lines.findIndex((l, i) => i && !/^\p{Lu}/u.test(l));
  return at < 0 ? [lines.join(' ')] : [lines.slice(0, at).join(' '), lines.slice(at).join(' ')];
};
// Names that are clear in the lesson, but not in the list of parts.
const CLEAR = { 'users see $25': 'users' };
const pair = (a, b) => [a, b].sort().join('|');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const EXTRA = [
  ['Mainframe', 'server', 'violet'], ['FTP Server', 'box', 'orange'], ['Fax Gateway', 'scroll', 'pink'], ['Blockchain Ledger', 'boxes', 'green'],
];
const middle = (e) => (e.x0 == null ? [e.x, e.y] : [(e.x0 + e.x1) / 2, (e.y0 + e.y1) / 2]);

// The task of one lesson, or null when its last diagram is too small or has parts with no clear name.
export function buildOf(lesson) {
  const { scene } = lesson.steps.at(-1), all = Object.entries(scene.entities).filter(([, e]) => SOLID.includes(e.type)), names = all.map(([, e]) => nameOf(e));
  const ids = new Set(all.map(([id]) => id)), links = Object.values(scene.links || {}).filter((l) => ids.has(l.from) && ids.has(l.to) && l.from !== l.to);
  if (all.length < 4 || names.some((n) => !n) || new Set(names).size < names.length || new Set(links.map((l) => pair(l.from, l.to))).size < 3) return null;
  const parts = Object.fromEntries(all.map(([id, { tags, heat, dead, ...e }]) => [id, CLEAR[nameOf(e)] ? { ...e, label: CLEAR[nameOf(e)] } : e])), spots = Object.values(parts).map((e) => [...middle(e), e.type === 'crowd' ? 1.5 : 1]);
  const [xs, ys] = [0, 1].map((k) => spots.map((s) => s[k])), key = [...lesson.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const mean = [xs, ys].map((v) => (Math.min(...v) + Math.max(...v)) / 2);
  for (const n of [0, 1]) {
    const [label, glyph, color] = EXTRA[(key + n) % EXTRA.length];
    let best = null;
    for (let x = Math.min(...xs) - 14; x <= Math.max(...xs) + 14; x += 1.5) for (let y = Math.min(...ys) - 14; y <= Math.max(...ys) + 14; y += 1.5) {
      const near = Math.min(...spots.map(([a, b, wide]) => Math.max(Math.abs(a - x + b - y) / 11, Math.abs(a - x - b + y) / 21) / wide));
      // Distances as the reader sees them: across and down. The nearest free place keeps the picture small.
      const cost = near + Math.hypot(x - mean[0], y - mean[1]) / 40;
      if (near >= 1 && (!best || cost < best.cost)) best = { x, y, cost };
    }
    if (!best) continue;
    parts[`extra${n}`] = { type: 'block', x: best.x, y: best.y, color, glyph, label: [label], pills: 'below' };
    spots.push([best.x, best.y, 1]);
  }
  return { id: lesson.id, title: lesson.title, last: lesson.steps.length, scene, parts, links, legend: lesson.legend };
}
export const pageOf = (lesson) => {
  const item = buildOf(lesson);
  return item && { title: `Build it yourself: ${nameOf({ label: lesson.title })}`, description: `Put the parts of "${nameOf({ label: lesson.title })}" in place and draw the arrows. Then compare your design with the lesson.`, item };
};

export const listHtml = (ids) => `<div class="pg"><header class="pg__head"><div><h1 class="pg__title">Build it yourself</h1>
  <p class="pg__sub">Pick a design. Add its parts, draw the arrows, then check your work. Some parts do not belong there.</p></div></header>
  ${courseModules.map((m) => { const own = m.lessons.filter((l) => ids.has(l.id)); return own.length ? `<h2 class="my__h2">${m.title}</h2><div class="my__mods">${own.map((l) => `<a class="my__mod" data-built="${l.id}" href="/build/${l.id}"><b>${l.title}</b></a>`).join('')}</div>` : ''; }).join('')}</div>`;
export const showBuilt = (page, store) => { for (const id of store.get('built', [])) page.querySelector(`[data-built="${CSS.escape(id)}"]`)?.classList.add('is-done'); };

let stop = null;
export function hide() { stop?.(); stop = null; }

export function show(ctx, id) {
  hide();
  const { item, page, store } = ctx, { parts, links } = item, order = Object.keys(parts).map((k) => [rand(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const placed = new Set(), arrows = [];
  let from = null, tries = 0, solved = false, notes = '';
  const name = (k) => esc(nameOf(parts[k])), partText = (k) => splitName(parts[k]).map((t, i) => (i ? ` <small>${esc(t)}</small>` : esc(t))).join('');
  page.innerHTML = `<div class="bp bld">
    <header class="bp__head"><div><a class="pg__back" href="/build">${icon('arrowLeft', { size: 14, stroke: 2.2 })}All designs</a><h1 class="bp__title">${item.title}</h1></div></header>
    <div class="bp__body"><div class="bp__main"><div class="bp__stage" id="bp-stage"></div></div>
      <aside class="card bp__panel"><div class="bp__scroll" id="bld-side"></div><div class="bp__nav" id="bld-nav"></div></aside></div></div>`;
  const stage = ctx.borrowStage(env.one('#bp-stage'), { replay() { draw(); } });
  env.one('#legend').innerHTML = ctx.legend(item.legend);
  const side = env.one('#bld-side'), nav = env.one('#bld-nav');

  const sceneNow = () => (solved ? item.scene : {
    entities: Object.fromEntries([...placed].map((k) => [k, parts[k]])),
    links: Object.fromEntries(arrows.map(([a, b]) => {
      const known = links.find((l) => l.from === a && l.to === b), safe = known?.pts.every((p) => typeof p === 'string' ? p === a || p === b : p.every((v) => typeof v === 'number' || v === a || v === b));
      return [`${a}>${b}`, safe ? known : { from: a, to: b, pts: [a, b], heads: 'end' }];
    })), flows: [],
  });
  const mark = () => { for (const el of env.all('#canvas [data-id]')) el.classList.toggle('is-from', el.dataset.id === from); };
  function draw() { stage.goTo(sceneNow()); mark(); }
  function panel() {
    const say = solved ? '<b>Correct.</b> The traffic now goes through your design.' : from ? `Arrow from <b>${name(from)}</b>. Now choose the part that it goes to.` : placed.size < 2 ? 'Choose the parts that this design needs.' : 'To draw an arrow, choose a part in the diagram, then choose a second part.';
    side.innerHTML = `<p class="bld__say" role="status">${say}</p>${notes}
      ${solved ? `<p><a class="see" href="/${id}/${item.last}">${icon('play', { size: 8, stroke: 2.5 })}Open the step that explains it</a></p>` : `
      <h2 class="bp__h3">Parts</h2><div class="bld__parts">${order.map((k) => `<button type="button" class="bld__part" data-part="${k}" aria-pressed="${placed.has(k)}">${partText(k)}</button>`).join('')}</div>`}
      <h2 class="bp__h3">Arrows</h2>${arrows.length ? `<ul class="bld__arrows">${arrows.map(([a, b], i) => `<li><span>${name(a)} → ${name(b)}</span>${solved ? '' : `<button type="button" data-cut="${i}" aria-label="Remove the arrow from ${name(a)} to ${name(b)}">${icon('close', { size: 13, stroke: 2.6 })}</button>`}</li>`).join('')}</ul>` : '<p class="my__empty">No arrows yet.</p>'}`;
    nav.innerHTML = solved ? `<button type="button" class="btn-ghost" data-do="again">Build it again</button><a class="btn-pop bp__grow" href="/build">Next design${icon('arrowRight', { size: 15, stroke: 2.2 })}</a>`
      : `${tries > 1 ? '<button type="button" class="btn-ghost" data-do="answer">Show the answer</button>' : '<button type="button" class="btn-ghost" data-do="again">Clear</button>'}<button type="button" class="btn-pop bp__grow" data-do="check">Check my design${icon('check', { size: 15, stroke: 2.4 })}</button>`;
  }
  const update = () => { panel(); draw(); };
  function check() {
    tries++;
    const right = Object.keys(parts).filter((k) => !k.startsWith('extra')), pairs = new Set(links.map((l) => pair(l.from, l.to))), drawn = new Set(arrows.map(([a, b]) => pair(a, b))), faults = [];
    for (const k of placed) if (k.startsWith('extra')) faults.push(`${name(k)} does not belong in this design.`);
    for (const [a, b] of arrows) {
      if (a.startsWith('extra') || b.startsWith('extra')) continue;
      if (!pairs.has(pair(a, b))) faults.push(`${name(a)} does not connect to ${name(b)}.`);
      else if (!links.some((l) => l.from === a && l.to === b)) faults.push(`Turn the arrow from ${name(a)} to ${name(b)} around.`);
    }
    const lack = right.filter((k) => !placed.has(k)).length, gaps = [...pairs].filter((p) => !drawn.has(p)).length;
    if (lack) faults.push(`${lack} ${lack === 1 ? 'part is' : 'parts are'} not there yet.`);
    if (gaps) faults.push(`${gaps} ${gaps === 1 ? 'arrow is' : 'arrows are'} not there yet.`);
    notes = faults.length ? `<ul class="bld__faults">${faults.map((t) => `<li>${t}</li>`).join('')}</ul>` : '';
    if (!faults.length) { solved = true; store.set('built', [...new Set([...store.get('built', []), id])]); }
  }
  function pick(k) {
    if (solved || !placed.has(k)) return;
    if (!from) from = k;
    else if (from === k) from = null;
    else {
      const at = arrows.findIndex(([a, b]) => a === from && b === k);
      if (at >= 0) arrows.splice(at, 1); else arrows.push([from, k]);
      from = null; notes = '';
    }
    update();
  }
  panel();
  stage.frame([item.scene, { entities: parts, links: {} }]);
  draw();
  if (env.fixed) return;
  const press = (e) => {
    const b = e.target.closest('[data-part], [data-cut], [data-do]');
    if (!b) return;
    const { part, cut, do: act } = b.dataset, scroll = side.scrollTop;
    notes = '';
    if (part) {
      if (placed.delete(part)) { if (from === part) from = null; for (let i = arrows.length; i--;) if (arrows[i].includes(part)) arrows.splice(i, 1); } else placed.add(part);
    } else if (cut) arrows.splice(+cut, 1);
    else if (act === 'check') check();
    else {
      placed.clear(); arrows.length = 0; from = null; tries = 0; solved = act === 'answer';
      if (solved) { for (const k of Object.keys(parts)) if (!k.startsWith('extra')) placed.add(k); for (const l of links) if (!arrows.some(([a, b2]) => a === l.from && b2 === l.to)) arrows.push([l.from, l.to]); }
    }
    update();
    side.scrollTop = act ? 0 : scroll;
    (part ? side.querySelector(`[data-part="${CSS.escape(part)}"]`) : act ? nav.querySelector('.btn-pop') : side.querySelector('[data-cut]') || nav.querySelector('.btn-pop'))?.focus({ preventScroll: true });
  };
  const canvas = env.one('#canvas'), tap = (e) => { const k = e.target.closest('[data-id]')?.dataset.id; if (k) pick(k); };
  const esc2 = (e) => { if (e.key === 'Escape' && from) { from = null; update(); } };
  side.addEventListener('click', press); nav.addEventListener('click', press);
  canvas.classList.add('is-inspect'); canvas.addEventListener('click', tap); env.on('keydown', esc2);
  stop = () => { canvas.classList.remove('is-inspect'); canvas.removeEventListener('click', tap); env.off('keydown', esc2); ctx.returnStage(); };
}
