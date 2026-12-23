import { notFound, permanentRedirect } from 'next/navigation';
import { lessons, pageData, pageHtml, plain } from '../../src/server/pages.js';
import { allLessons, courseModules, lessonMeta } from '../../src/lib/course.js';
import { siteUrl } from '../site-url.js';
import { Boot } from './boot.js';

// Each page is rendered on the server at its first request and then served from the cache.
export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = () => [];

const find = async (params) => {
  const page = await pageData((await params).slug);
  if (!page) notFound();
  if (page.redirect) permanentRedirect(page.redirect);
  return page;
};

export async function generateMetadata({ params }) {
  const page = await find(params);
  const lesson = page.view === 'learn' || page.view === 'read', all = `/${page.id}/all`;
  const path = page.view === 'read' ? all : page.view === 'learn' ? `/${page.id}/${page.step + 1}` : page.view === 'start' ? '/' : `/${[page.view, page.id, page.sub].filter(Boolean).join('/')}`;
  // The site name goes in the title only when there is room for it.
  const title = page.title.length > 45 ? { absolute: page.title } : page.title;
  return { title, robots: page.private ? { index: false } : undefined, description: page.description, alternates: { canonical: lesson ? all : path }, openGraph: { title: page.title, description: page.description, url: path, siteName: 'One More Nine', images: [lesson ? `/preview/${page.id}` : '/preview.jpg'] } };
}

// Facts about a lesson for search engines (schema.org).
function facts({ id, step }) {
  const lesson = lessons[id], address = `/${id}/${step === undefined ? 'all' : step + 1}`;
  const { module } = lessonMeta(id), course = { '@type': 'Course', name: 'One More Nine', url: siteUrl, description: 'An interactive engineering course with animated diagrams.', provider: { '@type': 'Organization', name: 'One More Nine', url: siteUrl } };
  const trail = [['One More Nine', '/'], [plain(lesson.title), `/${id}/all`], ...(step ? [[plain(lesson.steps[step].title), `/${id}/${step + 1}`]] : [])];
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl + path })) };
  return { '@context': 'https://schema.org', '@graph': [crumbs, { '@type': 'LearningResource', name: plain(lesson.title), description: plain(lesson.summary), url: siteUrl + address, learningResourceType: 'Interactive lesson', educationalLevel: lesson.level, timeRequired: `PT${lesson.minutes}M`, teaches: lesson.goals.map((g) => plain(g.text)), articleSection: module.title, inLanguage: 'en', isAccessibleForFree: true, isPartOf: course }] };
}
// Facts about the course for the first page.
const minutes = allLessons.reduce((n, l) => n + (lessons[l.id].minutes || 0), 0);
const courseFacts = ({ description }) => ({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'WebSite', name: 'One More Nine', url: siteUrl },
  { '@type': 'Course', name: 'One More Nine: system design with moving diagrams', url: siteUrl, description, inLanguage: 'en', isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'One More Nine', url: siteUrl }, offers: { '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'USD' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${Math.round(minutes / 60)}H` }, syllabusSections: courseModules.map((m) => ({ '@type': 'Syllabus', name: m.title, description: m.lessons.map((l) => l.title).join(', ') })) },
] });
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

export default async function Page({ params }) {
  const page = await find(params);
  return (
    <>
      <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: pageHtml(page) }} />
      <script id="page-data" type="application/json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safeJson(page) }} />
      {(page.view === 'learn' || page.view === 'read') && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(facts(page)) }} />}
      {page.view === 'start' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(courseFacts(page)) }} />}
      {page.view === 'glossary' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson({ '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: page.title, url: `${siteUrl}/glossary`, hasDefinedTerm: page.words.map(([name, description]) => ({ '@type': 'DefinedTerm', name, description })) }) }} />}
      <Boot />
    </>
  );
}
