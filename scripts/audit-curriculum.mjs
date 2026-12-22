// Automated integrity, pacing, and link audit for SystemCraft.
// Run: node scripts/audit-curriculum.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { SYLLABUS_MODULES, TRACK_LABELS, EXTRA_LESSONS, EXTRA_METRICS } = await import(
  path.join(root, 'src/content/index.js')
);
const { EXTRA_CHEATSHEET_INDEX, EXTRA_CHEATSHEETS } = await import(
  path.join(root, 'src/content/cheatsheets.js')
);
const { EXTRA_BLUEPRINT_INDEX, EXTRA_BLUEPRINTS } = await import(
  path.join(root, 'src/content/blueprints.js')
);
const { EXTRA_PRACTICE } = await import(path.join(root, 'src/content/practice.js'));
const { LESSON_INTERVIEW_LENS, ROLE_TRACKS, MOCK_PROMPTS, LEVEL_RUBRICS, RED_FLAGS, BEHAVIORAL_PROMPTS } = await import(
  path.join(root, 'src/content/interview.js')
);
const { MODULE_TO_PACK, STEP_TIP_TAGS } = await import(
  path.join(root, 'src/content/step-tips/index.js')
);

const appSrc = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mainCss = fs.readFileSync(path.join(root, 'src/styles/main.css'), 'utf8');
const csViewSrc = fs.readFileSync(path.join(root, 'src/views/cheatsheets.js'), 'utf8');
const bpViewSrc = fs.readFileSync(path.join(root, 'src/views/blueprints.js'), 'utf8');
const prViewSrc = fs.readFileSync(path.join(root, 'src/views/practice.js'), 'utf8');

const errors = [];
const warnings = [];
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

