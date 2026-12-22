import { tr as f } from '../lib/i18n.js';
import { lessonMeta as m, courseModules as n } from '../lib/course.js';
import { icon as i } from '../lib/icons.js';
import { rounds, roundNumber as N } from '../content/drills.js';
import { env, rand, refs as d } from './env.js';
import { freshen as g, growFrom as ee, swap as h } from '../lib/motion.js';
const s = () => 'en', G = [];
let K = null, q = [], Q = null;
const Z = (sel) => env.one(sel);
const yn = (id) => G.findIndex((e) => e.id === id), bn = (e) => e.next;

// Keeps the quiz questions that were missed, for the review list. A right answer removes the question.
function noteAnswer(ex, question, picked) {
  const q = question.q.replace(/<[^>]+>/g, ``), key = `${ex}:${q.length}:${q.slice(0, 40)}`, { [key]: old, ...rest } = K.store.get(`missed`, {});
  K.store.set(`missed`, picked === question.answer ? rest : { ...rest, [key]: { ex, q } });
}


var on = { incident: { title: `Fix the incident`, icon: `siren`, tone: `red`, about: `Something is on fire. Pick a fix and watch what it does to the system.` }, spot: { title: `Spot the weak point`, icon: `target`, tone: `amber`, about: `The diagram is the question: click the part that gives way.` }, drill: { title: `Do the math`, icon: `sigma`, tone: `blue`, about: `Quick sums and estimates, with new numbers every round.` }, quiz: { title: `Quick check`, icon: `listChecks`, tone: `green`, about: `A few questions on one module, with the reason behind each answer.` } };
var sn = (e2) => String(e2).replace(/[&<>"]/g, (e3) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;` })[e3]);
var cn = (e2) => String(e2).replace(/<[^>]+>/g, ``);
var ln = { beginner: `Beginner`, intermediate: `Intermediate`, advanced: `Advanced` };
var un = [`A`, `B`, `C`, `D`, `E`, `F`];
function dn(e2) {
  let t2 = [...Array(e2).keys()];
  for (let n2 = e2 - 1; n2 > 0; n2--) {
    let e3 = Math.floor(rand() * (n2 + 1));
    [t2[n2], t2[e3]] = [t2[e3], t2[n2]];
  }
  return t2;
}
var fn = { best: `check`, ok: `scale`, bad: `close` };
var J = () => K.store.get(`practice`, {});
function pn(e2, t2) {
  let n2 = J();
  n2[e2] = { ...n2[e2], ...t2 }, K.store.set(`practice`, n2);
}
function mn(e2, t2) {
  let n2 = `${f(m(e2).title)} · ${f(`step {n}`, { n: t2 })}`;
  return s() === `en` ? `${n2}: ${cn(d[e2].steps[t2 - 1].title)}` : n2;
}
function Y(e2, t2) {
  let [n2, r2] = e2.split(`/`), a2 = t2 || `${f(m(n2).title)} · ${f(`step {n}`, { n: r2 })}`;
  return `<a class="see" href="/${n2}/${r2}" title="${sn(mn(n2, r2))}">${i(`play`, { size: 8, stroke: 2.5 })}${a2}</a>`;
}
function hn(e2) {
  if (e2.lesson) return { label: f(m(e2.lesson).title), href: `/${e2.lesson}/1` };
  let t2 = n.find((t3) => t3.id === e2.module);
  return { label: f(t2.title), href: `/${t2.lessons[0].id}/1` };
}
function gn(e2, t2) {
  return t2 ? e2.kind === `drill` || e2.kind === `quiz` ? t2.best == null ? `` : `<span class="pr-card__status${t2.best === t2.of ? ` is-done` : ``}">${i(`check`, { size: 11, stroke: 3 })}${f(`Best: {n} of {total}`, { n: t2.best, total: t2.of })}</span>` : t2.done ? `<span class="pr-card__status is-done">${i(`check`, { size: 11, stroke: 3 })}${f(`Solved`)}</span>` : `` : ``;
}
function _n(e2) {
  let t2 = hn(e2);
  return `<a class="card pr-card" data-ex="${e2.id}" data-kind="${e2.kind}" href="/practice/${e2.id}">
    <div class="pr-card__title">${f(e2.title)}</div>
    <div class="pr-card__blurb">${f(e2.blurb)}</div>
    <div class="pr-card__foot">
      <span class="pr-card__meta">${t2.label} · ${f(ln[e2.level])} · ${f(`{n} min`, { n: e2.minutes })}</span>
      ${gn(e2, J()[e2.id])}
      ${i(`arrowRight`, { size: 15, stroke: 2.2 })}
    </div>
  </a>`;
}
function vn() {
  let e2 = J(), t2 = G.filter((t3) => e2[t3.id]?.done).length;
  return `<div class="pg pr">
    <header class="pg__head">
      <div>
        <div class="pg__crumb">${f(`Practice`)}</div>
        <h1 class="pg__title">${f(`Put it to work`)}</h1>
        <p class="pg__sub">${f(`Short exercises on what the lessons taught: a few minutes each, on the same diagrams. Your results are kept in this browser.`)}</p>
      </div>
      <div class="pg__tags">
        <span class="tag tag--mint">${i(`check`, { size: 12, stroke: 2.6 })}${f(`{n} of {total} done`, { n: t2, total: G.length })}</span>
      </div>
    </header>
    ${Object.entries(on).map(([e3, t3]) => {
    let n2 = G.filter((t4) => t4.kind === e3);
    return n2.length ? `<section class="pg-sec">
          <header class="pg-sec__head">
            <span class="tile tile--${t3.tone}">${i(t3.icon, { size: 15, stroke: 2 })}</span>
            <h2 class="pg-sec__title">${f(t3.title)}</h2>
            <span class="pg-sec__note">${f(t3.about)}</span>
          </header>
          <div class="pr-grid">${n2.map(_n).join(``)}</div>
        </section>` : ``;
  }).join(``)}
  </div>`;
}
var X = (e2) => e2.kind === `incident` || e2.kind === `spot`;
var xn = (e2) => e2.kind === `drill`;
function Sn(e2) {
  let t2 = on[e2.kind], n2 = hn(e2);
  return `<div>
      <a class="pg__back" href="/practice">${i(`arrowLeft`, { size: 14, stroke: 2.2 })}${f(`Practice`)} <span>/</span> ${f(t2.title)}</a>
      <h1 class="pp__title"><span class="tile tile--${t2.tone}">${i(t2.icon, { size: 15, stroke: 2 })}</span>${e2.title}</h1>
    </div>
    <div class="pg__tags">
      <a class="tag tag--sand" href="${n2.href}">${i(`book`, { size: 13, stroke: 2 })}${n2.label}</a>
      <span class="tag tag--mint">${i(`signal`, { size: 13, stroke: 2 })}${f(ln[e2.level])}</span>
      <span class="tag tag--violet">${i(`clock`, { size: 13, stroke: 2 })}${f(`{n} min`, { n: e2.minutes })}</span>
    </div>`;
}
function Cn(e2) {
  return `<div class="pp ${X(e2) ? `pp--stage` : `pp--solo`}">
    <header class="pp__head">${Sn(e2)}</header>
    ${X(e2) ? `<div class="pp__body">
            <div class="pp__stage" id="pp-stage"></div>
            <aside class="card pp__panel" id="pp-panel"><div class="pp__scroll" id="pp-scroll"></div><div class="pp__nav" id="pp-nav"></div></aside>
          </div>` : `<div class="pp__body">
            <div class="card pp__q"><div class="pp__qin" id="pp-q"></div></div>
            ${xn(e2) ? `<aside class="card pp__side"><div class="pp__sidein" id="pp-side"></div></aside>` : ``}
          </div>`}
  </div>`;
}
function wn(e2, t2) {
  e2 && e2.setTo !== t2 && (e2.setTo = t2, e2.innerHTML = t2);
}
var Tn = (e2, t2) => `<a class="${t2 ? `btn-pop` : `btn-ghost`} pp__next" id="pp-next" href="/practice/${bn(e2).id}">${f(`Next exercise`)}${i(`arrowRight`, { size: 15, stroke: 2.2 })}</a>`;
function $(e2, t2, n2) {
  let r2 = Z(`#hud`);
  r2.children.length || (r2.innerHTML = e2.gauges.map((e3) => `<div class="chip" data-k="${e3.key}"><span class="chip__label">${i(e3.icon, { size: 12, stroke: 2 })}${e3.label}</span><span class="chip__value"></span></div>`).join(``));
  for (let i2 of e2.gauges) {
    let e3 = r2.querySelector(`[data-k="${i2.key}"]`), [a2, o2] = t2[i2.key], s2 = e3.querySelector(`.chip__value`), c2 = s2.textContent !== a2;
    s2.textContent = a2, e3.dataset.level = o2, c2 && n2 && (e3.classList.remove(`is-changed`), e3.offsetWidth, e3.classList.add(`is-changed`));
  }
}
function En(e2, t2) {
  let n2 = K.borrowStage(Z(`#pp-stage`), { replay() {
    let e3 = n2.scene;
    n2.clear(), n2.goTo(e3);
  } });
  return Z(`#legend`).innerHTML = K.legend(e2.legend), n2.frame(t2), n2.goTo(e2.start.scene), $(e2, e2.start.values, false), g(Z(`#hud`)), g(Z(`#legend`)), n2;
}
function Dn(e2, t2, n2, r2 = ``) {
  return `<div class="verdict verdict--${e2}" id="pp-verdict">
    <div class="verdict__title"><span class="verdict__icon">${i(fn[e2], { size: 13, stroke: 2.8 })}</span>${t2}</div>
    ${n2.map((e3) => `<p>${e3}</p>`).join(``)}
    ${r2}
  </div>`;
}
var On = (e2) => `<div class="verdict__take"><b>${f(`Take away`)}</b> ${e2.takeaway} ${Y(e2.see, f(`See the lesson`))}</div>`;
function kn(e2) {
  if (!e2 || env.fixed) return;
  let t2 = Wn() ? `auto` : `smooth`;
  if (document.documentElement.dataset.layout === `stack`) {
    let n2 = e2.getBoundingClientRect().top - (Z(`.topbar`)?.offsetHeight || 0) - 10;
    n2 < 0 && window.scrollTo({ top: window.scrollY + n2, behavior: t2 });
  } else {
    let n2 = e2.closest(`.pp__body`), r2 = e2.getBoundingClientRect().top - n2.getBoundingClientRect().top - 8;
    r2 < 0 && n2.scrollTo({ top: n2.scrollTop + r2, behavior: t2 });
  }
}
var An = () => Z(`#pp-verdict`)?.scrollIntoView({ block: `nearest`, behavior: `smooth` });
function jn(e2, t2) {
  let n2 = En(e2, [e2.start.scene, ...e2.options.map((e3) => e3.scene)]), r2 = { ex: e2, picked: null, seen: /* @__PURE__ */ new Set(), solved: !!J()[e2.id]?.done }, a2 = dn(e2.options.length), o2 = (t3) => {
    let n3 = e2.options[t3].verdict;
    return `opt${t3 === r2.picked ? ` is-picked opt--${n3}` : r2.seen.has(t3) ? ` is-seen opt--${n3}` : ``}`;
  }, s2 = (t3) => `<span class="opt__key">${un[a2.indexOf(t3)]}</span><span class="opt__text">${e2.options[t3].text}</span>${r2.seen.has(t3) ? `<span class="opt__mark">${i(fn[e2.options[t3].verdict], { size: 12, stroke: 2.8 })}</span>` : ``}`, c2 = () => {
    let t3 = r2.picked == null ? null : e2.options[r2.picked];
    if (!t3) return `<p class="pp__hint">${f(`Pick one and watch the diagram. You can try them all.`)}</p>`;
    let n3 = t3.verdict === `best` ? On(e2) : t3.verdict === `ok` ? `<p class="verdict__hint">${f(`There is a better first move. Try another.`)}</p>` : ``;
    return Dn(t3.verdict, t3.title, t3.why, n3);
  }, l2 = () => `<button class="btn-ghost" id="pp-reset" type="button" ${r2.picked == null ? `disabled` : ``}>${i(`undo`, { size: 15, stroke: 2.2 })}${f(`Undo`)}</button>
    ${Tn(e2, r2.solved)}`;
  h(Z(`#pp-scroll`), `<div class="eyebrow">${f(`The incident`)}</div>
    <div class="pp__text">${e2.brief.map((e3) => `<p>${e3}</p>`).join(``)}</div>
    <div class="pp__ask">${e2.ask}</div>
    <div class="opts">${a2.map((e3) => `<button class="${o2(e3)}" type="button" data-opt="${e3}">${s2(e3)}</button>`).join(``)}</div>
    <div class="pp__result" id="pp-result">${c2()}</div>`, t2), Z(`#pp-result`).swapHtml = c2(), wn(Z(`#pp-nav`), l2());
  let u2 = () => {
    for (let e3 of env.all(`#pp-scroll [data-opt]`)) {
      let t3 = +e3.dataset.opt;
      e3.className = o2(t3), e3.innerHTML = s2(t3);
    }
    return wn(Z(`#pp-nav`), l2()), h(Z(`#pp-result`), c2(), 0);
  }, d2 = (t3) => {
    if (t3 === r2.picked || !e2.options[t3]) return;
    let i2 = e2.options[t3];
    r2.picked = t3, r2.seen.add(t3), n2.goTo(i2.scene), $(e2, i2.values, true), i2.verdict === `best` && !r2.solved && (r2.solved = true, pn(e2.id, { done: true, firstTry: r2.seen.size === 1 })), u2().then(An);
  }, p2 = () => {
    r2.picked != null && (r2.picked = null, n2.goTo(e2.start.scene), $(e2, e2.start.values, true), u2());
  };
  In((e3) => {
    let t3 = e3.target.closest(`[data-opt]`);
    t3 ? d2(+t3.dataset.opt) : e3.target.closest(`#pp-reset`) && p2();
  }), Ln((e3) => {
    let t3 = un.indexOf(e3.key.toUpperCase()), n3 = /^[1-9]$/.test(e3.key) ? e3.key - 1 : t3;
    if (n3 >= 0 && n3 < a2.length) d2(a2[n3]);
    else if (e3.key === `Escape` || e3.key === `Backspace`) p2();
    else return false;
    return true;
  });
}
function Mn(e2, t2) {
  let n2 = En(e2, [e2.start.scene, ...Object.values(e2.targets).map((e3) => e3.scene)]), r2 = Object.values(e2.targets).filter((e3) => e3.right).length, a2 = { ex: e2, picked: null, seen: /* @__PURE__ */ new Set(), misses: 0, solved: false }, o2 = () => [...a2.seen].filter((t3) => e2.targets[t3].right).length, c2 = (t3) => {
    let n3 = a2.seen.has(t3);
    return `part${t3 === a2.picked ? ` is-picked` : ``}${n3 ? ` is-seen part--${e2.targets[t3].right ? `right` : `wrong`}` : ``}`;
  }, l2 = (t3) => {
    let n3 = e2.targets[t3];
    return `${a2.seen.has(t3) ? i(n3.right ? `check` : `close`, { size: 12, stroke: 2.8 }) : i(`target`, { size: 12, stroke: 2 })}${n3.name}`;
  }, u2 = () => f(`Found {n} of {total}`, { n: o2(), total: r2 }), d2 = () => {
    let t3 = a2.picked ? e2.targets[a2.picked] : null;
    if (!t3) return `<p class="pp__hint">${e2.hint || f(`Click a part of the diagram, or a name above, to see what happens when it fails.`)}</p>`;
    let n3 = `${t3.name}: ${s() === `en` ? t3.title.charAt(0).toLowerCase() + t3.title.slice(1) : t3.title}`;
    return Dn(t3.right ? `best` : `bad`, n3, t3.why, `<div class="verdict__see">${Y(t3.see)}</div>${a2.solved ? On(e2) : ``}`);
  }, p2 = () => `<button class="btn-ghost" id="pp-reset" type="button" ${a2.picked ? `` : `disabled`}>${i(`undo`, { size: 15, stroke: 2.2 })}${e2.undo || f(`Bring it back`)}</button>
    ${Tn(e2, a2.solved)}`;
  h(Z(`#pp-scroll`), `<div class="eyebrow">${f(`The question`)}</div>
    <div class="pp__text">${e2.brief.map((e3) => `<p>${e3}</p>`).join(``)}</div>
    <div class="pp__ask">${e2.ask}</div>
    <div class="parts">${Object.keys(e2.targets).map((e3) => `<button class="${c2(e3)}" type="button" data-part="${e3}">${l2(e3)}</button>`).join(``)}</div>
    <div class="pp__count" id="pp-count">${u2()}</div>
    <div class="pp__result" id="pp-result">${d2()}</div>`, t2), Z(`#pp-result`).swapHtml = d2(), wn(Z(`#pp-nav`), p2());
  let m2 = () => {
    for (let e4 of env.all(`#pp-scroll [data-part]`)) e4.className = c2(e4.dataset.part), e4.innerHTML = l2(e4.dataset.part);
    let e3 = Z(`#pp-count`);
    return e3.textContent = u2(), e3.classList.toggle(`is-done`, a2.solved), wn(Z(`#pp-nav`), p2()), h(Z(`#pp-result`), d2(), 0);
  }, ee2 = (t3) => {
    let i2 = e2.targets[t3];
    i2 && t3 !== a2.picked && (a2.seen.has(t3) || i2.right || a2.solved || (a2.misses += 1), a2.picked = t3, a2.seen.add(t3), n2.goTo(i2.scene), $(e2, i2.values, true), !a2.solved && o2() === r2 && (a2.solved = true, pn(e2.id, { done: true, misses: a2.misses })), m2().then(An));
  }, g2 = () => {
    a2.picked && (a2.picked = null, n2.goTo(e2.start.scene), $(e2, e2.start.values, true), m2());
  }, te2 = Z(`#canvas`), _2 = (t3) => {
    let n3 = t3.target.closest(`[data-id]`)?.dataset.id;
    n3 && e2.targets[n3] && ee2(n3);
  };
  te2.classList.add(`is-pick`), te2.addEventListener(`click`, _2), q.push(() => {
    te2.classList.remove(`is-pick`), te2.removeEventListener(`click`, _2);
  }), In((e3) => {
    let t3 = e3.target.closest(`[data-part]`);
    t3 ? ee2(t3.dataset.part) : e3.target.closest(`#pp-reset`) && g2();
  }), Ln((e3) => e3.key !== `Escape` && e3.key !== `Backspace` ? false : (g2(), true));
}
function Nn(e2) {
  let t2 = /^~?≈?([\d.,'’   ]+)(k|m|b|thousand|million|billion)?%?$/i.exec(e2.trim().replace(/\s+(?=[kmb%])/gi, ``));
  if (!t2) return NaN;
  let n2 = t2[1].replace(/['’   ]/g, ``), r2 = n2.match(/[.,]/g) || [];
  if (new Set(r2).size === 2) {
    let e3 = n2.lastIndexOf(`.`) > n2.lastIndexOf(`,`) ? `.` : `,`;
    n2 = n2.split(e3 === `.` ? `,` : `.`).join(``).replace(`,`, `.`);
  } else if (r2.length) {
    let e3 = r2[0], [t3, i2] = n2.split(e3);
    n2 = r2.length > 1 || /^\d{3}$/.test(i2) && !/^0*$/.test(t3) ? n2.split(e3).join(``) : n2.replace(e3, `.`);
  }
  return parseFloat(n2) * ({ k: 1e3, thousand: 1e3, m: 1e6, million: 1e6, b: 1e9, billion: 1e9 }[(t2[2] || ``).toLowerCase()] || 1);
}
function Pn(e2, t2) {
  let n2 = { ex: e2, round: rounds[e2.id](), i: 0, answers: [] }, r2 = n2.round.length, a2 = (e3, t3) => {
    let n3 = e3 / t3.answer, r3 = t3.within || 2, i2 = Math.min(1.25, 1 + (r3 - 1) / 3);
    return n3 >= 1 / i2 && n3 <= i2 ? { ok: true, kind: `best`, title: f(`Spot on`) } : n3 >= 1 / r3 && n3 <= r3 ? { ok: true, kind: `best`, title: f(`Close enough`) } : n3 < 1.5 && n3 > 1 / 1.5 ? { ok: false, kind: `bad`, title: f(n3 > 1 ? `A little too high` : `A little too low`) } : { ok: false, kind: `bad`, title: n3 > 1 ? f(`About {n}× too high`, { n: N(n3) }) : f(`About {n}× too low`, { n: N(1 / n3) }) };
  }, o2 = () => n2.round.map((e3, t3) => `<i class="${t3 < n2.answers.length ? n2.answers[t3].ok ? `is-ok` : `is-off` : t3 === n2.i ? `is-now` : ``}"></i>`).join(``), s2 = () => `<div class="eyebrow">${f(`Handy numbers`)}</div>
      <ul>${e2.handy.map((e3) => `<li>${e3}</li>`).join(``)}</ul>
      <p>${e2.rule} ${f(`Type 2300, 2.3k or 1.5M.`)}</p>
      ${Y(e2.see, f(`See the lesson`))}`, c2 = () => {
    let e3 = n2.round[n2.i], t3 = n2.answers[n2.i];
    if (!t3) return ``;
    let o3 = a2(t3.guess, e3);
    return `${Dn(o3.kind, `${o3.title}. ${f(`The answer is ≈ {n}`, { n: N(e3.answer) })} ${e3.unit}`, [], `<ol class="working">${e3.working.map((e4) => `<li>${e4}</li>`).join(``)}</ol>${e3.note ? `<p>${e3.note}</p>` : ``}`)}
      <div class="pp__nav"><span></span><button class="btn-pop pp__next" id="pp-next" type="button">${n2.i === r2 - 1 ? f(`See the result`) : f(`Next question`)}${i(`arrowRight`, { size: 15, stroke: 2.2 })}</button></div>`;
  }, l2 = () => {
    if (n2.i >= r2) {
      let t4 = n2.answers.filter((e3) => e3.ok).length;
      return `<div class="pp__progress"><span class="eyebrow">${f(`Round over`)}</span><div class="pp__dots">${o2()}</div></div>
        <div class="pp__score"><b>${t4}</b><span>${f(`of {total} close enough`, { total: r2 })}</span></div>
        <table class="pp__review">
          <thead><tr><th></th><th>${f(`You`)}</th><th>${f(`Answer`)}</th></tr></thead>
          <tbody>${n2.round.map((e3, t5) => {
        let r3 = n2.answers[t5];
        return `<tr class="${r3.ok ? `is-ok` : `is-off`}"><td>${i(r3.ok ? `check` : `close`, { size: 12, stroke: 2.8 })}${e3.unit}</td><td>${N(r3.guess)}</td><td>≈ ${N(e3.answer)}</td></tr>`;
      }).join(``)}</tbody>
        </table>
        <div class="pp__nav">
          <button class="btn-ghost" id="pp-again" type="button">${i(`replay`, { size: 15, stroke: 2.2 })}${f(`New numbers`)}</button>
          ${Tn(e2, true)}
        </div>`;
    }
    let t3 = n2.round[n2.i];
    return `<div class="pp__progress"><span class="eyebrow">${f(`Question {n} of {total}`, { n: n2.i + 1, total: r2 })}</span><div class="pp__dots" id="pp-dots">${o2()}</div></div>
      <p class="pp__qtext">${t3.text}</p>
      <form class="pp__answer" id="pp-form" autocomplete="off">
        <input id="pp-input" type="text" inputmode="decimal" placeholder="${f(`your estimate`)}" aria-label="${f(`Your estimate`)}" />
        <span class="pp__unit">${t3.unit}</span>
        <button class="btn-pop pp__check" id="pp-check" type="submit">${f(`Check`)}</button>
      </form>
      <div class="pp__error" id="pp-error"></div>
      <div class="pp__result" id="pp-result"></div>`;
  }, u2 = (e3) => {
    h(Z(`#pp-q`), l2(), e3), kn(Z(`.pp__q`)), Z(`#pp-input`)?.focus({ preventScroll: true });
  }, d2 = () => {
    let e3 = Z(`#pp-input`);
    if (!e3 || e3.disabled) return;
    let t3 = Nn(e3.value);
    if (!(t3 > 0)) {
      h(Z(`#pp-error`), `<p>${f(`Type a number, such as 2300, 2.3k or 1.5M.`)}</p>`, 0, { grow: true }), e3.focus();
      return;
    }
    let r3 = n2.round[n2.i];
    n2.answers[n2.i] = { raw: e3.value, guess: t3, ok: a2(t3, r3).ok }, e3.disabled = true;
    let i2 = Z(`#pp-check`);
    i2.disabled = true, i2.classList.add(`is-done`), Z(`#pp-dots`).innerHTML = o2(), h(Z(`#pp-error`), ``, 0, { grow: true }), h(Z(`#pp-result`), c2(), 0, { grow: true }).then(An), Z(`#pp-next`).focus({ preventScroll: true });
  }, p2 = () => {
    if (n2.i += 1, n2.i >= r2) {
      let t3 = n2.answers.filter((e3) => e3.ok).length, i2 = J()[e2.id];
      pn(e2.id, { done: true, best: Math.max(t3, i2?.best ?? 0), of: r2 });
    }
    u2(1);
  }, m2 = (e3) => {
    e3.target.id === `pp-form` && (e3.preventDefault(), d2());
  };
  K.page.addEventListener(`submit`, m2), q.push(() => K.page.removeEventListener(`submit`, m2)), In((t3) => {
    t3.target.closest(`#pp-next`) && n2.i < r2 ? p2() : t3.target.closest(`#pp-again`) && (Object.assign(n2, { round: rounds[e2.id](), i: 0, answers: [] }), u2(0));
  }), h(Z(`#pp-side`), s2(), t2), u2(t2);
}
function Fn(e2, t2) {
  let n2 = { ex: e2, i: 0, picks: [], order: [] }, r2 = e2.questions.length, a2 = () => n2.picks.filter((t3, n3) => t3 === e2.questions[n3].answer).length, o2 = () => e2.questions.map((e3, t3) => `<i class="${t3 < n2.picks.length ? n2.picks[t3] === e3.answer ? `is-ok` : `is-off` : t3 === n2.i ? `is-now` : ``}"></i>`).join(``), s2 = (t3) => {
    let r3 = e2.questions[n2.i], i2 = n2.picks[n2.i];
    return i2 == null ? `opt` : `opt${t3 === r3.answer ? ` is-picked opt--best` : t3 === i2 ? ` is-picked opt--bad` : ` is-dim`}`;
  }, c2 = (t3) => {
    let r3 = e2.questions[n2.i], a3 = n2.picks[n2.i], o3 = a3 != null && (t3 === r3.answer || t3 === a3) ? `<span class="opt__mark">${i(t3 === r3.answer ? `check` : `close`, { size: 12, stroke: 2.8 })}</span>` : ``;
    return `<span class="opt__key">${un[n2.order.indexOf(t3)]}</span><span class="opt__text">${r3.options[t3]}</span>${o3}`;
  }, l2 = () => {
    let t3 = e2.questions[n2.i], a3 = n2.picks[n2.i];
    if (a3 == null) return ``;
    let o3 = a3 === t3.answer;
    return `${Dn(o3 ? `best` : `bad`, f(o3 ? `Right` : `Not quite`), [t3.why], `<div class="verdict__see">${Y(t3.see)}</div>`)}
      <div class="pp__nav"><span></span><button class="btn-pop pp__next" id="pp-next" type="button">${n2.i === r2 - 1 ? f(`See the result`) : f(`Next question`)}${i(`arrowRight`, { size: 15, stroke: 2.2 })}</button></div>`;
  }, u2 = () => {
    if (n2.i >= r2) return `<div class="pp__progress"><span class="eyebrow">${f(`Done`)}</span><div class="pp__dots">${o2()}</div></div>
        <div class="pp__score"><b>${a2()}</b><span>${f(`of {total} right`, { total: r2 })}</span></div>
        <ul class="pp__recap">
          ${e2.questions.map((e3, t4) => {
      let r3 = n2.picks[t4] === e3.answer;
      return `<li class="${r3 ? `is-ok` : `is-off`}">${i(r3 ? `check` : `close`, { size: 12, stroke: 2.8 })}<span>${e3.q}<br /><b>${e3.options[e3.answer]}</b></span>${Y(e3.see)}</li>`;
    }).join(``)}
        </ul>
        <div class="pp__nav">
          <button class="btn-ghost" id="pp-again" type="button">${i(`replay`, { size: 15, stroke: 2.2 })}${f(`Try again`)}</button>
          ${Tn(e2, true)}
        </div>`;
    let t3 = e2.questions[n2.i];
    return n2.order = dn(t3.options.length), `<div class="pp__progress"><span class="eyebrow">${f(`Question {n} of {total}`, { n: n2.i + 1, total: r2 })}</span><div class="pp__dots" id="pp-dots">${o2()}</div></div>
      <p class="pp__qtext">${t3.q}</p>
      <div class="opts">${n2.order.map((e3) => `<button class="${s2(e3)}" type="button" data-opt="${e3}">${c2(e3)}</button>`).join(``)}</div>
      <div class="pp__result" id="pp-result"></div>`;
  }, d2 = (t3) => {
    if (!(n2.i >= r2 || n2.picks[n2.i] != null || !e2.questions[n2.i].options[t3])) {
      n2.picks[n2.i] = t3, noteAnswer(e2.id, e2.questions[n2.i], t3);
      for (let e3 of env.all(`#pp-q [data-opt]`)) {
        let t4 = +e3.dataset.opt;
        e3.className = s2(t4), e3.innerHTML = c2(t4), e3.disabled = true;
      }
      Z(`#pp-dots`).innerHTML = o2(), h(Z(`#pp-result`), l2(), 0, { grow: true }).then(An), Z(`#pp-next`).focus({ preventScroll: true });
    }
  }, p2 = () => {
    if (!(n2.i >= r2 || n2.picks[n2.i] == null)) {
      if (n2.i += 1, n2.i >= r2) {
        let t3 = J()[e2.id];
        pn(e2.id, { done: true, best: Math.max(a2(), t3?.best ?? 0), of: r2 });
      }
      h(Z(`#pp-q`), u2(), 1), kn(Z(`.pp__q`));
    }
  };
  In((e3) => {
    let t3 = e3.target.closest(`[data-opt]`);
    t3 ? d2(+t3.dataset.opt) : e3.target.closest(`#pp-next`) && n2.i < r2 ? p2() : e3.target.closest(`#pp-again`) && (Object.assign(n2, { i: 0, picks: [] }), h(Z(`#pp-q`), u2(), 0), kn(Z(`.pp__q`)));
  }), Ln((e3) => {
    let t3 = un.indexOf(e3.key.toUpperCase()), r3 = /^[1-9]$/.test(e3.key) ? e3.key - 1 : t3;
    if (r3 >= 0 && r3 < n2.order.length) d2(n2.order[r3]);
    else return false;
    return true;
  }), h(Z(`#pp-q`), u2(), t2);
}
function In(e2) {
  K.page.addEventListener(`click`, e2), q.push(() => K.page.removeEventListener(`click`, e2));
}
function Ln(e2) {
  let t2 = (t3) => {
    t3.ctrlKey || t3.metaKey || t3.altKey || t3.target.closest(`input, textarea, [role="dialog"], [role="menu"]`) || e2(t3) && t3.preventDefault();
  };
  env.on(`keydown`, t2), q.push(() => env.off(`keydown`, t2));
}
function Rn({ keepStage: e2 = false } = {}) {
  for (let e3 of q) e3();
  q = [], e2 || K?.returnStage();
}
var zn = { incident: jn, spot: Mn, drill: Pn, quiz: Fn };
function Vn(t2, n2) {
  K = t2;
  let r2 = n2 ? t2.item : null;
  if (!r2) return Rn(), Q = null, K.page.innerHTML = vn(), null;
  let i2 = Q && Z(`.pp`) ? Q : null, a2 = Hn(n2), o2 = i2 ? i2.next?.id === r2.id ? 1 : Math.sign(r2.index - i2.index) || 1 : 0;
  if (a2) {
    Rn({ keepStage: X(r2) });
    let e2 = Z(`.pp__head`), t3 = e2.offsetHeight;
    e2.innerHTML = Sn(r2), g(e2), ee(e2, t3);
    for (let e3 of [document.scrollingElement, K.page, Z(`.pp__body`)]) e3?.scrollTop && e3.scrollTo({ top: 0, behavior: Wn() ? `auto` : `smooth` });
  } else Rn(), K.page.innerHTML = Cn(r2);
  return Q = { id: r2.id, index: r2.index, next: r2.next, staged: X(r2), side: xn(r2) }, zn[r2.kind](r2, a2 ? o2 : 0), `${r2.title} · ${f(`Practice`)}`;
}
function Hn(e2) {
  let t2 = K?.item?.id === e2 ? K.item : null;
  return !!(t2 && Q && Z(`.pp`) && Q.staged === X(t2) && Q.side === xn(t2));
}
var Un = (e2) => Hn(e2);
var Wn = () => env.fixed || window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
function Gn() {
  Rn(), Q = null;
}
export { Vn as show, Gn as hide, Un as keepsScroll, vn as listHtml, gn as statusHtml, G as exercises };
