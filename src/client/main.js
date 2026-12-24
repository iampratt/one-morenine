// Browser code. It takes over the HTML that the server sent.
import { LESSON_ID_MIGRATIONS } from '../content/syllabus.js';
import { allLessons, courseModules, lessonMeta, nextLesson } from '../lib/course.js';
import { cardSvg, goalsHtml, guideHtml, headHtml, hudHtml, legendHtml, markHtml, timelineHtml, navOf } from '../lib/html.js';
import { icon, iconShapes } from '../lib/icons.js';
import { metrics } from '../lib/metrics.js';
import { freshen } from '../lib/motion.js';
import { Stage } from '../lib/stage.js';
import { attachEntityInspector, createAutoPlay } from '../lib/stage-plus.js';
import { addRefs, seedRandom } from '../views/env.js';
import { createBreaker } from './breaker.js';
import { coachOpen, renderCoach, setCoach } from './coach.js';
import { saveCourse, startOffline } from './offline.js';
import { dueReviews, exportProgress, importProgress, progressLink, readLink, scheduleReview, store } from './store.js';

const one = (sel) => document.querySelector(sel);
const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const known = (id) => !!lessonMeta(id);
const migrate = (id) => LESSON_ID_MIGRATIONS[id] || id;

const state = {
  view: 'learn', lesson: null, step: 0, metrics: {}, open: new Set(), byWatch: false, busy: 0, redraw: false,
  done: new Set(), recent: [], progressOpen: store.get('progressOpen', false),
};
const readProgress = () => {
  const list = (key) => { const v = store.get(key, []); return Array.isArray(v) ? v : []; };
  state.done = new Set(list('done').map(migrate).filter(known));
  state.recent = list('recent').map((r) => ({ ...r, lessonId: migrate(r?.lessonId) })).filter((r) => known(r.lessonId));
};

let stage, stageBox, page, coachContext, inspector, watch, search, breaker;

// ---- Data ----
const pages = new Map();
export function load(path) {
  if (!pages.has(path)) {
    const job = fetch(`/data${path}`).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    pages.set(path, job);
    job.catch(() => pages.delete(path));
  }
  return pages.get(path);
}
const lessonData = new Map();
const lessonFor = async (id) => lessonData.get(id) || (await load(`/${id}/1`)).lesson;
const whenIdle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 400));

// ---- Address ----
const parse = (path = location.pathname) => {
  const [first, id, sub] = path.split('/').filter(Boolean);
  if (!first) return { view: 'start', id: null, sub: null };
  if (id === 'all' && !viewLoaders[first]) return { view: 'read', id: first, sub: null };
  return first !== 'start' && viewLoaders[first] ? { view: first, id: id || null, sub: sub || null } : { view: 'learn', id: first, step: (parseInt(id, 10) || 1) - 1 };
};
export function go(path) {
  if (path !== location.pathname) history.pushState(null, '', path);
  return route();
}
const goStep = (id, step) => go(`/${id}/${step + 1}`);

const viewLoaders = {
  start: () => import('../views/start.js'),
  practice: () => import('../views/practice.js'),
  blueprints: () => import('../views/blueprints.js'),
  interview: () => import('../views/interview.js'),
  progress: () => import('../views/progress.js'),
  build: () => import('../views/build.js'),
  glossary: () => import('../views/glossary.js'),
  read: async () => ({ show: (ctx) => { ctx.page.innerHTML = ctx.data.html; }, hide() {} }),
  cheatsheets: async () => ({ show: (ctx) => { ctx.page.innerHTML = ctx.data.html; fitNumbers(); }, hide() {} }),
};