// Extract built-in metrics from src/app.js
const dmStart = appSrc.indexOf('Dm={');
const dmEnd = appSrc.indexOf('...EXTRA_METRICS}', dmStart);
const builtInMetrics = new Set(
  [...appSrc.slice(dmStart, dmEnd).matchAll(/([a-zA-Z0-9_]+):\{label:/g)].map((m) => m[1])
);
const allMetrics = new Set([...builtInMetrics, ...Object.keys(EXTRA_METRICS)]);

// Extract built-in lesson metadata (id -> step count) from src/app.js
const builtInLessons = new Map();
const wfStart = appSrc.indexOf('wf={');
const wfEnd = appSrc.indexOf('}', wfStart);
const wfVars = [...appSrc.slice(wfStart, wfEnd + 1).matchAll(/\[([a-zA-Z0-9_$]+)\.id\]/g)].map(
  (m) => m[1]
);
for (const v of wfVars) {
  const m = appSrc.match(new RegExp(`(?:^|[^a-zA-Z0-9_$])${v.replace('$', '\\$')}=\\{id:\`([^\`]+)\``));
  if (!m) continue;
  const bstart = appSrc.indexOf('{', m.index);
  let depth = 0;
  let inBt = false;
  let i = bstart;
  while (i < appSrc.length) {
    const ch = appSrc[i];
    if (ch === '`' && appSrc[i - 1] !== '\\') inBt = !inBt;
    else if (!inBt) {
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) break;
      }
    }
    i++;
  }
  const obj = appSrc.slice(bstart, i + 1);
  const id = m[1];
  const steps = (obj.match(/short:`/g) || []).length;
  const minMatch = obj.match(/minutes:(\d+)/);
  const bodies = [...obj.matchAll(/body:\[(.*?)\],(?:callout|changes|metrics)/gs)].map((x) => x[1]);
  const words = bodies
    .join(' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[^A-Za-z0-9'\- ]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  builtInLessons.set(id, { id, steps, minutes: minMatch ? Number(minMatch[1]) : 0, words, source: 'builtin' });
  const stepsIdx = obj.indexOf('steps:[');
  if (stepsIdx >= 0) {
    let sp = bstart + stepsIdx + 6, sd = 0, sInBt = false, sEnd = sp;
    while (sEnd < appSrc.length) {
      const ch = appSrc[sEnd];
      if (ch === '`' && appSrc[sEnd - 1] !== '\\') sInBt = !sInBt;
      else if (!sInBt) {
        if (ch === '[') sd++;
        else if (ch === ']') { sd--; if (sd === 0) break; }
      }
      sEnd++;
    }
    const shorts = [...appSrc.slice(sp, sEnd + 1).matchAll(/short:`([^`]+)`/g)].map((x) => x[1]);
    builtInLessons.get(id).shorts = shorts;
  }
}

// 1. Validate tracks, modules, and unique lesson IDs
const seenModIds = new Set();
const seenLessonIds = new Set();
const moduleMap = new Map();
const lessonStepCount = new Map();
let totalSteps = 0;
let totalWords = 0;
let minSteps = Infinity;
let maxSteps = 0;
let maxMinutes = 0;
let overWordLessons = [];

const allowedChapters = new Set(['setup', 'problem', 'solution', 'technique', 'tradeoff', 'insight', 'recap']);
const allowedCallouts = new Set(['warn', 'tip', 'insight', 'next']);
const allowedBlockColors = new Set(['orange', 'green', 'blue', 'yellow', 'purple', 'slab', 'store']);
const allowedCssFolders = new Set([...mainCss.matchAll(/\.folder--([a-z]+)/g)].map((m) => m[1]));
const nIdx = appSrc.indexOf(',n={book:');
const nEnd = appSrc.indexOf('},r=e=>', nIdx);
const allowedIcons = new Set([...appSrc.slice(nIdx, nEnd).matchAll(/([a-zA-Z0-9]+):\[\[/g)].map((m) => m[1]));
const allowedGlyphs = new Set([...allowedIcons, 'balancer']);
const allowedCharts = new Set(['bars', 'hockey', 'stack', 'curve', 'matrix', 'seq', 'pipeline']);
const allowedPktTokens = new Set(['req', 'res', ...[...mainCss.matchAll(/\.pkt--([a-z]+)/g)].map((m) => m[1])]);
let crampedPairs = 0;
let chartCounts = {};
let ghostCount = 0;
let taggedFlowCount = 0;

for (const trackModId of Object.keys(TRACK_LABELS)) {
  if (!SYLLABUS_MODULES.some((m) => m.id === trackModId)) {
    err(`TRACK_LABELS key "${trackModId}" does not match any module ID`);
  }
}

for (const mod of SYLLABUS_MODULES) {
  if (seenModIds.has(mod.id)) err(`Duplicate module id: ${mod.id}`);
  seenModIds.add(mod.id);
  moduleMap.set(mod.id, mod);
  if (!allowedCssFolders.has(mod.color)) {
    err(`Module "${mod.id}" uses missing CSS folder color "${mod.color}"`);
  }
  for (const ref of mod.lessons) {
    if (seenLessonIds.has(ref.id)) err(`Duplicate lesson id in SYLLABUS_MODULES: ${ref.id}`);
    seenLessonIds.add(ref.id);
    if (ref.id.startsWith('dsa-')) err(`Forbidden standalone DSA lesson id: ${ref.id}`);

    const extra = EXTRA_LESSONS[ref.id];
    const builtin = builtInLessons.get(ref.id);
    if (!extra && !builtin) {
      err(`Missing lesson definition for "${ref.id}" (module ${mod.id})`);
      continue;
    }

    if (extra) {
      const steps = extra.steps || [];
      const nSteps = steps.length;
      if (nSteps < 10) err(`Lesson "${ref.id}" has ${nSteps} steps (must be >= 10)`);
      if (nSteps > 14) warn(`Lesson "${ref.id}" has ${nSteps} steps (high step count)`);
      if (!extra.minutes || extra.minutes > 7) {
        err(`Lesson "${ref.id}" has minutes=${extra.minutes} (must be 1..7)`);
      }
      if (!extra.metrics || extra.metrics.length === 0) {
        err(`Lesson "${ref.id}" has no metrics`);
      } else {
        for (const mk of extra.metrics) {
          if (!allMetrics.has(mk)) err(`Lesson "${ref.id}" references unknown metric "${mk}"`);
        }
      }
      for (const g of extra.goals || []) {
        if (g.step < 0 || g.step >= nSteps) {
          err(`Lesson "${ref.id}" goal step ${g.step} out of range (0..${nSteps - 1})`);
        }
      }

      let words = 0;
      const serialized = JSON.stringify(extra);
      const urls = [...serialized.matchAll(/https?:\/\/[^\s"'<>\\]+/g)].map((m) => m[0]);
      for (const u of urls) {
        if (!u.startsWith('http://169.254.169.254/')) {
          err(`Lesson "${ref.id}" contains outbound URL: ${u}`);
        }
      }
      if (/<a\s+href=/i.test(serialized)) {
        err(`Lesson "${ref.id}" contains an HTML anchor tag`);
      }
      if (/(under|less than)\s*[78]\s*(min|minute)|7[–-]8\s*min/i.test(serialized)) {
        err(`Lesson "${ref.id}" advertises completion-time goal`);
      }

      steps.forEach((st, idx) => {
        if (!allowedChapters.has(st.chapter)) {
          err(`Lesson "${ref.id}" step ${idx + 1} invalid chapter "${st.chapter}"`);
        }
        if (st.callout && !allowedCallouts.has(st.callout.kind)) {
          err(`Lesson "${ref.id}" step ${idx + 1} invalid callout kind "${st.callout.kind}"`);
        }
        const raw = [...(st.body || []), st.callout?.text || '', ...(st.changes || [])].join(' ');
        words += raw.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;

        const sc = st.scene || {};
        const ents = sc.entities || {};
        const lnks = sc.links || {};
        for (const [ek, ev] of Object.entries(ents)) {
          if (ev.type === 'block' && ev.color && !allowedBlockColors.has(ev.color)) {
            warn(`Lesson "${ref.id}" step ${idx + 1} entity "${ek}" non-standard block color "${ev.color}"`);
          }
          if (ev.glyph && !allowedGlyphs.has(ev.glyph)) {
            err(`Lesson "${ref.id}" step ${idx + 1} entity "${ek}" unknown glyph "${ev.glyph}"`);
          }
          if (ev.type === 'panel' && ev.icon && !allowedIcons.has(ev.icon)) {
            err(`Lesson "${ref.id}" step ${idx + 1} panel "${ek}" unknown icon "${ev.icon}"`);
          }
          if (ev.type === 'ghost') ghostCount++;
          if (ev.type === 'panel' && ev.chart) {
            if (!allowedCharts.has(ev.chart)) {
              err(`Lesson "${ref.id}" step ${idx + 1} panel "${ek}" unknown chart "${ev.chart}"`);
            } else {
              chartCounts[ev.chart] = (chartCounts[ev.chart] || 0) + 1;
              if (ev.chart === 'bars' && !Array.isArray(ev.bars)) err(`"${ref.id}" s${idx + 1} bars missing bars[]`);
              if (ev.chart === 'stack' && !Array.isArray(ev.segments)) err(`"${ref.id}" s${idx + 1} stack missing segments[]`);
              if (ev.chart === 'curve' && !Array.isArray(ev.series)) err(`"${ref.id}" s${idx + 1} curve missing series[]`);
              if (ev.chart === 'matrix' && (!Array.isArray(ev.cols) || !Array.isArray(ev.rows))) err(`"${ref.id}" s${idx + 1} matrix missing cols/rows`);
              if (ev.chart === 'seq' && (!Array.isArray(ev.actors) || !Array.isArray(ev.messages))) err(`"${ref.id}" s${idx + 1} seq missing actors/messages`);
              if (ev.chart === 'pipeline' && !Array.isArray(ev.stages)) err(`"${ref.id}" s${idx + 1} pipeline missing stages[]`);
            }
          }
          for (const tg of ev.tags || []) {
            if (tg.icon && !allowedIcons.has(tg.icon)) {
              err(`Lesson "${ref.id}" step ${idx + 1} entity "${ek}" tag unknown icon "${tg.icon}"`);
            }
          }
        }
        // Isometric spacing check (115x100px minimum separation between non-panel nodes)
        const nodes = Object.entries(ents)
          .filter(([, e]) => ['block', 'db', 'device', 'queue'].includes(e.type) && e.x != null && e.y != null)
          .map(([k, e]) => [k, 14 * (e.x + e.y), 7 * (e.x - e.y)]);
        for (let a = 0; a < nodes.length; a++) {
          for (let b = a + 1; b < nodes.length; b++) {
            if (Math.abs(nodes[a][1] - nodes[b][1]) < 115 && Math.abs(nodes[a][2] - nodes[b][2]) < 100) {
              crampedPairs++;
            }
          }
        }
        for (const [lk, lv] of Object.entries(lnks)) {
          if (lv.from && !ents[lv.from]) {
            err(`Lesson "${ref.id}" step ${idx + 1} link "${lk}" from="${lv.from}" missing entity`);
          }
          if (lv.to && !ents[lv.to]) {
            err(`Lesson "${ref.id}" step ${idx + 1} link "${lk}" to="${lv.to}" missing entity`);
          }
          for (const pt of lv.pts || []) {
            if (typeof pt === 'string' && !ents[pt]) {
              err(`Lesson "${ref.id}" step ${idx + 1} link "${lk}" pt="${pt}" missing entity`);
            } else if (Array.isArray(pt)) {
              for (const coord of pt) {
                if (typeof coord === 'string' && !ents[coord]) {
                  err(`Lesson "${ref.id}" step ${idx + 1} link "${lk}" coord="${coord}" missing entity`);
                }
              }
            }
          }
        }
        for (const fl of sc.flows || []) {
          const checkPath = (p) => {
            for (const seg of p || []) {
              const items = Array.isArray(seg) ? seg : [seg];
              for (const lid of items) {
                if (!lnks[lid]) {
                  err(`Lesson "${ref.id}" step ${idx + 1} flow references missing link "${lid}"`);
                }
              }
            }
          };
          if (fl.tag) taggedFlowCount++;
          const fk = fl.kind || 'req';
          if (!allowedPktTokens.has(fk)) {
            err(`Lesson "${ref.id}" step ${idx + 1} flow kind "${fk}" has no .pkt--${fk} CSS style`);
          }
          if (fl.route) checkPath(fl.route);
          if (fl.routes) {
            fl.routes.forEach((r) => {
              if (r.kind && !allowedPktTokens.has(r.kind)) {
                err(`Lesson "${ref.id}" step ${idx + 1} sub-route kind "${r.kind}" has no .pkt--${r.kind} CSS style`);
              }
              checkPath(r.path);
            });
          }
        }
      });

      lessonStepCount.set(ref.id, nSteps);
      totalSteps += nSteps;
      totalWords += words;
      minSteps = Math.min(minSteps, nSteps);
      maxSteps = Math.max(maxSteps, nSteps);
      maxMinutes = Math.max(maxMinutes, extra.minutes);
      if (words > 920) overWordLessons.push(`${ref.id} (${words}w, ${nSteps}s)`);
    } else {
      if (builtin.steps < 10) err(`Built-in lesson "${ref.id}" has ${builtin.steps} steps (must be >= 10)`);
      if (builtin.minutes > 7) err(`Built-in lesson "${ref.id}" has minutes=${builtin.minutes} (must be <= 7)`);
      lessonStepCount.set(ref.id, builtin.steps);
      totalSteps += builtin.steps;
      totalWords += builtin.words;
      minSteps = Math.min(minSteps, builtin.steps);
      maxSteps = Math.max(maxSteps, builtin.steps);
      maxMinutes = Math.max(maxMinutes, builtin.minutes);
    }
  }
}

// Orphan check in EXTRA_LESSONS
for (const lid of Object.keys(EXTRA_LESSONS)) {
  if (!seenLessonIds.has(lid)) warn(`Orphan EXTRA_LESSONS entry not in SYLLABUS_MODULES: ${lid}`);
}

// Check see: references recursively inside any object
function checkSeeRefs(obj, label) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (const item of obj) checkSeeRefs(item, label);
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'see') {
      const list = Array.isArray(v) ? v : [v];
      for (const s of list) {
        if (typeof s !== 'string') continue;
        const [lid, stepStr] = s.split('/');
        const maxS = lessonStepCount.get(lid);
        if (!maxS) {
          err(`${label}: broken see="${s}" (unknown lesson "${lid}")`);
        } else if (stepStr != null) {
          const sn = Number(stepStr);
          if (!Number.isInteger(sn) || sn < 1 || sn > maxS) {
            err(`${label}: out-of-range see="${s}" (lesson has ${maxS} steps)`);
          }
        }
      }
    } else if (k === 'lesson' && typeof v === 'string') {
      if (!lessonStepCount.has(v)) err(`${label}: broken lesson="${v}"`);
    } else if (k === 'module' && typeof v === 'string') {
      if (!moduleMap.has(v)) err(`${label}: broken module="${v}"`);
    } else {
      checkSeeRefs(v, label);
    }
  }
}

checkSeeRefs(EXTRA_CHEATSHEET_INDEX, 'EXTRA_CHEATSHEET_INDEX');
checkSeeRefs(EXTRA_CHEATSHEETS, 'EXTRA_CHEATSHEETS');
checkSeeRefs(EXTRA_BLUEPRINT_INDEX, 'EXTRA_BLUEPRINT_INDEX');
checkSeeRefs(EXTRA_BLUEPRINTS, 'EXTRA_BLUEPRINTS');
checkSeeRefs(EXTRA_PRACTICE, 'EXTRA_PRACTICE');
checkSeeRefs(MOCK_PROMPTS, 'MOCK_PROMPTS');

// Validate Interview Readiness layer completeness
const allPracticeIds = new Set([
  ...EXTRA_PRACTICE.map((p) => p.id),
  ...[...prViewSrc.matchAll(/id:`([^`]+)`,kind:`(?:incident|spot|drill)`/g)].map((m) => m[1]),
]);
const allMockIds = new Set(MOCK_PROMPTS.map((m) => m.id));
for (const lid of seenLessonIds) {
  const lens = LESSON_INTERVIEW_LENS[lid];
  if (!lens) err(`Missing LESSON_INTERVIEW_LENS entry for "${lid}"`);
  else {
    for (const f of ['ask', 'twist', 'answer', 'avoid', 'sayInstead']) {
      if (!lens[f] || !String(lens[f]).trim()) err(`Interview lens "${lid}" missing "${f}"`);
    }
    if (!Array.isArray(lens.levels) || !lens.levels.length) err(`Interview lens "${lid}" missing levels[]`);
    if (lens.sayInstead && lens.sayInstead.length > 410) {
      err(`Interview lens "${lid}" sayInstead exceeds 410 chars (${lens.sayInstead.length})`);
    }
    if (!lens.why || typeof lens.why !== 'string' || lens.why.length < 25 || lens.why.length > 145) {
      err(`Interview lens "${lid}" missing/invalid "why" (25–145 chars)`);
    }
  }
}
for (const r of ROLE_TRACKS) {
  if (!allowedIcons.has(r.icon)) err(`Role "${r.id}" unknown icon "${r.icon}"`);
  for (const lid of [...(r.coreLessons || []), ...(r.deepDives || [])]) {
    if (!seenLessonIds.has(lid)) err(`Role "${r.id}" references unknown lesson "${lid}"`);
  }
  for (const pid of r.practiceIds || []) {
    if (!allPracticeIds.has(pid)) err(`Role "${r.id}" references unknown practice "${pid}"`);
  }
  for (const mid of r.mockIds || []) {
    if (!allMockIds.has(mid)) err(`Role "${r.id}" references unknown mock "${mid}"`);
  }
}
if (crampedPairs > 0) err(`Found ${crampedPairs} cramped node pairs (<115x100px) across EXTRA_LESSONS`);

