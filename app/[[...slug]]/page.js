import { notFound, permanentRedirect } from 'next/navigation';
import { pageData, pageHtml } from '../../src/server/pages.js';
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
  return { title: page.title, description: page.description, alternates: { canonical: path }, openGraph: { title: page.title, description: page.description, url: path, siteName: 'SystemCraft', images: ['/preview.png'] } };
}

export default async function Page({ params }) {
  const page = await find(params);
  const json = JSON.stringify(page).replace(/</g, '\\u003c');
  return (
    <>
      <div id="app" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: pageHtml(page) }} />
      <script id="page-data" type="application/json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: json }} />
      <Boot />
    </>
  );
}
