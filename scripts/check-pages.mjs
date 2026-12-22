// Renders each page of the site and looks for errors. Usage: check-pages.mjs [part] [parts]
import assert from 'node:assert';

const [part = 0, parts = 1] = process.argv.slice(2).map(Number);
const { allPaths, pageData, pageHtml } = await import('../src/server/pages.js');
const paths = allPaths().filter((_, i) => i % parts === part), errors = [];
for (const path of paths) {
  try {
    const page = await pageData(path.split('/').filter(Boolean)), html = pageHtml(page);
    const bad = /.{30}(>undefined|"undefined|\bNaN\b|\[object ).{20}/.exec(html);
    assert(!bad, bad?.[0]);
    assert(page.title && page.description, 'no title or description');
    assert(/<h1|class="title/.test(html), 'no heading');
    if (page.view === 'learn') {
      assert(page.lesson.check?.options.length > 2, 'no check question');
      assert(page.lesson.sources.length === 2, 'no sources');
      assert(/class="ent|<text/.test(html.slice(html.indexOf('stage-svg'), html.indexOf('id="timeline"'))), 'empty diagram');
    }
    for (const [, id, step] of html.matchAll(/href="\/([a-z][\w-]*)\/(\d+)"/g)) assert(page.lesson?.id === id || allPaths().includes(`/${id}/${step}`), `broken link /${id}/${step}`);
  } catch (error) { errors.push(`${path}: ${error.message}`); }
}
console.log(`${paths.length} pages, ${errors.length} errors`);
errors.slice(0, 10).forEach((e) => console.log(e));
process.exitCode = errors.length ? 1 : 0;