// The browser makes the data of these pages itself, so they also work offline.
async function dataFor(at, path = location.pathname) {
  if (at.view === 'progress' && !at.id) return { title: 'My progress' };
  if (at.view === 'start') return load('/start');
  const page = at.view === 'build' && known(at.id) && !at.sub && (await viewLoaders.build()).pageOf(await lessonFor(at.id));
  return page || load(path);
}
// Gets the data and the code of a page before the click.
async function warm(path) {
  const at = parse(path);
  if (at.view === 'learn') await lessonFor(at.id);
  else await Promise.all([viewLoaders[at.view](), dataFor(at, path)]);
}
// The address that a link opens in this page, or null when the browser must open the link.
function pathOf(el) {
  const url = new URL(el.href, location.href);
  if (el.target || el.hasAttribute('download') || url.origin !== location.origin || url.hash) return null;
  if (el.dataset.nav !== 'learn') return url.pathname;
  const last = store.get('last', null);
  return last && known(migrate(last.lessonId)) ? `/${migrate(last.lessonId)}/${(last.step | 0) + 1}` : `/${allLessons[0].id}/1`;
}
// Gets the pages of the links that the reader can see: first the menu, then the text. The next click is then immediate.
let linksTimer;
function warmLinks() {
  clearTimeout(linksTimer);
  if (navigator.connection?.saveData) return;
  linksTimer = setTimeout(() => whenIdle(async () => {
    const seen = (el) => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const isReady = (path) => { const at = parse(path); return path === location.pathname || (at.view === 'learn' ? lessonData.has(at.id) || pages.has(`/${at.id}/1`) : pages.has(path)); };
    const paths = new Set([...document.querySelectorAll('.nav a[href], .window a[href]')].filter(seen).map(pathOf).filter((path) => path && !isReady(path)));
    // Offline, only saved pages exist, and a click still finds them.
    for (const path of [...paths].slice(0, 12)) if (navigator.onLine) await warm(path).catch(() => {});
  }), 600);
}
let current = null, borrowed = null;
async function route(first = null) {
  const turn = ++state.busy, at = parse(), byWatch = state.byWatch;
  state.byWatch = false;
  inspector.close();
  breaker.stop({ redraw: false });
  if (wordTip?.matches(':popover-open')) wordTip.hidePopover();
  setDrawer(false);
  try {
    if (at.view === 'learn') {
      const lesson = first?.lesson || lessonData.get(at.id) || await lessonFor(at.id);
      if (turn !== state.busy) return;
      lessonData.set(at.id, lesson);
      showLesson(lesson, Math.min(at.step, lesson.steps.length - 1), !!first);
      watch.onStepChange(byWatch);
    } else {
      watch.stop();
      const [view, data] = await Promise.all([viewLoaders[at.view](), first || dataFor(at)]);
      if (turn !== state.busy) return;
      addRefs(data.refs);
      showView(view, at, data, !!first);
    }
    warmLinks();
  } catch (error) {
    if (turn !== state.busy) return;
    console.error(error);
    if (first) throw error;
    if (!navigator.onLine) return toast('You are offline, and this page is not saved.', 'alert');
    location.assign(location.href); // The server can still send this page.
  }
}

// ---- Lesson page ----
function showLesson(lesson, step, first) {
  leaveView();
  const fresh = lesson.id !== state.lesson?.id || state.redraw, before = state.step, meta = lessonMeta(lesson.id);
  state.redraw = false;
  Object.assign(state, { lesson, step });
  remember(lesson.id, step);
  if (fresh) {
    if (!first) {
      one('#head').innerHTML = headHtml(lesson, meta);
      one('#legend').innerHTML = legendHtml(lesson.legend);
      one('#hud').innerHTML = hudHtml(lesson, lesson.steps[step].metrics);
      one('#timeline').innerHTML = timelineHtml(lesson, step);
      one('#goals').innerHTML = goalsHtml(lesson, step);
      for (const sel of ['#head', '#legend', '#timeline', '#hud', '#goals']) freshen(one(sel));
    }
    state.metrics = { ...lesson.steps[step].metrics };
    fitHead();
    stage.clear();
    stage.frame(lesson.steps.map((s) => s.scene));
    stage.goTo(lesson.steps[step].scene, { instant: first });
    state.open = new Set([meta.module.id]);
  } else if (step !== before) {
    stage.goTo(lesson.steps[step].scene);
    showMetrics(lesson, lesson.steps[step].metrics);
  }
  showSidebar();
  if (fresh) scrollToLesson(lesson.id);
  showTimeline(lesson, step);
  if (!first) showGuide(lesson, step, fresh ? 0 : Math.sign(step - before));
  showCheck();
  if (fresh || step !== before) setCoach(false);
  renderCoach(coachContext, lesson, step);
  fitFocus();
  document.title = `${plain(lesson.steps[step].title)} · ${plain(lesson.title)} · One More Nine`;
  const next = nextLesson(lesson.id);
  if (next) whenIdle(() => load(`/${next.id}/1`).catch(() => {}));
}
// DOMParser does not run scripts or load images from the text.
const plain = (html) => new DOMParser().parseFromString(String(html), 'text/html').body.textContent;

function remember(id, step) {
  const at = { lessonId: id, step };
  store.set('last', at);
  state.recent = [at, ...state.recent.filter((r) => r.lessonId !== id)].slice(0, 8);
  store.set('recent', state.recent);
  const all = store.get('seen', {}), seen = new Set(Array.isArray(all[id]) ? all[id] : []);
  if (!seen.has(step)) store.set('seen', { ...all, [id]: [...seen, step] });
}
const stepsLeft = (lesson) => {
  const seen = new Set(store.get('seen', {})[lesson.id] || []);
  return lesson.steps.map((_, i) => i).filter((i) => !seen.has(i));
};

