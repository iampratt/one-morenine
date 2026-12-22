import { siteUrl } from './site-url.js';
import { allPaths } from '../src/server/pages.js';
export default () => allPaths().map((path) => ({ url: `${siteUrl}${path}` }));
