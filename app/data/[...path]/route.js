import { pageData } from '../../../src/server/pages.js';
import { courseList } from '../../../src/server/search.js';

export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = () => [];

// The data of one page as JSON, for a page change in the browser.
export async function GET(_, { params }) {
  const { path } = await params;
  // The names of the lessons, for the search box before the first letter.
  if (path.join('/') === 'lessons') return Response.json(courseList());
  const page = await pageData(path.join('/') === 'start' ? [] : path);
  return page && !page.redirect ? Response.json(page) : Response.json({ error: 'Not found' }, { status: 404 });
}
