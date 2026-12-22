import { clean } from '../../../src/lib/clean.js';
import { lessons, pageData } from '../../../src/server/pages.js';

export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = () => [];

// Search needs only text. A name or a card line that stays in the diagram is sent one time for each lesson.
// The titles and names load first, so the search opens fast. The long texts ("rest") load after them.
function searchText({ id, title, summary, level, goals, legend, steps }, part) {
  const seen = new Set(), once = (list) => list.filter((t) => typeof t === 'string' && t && !seen.has(t) && seen.add(t)).join(' ');
  const all = steps.map(({ short, title, body, chapter, callout, scene }) => {
    const parts = Object.values(scene.entities), cards = parts.filter((e) => e.type === 'panel');
    const rest = { body: body.map(clean), callout: clean(callout?.text) }, main = { short, title, chapter, body: [] };
    Object.assign(main, {
      terms: body.flatMap((p, i) => [...p.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)].map((m) => [clean(m[1]), i])),
      names: once([...parts.flatMap((e) => [...[].concat(e.label), e.sub, ...(e.tags || []).map((t) => t.text)]), ...Object.values(scene.links || {}).map((l) => l.label)]),
    });
    rest.card = once(cards.flatMap((e) => [e.title, ...e.lines.map((l) => l.replace(/^[=!#] /, '').replace(/\*\*/g, '')), ...(e.bars || []).map((b) => `${b.label} ${b.note || ''}`)]));
    return { main, rest };
  });
  return part === 'rest' ? all.map((s) => s.rest) : { id, title, summary, level, goals, legend, steps: all.map((s) => s.main) };
}

// The data of one page as JSON, for a page change in the browser.
export async function GET(_, { params }) {
  const { path } = await params;
  if (path.join('/') === 'search') return Response.json(Object.values(lessons).map((l) => searchText(l)));
  if (path.join('/') === 'search-rest') return Response.json(Object.values(lessons).map((l) => searchText(l, 'rest')));
  const page = await pageData(path.join('/') === 'start' ? [] : path);
  return page && !page.redirect ? Response.json(page) : Response.json({ error: 'Not found' }, { status: 404 });
}
