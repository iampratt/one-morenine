// Renders each page of the site and looks for errors. Usage: check-pages.mjs [part] [parts]
import assert from 'node:assert';

const [part = 0, parts = 1] = process.argv.slice(2).map(Number);
const { allPaths, lessons, pageData, pageHtml } = await import('../src/server/pages.js');
const known = new Set(allPaths());
const paths = [...known].filter((_, i) => i % parts === part), errors = [];
for (const path of paths) {
  try {
    const page = await pageData(path.split('/').filter(Boolean)), html = pageHtml(page);
    const bad = /.{30}(>undefined|"undefined|\bNaN\b|\[object ).{20}/.exec(html);
    assert(!bad, bad?.[0]);
    assert(page.title && page.description, 'no title or description');
    assert(/<h1|class="title/.test(html), 'no heading');
    assert(page.description.length <= 155 && page.description.length >= 50, `description has ${page.description.length} letters`);
    if (page.view === 'read') for (const step of lessons[page.id].steps) assert(html.includes(step.title), `no step "${step.title}"`);
    if (page.view === 'learn') {
      assert(page.lesson.check?.options.length > 2, 'no check question');
      assert(page.lesson.sources.length === 2, 'no sources');
      assert(html.includes('class="ent') || /guide__card[^>]*>\s*<svg/.test(html), 'empty diagram');
    }
    for (const [, id, step] of html.matchAll(/href="\/([a-z][\w-]*)\/(\d+)"/g)) assert(page.lesson?.id === id || known.has(`/${id}/${step}`), `broken link /${id}/${step}`);
  } catch (error) { errors.push(`${path}: ${error.message}`); }
}
// The first part compares all pages that are not lesson steps.
const described = new Map();
if (part === 0) for (const path of allPaths()) {
  const { view, description } = await pageData(path.split('/').filter(Boolean));
  if (view === 'learn') continue;
  if (described.has(description)) errors.push(`${path}: same description as ${described.get(description)}`);
  described.set(description, path);
}
console.log(`${paths.length} pages, ${errors.length} errors`);
errors.slice(0, 10).forEach((e) => console.log(e));
process.exitCode = errors.length ? 1 : 0;
