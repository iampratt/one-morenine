import { vm as sections } from '../src/lib/html.js';
import { allLessons } from '../src/lib/course.js';

export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (
    <main className="lost">
      <a href="/"><img src="/favicon.svg" width="64" height="64" alt="One More Nine, first page" /></a>
      <h1>Page not found</h1>
      <p>This address does not exist. Search the course, or choose a section.</p>
      <ul>
        <li><a className="btn-ghost" href="/#search">Search</a></li>
        {sections.map(({ id, label }) => <li key={id}><a className="btn-ghost" href={id === 'learn' ? `/${allLessons[0].id}/1` : `/${id}`}>{label}</a></li>)}
      </ul>
    </main>
  );
}
