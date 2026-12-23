import { allPaths, pageData } from '../../../src/server/pages.js';
import { courseList } from '../../../src/server/search.js';

export const dynamic = 'force-static';
export const revalidate = 3600;
// The build makes the data, so no reader waits for it. The browser gets a lesson from its step 1, also for "Build it yourself".
export const generateStaticParams = () => ['/start', '/lessons', ...allPaths().filter((path) => path !== '/' && !/^\/build\/|^\/[^/]+\/([2-9]|\d\d)$/.test(path))].map((path) => ({ path: path.slice(1).split('/') }));

// The data of one page as JSON, for a page change in the browser.
export async function GET(_, { params }) {
  const { path } = await params;
  // The names of the lessons, for the search box before the first letter.
  if (path.join('/') === 'lessons') return Response.json(courseList());
  const page = await pageData(path.join('/') === 'start' ? [] : path);
  return page && !page.redirect ? Response.json(page) : Response.json({ error: 'Not found' }, { status: 404 });
}
