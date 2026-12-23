// Writes the search index to src/server/search-index.js, so that the search server does not load the course.
import { writeFileSync } from 'node:fs';
import { buildIndex } from '../src/server/search-build.js';

const text = JSON.stringify(JSON.stringify(buildIndex()));
writeFileSync(new URL('../src/server/search-index.js', import.meta.url), `// scripts/build-search.mjs makes this file. Do not change it by hand.\nexport default JSON.parse(${text});\n`);
