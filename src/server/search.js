// The course search. The index stays on the server: the browser gets only the best matches, with a short piece of text each.
import { tr } from '../lib/i18n.js';
import { lr } from '../lib/draw.js';
import { clean } from '../lib/clean.js';
import { lessonMeta } from '../lib/course.js';
import { Gp, Wp, Zp, om } from '../lib/search-text.js';
import { lessons } from './pages.js';

const MOST = { lesson: 6, concept: 5, step: 25 };

var Vp = [`a an the of to in on for and or is are be how what why when does do with vs versus my it by at as from into that this i`, `el la los las un una unos unas de del al y o u en es son ser que qué como cómo por para con sin se su sus lo le mi cuando cuándo donde dónde`, `os as um uma do da dos das no na nos nas e ou em é são por sem`, `le les une des du d l et est sont qui quoi comment pour par avec sans ce cette`, `il lo gli di della dello è sono che per senza`, `der die das den dem des ein eine einen und oder im ist sind wie was warum für mit ohne von zu zum zur`, `het een en of hoe wat waarom voor met zonder van te zijn`, `w na z do jak co czy dla jest się od po`, `ve veya bir bu ne nasıl neden için ile mi nedir`, `dan atau yang ke dari untuk dengan apa bagaimana adalah ini itu`, `là và của có một những các cho với như thế nào gì`, `ο η το οι τα ένα μια και ή σε του της των για με πώς τι είναι`, `и в на с по что как это для из к о а или не`, `і в на з по що як це для до та або не`, `का की के है और में से को एक क्या कैसे यह`, `في من على إلى و أو ما كيف هو هي هذا هذه عن مع`, `של ה ו ב ל מה איך זה עם על את או`, `و در به از که را با این آن یک برای است چه چرا چگونه چطور یا تا بر هم`];
var Kp = { db: [`database`], dbs: [`database`], lb: [`balancer`], lbs: [`balancer`], k8s: [`kubernetes`], mq: [`queue`], msg: [`message`], msgs: [`message`], ws: [`websocket`], tx: [`transaction`], txn: [`transaction`], txns: [`transaction`], authn: [`authentication`], authz: [`authorization`], kv: [`keyvalue`], "2pc": [`twophase`], e2e: [`endtoend`], e2ee: [`endtoend`], perf: [`latency`, `performance`], ha: [`availability`], sso: [`single`], wal: [`writeahead`], lsm: [`logstructured`] };
var Qp = new Set(Vp.join(` `).split(` `).map(Zp));
function $p(e2) {
  let t2 = Zp(e2), n2 = [];
  for (let [e3] of t2.matchAll(/[\p{L}\p{M}\p{N}]+/gu)) {
    if (!Gp(e3)) {
      n2.push(e3);
      continue;
    }
    let t3 = 0;
    for (let r2 of e3.matchAll(Wp)) {
      r2.index > t3 && n2.push(e3.slice(t3, r2.index));
      let i2 = r2[0];
      i2.length === 1 && n2.push(i2);
      for (let e4 = 0; e4 + 1 < i2.length; e4++) n2.push(i2.slice(e4, e4 + 2));
      t3 = r2.index + i2.length;
    }
    t3 < e3.length && n2.push(e3.slice(t3));
  }
  for (let e3 of t2.match(/[\p{L}\p{M}\p{N}]+(?:[-–/][\p{L}\p{M}\p{N}]+)+/gu) || []) Gp(e3) || n2.push(e3.replace(/[-–/]/g, ``));
  return n2;
}
var em = (e2) => {
  if (e2.length <= 4 || /\d/.test(e2)) return e2;
  let t2 = e2.replace(/ies$/, `y`).replace(/(ing|ed|es|s|e)$/, ``);
  return t2.length >= 3 ? t2 : e2;
};
function tm(e2, t2, n2) {
  if (Math.abs(e2.length - t2.length) > n2) return n2 + 1;
  let r2 = null, i2 = Array.from({ length: t2.length + 1 }, (e3, t3) => t3);
  for (let a2 = 1; a2 <= e2.length; a2++) {
    let o2 = [a2], s2 = a2;
    for (let n3 = 1; n3 <= t2.length; n3++) {
      let c2 = Math.min(i2[n3] + 1, o2[n3 - 1] + 1, i2[n3 - 1] + (e2[a2 - 1] === t2[n3 - 1] ? 0 : 1));
      r2 && a2 > 1 && n3 > 1 && e2[a2 - 1] === t2[n3 - 2] && e2[a2 - 2] === t2[n3 - 1] && (c2 = Math.min(c2, r2[n3 - 2] + 1)), o2[n3] = c2, s2 = Math.min(s2, c2);
    }
    if (s2 > n2) return n2 + 1;
    r2 = i2, i2 = o2;
  }
  return i2[t2.length];
}
function nm(e2, t2, n2, r2) {
  return e2 === n2 ? 1 : t2 === r2 ? 0.95 : e2.startsWith(n2) ? n2.length < 3 ? 0.6 : 0.85 : r2.length >= 3 && t2.startsWith(r2) ? 0.75 : t2.length >= 6 && r2.length - t2.length <= 3 && r2.startsWith(t2) ? 0.7 : n2.length >= 4 && e2.includes(n2) ? 0.45 : 0;
}
function sm(e2, t2) {
  let n2 = e2.toLowerCase().indexOf(t2.toLowerCase());
  if (n2 < 0) return e2;
  let r2 = e2.lastIndexOf(`. `, n2), i2 = e2.indexOf(`. `, n2 + t2.length);
  return e2.slice(r2 < 0 ? 0 : r2 + 2, i2 < 0 ? e2.length : i2 + 1).trim();
}
function cm(e2) {
  let t2 = [], n2 = /* @__PURE__ */ new Map(), r2 = 0;
  for (let { meta: i3, lesson: a3 } of e2) a3 && (t2.push({ kind: `lesson`, lessonId: a3.id, step: 0, order: r2++, title: a3.title, text: a3.summary, module: i3.module, steps: a3.steps.length, fields: [[a3.title, 10, true], [a3.summary, 4, true], [tr(i3.module.title), 3, true], [a3.goals.map((e3) => e3.text).join(` `), 3, true]] }), a3.steps.forEach((e3, o2) => {
    let s2 = e3.body.join(` `);
    t2.push({ kind: `step`, lessonId: a3.id, step: o2, order: r2++, title: e3.title, text: s2, lesson: a3.title, module: i3.module, chapter: e3.chapter, steps: a3.steps.length, fields: [[e3.title, 8, true], [e3.short, 6, true], [s2, 3, true], [e3.callout, 2, true], [e3.card, 1.5, true], [e3.names, 1, true], [a3.title, 1, false]] });
    for (let [r3, at] of e3.terms) {
      let s3 = $p(r3).map(em).join(` `);
      if (!s3) continue;
      let c3 = n2.get(s3);
      c3 ? c3.lessons.add(a3.id) : n2.set(s3, { term: r3, lessonId: a3.id, step: o2, lesson: a3.title, module: i3.module, sentence: sm(e3.body[at] || ``, r3), lessons: /* @__PURE__ */ new Set([a3.id]) });
    }
  }));
  for (let e3 of n2.values()) t2.push({ kind: `concept`, lessonId: e3.lessonId, step: e3.step, order: r2++, title: lr(e3.term.charAt(0)) + e3.term.slice(1), text: e3.sentence, lesson: e3.lesson, module: e3.module, also: e3.lessons.size - 1, fields: [[e3.term, 10, true], [e3.sentence, 1, false]] });
  let i2 = /* @__PURE__ */ new Map();
  t2.forEach((e3, t3) => {
    e3.titleFold = Zp(e3.title);
    let n3 = /* @__PURE__ */ new Map();
    for (let [t4, r3, i3] of e3.fields) for (let e4 of $p(t4 || ``)) {
      let t5 = n3.get(e4);
      (!t5 || r3 > t5[0] || r3 === t5[0] && i3 && !t5[1]) && n3.set(e4, [r3, i3]);
    }
    for (let [e4, [r3, a3]] of n3) i2.has(e4) || i2.set(e4, []), i2.get(e4).push([t3, r3, a3]);
  });
  let a2 = [...i2.keys()];
  return { docs: t2, post: i2, vocab: a2, stems: a2.map(em), counts: { lessons: t2.filter((e3) => e3.kind === `lesson`).length, steps: t2.filter((e3) => e3.kind === `step`).length, concepts: n2.size } };
}
function lm(e2, t2) {
  let n2 = /* @__PURE__ */ new Map();
  if ([t2, ...Kp[t2] || []].forEach((t3, r2) => {
    let i2 = em(t3), a2 = r2 ? 0.9 : 1;
    e2.vocab.forEach((r3, o2) => {
      let s2 = nm(r3, e2.stems[o2], t3, i2) * a2;
      s2 > (n2.get(r3) || 0) && n2.set(r3, s2);
    });
  }), t2.length >= 5 && ![...n2.values()].some((e3) => e3 >= 0.85)) {
    let r2 = t2.length >= 8 ? 2 : 1;
    for (let i2 of e2.vocab) {
      if (i2.length < t2.length - r2 || n2.get(i2) >= 0.6) continue;
      let e3 = tm(i2, t2, r2);
      e3 > r2 && i2.length > t2.length && (e3 = tm(i2.slice(0, t2.length), t2, r2)), e3 <= r2 && n2.set(i2, e3 === 1 ? 0.6 : 0.45);
    }
  }
  return n2;
}
function um(e2, t2) {
  let n2 = [...new Set($p(t2))], r2 = n2.filter((e3) => !Qp.has(e3));
  if (r2.length && (n2 = r2), !n2.length) return null;
  let i2 = n2.map((t3) => lm(e2, t3)), a2 = /* @__PURE__ */ new Set();
  for (let e3 of i2) for (let t3 of e3.keys()) a2.add(t3);
  let o2 = /* @__PURE__ */ new Map();
  i2.forEach((t3, r3) => {
    for (let [i3, a3] of t3) for (let [t4, s3, c3] of e2.post.get(i3)) {
      let e3 = o2.get(t4);
      e3 || o2.set(t4, e3 = n2.map(() => ({ s: 0, key: false })));
      let i4 = a3 * s3;
      i4 > e3[r3].s && (e3[r3].s = i4), c3 && (e3[r3].key = true);
    }
  });
  let s2 = n2.map(Gp), c2 = s2.filter(Boolean).length, l2 = c2 <= 2 ? c2 : Math.ceil(c2 * 0.6), u2 = Zp(t2).replace(/\s+/g, ` `).trim(), d2 = { lesson: [], concept: [], step: [] };
  for (let [t3, n3] of o2) {
    if (n3.some((e3, t4) => e3.s === 0 && !s2[t4]) || !n3.some((e3) => e3.key) || n3.filter((e3, t4) => s2[t4] && e3.s > 0).length < l2) continue;
    let r3 = e2.docs[t3], i3 = n3.reduce((e3, t4) => e3 + t4.s, 0);
    u2.length > 2 && r3.titleFold.includes(u2) && (i3 += r3.titleFold.startsWith(u2) ? 12 : 8), r3.titleFold === u2 && (i3 += 10), d2[r3.kind].push({ d: r3, score: i3 });
  }
  for (let e3 of Object.values(d2)) e3.sort((e4, t3) => t3.score - e4.score || e4.d.order - t3.d.order);
  return { found: d2, matched: a2 };
}

