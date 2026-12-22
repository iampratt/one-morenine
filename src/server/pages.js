import { EXTRA_LESSONS, LESSON_ID_MIGRATIONS } from '../content/index.js';
import { coreLessons } from '../content/core-lessons.js';
import { PRACTICE_CORE } from '../content/practice-core.js';
import { EXTRA_PRACTICE } from '../content/practice.js';
import { scenarios } from '../content/scenarios.js';
import { CHECKS } from '../content/checks.js';
import { QUEUE_NAMES } from '../content/queue-names.js';
import { tellStories } from '../content/stories/index.js';
import { LEGEND_NAMES } from '../content/legend-names.js';
import { marker } from '../content/words.js';
import { SOURCES } from '../content/sources.js';
import { blueprints, blueprintIndex } from '../content/blueprints-core.js';
import { LESSON_INTERVIEW_LENS, MOCK_PROMPTS, ROLE_TRACKS } from '../content/interview.js';
import { loadPackForModule } from '../content/step-tips/index.js';
import { allLessons, lessonMeta } from '../lib/course.js';
import { goalsHtml, guideHtml, headHtml, hudHtml, legendHtml, shellHtml, timelineHtml } from '../lib/html.js';
import { sceneSvg } from '../lib/stage.js';
import { addRefs, renderFixed } from '../views/env.js';
import * as cheatsheets from '../views/cheatsheets.js';
import * as practiceView from '../views/practice.js';
import * as blueprintView from '../views/blueprints.js';
import * as interviewView from '../views/interview.js';

export const lessons = { ...coreLessons, ...EXTRA_LESSONS };
addRefs(lessons);

tellStories(lessons);