function showGuide(lesson, step, direction) {
  const guide = one('#guide');
  guide.querySelectorAll('.guide__ghost').forEach((g) => g.remove());
  const old = direction && !reduced() ? guide.querySelector('.guide__content') : null;
  const box = old && { top: old.offsetTop, left: old.offsetLeft, width: old.offsetWidth, height: old.offsetHeight, scroll: old.scrollTop };
  const focused = guide.contains(document.activeElement) ? document.activeElement.id : null;
  old?.remove();
  guide.innerHTML = guideHtml(lesson, step);
  if (focused) (one(`#${CSS.escape(focused)}[href]`) || one('#back[href]'))?.focus({ preventScroll: true });
  const content = guide.querySelector('.guide__content');
  content.style.setProperty('--slide', `${direction * 36}px`);
  content.classList.add('is-in');
  if (!old) return;
  old.className = 'guide__content guide__ghost';
  old.inert = true;
  old.setAttribute('aria-hidden', 'true');
  old.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
  old.style.cssText = `top:${box.top}px;left:${box.left}px;width:${box.width}px;height:${box.height}px;--slide:${-direction * 36}px`;
  guide.appendChild(old);
  old.scrollTop = box.scroll;
  setTimeout(() => old.remove(), 200);
}

function showTimeline(lesson, step) {
  document.querySelectorAll('.timeline__steps li').forEach((li, i) => {
    li.classList.toggle('is-current', i === step);
    li.classList.toggle('is-done', i < step);
    const a = li.firstElementChild;
    if (i === step) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  });
  one('#tl-fill').style.width = `${(step / (lesson.steps.length - 1)) * 100}%`;
  one('#tl-count').textContent = `Step ${step + 1} of ${lesson.steps.length}`;
  let hits = 0;
  one('#goals').querySelectorAll('li').forEach((li, i) => {
    const hit = step >= lesson.goals[i].step;
    hits += hit;
    li.classList.toggle('is-hit', hit);
    li.querySelector('.check').classList.toggle('is-on', hit);
  });
  one('#goals-count').textContent = `${hits} / ${lesson.goals.length} hit`;
  fitTimeline();
}

// Moves the numbers in the chips to their new values. It reads all sizes first, then writes.
function showMetrics(lesson, values) {
  const chips = lesson.metrics.map((key) => {
    const el = one(`.chip[data-k="${key}"]`), kind = metrics[key], from = state.metrics[key], to = values[key];
    el.dataset.level = kind.level ? kind.level(to) : 'none';
    state.metrics[key] = to;
    return { el, text: el.querySelector('.chip__value'), kind, from, to, width: el.offsetWidth };
  }).filter((c) => c.from !== c.to);
  for (const c of chips) { c.el.style.width = ''; c.text.textContent = c.kind.fmt(c.to); c.el.classList.remove('is-changed'); }
  for (const c of chips) c.end = c.el.offsetWidth;
  const token = (state.chipTurn = {}), start = performance.now();
  if (reduced()) return;
  for (const c of chips) { c.el.classList.add('is-changed'); c.counts = typeof c.from === 'number' && typeof c.to === 'number'; }
  const frame = (now) => {
    if (state.chipTurn !== token) return;
    const t = Math.min(1, (now - start) / 700), k = 1 - (1 - t) ** 3;
    for (const c of chips) {
      c.el.style.width = t < 1 ? `${c.width + (c.end - c.width) * k}px` : '';
      if (c.counts) c.text.textContent = c.kind.fmt(t < 1 ? c.from + (c.to - c.from) * k : c.to);
    }
    if (t < 1) requestAnimationFrame(frame);
  };
  if (chips.length) frame(start);
}

const stepNames = (left) => (left.length > 3 ? `the ${left.length} steps that you did not open` : `${left.length === 1 ? 'step' : 'steps'} ${left.map((i) => i + 1).join(', ')}`);
function showCheck() {
  const note = one('#check-note');
  if (!note) return;
  const left = stepsLeft(state.lesson), due = dueReviews().some(([id]) => id === state.lesson.id);
  if (due) note.textContent = 'This lesson is due for review. Answer the question again.';
  else if (state.done.has(state.lesson.id)) note.textContent = 'You completed this lesson.';
  else if (left.length) note.textContent = `Read ${stepNames(left)} and answer this question to complete the lesson.`;
}
function answerCheck(button) {
  const { lesson } = state, right = +button.dataset.check === lesson.check.answer, note = one('#check-note'), left = stepsLeft(lesson);
  button.classList.add('is-picked', right ? 'opt--best' : 'opt--bad');
  if (!right) { note.textContent = 'Not quite. Try another answer.'; return; }
  document.querySelectorAll('[data-check]').forEach((b) => { b.disabled = true; });
  scheduleReview(lesson.id, lesson.steps.length - 1);
  if (!left.length) { state.done.add(lesson.id); store.set('done', [...state.done]); showSidebar(); }
  note.innerHTML = `<b>Right.</b> ${lesson.check.why}${left.length ? ` To complete the lesson, read ${stepNames(left)}.` : ' Lesson complete.'}`;
}