// Ensure every module has a cheatsheet in EXTRA_CHEATSHEET_INDEX + EXTRA_CHEATSHEETS
for (const mod of SYLLABUS_MODULES) {
  if (!EXTRA_CHEATSHEET_INDEX.some((c) => c.module === mod.id && c.id === mod.id)) {
    err(`Module "${mod.id}" missing matching cheatsheet index entry`);
  }
  if (!EXTRA_CHEATSHEETS[mod.id]) {
    err(`Module "${mod.id}" missing EXTRA_CHEATSHEETS["${mod.id}"]`);
  }
}

// Check forbidden DSA / time-slogan strings in top-level files & views
const checkText = [
  ['index.html', indexHtml],
  ['src/content/cheatsheets.js', JSON.stringify(EXTRA_CHEATSHEET_INDEX) + JSON.stringify(EXTRA_CHEATSHEETS)],
  ['src/content/blueprints.js', JSON.stringify(EXTRA_BLUEPRINT_INDEX) + JSON.stringify(EXTRA_BLUEPRINTS)],
  ['src/content/practice.js', JSON.stringify(EXTRA_PRACTICE)],
  ['src/views/cheatsheets.js', csViewSrc],
  ['src/views/blueprints.js', bpViewSrc],
  ['src/views/practice.js', prViewSrc],
];
for (const [name, txt] of checkText) {
  if (/(under|less than)\s*[78]\s*(min|minute)|7[–-]8\s*min/i.test(txt)) {
    err(`${name}: advertises completion-time goal`);
  }
  if (/\bDSA\b|big-o-picker|check-dsa|dsa-arrays|dsa-dp|dsa-graphs|dsa-trees|dsa-binary/.test(txt)) {
    err(`${name}: contains leftover standalone DSA reference`);
  }
  if (/href="https?:\/\//i.test(txt)) {
    err(`${name}: contains external outbound link`);
  }
}

