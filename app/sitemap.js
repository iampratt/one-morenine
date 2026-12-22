import { allPaths } from '../src/server/pages.js';
export default () => allPaths().map((path) => ({ url: `${process.env.SITE_URL || 'http://localhost:3000'}${path}` }));