// ---- Meanings of hard words ----
let wordTip;
function showWord(word) {
  if (!wordTip) {
    wordTip = Object.assign(document.createElement('div'), { className: 'word-tip' });
    wordTip.setAttribute('role', 'status');
    wordTip.setAttribute('popover', 'auto');
    document.body.append(wordTip);
  }
  const name = document.createElement('b'), box = word.getBoundingClientRect();
  name.textContent = word.textContent;
  wordTip.replaceChildren(name, word.title);
  wordTip.showPopover?.();
  const { offsetWidth: w, offsetHeight: h } = wordTip, below = box.bottom + 8 + h < innerHeight;
  wordTip.style.left = `${Math.max(8, Math.min(box.left, innerWidth - w - 8))}px`;
  wordTip.style.top = `${below ? box.bottom + 8 : box.top - h - 8}px`;
}

// ---- Diagram names and keyboard access ----
// A box that scrolls must get the focus, so that the arrow keys can move it.
function fitFocus() {
  for (const el of document.querySelectorAll('#hud, #legend, #guide .guide__content')) {
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) el.tabIndex = 0; else el.removeAttribute('tabindex');
  }
}
const inspectable = (type) => !['zone', 'panel', 'ring'].includes(type);
function prepareEntity(ent) {
  if (!inspectable(ent.cur.type)) return;
  ent.el.setAttribute('tabindex', '0');
  ent.el.setAttribute('role', 'button');
  ent.el.setAttribute('aria-label', plain([].concat(ent.cur.label || ent.id).join(' ')) || ent.id);
}

