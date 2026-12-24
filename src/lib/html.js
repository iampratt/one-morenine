// Pure HTML for the shell and the lesson page. The server and the browser both use it.
import { TRACK_LABELS } from '../content/syllabus.js';
import { allLessons, chapters, courseModules, nextLesson } from './course.js';
import { shapeDefaults, shapes, themeSvg } from './draw.js';
import { msg, tr } from './i18n.js';
import { folderIcon, icon } from './icons.js';
import { calloutKinds, legendKinds, metrics } from './metrics.js';

export const escapeHtml = (s) => String(s ?? ``).replace(/&/g, `&amp;`).replace(/</g, `&lt;`).replace(/>/g, `&gt;`).replace(/"/g, `&quot;`);
export var vm = [{ id: `learn`, label: msg(`Learn`), icon: `book` }, { id: `practice`, label: msg(`Practice`), icon: `settings` }, { id: `build`, label: msg(`Build`), icon: `boxes` }, { id: `blueprints`, label: msg(`Blueprints`), icon: `window` }, { id: `cheatsheets`, label: msg(`Cheatsheets`), icon: `sheets` }, { id: `interview`, label: msg(`Interview`), icon: `target` }, { id: `glossary`, label: msg(`Glossary`), icon: `file` }];
// The mark of a completed lesson. The style sheet draws the mark of the other lessons, because each page has the full list.
export const markHtml = () => icon(`circleCheck`, { size: 16, stroke: 2, cls: `lesson__mark lesson__mark--done` });
export const courseHtml = (current) => courseModules.map((e2) => `${TRACK_LABELS[e2.id] ? `<div class="track-label">${TRACK_LABELS[e2.id]}</div>` : ``}
      <section class="mod${e2.id === current?.module.id ? ` is-open` : ``}" data-mod="${e2.id}">
        <button class="mod__head" data-mod="${e2.id}" aria-expanded="${e2.id === current?.module.id}">
          ${icon(`chevronRight`, { size: 15, stroke: 2.2, cls: `mod__chev` })}
          ${folderIcon(e2.color)}
          <span class="mod__title" title="${tr(e2.title)}">${e2.num}. ${tr(e2.title)}</span>
          <span class="mod__count">0/${e2.lessons.length}</span>
        </button>
        <div class="mod__body"><div class="mod__clip">
          <ul class="mod__lessons">
            ${e2.lessons.map((e3) => {
    let now = e3.id === current?.id, n2 = `<span class="lesson__markbox"></span><span class="lesson__title">${tr(e3.title)}</span>`;
    return `<li class="lesson${now ? ` is-current` : ``}" data-lesson="${e3.id}"><a${now ? ` class="btn-pop"` : ``} href="/${e3.id}/1">${n2}</a></li>`;
  }).join(``)}
          </ul>
        </div></div>
      </section>`).join(``);
export const progressHtml = () => `
    <button class="progress__head" type="button" aria-expanded="false" aria-controls="progress-body">
      <span class="eyebrow">${tr(`Progress`)}</span>
      <span class="progress__pct">0 / ${allLessons.length}</span>
      ${icon(`chevronRight`, { size: 14, stroke: 2.2, cls: `progress__chev` })}
    </button>
    <div class="progress__body" id="progress-body"><div class="progress__clip">
      <div class="bar"><span></span></div>
      <ul class="progress__list">
        ${courseModules.map((e2) => `<li data-mod="${e2.id}"><span class="check">${icon(`check`, { size: 11, stroke: 3 })}</span><span class="progress__label">${tr(e2.title)}</span><span class="progress__count"></span></li>`).join(``)}
      </ul>
      <a class="btn-ghost progress__all" href="/progress">My progress and notes</a><div class="progress__tools"><button type="button" id="save-progress">Save to file</button><button type="button" id="load-progress">Load from file</button><button type="button" id="save-offline">Save for offline</button><input type="file" id="progress-file" accept="application/json,.json" aria-label="Progress file" hidden></div>
    </div></div>`;
const stageHtml = (parts) => `<section class="card stage">
          <div class="stage__hud" id="hud">${parts.hud || ``}</div>
          <div class="stage__tools">
            <button class="tool tool--fit" id="fit" title="Back to the whole diagram (0)" hidden>${icon(`zoomOut`, { size: 15, stroke: 2 })}<span>Fit</span></button>
            <button class="tool tool--watch" id="watch" title="Autoplay: go to the next step by itself (P)">${icon(`play`, { size: 14, stroke: 2.2 })}<span>Autoplay</span></button>
            <button class="tool tool--speed" id="speed" title="Speed of the dots and of Autoplay ([ / ])"><span>1×</span></button>
            <button class="tool tool--break" id="break" aria-pressed="false" title="Break it: stop, slow or flood a part and see how far the damage goes (B)">${icon(`zap`, { size: 14, stroke: 2.2 })}<span>Break it</span></button>
            <button class="tool" id="replay" title="Replay this step (R)">${icon(`replay`, { size: 15, stroke: 2 })}<span>Replay</span></button>
            <button class="tool" id="pause" title="Pause traffic (Space)">${icon(`pause`, { size: 15, stroke: 2 })}<span>Pause</span></button>
            <button class="tool tool--expand" id="expand" title="Full screen (F)" aria-label="Show the diagram full screen">${icon(`expand`, { size: 15, stroke: 2 })}</button>
          </div>
          <div class="stage__canvas" id="canvas">${parts.canvas || ``}</div>
          <div class="stage__legend" id="legend">${parts.legend || ``}</div>
        </section>`;
const pageBody = ({ page = ``, borrowed }) => (borrowed ? page.replace(`id="${borrowed.into}"></div>`, () => `id="${borrowed.into}">${stageHtml(borrowed)}</div>`) : page);
// The full text of a lesson belongs to Learn.
export const navOf = (view) => (view === `read` ? `learn` : view);
// The name in the strip. Each letter has its number, so that the letters jump one after the other.
const madeBy = [`Pratyush`, `Srivastava`].map((w, n) => `<b>${[...w].map((c, i) => `<i style="--i:${n * 8 + i}">${c}</i>`).join(``)}</b>`).join(` `);
export const shellHtml = (view, parts) => `
  <div class="window"${view === `learn` ? `` : ` data-section="${view}"`}>
    <header class="topbar">
      <button class="menu-btn" id="menu-btn" type="button" aria-label="Open the course menu" aria-expanded="false" aria-controls="sidebar">${icon(`menu`, { size: 19, stroke: 2.4 })}<span>Lessons</span></button>
      <a class="brand" href="/" aria-label="One More Nine — home">
        <svg class="logo" width="36" height="36" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(5.5 1.4) scale(0.82)"><g fill="none"><g stroke="#000" stroke-width="16.4"><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(6 6)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(5 5)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(4 4)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(3 3)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(2 2)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" transform="translate(1 1)"/></g><g stroke="#b5321a" stroke-width="10"><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(6 6)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(5 5)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(4 4)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(3 3)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(2 2)"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" transform="translate(1 1)"/></g><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C20.4 58 16 56 12 52" stroke="#000" stroke-width="16.4"/><path d="M44.5 23A14.5 14.5 0 1 1 15.5 23A14.5 14.5 0 1 1 44.5 23V38C44.5 51 37 58 26 58C21 58 17.5 56.5 14.5 54" stroke="#ff6a4d" stroke-width="10"/></g><circle cx="30" cy="23" r="9.4" fill="#fff" stroke="#000" stroke-width="3.2"/><g class="logo__eye"><circle cx="32" cy="21" r="4.982" fill="#000"/><circle cx="33.8" cy="19.2" r="1.786" fill="#fff"/></g></g></svg>
        <span class="brand__name">One More <span>Nine</span></span>
      </a>
      <nav class="nav">
        ${vm.map((e2) => `<a class="nav__item ${e2.id === navOf(view) ? `btn-pop is-active` : ``}" data-nav="${e2.id}" href="/${e2.id === `learn` ? `${allLessons[0].id}/1` : e2.id}">${icon(e2.icon, { size: 17 })}<span>${e2.label}</span></a>`).join(``)}
      </nav>
      <button class="search" id="search-open" type="button" aria-label="Search the course" aria-keyshortcuts="Meta+K Control+K">
        ${icon(`search`, { size: 16, stroke: 2 })}
        <span class="search__hint">Search lessons & concepts…</span>
        <kbd id="search-key">⌘K</kbd>
      </button>
      <button class="theme-btn" id="theme-btn" type="button" aria-label="Change theme">${icon(`moon`, { size: 16, stroke: 2 })}</button>
    </header>

    <div class="body">
      <aside class="sidebar" id="sidebar" aria-label="Course">
        <nav class="drawer-nav">
          ${vm.map((e2) => `<a class="nav__item ${e2.id === navOf(view) ? `btn-pop is-active` : ``}" data-nav="${e2.id}" href="/${e2.id === `learn` ? `${allLessons[0].id}/1` : e2.id}">${icon(e2.icon, { size: 16 })}<span>${e2.label}</span></a>`).join(``)}
        </nav>
        <div class="tree-root">
          <svg width="22" height="18" viewBox="0 0 20 16" aria-hidden="true"><path d="M1 3a2 2 0 0 1 2-2h4.3l2 2.2H17a2 2 0 0 1 2 2V13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2Z" fill="currentColor"/></svg>
          <span>Course</span>
          <span class="tree-root__meta">${allLessons.length} lessons</span>
          <button class="drawer-close" id="drawer-close" type="button" aria-label="Close the course menu">${icon(`close`, { size: 18, stroke: 2.2 })}</button>
        </div>
        <a class="btn-ghost menu-questions" href="/interview/questions">${icon(`target`, { size: 15, stroke: 2.2 })}Interview questions</a>
        <nav class="course" id="course" aria-label="Lessons">${courseHtml(parts.meta)}</nav>
        <section class="card progress" id="progress">${progressHtml()}</section>
        <p class="made-by">Created by <b>Pratyush Srivastava</b></p>
      </aside>
      <div class="drawer-backdrop" id="drawer-backdrop"></div>

      <main class="sheet"${view === `learn` ? `` : ` hidden`}>
        <div class="lesson-head" id="head">${parts.head || ``}</div>
        ${parts.borrowed ? `` : stageHtml(parts)}
        <section class="card timeline" id="timeline">${parts.timeline || ``}</section>
      </main>

      <aside class="rail">
        <div class="rail-tabs" id="rail-tabs" role="group" aria-label="Text column"><button type="button" data-rail="step" aria-pressed="true">This step</button><button type="button" data-rail="coach" aria-pressed="false">${icon(`target`, { size: 15, stroke: 2.4 })}Interview coach</button><button type="button" data-rail="goals" aria-pressed="false">Goals</button><button type="button" data-rail="notes" aria-pressed="false">Notes</button></div>
        <section class="card guide" id="guide">${parts.guide || ``}</section>
        <section class="card goals" id="goals">${parts.goals || ``}</section>
        <section class="card lens" id="lens"></section>
        <section class="card notes" id="notes"><label for="note-text">My note for this step</label><textarea id="note-text" placeholder="Write what you want to remember."></textarea><p>This browser saves your note. <a href="/progress">See all notes</a></p></section>
      </aside>
      <p class="made-strip" role="img" aria-label="Created by Pratyush Srivastava"><small>created by</small> ${madeBy}</p>

      <main class="page" id="page"${view === `learn` ? ` hidden` : ``}>${pageBody(parts)}</main>
    </div>

  </div>`;

var Fm = { beginner: msg(`Beginner`), intermediate: msg(`Intermediate`), advanced: msg(`Advanced`) };
export const headHtml = (e2, t2) => `
    <div class="crumb">${t2.module.num}. ${tr(t2.module.title)} <span>/</span> ${tr(`Lesson {n} of {total}`, { n: t2.index, total: t2.of })} <span>/</span> <a href="/${e2.id}/all">Read as one page</a></div>
    <div class="lesson-head__row">
      <h1 class="title">${e2.title}</h1>
      <div class="tags">
        <span class="tag tag--sand">${icon(`clock`, { size: 13, stroke: 2 })}${tr(`{n} min`, { n: e2.minutes })}</span>
        <span class="tag tag--mint">${icon(`signal`, { size: 13, stroke: 2 })}${tr(Fm[e2.level] || e2.level)}</span>
        <span class="tag tag--violet">${icon(`listOrdered`, { size: 13, stroke: 2 })}${tr(`{n} steps`, { n: e2.steps.length })}</span>
      </div>
    </div>
    <p class="subtitle" title="${e2.summary.replace(/"/g, `&quot;`)}">${e2.summary}</p>`;
export const legendHtml = (e2) => e2.map((e3) => {
  let [t2, n2] = Array.isArray(e3) ? e3 : [e3, tr(legendKinds[e3][1])];
  return `<span>${legendKinds[t2][0]}${n2}</span>`;
}).join(``);
export const timelineHtml = (e2, step) => {
  const t2 = e2.steps.length;
  return `
    <div class="timeline__head">
      <span class="eyebrow">${tr(`In this lesson`)}</span>
      <span class="timeline__count" id="tl-count">${tr(`Step {n} of {total}`, { n: step + 1, total: t2 })}</span>
    </div>
    <div class="timeline__track" style="--n:${t2}">
      <div class="timeline__rail"><span id="tl-fill" style="width:${step / (t2 - 1) * 100}%"></span></div>
      <ol class="timeline__steps">
        ${e2.steps.map((e3, t3) => `<li class="${t3 === step ? `is-current` : t3 < step ? `is-done` : ``}"><a data-step="${t3}" href="/${e2.id}/${t3 + 1}" title="${e3.title.replace(/"/g, `&quot;`)}"${t3 === step ? ` aria-current="step"` : ``}>
              <span class="timeline__dot chapter-dot--${chapters[e3.chapter].tone}">${t3 + 1}</span>
              <span class="timeline__label">${e3.short}</span>
            </a></li>`).join(``)}
      </ol>
    </div>`;
};
var Wm = (e2) => {
  let t2 = e2.startsWith(`+`) ? `add` : e2.startsWith(`−`) || e2.startsWith(`-`) ? `del` : `mod`;
  return `<li class="chg chg--${t2}"><b>${{ add: `+`, del: `−`, mod: `~` }[t2]}</b><span>${e2.slice(2)}</span></li>`;
};
export function cardSvg(e2) {
  let t2 = Object.values(e2.scene.entities).find((e3) => e3.type === `panel`);
  if (!t2) return ``;
  let n2 = shapes.panel({ ...shapeDefaults.panel, ...t2, x: 0, y: 0, z: 0, dx: 0, dy: 0, lift: 0 }), { w: r2, h: i2 } = n2.size;
  return `<svg viewBox="-2 -2 ${r2 + 6} ${i2 + 8}" width="${r2 + 6}" role="img" aria-label="${t2.title.replace(/"/g, `&quot;`)}">${themeSvg(n2.over)}</svg>`;
}
var Km = (e2) => {
  let t2 = cardSvg(e2);
  return t2 ? `<figure class="guide__card">${t2}</figure>` : ``;
};
var qm = /^<(p|ul|ol|table|div|figure|pre|h\d)\b/i;
// The text, the small chart and the note of one step.
const noteHtml = ({ callout }) => callout ? `<div class="callout callout--${callout.kind}">
         <div class="callout__icon">${icon(calloutKinds[callout.kind].icon, { size: 16, stroke: 2 })}</div>
         <div><div class="callout__title">${tr(calloutKinds[callout.kind].title)}</div><p>${callout.text}</p></div>
       </div>` : ``;
