import { siteUrl } from './site-url.js';

// These bots collect text to train AI models. Search bots, also those of AI search, stay welcome. The Vercel firewall has the same list.
const TRAINING = ['GPTBot', 'ClaudeBot', 'anthropic-ai', 'CCBot', 'Google-Extended', 'Applebot-Extended', 'Bytespider', 'meta-externalagent', 'Amazonbot', 'cohere-training-data-crawler', 'Diffbot', 'omgili'];

export default () => ({
  rules: [{ userAgent: '*', allow: '/', disallow: '/api/' }, { userAgent: TRAINING, disallow: '/' }],
  sitemap: `${siteUrl}/sitemap.xml`,
});
