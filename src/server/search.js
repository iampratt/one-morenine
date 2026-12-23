// The course search. The index stays on the server: the browser gets only the best matches, with a short piece of text each.
import index from './search-index.js';
import { Gp as isCjk, Zp as fold, om as excerpt } from '../lib/search-text.js';
import { stem, wordsIn } from './search-words.js';

const MOST = { lesson: 6, concept: 5, step: 25 };
// Words that say nothing about the subject, in many languages.
const STOP = new Set([`a an the of to in on for and or is are be how what why when does do with vs versus my it by at as from into that this i`, `el la los las un una unos unas de del al y o u en es son ser que qué como cómo por para con sin se su sus lo le mi cuando cuándo donde dónde`, `os as um uma do da dos das no na nos nas e ou em é são por sem`, `le les une des du d l et est sont qui quoi comment pour par avec sans ce cette`, `il lo gli di della dello è sono che per senza`, `der die das den dem des ein eine einen und oder im ist sind wie was warum für mit ohne von zu zum zur`, `het een en of hoe wat waarom voor met zonder van te zijn`, `w na z do jak co czy dla jest się od po`, `ve veya bir bu ne nasıl neden için ile mi nedir`, `dan atau yang ke dari untuk dengan apa bagaimana adalah ini itu`, `là và của có một những các cho với như thế nào gì`, `ο η το οι τα ένα μια και ή σε του της των για με πώς τι είναι`, `и в на с по что как это для из к о а или не`, `і в на з по що як це для до та або не`, `का की के है और में से को एक क्या कैसे यह`, `في من على إلى و أو ما كيف هو هي هذا هذه عن مع`, `של ה ו ב ל מה איך זה עם על את או`, `و در به از که را با این آن یک برای است چه چرا چگونه چطور یا تا بر هم`].join(` `).split(` `).map(fold));
const SHORT = { __proto__: null, db: [`database`], dbs: [`database`], lb: [`balancer`], lbs: [`balancer`], k8s: [`kubernetes`], mq: [`queue`], msg: [`message`], msgs: [`message`], ws: [`websocket`], tx: [`transaction`], txn: [`transaction`], txns: [`transaction`], authn: [`authentication`], authz: [`authorization`], kv: [`keyvalue`], "2pc": [`twophase`], e2e: [`endtoend`], e2ee: [`endtoend`], perf: [`latency`, `performance`], ha: [`availability`], sso: [`single`], wal: [`writeahead`], lsm: [`logstructured`] };

const { docs, counts } = index, places = new Map(index.places), vocabulary = [...places.keys()], stems = vocabulary.map(stem);

// The number of letters to change, or most + 1 when it is more than that. Two letters in the wrong order count as one change.
function distance(a, b, most) {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let older = null, old = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(old[j] + 1, row[j - 1] + 1, old[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (older && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, older[j - 2] + 1);
      row[j] = cost;
      least = Math.min(least, cost);
    }
    if (least > most) return most + 1;
    older = old; old = row;
  }
  return old[b.length];
}

// How well a word of the course agrees with a word of the query, from 0 to 1.
function likeness(word, wordStem, asked, askedStem) {
  if (word === asked) return 1;
  if (wordStem === askedStem) return 0.95;
  if (word.startsWith(asked)) return asked.length < 3 ? 0.6 : 0.85;
  if (askedStem.length >= 3 && wordStem.startsWith(askedStem)) return 0.75;
  if (wordStem.length >= 6 && askedStem.length - wordStem.length <= 3 && askedStem.startsWith(wordStem)) return 0.7;
  return asked.length >= 4 && word.includes(asked) ? 0.45 : 0;
}

// All course words for one word of the query, with a score each. It looks for spelling faults only when nothing agrees well.
function wordsFor(asked) {
  const scores = new Map();
  [asked, ...SHORT[asked] || []].forEach((form, i) => {
    const formStem = stem(form), part = i ? 0.9 : 1;
    vocabulary.forEach((word, at) => {
      const score = likeness(word, stems[at], form, formStem) * part;
      if (score > (scores.get(word) || 0)) scores.set(word, score);
    });
  });
  if (asked.length < 5 || [...scores.values()].some((score) => score >= 0.85)) return scores;
  const most = asked.length >= 8 ? 2 : 1;
  for (const word of vocabulary) {
    if (word.length < asked.length - most || scores.get(word) >= 0.6) continue;
    let faults = distance(word, asked, most);
    if (faults > most && word.length > asked.length) faults = distance(word.slice(0, asked.length), asked, most);
    if (faults <= most) scores.set(word, faults === 1 ? 0.6 : 0.45);
  }
  return scores;
}

function search(query) {
  let asked = [...new Set(wordsIn(query))];
  const strong = asked.filter((word) => !STOP.has(word));
  if (strong.length) asked = strong;
  if (!asked.length) return null;
  const forms = asked.map(wordsFor), matched = new Set(forms.flatMap((scores) => [...scores.keys()]));
  // For each document: the best score of each word of the query.
  const hits = new Map();
  forms.forEach((scores, i) => {
    for (const [word, score] of scores) for (const [doc, weight, main] of places.get(word)) {
      let hit = hits.get(doc);
      if (!hit) hits.set(doc, hit = asked.map(() => ({ score: 0, main: false })));
      hit[i].score = Math.max(hit[i].score, score * weight);
      if (main) hit[i].main = true;
    }
  });
  const cjk = asked.map(isCjk), cjkCount = cjk.filter(Boolean).length, cjkNeed = cjkCount <= 2 ? cjkCount : Math.ceil(cjkCount * 0.6);
  const phrase = fold(query).replace(/\s+/g, ' ').trim(), found = { lesson: [], concept: [], step: [] };
  for (const [id, hit] of hits) {
    if (hit.some((h, i) => h.score === 0 && !cjk[i]) || !hit.some((h) => h.main) || hit.filter((h, i) => cjk[i] && h.score > 0).length < cjkNeed) continue;
    const doc = docs[id];
    let score = hit.reduce((sum, h) => sum + h.score, 0);
    if (phrase.length > 2 && doc.folded.includes(phrase)) score += doc.folded.startsWith(phrase) ? 12 : 8;
    if (doc.folded === phrase) score += 10;
    found[doc.kind].push({ doc, id, score });
  }
  for (const list of Object.values(found)) list.sort((a, b) => b.score - a.score || a.id - b.id);
  return { found, matched };
}

export const courseList = () => ({ counts, lessons: docs.filter((d) => d.kind === 'lesson').map((d) => ({ lessonId: d.lessonId, title: d.title, text: d.text, steps: d.steps })) });

export function searchCourse(query) {
  const result = search(query);
  if (!result) return null;
  const kinds = Object.entries(result.found).map(([kind, list]) => [kind, {
    total: list.length, score: list[0]?.score ?? -1,
    top: list.slice(0, MOST[kind]).map(({ doc: d }) => ({ lessonId: d.lessonId, step: d.step, title: d.title, text: kind === 'lesson' ? d.text : excerpt(d.text, result.matched), lesson: d.lesson, chapter: d.chapter, steps: d.steps, also: d.also })),
  }]);
  const shown = JSON.stringify(kinds).toLowerCase();
  return { found: Object.fromEntries(kinds), matched: [...result.matched].filter((w) => fold(shown).includes(w)) };
}