// ---- Sidebar ----
function showSidebar() {
  const id = state.view === 'learn' ? state.lesson?.id : null;
  for (const m of courseModules) {
    const box = one(`#course .mod[data-mod="${m.id}"]`), open = state.open.has(m.id);
    box.classList.toggle('is-open', open);
    box.querySelector('.mod__head').setAttribute('aria-expanded', open);
    box.querySelector('.mod__clip').inert = !open;
    const count = m.lessons.filter((l) => state.done.has(l.id)).length;
    box.querySelector('.mod__count').textContent = `${count}/${m.lessons.length}`;
    for (const l of m.lessons) {
      const li = box.querySelector(`[data-lesson="${l.id}"]`), a = li.querySelector('a'), done = state.done.has(l.id);
      li.classList.toggle('is-current', l.id === id);
      a.classList.toggle('btn-pop', l.id === id);
      if (l.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      if ((li.dataset.done === 'true') !== done) { li.dataset.done = done; li.querySelector('.lesson__markbox').innerHTML = done ? markHtml() : ''; }
    }
    const row = one(`#progress li[data-mod="${m.id}"]`), check = row.querySelector('.check');
    check.classList.toggle('is-on', count === m.lessons.length);
    check.classList.toggle('is-part', count > 0 && count < m.lessons.length);
    row.querySelector('.progress__count').textContent = `${count}/${m.lessons.length}`;
  }
  const box = one('#progress');
  box.classList.toggle('is-open', state.progressOpen);
  box.querySelector('.progress__head').setAttribute('aria-expanded', state.progressOpen);
  box.querySelector('.progress__clip').inert = !state.progressOpen;
  box.querySelector('.progress__pct').textContent = `${state.done.size} / ${allLessons.length}`;
  box.querySelector('.bar span').style.width = `${Math.max((state.done.size / allLessons.length) * 100, 2)}%`;
}
function scrollToLesson(id) {
  const list = one('#course'), li = list.querySelector(`[data-lesson="${id}"]`), a = list.getBoundingClientRect(), b = li.getBoundingClientRect();
  if (b.top < a.top + 4 || b.bottom > a.bottom - 4) list.scrollTo({ top: list.scrollTop + b.top - a.top - a.height / 3, behavior: 'instant' });
}

// ---- Other pages ----
const viewContext = {
  store,
  legend: legendHtml,
  toast: (text, name) => toast(text, name),
  borrowStage(host, options = {}) {
    borrowed = options;
    host.replaceChildren(stageBox);
    stage.reset();
    stage.paused = reduced();
    showPause();
    one('#hud').innerHTML = one('#legend').innerHTML = '';
    state.redraw = true;
    return stage;
  },
  returnStage() {
    if (!borrowed) return;
    borrowed = null;
    stage.reset();
    one('.sheet').insertBefore(stageBox, one('#timeline'));
    one('#hud').innerHTML = one('#legend').innerHTML = '';
  },
};
function setSection(view) {
  state.view = view;
  const box = one('.window');
  if (view === 'learn') delete box.dataset.section; else box.dataset.section = view;
  one('.sheet').hidden = view !== 'learn';
  page.hidden = view === 'learn';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const now = a.dataset.nav === navOf(view);
    a.classList.toggle('btn-pop', now);
    a.classList.toggle('is-active', now);
    if (now) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function leaveView() {
  if (state.view === 'learn') return;
  current?.hide();
  current = null;
  viewContext.returnStage();
  page.innerHTML = '';
  setSection('learn');
  toTop();
}
const toTop = () => root.dataset.layout === 'stack' && scrollTo(0, 0);
function showView(view, at, data, first) {
  if (current && current !== view) { current.hide(); viewContext.returnStage(); }
  if (first) one('.sheet').insertBefore(stageBox, one('#timeline'));
  setFull(false);
  setSection(at.view);
  Object.assign(viewContext, { page, data, item: data.item });
  const keep = current === view && view.keepsScroll?.(at.id);
  current = view;
  if (first) seedRandom(at.id);
  // The server HTML of list pages is complete. Interview pages show saved progress, so they draw again.
  if (at.view === 'practice' && !at.id) { view.hide(); page.innerHTML = data.html; showPracticeProgress(view); }
  else if (at.view === 'build' && !at.id) { view.hide(); page.innerHTML = data.html; view.showBuilt(page, store); }
  else if (at.view === 'blueprints' && !at.id) { view.hide(); page.innerHTML = data.html; }
  else view.show(viewContext, at.id, at.sub);
  seedRandom(null);
  if (!keep && !first) { page.scrollTop = 0; toTop(); }
  showSidebar();
  fitFocus();
  document.title = `${data.title} · One More Nine`;
}
function showPracticeProgress(view) {
  const saved = store.get('practice', {}), cards = [...page.querySelectorAll('[data-ex]')];
  for (const card of cards) {
    const kind = card.dataset.kind, html = view.statusHtml({ kind }, saved[card.dataset.ex]);
    if (html) card.querySelector('.pr-card__meta').insertAdjacentHTML('afterend', html);
  }
  const tag = page.querySelector('.pg__tags .tag');
  if (tag) tag.lastChild.textContent = `${cards.filter((c) => saved[c.dataset.ex]?.done).length} of ${cards.length} done`;
  const due = dueReviews().filter(([id]) => known(id)), missed = Object.entries(store.get('missed', {})).filter(([, m]) => m?.q);
  if (!due.length && !missed.length) return;
  const item = (href, title, note) => `<a class="card pr-card" href="${href}"><div class="pr-card__title">${title}</div><div class="pr-card__blurb">${note}</div></a>`;
  const section = document.createElement('section');
  section.className = 'pg-sec';
  section.innerHTML = `<header class="pg-sec__head"><span class="tile tile--violet">${icon('replay', { size: 15, stroke: 2 })}</span><h2 class="pg-sec__title">Review today</h2><span class="pg-sec__note">Lessons that are due again, and quiz questions that you missed.</span></header>
    <div class="pr-grid">${due.slice(0, 9).map(([id, r]) => item(`/${id}/${(r.step | 0) + 1}`, lessonMeta(id).title, 'Answer the check question again.')).join('')}<!--missed--></div>`;
  for (const [, m] of missed.slice(0, 9)) {
    const a = document.createElement('a');
    a.className = 'card pr-card';
    a.href = `/practice/${encodeURIComponent(m.ex)}`;
    a.innerHTML = '<div class="pr-card__title">Missed question</div><div class="pr-card__blurb"></div>';
    a.lastChild.textContent = plain(m.q);
    section.querySelector('.pr-grid').append(a);
  }
  page.querySelector('.pg__head').after(section);
}
function fitNumbers() {
  for (const el of document.querySelectorAll('.cs-num b')) {
    el.style.fontSize = el.style.whiteSpace = '';
    const ratio = el.scrollWidth / el.clientWidth;
    if (ratio <= 1.002) continue;
    el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * Math.max(0.8, 1 / ratio) - 0.05).toFixed(2)}px`;
    if (el.scrollWidth > el.clientWidth + 1) el.style.whiteSpace = 'normal';
  }
}

// ---- Layout, tools, theme ----
function fitText(el, min) {
  if (!el) return;
  el.style.fontSize = '';
  const ratio = el.scrollWidth / el.clientWidth;
  if (ratio > 1.002) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * Math.max(min, 1 / ratio) - 0.05).toFixed(2)}px`;
}
const fitHead = () => { fitText(one('#head .title'), 0.8); fitText(one('#head .subtitle'), 0.88); };
function fitTimeline() {
  const steps = one('.timeline__steps');
  if (!steps) return;
  const width = steps.clientWidth / Math.max(1, steps.children.length);
  one('#timeline').classList.toggle('is-tight', width > 0 && width < 70);
}
function onResize() {
  window.setLayout();
  if (root.dataset.layout === 'desktop') setDrawer(false);
  fitTimeline();
  fitHead();
  fitNumbers();
  stage.refit();
  fitFocus();
}
function setDrawer(open) {
  if (open === root.classList.contains('is-drawer')) return;
  root.classList.toggle('is-drawer', open);
  one('#menu-btn').setAttribute('aria-expanded', open);
  if (open) { if (state.lesson) scrollToLesson(state.lesson.id); setTimeout(() => one('#drawer-close').focus({ preventScroll: true }), 50); }
  else if (one('#sidebar').contains(document.activeElement)) one('#menu-btn').focus({ preventScroll: true });
}
function setFull(full) {
  stageBox.classList.toggle('is-full', full);
  root.classList.toggle('has-full', full);
  breaker.place();
  const button = stageBox.querySelector('#expand');
  button.innerHTML = icon(full ? 'collapse' : 'expand', { size: 15, stroke: 2 });
  button.title = full ? 'Exit full screen (F)' : 'Full screen (F)';
  button.setAttribute('aria-label', full ? 'Exit full screen' : 'Show the diagram full screen');
}
function showPause() {
  const button = stageBox.querySelector('#pause'), { paused } = stage;
  button.innerHTML = `${icon(paused ? 'play' : 'pause', { size: 15, stroke: 2 })}<span>${paused ? 'Play' : 'Pause'}</span>`;
  button.title = `${paused ? 'Play' : 'Pause'} traffic (Space)`;
  button.classList.toggle('is-on', paused);
}
const togglePause = () => { watch.stop(); stage.paused = !stage.paused; showPause(); };
const toggleWatch = () => {
  breaker.stop();
  if (stage.paused && !reduced()) { stage.paused = false; showPause(); } watch.toggle(); };
function replay() {
  if (borrowed) return borrowed.replay?.();
  breaker.stop({ redraw: false });
  const { lesson, step } = state, before = lesson.steps[step - 1];
  if (before) stage.goTo(before.scene, { instant: true }); else stage.clear();
  stage.goTo(lesson.steps[step].scene);
}
const theme = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');
function showTheme() {
  const dark = theme() === 'dark', button = one('#theme-btn');
  button.innerHTML = icon(dark ? 'sun' : 'moon', { size: 16, stroke: 2 });
  button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  button.title = dark ? 'Light theme' : 'Dark theme';
  one('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--paper').trim() || '#f4ebe0');
}
function setTheme(next) {
  root.dataset.theme = next;
  store.set('theme', next);
  showTheme();
  stage.retheme();
  const card = one('#guide .guide__content .guide__card');
  if (card && state.lesson) card.innerHTML = cardSvg(state.lesson.steps[state.step]);
}
function changeTheme() {
  const next = theme() === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || reduced()) return setTheme(next);
  const r = one('#theme-btn').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme(next)).ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
    { duration: 560, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {});
}
let toastBox, toastTimer;
function toast(text, name = 'sparkles') {
  toastBox.innerHTML = `<span class="toast__icon">${icon(name, { size: 16, stroke: 2 })}</span><b class="toast__text"></b>`;
  toastBox.lastChild.textContent = text;
  toastBox.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove('is-on'), 2800);
}

