import { siteUrl } from './site-url.js';
export default () => ({ rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${siteUrl}/sitemap.xml` });
