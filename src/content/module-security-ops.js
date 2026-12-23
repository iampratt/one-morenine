import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ---------------------------------------------------------------------------
// Module 12 · Lesson: Chaos, Recovery & Blameless Postmortems
// ---------------------------------------------------------------------------
const blamelessPostmortems = lesson(
  'blameless-postmortems',
  'Chaos, Recovery & Blameless Postmortems',
  "Learn to prepare for failure, practise recovery and learn from each incident without blaming people.",
  6,
  "beginner",
  ['rto', 'mttr', 'blastRadius', 'errorBudget'],
  [
    ['req', 'traffic'],
    ['ping', 'health / drill'],
    ['write', 'backup / action'],
    ['poison', 'fault / outage'],
    ['res', 'recovered'],
  ],
  [
    { text: "Why outages grow from small surprises", step: 0 },
    { text: "How fast to recover and how much data to lose", step: 2 },
    { text: "Test failures on purpose, with limits", step: 3 },
    { text: "Write the timeline and list what contributed", step: 4 },
    { text: "Actions that prevent, detect or reduce damage", step: 6 },
    { text: "Practise restores and avoid weak reviews", step: 8 },
  ],
  [
    {
      short: 'Complex failure',
      chapter: 'setup',
      title: "Small problems add up to an outage",
      body: ["A shop goes down on a busy evening. No single thing was very wrong. A service was slightly slow, a call had no time limit, retries multiplied and a cache was out of date.", "Together they spread like a <b>crack in glass</b>. In large systems, some part is always slightly broken."],
      metrics: { rto: 'unknown', mttr: '2 hours', blastRadius: 'global', errorBudget: 'burned' },
      scene: {
        entities: {
          edge: block(-13, 0, { s: 3.6, h: 42, color: 'orange', glyph: 'globe', label: ['Edge', 'retry storm'], cpu: 0.9, heat: 0.75 }),
          api: block(-2, -4, { s: 3.8, h: 44, color: 'orange', glyph: 'server', label: ['API Pool', 'threads full'], cpu: 0.95, heat: 0.9, tags: [{ text: 'no timeout', tone: 'red' }] }),
          cache: db(-2, 7, { r: 1.6, h: 34, glyph: 'zap', label: 'Cache cold', heat: 0.6 }),
          db: db(11, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Primary DB', heat: 0.92, tags: [{ text: 'saturated', tone: 'red' }] }),
        },
        links: {
          ea: link('edge', 'api', ['edge', 'api'], { label: '3× retry', fail: 0.35 }),
          ac: link('api', 'cache', ['api', 'cache'], { style: 'dashed', label: 'miss' }),
          ad: link('api', 'db', ['api', 'db'], { style: 'cut', fail: 0.5, label: 'cascade' }),
        },
        flows: [
          { route: ['ea'], kind: 'poison', rate: 2.8 },
          { route: ['ad'], kind: 'poison', rate: 2.4 },
          { route: ['ac'], kind: 'slow', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Symptom ≠ cause',
      chapter: 'problem',
      title: "A human mistake points to a system weakness",
      body: ["At 2 AM, the shop's engineer runs a command that deletes data. Blaming them changes nothing.", "Ask instead: why was such a mistake <b>so easy</b>? People act sensibly with the tools and facts they had. The unsafe tool is the real fault."],
      callout: {
        kind: 'warn',
        text: "\"Be more careful\" is not a fix. The next tired person will do the same.",
      },
      metrics: { rto: 'unknown', mttr: '3 hours', blastRadius: '100%', errorBudget: '0%' },
      scene: {
        entities: {
          op: device(-13, 0, { label: 'tired on-call', tags: [{ text: 'ambiguous CLI', tone: 'amber' }] }),
          cli: block(-1, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'alert', label: ['No Guardrail', 'prod = default'], heat: 0.8, tags: [{ text: 'no dry-run', tone: 'red' }] }),
          prod: db(12, 0, { r: 2.0, h: 44, glyph: 'skull', label: 'Prod Cluster', heat: 0.95, tags: [{ text: 'dropped', tone: 'red' }] }),
          z: zone(-6, 16, -8, 8, 'SYSTEMIC TRAP'),
        },
        links: {
          oc: link('op', 'cli', ['op', 'cli'], { label: 'run script' }),
          cp: link('cli', 'prod', ['cli', 'prod'], { style: 'cut', fail: 0.6, label: 'no confirm' }),
        },
        flows: [
          { route: ['oc'], kind: 'req', rate: 1.4 },
          { route: ['cp'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'RTO vs RPO',
      chapter: 'technique',
      title: "Choose how fast to recover",
      body: ["<span class=\"term\">RTO</span> is how quickly the service must return. <b>RPO</b> is how much recent data you may lose.", "Restoring backups is cheap but takes hours. A waiting database is faster. A small running copy takes minutes. Serving from all sites at once is fastest and costs the most."],
      changes: ["+ Recovery goals in levels","+ Cost that matches the harm"],
      metrics: { rto: '< 5 min', mttr: '8 min', blastRadius: '1 region', errorBudget: '80%' },
      scene: {
        entities: {
          cold: block(-14, 2, { s: 3.2, h: 24, color: 'slab', glyph: 'package', label: ['Backup', 'hrs / hrs'] }),
          pilot: block(-5, 2, { s: 3.2, h: 34, color: 'yellow', glyph: 'flame', label: ['Pilot Light', '15–60 min'] }),
          warm: block(4, 2, { s: 3.2, h: 46, color: 'blue', glyph: 'layers', label: ['Warm Standby', '2–10 min'] }),
          active: block(13, 2, { s: 3.2, h: 58, color: 'green', glyph: 'globe', label: ['Active-Active', 'sec / ~0'], tags: [{ text: '$$$ highest', tone: 'amber' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -193, dy: -406 }, 'DR Tier Matrix (RTO / RPO / Cost)', [], {
            icon: 'layers',
            chart: 'matrix',
            cols: ['RTO', 'RPO', 'Cost'],
            rows: [
              { label: 'Backup', cells: [{ text: 'hours', tone: 'bad' }, { text: 'hours', tone: 'bad' }, { text: '$', tone: 'good' }] },
              { label: 'Pilot Light', cells: [{ text: '15–60 m', tone: 'warn' }, { text: 'minutes', tone: 'warn' }, { text: '$$', tone: 'info' }] },
              { label: 'Warm Stby', cells: [{ text: '2–10 m', tone: 'good' }, { text: 'seconds', tone: 'good' }, { text: '$$$', tone: 'warn' }] },
              { label: 'Active-Act', cells: [{ text: 'seconds', tone: 'good' }, { text: '~0', tone: 'good' }, { text: '$$$$', tone: 'bad' }] },
            ],
          }),
        },
        links: {
          l1: link('cold', 'pilot', ['cold', 'pilot'], { style: 'dashed' }),
          l2: link('pilot', 'warm', ['pilot', 'warm'], { style: 'dashed' }),
          l3: link('warm', 'active', ['warm', 'active']),
        },
        flows: [
          { route: ['l1', 'l2', 'l3'], kind: 'res', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Chaos drills',
      chapter: 'technique',
      title: "Break things on purpose, carefully",
      body: ["The team states what should stay true: checkout answers within 300 ms. Then it stops one cache server and watches. This is a <span class=\"term\">game day</span>.", "Limit the harm. Start on the test system, affect a small part, keep a stop button and avoid busy days."],
      changes: ["+ Planned failures","+ A stop button and a check"],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1 cell', errorBudget: '95%' },
      scene: {
        entities: {
          inj: block(-13, 0, { s: 3.6, h: 40, color: 'purple', glyph: 'flask', label: ['Game Day', 'fault injector'], tags: [{ text: 'abort armed', tone: 'green' }] }),
          c1: block(0, -7, { s: 3.5, h: 38, color: 'orange', glyph: 'zap', label: ['Cell A (5%)', 'latency +400ms'], heat: 0.65, tags: [{ text: 'contained', tone: 'amber' }] }),
          c2: block(0, 6, { s: 3.5, h: 38, color: 'green', glyph: 'server', label: ['Cell B (95%)', 'healthy ✓'], cpu: 0.35 }),
          mon: block(12, 0, { s: 3.6, h: 42, color: 'blue', glyph: 'heartPulse', label: ['SLO Guard', 'auto-abort'], tags: [{ text: 'hypothesis OK', tone: 'green' }] }),
          z: zone(-5, 6, -11, -3, 'BLAST RADIUS · 5%'),
        },
        links: {
          i1: link('inj', 'c1', ['inj', 'c1'], { label: 'inject' }),
          i2: link('c1', 'mon', ['c1', 'mon'], { style: 'dashed', label: 'SLI' }),
          i3: link('c2', 'mon', ['c2', 'mon'], { style: 'dashed', label: 'SLI' }),
        },
        flows: [
          { route: ['i1'], kind: 'poison', rate: 1.2 },
          { route: ['i2'], kind: 'ping', rate: 1.2 },
          { route: ['i3'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Timeline first',
      chapter: 'technique',
      title: "Write down the times before you discuss",
      body: ["Soon after an outage, people remember it as more obvious than it was. So first build a <span class=\"term\">timeline</span> from release logs, alerts, graphs and chats.", "Agree on what happened and when: when it was noticed, who was called and what stopped it. Only then discuss fixes."],
      metrics: { rto: '2 min', mttr: '8 min', blastRadius: '5%', errorBudget: '80%' },
      scene: {
        entities: {
          logs: db(-13, -6, { r: 1.6, h: 32, glyph: 'scroll', label: 'Deploy logs' }),
          alerts: db(-13, 6, { r: 1.6, h: 32, glyph: 'bell', label: 'Page alerts' }),
          chat: block(-5, 9, { s: 3.2, h: 32, color: 'blue', glyph: 'message', label: ['War room', 'UTC chat'] }),
          tl: block(3, -1, { s: 4.0, h: 46, color: 'green', glyph: 'clock', label: ['UTC Timeline', 'facts only'], tags: [{ text: 'no opinions yet', tone: 'green' }] }),
          doc: block(14, -1, { s: 3.6, h: 40, color: 'slab', glyph: 'file', label: ['Draft Doc', 'shared pre-read'] }),
        },
        links: {
          lt: link('logs', 'tl', ['logs', 'tl']),
          at: link('alerts', 'tl', ['alerts', 'tl']),
          ct: link('chat', 'tl', ['chat', 'tl']),
          td: link('tl', 'doc', ['tl', 'doc'], { label: 'verify' }),
        },
        flows: [
          { route: ['lt'], kind: 'write', rate: 1.2 },
          { route: ['at'], kind: 'ping', rate: 1.1 },
          { route: ['ct'], kind: 'msg', rate: 1.3 },
          { route: ['td'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Factors not blame',
      chapter: 'insight',
      title: "List all the causes, not one villain",
      body: ["Asking for \"the root cause\" makes a team stop at the first mistake. List every <span class=\"term\">contributing factor</span>: code, process, alerts and luck.", "In the shop: no small test release, no alert for a delayed database copy and unclear written steps. All count."],
      callout: {
        kind: 'insight',
        text: "If reviews feel like trials, people hide their near-mistakes.",
      },
      metrics: { rto: '2 min', mttr: '8 min', blastRadius: '5%', errorBudget: '80%' },
      scene: {
        entities: {
          f1: block(-12, -9, { s: 3.2, h: 32, color: 'yellow', glyph: 'gitPull', label: ['No Canary', '100% push'] }),
          f2: block(-12, 0, { s: 3.2, h: 32, color: 'yellow', glyph: 'eyeOff', label: ['Blind Alert', 'lag unpaged'] }),
          f3: block(-12, 9, { s: 3.2, h: 32, color: 'yellow', glyph: 'book', label: ['Stale Wiki', 'old flag'] }),
          inc: block(2, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'siren', label: ['Incident', 'emergent'], tags: [{ text: 'many factors', tone: 'amber' }] }),
          learn: block(13, 0, { s: 3.6, h: 40, color: 'green', glyph: 'bulb', label: ['System Fixes', 'no scapegoat'] }),
        },
        links: {
          l1: link('f1', 'inc', ['f1', 'inc']),
          l2: link('f2', 'inc', ['f2', 'inc']),
          l3: link('f3', 'inc', ['f3', 'inc']),
          il: link('inc', 'learn', ['inc', 'learn'], { label: 'reframe' }),
        },
        flows: [
          { route: ['l1'], kind: 'write', rate: 1.0 },
          { route: ['l2'], kind: 'write', rate: 1.0 },
          { route: ['l3'], kind: 'write', rate: 1.0 },
          { route: ['il'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Action hierarchy',
      chapter: 'solution',
      title: "Three kinds of fix",
      body: ["<b>Prevent</b> makes the failure impossible, for example with safe default settings. <b>Detect</b> finds it sooner, with an alert. <b>Mitigate</b> reduces damage, with one-click undo or limits.", "Give each action an owner and a date. Prefer automatic protection to a written reminder."],
      changes: ["+ Owners for urgent actions","+ Automatic protections"],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1%', errorBudget: '95%' },
      scene: {
        entities: {
          pm: block(-12, 0, { s: 3.8, h: 42, color: 'slab', glyph: 'listChecks', label: ['Postmortem', '3 sharp actions'] }),
          prev: block(5, -9, { s: 3.6, h: 36, color: 'green', glyph: 'shield', label: ['Prevent', 'CI guardrail'], tags: [{ text: 'owner + date', tone: 'green' }] }),
          det: block(5, 0, { s: 3.6, h: 36, color: 'blue', glyph: 'bell', label: ['Detect', 'burn-rate alert'], tags: [{ text: 'MTTD < 2m', tone: 'blue' }] }),
          mit: block(5, 9, { s: 3.6, h: 36, color: 'purple', glyph: 'undo', label: ['Mitigate', 'auto rollback'], tags: [{ text: 'MTTR < 5m', tone: 'violet' }] }),
        },
        links: {
          p1: link('pm', 'prev', ['pm', 'prev']),
          p2: link('pm', 'det', ['pm', 'det']),
          p3: link('pm', 'mit', ['pm', 'mit']),
        },
        flows: [
          { route: ['p1'], kind: 'res', rate: 1.5 },
          { route: ['p2'], kind: 'ping', rate: 1.5 },
          { route: ['p3'], kind: 'write', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Share learnings',
      chapter: 'technique',
      title: "Share the lessons with other teams",
      body: ["Another team probably uses the same code and has the same fault.", "Publish the review where everyone can search, and also say where you were <b>lucky</b>. A short monthly summary lets many services benefit from one outage."],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1%', errorBudget: '95%' },
      scene: {
        entities: {
          src: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'book', label: ['Org Library', 'searchable'] }),
          t1: block(5, -9, { s: 3.4, h: 34, color: 'blue', glyph: 'users', label: ['Payments', 'adopts fix'] }),
          t2: block(5, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'users', label: ['Search', 'adds timeout'] }),
          t3: block(5, 9, { s: 3.4, h: 34, color: 'blue', glyph: 'users', label: ['Mobile API', 'shares pattern'] }),
        },
        links: {
          s1: link('src', 't1', ['src', 't1'], { label: 'digest' }),
          s2: link('src', 't2', ['src', 't2'], { label: 'review' }),
          s3: link('src', 't3', ['src', 't3'], { label: 'template' }),
        },
        flows: [
          { fanout: true, routes: [{ path: ['s1'] }, { path: ['s2'] }, { path: ['s3'] }], kind: 'msg', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Test restores',
      chapter: 'tradeoff',
      title: "A backup that was never restored may fail",
      body: ["The nightly copy job reports success for years. It misses a new table, or the key to read it is lost, or restoring takes 10 times too long.", "Regularly <b>restore into a separate test place</b>. Count the rows, check them and time every step."],
      callout: {
        kind: 'warn',
        text: "Run a full restore every quarter, or your recovery time is a guess.",
      },
      metrics: { rto: '< 5 min', mttr: '5 min', blastRadius: 'tiny', errorBudget: '95%' },
      scene: {
        entities: {
          prod: db(-13, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Primary DB' }),
          snap: db(-2, -6, { r: 1.7, h: 34, glyph: 'package', label: 'Snapshots', tags: [{ text: 'green job', tone: 'gray' }] }),
          sand: db(-2, 6, { r: 1.7, h: 34, glyph: 'flask', label: 'Restore Sandbox', tags: [{ text: 'rehearsed ✓', tone: 'green' }] }),
          chk: block(11, 6, { s: 3.6, h: 40, color: 'green', glyph: 'circleCheck', label: ['Checksum', 'RTO timed'], tags: [{ text: '4m 18s ✓', tone: 'green' }] }),
        },
        links: {
          ps: link('prod', 'snap', ['prod', 'snap'], { label: 'nightly' }),
          sr: link('snap', 'sand', ['snap', 'sand'], { label: 'restore drill' }),
          rc: link('sand', 'chk', ['sand', 'chk'], { label: 'verify rows' }),
        },
        flows: [
          { route: ['ps'], kind: 'write', rate: 1.2 },
          { route: ['sr', 'rc'], kind: 'ping', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Review cadence',
      chapter: 'technique',
      title: "Follow a fixed rhythm",
      body: ["Write the draft within 48 hours. Hold a review of 45 minutes with other teams. Once a month, look at repeating patterns and near-misses.", "Also review a quiet slowdown that used 20% of the error budget, even if nobody was paged."],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1%', errorBudget: 'healthy' },
      scene: {
        entities: {
          d1: block(-14, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'siren', label: ['T+0', 'mitigate first'] }),
          d2: block(-5, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'file', label: ['T+48h', 'draft timeline'] }),
          d3: block(4, 0, { s: 3.4, h: 36, color: 'purple', glyph: 'users', label: ['Week 1', 'blameless review'] }),
          d4: block(13, 0, { s: 3.4, h: 36, color: 'green', glyph: 'chart', label: ['Monthly', 'trend readout'] }),
        },
        links: {
          l1: link('d1', 'd2', ['d1', 'd2']),
          l2: link('d2', 'd3', ['d2', 'd3']),
          l3: link('d3', 'd4', ['d3', 'd4']),
        },
        flows: [
          { route: ['l1', 'l2', 'l3'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Anti-patterns',
      chapter: 'tradeoff',
      title: "Three traps that stop the learning",
      body: ["First, leaders say \"no blame\" but later punish people. Second, 25 tasks with no owner that never get done. Third, reviewing only large outages.", "Choose <b>at most three</b> strong actions, and check them at each planning review."],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1%', errorBudget: 'healthy' },
      scene: {
        entities: {
          t1: block(-11, -6, { s: 3.4, h: 34, color: 'orange', glyph: 'ban', label: ['Hidden Blame', 'chills candor'], tags: [{ text: 'anti-pattern', tone: 'red' }] }),
          t2: queue(-11, 5, 6, [1, 0], { label: '25 unowned TODOs' }),
          gate: block(3, 0, { s: 3.8, h: 44, color: 'green', glyph: 'filter', label: ['Fix Discipline', 'max 3 P0/P1'], tags: [{ text: 'closed weekly', tone: 'green' }] }),
          res: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'trendingUp', label: ['Reliability', 'compounds'] }),
        },
        links: {
          a1: link('t1', 'gate', ['t1', 'gate'], { style: 'cut', label: 'reject' }),
          a2: link('t2', 'gate', ['t2', 'gate'], { style: 'dashed', label: 'prune' }),
          gr: link('gate', 'res', ['gate', 'res']),
        },
        flows: [
          { route: ['a1'], kind: 'poison', rate: 1.0 },
          { route: ['gr'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Plan recovery.</b> Choose RTO and RPO by real cost, and practise restores.</li><li><b>Review facts.</b> Timeline first, then all contributing factors, without blame.</li><li><b>Act.</b> Few actions, each with an owner and a date.</li></ul>", "Use this after any incident that hurt or nearly hurt users. A tiny typing fix needs no review."],
      metrics: { rto: '2 min', mttr: '5 min', blastRadius: '1 cell', errorBudget: 'healthy' },
      scene: {
        entities: {
          drill: block(-12, -5, { s: 3.3, h: 34, color: 'purple', glyph: 'flask', label: ['Chaos + Drills', 'bounded'] }),
          dr: db(-12, 6, { r: 1.6, h: 32, glyph: 'replay', label: 'Tested Restores' }),
          rev: block(12, 0, { s: 3.6, h: 42, color: 'green', glyph: 'shield', label: ['Hardened Sys', 'fewer repeats'] }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -48 }, 'Resilience & Postmortem Playbook', [
            '= **Mindset:** human error is a symptom, never cause',
            '= **Recover:** pick RTO/RPO, rehearse real restores',
            '# **Practice:** bounded game days + UTC timeline first',
            '! **Act:** max 3 owned Prevent / Detect / Mitigate fixes',
          ]),
        },
        links: {
          l1: link('drill', 'rev', ['drill', 'rev']),
          l2: link('dr', 'rev', ['dr', 'rev']),
        },
        flows: [
          { route: ['l1'], kind: 'ping', rate: 1.3 },
          { route: ['l2'], kind: 'res', rate: 1.5 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 12 · Lesson: Cloud FinOps & Unit Economics
// ---------------------------------------------------------------------------
const cloudFinops = lesson(
  'cloud-finops',
  'Cloud FinOps & Unit Economics',
  "Learn to see where cloud money goes, judge it per user and cut waste without harming the product.",
  6,
  "intermediate",
  ['unitCost', 'cost', 'p95', 'errors'],
  [
    ['req', 'traffic'],
    ['write', 'egress / storage'],
    ['ping', 'telemetry'],
    ['poison', 'waste / leak'],
    ['res', 'optimized'],
  ],
  [
    { text: "Why bills grow without anyone noticing", step: 0 },
    { text: "Cost per unit is better than the total", step: 1 },
    { text: "Choose the right size and scale down at quiet times", step: 2 },
    { text: "Charges for data between zones and through gateways", step: 3 },
    { text: "Cheaper storage, commitments and spare machines", step: 4 },
    { text: "Show teams their costs and review them early", step: 9 },
  ],
  [
    {
      short: 'Silent spiral',
      chapter: 'problem',
      title: "The bill grows quietly",
      body: ["A company's finance team sees the cloud bill grow faster than its income. Any code change can start 40 expensive graphics processors, copy logs around the world or keep data twice as long.", "Nobody notices until spending is frozen in a panic."],
      callout: {
        kind: 'warn',
        text: "A total alone says little. Did traffic triple, or did one debug setting fill the logs?",
      },
      metrics: { unitCost: '$420', cost: 185000, p95: 90, errors: 0.2 },
      scene: {
        entities: {
          pr: block(-13, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'gitPull', label: ['PR #481', 'auto-provision'] }),
          comp: block(-1, -6, { s: 3.6, h: 46, color: 'orange', glyph: 'cpu', label: ['Over-sized', '12% CPU'], heat: 0.7, tags: [{ text: 'untagged', tone: 'red' }] }),
          log: db(-1, 6, { r: 1.8, h: 40, glyph: 'scroll', label: 'Debug Logs', tags: [{ text: 'never expires', tone: 'red' }] }),
          bill: block(12, 0, { s: 3.8, h: 52, color: 'orange', glyph: 'dollar', label: ['Invoice', '$185k / mo'], heat: 0.85, tags: [{ text: '+45% MoM', tone: 'red' }] }),
          billSplit: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -319 }, 'Typical Unoptimized Cloud Bill', [], {
            icon: 'dollar',
            chart: 'stack',
            segments: [
              { label: 'Compute 46%', short: '46%', value: 46, tone: 'blue' },
              { label: 'Egress 24%', short: '24%', value: 24, tone: 'red' },
              { label: 'NAT GW 14%', short: '14%', value: 14, tone: 'amber' },
              { label: 'Storage/Logs 16%', short: '16%', value: 16, tone: 'violet' },
            ],
            note: 'Networking + idle logs quietly drain 54%',
          }),
        },
        links: {
          p1: link('pr', 'comp', ['pr', 'comp']),
          p2: link('pr', 'log', ['pr', 'log']),
          cb: link('comp', 'bill', ['comp', 'bill']),
          lb: link('log', 'bill', ['log', 'bill']),
        },
        flows: [
          { route: ['p1', 'cb'], kind: 'poison', rate: 2.2 },
          { route: ['p2', 'lb'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Unit metrics',
      chapter: 'insight',
      title: "Measure the cost of one unit",
      body: ["Divide the bill by useful work: cost per 1M requests, per active customer or per GB received. This is the <span class=\"term\">unit cost</span>.", "Income doubles and the bill grows 1.4 times. Each unit became <b>cheaper</b>, so that is good. Label every resource with its owner, so the costs can be split."],
      changes: ["+ Required cost labels","+ A unit cost chart"],
      metrics: { unitCost: '$18', cost: 185000, p95: 90, errors: 0.2 },
      scene: {
        entities: {
          bill: db(-12, -5, { r: 1.7, h: 34, glyph: 'dollar', label: 'CUR / Billing' }),
          biz: db(-12, 6, { r: 1.7, h: 34, glyph: 'activity', label: 'Usage Telemetry' }),
          eng: block(1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'sigma', label: ['FinOps Engine', 'join by tag'], tags: [{ text: 'team + service', tone: 'green' }] }),
          kpi: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'trendingUp', label: ['$/1M Req', '$/Tenant'], tags: [{ text: 'margin visible', tone: 'green' }] }),
        },
        links: {
          be: link('bill', 'eng', ['bill', 'eng']),
          ue: link('biz', 'eng', ['biz', 'eng']),
          ek: link('eng', 'kpi', ['eng', 'kpi']),
        },
        flows: [
          { route: ['be'], kind: 'write', rate: 1.4 },
          { route: ['ue'], kind: 'ping', rate: 1.4 },
          { route: ['ek'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Rightsizing',
      chapter: 'technique',
      title: "Buy the size you use",
      body: ["An engineer picks a large machine \"just in case\" and leaves it running on Sunday mornings.", "Look at real use, such as the level that 95% of readings stay below. Choose a machine type that fits the limit: processor or memory. Turn test systems off at night. This is <span class=\"term\">rightsizing</span>."],
      changes: ["+ Size by measured use","+ Schedules and autoscaling"],
      metrics: { unitCost: '−32%', cost: 126000, p95: 85, errors: 0.2 },
      scene: {
        entities: {
          old: block(-12, -5, { s: 3.8, h: 52, color: 'orange', glyph: 'server', label: ['4xlarge 24/7', '12% avg CPU'], heat: 0.65, tags: [{ text: '88% idle', tone: 'amber' }] }),
          new: block(-12, 6, { s: 3.1, h: 32, color: 'green', glyph: 'cpu', label: ['ARM xlarge', '65% peak'], tags: [{ text: 'night → 1', tone: 'green' }] }),
          hpa: block(2, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'moon', label: ['Autoscaler', 'follows curve'] }),
          save: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'dollar', label: ['Save 32%', 'same p95 ✓'] }),
        },
        links: {
          o: link('old', 'hpa', ['old', 'hpa'], { style: 'cut', label: 'shrink' }),
          n: link('new', 'hpa', ['new', 'hpa'], { label: 'elastic' }),
          s: link('hpa', 'save', ['hpa', 'save']),
        },
        flows: [
          { route: ['n', 's'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Egress tax',
      chapter: 'problem',
      title: "Moving data costs money",
      body: ["Traffic between zones is often billed at <b>both ends</b>. Sending data to the internet can cost far more than storing it.", "Let services call copies in their own zone first. Keep large data inside, and send downloads through a CDN, a network of servers near users."],
      callout: {
        kind: 'warn',
        text: "One busy service reading across three zones can double a cluster's bill.",
      },
      metrics: { unitCost: '−41%', cost: 109000, p95: 62, errors: 0.2 },
      scene: {
        entities: {
          a1: block(-11, -5, { s: 3.5, h: 38, color: 'blue', glyph: 'server', label: ['App (AZ-a)', 'keep local'] }),
          r1: db(-11, 6, { r: 1.7, h: 34, glyph: 'database', label: 'Replica AZ-a', tags: [{ text: '$0 intra-AZ', tone: 'green' }] }),
          r2: db(4, -5, { r: 1.7, h: 34, glyph: 'database', label: 'Broker AZ-b', tags: [{ text: '$$ cross-AZ', tone: 'red' }] }),
          cdn: block(13, 5, { s: 3.5, h: 38, color: 'green', glyph: 'globe', label: ['Edge CDN', 'cut egress'], tags: [{ text: '92% hit', tone: 'green' }] }),
          za: zone(-15, -6, -10, 10, 'AZ-a LOCAL'),
        },
        links: {
          local: link('a1', 'r1', ['a1', 'r1'], { label: 'prefer local' }),
          cross: link('a1', 'r2', ['a1', 'r2'], { style: 'cut', label: '$/GB both ways' }),
          edge: link('r2', 'cdn', ['r2', 'cdn'], { label: 'cache fill' }),
        },
        flows: [
          { route: ['local'], kind: 'res', rate: 2.4 },
          { route: ['cross'], kind: 'poison', rate: 1.1 },
          { route: ['edge'], kind: 'write', rate: 0.9 },
        ],
      },
    },
    {
      short: 'Storage traps',
      chapter: 'tradeoff',
      title: "Move old files to cheaper storage",
      body: ["Old logs sit in the most expensive storage. A <span class=\"term\">lifecycle rule</span> moves or deletes them by age. This can save 80% per GB each month.", "Watch for traps. Cheap archives charge for reading, early deletion has minimums and millions of tiny files pay a fee each."],
      metrics: { unitCost: '−47%', cost: 98000, p95: 62, errors: 0.2 },
      scene: {
        entities: {
          hot: db(-12, 0, { r: 1.8, h: 40, glyph: 'zap', label: 'Standard', tags: [{ text: '0–30 days', tone: 'blue' }] }),
          warm: db(0, 0, { r: 1.8, h: 34, glyph: 'layers', label: 'Infrequent', tags: [{ text: '30–90 d', tone: 'amber' }] }),
          cold: db(12, 0, { r: 1.8, h: 28, glyph: 'package', label: 'Deep Archive', tags: [{ text: '1/10th $/GB', tone: 'green' }] }),
          warn: block(7, -10, { s: 3.2, h: 26, color: 'orange', glyph: 'alert', label: ['Recall Fee!', '180d min'] }),
        },
        links: {
          hw: link('hot', 'warm', ['hot', 'warm'], { label: 'lifecycle' }),
          wc: link('warm', 'cold', ['warm', 'cold'], { label: 'compact >1MB' }),
          wr: link('cold', 'warn', ['cold', 'warn'], { style: 'dashed', label: 'ad-hoc scan' }),
        },
        flows: [
          { route: ['hw', 'wc'], kind: 'write', rate: 1.5 },
          { route: ['wr'], kind: 'poison', rate: 0.8 },
        ],
      },
    },
    {
      short: 'NAT & idle LB',
      chapter: 'technique',
      title: "Stop two common leaks",
      body: ["Downloading from cloud storage through a <b>NAT Gateway</b> costs a fee for every GB. A free private route, a VPC Endpoint, avoids it.", "Also search each week for unused disks, addresses, empty test clusters and extra load balancers, and remove them."],
      changes: ["+ Free private routes to storage","+ A weekly search for unused resources"],
      metrics: { unitCost: '−53%', cost: 87000, p95: 58, errors: 0.2 },
      scene: {
        entities: {
          pods: block(-13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'container', label: ['Private Sub', 'S3 / OCI pulls'] }),
          nat: block(0, -6, { s: 3.6, h: 36, color: 'orange', glyph: 'dollar', label: ['NAT Gateway', '$/GB leak'], heat: 0.75, tags: [{ text: 'bypass bulk', tone: 'red' }] }),
          ep: block(0, 6, { s: 3.6, h: 36, color: 'green', glyph: 'route', label: ['VPC Endpoint', '$0/GB S3'], tags: [{ text: 'direct path', tone: 'green' }] }),
          s3: db(13, 0, { r: 1.9, h: 42, glyph: 'package', label: 'Object Store' }),
        },
        links: {
          pn: link('pods', 'nat', ['pods', 'nat'], { style: 'cut', label: 'avoid' }),
          ns: link('nat', 's3', ['nat', 's3'], { style: 'cut' }),
          pe: link('pods', 'ep', ['pods', 'ep'], { label: 'private route' }),
          es: link('ep', 's3', ['ep', 's3']),
        },
        flows: [
          { route: ['pn'], kind: 'poison', rate: 0.7 },
          { route: ['pe', 'es'], kind: 'res', rate: 2.5 },
        ],
      },
    },
    {
      short: 'Commit vs Spot',
      chapter: 'tradeoff',
      title: "Promise for steady use, rent spare for bursts",
      body: ["For machines that run all the time, promise use for a long period and get 30–60% off. Do not promise all of it.", "For work that can restart, use <span class=\"term\">Spot</span> machines, up to 90% cheaper. The cloud can take them back with short notice: 2 min on AWS, about 30 s on Azure and Google Cloud."],
      metrics: { unitCost: '−61%', cost: 72000, p95: 58, errors: 0.2 },
      scene: {
        entities: {
          base: block(-12, 3, { s: 3.8, h: 34, color: 'green', glyph: 'lock', label: ['Baseline (65%)', 'Savings Plan'], tags: [{ text: '−45% rate', tone: 'green' }] }),
          od: block(0, 3, { s: 3.4, h: 28, color: 'blue', glyph: 'activity', label: ['On-Demand (15%)', 'shock absorber'] }),
          spot: block(12, 3, { s: 3.8, h: 38, color: 'purple', glyph: 'zap', label: ['Spot Pool (20%)', 'batch / CI'], tags: [{ text: 'short notice', tone: 'amber' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -331 }, 'Optimal Compute Mix', [], {
            icon: 'gauge',
            chart: 'stack',
            segments: [
              { label: 'Savings Plan 65%', short: '65%', value: 65, tone: 'green' },
              { label: 'On-Demand 15%', short: '15%', value: 15, tone: 'blue' },
              { label: 'Spot Pool 20%', short: '20%', value: 20, tone: 'violet' },
            ],
            note: 'Never run singleton stateful DBs on Spot',
          }),
        },
        links: {
          bo: link('base', 'od', ['base', 'od']),
          os: link('od', 'spot', ['od', 'spot']),
        },
        flows: [
          { route: ['bo'], kind: 'res', rate: 1.6 },
          { route: ['os'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Cache & batch',
      chapter: 'technique',
      title: "Do less work to pay less",
      body: ["Each repeated database query or AI call costs money and time. A cache for popular data, or joining identical requests, makes the service faster <b>and</b> cheaper.", "Sending monitoring data in batches also means fewer requests and lower storage bills."],
      metrics: { unitCost: '−66%', cost: 63000, p95: 38, errors: 0.1 },
      scene: {
        entities: {
          api: block(-13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['API Fleet', 'batched writes'] }),
          cache: block(-1, -5, { s: 3.5, h: 36, color: 'green', glyph: 'zap', label: ['Cache Layer', '88% hit rate'], tags: [{ text: 'avoids DB', tone: 'green' }] }),
          batch: queue(-1, 6, 4, [1, 0], { label: 'micro-batch' }),
          db: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Small DB', tags: [{ text: '1/3 IOPS', tone: 'green' }] }),
        },
        links: {
          ac: link('api', 'cache', ['api', 'cache'], { label: '88% hit' }),
          ab: link('api', 'batch', ['api', 'batch'], { label: 'coalesce' }),
          bd: link('batch', 'db', ['batch', 'db'], { label: 'bulk write' }),
          cd: link('cache', 'db', ['cache', 'db'], { style: 'dashed', label: '12% miss' }),
        },
        flows: [
          { route: ['ac'], kind: 'res', rate: 2.6 },
          { route: ['ab', 'bd'], kind: 'write', rate: 1.1 },
          { route: ['cd'], kind: 'ping', rate: 0.4 },
        ],
      },
    },
    {
      short: 'Build vs buy',
      chapter: 'tradeoff',
      title: "Count the people's time too",
      body: ["Running your own database looks cheaper on paper. But two senior engineers must upgrade it, make backups and wake at 3 AM.", "Compare the price of a managed service with the <b>total cost</b>: machines, on-call work and features that are delayed. This is called total cost of ownership."],
      metrics: { unitCost: '−66%', cost: 63000, p95: 38, errors: 0.1 },
      scene: {
        entities: {
          self: block(-11, 0, { s: 3.8, h: 46, color: 'orange', glyph: 'hammer', label: ['Self-Hosted', 'infra + 2 FTEs'], heat: 0.55, tags: [{ text: 'hidden $$$', tone: 'amber' }] }),
          saas: block(1, 0, { s: 3.8, h: 38, color: 'green', glyph: 'creditCard', label: ['Managed SaaS', 'higher sticker'], tags: [{ text: '0 pager load', tone: 'green' }] }),
          scale: block(12, 0, { s: 3.6, h: 42, color: 'purple', glyph: 'scale', label: ['TCO Break-Even', 'core vs commodity'] }),
        },
        links: {
          l1: link('self', 'scale', ['self', 'scale'], { style: 'dashed', label: 'ops burden' }),
          l2: link('saas', 'scale', ['saas', 'scale'], { label: 'eng focus' }),
        },
        flows: [
          { route: ['l1'], kind: 'slow', rate: 1.0 },
          { route: ['l2'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Showback loops',
      chapter: 'technique',
      title: "Show teams their own costs",
      body: ["A central finance team cannot improve code that it does not write. Send each product team a weekly report of its own costs, sudden jumps and unused items. This is <span class=\"term\">showback</span>.", "Charge teams' budgets only when labels are over 95% correct and people trust the numbers."],
      changes: ["+ A weekly cost report for each team","+ Alerts for sudden jumps"],
      metrics: { unitCost: '−68%', cost: 59000, p95: 38, errors: 0.1 },
      scene: {
        entities: {
          fin: block(-12, 0, { s: 3.8, h: 42, color: 'slab', glyph: 'chartLine', label: ['FinOps Data', '97% tagged'] }),
          t1: block(4, -9, { s: 3.4, h: 34, color: 'green', glyph: 'users', label: ['Search Squad', '−22% QoQ'] }),
          t2: block(4, 0, { s: 3.4, h: 34, color: 'yellow', glyph: 'alert', label: ['Data Squad', 'spike alert!'], tags: [{ text: '+$4k today', tone: 'amber' }] }),
          t3: block(4, 9, { s: 3.4, h: 34, color: 'green', glyph: 'users', label: ['Core API', 'on forecast'] }),
        },
        links: {
          f1: link('fin', 't1', ['fin', 't1']),
          f2: link('fin', 't2', ['fin', 't2']),
          f3: link('fin', 't3', ['fin', 't3']),
        },
        flows: [
          { route: ['f1'], kind: 'res', rate: 1.4 },
          { route: ['f2'], kind: 'poison', rate: 1.4 },
          { route: ['f3'], kind: 'ping', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Shift left',
      chapter: 'solution',
      title: "Check cost before the design is built",
      body: ["A design flaw costing $40k a month takes five minutes to fix before merging. In production, it takes a quarter.", "Add a short <b>cost estimate</b> to each design document. Let a tool in the pipeline show the price of infrastructure changes. Treat cost like speed and errors."],
      metrics: { unitCost: '−70%', cost: 55000, p95: 38, errors: 0.1 },
      scene: {
        entities: {
          rfc: block(-12, -5, { s: 3.4, h: 36, color: 'blue', glyph: 'file', label: ['RFC Template', '$/1M estimate'] }),
          ci: block(-12, 6, { s: 3.4, h: 36, color: 'purple', glyph: 'gitPull', label: ['PR Cost Diff', '+$380/mo'] }),
          gate: block(1, 0, { s: 3.8, h: 42, color: 'green', glyph: 'circleCheck', label: ['Budget Policy', 'reviewed early'], tags: [{ text: 'shift left', tone: 'green' }] }),
          prod: block(13, 0, { s: 3.6, h: 40, color: 'green', glyph: 'rocket', label: ['Production', 'predictable $'] }),
        },
        links: {
          rg: link('rfc', 'gate', ['rfc', 'gate']),
          cg: link('ci', 'gate', ['ci', 'gate']),
          gp: link('gate', 'prod', ['gate', 'prod']),
        },
        flows: [
          { route: ['rg'], kind: 'ping', rate: 1.2 },
          { route: ['cg'], kind: 'write', rate: 1.2 },
          { route: ['gp'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>See it.</b> Label resources and follow the cost per unit.</li><li><b>Cut waste.</b> Right sizes, less data movement, cheaper storage and no forgotten items.</li><li><b>Decide early.</b> Teams see their own costs and estimate them in designs.</li></ul>", "Use this as soon as the bill matters to the business. For a tiny project, a budget alert is enough."],
      metrics: { unitCost: '−70%', cost: 55000, p95: 38, errors: 0.1 },
      scene: {
        entities: {
          eng: block(-13, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'code', label: ['Engineering', 'unit-aware'] }),
          fin: block(13, 0, { s: 3.4, h: 36, color: 'green', glyph: 'dollar', label: ['Finance', 'forecasted'] }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -48 }, 'Cloud FinOps Levers', [
            '= **Measure:** $/1M req & $/tenant (not raw total)',
            '= **Eliminate:** cross-AZ chatter, NAT tax, orphans',
            '# **Rate:** Savings Plans baseline + Spot bursts',
            '! **Habit:** cost estimate inside RFCs & PR plan diffs',
          ]),
        },
        links: {
          ef: link('eng', 'fin', ['eng', 'fin'], { heads: 'both', label: 'showback' }),
        },
        flows: [
          { route: ['ef'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 13 · Lesson: OWASP Top 10, API Threats & STRIDE
// ---------------------------------------------------------------------------
const webApiSecurity = lesson(
  'web-api-security',
  'OWASP Top 10, API Threats & STRIDE',
  "Find where attackers can get into a web app, and close the most common holes in it.",
  7,
  "intermediate",
  ['exposed', 'checks', 'leak', 'secReview'],
  [
    ['req', 'legit request'],
    ['poison', 'exploit attempt'],
    ['ping', 'policy check'],
    ['write', 'safe query / log'],
    ['res', 'verified allow'],
  ],
  [
    { text: "Where trust changes, and six questions to ask there", step: 0 },
    { text: "Stop injected code and forged requests in the browser and database", step: 2 },
    { text: "Stop your server from fetching secret internal addresses", step: 5 },
    { text: "Check who owns each object and which fields may change", step: 6 },
    { text: "Limit request sizes and set safe browser headers", step: 8 },
    { text: "Hide error details and refuse access when a check fails", step: 10 },
  ],
  [
    {
      short: 'Trust lines',
      chapter: 'setup',
      title: "Find where trust changes",
      body: ["A company runs a web app where customers view their bills. One day, a user sends input that no one on the team expected.", "Where should the team check? Draw how data moves. Mark each line where the level of trust changes: browser to server, or app to database. Each line is a <span class=\"term\">trust boundary</span>. At each one, check the data and the caller, and give only the needed access."], callout: { kind: 'tip', text: "This method comes from Adam Shostack's book about threat modeling." },
      metrics: { exposed: 'yes', checks: 'edge only', leak: 'unknown', secReview: 'pending' },
      scene: {
        entities: {
          usr: crowd(-15, -11, -5, 5, 5, 'untrusted clients'),
          edge: block(-4, 0, { s: 3.8, h: 46, color: 'orange', glyph: 'shield', label: ['Boundary 1', 'edge gateway'] }),
          api: block(5, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['Internal API', 'trusted caller?'] }),
          db: db(14, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Tenant Data' }),
          z1: zone(-7, -1, -9, 9, 'UNTRUSTED → DMZ'),
          z2: zone(2, 16, -9, 9, 'TRUSTED ZONE'),
        },
        links: {
          ue: link('usr', 'edge', ['usr', 'edge'], { label: 'input' }),
          ea: link('edge', 'api', ['edge', 'api'], { label: 'verify' }),
          ad: link('api', 'db', ['api', 'db'], { label: 'scoped SQL' }),
        },
        flows: [
          { route: ['ue'], kind: 'poison', rate: 1.2 },
          { route: ['ea', 'ad'], kind: 'ping', rate: 1.8 },
        ],
      },
    },
    {
      short: 'STRIDE',
      chapter: 'technique',
      title: "Ask six questions at each boundary",
      body: ["The team has the drawing. What can go wrong at each line? A list called <span class=\"term\">STRIDE</span> helps.", "It means <b>S</b>poofing (fake identity), <b>T</b>ampering (changed data), <b>R</b>epudiation (no proof of who did it), <b>I</b>nformation disclosure (leaks), <b>D</b>enial of service (the system is overloaded) and <b>E</b>levation of privilege (someone becomes admin). In a design review, spend twenty minutes on these."],
      metrics: { exposed: 'no', checks: 'mapped', leak: 'modeled', secReview: 'in review' },
      scene: {
        entities: {
          s: block(-12, -7, { s: 3.2, h: 30, color: 'orange', glyph: 'idCard', label: ['Spoofing', 'AuthN'] }),
          t: block(0, -7, { s: 3.2, h: 30, color: 'yellow', glyph: 'file', label: ['Tampering', 'Integrity'] }),
          r: block(12, -7, { s: 3.2, h: 30, color: 'blue', glyph: 'scroll', label: ['Repudiation', 'Audit log'] }),
          i: block(-12, 6, { s: 3.2, h: 30, color: 'purple', glyph: 'eyeOff', label: ['Info Leak', 'Crypto/DTO'] }),
          d: block(0, 6, { s: 3.2, h: 30, color: 'slab', glyph: 'gauge', label: ['DoS', 'Quotas'] }),
          e: block(12, 6, { s: 3.2, h: 30, color: 'green', glyph: 'key', label: ['EoP', 'AuthZ'] }),
          mat: panel({ x: 0, y: 0, z: 0, dx: -148, dy: -410 }, 'STRIDE Threat Matrix', [], {
            icon: 'shield',
            chart: 'matrix',
            cols: ['Violates', 'Control'],
            rows: [
              { label: 'S / T', cells: [{ text: 'AuthN / Integ', tone: 'bad' }, { text: 'MFA · HMAC', tone: 'good' }] },
              { label: 'R / I', cells: [{ text: 'Audit / Leak', tone: 'warn' }, { text: 'WORM · KMS', tone: 'info' }] },
              { label: 'D / E', cells: [{ text: 'Avail / AuthZ', tone: 'bad' }, { text: 'Quota · RBAC', tone: 'good' }] },
            ],
          }),
        },
        links: {
          st: link('s', 't', ['s', 't'], { style: 'dashed' }),
          tr: link('t', 'r', ['t', 'r'], { style: 'dashed' }),
          id: link('i', 'd', ['i', 'd'], { style: 'dashed' }),
          de: link('d', 'e', ['d', 'e'], { style: 'dashed' }),
        },
        flows: [
          { route: ['st', 'tr'], kind: 'ping', rate: 1.2 },
          { route: ['id', 'de'], kind: 'ping', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Injection',
      chapter: 'problem',
      title: "Keep data separate from commands",
      body: ["The bill search builds its database query by joining text: <code>\"WHERE id=\" + q</code>. An attacker types part of a command into <code>q</code>, and the database runs it. This is <span class=\"term\">SQL injection</span>.", "Send the query and the values separately, with a <b>parameterized query</b>. Then a value is only data. Do the same for system commands: pass a list of arguments and use no shell."],
      changes: ["+ Parameterized queries everywhere","+ Shell-free exec argument arrays"],
      metrics: { exposed: 'no', checks: 'prepared SQL', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          att: device(-13, 0, { label: "' OR 1=1 --", tags: [{ text: 'payload', tone: 'red' }] }),
          bad: block(-1, -6, { s: 3.5, h: 34, color: 'orange', glyph: 'ban', label: ['String Concat', 'code + data'], heat: 0.8 }),
          good: block(-1, 6, { s: 3.5, h: 34, color: 'green', glyph: 'shield', label: ['Prepared $1', 'data only'], tags: [{ text: 'grammar locked', tone: 'green' }] }),
          db: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Postgres' }),
        },
        links: {
          ab: link('att', 'bad', ['att', 'bad'], { style: 'cut' }),
          bd: link('bad', 'db', ['bad', 'db'], { style: 'cut', label: 'dump table!' }),
          ag: link('att', 'good', ['att', 'good'], { label: 'bind $1' }),
          gd: link('good', 'db', ['good', 'db'], { label: '0 rows' }),
        },
        flows: [
          { route: ['ab', 'bd'], kind: 'poison', rate: 1.5 },
          { route: ['ag', 'gd'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'XSS & CSP',
      chapter: 'technique',
      title: "Stop attacker scripts in the browser",
      body: ["An attacker writes a script into a comment field. When Alice views the page, the script runs as part of your site. It can steal her session or act for her. This is <span class=\"term\">cross-site scripting</span>, or XSS.", "Show user text as text, which most frameworks do automatically. Clean the rare HTML that you allow. Mark session cookies <code>HttpOnly</code>. Add a <b>Content-Security-Policy</b> header that blocks unknown scripts."],
      metrics: { exposed: 'no', checks: 'CSP + encode', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          ugc: block(-13, 0, { s: 3.5, h: 36, color: 'orange', glyph: 'code', label: ['Comment', '<script>…'] }),
          enc: block(-1, 0, { s: 3.8, h: 42, color: 'green', glyph: 'filter', label: ['Output Encode', 'text only'] }),
          br: device(12, 0, { label: 'Browser + CSP', tags: [{ text: 'HttpOnly cookie', tone: 'green' }] }),
          z: zone(7, 16, -7, 7, 'STRICT ORIGIN'),
        },
        links: {
          ue: link('ugc', 'enc', ['ugc', 'enc'], { label: 'escape' }),
          eb: link('enc', 'br', ['enc', 'br'], { label: 'no exec' }),
        },
        flows: [
          { route: ['ue'], kind: 'poison', rate: 1.2 },
          { route: ['eb'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'CSRF & SameSite',
      chapter: 'technique',
      title: "Stop requests that another site sends",
      body: ["Alice is logged in to the app. In another tab, a bad page sends a hidden form to it. The browser adds Alice's cookie automatically, so the server thinks Alice asked. This is <span class=\"term\">CSRF</span>, a forged request from another site.", "Set <code>SameSite=Lax</code> or <code>Strict</code> on cookies. For changes, check the <code>Origin</code> and <code>Sec-Fetch-Site</code> headers. In classic forms, require a secret token that an attacker cannot guess."],
      metrics: { exposed: 'no', checks: 'SameSite+CSRF', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          evil: block(-13, -6, { s: 3.4, h: 34, color: 'orange', glyph: 'alert', label: ['evil.example', 'auto POST'] }),
          app: device(-13, 6, { label: 'victim browser', tags: [{ text: 'SameSite=Lax', tone: 'green' }] }),
          api: block(1, 0, { s: 3.8, h: 44, color: 'green', glyph: 'shield', label: ['Mutation API', 'Origin + token'] }),
          ledger: db(13, 0, { r: 1.8, h: 40, glyph: 'creditCard', label: 'Transfers' }),
        },
        links: {
          ea: link('evil', 'api', ['evil', 'api'], { style: 'cut', label: 'cookie stripped' }),
          aa: link('app', 'api', ['app', 'api'], { label: 'same-origin ✓' }),
          al: link('api', 'ledger', ['api', 'ledger']),
        },
        flows: [
          { route: ['ea'], kind: 'poison', rate: 1.3 },
          { route: ['aa', 'al'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'SSRF & IMDS',
      chapter: 'problem',
      title: "Do not let your server fetch secret addresses",
      body: ["The app can fetch a web address that a user gives, for example to test a webhook. An attacker enters <code>http://169.254.169.254/latest/meta-data/</code>. In the cloud, this internal address can give out temporary access keys. The attack is called <span class=\"term\">SSRF</span>.", "Allow only known hosts. Look up the address once, and block private and local ranges. Require <b>IMDSv2</b>, the safer version of that internal service."],
      callout: {
        kind: 'warn',
        text: "Do not trust a text pattern that checks the URL. Block at the network level too.",
      },
      metrics: { exposed: 'yes', checks: 'egress open', leak: 'IMDS creds', secReview: 'blocked' },
      scene: {
        entities: {
          att: device(-13, 0, { label: 'webhook URL', tags: [{ text: 'link-local IP', tone: 'red' }] }),
          srv: block(-1, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Fetcher', 'proxy + blocklist'], tags: [{ text: 'deny RFC1918', tone: 'green' }] }),
          imds: block(12, -6, { s: 3.5, h: 36, color: 'orange', glyph: 'key', label: ['IMDSv2', '169.254.169.254'], heat: 0.85, tags: [{ text: 'blocked!', tone: 'red' }] }),
          pub: block(12, 6, { s: 3.5, h: 36, color: 'green', glyph: 'globe', label: ['Allowed Hook', 'public 443'] }),
        },
        links: {
          as: link('att', 'srv', ['att', 'srv']),
          si: link('srv', 'imds', ['srv', 'imds'], { style: 'cut', label: 'BLOCK' }),
          sp: link('srv', 'pub', ['srv', 'pub'], { label: 'egress OK' }),
        },
        flows: [
          { route: ['as'], kind: 'poison', rate: 1.5 },
          { route: ['si'], kind: 'kill', rate: 0.9, tag: 'DENY' },
          { route: ['sp'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'BOLA / IDOR',
      chapter: 'problem',
      title: "Check who owns each object",
      body: ["Alice logs in correctly and asks for <code>GET /invoices/9042</code>. That invoice belongs to Bob, but the server returns it. It checked who Alice is, not what she owns.", "This is <span class=\"term\">broken object level authorization</span>, or BOLA. It is number one on the OWASP list of API risks. On the server, limit every query to the caller's <code>tenant_id</code> and check the owner."],
      changes: ["+ Per-object ownership predicate","+ Cross-tenant integration tests"],
      metrics: { exposed: 'no', checks: 'per-object authz', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          alice: device(-13, -5, { label: 'Alice (tenant A)' }),
          bob: db(12, 6, { r: 1.8, h: 38, glyph: 'file', label: 'Invoice #9042', tags: [{ text: 'owner: Bob', tone: 'amber' }] }),
          api: block(-1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'keyhole', label: ['AuthZ Gate', 'WHERE tenant = A'], tags: [{ text: '403 / 404', tone: 'green' }] }),
          aInv: db(12, -6, { r: 1.8, h: 38, glyph: 'file', label: 'Invoice #1012', tags: [{ text: 'owner: Alice', tone: 'green' }] }),
        },
        links: {
          aa: link('alice', 'api', ['alice', 'api'], { label: 'GET /9042' }),
          ok: link('api', 'aInv', ['api', 'aInv'], { label: 'match' }),
          no: link('api', 'bob', ['api', 'bob'], { style: 'cut', label: 'DENY' }),
        },
        flows: [
          { route: ['aa'], kind: 'poison', rate: 1.4 },
          { route: ['no'], kind: 'kill', rate: 1.1, tag: 'DENY' },
          { route: ['ok'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Mass assign',
      chapter: 'technique',
      title: "Accept and return only listed fields",
      body: ["Alice edits her profile. She adds <code>{\"role\":\"admin\",\"plan\":\"free\"}</code> to the request. The server saves every field, so protected values change. This is <span class=\"term\">mass assignment</span>.", "The reverse also happens: the server returns a whole database row, with password hashes inside. For each endpoint, list the fields that may come in and the fields that may go out."],
      metrics: { exposed: 'no', checks: 'DTO allowlist', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          req: block(-13, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'braces', label: ['PATCH /user', 'role: "admin"'] }),
          dto: block(-1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'filter', label: ['Strict DTO', 'name, avatar only'], tags: [{ text: 'strips role', tone: 'green' }] }),
          orm: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Users Table', tags: [{ text: 'safe fields', tone: 'green' }] }),
        },
        links: {
          rd: link('req', 'dto', ['req', 'dto'], { label: 'raw JSON' }),
          do: link('dto', 'orm', ['dto', 'orm'], { label: 'validated' }),
        },
        flows: [
          { route: ['rd'], kind: 'poison', rate: 1.4 },
          { route: ['do'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Resource caps',
      chapter: 'technique',
      title: "Set limits on every request",
      body: ["One request asks for <code>?limit=1000000</code>. Another uploads 50 MB of data. One such request can stop many healthy servers.", "Set a maximum page size and a maximum body size. Also limit how complex a query can be, such as 12 levels of nesting in GraphQL. Limit how many requests each user can send. This is <b>rate limiting</b>."],
      metrics: { exposed: 'no', checks: 'bounded limits', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          bot: device(-13, 0, { label: '?limit=999999', tags: [{ text: 'abuse burst', tone: 'red' }] }),
          gw: block(-1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'gauge', label: ['API Gateway', 'max 100 / 1 MB'], tags: [{ text: '429 + depth cap', tone: 'green' }] }),
          api: block(12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['App Pool', 'steady CPU'], cpu: 0.35 }),
        },
        links: {
          bg: link('bot', 'gw', ['bot', 'gw'], { label: 'heavy req' }),
          ga: link('gw', 'api', ['gw', 'api'], { label: 'capped' }),
        },
        flows: [
          { route: ['bg'], kind: 'poison', rate: 2.2 },
          { route: ['ga'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'CORS & headers',
      chapter: 'technique',
      title: "Tell the browser which sites to trust",
      body: ["A browser normally blocks one site from reading data of another. A server can relax this with a setting called <span class=\"term\">CORS</span>. If your server accepts any site and also allows cookies, other sites can read your users' data.", "List the exact trusted sites. Also send headers that force HTTPS, stop file type guessing and stop other sites from framing your page. Remove server version details."],
      metrics: { exposed: 'no', checks: 'strict headers', leak: 'nothing usable', secReview: 'in review' },
      scene: {
        entities: {
          good: block(-12, -5, { s: 3.4, h: 34, color: 'green', glyph: 'globe', label: ['app.acme.com', 'allowlisted'] }),
          bad: block(-12, 6, { s: 3.4, h: 34, color: 'orange', glyph: 'alert', label: ['evil.clone', 'rejected'] }),
          hdr: block(2, 0, { s: 4.0, h: 46, color: 'purple', glyph: 'shield', label: ['Edge Headers', 'HSTS · CSP · CORS'] }),
          api: block(13, 0, { s: 3.5, h: 38, color: 'blue', glyph: 'server', label: ['API Origin', 'protected'] }),
        },
        links: {
          ga: link('good', 'hdr', ['good', 'hdr']),
          ba: link('bad', 'hdr', ['bad', 'hdr'], { style: 'cut', label: 'no ACAO' }),
          ha: link('hdr', 'api', ['hdr', 'api']),
        },
        flows: [
          { route: ['ga', 'ha'], kind: 'res', rate: 1.8 },
          { route: ['ba'], kind: 'poison', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Fail closed',
      chapter: 'solution',
      title: "Refuse when you are not sure",
      body: ["An error page shows the full error text. It tells an attacker your database type, file paths and library versions. Show the user only a request id, and keep the details in private logs.", "What if the permission check times out? Deny the request. This is <span class=\"term\">fail closed</span>: when in doubt, say no."],
      callout: {
        kind: 'insight',
        text: "Code that catches an error and then allows access turns each short failure into an open door.",
      },
      metrics: { exposed: 'no', checks: 'fail-closed', leak: 'nothing usable', secReview: 'approved' },
      scene: {
        entities: {
          err: block(-12, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'bug', label: ['Auth Timeout', 'exception thrown'] }),
          gate: block(0, 0, { s: 4.0, h: 46, color: 'green', glyph: 'lock', label: ['Fail-Closed', 'default: DENY'], tags: [{ text: '503 + req_id', tone: 'green' }] }),
          usr: device(13, -5, { label: 'client sees req_id' }),
          log: db(13, 6, { r: 1.7, h: 34, glyph: 'scroll', label: 'Private Traces' }),
        },
        links: {
          eg: link('err', 'gate', ['err', 'gate']),
          gu: link('gate', 'usr', ['gate', 'usr'], { label: 'opaque error' }),
          gl: link('gate', 'log', ['gate', 'log'], { label: 'full trace' }),
        },
        flows: [
          { route: ['eg'], kind: 'poison', rate: 1.2 },
          { route: ['gu'], kind: 'empty', rate: 1.0 },
          { route: ['gl'], kind: 'write', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Mark the boundaries.</b> Find where trust changes, and ask what can go wrong there.</li><li><b>Never trust input.</b> Keep it apart from commands, limit its size, and check who owns each object.</li><li><b>Say no when unsure.</b> Hide error details, and deny access when a check fails.</li></ul>", "Use this for every system that accepts requests from outside. Do it during design, not only in a test before release."],
      metrics: { exposed: 'no', checks: 'defense-in-depth', leak: 'nothing usable', secReview: 'approved' },
      scene: {
        entities: {
          cli: crowd(-15, -12, -5, 5, 4, 'untrusted'),
          db: db(13, 0, { r: 1.8, h: 40, glyph: 'database', label: 'Protected DB' }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -52 }, 'OWASP & STRIDE Guardrails', [
            '= **Model:** trust boundaries + STRIDE in design docs',
            '= **Input:** prepared SQL, encode/CSP, SameSite, egress filter',
            '# **API:** per-object BOLA check, DTO allowlist, page caps',
            '! **Defaults:** strict CORS, opaque errors, fail-closed',
          ]),
        },
        links: {
          cd: link('cli', 'db', ['cli', 'db'], { style: 'dashed', label: 'layered gates' }),
        },
        flows: [
          { route: ['cd'], kind: 'res', rate: 1.5 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 13 · Lesson: Supply Chain, SBOM & Zero Trust
// ---------------------------------------------------------------------------
const supplyChainSecurity = lesson(
  'supply-chain-security',
  'Supply Chain, SBOM & Zero Trust',
  "Protect your app from bad libraries, stolen keys and changed builds, from code to production.",
  6,
  "intermediate",
  ['exposure', 'privilege', 'secrets', 'secReview'],
  [
    ['req', 'verified artifact'],
    ['write', 'SBOM / attest'],
    ['ping', 'OIDC / mTLS'],
    ['poison', 'tamper / leak'],
    ['res', 'trusted deploy'],
  ],
  [
    { text: "Why other people's code is part of your risk", step: 0 },
    { text: "Fake packages, lock files and fixed image versions", step: 1 },
    { text: "Which known flaws to fix first, and a list of parts", step: 3 },
    { text: "Proof of how code was built, and short-lived cloud keys", step: 5 },
    { text: "Signed images that production checks before it runs them", step: 7 },
    { text: "Check every request, and find leaked secrets", step: 8 },
  ],
  [
    {
      short: 'Hidden code',
      chapter: 'problem',
      title: "Other people's code runs as your code",
      body: ["A developer writes a small API of 300 lines. It installs 800 packages from public stores such as npm or PyPI. Each package has the same access as the developer's own code: secrets and database passwords too.", "Now an attacker takes over the account of one package owner. The attacker's code runs in your build and on your production servers."],
      metrics: { exposure: 'wide', privilege: 'everything', secrets: 'source code', secReview: 'blocked' },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.6, h: 36, color: 'blue', glyph: 'code', label: ['Your App', '300 lines'] }),
          deps: crowd(-3, 7, -8, 8, 12, '800 transitive pkgs'),
          bad: block(-3, -7, { s: 3.0, h: 30, color: 'orange', glyph: 'skull', label: ['1 Hijacked', 'postinstall!'], heat: 0.9, tags: [{ text: 'same privs', tone: 'red' }] }),
          prod: db(13, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Prod Secrets', heat: 0.7 }),
        },
        links: {
          ad: link('app', 'deps', ['app', 'deps']),
          bp: link('bad', 'prod', ['bad', 'prod'], { style: 'cut', label: 'exfil' }),
          dp: link('deps', 'prod', ['deps', 'prod']),
        },
        flows: [
          { route: ['ad', 'dp'], kind: 'write', rate: 1.4 },
          { route: ['bp'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Dep confusion',
      chapter: 'problem',
      title: "Attackers publish fake packages",
      body: ["The team has a private package with its own name. An attacker publishes the same name, with a higher version, on a public store. A careless installer picks the public one. This is <span class=\"term\">dependency confusion</span>.", "Another trick is a name with a small typing mistake, such as <code>reqeusts</code>. Reserve your names publicly. Install them only from one private store, because pip has no store priority. Review new packages."],
      metrics: { exposure: 'wide', privilege: 'everything', secrets: 'env vars', secReview: 'blocked' },
      scene: {
        entities: {
          ci: block(-13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'package', label: ['Build Runner', 'pip / npm install'] }),
          priv: db(0, -6, { r: 1.7, h: 34, glyph: 'lock', label: '@acme/auth v1.2', tags: [{ text: 'internal', tone: 'green' }] }),
          pub: db(0, 6, { r: 1.7, h: 34, glyph: 'skull', label: 'acme-auth v9.9', tags: [{ text: 'public impostor', tone: 'red' }] }),
          fix: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'shield', label: ['Scoped Index', 'pin private'] }),
        },
        links: {
          cp: link('ci', 'priv', ['ci', 'priv'], { label: 'should pull' }),
          cx: link('ci', 'pub', ['ci', 'pub'], { style: 'cut', label: 'higher ver!' }),
          pf: link('priv', 'fix', ['priv', 'fix']),
        },
        flows: [
          { route: ['cx'], kind: 'poison', rate: 1.6 },
          { route: ['cp', 'pf'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Pin digests',
      chapter: 'technique',
      title: "Fix the exact version of everything",
      body: ["The developer builds on Monday and again on Tuesday. A loose version such as <code>node:20</code> or <code>^1.4.0</code> can give different code each day.", "Save a <span class=\"term\">lock file</span>, which records each exact package and its checksum. Name base images by their <code>@sha256:…</code> digest, a fingerprint that cannot change. Let automatic pull requests update them."],
      changes: ["+ Frozen lockfiles in CI","+ Container @sha256 digest pinning"],
      metrics: { exposure: 'minimal', privilege: 'scoped', secrets: 'CI vault', secReview: 'in review' },
      scene: {
        entities: {
          tag: block(-12, -5, { s: 3.4, h: 34, color: 'orange', glyph: 'bookmark', label: ['image:latest', 'mutable drift'], tags: [{ text: 'unsafe', tone: 'red' }] }),
          dig: block(-12, 6, { s: 3.4, h: 34, color: 'green', glyph: 'hash', label: ['sha256:9f2a…', 'content-locked'], tags: [{ text: 'immutable', tone: 'green' }] }),
          ci: block(1, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'settings', label: ['Frozen CI', '--frozen-lockfile'] }),
          reg: db(13, 0, { r: 1.9, h: 42, glyph: 'packageCheck', label: 'Registry' }),
        },
        links: {
          tc: link('tag', 'ci', ['tag', 'ci'], { style: 'cut', label: 'reject' }),
          dc: link('dig', 'ci', ['dig', 'ci'], { label: 'verified hash' }),
          cr: link('ci', 'reg', ['ci', 'reg']),
        },
        flows: [
          { route: ['tc'], kind: 'poison', rate: 0.9 },
          { route: ['dc', 'cr'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Reachability',
      chapter: 'technique',
      title: "Fix the flaws that attackers can reach",
      body: ["A scanner reports 400 known flaws in one image. Engineers stop reading, and miss the two that are really exposed.", "Ask two questions for each flaw. Can someone use it? Can a request from the internet reach that code? Fix those first. Also use a very small base image with few programs, so the scanner finds less noise."],
      metrics: { exposure: 'minimal', privilege: 'scoped', secrets: 'CI vault', secReview: 'in review' },
      scene: {
        entities: {
          raw: queue(-13, 0, 7, [1, 0], { label: '400 raw CVEs' }),
          tri: block(-1, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'filter', label: ['Reachability', 'call-graph + EPSS'] }),
          crit: block(12, -5, { s: 3.4, h: 36, color: 'orange', glyph: 'siren', label: ['2 Fix Now', 'exposed path'], tags: [{ text: 'SLA 48h', tone: 'red' }] }),
          noise: block(12, 6, { s: 3.4, h: 30, color: 'slab', glyph: 'pause', label: ['398 Deferred', 'unreachable'] }),
        },
        links: {
          rt: link('raw', 'tri', ['raw', 'tri']),
          tc: link('tri', 'crit', ['tri', 'crit'], { label: 'patch' }),
          tn: link('tri', 'noise', ['tri', 'noise'], { style: 'dashed', label: 'VEX' }),
        },
        flows: [
          { route: ['rt'], kind: 'write', rate: 1.8 },
          { route: ['tc'], kind: 'poison', rate: 0.9 },
        ],
      },
    },
    {
      short: 'SBOM',
      chapter: 'technique',
      title: "Keep a list of every part",
      body: ["One morning, a serious flaw appears in a popular library, like Log4Shell. The team must search every code project to find it. That can take days.", "Instead, each build writes a <span class=\"term\">Software Bill of Materials</span>, or SBOM. It lists every library, system package and version in the image. Keep it with the image. Then you answer \"are we affected?\" in seconds."],
      changes: ["+ Automated CycloneDX / SPDX SBOM"],
      metrics: { exposure: 'minimal', privilege: 'scoped', secrets: 'CI vault', secReview: 'in review' },
      scene: {
        entities: {
          ci: block(-12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'container', label: ['Build Artifact', 'app@sha256'] }),
          sbom: block(0, 0, { s: 3.8, h: 42, color: 'green', glyph: 'listChecks', label: ['SBOM Graph', 'SPDX / CycloneDX'], tags: [{ text: 'exact inventory', tone: 'green' }] }),
          inv: db(12, 0, { r: 1.9, h: 42, glyph: 'search', label: 'Security Index', tags: [{ text: 'query in 2s', tone: 'green' }] }),
        },
        links: {
          cs: link('ci', 'sbom', ['ci', 'sbom'], { label: 'emit' }),
          si: link('sbom', 'inv', ['sbom', 'inv'], { label: 'attach' }),
        },
        flows: [
          { route: ['cs', 'si'], kind: 'write', rate: 1.8, tag: 'SBOM' },
        ],
      },
    },
    {
      short: 'SLSA levels',
      chapter: 'technique',
      title: "Keep proof of how the code was built",
      body: ["How do you know that nobody changed the program during the build? <span class=\"term\">SLSA</span> is a standard with levels for this.", "Level 1 writes down how the build happened. Level 2 builds on a hosted service that signs this record. Level 3 also isolates each build, so one build cannot change another."], callout: { kind: 'tip', text: "An older draft had a Level 4. Version 1.0 left it out." },
      metrics: { exposure: 'minimal', privilege: 'least privilege', secrets: 'CI vault', secReview: 'in review' },
      scene: {
        entities: {
          l1: block(-14, 2, { s: 3.2, h: 26, color: 'slab', glyph: 'file', label: ['Level 1', 'provenance'] }),
          l2: block(-5, 2, { s: 3.2, h: 36, color: 'yellow', glyph: 'key', label: ['Level 2', 'signed build'] }),
          l3: block(4, 2, { s: 3.2, h: 46, color: 'blue', glyph: 'shield', label: ['Level 3', 'isolated CI'] }),
          l4: block(13, 2, { s: 3.2, h: 56, color: 'green', glyph: 'circleCheck', label: ['Level 4', 'hermetic + 2-rev'] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -176, dy: -326 }, 'SLSA Verified Supply Chain', [], {
            icon: 'shield',
            chart: 'pipeline',
            stages: [
              { label: 'Build', value: 'SLSA L3', sub: 'hermetic CI', tone: 'blue' },
              { label: 'Attest', value: 'SBOM', sub: 'SPDX / CDX', tone: 'violet' },
              { label: 'Sign', value: 'Cosign', sub: 'OIDC keyless', tone: 'amber' },
              { label: 'Verify', value: 'Admit', sub: 'Kyverno gate', tone: 'green' },
            ],
            note: 'Every pod proves exact source commit → signed digest',
          }),
        },
        links: {
          a: link('l1', 'l2', ['l1', 'l2']),
          b: link('l2', 'l3', ['l2', 'l3']),
          c: link('l3', 'l4', ['l3', 'l4']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'OIDC tokens',
      chapter: 'solution',
      title: "Use cloud keys that expire soon",
      body: ["The team pasted a permanent cloud key into the CI settings. It never changes. It still works years after a person leaves.", "With <span class=\"term\">OIDC federation</span>, the CI job shows a signed pass that names its repository, branch and environment. The cloud then gives it access for 15 minutes. No key is stored anywhere."],
      changes: ["+ Static CI secrets deleted","+ 15-minute OIDC-scoped roles"],
      metrics: { exposure: 'private', privilege: 'least privilege', secrets: 'secrets manager', secReview: 'in review' },
      scene: {
        entities: {
          ci: block(-13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'rocket', label: ['CI Job', 'branch: main'] }),
          idp: block(-1, 0, { s: 3.8, h: 44, color: 'purple', glyph: 'idCard', label: ['Cloud STS', 'verifies JWT'], tags: [{ text: '15m TTL', tone: 'green' }] }),
          cl: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'lock', label: ['Deploy Role', 'no static key'] }),
        },
        links: {
          ci: link('ci', 'idp', ['ci', 'idp'], { label: 'OIDC JWT' }),
          ic: link('idp', 'cl', ['idp', 'cl'], { label: 'short token' }),
        },
        flows: [
          { route: ['ci'], kind: 'ping', rate: 1.6, tag: 'JWT' },
          { route: ['ic'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Admission gate',
      chapter: 'technique',
      title: "Run only images that you signed",
      body: ["The build signs each image. But someone can still push an unsigned image to production by hand. A signature helps only if someone checks it.", "Add a checker to the cluster that runs your containers. It is an <span class=\"term\">admission controller</span>. It rejects an image with no signature, no build proof or a wrong source, before it starts."],
      metrics: { exposure: 'private', privilege: 'least privilege', secrets: 'secrets manager', secReview: 'in review' },
      scene: {
        entities: {
          reg: db(-13, -5, { r: 1.7, h: 34, glyph: 'packageCheck', label: 'Signed + Attest', tags: [{ text: 'Cosign ✓', tone: 'green' }] }),
          rogue: block(-13, 6, { s: 3.2, h: 30, color: 'orange', glyph: 'alert', label: ['Unsigned Push', 'manual tag'] }),
          adm: block(0, 0, { s: 4.0, h: 46, color: 'green', glyph: 'shield', label: ['Admission Gate', 'verify sig + SBOM'] }),
          k8s: crowd(9, 15, -6, 6, 6, 'trusted pods'),
        },
        links: {
          ra: link('reg', 'adm', ['reg', 'adm'], { label: 'valid sig' }),
          xa: link('rogue', 'adm', ['rogue', 'adm'], { style: 'cut', label: 'REJECT' }),
          ak: link('adm', 'k8s', ['adm', 'k8s'], { label: 'schedule' }),
        },
        flows: [
          { route: ['ra', 'ak'], kind: 'res', rate: 1.8 },
          { route: ['xa'], kind: 'poison', rate: 1.2, tag: 'DENY' },
        ],
      },
    },
    {
      short: 'Dead moat',
      chapter: 'problem',
      title: "One firewall is not enough",
      body: ["The team trusted everything inside the company network. One firewall stood at the edge, like a wall around a castle.", "Today people work from home and apps use outside services. An attacker takes one container or one VPN login. Inside a flat network, that attacker can then reach other services and databases freely."],
      metrics: { exposure: 'wide', privilege: 'everything', secrets: 'secrets manager', secReview: 'blocked' },
      scene: {
        entities: {
          fw: block(-12, 0, { s: 3.8, h: 48, color: 'slab', glyph: 'shield', label: ['Outer Firewall', 'bypassed once'] }),
          p1: block(-1, -6, { s: 3.3, h: 34, color: 'orange', glyph: 'skull', label: ['Compromised', 'pod A'], heat: 0.85 }),
          p2: block(-1, 6, { s: 3.3, h: 34, color: 'blue', glyph: 'server', label: ['Billing Svc', 'no auth inside'] }),
          db: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Core DB', heat: 0.7 }),
        },
        links: {
          fp: link('fw', 'p1', ['fw', 'p1'], { style: 'dashed' }),
          lat1: link('p1', 'p2', ['p1', 'p2'], { style: 'cut', label: 'lateral!' }),
          lat2: link('p1', 'db', ['p1', 'db'], { style: 'cut', label: 'open port' }),
        },
        flows: [
          { route: ['lat1'], kind: 'poison', rate: 1.8 },
          { route: ['lat2'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Zero Trust',
      chapter: 'solution',
      title: "Check identity on every request",
      body: ["So trust nothing because of its location. This idea is called <span class=\"term\">Zero Trust</span>.", "Each service proves who it is on every call, with a short-lived certificate, through <b>mutual TLS</b>. Both sides show certificates. Then each service gets only the access it needs. A taken-over Pod A cannot call Billing or delete database tables."], callout: { kind: 'tip', text: "Google's BeyondCorp is a well-known example of this idea." },
      changes: ["+ Mutual TLS per workload identity","+ Default-deny east-west policies"],
      metrics: { exposure: 'zero', privilege: 'least privilege', secrets: 'secrets manager', secReview: 'approved' },
      scene: {
        entities: {
          a: block(-12, -5, { s: 3.5, h: 38, color: 'orange', glyph: 'container', label: ['Pod A', 'spiffe://web'] }),
          bill: block(12, -5, { s: 3.5, h: 38, color: 'green', glyph: 'shield', label: ['Billing', 'mTLS + ACL'], tags: [{ text: 'deny web', tone: 'green' }] }),
          api: block(12, 6, { s: 3.5, h: 38, color: 'green', glyph: 'server', label: ['Catalog', 'mTLS + ACL'], tags: [{ text: 'read only', tone: 'green' }] }),
          ca: block(-12, 6, { s: 3.3, h: 34, color: 'purple', glyph: 'key', label: ['Short Cert CA', 'rotates 1h'] }),
        },
        links: {
          ca: link('ca', 'a', ['ca', 'a'], { style: 'dashed', label: 'cert' }),
          ab: link('a', 'bill', ['a', 'bill'], { style: 'cut', label: 'mTLS deny' }),
          ac: link('a', 'api', ['a', 'api'], { label: 'mTLS GET ✓' }),
        },
        flows: [
          { route: ['ca'], kind: 'ping', rate: 1.0 },
          { route: ['ab'], kind: 'poison', rate: 0.9 },
          { route: ['ac'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Secret hooks',
      chapter: 'technique',
      title: "Find leaked keys and replace them",
      body: ["A developer commits an API key by mistake. Expect that bots found it within sixty seconds. A new commit that deletes the line does not help. The key stays in the history.", "Scan before each commit, and let the Git server block pushes that contain keys. Keep scanning later. When a key leaks, cancel it and make a new one, automatically if possible."],
      metrics: { exposure: 'zero', privilege: 'least privilege', secrets: 'secrets manager', secReview: 'approved' },
      scene: {
        entities: {
          dev: device(-13, 0, { label: 'git commit' }),
          hook: block(-2, 0, { s: 3.8, h: 42, color: 'green', glyph: 'scan', label: ['Secret Scan', 'pre-commit + push'], tags: [{ text: 'blocks AKIA*', tone: 'green' }] }),
          vault: db(11, -6, { r: 1.7, h: 34, glyph: 'key', label: 'Secrets Mgr', tags: [{ text: 'auto-rotate', tone: 'green' }] }),
          repo: block(11, 6, { s: 3.4, h: 34, color: 'blue', glyph: 'gitBranch', label: ['Git Repo', 'clean history'] }),
        },
        links: {
          dh: link('dev', 'hook', ['dev', 'hook'], { label: 'diff' }),
          hr: link('hook', 'repo', ['hook', 'repo'], { label: 'clean only' }),
          hv: link('vault', 'repo', ['vault', 'repo'], { style: 'dashed', label: 'runtime inject' }),
        },
        flows: [
          { route: ['dh'], kind: 'ping', rate: 1.5 },
          { route: ['hr'], kind: 'res', rate: 1.5 },
          { route: ['hv'], kind: 'write', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Know your parts.</b> Lock every version, keep a list of parts, and fix reachable flaws first.</li><li><b>Prove the build.</b> Use short-lived keys, sign images, and check signatures before they run.</li><li><b>Assume a break-in.</b> Check every request, give little access, and replace leaked keys at once.</li></ul>", "Use this for any software that you release. A small project can start with a lock file and secret scanning."],
      metrics: { exposure: 'zero', privilege: 'least privilege', secrets: 'secrets manager', secReview: 'approved' },
      scene: {
        entities: {
          src: block(-13, 0, { s: 3.3, h: 34, color: 'blue', glyph: 'code', label: ['Commit', '2-rev + scan'] }),
          run: block(13, 0, { s: 3.3, h: 34, color: 'green', glyph: 'shield', label: ['Runtime', 'mTLS Zero Trust'] }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -50 }, 'Supply Chain & Zero Trust', [
            '= **Build:** locked hashes, @sha256 digests, SBOM emitted',
            '= **Prove:** SLSA provenance + ephemeral OIDC CI roles',
            '# **Gate:** Cosign verification at cluster admission',
            '! **Run:** mTLS identity per request + secret scanning',
          ]),
        },
        links: {
          sr: link('src', 'run', ['src', 'run'], { label: 'verified chain' }),
        },
        flows: [
          { route: ['sr'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

export const SECURITY_OPS_LESSONS = {
  'blameless-postmortems': blamelessPostmortems,
  'cloud-finops': cloudFinops,
  'web-api-security': webApiSecurity,
  'supply-chain-security': supplyChainSecurity,
};
