// Custom HUD metrics for Module 10 (AI & LLM Systems) and Module 11 (Real-World Systems).

const fmtMs = (v) =>
  v == null ? '—' : v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)} s` : `${Math.round(v)} ms`;

const levelMs = (good, bad) => (v) =>
  v == null ? 'none' : v <= good ? 'good' : v <= bad ? 'warn' : 'bad';

const fmtPct = (v) => (v == null ? '—' : `${Math.round(v)}%`);

const fmtStr = (v) => (v == null ? '—' : String(v));

const text = (label, icon, level = () => 'none') => ({ label, icon, fmt: (v) => (v == null ? '—' : String(v)), level });

export const EXTRA_METRICS = {
  // AI & LLM Systems
  ttft: {
    label: 'First token',
    icon: 'timer',
    fmt: fmtMs,
    level: levelMs(400, 1200),
  },
  tps: {
    label: 'Tokens / s',
    icon: 'zap',
    fmt: (v) => (v == null ? '—' : `${v.toLocaleString()} / s`),
    level: (v) => (v == null ? 'none' : v >= 60 ? 'good' : v >= 20 ? 'warn' : 'bad'),
  },
  gpuUtil: {
    label: 'GPU util',
    icon: 'cpu',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 70 ? 'good' : v >= 35 ? 'warn' : 'bad'),
  },
  vram: {
    label: 'KV cache VRAM',
    icon: 'layers',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /OOM|overflow|full/i.test(v) ? 'bad' : /GB/.test(v) ? 'good' : 'none',
  },
  recall: {
    label: 'Recall@5',
    icon: 'target',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 85 ? 'good' : v >= 65 ? 'warn' : 'bad'),
  },
  halluc: {
    label: 'Hallucinations',
    icon: 'alert',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /low|rare/i.test(v) ? 'good' : /high|often/i.test(v) ? 'bad' : 'warn',
  },
  costPer1k: {
    label: 'Cost / 1k req',
    icon: 'dollar',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /\$(0\.[0-4]|0\.0)/.test(v) ? 'good' : /\$[1-9]\d/.test(v) ? 'bad' : 'warn',
  },
  toolCalls: {
    label: 'Tool steps',
    icon: 'workflow',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /loop|∞|runaway/i.test(v) ? 'bad' : /capped|guarded/i.test(v) ? 'good' : 'none',
  },
  indexLag: {
    label: 'Index lag',
    icon: 'clock',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /ms|< 1 s|1 s/.test(v) ? 'good' : /hour|day/i.test(v) ? 'bad' : 'warn',
  },
  skew: {
    label: 'Train/serve skew',
    icon: 'split',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /none|zero/i.test(v) ? 'good' : /high|drift/i.test(v) ? 'bad' : 'warn',
  },

  // Real-World Systems
  matchMs: {
    label: 'Match time',
    icon: 'timer',
    fmt: fmtMs,
    level: levelMs(400, 1500),
  },
  doubleBook: {
    label: 'Double bookings',
    icon: 'car',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$/.test(v) || /none/i.test(v) ? 'good' : 'bad'),
  },
  uploadMs: {
    label: 'API upload load',
    icon: 'video',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /0%|bypass|none/i.test(v) ? 'good' : /saturated|100%/i.test(v) ? 'bad' : 'warn',
  },
  cdnHit: {
    label: 'Edge hit rate',
    icon: 'globe',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 90 ? 'good' : v >= 60 ? 'warn' : 'bad'),
  },
  doubleCharge: {
    label: 'Double charges',
    icon: 'creditCard',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|none|impossible/i.test(v) ? 'good' : 'bad'),
  },
  reconciled: {
    label: 'Ledger balance',
    icon: 'check',
    fmt: fmtStr,
    level: (v) =>
      !v ? 'none' : /exact|balanced|0\.00/i.test(v) ? 'good' : /drift|mismatch/i.test(v) ? 'bad' : 'warn',
  },
  mergeConflicts: {
    label: 'Lost edits',
    icon: 'merge',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|none/i.test(v) ? 'good' : 'bad'),
  },
  syncMs: {
    label: 'Sync latency',
    icon: 'wifi',
    fmt: fmtMs,
    level: levelMs(80, 300),
  },
  deliveryRate: {
    label: 'Delivery rate',
    icon: 'bell',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 99 ? 'good' : v >= 90 ? 'warn' : 'bad'),
  },
  dedupe: {
    label: 'Duplicate sends',
    icon: 'mail',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|none/i.test(v) ? 'good' : 'bad'),
  },

  // Enterprise Integrations
  schemaDrift: {
    label: 'Schema breaks',
    icon: 'braces',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|none|absorbed/i.test(v) ? 'good' : 'bad'),
  },
  syncLag: {
    label: 'Sync lag',
    icon: 'clock',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /ms|< 5 s|2 s|1 s/.test(v) ? 'good' : /hour|day|24/i.test(v) ? 'bad' : 'warn'),
  },
  offboard: {
    label: 'Offboard time',
    icon: 'userCheck',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /sec|instant|1 min/i.test(v) ? 'good' : /day|week|manual/i.test(v) ? 'bad' : 'warn'),
  },
  isolation: {
    label: 'Tenant isolation',
    icon: 'shield',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /strict|scoped|dedicated/i.test(v) ? 'good' : /leaked|none|shared/i.test(v) ? 'bad' : 'warn'),
  },
  cutover: {
    label: 'Downtime',
    icon: 'hourglass',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0|zero/i.test(v) ? 'good' : /hour|min/i.test(v) ? 'bad' : 'warn'),
  },

  // Data Engineering
  dataLoss: {
    label: 'Data loss',
    icon: 'alert',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|none|replayable/i.test(v) ? 'good' : 'bad'),
  },
  scanCost: {
    label: 'Query scan',
    icon: 'database',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /MB|KB|pruned/i.test(v) ? 'good' : /TB|full/i.test(v) ? 'bad' : 'warn'),
  },
  piiRisk: {
    label: 'PII exposure',
    icon: 'eyeOff',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /none|masked|tokenized/i.test(v) ? 'good' : /high|raw|plain/i.test(v) ? 'bad' : 'warn'),
  },
  quality: {
    label: 'Data quality',
    icon: 'circleCheck',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /99|clean|verified|guarded/i.test(v) ? 'good' : /broken|silent|dirty/i.test(v) ? 'bad' : 'warn'),
  },

  // Cloud & Production Ops
  deployTime: {
    label: 'Deploy time',
    icon: 'rocket',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /sec|2 min|3 min|5 min/i.test(v) ? 'good' : /day|hour|manual/i.test(v) ? 'bad' : 'warn'),
  },
  exposure: {
    label: 'Public surface',
    icon: 'lock',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /private|zero|minimal|LB only/i.test(v) ? 'good' : /DB open|wide/i.test(v) ? 'bad' : 'warn'),
  },
  drift: {
    label: 'Config drift',
    icon: 'gitBranch',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /none|zero|0%/i.test(v) ? 'good' : /high|unknown/i.test(v) ? 'bad' : 'warn'),
  },
  mttr: {
    label: 'MTTR',
    icon: 'heartPulse',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /< 10|5 min|8 min|2 min/i.test(v) ? 'good' : /hour|day/i.test(v) ? 'bad' : 'warn'),
  },
  errorBudget: {
    label: 'Error budget',
    icon: 'gauge',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /healthy|95%|80%|safe/i.test(v) ? 'good' : /burned|0%|exhaust/i.test(v) ? 'bad' : 'warn'),
  },

  // FDE Field Mastery
  timeToDemo: {
    label: 'Time to value',
    icon: 'sparkles',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /day|week|2 d|3 d/i.test(v) ? 'good' : /month|quarter/i.test(v) ? 'bad' : 'warn'),
  },
  rework: {
    label: 'Rework risk',
    icon: 'undo',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /low|small/i.test(v) ? 'good' : /high|massive/i.test(v) ? 'bad' : 'warn'),
  },
  secReview: {
    label: 'InfoSec status',
    icon: 'shield',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /approved|ready|passed/i.test(v) ? 'good' : /blocked|failed/i.test(v) ? 'bad' : 'warn'),
  },
  forkCount: {
    label: 'Code forks',
    icon: 'gitBranch',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^1$|1 core/i.test(v) ? 'good' : /fork|12|10|many/i.test(v) ? 'bad' : 'warn'),
  },

  // More Case Studies
  fraudMs: {
    label: 'Score latency',
    icon: 'timer',
    fmt: fmtMs,
    level: levelMs(50, 150),
  },
  cardinality: {
    label: 'Series count',
    icon: 'activity',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /bounded|100k|safe/i.test(v) ? 'good' : /100M|explod|OOM/i.test(v) ? 'bad' : 'warn'),
  },
  complexity: {
    label: 'Complexity',
    icon: 'sigma',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /O\(1\)|O\(log|O\(n\)|O\(L\)|O\(n log K\)|CH graph/i.test(v) ? 'good' : /O\(n²\)|O\(2ⁿ\)/i.test(v) ? 'bad' : 'warn'),
  },

  // GenAI, Evals, Security & Context
  passAtK: {
    label: 'pass@k',
    icon: 'sparkles',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 85 ? 'good' : v >= 60 ? 'warn' : 'bad'),
  },
  passPowK: {
    label: 'pass^k',
    icon: 'circleCheck',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 85 ? 'good' : v >= 55 ? 'warn' : 'bad'),
  },
  contextPct: {
    label: 'Context used',
    icon: 'layers',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v <= 60 ? 'good' : v <= 85 ? 'warn' : 'bad'),
  },
  grounding: {
    label: 'Grounded',
    icon: 'shield',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 92 ? 'good' : v >= 75 ? 'warn' : 'bad'),
  },
  injectionRisk: {
    label: 'Injection risk',
    icon: 'alert',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /low|blocked|contained|none/i.test(v) ? 'good' : /high|open|critical/i.test(v) ? 'bad' : 'warn'),
  },
  tokCost: {
    label: 'Cost / task',
    icon: 'dollar',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /\$0\.00|\$0\.0[1-4]/.test(v) ? 'good' : /\$[1-9]|\$0\.[5-9]/.test(v) ? 'bad' : 'warn'),
  },
  ftQuality: {
    label: 'Task score',
    icon: 'target',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 88 ? 'good' : v >= 70 ? 'warn' : 'bad'),
  },
  voiceMs: {
    label: 'Turn latency',
    icon: 'timer',
    fmt: fmtMs,
    level: levelMs(350, 900),
  },

  // Client, Web, Mobile & Local-First
  lcp: {
    label: 'LCP',
    icon: 'timer',
    fmt: fmtMs,
    level: levelMs(2500, 4000),
  },
  inp: {
    label: 'INP',
    icon: 'zap',
    fmt: fmtMs,
    level: levelMs(200, 500),
  },
  cls: {
    label: 'CLS',
    icon: 'activity',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : Number(v) <= 0.1 ? 'good' : Number(v) <= 0.25 ? 'warn' : 'bad'),
  },
  bundleKb: {
    label: 'JS bundle',
    icon: 'package',
    fmt: (v) => (v == null ? '—' : `${v} KB`),
    level: (v) => (v == null ? 'none' : v <= 180 ? 'good' : v <= 400 ? 'warn' : 'bad'),
  },
  offlineSync: {
    label: 'Offline mode',
    icon: 'wifi',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /merged|queued|local|instant/i.test(v) ? 'good' : /lost|broken|error/i.test(v) ? 'bad' : 'warn'),
  },
  batteryDrain: {
    label: 'Radio wakeups',
    icon: 'gauge',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /batched|low|1\/min/i.test(v) ? 'good' : /storm|high|constant/i.test(v) ? 'bad' : 'warn'),
  },

  // Software Craft, Debugging, FinOps, Security & AI-Era Mastery
  cognitiveLoad: {
    label: 'Cognitive load',
    icon: 'bulb',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /low|small|contained|1 file/i.test(v) ? 'good' : /high|extreme|sprawl/i.test(v) ? 'bad' : 'warn'),
  },
  coupling: {
    label: 'Coupling',
    icon: 'split',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /loose|deep|isolated|low/i.test(v) ? 'good' : /tight|tangled|high/i.test(v) ? 'bad' : 'warn'),
  },
  defectEsc: {
    label: 'Escaped bugs',
    icon: 'bug',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /^0$|rare|caught|low/i.test(v) ? 'good' : /high|prod|frequent/i.test(v) ? 'bad' : 'warn'),
  },
  unitCost: {
    label: 'Cost / 1M req',
    icon: 'dollar',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /\$[0-9]\b|\$1\d\b|\$2\d\b|−\d+%/.test(v) ? 'good' : /\$[2-9]\d\d|\$1,/.test(v) ? 'bad' : 'warn'),
  },
  rto: {
    label: 'Recovery (RTO)',
    icon: 'replay',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /sec|< 5 min|2 min|instant/i.test(v) ? 'good' : /hour|day|unknown/i.test(v) ? 'bad' : 'warn'),
  },
  reversibility: {
    label: 'Door type',
    icon: 'undo',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /2-way|reversible/i.test(v) ? 'good' : /1-way|locked/i.test(v) ? 'bad' : 'warn'),
  },
  blastRadius: {
    label: 'Blast radius',
    icon: 'shield',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /1 cell|1%|5%|tiny|contained/i.test(v) ? 'good' : /100%|all|global/i.test(v) ? 'bad' : 'warn'),
  },
  confidence: {
    label: 'Verification',
    icon: 'listChecks',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /proven|tested|green|high/i.test(v) ? 'good' : /vibe|blind|guessed|low/i.test(v) ? 'bad' : 'warn'),
  },
  cacheHit: {
    label: 'Prefix hit',
    icon: 'zap',
    fmt: fmtPct,
    level: (v) => (v == null ? 'none' : v >= 70 ? 'good' : v >= 35 ? 'warn' : 'bad'),
  },
  alignment: {
    label: 'Alignment',
    icon: 'users',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /clear|written|shared|aligned/i.test(v) ? 'good' : /drift|circular|silent/i.test(v) ? 'bad' : 'warn'),
  },
  skillRetention: {
    label: 'Edge retained',
    icon: 'trendingUp',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /sharp|high|compounding/i.test(v) ? 'good' : /decay|atrophy|low/i.test(v) ? 'bad' : 'warn'),
  },
  throughputQps: {
    label: 'Throughput',
    icon: 'activity',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /high|100k|50k|10x/i.test(v) ? 'good' : /stall|low|1k/i.test(v) ? 'warn' : 'none'),
  },
  memBytes: {
    label: 'Memory',
    icon: 'database',
    fmt: fmtStr,
    level: (v) => (!v ? 'none' : /KB|MB|bounded|O\(1\)/i.test(v) ? 'good' : /GB|OOM|explod/i.test(v) ? 'bad' : 'warn'),
  },
  interviewMin: { label: 'Time used', icon: 'clock', fmt: (v) => (v == null ? '—' : `${v} min`) },
  nearbyScanned: text('Places read', 'search', (v) => (/strip/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  auctionWrong: text('Wrong bid results', 'alert', (v) => (v === 'possible' ? 'bad' : v === 'none' ? 'good' : 'none')),
  auctionPush: text('Price on screens', 'timer', (v) => (/gap/.test(v) ? 'warn' : /s$/.test(v) ? 'good' : 'none')),
  jobLag: text('Start delay', 'timer', (v) => (v === 'grows' ? 'bad' : /30/.test(v) ? 'warn' : v === '—' ? 'none' : 'good')),
  jobDup: text('Repeated effects', 'alert', (v) => (v === 'likely' ? 'bad' : /none/.test(v) ? 'good' : v === '—' ? 'none' : 'warn')),
  clickAge: text('Count delay', 'clock', (v) => (/hours/.test(v) ? 'warn' : v === '—' ? 'none' : 'good')),
  clickError: text('Count error', 'sigma', (v) => (v === 'counts repeats' ? 'bad' : /recounted/.test(v) ? 'good' : v === '—' ? 'none' : 'warn')),
  stayOversold: text('Room sold twice', 'alert', (v) => (/yes/.test(v) ? 'bad' : /possible|choice/.test(v) ? 'warn' : v === 'no' ? 'good' : 'none')),
  stayWait: text('Wait for a lock', 'lock', (v) => (v === 'stuck' ? 'bad' : v === '—' ? 'none' : 'good')),
  kvAnswers: text('Servers that must answer', 'server', (v) => (v === '—' ? 'none' : v === 'fails' ? 'bad' : 'good')),
  kvOld: text('Old or lost data', 'alert', (v) => (/^(yes|lost|returns)/.test(v) ? 'bad' : /possible/.test(v) ? 'warn' : /^(no|repaired)/.test(v) ? 'good' : 'none')),
  logWaiting: text('Messages that wait', 'inbox', (v) => (/^(grows|stuck)/.test(v) ? 'warn' : /^(few|none)/.test(v) ? 'good' : 'none')),
  logWrong: text('Lost or repeated', 'alert', (v) => (/^(lost|repeated)/.test(v) ? 'bad' : /^(possible|rare)/.test(v) ? 'warn' : v === 'none' ? 'good' : 'none')),
  topMemory: text('Data to keep', 'database', (v) => (/^(too|every)/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  topWrong: text('List is right', 'listOrdered', (v) => (/^no/.test(v) ? 'bad' : /^(nearly|not)/.test(v) ? 'warn' : /^yes/.test(v) ? 'good' : 'none')),
  likeWait: text('Likes that wait', 'timer', (v) => (/^grows/.test(v) ? 'bad' : /^(few|none)/.test(v) ? 'good' : 'none')),
  countError: text('Count error', 'sigma', (v) => (/^(high|counts)/.test(v) ? 'bad' : /^(small|about|up to)/.test(v) ? 'warn' : /^(none|corrected)/.test(v) ? 'good' : 'none')),
  commentLoad: text('Deliveries each second', 'activity', (v) => (/billion|all at once/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  commentDelay: text('Comment on screen', 'timer', (v) => (/^(late|lost)/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  calWrong: text('Wrong meeting time', 'clock', (v) => (/^(yes|1 hour)/.test(v) ? 'bad' : /^possible/.test(v) ? 'warn' : v === 'no' ? 'good' : 'none')),
  calRows: text('Rows to store', 'database', (v) => (/^(endless|grows)/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  alertRead: text('Rules read for a price', 'search', (v) => (/^(200|60)/.test(v) ? 'bad' : v === '—' ? 'none' : 'good')),
  alertRepeat: text('Repeated messages', 'bell', (v) => (/^(many|yes)/.test(v) ? 'bad' : /^(possible|rare)/.test(v) ? 'warn' : v === 'none' ? 'good' : 'none')),
  friendPlace: text('Place on the map', 'map', (v) => (/^(old|shown)/.test(v) ? 'bad' : /^(seconds|about)/.test(v) ? 'warn' : /^(fresh|marked|hidden)/.test(v) ? 'good' : 'none')),
  friendLoad: text('Messages', 'send', (v) => (/^(asks)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(only|small|1.3)/.test(v) ? 'good' : 'none')),
  metricSeries: text('Series to keep', 'database', (v) => (/^(too many|none)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(500|20,000|1 million|under)/.test(v) ? 'good' : 'none')),
  metricDead: text('Notices a dead server', 'heartPulse', (v) => (/^(no$)/.test(v) ? 'bad' : /^(possible)/.test(v) ? 'warn' : /^(yes)/.test(v) ? 'good' : 'none')),
  healthFind: text('Time to act', 'timer', (v) => (/^(6 hours)/.test(v) ? 'bad' : /^(a few|a person)/.test(v) ? 'warn' : /^(under|350|monitor)/.test(v) ? 'good' : 'none')),
  healthTwice: text('Work done twice', 'layers', (v) => (/^(yes)/.test(v) ? 'bad' : /^(possible|rare)/.test(v) ? 'warn' : /^(no$)/.test(v) ? 'good' : 'none')),
  wikiLost: text('Lost edits', 'alert', (v) => (/^(yes)/.test(v) ? 'bad' : /^(possible)/.test(v) ? 'warn' : /^(none)/.test(v) ? 'good' : 'none')),
  wikiReads: text('Pages to build', 'hammer', (v) => (/^(x^)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(10 a)/.test(v) ? 'good' : 'none')),
  surgePrice: text('Price for Kiran', 'dollar', (v) => (/^(200, but|jumps|saw|too high)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(250)/.test(v) ? 'good' : 'none')),
  surgeJump: text('Price jumps', 'trendingUp', (v) => (/^(yes)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(no$)/.test(v) ? 'good' : 'none')),
  tripCar: text('Car on the screen', 'car', (v) => (/^(wrong|frozen)/.test(v) ? 'bad' : /^(seconds)/.test(v) ? 'warn' : /^(fresh|4 s|marked)/.test(v) ? 'good' : 'none')),
  tripEta: text('Arrival time', 'clock', (v) => (/^(jumps)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(steady)/.test(v) ? 'good' : 'none')),
  layerBytes: text('Header bytes', 'layers', (v) => (/^(x^)/.test(v) ? 'bad' : /^(118)/.test(v) ? 'warn' : /^(58)/.test(v) ? 'good' : 'none')),
  layerFault: text('A fault is', 'search', (v) => (/^(hard)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(found)/.test(v) ? 'good' : 'none')),
  lanAddress: text('Laptop address', 'idCard', (v) => (/^(none)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(192|free)/.test(v) ? 'good' : 'none')),
  lanSafe: text('False answers', 'shield', (v) => (/^(x^)/.test(v) ? 'bad' : /^(nobody)/.test(v) ? 'warn' : /^(false)/.test(v) ? 'good' : 'none')),
  httpPaid: text('Rui paid', 'creditCard', (v) => (/^(40)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(20)/.test(v) ? 'good' : 'none')),
  httpBytes: text('A second visit costs', 'send', (v) => (/^(x^)/.test(v) ? 'bad' : /^(200,)/.test(v) ? 'warn' : /^(300)/.test(v) ? 'good' : 'none')),
  oFind: text('Find one parcel', 'search', (v) => (/^(1,000,000|all)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(20|about)/.test(v) ? 'good' : 'none')),
  oOrder: text('List by time', 'listOrdered', (v) => (/^(no order)/.test(v) ? 'bad' : /^(by scan)/.test(v) ? 'warn' : /^(20)/.test(v) ? 'good' : 'none')),
  gcMemory: text('Memory', 'chartLine', (v) => (/^(grows)/.test(v) ? 'bad' : /^(goes)/.test(v) ? 'warn' : /^(200)/.test(v) ? 'good' : 'none')),
  gcPause: text('Program stops for', 'pause', (v) => (/^(1 s)/.test(v) ? 'bad' : /^(a pause)/.test(v) ? 'warn' : /^(short)/.test(v) ? 'good' : 'none')),
  raidDisks: text('Disks that may fail', 'database', (v) => (/^(0)/.test(v) ? 'bad' : /^(1 may)/.test(v) ? 'warn' : /^(any)/.test(v) ? 'good' : 'none')),
  raidData: text('Patient files', 'package', (v) => (/^(one copy|lost|deleted)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(two|can|versions)/.test(v) ? 'good' : 'none')),
  kindsFit: text('Good for', 'puzzle', (v) => (/^(positions too)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(fits|positions,|words)/.test(v) ? 'good' : 'none')),
  kindsCopies: text('Databases', 'database', (v) => (/^(five|three, not)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(one|two|three, sec)/.test(v) ? 'good' : 'none')),
  clockOrder: text('Order is', 'clock', (v) => (/^(wrong)/.test(v) ? 'bad' : /^(better)/.test(v) ? 'warn' : /^(clear|by)/.test(v) ? 'good' : 'none')),
  clockLost: text('A change gets lost', 'alert', (v) => (/^(yes)/.test(v) ? 'bad' : /^(possible)/.test(v) ? 'warn' : /^(no)/.test(v) ? 'good' : 'none')),
  gossipKnow: text('Who knows it', 'users', (v) => (/^(nobody|all know a)/.test(v) ? 'bad' : /^(more|all, if)/.test(v) ? 'warn' : /^(all, )/.test(v) ? 'good' : 'none')),
  merkleWork: text('To find the difference', 'hash', (v) => (/^(1 GB$)/.test(v) ? 'bad' : /^(1 GB if)/.test(v) ? 'warn' : /^(41)/.test(v) ? 'good' : 'none')),
  esWhy: text('Answer to “why?”', 'info', (v) => (/^(no answer)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(each|where)/.test(v) ? 'good' : 'none')),
  esFresh: text('Lists are', 'clock', (v) => (/^(list takes)/.test(v) ? 'bad' : /^(some)/.test(v) ? 'warn' : /^(at once|own)/.test(v) ? 'good' : 'none')),
  drTime: text('Back after', 'timer', (v) => (/^(unknown)/.test(v) ? 'bad' : /^(100)/.test(v) ? 'warn' : /^(some 10|25)/.test(v) ? 'good' : 'none')),
  drData: text('Data', 'database', (v) => (/^(15 hours|3 weeks|two)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(2 seconds)/.test(v) ? 'good' : 'none')),
  runCost: text('You pay', 'dollar', (v) => (/^(same)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(per|\$1|fits)/.test(v) ? 'good' : 'none')),
  runWork: text('Your work', 'hammer', (v) => (/^(everything)/.test(v) ? 'bad' : /^(system)/.test(v) ? 'warn' : /^(program|only)/.test(v) ? 'good' : 'none')),
  abAnswer: text('The answer is', 'sigma', (v) => (/^(a guess|wrong)/.test(v) ? 'bad' : /^(fair)/.test(v) ? 'warn' : /^(sure|valid)/.test(v) ? 'good' : 'none')),
  abHurt: text('A bad version hurts', 'shield', (v) => (/^(all)/.test(v) ? 'bad' : /^(half)/.test(v) ? 'warn' : /^(1 of)/.test(v) ? 'good' : 'none')),
  waCount: text('Count is', 'users', (v) => (/^(wrong|phones)/.test(v) ? 'bad' : /^(views only)/.test(v) ? 'warn' : /^(visitors|people|views, v)/.test(v) ? 'good' : 'none')),
  waReads: text('A question reads', 'database', (v) => (/^(all rows)/.test(v) ? 'bad' : /^(one number)/.test(v) ? 'warn' : /^(2 of|12 KB|24 rows)/.test(v) ? 'good' : 'none')),
  slScreens: text('Screens in use', 'play', (v) => (/^(3 of 2|1 real)/.test(v) ? 'bad' : /^(unknown)/.test(v) ? 'warn' : /^(2 of 2)/.test(v) ? 'good' : 'none')),
  slRule: text('The limit is', 'scale', (v) => (/^(too strict|can be|two truths)/.test(v) ? 'bad' : /^(works, if|open)/.test(v) ? 'warn' : /^(right|exact)/.test(v) ? 'good' : 'none')),
  ocWho: text('Who wakes up', 'bell', (v) => (/^(nobody|Kavya, phone)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(Kavya|Imran|Li)/.test(v) ? 'good' : 'none')),
  ocCalls: text('Calls', 'smartphone', (v) => (/^(500|1, then|0:)/.test(v) ? 'bad' : /^(1 email)/.test(v) ? 'warn' : /^(1 for|2 people)/.test(v) ? 'good' : 'none')),
  faWait: text('The feed waits', 'timer', (v) => (/^(2 seconds)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(100 ms)/.test(v) ? 'good' : 'none')),
  faBudget: text('Budget of Lucia', 'dollar', (v) => (/^(gone|wasted)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(lasts|reaches|never)/.test(v) ? 'good' : 'none')),
  fsTime: text('All 100 are ready after', 'timer', (v) => (/^(57|never|19 minutes, but)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(19 minutes at)/.test(v) ? 'good' : 'none')),
  fsRare: text('Copies of the rarest piece', 'package', (v) => (/^(0$|1$)/.test(v) ? 'bad' : /^(x^)/.test(v) ? 'warn' : /^(growing|1 and|9 and)/.test(v) ? 'good' : 'none')),
  cpWish: text('Wish and reality', 'target', (v) => (/^(stopped|wish: 1, real|wish = reality, but)/.test(v) ? 'bad' : /^(unknown|copy|wish ch)/.test(v) ? 'warn' : /^(wish = reality$)/.test(v) ? 'good' : 'none')),
  cpHurt: text('A fault hurts', 'alert', (v) => (/^(all 10|the neigh)/.test(v) ? 'bad' : /^(one|clinic)/.test(v) ? 'warn' : /^(nobody|100,)/.test(v) ? 'good' : 'none')),
};