function searchText({ id, title, summary, goals, steps }) {
  const seen = new Set(), once = (list) => list.filter((t) => typeof t === 'string' && t && !seen.has(t) && seen.add(t)).join(' ');
  return { id, title, summary, goals, steps: steps.map(({ short, title, body, chapter, callout, scene }) => {
    const parts = Object.values(scene.entities), cards = parts.filter((e) => e.type === 'panel');
    return {
      short, title, chapter, body: body.map(clean), callout: clean(callout?.text),
      terms: body.flatMap((p, i) => [...p.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)].map((m) => [clean(m[1]), i])),
      names: once([...parts.flatMap((e) => [...[].concat(e.label), e.sub, ...(e.tags || []).map((t) => t.text)]), ...Object.values(scene.links || {}).map((l) => l.label)]),
      card: once(cards.flatMap((e) => [e.title, ...e.lines.map((l) => l.replace(/^[=!#] /, '').replace(/\*\*/g, '')), ...(e.bars || []).map((b) => `${b.label} ${b.note || ''}`)])),
    };
  }) };
}

let index;
const course = () => (index ||= cm(Object.values(lessons).map((l) => ({ meta: lessonMeta(l.id), lesson: searchText(l) }))));

export const courseList = () => ({ counts: course().counts, lessons: course().docs.filter((d) => d.kind === 'lesson').map((d) => ({ lessonId: d.lessonId, title: d.title, text: d.text, steps: d.steps })) });

export function searchCourse(query) {
  const result = um(course(), query);
  if (!result) return null;
  const kinds = Object.entries(result.found).map(([kind, list]) => [kind, {
    total: list.length, score: list[0]?.score ?? -1,
    top: list.slice(0, MOST[kind]).map(({ d }) => ({ lessonId: d.lessonId, step: d.step, title: d.title, text: kind === 'lesson' ? d.text : om(d.text, result.matched), lesson: d.lesson, chapter: d.chapter, steps: d.steps, also: d.also })),
  }]);
  const shown = JSON.stringify(kinds).toLowerCase();
  return { found: Object.fromEntries(kinds), matched: [...result.matched].filter((w) => Zp(shown).includes(w)) };
}
