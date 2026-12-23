import { folderIcon, icon } from '../lib/icons.js';
import { msg, tr } from '../lib/i18n.js';
import { chapters, courseModules, lessonMeta } from '../lib/course.js';
import { am, rm } from './search-text.js';


export var searchKey = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? `⌘K` : `Ctrl K`;
var qp = [msg(`load balancer`), msg(`cache`), msg(`replication`), msg(`consistent hashing`), msg(`rate limit`), msg(`websocket`), msg(`sagas`), msg(`quorum`)];
var dm = (e2, t2) => `/${e2}/${t2 + 1}`;
var fm = (e2) => `${e2.num} · ${tr(e2.title)}`;
export function createSearch({ getState: e2, onPick: t2, start: p2, find: a2, onOpen }) {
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
  let l2 = c2.querySelector(`.sx__input`), u2 = c2.querySelector(`.sx__list`), d2 = c2.querySelector(`.sx__clear`), f2 = c2.querySelector(`.sx__count`), m2 = null, ask = 0, timer = 0, enter = false, h2 = [], g2 = 0, _2 = false, v2 = 0, y2 = `<kbd class="sx__enter">↵</kbd>`;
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
          <span class="sx__text">${am(e3.text, n3)}</span>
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
          <span class="sx__text">${am(e3.text, n3)}</span>
        </span>
        <span class="sx__side"><span class="sx__chip chapter--${r2.tone}">${rm(tr(r2.label))}</span>${y2}</span>
      </a>`;
  }
  let S2 = (e3, t3, n3 = ``) => `<div class="sx__group" role="presentation"><span>${rm(e3)}</span><span>${n3 || t3}</span></div>`;
  function te2() {
    let t3 = l2.value;
    d2.hidden = !t3;
    let n3 = t3.trim() ? m2 : null;
    h2 = [];
    let r2 = ``;
    if (n3) {
      let { found: e3, matched: i2 } = n3, a3 = e3.lesson.total + e3.concept.total + e3.step.total, o2 = (t4, n4) => e3[t4].total ? e3[t4].score + n4 : -1, s2 = [[`lesson`, tr(`Lessons`), b2, o2(`lesson`, 3)], [`concept`, tr(`Concepts`), x2, o2(`concept`, 1)], [`step`, tr(`Steps`), ee2, o2(`step`, 0)]].sort((e4, t4) => t4[3] - e4[3]);
      for (let [t4, n4, a4] of s2) {
        let o3 = e3[t4];
        if (!o3.total) continue;
        let s3 = o3.top;
        r2 += S2(n4, o3.total, o3.total > s3.length ? tr(`top {n} of {total}`, { n: s3.length, total: o3.total }) : ``);
        for (let e4 of s3) r2 += a4(e4, h2.length, i2), h2.push(e4);
      }
      a3 || (r2 = `
          <div class="sx__empty">
            <div class="sx__empty-title">${rm(tr(`Nothing matches “{q}”`, { q: t3.trim() }))}</div>
            <p>${rm(tr(`Try a single word, or one of these:`))}</p>
            <div class="sx__chips">${qp.map((e4) => tr(e4)).map((e4) => `<button type="button" data-q="${rm(e4)}">${rm(e4)}</button>`).join(``)}</div>
          </div>`), f2.textContent = a3 === 1 ? tr(`1 result`) : tr(`{n} results`, { n: a3 });
    } else {
      let { lessonId: t4, recent: n4, done: i2 } = e2(), a3 = new Map(p2.lessons.map((e3) => [e3.lessonId, { ...e3, step: 0, module: lessonMeta(e3.lessonId).module }])), c3 = n4.filter((e3) => e3.lessonId !== t4 && a3.has(e3.lessonId)).slice(0, 4);
      if (c3.length) {
        r2 += S2(tr(`Recent`), c3.length);
        for (let e3 of c3) {
          let t5 = a3.get(e3.lessonId), i3 = { ...t5, step: e3.step, text: tr(`Continue at step {n}`, { n: e3.step + 1 }) };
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
  // Asks the server for the matches. An answer that is older than the text in the box is not used.
  function look() {
    let turn = ++ask, q = l2.value.trim();
    clearTimeout(timer), enter = false;
    if (!q) return m2 = null, te2();
    d2.hidden = false, f2.textContent = tr(`Searching…`);
    timer = setTimeout(async () => {
      let answer = null;
      try { answer = await a2(q); } catch { answer = `error`; }
      if (turn !== ask) return;
      ask = turn, timer = 0;
      if (answer === `error`) {
        h2 = [], g2 = -1, f2.textContent = ``, u2.innerHTML = `<div class="sx__empty"><div class="sx__empty-title">${rm(tr(`The search needs a connection`))}</div><p>${rm(tr(`Check your connection, then try again.`))}</p></div>`;
        return;
      }
      m2 = answer && { found: answer.found, matched: new Set(answer.matched) };
      for (let kind of Object.values(m2?.found || {})) for (let d of kind.top) d.module = lessonMeta(d.lessonId).module;
      te2(), enter && re2(g2);
    }, 130);
  }
  function ie2(e3 = ``) {
    if (_2) l2.select();
    else {
      onOpen(), _2 = true, clearTimeout(v2), c2.hidden = false, l2.value = e3, look();
      c2.offsetWidth, c2.classList.add(`is-open`), l2.focus();
    }
  }
  function ae2() {
    _2 && (_2 = false, c2.classList.remove(`is-open`), l2.blur(), v2 = setTimeout(() => {
      c2.hidden = true;
    }, 170));
  }
  l2.addEventListener(`input`, look), l2.addEventListener(`keydown`, (e3) => {
    if (e3.key === `ArrowDown` || e3.key === `Tab` && !e3.shiftKey || e3.ctrlKey && e3.key === `n`) ne2(g2 + 1);
    else if (e3.key === `ArrowUp` || e3.key === `Tab` && e3.shiftKey || e3.ctrlKey && e3.key === `p`) ne2(g2 - 1);
    else if (e3.key === `PageDown`) ne2(Math.min(h2.length - 1, g2 + 6));
    else if (e3.key === `PageUp`) ne2(Math.max(0, g2 - 6));
    else if (e3.key === `Enter`) timer ? enter = true : re2(g2);
    else if (e3.key === `Escape`) ae2();
    else return;
    e3.preventDefault(), e3.stopPropagation();
  }), d2.addEventListener(`click`, () => {
    l2.value = ``, look(), l2.focus();
  }), c2.querySelector(`.sx__dialog`).addEventListener(`mousedown`, (e3) => {
    e3.target !== l2 && e3.preventDefault();
  }), u2.addEventListener(`click`, (e3) => {
    let t3 = e3.target.closest(`[data-q]`);
    if (t3) {
      l2.value = t3.dataset.q, look();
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
  function oe2() {
    c2.querySelector(`.sx__dialog`).setAttribute(`aria-label`, tr(`Search the course`)), l2.placeholder = tr(`Search lessons, concepts, systems…`), d2.textContent = tr(`Clear`), d2.setAttribute(`aria-label`, tr(`Clear search`)), c2.querySelector(`.sx__esc`).setAttribute(`aria-label`, tr(`Close search`)), u2.setAttribute(`aria-label`, tr(`Results`));
    let e3 = c2.querySelectorAll(`.sx__foot > span:not(.sx__count)`);
    e3[0].lastChild.textContent = ` ${tr(`move`)}`, e3[1].lastChild.textContent = ` ${tr(`open`)}`, e3[2].lastChild.textContent = ` ${tr(`close`)}`;
  }
  return oe2(), { open: ie2, close: ae2, isOpen: () => _2 };
}