// Starts the search server while the reader types. The number stops an answer from the cache.
const wakeSearch = () => fetch(`/api/search?t=${Date.now()}`).catch(() => {});
async function openSearch() {
  if (!search) {
    wakeSearch();
    const get = (path) => fetch(path).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
    search = Promise.all([import('../lib/search.js'), get('/data/lessons')]).then(([{ createSearch }, start]) => createSearch({
      start, find: (q) => get(`/api/search?q=${encodeURIComponent(q.slice(0, 80))}`),
      getState: () => ({ lessonId: state.lesson?.id, step: state.step, done: state.done, recent: state.recent }),
      onPick: (path) => go(path), onOpen: wakeSearch,
    }));
    search.catch(() => { search = null; });
  }
  try { (await search).open(); } catch { toast('Search did not load. Check your connection.', 'alert'); }
}

// ---- Progress on another device ----
async function copyLink() {
  try {
    const link = await progressLink(location.origin);
    if (link.length > 60000) return toast('Your progress is too long for a link. Use "Save to file" in the menu.', 'alert');
    await navigator.clipboard.writeText(link);
    toast('Link copied. Open it on your other device.', 'check');
  } catch { toast('This browser cannot copy the link. Use "Save to file" in the menu.', 'alert'); }
}
// The site moves to a new address when NEXT_PUBLIC_MOVE has both: "https://old.example https://new.example". A visit to the old address then takes the progress along.
const [oldHome, newHome] = (process.env.NEXT_PUBLIC_MOVE || '').split(' ');
const canMove = () => !!newHome && location.origin === oldHome && navigator.onLine && !location.hash.startsWith('#move=');
async function moveHome() {
  const link = await progressLink(newHome, location.pathname);
  // shortcut: browsers cut very long addresses. A reader with more progress stays here and can use "Save to file".
  if (link.length > 500000) return false;
  location.replace(link);
  return true;
}
async function takeLink() {
  const code = /^#move=([\w-]+)$/.exec(location.hash)?.[1];
  if (!code) return;
  history.replaceState(null, '', location.pathname);
  // Only our old address may add progress without a question. The same progress comes in one time.
  const moved = !!newHome && location.origin === newHome && document.referrer.startsWith(`${oldHome}/`);
  if (moved && store.get('movedIn', '') === code) return;
  try {
    const text = await readLink(code);
    if (!moved && !confirm('Add the progress and notes from this link to this device?')) return;
    importProgress(text); readProgress(); await route();
    if (moved) store.set('movedIn', code);
    toast(moved ? 'This is our new address. Your progress is here too.' : 'Progress added.', 'check');
  } catch { toast('This progress link is not complete. Copy it again.', 'alert'); }
}

