import { gaugesOf } from '../content/gauge-fixes.js';
import * as buildView from '../views/build.js';
import { buildOf, listHtml, pageOf } from '../views/build.js';
import * as startView from '../views/start.js';
import { listHtml as glossaryHtml } from '../views/glossary.js';
import { readHtml } from '../views/read.js';
import * as progressView from '../views/progress.js';
import { EXTRA_LESSONS, LESSON_ID_MIGRATIONS } from '../content/index.js';
import { coreLessons } from '../content/core-lessons.js';
import { PRACTICE_CORE } from '../content/practice-core.js';
import { EXTRA_PRACTICE } from '../content/practice.js';
import { scenarios } from '../content/scenarios.js';
import { CHECKS } from '../content/checks.js';
import { QUEUE_NAMES } from '../content/queue-names.js';
import { tellStories } from '../content/stories/index.js';
import { LEGEND_NAMES } from '../content/legend-names.js';
import { marker, glossary } from '../content/words.js';
import { blockNotes } from '../content/block-notes/index.js';
import { SOURCES } from '../content/sources.js';
import { STARTS } from '../content/starts.js';
import { blueprints, blueprintIndex } from '../content/blueprints-core.js';
import { LESSON_INTERVIEW_LENS, MOCK_PROMPTS, ROLE_TRACKS } from '../content/interview.js';
import { QUESTIONS } from '../content/questions.js';
import { loadPackForModule } from '../content/step-tips/index.js';
import { allLessons, lessonMeta } from '../lib/course.js';
import { goalsHtml, guideHtml, headHtml, hudHtml, legendHtml, shellHtml, timelineHtml } from '../lib/html.js';
import { sceneSvg } from '../lib/stage.js';
import { shapeDefaults } from '../lib/draw.js';
import { moveParts, spreadScene } from '../lib/spread.js';
import { addRefs, renderFixed } from '../views/env.js';
import * as cheatsheets from '../views/cheatsheets.js';
import * as practiceView from '../views/practice.js';
import * as blueprintView from '../views/blueprints.js';
import * as interviewView from '../views/interview.js';

export const lessons = { ...coreLessons, ...EXTRA_LESSONS };
addRefs(lessons);

tellStories(lessons);

// These diagrams need more height, so that the names below the blocks have free space.
const SPREAD = { 'load-balancing': 1.06, stateless: 1.06, indexes: 1.06, pubsub: 1.32, microservices: 1.12, 'service-discovery': 1.4, testing: 1.25, cicd: 1.12, 'design-url-shortener': 1.12, 'hld-lld': 1.4, 'os-filesystems-io': 1.06, 'net-dns-tls': 1.06, 'lld-state-strategy': 1.14, 'lld-lru-cache': 1.06, 'frontend-architecture': 1.5, 'rag-hybrid-rerank': 1.06, 'ai-agents': 1.06 };
for (const [id, k] of Object.entries(SPREAD)) for (const step of lessons[id].steps) step.scene = spreadScene(step.scene, k);
// Small moves of single parts, in pixels to the right and down, for the same reason.
const MOVES = {
  pubsub: { inv: [-14, -14], shoppers: [-14, 0], wait: [-28, 0] }, 'latency-throughput': { q: [56, 42], srv: [0, -14] }, 'batch-stream': { proc: [-28, 14], w1: [-28, 0], w2: [0, 14] }, sagas: { ho: [0, 14], fl: [-14, -14] }, 'net-tcp-udp': { c: [-14, 0], rq: [42, 0], r: [-28, -14] }, 'net-l4-l7-bgp': { p2: [0, -14] }, 'db-locks-vacuum': { m: [14, -21] },
  'lld-patterns-core': { f: [0, -42] }, 'rag-hybrid-rerank': { b: [-28, -21] }, 'frontend-architecture': { l: [0, -14] }, 'browser-rendering': { c: [-42, -14] }, files: { jq: [0, 56] }, 'design-url-shortener': { k1: [14, 0], cache: [14, -28] }, 'design-news-feed': { k1: [14, 0], graph: [28, -7] },
  'iac-environments': { b: [-14, 14], r: [0, 28] }, 'design-chat': { notifier: [98, 14], chat: [0, -14], g2: [7, 0], cara: [28, 14] }, 'design-youtube': { e1: [0, 14] }, 'design-fraud-detection': { v: [28, 0] }, 'design-google-maps': { q: [30, 0] },
  stateless: { st: [28, -14], os: [28, -14] }, microservices: { mdb: [28, -14] }, encryption: { alice: [-42, 14], router: [-20, 0], db: [28, 0], kms: [28, 0] }, indexes: { root: [14, -21], b1: [42, -21], b2: [42, -21], b3: [42, -21] }, 'timeouts-retries': { shoppers: [-14, 0], order: [-6, 0], pay: [42, -7] }, cicd: { build: [7, -28], test: [21, 7], reg: [42, 14], stg: [42, 0], prod: [42, 0] },
};
for (const [id, moves] of Object.entries(MOVES)) for (const step of lessons[id].steps) step.scene = moveParts(step.scene, moves);

