import { notFound, permanentRedirect } from 'next/navigation';
import { pageData, pageHtml, plain } from '../../src/server/pages.js';
import { lessonMeta } from '../../src/lib/course.js';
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
  const path = page.view === 'learn' ? `/${page.id}/${page.step + 1}` : `/${[page.view, page.id, page.sub].filter(Boolean).join('/')}`;
  // The site name goes in the title only when there is room for it.
  const title = page.title.length > 45 ? { absolute: page.title } : page.title;
  return { title, robots: page.private ? { index: false } : undefined, description: page.description, alternates: { canonical: path }, openGraph: { title: page.title, description: page.description, url: path, siteName: 'SystemCraft', images: [page.view === 'learn' ? `/preview/${page.id}` : '/preview.jpg'] } };
}

// Facts about a lesson for search engines (schema.org).
function facts({ id, step, lesson }) {
  const { module } = lessonMeta(id), course = { '@type': 'Course', name: 'SystemCraft', url: siteUrl, description: 'An interactive engineering course with animated diagrams.', provider: { '@type': 'Organization', name: 'SystemCraft', url: siteUrl } };
  const trail = [['SystemCraft', '/'], [plain(lesson.title), `/${id}/1`], ...(step ? [[plain(lesson.steps[step].title), `/${id}/${step + 1}`]] : [])];
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: trail.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: siteUrl + path })) };
  return { '@context': 'https://schema.org', '@graph': [crumbs, { '@type': 'LearningResource', name: plain(lesson.title), description: plain(lesson.summary), url: `${siteUrl}/${id}/${step + 1}`, learningResourceType: 'Interactive lesson', educationalLevel: lesson.level, timeRequired: `PT${lesson.minutes}M`, teaches: lesson.goals.map((g) => plain(g.text)), articleSection: module.title, inLanguage: 'en', isAccessibleForFree: true, isPartOf: course }] };
}
const safeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

export default async function Page({ params }) {
  const page = await find(params);
  return (
    <>
      <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: pageHtml(page) }} />
      <script id="page-data" type="application/json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: safeJson(page) }} />
      {page.view === 'learn' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(facts(page)) }} />}
      <Boot />
    </>
  );
}