// ---- Events ----
function wire() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = e.target.closest('a[href], .word, #link-progress, [data-check], .mod__head, .progress__head');
    if (!el) return;
    if (el.matches('.word')) return showWord(el);
    if (el.matches('#link-progress')) return copyLink();
    if (el.matches('[data-check]')) return answerCheck(el);
    if (el.matches('.mod__head')) { const { mod } = el.dataset; state.open = new Set(state.open.has(mod) ? [] : [mod]); return showSidebar(); }
    if (el.matches('.progress__head')) { state.progressOpen = !state.progressOpen; store.set('progressOpen', state.progressOpen); return showSidebar(); }
    const path = pathOf(el);
    if (!path) return;
    e.preventDefault();
    if (el.closest('#guide, #timeline')) watch.stop();
    go(path);
  });
  // A mouse that only crosses a link loads nothing. A touch loads at once.
  let warmTimer;
  document.addEventListener('pointerover', (e) => {
    clearTimeout(warmTimer);
    const el = e.target.closest('a[href]'), path = el && !navigator.connection?.saveData && pathOf(el);
    if (path) warmTimer = setTimeout(() => warm(path).catch(() => {}), e.pointerType === 'mouse' ? 80 : 0);
  }, { passive: true });
  addEventListener('popstate', () => route());
  addEventListener('scroll', warmLinks, { passive: true, capture: true });
  const tool = (sel) => stageBox.querySelector(sel);
  tool('#watch').onclick = toggleWatch;
  tool('#speed').onclick = () => watch.cycleSpeed(1);
  tool('#replay').onclick = replay;
  tool('#break').onclick = breaker.toggle;
  tool('#pause').onclick = togglePause;
  tool('#expand').onclick = () => setFull(!stageBox.classList.contains('is-full'));
  tool('#fit').onclick = () => stage.fit();
  one('#theme-btn').onclick = changeTheme;
  one('#menu-btn').onclick = () => setDrawer(true);
  one('#drawer-close').onclick = one('#drawer-backdrop').onclick = () => setDrawer(false);
  // The eye in the logo looks at the pointer.
  const logo = one('.logo');
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = logo.getBoundingClientRect(), x = e.clientX - box.left - box.width / 2, y = e.clientY - box.top - box.height / 3, far = Math.max(40, Math.hypot(x, y));
    logo.style.setProperty('--look-x', `${((x / far) * 2.6 - 2).toFixed(1)}px`); logo.style.setProperty('--look-y', `${((y / far) * 2.6 + 2).toFixed(1)}px`);
  }, { passive: true });
  one('#search-open').onclick = openSearch;
  one('#save-progress').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }));
    a.download = 'one-more-nine-progress.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  one('#save-offline').onclick = async ({ currentTarget: button }) => {
    button.disabled = true;
    try {
      await Promise.all([saveCourse((part) => { button.textContent = `Saving ${Math.round(part * 100)}%`; }), import('../lib/search.js'), ...Object.values(viewLoaders).map((get) => get())]);
      toast('All lessons are saved. You can read them with no network.', 'check');
      button.textContent = 'Saved for offline';
    } catch (error) { button.textContent = 'Save for offline'; toast(navigator.onLine ? error.message : 'You are offline.', 'alert'); }
    button.disabled = false;
  };
  one('#load-progress').onclick = () => one('#progress-file').click();
  one('#progress-file').onchange = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    try { importProgress(await file.text()); readProgress(); showSidebar(); toast('Progress loaded.', 'check'); }
    catch (error) { toast(error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message, 'alert'); }
  };
  stage.onSwipe = (d) => { const n = state.step + d; if (state.view === 'learn' && state.lesson.steps[n]) { watch.stop(); goStep(state.lesson.id, n); } };
  stage.onView = (zoomed, parts) => {
    const fit = tool('#fit');
    fit.hidden = !zoomed;
    fit.classList.toggle('tool--all', !!parts);
    fit.lastElementChild.textContent = parts ? `See all ${parts}` : 'Fit';
    if (parts) fit.setAttribute('aria-label', `See all ${parts} parts of the diagram`); else fit.removeAttribute('aria-label');
  };
  stage.onCards = (shown) => root.classList.toggle('cards-inline', !shown);
  stage.onEntity = prepareEntity;
  addEventListener('resize', onResize);
  addEventListener('keydown', onKey);
}
function onKey(e) {
  if (e.defaultPrevented) return;
  const typing = e.target.closest?.('input, textarea, select, [contenteditable], [role="dialog"]');
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') { if (!one('.sx')) { e.preventDefault(); openSearch(); } return; }
  if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/' && !one('.sx')) { e.preventDefault(); return void openSearch(); }
  if (e.key === 'Escape') { if (breaker.isOn()) return breaker.stop(); if (stageBox.classList.contains('is-full')) setFull(false); return setDrawer(false); }
  const pressable = e.target.closest?.('button, a, summary, [role="button"]');
  if (e.key === 'Enter' || e.key === ' ') {
    if (e.target.matches?.('.ent')) { e.preventDefault(); return void e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    if (pressable) return;
  }
  if (state.view !== 'learn' || !state.lesson) return;
  const { lesson, step } = state, move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (move) { if (lesson.steps[step + move]) { watch.stop(); goStep(lesson.id, step + move); } return; }
  const actions = {
    p: toggleWatch, r: replay, '[': () => watch.cycleSpeed(-1), ']': () => watch.cycleSpeed(1), 0: () => stage.fit(), ' ': togglePause, b: breaker.toggle, f: () => setFull(!stageBox.classList.contains('is-full')),
    i: () => { const open = !coachOpen(); setCoach(open); if (open) watch.stop(); renderCoach(coachContext, lesson, step); },
  };
  const run = actions[e.key.toLowerCase()];
  if (run) { e.preventDefault(); run(); }
}

export function start() {
  if (state.started) return;
  state.started = true;
  // The move comes first: a started page writes the last place, and the progress would look new at each visit.
  if (canMove()) return void moveHome().then((gone) => gone || startPage(), startPage);
  startPage();
}
function startPage() {
  root.classList.add('is-starting');
  readProgress();
  page = one('#page');
  stageBox = one('.stage');
  const canvas = stageBox.querySelector('#canvas'), still = canvas.querySelector('svg');
  toastBox = Object.assign(document.createElement('div'), { className: 'toast' });
  toastBox.setAttribute('role', 'status');
  one('.window').append(toastBox);
  stage = new Stage(canvas);
  stage.paused = reduced();
  still?.remove();
  inspector = attachEntityInspector(canvas, () => stage.scene, (name) => icon(iconShapes[name] ? name : 'box', { size: 14, stroke: 2.1 }));
  breaker = createBreaker({
    stage, canvas, button: stageBox.querySelector('#break'), getScene: () => state.lesson.steps[state.step].scene,
    onStart: () => { watch.stop(); inspector.close(); if (stage.paused && !reduced()) togglePause(); },
  });
  watch = createAutoPlay({
    getLesson: () => state.lesson, getStep: () => state.step, bar: one('#timeline'),
    goTo: (id, step, { fromAuto } = {}) => { state.byWatch = !!fromAuto; goStep(id, step); },
    onTick: (part, seconds) => {
      const button = stageBox.querySelector('#watch'), left = button.querySelector('.tool__left'), text = `${seconds}s`;
      button.style.setProperty('--left', part.toFixed(3));
      if (left && left.textContent !== text) left.textContent = text;
    },
    onState: ({ playing, speed }) => {
      const button = stageBox.querySelector('#watch');
      button.classList.toggle('is-on', playing);
      button.innerHTML = `${icon(playing ? 'pause' : 'play', { size: 14, stroke: 2.2 })}<span>${playing ? 'Stop' : 'Autoplay'}</span>${playing ? '<b class="tool__left" aria-hidden="true"></b>' : ''}`;
      button.style.setProperty('--left', 0);
      if (playing && !button.dataset.on) toast('Autoplay is on. The next step opens by itself.', 'play');
      if (playing) button.dataset.on = 1; else delete button.dataset.on;
      stageBox.querySelector('#speed span').textContent = `${speed}×`;
      stage.pace = speed; // The dots also move at this speed.
    },
  });
  coachContext = { stopWatch: () => watch.stop() };
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) one('#search-key').textContent = 'Ctrl K';
  wire();
  showPause();
  showTheme();
  window.setLayout();
  const sent = JSON.parse(one('#page-data').textContent), at = parse();
  // Offline, the service worker can send the HTML of another page. Then the data of this address loads next.
  const same = sent.view === at.view && sent.id === at.id && (at.view === 'learn' ? sent.step === at.step : sent.sub === at.sub);
  whenIdle(() => startOffline().catch(() => {}));
  if (!same) { one('.sheet').insertBefore(stageBox, one('#timeline')); page.innerHTML = ''; setSection('learn'); }
  route(same ? sent : null).then(takeLink).then(() => { if (location.hash === '#search') { history.replaceState(null, '', location.pathname); openSearch(); } }).finally(() => requestAnimationFrame(() => requestAnimationFrame(() => { root.classList.remove('is-starting'); root.dataset.ready = ''; })));
}