// Queues that are not in a zone get a tray, so that their dots do not look lost.
function addTrays(data) {
  if (!data || typeof data !== 'object') return;
  if (!data.entities) return Object.values(data).forEach(addTrays);
  const parts = Object.values(data.entities), inside = (q, z) => z.type === 'zone' && q.x >= z.x0 - 1 && q.x <= z.x1 + 1 && q.y >= z.y0 - 1 && q.y <= z.y1 + 1;
  for (const q of parts) if (q.type === 'queue' && q.tray === undefined) {
    q.tray = !parts.some((z) => inside(q, z));
    if (!q.tray) continue;
    // The place in the content is the middle of the tray, so that its arrows stay straight.
    const { n = shapeDefaults.queue.n, gap = shapeDefaults.queue.gap, dir = shapeDefaults.queue.dir } = q, half = Math.max(0, n - 1) * gap / 2;
    q.x -= dir[0] * half; q.y -= dir[1] * half;
  }
}
[lessons, PRACTICE_CORE, EXTRA_PRACTICE, blueprints].forEach(addTrays);
// Full diagrams get larger names: [height, name size]. The values are the smallest that give names of about 13 px on a desktop.
const NAMES = {
  'vertical-horizontal': [1, 1.15], 'consensus': [1, 1.25], 'microservices': [1.12, 1.15], 'service-discovery': [1.12, 1.15], 'encryption': [1.12, 1.25], 'testing': [1.12, 1.15], 'hardware-numbers': [1.12, 1.35], 'hld-lld': [1.25, 1.35], 'sharding': [1, 1.6], 'rate-limiting': [1, 1.35], 'observability': [1, 1.15], 'redundancy': [1, 1.25], 'os-processes-threads': [1, 1.35], 'os-locks-deadlocks': [1, 1.15], 'os-event-loop-async': [1, 1.15], 'os-virtual-memory': [1, 1.45], 'os-filesystems-io': [1, 1.35], 'net-http-evolution': [1, 1.15], 'net-dns-tls': [1.25, 1.45], 'net-ws-grpc-sse': [1, 1.15], 'net-l4-l7-bgp': [1, 1.25], 'deep-modules': [1.12, 1.45], 'lld-solid': [1, 1.25], 'domain-modeling': [1.12, 1.6], 'refactoring-legacy': [1, 1.15], 'lld-patterns-core': [1.25, 1.35], 'lld-state-strategy': [1.12, 1.6], 'lld-parking-lot': [1, 1.25], 'lld-elevator': [1, 1.35], 'lld-lru-cache': [1.12, 1.15], 'lld-splitwise': [1, 1.25], 'db-btree-lsm': [1.12, 1.45], 'db-query-planner': [1.12, 1.45], 'db-mvcc-isolation': [1, 1.15], 'db-locks-vacuum': [1, 1.35], 'blameless-postmortems': [1, 1.6], 'cloud-finops': [1, 1.45], 'supply-chain-security': [1, 1.25], 'browser-rendering': [1.25, 1.35], 'frontend-architecture': [1.25, 1.6], 'mobile-systems': [1, 1.25], 'local-first-sync': [1, 1.25], 'cdc-pipelines': [1, 1.25], 'data-lakehouse': [1, 1.35], 'pipeline-orchestration': [1, 1.25], 'pii-governance': [1.12, 1.25], 'realtime-analytics': [1, 1.25], 'llm-fundamentals': [1, 1.45], 'llm-inference': [1, 1.45], 'llm-serving-scale': [1, 1.25], 'ai-routing-economics': [1, 1.25], 'post-training-finetuning': [1, 1.25], 'context-engineering': [1, 1.35], 'rag-systems': [1.12, 1.35], 'embeddings-search': [1, 1.45], 'multimodal-voice-ai': [1, 1.45], 'ai-agents': [1.12, 1.25], 'mcp-multi-agent': [1, 1.45], 'ai-evals': [1, 1.15], 'ai-security-guardrails': [1, 1.25], 'feature-stores': [1, 1.35], 'api-integrations': [1, 1.25], 'webhooks-sync': [1, 1.45], 'enterprise-auth': [1, 1.25], 'multi-tenancy': [1, 1.35], 'customer-migrations': [1, 1.25], 'containers-k8s': [1.12, 1.6], 'cloud-networking': [1, 1.45], 'onprem-airgap': [1.12, 1.45], 'slo-incidents': [1, 1.15], 'fde-discovery': [1, 1.35], 'vertical-slice': [1.12, 1.6], 'production-hardening': [1, 1.35], 'enterprise-security-review': [1, 1.35], 'platformization': [1, 1.45], 'design-uber': [1.12, 1.6], 'design-youtube': [1, 1.6], 'design-payments': [1, 1.35], 'design-collab-docs': [1, 1.35], 'design-notifications': [1, 1.6], 'design-dropbox': [1, 1.35], 'design-instagram': [1.12, 1.45], 'design-rate-limiter': [1.12, 1.6], 'design-google-maps': [1.12, 1.45], 'design-web-crawler': [1, 1.25], 'design-autocomplete': [1, 1.25], 'design-enterprise-copilot': [1, 1.6], 'design-ticket-booking': [1, 1.6], 'design-observability-platform': [1.12, 1.6], 'design-customer-sync-hub': [1, 1.6], 'first-principles-debugging': [1.12, 1.45], 'spec-driven-ai': [1, 1.25], 'catching-ai-slop': [1, 1.6], 'avoiding-skill-decay': [1, 1.25], 'technical-writing-rfcs': [1.12, 1.6], 'engineering-judgment': [1, 1.35], 'product-impact-leadership': [1, 1.6],
};
for (const [id, [k, ns]] of Object.entries(NAMES)) for (const step of lessons[id].steps) {
  step.scene = k === 1 ? step.scene : spreadScene(step.scene, k);
  for (const e of Object.values(step.scene.entities)) e.ns = ns;
}
// More height, so that each arrow has a visible line. The values are the smallest that pass scripts/check-labels.mjs.
const ROOM = { pubsub: 1.2, microservices: 1.06, 'batch-stream': 1.12, 'hardware-numbers': 1.2, sharding: 1.04, 'rate-limiting': 1.04, observability: 1.06, 'os-processes-threads': 1.12, 'os-virtual-memory': 1.04, 'net-tcp-udp': 1.06, 'net-http-evolution': 1.04, 'domain-modeling': 1.16, 'lld-parking-lot': 1.04, 'lld-elevator': 1.14, 'lld-splitwise': 1.12, 'db-query-planner': 1.04, 'db-locks-vacuum': 1.04, 'blameless-postmortems': 1.04, 'cloud-finops': 1.16, 'web-api-security': 1.08, 'supply-chain-security': 1.12, 'local-first-sync': 1.04, 'cdc-pipelines': 1.12, 'data-lakehouse': 1.14, 'pipeline-orchestration': 1.04, 'realtime-analytics': 1.04, 'llm-fundamentals': 1.16, 'llm-inference': 1.06, 'llm-serving-scale': 1.04, 'ai-routing-economics': 1.04, 'post-training-finetuning': 1.04, 'rag-hybrid-rerank': 1.18, 'multimodal-voice-ai': 1.06, 'mcp-multi-agent': 1.06, 'feature-stores': 1.16, 'api-integrations': 1.08, 'webhooks-sync': 1.16, 'enterprise-auth': 1.12, 'multi-tenancy': 1.04, 'customer-migrations': 1.12, 'containers-k8s': 1.04, 'cloud-networking': 1.16, 'iac-environments': 1.04, 'onprem-airgap': 1.04, 'fde-discovery': 1.14, 'vertical-slice': 1.08, 'production-hardening': 1.14, 'enterprise-security-review': 1.14, platformization: 1.16, 'design-youtube': 1.18, 'design-payments': 1.04, 'design-collab-docs': 1.14, 'design-notifications': 1.08, 'design-instagram': 1.04, 'design-rate-limiter': 1.16, 'design-google-maps': 1.04, 'design-web-crawler': 1.12, 'design-enterprise-copilot': 1.1, 'design-observability-platform': 1.06, 'design-customer-sync-hub': 1.08, 'first-principles-debugging': 1.04, 'spec-driven-ai': 1.12, 'avoiding-skill-decay': 1.04, 'technical-writing-rfcs': 1.12, 'engineering-judgment': 1.14, 'product-impact-leadership': 1.18 };
for (const [id, k] of Object.entries(ROOM)) for (const step of lessons[id].steps) step.scene = spreadScene(step.scene, k);
// A part that was not in the step before is new. The diagram shows it in green.
for (const { steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  const before = steps[i - 1]?.scene.entities;
  if (before) for (const [key, e] of Object.entries(scene.entities)) if (['block', 'db'].includes(e.type) && !before[key]) e.fresh = true;
});
for (const lesson of Object.values(lessons)) {
  const used = JSON.stringify(lesson.steps.map((s) => s.scene.flows));
  lesson.legend = [...(lesson.legend || []), ...Object.entries(LEGEND_NAMES[lesson.id] || {})].filter((x) => { const kind = [].concat(x)[0]; return kind === 'res' || used.includes(`"${kind}"`) || (kind === 'req' && /\{(?![^{}]*"kind")/.test(used)); });
}
for (const { id, steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  for (const [key, q] of Object.entries(scene.entities)) if (q.tray) q.label ||= QUEUE_NAMES[`${id}/${i + 1}:${key}`] || QUEUE_NAMES[`${id}:${key}`];
});

// The text that shows when the reader clicks a part. { 1: text, 4: text } means that the part becomes a different thing at step 4.
for (const { id, steps } of Object.values(lessons)) steps.forEach(({ scene }, i) => {
  for (const [key, e] of Object.entries(scene.entities)) {
    const note = blockNotes[id]?.[key];
    if (note) e.inspect = typeof note === 'string' ? note : note[Object.keys(note).findLast((n) => n <= i + 1)];
  }
});

// A scenario can name a lesson step ("caching/3") in place of a diagram.
const sceneAt = (ref) => {
  if (typeof ref !== 'string') return ref;
  const [id, step] = ref.split('/'), { scene } = lessons[id].steps[step - 1];
  const parts = Object.entries(scene.entities).filter(([, e]) => e.type !== 'panel');
  return parts.length ? { ...scene, entities: Object.fromEntries(parts) } : scene; // Some diagrams have only panels.
};
const withScenes = (s) => ({ ...s, start: { ...s.start, scene: sceneAt(s.start.scene), values: gaugesOf(s.id, 'start', s.start.values) }, options: s.options.map((o, i) => ({ ...o, scene: sceneAt(o.scene), values: gaugesOf(s.id, i, o.values) })) });

export const exercises = [...PRACTICE_CORE, ...EXTRA_PRACTICE, ...scenarios(lessons).map(withScenes)];
const practiceRefs = Object.fromEntries(Object.values(exercises).map((x) => [`practice/${x.id}`, { title: x.title }]));
addRefs(practiceRefs);
const PRACTICE_MOVES = { 'hot-shard': { app: [0, -14], cache: [-28, -14] }, 'bad-deploy': { users: [42, 21], lb: [14, 0] }, 'prompt-injection': { agent: [-42, -21], doc: [-28, -14], tool: [28, 42], mail: [28, 0] }, 'pinned-state': { db: [0, -21] } };
for (const e of exercises) if (PRACTICE_MOVES[e.id]) for (const o of [e.start, ...(e.options || [])]) if (o?.scene?.entities) o.scene = moveParts(o.scene, PRACTICE_MOVES[e.id]);
const PRACTICE_ROOM = { 'hot-shard': 1.12, 'bad-deploy': 1.1, 'ai-pr-bug': 1.1 };
for (const e of exercises) if (PRACTICE_ROOM[e.id]) for (const o of [e.start, ...(e.options || [])]) if (o?.scene?.entities) o.scene = spreadScene(o.scene, PRACTICE_ROOM[e.id]);
practiceView.exercises.splice(0, Infinity, ...exercises);
// Without this, the Workers block hides the name of the storage.
for (const stage of blueprints.saas.stages) stage.scene = moveParts(stage.scene, { w: [0, 56], q: [0, 56] });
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

const startOf = (id) => STARTS[id] && { ...STARTS[id], after: STARTS[id].after.map((key) => [key, lessons[key].title]) };
const withWords = (id) => (s) => {
  const texts = [...s.body, s.callout?.text || ''], mark = marker(id, texts);
  return { ...s, short: s.title === 'Remember this' ? 'Recap' : s.short, body: s.body.map(mark), callout: s.callout && { ...s.callout, text: mark(s.callout.text) } };
};

async function lessonPage(id, step) {
  const base = lessons[id], at = base.steps[step];
  const tips = (await loadPackForModule(lessonMeta(id).module.id))?.[id] || null;
  const mock = MOCK_PROMPTS.find((m) => m.lesson === id);
  const coach = { lens: LESSON_INTERVIEW_LENS[id], tips, mock: mock && { id: mock.id, title: mock.title } };
  const lesson = { ...base, steps: base.steps.map(withWords(id)), check: CHECKS[id] || quizFor[id] || null, sources: SOURCES[id] || [], start: startOf(id), coach, build: buildable.has(id) };
  // The first step has the lesson name first: people search for that name.
  return { view: 'learn', id, step, lesson, title: step ? `${plain(at.title)} · ${plain(base.title)}` : `${plain(base.title)}: ${plain(at.title)}`, description: brief(step ? at.body.join(' ') : `${base.summary} ${at.body[0]}`) };
}

// The name of a lesson with the words that people search for.
const sought = /^(scaling|distributed-data|communication|db-internals|architecture)$/;
const searchTitle = (id) => {
  const title = plain(lessons[id].title);
  if (/^LLD: /.test(title)) return `${title.slice(5)}: low-level design`;
  if (/^(Design|How to) /.test(title)) return /interview/i.test(title) ? title : `${title}: system design`;
  return sought.test(lessonMeta(id).module.id) ? `${title} in system design` : `${title}, explained`;
};
// The full text of a lesson: the page that search engines keep.
function readPage(id) {
  const base = lessons[id], meta = lessonMeta(id), scenes = base.steps.map((s) => s.scene);
  const lesson = { ...base, steps: base.steps.map(withWords(id)), check: CHECKS[id] || quizFor[id] || null, sources: SOURCES[id] || [], start: startOf(id) };
  return { view: 'read', id, title: searchTitle(id), description: brief(`${base.summary} ${base.steps[0].body[0]}`), html: readHtml(lesson, meta, sceneSvg(scenes, scenes.length - 1), (id) => plain(lessons[id].title)) };
}

const buildable = new Set(allLessons.filter((l) => buildOf(lessons[l.id])).map((l) => l.id));
// A description for search results, 155 letters or fewer: complete sentences when they fill the space, if not complete words.
const brief = (text) => {
  const t = plain(text).replace(/&lt;/g, '<').replace(/&gt;/g, '>'), whole = t.slice(0, 155).match(/^.*[.?!](?=\s|$)/)?.[0] || '';
  if (whole.length >= 90) return whole;
  return t.length > 155 ? `${t.slice(0, 154).replace(/\s+\S*$/, '')}…` : t;
};
const interviewText = {
  questions: `${QUESTIONS.flatMap((g) => g.items).length} system design interview questions by topic. Each one names the hard part and links to a free lesson with moving diagrams.`,
  mocks: `${MOCK_PROMPTS.length} mock interview questions for system design, low-level design and AI. Each one goes phase by phase, with a timer and model answers.`,
  rubrics: 'What makes an answer weak, strong or excellent at each level, from new graduate to staff engineer. Includes the faults that interviewers look for.',
  behavioral: 'Behavioral interview questions about outages, disagreements, unclear work and old code. Each one has hints for your story and the traps to avoid.',
};
const interviewAbout = (id, sub) => {
  if (id === 'role') { const role = ROLE_TRACKS.find((r) => r.id === sub); return `Interview plan for ${role.title}: ${role.blurb}`; }
  if (id === 'mock') { const mock = MOCK_PROMPTS.find((m) => m.id === sub); return `Mock interview, ${mock.minutes} minutes: ${mock.prompt}`; }
  return interviewText[id] || 'Prepare for a system design interview: choose your target role, see the lessons that matter, and practice with timed mock questions.';
};
// A short first sentence says too little, so the question or the number of questions comes with it.
const aboutExercise = ({ blurb, brief: story, ask, questions }) => {
  if (plain(blurb).length >= 70) return blurb;
  return questions ? `${questions.length} system design questions with answers and reasons: ${blurb}` : `${[].concat(story || blurb).join(' ')} ${ask || ''}`;
};
const views = {
  glossary: (id) => (id ? null : { title: 'System design glossary', description: `${words.length} system design and AI engineering words in plain English, from ACID to zero trust. Each one links to a lesson with a moving diagram.`, html: glossaryHtml(words, (id) => plain(lessons[id].title)), words: words.map((w) => [w.name, w.meaning]) }),
  progress: (id) => (id ? null : { title: 'My progress', description: 'Your completed lessons, review list and notes. This browser keeps them.', private: true }),
  build(id, sub) {
    if (!id) return { title: 'Build it yourself: system design exercises', description: `${buildable.size} system designs to build yourself: add the parts, draw the arrows and check your work.`, html: listHtml(buildable) };
    return sub || !buildable.has(id) ? null : pageOf(lessons[id]);
  },
  practice(id, sub) {
    if (!id) return { title: 'Practice', description: `${exercises.length} short system design exercises: fix an incident, answer a quiz or estimate a size. Each one shows the result on a moving diagram.` };
    const index = exercises.findIndex((e) => e.id === id);
    if (index < 0 || sub) return null;
    const found = exercises[index];
    const item = { ...(found.options ? withScenes(found) : found), index, next: { id: exercises[(index + 1) % exercises.length].id } };
    return { title: `${plain(item.title)} · Practice`, description: brief(aboutExercise(item)), item, refs: refsOf(item) };
  },
  blueprints(id, sub) {
    if (!id) return { title: 'Blueprints', description: 'See how real products grow from one server to millions of users. Move one slider and see which part to add at each size, and which part can wait.' };
    const item = Object.hasOwn(blueprints, id) && blueprints[id];
    if (!item || (sub && !item.stages[sub - 1])) return null;
    return { title: `${plain(item.title)} · Blueprints`, description: brief(item.blurb), item, refs: refsOf(item) };
  },
  cheatsheets(id, sub) {
    if (!id) return { title: 'Cheatsheets', description: 'System design cheatsheets for a fast review: the numbers, the rules and the trade-offs of each topic on one page.', html: cheatsheets.listHtml() };
    const sheet = !sub && Object.hasOwn(cheatsheets.sheets, id) && cheatsheets.sheets[id];
    return sheet ? { title: `${plain(sheet.title)} · Cheatsheet`, description: brief(sheet.summary), html: cheatsheets.detailHtml(sheet) } : null;
  },
  interview(id, sub) {
    const known = !id || (!sub && ['questions', 'mocks', 'rubrics', 'behavioral'].includes(id)) || (id === 'role' && ROLE_TRACKS.some((r) => r.id === sub)) || (id === 'mock' && MOCK_PROMPTS.some((m) => m.id === sub));
    return known ? { description: brief(interviewAbout(id, sub)), refs: { ...Object.fromEntries(allLessons.map((l) => [l.id, { title: l.title, minutes: lessons[l.id].minutes, level: lessons[l.id].level }])), ...practiceRefs } } : null;
  },
};
const words = glossary(allLessons.map((l) => lessons[l.id]));
const startPage = {
  view: 'start', id: null, sub: null, title: 'Learn system design with moving diagrams', description: `${allLessons.length} free interactive lessons on system design, from load balancers to AI agents. Stop a server, see what fails, and learn the fix.`,
  item: { growth: blueprints.saas.stages.map((s) => ({ users: s.users.replace('K', ',000').replace('M', ',000,000'), count: parseFloat(s.users) * (/K/.test(s.users) ? 1e3 : /M/.test(s.users) ? 1e6 : 1), title: s.title, text: plain(s.story[0]), scene: { ...s.scene, entities: Object.fromEntries(Object.entries(s.scene.entities).filter(([, e]) => e.type !== 'panel')) } })), legend: blueprints.saas.legend },
};
const viewModules = { start: startView, practice: practiceView, blueprints: blueprintView, interview: interviewView, progress: progressView, build: buildView };

// Everything the browser needs for one address. Returns null when unknown, or { redirect }.
export async function pageData(slug = []) {
  const [first, second, third] = slug;
  if (slug.length > 3) return null;
  if (!first) return startPage;
  if (Object.hasOwn(views, first)) {
    const data = views[first](second, third);
    if (!data) return null;
    const page = { view: first, id: second || null, sub: third || null, ...data };
    if (!page.html && !page.item) {
      page.html = renderFixed(null, (ctx) => { const title = viewModules[first].show(ctx, page.id, page.sub); page.title ||= title; }).page;
    }
    return page;
  }
  const id = Object.hasOwn(LESSON_ID_MIGRATIONS, first) ? LESSON_ID_MIGRATIONS[first] : first;
  if (!Object.hasOwn(lessons, id) || !lessonMeta(id) || third) return null;
  if (id !== first || second === undefined) return { redirect: `/${id}/${/^(\d+|all)$/.test(second) ? second : 1}` };
  if (second === 'all') return readPage(id);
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
  '/',
  ...allLessons.flatMap((l) => [`/${l.id}/all`, ...lessons[l.id].steps.map((_, i) => `/${l.id}/${i + 1}`)]),
  '/practice', ...exercises.map((e) => `/practice/${e.id}`),
  '/blueprints', ...Object.keys(blueprints).map((id) => `/blueprints/${id}`),
  '/cheatsheets', ...Object.keys(cheatsheets.sheets).map((id) => `/cheatsheets/${id}`),
  '/glossary',
  '/build', ...[...buildable].map((id) => `/build/${id}`),
  '/interview', '/interview/questions', '/interview/mocks', '/interview/rubrics', '/interview/behavioral',
  ...ROLE_TRACKS.map((r) => `/interview/role/${r.id}`), ...MOCK_PROMPTS.map((m) => `/interview/mock/${m.id}`),
];
