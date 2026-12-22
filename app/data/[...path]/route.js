import { lessons, pageData } from '../../../src/server/pages.js';

export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = () => [];

// Search needs only the names in a diagram.
const labels = (entities) => Object.fromEntries(Object.entries(entities).map(([id, { type, label, sub, title, lines, bars, tags }]) => [id, { type, label, sub, title, lines, bars, tags }]));

// The data of one page as JSON, for a page change in the browser.
export async function GET(_, { params }) {
  const { path } = await params;
  if (path.join('/') === 'search') {
    return Response.json(Object.values(lessons).map(({ id, title, summary, level, goals, legend, steps }) => ({ id, title, summary, level, goals, legend, steps: steps.map(({ short, title, body, chapter, callout, scene }) => ({ short, title, body, chapter, callout, scene: { entities: labels(scene.entities) } })) })));
  }
  const page = await pageData(path);
  return page && !page.redirect ? Response.json(page) : Response.json({ error: 'Not found' }, { status: 404 });
}
