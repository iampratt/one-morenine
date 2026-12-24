// Checks the page /interview/questions: each question must lead to a real lesson and a real mock.
import assert from 'node:assert/strict';
import { MOCK_PROMPTS } from '../src/content/interview.js';
import { QUESTIONS } from '../src/content/questions.js';
import { allPaths, lessons, pageData } from '../src/server/pages.js';

const mocks = new Set(MOCK_PROMPTS.map((m) => m.id)), all = QUESTIONS.flatMap((g) => g.items);
for (const x of all) {
  assert(Object.hasOwn(lessons, x.lesson), `no lesson ${x.lesson}: ${x.ask}`);
  assert(!x.mock || mocks.has(x.mock), `no mock ${x.mock}: ${x.ask}`);
  assert(x.ask && x.hard, `a text is missing: ${x.lesson}`);
}
assert.equal(new Set(all.map((x) => x.ask)).size, all.length, 'a question occurs two times');
assert.equal(all.length, 37);
assert.equal(all.filter((x) => x.missing).length, 6);
assert(allPaths().includes('/interview/questions'));
const { html } = await pageData(['interview', 'questions']);
for (const x of all) assert(html.includes(`href="/${x.lesson}/1"`), `no link to ${x.lesson}`);
console.log(`${all.length} interview questions, each with a lesson`);