// Check raw regex see: refs in built-in views (for any built-in blueprints/practice)
for (const [name, txt] of [
  ['src/views/blueprints.js', bpViewSrc],
  ['src/views/practice.js', prViewSrc],
]) {
  for (const m of txt.matchAll(/see:`([a-z0-9-]+)(?:\/(\d+))?`/g)) {
    const lid = m[1];
    const sn = m[2] ? Number(m[2]) : null;
    const maxS = lessonStepCount.get(lid);
    if (!maxS) err(`${name}: broken built-in see=\`${m[0]}\``);
    else if (sn != null && (sn < 1 || sn > maxS)) {
      err(`${name}: out-of-range built-in see=\`${m[0]}\` (has ${maxS} steps)`);
    }
  }
}

// 6. Audit per-step Interview Coach packs (all 129 lessons / 1,527 steps)
const allowedTipTags = new Set(STEP_TIP_TAGS);
const packNames = [...new Set(Object.values(MODULE_TO_PACK))];
const loadedPacks = new Map();
for (const mod of SYLLABUS_MODULES) {
  if (!MODULE_TO_PACK[mod.id]) err(`MODULE_TO_PACK missing module "${mod.id}"`);
}
for (const pk of packNames) {
  const packPath = path.join(root, `src/content/step-tips/${pk}.js`);
  if (!fs.existsSync(packPath)) {
    err(`Missing step-tips pack file: src/content/step-tips/${pk}.js`);
    continue;
  }
  const mod = await import(packPath);
  loadedPacks.set(pk, mod.default || mod.STEP_TIPS || {});
}

