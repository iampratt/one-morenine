// The public address. Vercel gives the production address of the project at build time.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000');
