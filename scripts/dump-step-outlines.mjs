// Extracts compact, anchor-exact step outlines for all 129 live lessons (32 built-in + 97 extra)
// grouped into the 11 lazy step-tip packs.
// Run: node scripts/dump-step-outlines.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = '/Users/pratt/.gemini/antigravity-cli/brain/e81734a6-83a8-4459-8d09-153fe5d5a447/scratch/outlines';
fs.mkdirSync(outDir, { recursive: true });

const { SYLLABUS_MODULES, EXTRA_LESSONS } = await import(path.join(root, 'src/content/index.js'));
const { MODULE_TO_PACK } = await import(path.join(root, 'src/content/step-tips/index.js'));
const appSrc = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');

const stripHtml = (s) =>
  String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (s, max = 360) => {
  const clean = stripHtml(s);
  return clean.length <= max ? clean : clean.slice(0, max - 1).trimEnd() + '…';
};

// Parse top-level balanced `{...}` starting at index `start`
function readBalanced(src, start, openCh = '{', closeCh = '}') {
  let depth = 0;
  let inBt = false;
  let inSq = false;
  let inDq = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    const prev = src[i - 1];
    if (prev === '\\') continue;
    if (inBt) {
      if (ch === '`') inBt = false;
      continue;
    }
    if (inSq) {
      if (ch === "'") inSq = false;
      continue;
    }
    if (inDq) {
      if (ch === '"') inDq = false;
      continue;
    }
    if (ch === '`') inBt = true;
    else if (ch === "'") inSq = true;
    else if (ch === '"') inDq = true;
    else if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

// Extract built-in lessons from src/app.js cleanly
function extractBuiltInLessons() {
  const map = new Map();
  const wfStart = appSrc.indexOf('wf={');
  const wfEnd = appSrc.indexOf('}', wfStart);
  const wfVars = [...appSrc.slice(wfStart, wfEnd + 1).matchAll(/\[([a-zA-Z0-9_$]+)\.id\]/g)].map(
    (m) => m[1]
  );
  for (const v of wfVars) {
    const m = appSrc.match(
      new RegExp(`(?:^|[^a-zA-Z0-9_$])${v.replace('$', '\\$')}=\\{id:\`([^\`]+)\``)
    );
    if (!m) continue;
    const bStart = appSrc.indexOf('{', m.index);
    const obj = readBalanced(appSrc, bStart, '{', '}');
    if (!obj) continue;
    const id = m[1];
    const titleM = obj.match(/title:`([^`]+)`/);
    const subM = obj.match(/summary:`([^`]+)`/);
    // Find steps:[ ... ]
    const stepsIdx = obj.indexOf('steps:[');
    if (stepsIdx < 0) continue;
    const stepsArrStr = readBalanced(appSrc, bStart + stepsIdx + 6, '[', ']');
    if (!stepsArrStr) continue;

    // Split top-level step objects inside stepsArrStr
    const steps = [];
    let p = 1;
    while (p < stepsArrStr.length - 1) {
      const nextBrace = stepsArrStr.indexOf('{', p);
      if (nextBrace < 0) break;
      const stepStr = readBalanced(stepsArrStr, nextBrace, '{', '}');
      if (!stepStr) break;
      const short = (stepStr.match(/short:`([^`]+)`/) || [])[1] || '';
      const chapter = (stepStr.match(/chapter:`([^`]+)`/) || [])[1] || '';
      const title = (stepStr.match(/title:`([^`]+)`/) || [])[1] || '';
      const bodyIdx = stepStr.indexOf('body:[');
      let bodyText = '';
      if (bodyIdx >= 0) {
        const bodyArr = readBalanced(stepStr, bodyIdx + 5, '[', ']');
        if (bodyArr) {
          bodyText = [...bodyArr.matchAll(/`([^`]*)`/g)].map((x) => x[1]).join(' ');
        }
      }
      const calloutM = stepStr.match(/callout:\{kind:`([^`]+)`,text:`([^`]*)`\}/);
      const changesM = stepStr.match(/changes:\[([^\]]*)\]/);
      steps.push({
        idx: steps.length,
        short,
        chapter,
        title: stripHtml(title),
        body: truncate(bodyText, 380),
        callout: calloutM ? `[${calloutM[1]}] ${truncate(calloutM[2], 180)}` : '',
        changes: changesM ? truncate(changesM[1].replace(/`/g, ''), 120) : '',
      });
      p = nextBrace + stepStr.length;
    }
    map.set(id, {
      id,
      title: titleM ? titleM[1] : id,
      summary: subM ? stripHtml(subM[1]) : '',
      source: 'builtin',
      steps,
    });
  }
  return map;
}

const builtIns = extractBuiltInLessons();
const packs = {};
for (const k of new Set(Object.values(MODULE_TO_PACK))) packs[k] = [];

let totalLessons = 0;
let totalSteps = 0;

for (const mod of SYLLABUS_MODULES) {
  const packKey = MODULE_TO_PACK[mod.id];
  if (!packKey) throw new Error(`Missing MODULE_TO_PACK for ${mod.id}`);
  for (const item of mod.lessons) {
    const lid = typeof item === 'string' ? item : item.id;
    let entry;
    if (EXTRA_LESSONS[lid]) {
      const l = EXTRA_LESSONS[lid];
      entry = {
        moduleId: mod.id,
        moduleTitle: mod.title,
        id: l.id,
        title: l.title,
        summary: stripHtml(l.subtitle || l.summary || ''),
        source: 'extra',
        steps: l.steps.map((st, idx) => ({
          idx,
          short: st.short,
          chapter: st.chapter,
          title: stripHtml(st.title),
          body: truncate((st.body || []).join(' '), 380),
          callout: st.callout ? `[${st.callout.kind}] ${truncate(st.callout.text, 180)}` : '',
          changes: st.changes?.length ? truncate(st.changes.join(' | '), 120) : '',
        })),
      };
    } else if (builtIns.has(lid)) {
      const b = builtIns.get(lid);
      entry = {
        moduleId: mod.id,
        moduleTitle: mod.title,
        ...b,
      };
    } else {
      throw new Error(`Lesson "${lid}" not found in EXTRA_LESSONS or built-in app.js!`);
    }
    packs[packKey].push(entry);
    totalLessons++;
    totalSteps += entry.steps.length;
  }
}

for (const [packKey, list] of Object.entries(packs)) {
  const file = path.join(outDir, `${packKey}.json`);
  const stepsCount = list.reduce((a, x) => a + x.steps.length, 0);
  fs.writeFileSync(file, JSON.stringify({ packKey, lessons: list }, null, 2));
  console.log(`${packKey.padEnd(9)} -> ${String(list.length).padStart(2)} lessons, ${String(stepsCount).padStart(3)} steps`);
}
console.log(`TOTAL     -> ${totalLessons} lessons, ${totalSteps} steps`);

// Verify no empty short anchors
let emptyShorts = 0;
for (const list of Object.values(packs)) {
  for (const l of list) {
    for (const s of l.steps) {
      if (!s.short) {
        console.error(`EMPTY short: ${l.id} step ${s.idx}`);
        emptyShorts++;
      }
    }
  }
}
if (emptyShorts) process.exit(1);
