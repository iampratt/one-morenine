import { tr as l } from '../lib/i18n.js';
import { lessonMeta as ne } from '../lib/course.js';
import { icon as n } from '../lib/icons.js';
import { env, refs as ee } from './env.js';
import { freshen as ie, swap as re } from '../lib/motion.js';
const o = () => 'en', Xt = {}, Zt = [];
let Q = null, Z = null, en = [];
const X = (sel) => env.one(sel);

var Qt = (e2) => String(e2).replace(/[&<>"]/g, (e3) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e3]);
var $t = (e2) => String(e2).replace(/<[^>]+>/g, ``);
function tn(e2, t2) {
  let [r2, i2] = e2.split(`/`), a2 = t2 || `${l(ne(r2).title)} · ${i2}`, s2 = `${l(ne(r2).title)} · ${l(`step {n}`, { n: i2 })}`;
  return `<a class="see" href="/${r2}/${i2}" title="${Qt(o() === `en` ? `${s2}: ${$t(ee[r2].steps[i2 - 1].title)}` : s2)}">${n(`play`, { size: 8, stroke: 2.5 })}${a2}</a>`;
}
function nn(e2) {
  let t2 = Xt[e2.id], r2 = t2 || e2, i2 = `
    <div class="bp-tile__top"><span class="tile tile--${r2.tone}">${n(r2.icon, { size: 15, stroke: 2 })}</span><span class="bp-tile__title">${l(r2.title)}</span></div>
    <div class="bp-tile__blurb">${l(r2.blurb)}</div>
    <div class="bp-tile__foot">
      ${t2 ? `<span class="bp-tile__range">${t2.stages.map((e3, n2) => `<i${n2 === 0 || n2 === t2.stages.length - 1 ? ` class="is-end"` : ``}></i>`).join(``)}</span>
             <span class="bp-tile__meta">${l(`{from} to {to} {unit} · {n} stages`, { from: t2.stages[0].users, to: t2.stages[t2.stages.length - 1].users, unit: l(t2.scale.unit), n: t2.stages.length })}</span>
             ${n(`arrowRight`, { size: 15, stroke: 2.2 })}` : `<span></span><em class="soon">${l(`soon`)}</em>`}
    </div>`;
  return t2 ? `<a class="card bp-tile" href="/blueprints/${e2.id}">${i2}</a>` : `<div class="card bp-tile is-soon">${i2}</div>`;
}
function rn() {
  return `<div class="pg">
    <header class="pg__head">
      <div>
        <div class="pg__crumb">${l(`Blueprints`)}</div>
        <h1 class="pg__title">${l(`Whole systems, at every size`)}</h1>
        <p class="pg__sub">${l(`Reference architectures for common products, from the first hundred users to ten million. Move the slider and the diagram grows: what to add at each size, why, and what can wait.`)}</p>
      </div>
    </header>
    <div class="bp-grid">${Zt.map(nn).join(``)}</div>
  </div>`;
}
function an(e2) {
  return `<div class="bp">
    <header class="bp__head">
      <div>
        <a class="pg__back" href="/blueprints">${n(`arrowLeft`, { size: 14, stroke: 2.2 })}${l(`Blueprints`)}</a>
        <h1 class="bp__title"><span class="tile tile--${e2.tone}">${n(e2.icon, { size: 15, stroke: 2 })}</span>${e2.title}<span class="bp__example">${e2.example}</span></h1>
      </div>
      <div class="pg__tags">${e2.traits.map((e3) => `<span class="tag tag--sand">${e3}</span>`).join(``)}</div>
    </header>
    <div class="bp__body">
      <div class="bp__main">
        <div class="bp__stage" id="bp-stage"></div>
        <div class="card bp-scale" id="bp-scale"></div>
      </div>
      <aside class="card bp__panel" id="bp-panel"><div class="bp__scroll" id="bp-scroll"></div><div class="bp__inspect" id="bp-inspect"></div><div class="bp__nav" id="bp-nav"></div></aside>
    </div>
  </div>`;
}
function on(e2) {
  let t2 = e2.stages.length - 1;
  return `
    <span class="bp-scale__cap">${n(e2.scale.icon, { size: 14, stroke: 2 })}${e2.scale.label}</span>
    <div class="bp-scale__track" id="bp-track">
      <div class="bp-scale__rail"><span id="bp-fill"></span></div>
      ${e2.stages.map((e3, n2) => `<button class="bp-scale__stop" type="button" data-stage="${n2}" style="inset-inline-start:${n2 / t2 * 100}%" title="${Qt(`${e3.size}: ${$t(e3.title)}`)}"><i></i><span>${e3.users}</span></button>`).join(``)}
    </div>
    <div class="bp-scale__nav">
      <button class="bp-scale__btn" id="bp-prev" type="button" aria-label="${l(`Smaller`)}" title="${l(`Smaller`)} (←)">${n(`arrowLeft`, { size: 15, stroke: 2.2 })}</button>
      <button class="bp-scale__btn" id="bp-next" type="button" aria-label="${l(`Larger`)}" title="${l(`Larger`)} (→)">${n(`arrowRight`, { size: 15, stroke: 2.2 })}</button>
    </div>`;
}
function sn() {
  let { bp: e2, i: t2 } = Q, n2 = e2.stages.length - 1;
  X(`#bp-fill`).style.width = `${t2 / n2 * 100}%`;
  for (let e3 of env.all(`.bp-scale__stop`)) {
    let n3 = +e3.dataset.stage;
    e3.classList.toggle(`is-past`, n3 < t2), e3.classList.toggle(`is-now`, n3 === t2), n3 === t2 ? e3.setAttribute(`aria-current`, `step`) : e3.removeAttribute(`aria-current`);
  }
  X(`#bp-prev`).disabled = t2 === 0, X(`#bp-next`).disabled = t2 === n2;
}
function cn(e2) {
  let { bp: t2, i: r2 } = Q, i2 = X(`#hud`);
  i2.children.length || (i2.innerHTML = t2.gauges.map((e3) => `<div class="chip" data-k="${e3.key}" data-level="none"><span class="chip__label">${n(e3.icon, { size: 12, stroke: 2 })}${e3.label}</span><span class="chip__value"></span></div>`).join(``));
  for (let n2 of t2.gauges) {
    let a2 = i2.querySelector(`[data-k="${n2.key}"]`), o2 = a2.querySelector(`.chip__value`), s2 = t2.stages[r2].values[n2.key];
    o2.textContent !== s2 && (o2.textContent = s2, e2 && (a2.classList.remove(`is-changed`), a2.offsetWidth, a2.classList.add(`is-changed`)));
  }
}
var ln = (e2, t2) => t2.name || e2.parts[t2.part].name;
function un() {
  let { bp: e2, i: t2 } = Q, r2 = e2.stages[t2], i2 = e2.stages.length - 1;
  return `
      <div class="eyebrow">${l(`Stage {n} of {total}`, { n: t2 + 1, total: e2.stages.length })} <span>·</span> ${r2.size}</div>
      <h2 class="bp__h2">${r2.title}</h2>
      <div class="bp__story">${r2.story.map((e3) => `<p>${e3}</p>`).join(``)}</div>

      <h3 class="bp__h3 bp__h3--add">${n(`sparkles`, { size: 13, stroke: 2.2 })}${l(t2 === 0 ? `What you run` : `New at this size`)}</h3>
      <ul class="bp-adds">
        ${r2.adds.map((t3) => `<li class="bp-add" data-part="${t3.part}" role="button" tabindex="0">
              <span class="tile tile--green">${n(e2.parts[t3.part].icon, { size: 14, stroke: 2 })}</span>
              <div class="bp-add__text">
                <div class="bp-add__head"><b>${ln(e2, t3)}</b>${tn(t3.see)}</div>
                <span>${t3.why}</span>
              </div>
            </li>`).join(``)}
      </ul>

      <h3 class="bp__h3">${n(`hourglass`, { size: 13, stroke: 2.2 })}${l(`Not yet`)}</h3>
      <ul class="bp-skip">${r2.skip.map((e3) => `<li>${n(`close`, { size: 12, stroke: 2.8 })}<span><b>${e3.name}.</b> ${e3.why}</span></li>`).join(``)}</ul>

      <div class="bp-next">
        <div class="bp-next__title">${n(`trendingUp`, { size: 14, stroke: 2.2 })}${l(t2 === i2 ? `After this` : `Time to grow when`)}</div>
        ${t2 === i2 ? r2.next.map((e3) => `<p>${e3}</p>`).join(``) : `<ul>${r2.next.map((e3) => `<li>${e3}</li>`).join(``)}</ul>`}
      </div>

      <h3 class="bp__h3">${n(`listChecks`, { size: 13, stroke: 2.2 })}${l(`Also, at this size`)}</h3>
      <ul class="bp-also">${r2.also.map((e3) => `<li>${n(`check`, { size: 12, stroke: 2.8 })}<span>${e3.text} ${tn(e3.see)}</span></li>`).join(``)}</ul>
      <p class="bp__assume">${e2.assumes}</p>`;
}
function dn() {
  let { bp: e2, i: t2 } = Q, r2 = e2.stages[t2 - 1], i2 = e2.stages[t2 + 1];
  return `
      <button class="btn-ghost" id="bp-back" type="button" ${r2 ? `` : `disabled`}>${n(`arrowLeft`, { size: 15, stroke: 2.2 })}${r2 ? r2.users : l(`Smaller`)}</button>
      ${i2 ? `<button class="btn-pop bp__grow" id="bp-fwd" type="button">${l(`Grow to {size}`, { size: i2.size })}${n(`arrowRight`, { size: 15, stroke: 2.2 })}</button>` : `<a class="btn-ghost bp__grow" href="/blueprints">${l(`All blueprints`)}${n(`arrowRight`, { size: 15, stroke: 2.2 })}</a>`}`;
}
function fn() {
  let { bp: e2, i: t2, picked: r2, since: i2 } = Q, a2 = r2 && e2.parts[r2];
  if (!a2) return `<p class="bp__hint">${n(`target`, { size: 13, stroke: 2 })}${l(`Click any part of the diagram to see what it does.`)}</p>`;
  let o2 = e2.stages[i2[r2]];
  return `<div class="bp-part">
    <div class="bp-part__head">
      <span class="tile">${n(a2.icon, { size: 14, stroke: 2 })}</span>
      <b>${a2.name}</b>
      <span class="bp-part__since">${i2[r2] === t2 ? l(`new at this size`) : l(`here since {size}`, { size: o2.size })}</span>
      <button class="bp-part__close" id="bp-unpick" type="button" aria-label="${l(`Close`)}">${n(`close`, { size: 13, stroke: 2.4 })}</button>
    </div>
    <p>${a2.what}</p>
    ${tn(a2.see, `${l(ne(a2.see.split(`/`)[0]).title)} · ${l(`step {n}`, { n: a2.see.split(`/`)[1] })}`)}
  </div>`;
}
function pn() {
  re(X(`#bp-inspect`), fn(), 0);
  for (let e2 of env.all(`#bp-scroll .bp-add`)) e2.classList.toggle(`is-picked`, e2.dataset.part === Q.picked);
}
function mn(e2) {
  Q.bp.parts[e2] && Q.bp.stages[Q.i].scene.entities[e2] && (Q.picked = Q.picked === e2 ? null : e2, Q.picked && Q.stage.spotlight(e2), pn());
}
function $(e2, { first: t2 = false } = {}) {
  let { bp: n2, stage: r2 } = Q;
  if (e2 = Math.max(0, Math.min(n2.stages.length - 1, e2)), !t2 && e2 === Q.i) return;
  let i2 = t2 ? 0 : Math.sign(e2 - Q.i);
  Q.i = e2;
  let a2 = n2.stages[e2].scene;
  Q.picked && !a2.entities[Q.picked] && (Q.picked = null), r2.goTo(a2), cn(!t2), sn(), re(X(`#bp-scroll`), un(), i2), X(`#bp-nav`).innerHTML = dn(), pn();
  let o2 = `/blueprints/${n2.id}/${e2 + 1}`;
  env.replaceUrl(o2);
}
function hn() {
  if (document.documentElement.dataset.layout !== `stack`) return;
  let e2 = X(`.topbar`).offsetHeight, t2 = X(`#bp-stage`).getBoundingClientRect().top;
  if (t2 >= e2) return;
  let n2 = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
  window.scrollTo({ top: window.scrollY + t2 - e2 - 10, behavior: n2 ? `auto` : `smooth` });
}
function gn(e2, t2) {
  let n2 = {};
  e2.stages.forEach((t3, r3) => {
    for (let i3 of Object.keys(t3.scene.entities)) e2.parts[i3] && n2[i3] == null && (n2[i3] = r3);
  });
  let r2 = Z.borrowStage(X(`#bp-stage`), { replay() {
    let e3 = r2.scene;
    r2.clear(), r2.goTo(e3);
  } });
  Q = { bp: e2, i: -1, picked: null, stage: r2, since: n2 }, X(`#legend`).innerHTML = Z.legend(e2.legend), X(`#bp-scale`).innerHTML = on(e2), r2.frame(e2.stages.map((e3) => e3.scene)), $(t2, { first: true }), ie(X(`#hud`)), ie(X(`#legend`));
  let i2 = X(`#canvas`), a2 = (e3) => {
    let t3 = e3.target.closest(`[data-id]`)?.dataset.id;
    t3 && mn(t3);
  };
  i2.classList.add(`is-inspect`), i2.addEventListener(`click`, a2), en.push(() => {
    i2.classList.remove(`is-inspect`), i2.removeEventListener(`click`, a2);
  });
  let o2 = X(`#bp-track`), s2 = (t3) => {
    let n3 = o2.getBoundingClientRect(), r3 = (t3.clientX - n3.left) / n3.width;
    return getComputedStyle(o2).direction === `rtl` && (r3 = 1 - r3), Math.round(Math.max(0, Math.min(1, r3)) * (e2.stages.length - 1));
  }, c2 = false;
  o2.addEventListener(`pointerdown`, (e3) => {
    e3.button || (c2 = true, o2.setPointerCapture(e3.pointerId), o2.classList.add(`is-dragging`), $(s2(e3)));
  }), o2.addEventListener(`pointermove`, (e3) => c2 && $(s2(e3)));
  let ee2 = () => {
    c2 = false, o2.classList.remove(`is-dragging`);
  };
  o2.addEventListener(`pointerup`, ee2), o2.addEventListener(`pointercancel`, ee2);
  let l2 = (e3) => {
    if (e3.target.closest(`a`)) return;
    let t3 = e3.target.closest(`[data-stage]`), n3 = e3.target.closest(`[data-part]`);
    t3 ? $(+t3.dataset.stage) : n3 ? (mn(n3.dataset.part), Q.picked && hn()) : e3.target.closest(`#bp-prev, #bp-next`) ? $(Q.i + (e3.target.closest(`#bp-prev`) ? -1 : 1)) : e3.target.closest(`#bp-back, #bp-fwd`) ? ($(Q.i + (e3.target.closest(`#bp-back`) ? -1 : 1)), hn()) : e3.target.closest(`#bp-unpick`) && mn(Q.picked);
  };
  Z.page.addEventListener(`click`, l2), en.push(() => Z.page.removeEventListener(`click`, l2));
  let te2 = (t3) => {
    if (t3.ctrlKey || t3.metaKey || t3.altKey || t3.target.closest(`input, textarea, [role="dialog"], [role="menu"]`)) return;
    let n3 = document.documentElement.dir === `rtl`;
    if (t3.key === `ArrowRight` || t3.key === `ArrowLeft`) $(Q.i + (t3.key === `ArrowRight` === n3 ? -1 : 1));
    else if (t3.key === `Home`) $(0);
    else if (t3.key === `End`) $(e2.stages.length - 1);
    else if (/^[1-9]$/.test(t3.key) && +t3.key <= e2.stages.length) $(t3.key - 1);
    else if (t3.key === `Escape` && Q.picked) mn(Q.picked);
    else if ((t3.key === `Enter` || t3.key === ` `) && t3.target.closest?.(`.bp-add`)) mn(t3.target.closest(`.bp-add`).dataset.part);
    else return;
    t3.preventDefault();
  };
  env.on(`keydown`, te2), en.push(() => env.off(`keydown`, te2));
}
function _n() {
  for (let e2 of en) e2();
  en = [], Q = null, Z?.returnStage();
}
var vn = (e2, t2) => Math.max(0, Math.min(e2.stages.length - 1, (parseInt(t2, 10) || 1) - 1));
function bn(t2, n2, r2) {
  Z = t2;
  let i2 = t2.item || null;
  return i2 && Q?.bp === i2 && X(`#bp-panel`) ? ($(vn(i2, r2)), `${i2.title} · ${l(`Blueprints`)}`) : (_n(), i2 ? (Z.page.innerHTML = an(i2), gn(i2, vn(i2, r2)), `${i2.title} · ${l(`Blueprints`)}`) : (Z.page.innerHTML = rn(), null));
}
function xn() {
  _n();
}
export { bn as show, xn as hide, rn as listHtml, Xt as all, Zt as index };