const seenTipLessons = new Map();
const seenTipAsks = new Map();
const seenTipSays = new Map();
const packVoice = new Map();
let totalStepTips = 0;
let totalTipTwists = 0;
let dupTipAsks = 0;
let dupTipSays = 0;
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const re1P = /\b(?:I|I'd|I'll|I'm|I've|I’d|I’ll|I’m|I’ve|we|we'd|we'll|we're|we’d|we’ll|we’re|my|our)\b/;
const reTrade = /\b(?:trade[- ]?offs?|trades?|trading|tax|costs?|costing|downside|unless|instead|rather than|if we|if it|if you|if traffic|when|risks?|risking|overshoot|limits?|price|worth|debt|only if|pivot|accepts?|accepting|gives? up|vs\.?|versus|catch|consequence|stays? simple|stay boring|simpler|skip|wait until|until|though|beats?|buys?|buying|pays? off|pays? back|paying)\b/i;
const reProof = /\b(?:measur|monitor|metric|alert|profil|test|bench|verif|log|trace|p99|p95|p50|SLO|SLA|SLI|dashboard|canary|shadow|rollback|prove|check|confirm|eval|recall|precision|fuzz|drill|audit|budget|timeout|retry|retries|backoff|jitter|idempot|DLQ|dead[- ]?letter|stale|starv|outage|crash|leak|fail|recover|reconcil|fallback|cap|bound|board|sketch|walk|watch|flag|telemetry|error|latency|track|CI|invariant|replay|lag)/i;

for (const [pk, packObj] of loadedPacks.entries()) {
  const packStr = JSON.stringify(packObj);
  if (/(under|less than)\s*[78]\s*(min|minute)|7[–-]8\s*min/i.test(packStr)) {
    err(`step-tips/${pk}.js: advertises completion-time goal`);
  }
  if (/\bDSA\b|big-o-picker|check-dsa|dsa-arrays|dsa-dp|dsa-graphs|dsa-trees|dsa-binary/.test(packStr)) {
    err(`step-tips/${pk}.js: contains leftover standalone DSA reference`);
  }
  if (/href="https?:\/\//i.test(packStr)) {
    err(`step-tips/${pk}.js: contains external outbound link`);
  }
  for (const lid of Object.keys(packObj)) {
    if (seenTipLessons.has(lid)) {
      err(`step-tips: duplicate lesson "${lid}" in ${pk} and ${seenTipLessons.get(lid)}`);
    }
    seenTipLessons.set(lid, pk);
  }
}

for (const mod of SYLLABUS_MODULES) {
  const pk = MODULE_TO_PACK[mod.id];
  const packObj = loadedPacks.get(pk);
  if (!packObj) continue;
  for (const item of mod.lessons) {
    const lid = typeof item === 'string' ? item : item.id;
    const arr = packObj[lid];
    const extra = EXTRA_LESSONS[lid];
    const blt = builtInLessons.get(lid);
    const expectedShorts = extra ? extra.steps.map((s) => s.short) : blt?.shorts || [];
    if (!Array.isArray(arr)) {
      err(`step-tips/${pk}.js: missing lesson "${lid}"`);
      continue;
    }
    if (arr.length !== expectedShorts.length) {
      err(`step-tips/${pk}.js: "${lid}" has ${arr.length} tips, expected ${expectedShorts.length}`);
      continue;
    }
    arr.forEach((tip, idx) => {
      totalStepTips++;
      if (!tip || typeof tip !== 'object') {
        err(`step-tips/${pk}.js: "${lid}"[${idx}] is not an object`);
        return;
      }
      if (tip.s !== expectedShorts[idx]) {
        err(`step-tips/${pk}.js: "${lid}"[${idx}] anchor s="${tip.s}" !== "${expectedShorts[idx]}"`);
      }
      if (!allowedTipTags.has(tip.tag)) {
        err(`step-tips/${pk}.js: "${lid}"[${idx}] invalid tag "${tip.tag}"`);
      }
      for (const [k, maxLen] of [['tip', 210], ['ask', 165], ['say', 435], ['avoid', 180]]) {
        if (!tip[k] || typeof tip[k] !== 'string' || tip[k].trim().length < 10) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] missing/short "${k}"`);
        } else if (tip[k].length > maxLen) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] "${k}" exceeds ${maxLen} chars (${tip[k].length})`);
        }
      }
      if (!tip.why || typeof tip.why !== 'string' || tip.why.trim().length < 25 || tip.why.length > 145) {
        err(`step-tips/${pk}.js: "${lid}"[${idx}] "why" must be 25–145 chars (got ${tip.why ? tip.why.length : 0})`);
      }
      if (Boolean(tip.twist) !== Boolean(tip.twistAns)) {
        err(`step-tips/${pk}.js: "${lid}"[${idx}] twist and twistAns must be paired`);
      } else if (tip.twist) {
        totalTipTwists++;
      }
      // Strong-Hire voice checks (anti-slop, no textbook openers, no markdown)
      for (const [fk, fv] of [['tip', tip.tip], ['ask', tip.ask], ['say', tip.say], ['avoid', tip.avoid], ['why', tip.why]]) {
        if (!fv) continue;
        if (fv.includes('`') || /\*\*|__/.test(fv)) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] "${fk}" contains raw markdown token`);
        }
      }
      if (tip.say) {
        const sc = tip.say.replace(/^["“]|["”]$/g, '').trim();
        if (/^(?:No|Yes)\s*[—–-]/i.test(sc)) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] combative opener in "say"`);
        }
        if (/^(?:Reads|Writes|Read|Write):/.test(sc)) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] telegraphic colon opener in "say"`);
        }
        if (/^[A-Z][a-z]+\s+(?:is|are)\s+(?:a|an|the)\b/.test(sc)) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] textbook definition opener in "say"`);
        }
        if (/\b(?:delve|leverage|seamlessly|holistic|synergy|paradigm|game-changer|utilize|facilitate|paramount|cutting-edge|best practice)\b/i.test(sc)) {
          err(`step-tips/${pk}.js: "${lid}"[${idx}] cliché/AI-slop word in "say"`);
        }
      }
      const na = norm(tip.ask);
      const ns = norm(tip.say);
      if (tip.say) {
        const pv = packVoice.get(pk) || { n: 0, p1: 0, tr: 0, pr: 0, em: 0, ws: 0 };
        const cleanS = tip.say.replace(/^["“]|["”]$/g, '').trim();
        pv.n++;
        if (re1P.test(cleanS)) pv.p1++;
        if (reTrade.test(cleanS)) pv.tr++;
        if (reProof.test(cleanS)) pv.pr++;
        if (/[—–]/.test(cleanS)) pv.em++;
        pv.ws += cleanS.split(/\s+/).filter(Boolean).length;
        packVoice.set(pk, pv);
      }
      if (na) {
        if (seenTipAsks.has(na)) {
          dupTipAsks++;
          err(`step-tips: duplicate ask in "${lid}"[${idx}] and ${seenTipAsks.get(na)}`);
        } else seenTipAsks.set(na, `${lid}[${idx}]`);
      }
      if (ns) {
        if (seenTipSays.has(ns)) {
          dupTipSays++;
          err(`step-tips: duplicate say in "${lid}"[${idx}] and ${seenTipSays.get(ns)}`);
        } else seenTipSays.set(ns, `${lid}[${idx}]`);
      }
    });
  }
}

