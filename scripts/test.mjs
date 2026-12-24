// Runs all checks at the same time. Build the site first: "npm test" does both.
import { spawn } from 'node:child_process';

const parts = 3;
const jobs = [['audit-curriculum.mjs'], ['check-store.mjs'], ['check-questions.mjs'], ['check-breakage.mjs'], ['check-labels.mjs'], ['check-contrast.mjs'], ['check-browser.mjs'], ...Array.from({ length: parts }, (_, i) => ['check-pages.mjs', i, parts])];
const results = await Promise.all(jobs.map(([file, ...args]) => new Promise((resolve) => {
  let out = '';
  const child = spawn(process.execPath, [`scripts/${file}`, ...args]);
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (d) => { out += d; });
  child.on('close', (code) => { console.log(`--- ${file} ${args.join('/')} ${code ? 'FAILED' : 'passed'}\n${out.trim()}`); resolve(code); });
})));
process.exitCode = results.some(Boolean) ? 1 : 0;
