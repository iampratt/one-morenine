import { searchCourse } from '../../../src/server/search.js';

// The best matches for one search. The CDN keeps each answer until the next release.
export function GET(request) {
  const q = (new URL(request.url).searchParams.get('q') || '').slice(0, 80);
  return Response.json(searchCourse(q), { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=86400' } });
}