// Check step average target
const nLessons = seenLessonIds.size;
const avgSteps = nLessons ? totalSteps / nLessons : 0;
const avgWords = nLessons ? totalWords / nLessons : 0;
if (avgSteps < 11.5) warn(`Average steps/lesson is ${avgSteps.toFixed(2)} (target ~12.0)`);

console.log('=== SYSTEMCRAFT CURRICULUM AUDIT ===');
console.log(`Tracks:   ${Object.keys(TRACK_LABELS).length}`);
console.log(`Modules:  ${SYLLABUS_MODULES.length}`);
console.log(`Lessons:  ${nLessons}`);
console.log(`Steps:    ${totalSteps} (min=${minSteps}, avg=${avgSteps.toFixed(2)}, max=${maxSteps})`);
console.log(`Words:    ${totalWords} (avg=${Math.round(avgWords)}/lesson, maxMinutes=${maxMinutes}m)`);
console.log(`Visuals:  charts=${JSON.stringify(chartCounts)} | ghosts=${ghostCount} | taggedFlows=${taggedFlowCount} | cramped=${crampedPairs}`);
console.log(`Interview: lenses=${Object.keys(LESSON_INTERVIEW_LENS).length}/${nLessons} | roles=${ROLE_TRACKS.length} | mocks=${MOCK_PROMPTS.length} | rubrics=${LEVEL_RUBRICS.length} | redFlags=${RED_FLAGS.length} | behavioral=${BEHAVIORAL_PROMPTS.length}`);
console.log(`StepTips: ${totalStepTips}/${totalSteps} (${seenTipLessons.size}/${nLessons} lessons, packs=${loadedPacks.size}/${packNames.length}, twists=${totalTipTwists}, dupAsk=${dupTipAsks}, dupSay=${dupTipSays})`);
const voiceSummary = [];
for (const [pk, pv] of [...packVoice.entries()].sort()) {
  const p1 = Math.round((100 * pv.p1) / pv.n);
  const tr = Math.round((100 * pv.tr) / pv.n);
  const pr = Math.round((100 * pv.pr) / pv.n);
  const em = Math.round((100 * pv.em) / pv.n);
  const aw = (pv.ws / pv.n).toFixed(1);
  voiceSummary.push(`${pk}(${aw}w,1P=${p1}%,tr=${tr}%,pf=${pr}%,em=${em}%)`);
  if (p1 < 85) err(`step-tips/${pk}.js: first-person voice rate ${p1}% < 85%`);
  if (tr < 75) err(`step-tips/${pk}.js: trade-off/pivot rate ${tr}% < 75%`);
  if (pr < 65) err(`step-tips/${pk}.js: proof/failure/check-in rate ${pr}% < 65%`);
  if (em > 15) err(`step-tips/${pk}.js: em-dash rate ${em}% > 15%`);
}
console.log(`Voice:    ${voiceSummary.join(' | ')}`);
console.log(`Errors:   ${errors.length}`);
console.log(`Warnings: ${warnings.length}`);

if (overWordLessons.length) {
  console.log(`\nVerbose lessons (>920 words, ${overWordLessons.length}):`);
  for (const line of overWordLessons.slice(0, 20)) console.log('  •', line);
}
if (warnings.length) {
  console.log('\nWarnings:');
  for (const w of warnings.slice(0, 30)) console.log('  ⚠', w);
}
if (errors.length) {
  console.log('\nErrors:');
  for (const e of errors.slice(0, 50)) console.log('  ✗', e);
  process.exit(1);
}
console.log('\n✓ All integrity checks passed!');
