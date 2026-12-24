import { siteUrl } from './site-url.js';
import { allPaths } from '../src/server/pages.js';

// The day of the last large text change. Set a new day when many lessons change, because search engines ignore false dates.
const lastModified = '2026-12-24';
// The steps of a lesson are not in the list: their canonical address is the full page of the lesson.
export default () => allPaths().filter((path) => !/^\/[^/]+\/\d+$/.test(path)).map((path) => ({ url: `${siteUrl}${path}`, lastModified }));