const textHtml = (step) => `<div class="guide__body">${step.body.map((e3) => qm.test(e3) ? e3 : `<p>${e3}</p>`).join(``)}</div>`;
// Earlier lessons and new words, before the first step.
export const startHtml = ({ start }) => start ? `<div class="changes before"><div class="eyebrow">Before you start</div>${start.after.length ? `<p>This is easier after ${start.after.map(([id, title]) => `<a href="/${id}/1">${title}</a>`).join(` and `)}.</p>` : ``}<dl>${start.words.map(([name, text]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(text)}</dd></div>`).join(``)}</dl></div>` : ``;
export const bodyHtml = (step) => textHtml(step) + Km(step) + noteHtml(step);
export const chipHtml = (lesson, step) => {
  const ask = lesson.coach?.tips?.[step]?.ask || lesson.coach?.lens?.ask || ``;
  return ask ? `${icon(`target`, { size: 12, stroke: 2.2 })}<span><b>Interview angle:</b> ${escapeHtml(ask.length > 62 ? `${ask.slice(0, 61).trimEnd()}…` : ask)}</span><em>I</em>` : ``;
};
const checkHtml = ({ check }) => check ? `<div class="check-q" id="check-q"><div class="eyebrow">Check question</div><p>${check.q}</p><div class="opts">${checkOrder(check).map((i, n) => `<button class="opt" type="button" data-check="${i}"><span class="opt__key">${`ABCD`[n]}</span><span class="opt__text">${check.options[i]}</span></button>`).join(``)}</div><p class="check-q__note" id="check-note" role="status">Read each step and answer this question to complete the lesson.</p></div>` : ``;
// A fixed order for each question, so the answer is not always in the same place.
const checkOrder = ({ q, options }) => options.map((_, i) => [Math.imul(q.length * 31 + i + 1, 2654435761) >>> 0, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
export const sourcesHtml = (lesson) => lesson.sources?.length ? `<div class="changes sources"><div class="eyebrow">Sources</div><ul>${lesson.sources.map(([title, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${escapeHtml(title)}</a></li>`).join(``)}</ul></div>` : ``;
export const guideHtml = (e2, t2) => {
  let n2 = e2.steps[t2], r2 = e2.steps.length, a2 = chapters[n2.chapter], s2 = t2 === r2 - 1, c2 = nextLesson(e2.id), l2 = !!c2, d2, f2 = c2 ? tr(c2.title) : ``;
  d2 = s2 ? l2 ? f2.length <= 15 ? tr(`Next: {title}`, { title: f2 }) : f2 : tr(`Finish lesson`) : tr(`Next: {title}`, { title: e2.steps[t2 + 1].short });
  let m2 = n2.changes?.length ? `<div class="changes"><div class="eyebrow">${tr(`What changed`)}</div><ul>${n2.changes.map(Wm).join(``)}</ul></div>` : ``;
  return `
    <div class="guide__meta">
      <span class="eyebrow">${tr(`Step {n} / {total}`, { n: t2 + 1, total: r2 })}</span>
      <div class="guide__meta-end"><span class="chapter chapter--${a2.tone}">${tr(a2.label)}</span></div>
    </div>
    <div class="guide__content">
      <h2 class="guide__title">${n2.title}</h2>
      ${bodyHtml(n2)}
      ${t2 ? `` : startHtml(e2)}
      ${s2 ? checkHtml(e2) + (e2.build ? `<a class="btn-ghost build-link" href="/build/${e2.id}">${icon(`layers`, { size: 15, stroke: 2.2 })}Build this design yourself</a>` : ``) + sourcesHtml(e2) : ``}
      ${m2}
      <button type="button" class="guide__coach-chip" id="coach-chip"${e2.coach?.tips?.[t2] || e2.coach?.lens ? `` : ` hidden`}>${chipHtml(e2, t2)}</button>
    </div>
    <div class="guide__nav">
      <a class="btn-ghost" id="back" ${t2 === 0 ? `aria-disabled="true"` : `href="/${e2.id}/${t2}"`}>${icon(`arrowLeft`, { size: 15, stroke: 2.2 })}${tr(`Back`)}</a>
      <a class="btn-pop btn-next${d2.length > 21 ? ` is-long` : ``}" id="next" ${s2 ? l2 ? `href="/${c2.id}/1"` : `aria-disabled="true"` : `href="/${e2.id}/${t2 + 2}"`} title="${s2 && l2 ? tr(`Next lesson: {title}`, { title: f2 }) : ``}"><span class="btn-next__label">${d2}</span>${icon(s2 && !l2 ? `check` : `arrowRight`, { size: 15, stroke: 2.2 })}</a>
    </div>
    <div class="guide__hint">${icon(`keyboard`, { size: 13, stroke: 1.8 })}<span><kbd>←</kbd><kbd>→</kbd> ${tr(`step`)} · <kbd>P</kbd> autoplay · <kbd>I</kbd> coach · <kbd>B</kbd> break</span></div>`;
};
export const goalsHtml = (e2, step) => `<div class="goals__head"><span class="eyebrow">${tr(`You’ll learn`)}</span><span class="goals__count" id="goals-count">${e2.goals.filter((e3) => step >= e3.step).length} / ${e2.goals.length} hit</span></div><ul>${e2.goals.map((e3) => `<li${step >= e3.step ? ` class="is-hit"` : ``}><span class="check${step >= e3.step ? ` is-on` : ``}">${icon(`check`, { size: 11, stroke: 3 })}</span>${e3.text}</li>`).join(``)}</ul>`;
export const hudHtml = (e2, values) => e2.metrics.map((e3) => `<div class="chip" data-k="${e3}" data-level="${metrics[e3].level?.(values[e3]) ?? `none`}">
        <span class="chip__label">${icon(metrics[e3].icon, { size: 12, stroke: 2 })}${tr(metrics[e3].label)}</span>
        <span class="chip__value">${metrics[e3].fmt(values[e3])}</span>
      </div>`).join(``);
