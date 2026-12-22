import { folderIcon, icon } from '../lib/icons.js';
import { msg, tr } from '../lib/i18n.js';
import { chapters, courseModules } from '../lib/course.js';
import { lr } from '../lib/draw.js';

export var searchKey = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? `⌘K` : `Ctrl K`;
var Bp = { lesson: 6, concept: 5, step: 25 };
var Vp = [`a an the of to in on for and or is are be how what why when does do with vs versus my it by at as from into that this i`, `el la los las un una unos unas de del al y o u en es son ser que qué como cómo por para con sin se su sus lo le mi cuando cuándo donde dónde`, `os as um uma do da dos das no na nos nas e ou em é são por sem`, `le les une des du d l et est sont qui quoi comment pour par avec sans ce cette`, `il lo gli di della dello è sono che per senza`, `der die das den dem des ein eine einen und oder im ist sind wie was warum für mit ohne von zu zum zur`, `het een en of hoe wat waarom voor met zonder van te zijn`, `w na z do jak co czy dla jest się od po`, `ve veya bir bu ne nasıl neden için ile mi nedir`, `dan atau yang ke dari untuk dengan apa bagaimana adalah ini itu`, `là và của có một những các cho với như thế nào gì`, `ο η το οι τα ένα μια και ή σε του της των για με πώς τι είναι`, `и в на с по что как это для из к о а или не`, `і в на з по що як це для до та або не`, `का की के है और में से को एक क्या कैसे यह`, `في من على إلى و أو ما كيف هو هي هذا هذه عن مع`, `של ה ו ב ל מה איך זה עם על את או`, `و در به از که را با این آن یک برای است چه چرا چگونه چطور یا تا بر هم`];
var Hp = { ł: `l`, ı: `i`, ß: `ss`, đ: `d`, ø: `o`, æ: `ae`, œ: `oe`, ς: `σ`, ى: `ی`, ي: `ی`, ك: `ک`, ة: `ه` };
var Up = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]/u;
var Wp = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー]+/gu;
var Gp = (e2) => Up.test(e2);
var Kp = { db: [`database`], dbs: [`database`], lb: [`balancer`], lbs: [`balancer`], k8s: [`kubernetes`], mq: [`queue`], msg: [`message`], msgs: [`message`], ws: [`websocket`], tx: [`transaction`], txn: [`transaction`], txns: [`transaction`], authn: [`authentication`], authz: [`authorization`], kv: [`keyvalue`], "2pc": [`twophase`], e2e: [`endtoend`], e2ee: [`endtoend`], perf: [`latency`, `performance`], ha: [`availability`], sso: [`single`], wal: [`writeahead`], lsm: [`logstructured`] };
var qp = [msg(`load balancer`), msg(`cache`), msg(`replication`), msg(`consistent hashing`), msg(`rate limit`), msg(`websocket`), msg(`sagas`), msg(`quorum`)];
var Jp = { amp: `&`, lt: `<`, gt: `>`, quot: `"`, apos: `'`, nbsp: ` ` };
var Yp = (e2 = ``) => String(e2).replace(/<sup>[\s\S]*?<\/sup>/gi, ``).replace(/<\/(li|tr)>/gi, ` · `).replace(/<\/(p|td|th|div)>|<br\s*\/?>/gi, ` `).replace(/<[^>]+>/g, ``).replace(/&(#x?[0-9a-f]+|\w+);/gi, (e3, t2) => t2[0] === `#` ? String.fromCodePoint(t2[1] === `x` ? parseInt(t2.slice(2), 16) : +t2.slice(1)) : Jp[t2] ?? e3).replace(/(\s*·\s*)+$/, ``).replace(/\s+/g, ` `).trim();
var Xp = (e2) => e2.replace(/^[=!#] /, ``).replace(/\*\*/g, ``);
var Zp = (e2) => e2.normalize(`NFKD`).replace(/[\u0300-\u036f\u0591-\u05c7\u0640\u064b-\u065f\u0670\u200c]/g, ``).normalize(`NFC`).replace(/[’'‘`]/g, ``).toLowerCase().replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (e3) => String(e3.charCodeAt(0) & 15)).replace(/[łıßđøæœςىيكة]/g, (e3) => Hp[e3]);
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
var rm = (e2) => String(e2).replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`).replace(/"/g, `&quot;`);
function im(e2, t2) {
  let n2 = [];
  if (!t2 || !t2.size) return n2;
  for (let r3 of e2.matchAll(/[\p{L}\p{M}\p{N}’'‘`]+/gu)) t2.has(Zp(r3[0])) && n2.push([r3.index, r3.index + r3[0].length]);
  for (let r3 of t2) if (Gp(r3)) for (let t3 = e2.indexOf(r3); t3 >= 0; t3 = e2.indexOf(r3, t3 + 1)) n2.push([t3, t3 + r3.length]);
  n2.sort((e3, t3) => e3[0] - t3[0]);
  let r2 = [];
  for (let e3 of n2) {
    let t3 = r2[r2.length - 1];
    t3 && e3[0] <= t3[1] ? t3[1] = Math.max(t3[1], e3[1]) : r2.push([...e3]);
  }
  return r2;
}
function am(e2, t2) {
  let n2 = ``, r2 = 0;
  for (let [i2, a2] of im(e2, t2)) n2 += `${rm(e2.slice(r2, i2))}<mark>${rm(e2.slice(i2, a2))}</mark>`, r2 = a2;
  return n2 + rm(e2.slice(r2));
}
function om(e2, t2, n2 = 190) {
  let r2 = im(e2, t2)[0]?.[0] ?? -1;
  if (r2 < 0 || r2 < 60) return e2.length > n2 ? `${e2.slice(0, e2.lastIndexOf(` `, n2))}…` : e2;
  let i2 = e2.lastIndexOf(` `, r2 - 34);
  i2 = i2 < 0 ? 0 : i2 + 1;
  let a2 = e2.lastIndexOf(`. `, r2);
  a2 >= 0 && a2 + 2 > i2 && a2 + 2 <= r2 && (i2 = a2 + 2);
  let o2 = i2 + n2 < e2.length ? e2.lastIndexOf(` `, i2 + n2) : e2.length, s2 = e2.slice(i2, o2).replace(/^[\s·]+/, ``);
  return `${i2 ? `…` : ``}${s2}${o2 < e2.length ? `…` : ``}`;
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
    let s2 = e3.body.map(Yp).join(` `), c2 = Object.values(e3.scene.entities), l2 = c2.filter((e4) => e4.type === `panel`).map((e4) => [e4.title, ...e4.lines.map(Xp), ...(e4.bars || []).map((e5) => `${e5.label} ${e5.note || ``}`)].join(` `)).join(` `), u2 = [...c2.flatMap((e4) => [...Array.isArray(e4.label) ? e4.label : [e4.label], e4.sub, ...(e4.tags || []).map((e5) => e5.text)]), ...Object.values(e3.scene.links || {}).map((e4) => e4.label)].filter((e4) => typeof e4 == `string` && e4).join(` `);
    t2.push({ kind: `step`, lessonId: a3.id, step: o2, order: r2++, title: e3.title, text: s2, lesson: a3.title, module: i3.module, chapter: e3.chapter, steps: a3.steps.length, fields: [[e3.title, 8, true], [e3.short, 6, true], [s2, 3, true], [Yp(e3.callout?.text), 2, true], [(e3.changes || []).map((e4) => e4.replace(/^[+~−-]\s*/, ``)).join(` `), 1.5, true], [l2, 1.5, true], [u2, 1, true], [a3.title, 1, false]] });
    for (let t3 of e3.body) for (let e4 of t3.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)) {
      let r3 = Yp(e4[1]), s3 = $p(r3).map(em).join(` `);
      if (!s3) continue;
      let c3 = n2.get(s3);
      c3 ? c3.lessons.add(a3.id) : n2.set(s3, { term: r3, lessonId: a3.id, step: o2, lesson: a3.title, module: i3.module, sentence: sm(Yp(t3), r3), lessons: /* @__PURE__ */ new Set([a3.id]) });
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
var dm = (e2, t2) => `/${e2}/${t2 + 1}`;
var fm = (e2) => `${e2.num} · ${tr(e2.title)}`;
export function createSearch({ getState: e2, onPick: t2, lessons: n2, prepare: a2 = () => Promise.resolve() }) {
  let c2 = document.createElement(`div`);
  c2.className = `sx`, c2.hidden = true, c2.innerHTML = `
    <div class="sx__backdrop"></div>
    <div class="sx__dialog" role="dialog" aria-modal="true" aria-label="Search the course">
      <div class="sx__bar">
        ${icon(`search`, { size: 19, stroke: 2.2, cls: `sx__glass` })}
        <input class="sx__input" type="text" role="combobox" aria-expanded="true" aria-controls="sx-list" aria-autocomplete="list"
          placeholder="Search lessons, concepts, systems…" spellcheck="false" autocomplete="off" />
        <button class="sx__clear" type="button" aria-label="Clear search" hidden>Clear</button>
        <button class="sx__esc" type="button" aria-label="Close search">esc</button>
      </div>
      <div class="sx__list" id="sx-list" role="listbox" aria-label="Results"></div>
      <div class="sx__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>↵</kbd> open</span>
        <span><kbd>esc</kbd> close</span>
        <span class="sx__count"></span>
      </div>
    </div>`, document.querySelector(`.window`).appendChild(c2);
  let l2 = c2.querySelector(`.sx__input`), u2 = c2.querySelector(`.sx__list`), d2 = c2.querySelector(`.sx__clear`), f2 = c2.querySelector(`.sx__count`), p2 = null, m2 = null, h2 = [], g2 = 0, _2 = false, v2 = 0, y2 = `<kbd class="sx__enter">↵</kbd>`;
  function b2(t3, n3, a3, o2) {
    let { done: s2 } = e2(), c3 = o2 ?? fm(t3.module), l3 = s2.has(t3.lessonId) ? icon(`circleCheck`, { size: 16, stroke: 2, cls: `sx__done` }) : `<span class="sx__steps">${rm(tr(`{n} steps`, { n: t3.steps }))}</span>`;
    return `
      <a class="sx__item" role="option" id="sx-opt-${n3}" data-i="${n3}" href="${dm(t3.lessonId, t3.step)}">
        <span class="sx__icon sx__icon--lesson">${folderIcon(t3.module.color)}</span>
        <span class="sx__main">
          <span class="sx__title">${am(t3.title, a3)}${c3 ? `<span class="sx__meta">${rm(c3)}</span>` : ``}</span>
          <span class="sx__text">${am(t3.text, a3)}</span>
        </span>
        <span class="sx__side">${l3}${y2}</span>
      </a>`;
  }
  function x2(e3, t3, n3) {
    let r2 = `${e3.lesson} · ${tr(`step {n}`, { n: e3.step + 1 })}${e3.also ? ` · ${tr(`+{n} more`, { n: e3.also })}` : ``}`;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t3}" data-i="${t3}" href="${dm(e3.lessonId, e3.step)}">
        <span class="sx__icon sx__icon--concept">${icon(`bookmark`, { size: 15, stroke: 2.1 })}</span>
        <span class="sx__main">
          <span class="sx__title">${am(e3.title, n3)}<span class="sx__meta">${rm(r2)}</span></span>
          <span class="sx__text">${am(om(e3.text, n3), n3)}</span>
        </span>
        <span class="sx__side"><span class="sx__kind">${rm(tr(`Concept`))}</span>${y2}</span>
      </a>`;
  }
  function ee2(e3, t3, n3) {
    let r2 = chapters[e3.chapter] || chapters.insight;
    return `
      <a class="sx__item" role="option" id="sx-opt-${t3}" data-i="${t3}" href="${dm(e3.lessonId, e3.step)}">
        <span class="sx__icon sx__icon--step chapter--${r2.tone}">${e3.step + 1}</span>
        <span class="sx__main">
          <span class="sx__title">${am(e3.title, n3)}<span class="sx__meta">${rm(e3.lesson)} · ${rm(tr(`step {n} of {total}`, { n: e3.step + 1, total: e3.steps }))}</span></span>
          <span class="sx__text">${am(om(e3.text, n3), n3)}</span>
        </span>
        <span class="sx__side"><span class="sx__chip chapter--${r2.tone}">${rm(tr(r2.label))}</span>${y2}</span>
      </a>`;
  }
  let S2 = (e3, t3, n3 = ``) => `<div class="sx__group" role="presentation"><span>${rm(e3)}</span><span>${n3 || t3}</span></div>`;
  function te2() {
    let t3 = l2.value;
    d2.hidden = !t3;
    let n3 = t3.trim() ? um(p2, t3) : null;
    h2 = [];
    let r2 = ``;
    if (n3) {
      let { found: e3, matched: i2 } = n3, a3 = e3.lesson.length + e3.concept.length + e3.step.length, o2 = (t4, n4) => e3[t4].length ? e3[t4][0].score + n4 : -1, s2 = [[`lesson`, tr(`Lessons`), b2, o2(`lesson`, 3)], [`concept`, tr(`Concepts`), x2, o2(`concept`, 1)], [`step`, tr(`Steps`), ee2, o2(`step`, 0)]].sort((e4, t4) => t4[3] - e4[3]);
      for (let [t4, n4, a4] of s2) {
        let o3 = e3[t4];
        if (!o3.length) continue;
        let s3 = o3.slice(0, Bp[t4]);
        r2 += S2(n4, o3.length, o3.length > s3.length ? tr(`top {n} of {total}`, { n: s3.length, total: o3.length }) : ``);
        for (let { d: e4 } of s3) r2 += a4(e4, h2.length, i2), h2.push(e4);
      }
      a3 || (r2 = `
          <div class="sx__empty">
            <div class="sx__empty-title">${rm(tr(`Nothing matches “{q}”`, { q: t3.trim() }))}</div>
            <p>${rm(tr(`Try a single word, or one of these:`))}</p>
            <div class="sx__chips">${qp.map((e4) => tr(e4)).map((e4) => `<button type="button" data-q="${rm(e4)}">${rm(e4)}</button>`).join(``)}</div>
          </div>`), f2.textContent = a3 === 1 ? tr(`1 result`) : tr(`{n} results`, { n: a3 });
    } else {
      let { lessonId: t4, recent: n4, done: i2 } = e2(), a3 = new Map(p2.docs.filter((e3) => e3.kind === `lesson`).map((e3) => [e3.lessonId, e3])), o2 = (e3, t5) => p2.docs.find((n5) => n5.kind === `step` && n5.lessonId === e3 && n5.step === t5), c3 = n4.filter((e3) => e3.lessonId !== t4 && a3.has(e3.lessonId)).slice(0, 4);
      if (c3.length) {
        r2 += S2(tr(`Recent`), c3.length);
        for (let e3 of c3) {
          let t5 = a3.get(e3.lessonId), n5 = o2(e3.lessonId, e3.step), i3 = { ...t5, step: e3.step, text: n5 ? tr(`Continue at step {n}: {title}`, { n: e3.step + 1, title: n5.title }) : t5.text };
          r2 += b2(i3, h2.length, null, fm(t5.module)), h2.push(i3);
        }
      }
      for (let e3 of courseModules) {
        let t5 = e3.lessons.map((e4) => a3.get(e4.id)).filter(Boolean);
        if (t5.length) {
          r2 += S2(fm(e3), t5.length, tr(`{n}/{total} done`, { n: t5.filter((e4) => i2.has(e4.lessonId)).length, total: t5.length }));
          for (let e4 of t5) r2 += b2(e4, h2.length, null, ``), h2.push(e4);
        }
      }
      f2.textContent = tr(`{lessons} lessons · {steps} steps · {concepts} concepts`, p2.counts);
    }
    u2.innerHTML = r2, u2.scrollTop = 0, ne2(0, false);
  }
  function ne2(e3, t3 = true) {
    if (!h2.length) {
      g2 = -1, l2.removeAttribute(`aria-activedescendant`);
      return;
    }
    g2 = (e3 + h2.length) % h2.length;
    let n3 = u2.querySelector(`.sx__item.is-sel`);
    n3?.classList.remove(`is-sel`), n3?.setAttribute(`aria-selected`, `false`);
    let r2 = u2.querySelector(`#sx-opt-${g2}`);
    if (r2 && (r2.classList.add(`is-sel`), r2.setAttribute(`aria-selected`, `true`), l2.setAttribute(`aria-activedescendant`, r2.id), t3)) {
      let e4 = r2.previousElementSibling;
      (e4 && e4.classList.contains(`sx__group`) ? e4 : r2).scrollIntoView({ block: `nearest` }), e4 && e4.classList.contains(`sx__group`) && r2.scrollIntoView({ block: `nearest` });
    }
  }
  function re2(e3) {
    let n3 = h2[e3];
    if (!n3) return;
    let r2 = dm(n3.lessonId, n3.step);
    ae2(), t2(r2);
  }
  function ie2(e3 = ``) {
    if (_2) l2.select();
    else {
      if (_2 = true, clearTimeout(v2), c2.hidden = false, l2.value = e3, p2) te2();
      else if (u2.innerHTML = `<div class="sx__empty"><p>${rm(tr(`Loading…`))}</p></div>`, !m2) {
        let e4 = m2 = a2().then(() => {
          m2 === e4 && (m2 = null, p2 = cm(n2()), _2 && te2());
        });
      }
      c2.offsetWidth, c2.classList.add(`is-open`), l2.focus();
    }
  }
  function ae2() {
    _2 && (_2 = false, c2.classList.remove(`is-open`), l2.blur(), v2 = setTimeout(() => {
      c2.hidden = true;
    }, 170));
  }
  l2.addEventListener(`input`, () => p2 && te2()), l2.addEventListener(`keydown`, (e3) => {
    if (e3.key === `ArrowDown` || e3.key === `Tab` && !e3.shiftKey || e3.ctrlKey && e3.key === `n`) ne2(g2 + 1);
    else if (e3.key === `ArrowUp` || e3.key === `Tab` && e3.shiftKey || e3.ctrlKey && e3.key === `p`) ne2(g2 - 1);
    else if (e3.key === `PageDown`) ne2(Math.min(h2.length - 1, g2 + 6));
    else if (e3.key === `PageUp`) ne2(Math.max(0, g2 - 6));
    else if (e3.key === `Enter`) re2(g2);
    else if (e3.key === `Escape`) ae2();
    else return;
    e3.preventDefault(), e3.stopPropagation();
  }), d2.addEventListener(`click`, () => {
    l2.value = ``, te2(), l2.focus();
  }), c2.querySelector(`.sx__dialog`).addEventListener(`mousedown`, (e3) => {
    e3.target !== l2 && e3.preventDefault();
  }), u2.addEventListener(`click`, (e3) => {
    let t3 = e3.target.closest(`[data-q]`);
    if (t3) {
      l2.value = t3.dataset.q, te2();
      return;
    }
    let n3 = e3.target.closest(`.sx__item`);
    n3 && (e3.metaKey || e3.ctrlKey || e3.shiftKey || e3.button !== 0 || (e3.preventDefault(), re2(+n3.dataset.i)));
  }), u2.addEventListener(`mousemove`, (e3) => {
    let t3 = e3.target.closest(`.sx__item`);
    t3 && +t3.dataset.i !== g2 && ne2(+t3.dataset.i, false);
  }), c2.querySelector(`.sx__backdrop`).addEventListener(`mousedown`, ae2), c2.querySelector(`.sx__esc`).addEventListener(`click`, ae2), window.addEventListener(`keydown`, (e3) => {
    (e3.metaKey || e3.ctrlKey) && !e3.altKey && e3.key.toLowerCase() === `k` ? (e3.preventDefault(), e3.stopPropagation(), _2 ? ae2() : ie2()) : _2 ? (e3.key === `Escape` && (e3.preventDefault(), ae2()), e3.target !== l2 && e3.stopPropagation()) : e3.key !== `/` || e3.metaKey || e3.ctrlKey || e3.altKey || e3.target.closest(`input, textarea, [contenteditable]`) || (e3.preventDefault(), ie2());
  }, true);
  function C2() {
    p2 = null, m2 = null, oe2();
  }
  function oe2() {
    c2.querySelector(`.sx__dialog`).setAttribute(`aria-label`, tr(`Search the course`)), l2.placeholder = tr(`Search lessons, concepts, systems…`), d2.textContent = tr(`Clear`), d2.setAttribute(`aria-label`, tr(`Clear search`)), c2.querySelector(`.sx__esc`).setAttribute(`aria-label`, tr(`Close search`)), u2.setAttribute(`aria-label`, tr(`Results`));
    let e3 = c2.querySelectorAll(`.sx__foot > span:not(.sx__count)`);
    e3[0].lastChild.textContent = ` ${tr(`move`)}`, e3[1].lastChild.textContent = ` ${tr(`open`)}`, e3[2].lastChild.textContent = ` ${tr(`close`)}`;
  }
  return oe2(), { open: ie2, close: ae2, isOpen: () => _2, reset: C2 };
}
