// Makes the search index from the lessons. scripts/build-search.mjs runs this before each build.
import { clean } from '../lib/clean.js';
import { lessonMeta } from '../lib/course.js';
import { Zp as fold } from '../lib/search-text.js';
import { stem, wordsIn } from './search-words.js';
import { lessons } from './pages.js';

// The text of one lesson that a reader can search.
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

function sentenceWith(text, term) {
  const at = text.toLowerCase().indexOf(term.toLowerCase());
  if (at < 0) return text;
  const start = text.lastIndexOf('. ', at), end = text.indexOf('. ', at + term.length);
  return text.slice(start < 0 ? 0 : start + 2, end < 0 ? text.length : end + 1).trim();
}

// Result: docs, and for each word its places as [doc, weight, main]. A match must have a word in a main field.
export function buildIndex() {
  const docs = [], fields = [], concepts = new Map();
  const add = (doc, ...list) => { docs.push({ ...doc, folded: fold(doc.title) }); fields.push(list); };
  for (const source of Object.values(lessons)) {
    const lesson = searchText(source), { module } = lessonMeta(source.id), lessonId = lesson.id, count = lesson.steps.length;
    add({ kind: 'lesson', lessonId, step: 0, title: lesson.title, text: lesson.summary, steps: count },
      [lesson.title, 10, true], [lesson.summary, 4, true], [module.title, 3, true], [lesson.goals.map((g) => g.text).join(' '), 3, true]);
    lesson.steps.forEach((step, i) => {
      const body = step.body.join(' ');
      add({ kind: 'step', lessonId, step: i, title: step.title, text: body, lesson: lesson.title, chapter: step.chapter, steps: count },
        [step.title, 8, true], [step.short, 6, true], [body, 3, true], [step.callout, 2, true], [step.card, 1.5, true], [step.names, 1, true], [lesson.title, 1, false]);
      for (const [term, at] of step.terms) {
        const key = wordsIn(term).map(stem).join(' ');
        if (!key) continue;
        const known = concepts.get(key);
        if (known) known.lessons.add(lessonId);
        else concepts.set(key, { term, lessonId, step: i, lesson: lesson.title, sentence: sentenceWith(step.body[at] || '', term), lessons: new Set([lessonId]) });
      }
    });
  }
  for (const c of concepts.values()) add({ kind: 'concept', lessonId: c.lessonId, step: c.step, title: c.term, text: c.sentence, lesson: c.lesson, also: c.lessons.size - 1 }, [c.term, 10, true], [c.sentence, 1, false]);

  const places = new Map();
  fields.forEach((list, doc) => {
    const best = new Map();
    for (const [text, weight, main] of list) for (const word of wordsIn(text || '')) {
      const old = best.get(word);
      if (!old || weight > old[0] || (weight === old[0] && main && !old[1])) best.set(word, [weight, main]);
    }
    for (const [word, [weight, main]] of best) { if (!places.has(word)) places.set(word, []); places.get(word).push([doc, weight, main ? 1 : 0]); }
  });
  const total = (kind) => docs.filter((d) => d.kind === kind).length;
  return { docs, places: [...places], counts: { lessons: total('lesson'), steps: total('step'), concepts: concepts.size } };
}
