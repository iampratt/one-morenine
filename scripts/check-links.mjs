// Tests each address in the lesson sources. A site that refuses scripts (401, 403, 429) is listed, but it is not an error.
import { SOURCES } from '../src/content/sources.js';

const urls = [...new Set(Object.values(SOURCES).flat().map(([, url]) => url))], bad = [], refused = [];
const status = async (url) => {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
    await r.body?.cancel();
    return r.status;
  } catch (error) { return error.cause?.code || error.name; }
};
const worker = async () => {
  for (let url = urls.pop(); url; url = urls.pop()) {
    const s = await status(url);
    if ([401, 403, 429].includes(s)) refused.push(`${s} ${url}`);
    else if (s !== 200) bad.push(`${s} ${url}`);
  }
};
const total = urls.length;
await Promise.all(Array.from({ length: 24 }, worker));
console.log(`${total} addresses, ${bad.length} broken, ${refused.length} refuse scripts`);
for (const line of [...bad, ...refused]) console.log(line);
process.exitCode = bad.length ? 1 : 0;
