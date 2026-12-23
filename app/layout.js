import { siteUrl } from './site-url.js';
import '../src/styles/main.css';
import '../src/styles/items.css';
import '../src/styles/practice.css';
import '../src/styles/blueprints.css';
import '../src/styles/cheatsheets.css';
import '../src/styles/interview.css';
import '../src/styles/theme.css';
import { setup } from './setup.js';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'One More Nine: learn system design with moving diagrams', template: '%s · One More Nine' },
  description: 'An interactive engineering course: each idea is an animated diagram that you step through.',
  icons: { icon: '/favicon.svg', apple: '/icon-192.png' },
  openGraph: { type: 'website', siteName: 'One More Nine', locale: 'en_US', images: ['/preview.jpg'] },
  twitter: { card: 'summary_large_image' },
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#ffd84a' };

export default function Layout({ children }) {
  return (
    <html lang="en" className="cards-inline" data-layout="stack" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/bricolage-grotesque-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: setup }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