// Queues that are not in a zone get a tray, so that their dots do not look lost.
function addTrays(data) {
  if (!data || typeof data !== 'object') return;
  if (!data.entities) return Object.values(data).forEach(addTrays);
  const parts = Object.values(data.entities), inside = (q, z) => z.type === 'zone' && q.x >= z.x0 - 1 && q.x <= z.x1 + 1 && q.y >= z.y0 - 1 && q.y <= z.y1 + 1;
  for (const q of parts) if (q.type === 'queue') q.tray = !parts.some((z) => inside(q, z));
}
[lessons, PRACTICE_CORE, EXTRA_PRACTICE, blueprints].forEach(addTrays);
for (const lesson of Object.values(lessons)) {
  const used = JSON.stringify(lesson.steps.map((s) => s.scene.flows));
  lesson.legend = [...(lesson.legend || []), ...Object.entries(LEGEND_NAMES[lesson.id] || {})].filter((x) => { const kind = [].concat(x)[0]; return kind === 'res' || used.includes(`"${kind}"`) || (kind === 'req' && /\{(?![^{}]*"kind")/.test(used)); });
}
for (const { id, steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  for (const [key, q] of Object.entries(scene.entities)) if (q.tray) q.label ||= QUEUE_NAMES[`${id}/${i + 1}:${key}`] || QUEUE_NAMES[`${id}:${key}`];
});

// A scenario can name a lesson step ("caching/3") in place of a diagram.
const sceneAt = (ref) => {
  if (typeof ref !== 'string') return ref;
  const [id, step] = ref.split('/'), { scene } = lessons[id].steps[step - 1];
  const parts = Object.entries(scene.entities).filter(([, e]) => e.type !== 'panel');
  return parts.length ? { ...scene, entities: Object.fromEntries(parts) } : scene; // Some diagrams have only panels.
};
const withScenes = (s) => ({ ...s, start: { ...s.start, scene: sceneAt(s.start.scene) }, options: s.options.map((o) => ({ ...o, scene: sceneAt(o.scene) })) });

export const exercises = [...PRACTICE_CORE, ...EXTRA_PRACTICE, ...scenarios(lessons).map(withScenes)];
practiceView.exercises.splice(0, Infinity, ...exercises);
Object.assign(blueprintView.all, blueprints);
blueprintView.index.splice(0, Infinity, ...blueprintIndex);

const quizFor = {};
for (const e of EXTRA_PRACTICE) for (const q of e.questions || []) quizFor[String(q.see).split('/')[0]] ||= q;

export const plain = (html) => String(html).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Collects the titles of each lesson step that some data links to.
function refsOf(data) {
  const out = {};
  for (const [, id, step] of JSON.stringify(data).matchAll(/"([a-z][\w-]*)\/(\d+)"/g)) {
    const lesson = lessons[id], at = lesson?.steps[step - 1];
    if (at) (out[id] ||= { title: lesson.title, minutes: lesson.minutes, steps: {} }).steps[step - 1] = { title: at.title };
  }
  return out;
}

const withWords = (id) => (s) => {
  const texts = [...s.body, s.callout?.text || ''], mark = marker(id, texts);
  return { ...s, body: s.body.map(mark), callout: s.callout && { ...s.callout, text: mark(s.callout.text) } };
};

async function lessonPage(id, step) {
  const base = lessons[id], at = base.steps[step];
  const tips = (await loadPackForModule(lessonMeta(id).module.id))?.[id] || null;
  const mock = MOCK_PROMPTS.find((m) => m.lesson === id);
  const coach = { lens: LESSON_INTERVIEW_LENS[id], tips, mock: mock && { id: mock.id, title: mock.title } };
  const lesson = { ...base, steps: base.steps.map(withWords(id)), check: CHECKS[id] || quizFor[id] || null, sources: SOURCES[id] || [], coach };
  return { view: 'learn', id, step, lesson, title: `${plain(at.title)} · ${plain(base.title)}`, description: plain(at.body[0]).slice(0, 200) };
}

const views = {
  practice(id, sub) {
    if (!id) return { title: 'Practice' };
    const index = exercises.findIndex((e) => e.id === id);
    if (index < 0 || sub) return null;
    const found = exercises[index];
    const item = { ...(found.options ? withScenes(found) : found), index, next: { id: exercises[(index + 1) % exercises.length].id } };
    return { title: `${plain(item.title)} · Practice`, description: plain(item.blurb), item, refs: refsOf(item) };
  },
  blueprints(id, sub) {
    if (!id) return { title: 'Blueprints' };
    const item = Object.hasOwn(blueprints, id) && blueprints[id];
    if (!item || (sub && !item.stages[sub - 1])) return null;
    return { title: `${plain(item.title)} · Blueprints`, description: plain(item.blurb), item, refs: refsOf(item) };
  },
  cheatsheets(id, sub) {
    if (!id) return { title: 'Cheatsheets', html: cheatsheets.listHtml() };
    const sheet = !sub && Object.hasOwn(cheatsheets.sheets, id) && cheatsheets.sheets[id];
    return sheet ? { title: `${plain(sheet.title)} · Cheatsheet`, description: plain(sheet.summary), html: cheatsheets.detailHtml(sheet) } : null;
  },
  interview(id, sub) {
    const known = !id || (!sub && ['mocks', 'rubrics', 'behavioral'].includes(id)) || (id === 'role' && ROLE_TRACKS.some((r) => r.id === sub)) || (id === 'mock' && MOCK_PROMPTS.some((m) => m.id === sub));
    return known ? { refs: Object.fromEntries(allLessons.map((l) => [l.id, { title: l.title, minutes: lessons[l.id].minutes }])) } : null;
  },
};
const viewModules = { practice: practiceView, blueprints: blueprintView, interview: interviewView };

// Everything the browser needs for one address. Returns null when unknown, or { redirect }.
export async function pageData(slug = []) {
  const [first, second, third] = slug;
  if (slug.length > 3) return null;
  if (!first) return lessonPage(allLessons[0].id, 0);
  if (Object.hasOwn(views, first)) {
    const data = views[first](second, third);
    if (!data) return null;
    const page = { view: first, id: second || null, sub: third || null, description: 'Practice, blueprints, cheatsheets and interview preparation for software engineers.', ...data };
    if (!page.html && !page.item) {
      page.html = renderFixed(null, (ctx) => { const title = viewModules[first].show(ctx, page.id, page.sub); page.title ||= title; }).page;
    }
    return page;
  }
  const id = Object.hasOwn(LESSON_ID_MIGRATIONS, first) ? LESSON_ID_MIGRATIONS[first] : first;
  if (!Object.hasOwn(lessons, id) || !lessonMeta(id) || third) return null;
  if (id !== first || second === undefined) return { redirect: `/${id}/${/^\d+$/.test(second) ? second : 1}` };
  if (!/^[1-9]\d?$/.test(second) || !lessons[id].steps[second - 1]) return null;
  return lessonPage(id, second - 1);
}

// The complete HTML of one page.
export function pageHtml(page) {
  if (page.view === 'learn') {
    const { lesson, step } = page, meta = lessonMeta(lesson.id);
    return shellHtml('learn', {
      meta, head: headHtml(lesson, meta), hud: hudHtml(lesson, lesson.steps[step].metrics), legend: legendHtml(lesson.legend),
      canvas: sceneSvg(lesson.steps.map((s) => s.scene), step), timeline: timelineHtml(lesson, step), guide: guideHtml(lesson, step), goals: goalsHtml(lesson, step),
    });
  }
  if (!page.item) return shellHtml(page.view, { page: page.html });
  const view = viewModules[page.view];
  const parts = renderFixed(page.id, (ctx) => {
    Object.assign(ctx, { item: page.item, legend: legendHtml });
    view.show(ctx, page.id, page.sub);
    view.hide();
  });
  const html = parts.page.replace(/ id="([\w-]+)"([^>]*)><\/(div|aside)>/g, (all, id, rest, tag) => (parts[id] ? ` id="${id}"${rest}>${parts[id]}</${tag}>` : all));
  const stage = parts.scene && { legend: legendHtml(page.item.legend), canvas: sceneSvg([parts.scene], 0) };
  return shellHtml(page.view, { page: html, borrowed: stage && { into: page.view === 'practice' ? 'pp-stage' : 'bp-stage', ...stage } });
}

export const allPaths = () => [
  ...allLessons.flatMap((l) => lessons[l.id].steps.map((_, i) => `/${l.id}/${i + 1}`)),
  '/practice', ...exercises.map((e) => `/practice/${e.id}`),
  '/blueprints', ...Object.keys(blueprints).map((id) => `/blueprints/${id}`),
  '/cheatsheets', ...Object.keys(cheatsheets.sheets).map((id) => `/cheatsheets/${id}`),
  '/interview', '/interview/mocks', '/interview/rubrics', '/interview/behavioral',
  ...ROLE_TRACKS.map((r) => `/interview/role/${r.id}`), ...MOCK_PROMPTS.map((m) => `/interview/mock/${m.id}`),
];
