import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ---------------------------------------------------------------------------
// Module 12 · Lesson: Chaos, Recovery & Blameless Postmortems
// ---------------------------------------------------------------------------
const blamelessPostmortems = lesson(
  'blameless-postmortems',
  'Chaos, Recovery & Blameless Postmortems',
  'Replace heroics and finger-pointing with resilient recovery tiers, controlled game days, and blameless reviews that harden systems.',
  6,
  'beginner',
  ['rto', 'mttr', 'blastRadius', 'errorBudget'],
  [
    ['req', 'traffic'],
    ['ping', 'health / drill'],
    ['write', 'backup / action'],
    ['poison', 'fault / outage'],
    ['res', 'recovered'],
  ],
  [
    { text: 'Why outages emerge in complex systems', step: 0 },
    { text: 'RTO vs RPO recovery ladder', step: 2 },
    { text: 'Chaos injection & blast-radius control', step: 3 },
    { text: 'Timeline reconstruction & contributing factors', step: 4 },
    { text: 'Prevent, detect, mitigate action items', step: 6 },
    { text: 'Restore drills & postmortem anti-patterns', step: 8 },
  ],
  [
    {
      short: 'Complex failure',
      chapter: 'setup',
      title: 'Outages happen when small surprises stack up',
      body: [
        'Modern distributed systems never fail from a single clean defect. Michael Nygard’s <em>Release It!</em> calls them <b>crack propagation</b> events: a minor latency blip meets a missing timeout, retry amplification, and a stale cache.',
        'At scale, every dependency is a latent trigger waiting for the right traffic shape to cascade.',
      ],
      callout: {
        kind: 'insight',
        text: 'Complex systems always run in a partially degraded state. Resilience is how gracefully you absorb the next surprise.',
      },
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
      title: 'Human error is a symptom, never the root cause',
      body: [
        'When an engineer runs a destructive command at 2 AM, blaming them fixes nothing. John Allspaw’s classic Etsy thesis flips the question: <em>why did the system make a catastrophic typo so easy?</em>',
        'People act reasonably given the tools and context visible then. Unsafe defaults are the real bug.',
      ],
      callout: {
        kind: 'warn',
        text: '“Be more careful next time” is not an engineering fix. If the trap stays armed, another tired engineer will step on it.',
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
      title: 'Pick your place on the RTO vs RPO ladder',
      body: [
        '<span class="term">RTO</span> asks how fast service returns; <span class="term">RPO</span> asks how much recent data you can lose. Backup-and-restore costs pennies but takes hours.',
        '<b>Pilot light</b> keeps a warm database ready; <b>warm standby</b> runs scaled-down compute; <b>active-active</b> serves live traffic everywhere at steep replication and dollar cost.',
      ],
      changes: ['+ Tiered DR objectives', '+ Cost matched to downtime risk'],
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
      title: 'Inject controlled faults before reality does',
      body: [
        'Run planned <b>game days</b>: pick a steady-state hypothesis (checkout stays under 300 ms), kill one zone’s cache node, and watch whether fallbacks actually work.',
        'Strict <span class="term">blast-radius control</span> is mandatory: start in staging, gate with an instant abort switch, target one tiny cell, and skip peak events.',
      ],
      changes: ['+ Automated fault injection', '+ Abort switch & steady-state check'],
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
      title: 'Build the factual timeline before any debate',
      body: [
        'Memory bends toward hindsight bias minutes after an outage. Start every review by reconstructing an objective UTC timeline straight from deploy logs, alert timestamps, metrics graphs, and chat transcripts.',
        'Agree on <em>what happened and when</em>—detection lag, escalation, and mitigation—before arguing about fixes or priorities.',
      ],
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
      title: 'Map contributing factors instead of hunting one villain',
      body: [
        'Asking for <em>the</em> root cause tricks teams into stopping at the first plausible mistake. Google SRE recommends listing every <b>contributing factor</b>—software, process, alerting, and luck.',
        'Ask <em>how</em> conditions aligned: a missing canary gate, an unmonitored replica lag metric, and an ambiguous runbook all deserve credit.',
      ],
      callout: {
        kind: 'insight',
        text: 'Psychological safety isn’t softness — it’s data quality. People hide near-misses the moment reviews feel like trials.',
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
      title: 'Classify fixes: prevent, detect, or mitigate',
      body: [
        'Great action items attach an owner, a due date, and a concrete failure class. <b>Prevent</b> stops the bug mechanically (schema lint, safe defaults). <b>Detect</b> cuts time-to-notice (SLO burn alert). <b>Mitigate</b> shrinks damage (one-click rollback, rate limit).',
        'Aim for automated guardrails over fragile wiki reminders.',
      ],
      changes: ['+ Assigned P0/P1 owners', '+ Mechanical guardrails over policy'],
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
      title: 'Broadcast lessons across teams, not into a dark folder',
      body: [
        'If Team A suffers a connection-pool leak behind a retry loop, Team B probably runs the exact same library. Publish readable postmortems in a searchable org index and highlight “where we got lucky.”',
        'A five-minute monthly digest turns one painful outage into cheaper reliability for twenty services.',
      ],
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
      title: 'Untested backups are just expensive optimism',
      body: [
        'Nightly snapshot jobs turn green for years while silently missing a new table, dropping encryption keys, or exceeding your RTO window by 10×.',
        'Schedule automated <b>restore rehearsals</b> into a throwaway sandbox, run row-count checksums, and time every step—from fetching KMS keys to passing smoke queries.',
      ],
      callout: {
        kind: 'warn',
        text: 'You don’t have backups; you have restores. Time a full cold recovery every quarter or your RTO is pure fiction.',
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
      title: 'Keep a tight, predictable incident review rhythm',
      body: [
        'Draft the report within 48 hours while facts are fresh, run a facilitated 45-minute cross-team review, and hold a short monthly readout for <b>incident trends</b> and near-misses.',
        'Include error-budget burn as a trigger: even a zero-page brownout that consumes 20% budget deserves a crisp review.',
      ],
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
      title: 'Three traps that kill postmortem programs',
      body: [
        'First: <b>performative blamelessness</b> where leaders publicly smile, then quietly penalize promotions. Second: dumping 25 unowned Jira tickets into a backlog that never ships. Third: reviewing only huge outages while ignoring small near-misses.',
        'Cap at three high-leverage actions and track closure at every sprint review.',
      ],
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
      title: 'Blameless resilience at a glance',
      body: [
        'Incidents are tuition you already paid. Match recovery tiers to true downtime cost, rehearse restores and bounded chaos drills, reconstruct UTC timelines before debating, and turn contributing factors into owned mechanical guardrails.',
        'Close the loop quickly so every outage permanently raises the floor.',
      ],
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
  'Stop silent bill spirals by tying infrastructure spend to unit metrics, taming egress and idle waste, and embedding cost review into engineering.',
  6,
  'intermediate',
  ['unitCost', 'cost', 'p95', 'errors'],
  [
    ['req', 'traffic'],
    ['write', 'egress / storage'],
    ['ping', 'telemetry'],
    ['poison', 'waste / leak'],
    ['res', 'optimized'],
  ],
  [
    { text: 'Why cloud bills spiral silently', step: 0 },
    { text: 'Unit metrics beat raw totals', step: 1 },
    { text: 'Rightsizing & autoscaling off-peak', step: 2 },
    { text: 'Cross-AZ egress & NAT Gateway taxes', step: 3 },
    { text: 'Storage tiering, commitments & Spot', step: 4 },
    { text: 'Showback loops & design-doc reviews', step: 9 },
  ],
  [
    {
      short: 'Silent spiral',
      chapter: 'problem',
      title: 'Cloud bills grow quietly until finance knocks',
      body: [
        'Traditional data centers forced upfront purchase orders before buying one server. The cloud turned spending into an API call: any pull request can spin up 40 GPUs, replicate logs globally, or double retention forever.',
        'Without visibility, invoices climb 30% faster than revenue and trigger panic freezes.',
      ],
      callout: {
        kind: 'warn',
        text: 'Raw monthly totals tell you nothing about efficiency. Did spend double because traffic tripled—or because one debug flag leaked logs?',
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
      title: 'Measure cost per request and cost per tenant',
      body: [
        '<em>Cloud FinOps</em> replaces fear-driven budgets with <b>unit economics</b>: <code>cost / 1M requests</code>, <code>cost / active tenant</code>, or <code>cost / GB ingested</code>.',
        'If revenue grows 2× and infrastructure grows 1.4×, unit cost actually <em>fell</em>—celebrate that margin win instead of scolding engineers for a bigger total bill.',
      ],
      changes: ['+ Mandatory cost-allocation tags', '+ Unit cost dashboard'],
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
      title: 'Rightsize shapes and scale down every night',
      body: [
        'Most fleets sit wildly overprovisioned: engineers pick <code>c6i.4xlarge</code> “just in case” and leave 100% capacity running through Sunday mornings.',
        'Match instance family to the bottleneck (CPU, RAM, or ARM Graviton) using p95 utilization—and scale non-prod and off-peak workloads toward zero overnight.',
      ],
      changes: ['+ p95-based instance rightsizing', '+ Off-peak schedule & autoscale'],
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
      title: 'The hidden cross-AZ and internet egress tax',
      body: [
        'Compute gets the headlines; networking quietly drains budgets. Cross-AZ chatter often bills per GB on <em>both</em> ends, and public internet egress can exceed storage costs 10×.',
        'Enable <b>topology-aware routing</b> so pods hit same-AZ replicas first, keep bulk data internal, and offload downloads to low-egress CDNs.',
      ],
      callout: {
        kind: 'warn',
        text: 'One chatty microservice polling a Kafka broker across three availability zones can double a cluster’s total bill overnight.',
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
      title: 'Lifecycle rules cut bills—watch cold retrieval fees',
      body: [
        'S3-style storage spans hot Standard down to Glacier Deep Archive. Setting <b>lifecycle policies</b> to expire temp artifacts and age logs saves 80% per GB-month.',
        'Watch the trap: early-deletion minimums, millions of tiny objects (per-object transition fees), and surprise cold restores can erase a year of savings.',
      ],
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
      title: 'Plug NAT Gateway and idle load-balancer leaks',
      body: [
        'Routing bulk S3 or container-registry pulls through a managed <b>NAT Gateway</b> charges hefty per-GB processing on top of hourly fees—add free VPC Gateway Endpoints instead.',
        'Sweep orphaned EBS volumes, unattached elastic IPs, empty staging clusters, and duplicate per-service ALBs weekly via automated hygiene jobs.',
      ],
      changes: ['+ Free VPC S3/Registry endpoints', '+ Weekly orphan-resource sweep'],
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
      title: 'Blend Savings Plans for baselines and Spot for bursts',
      body: [
        'Use <b>Reserved Instances / Savings Plans</b> to discount steady 24/7 baseline compute 30–60%—never commit 100%, or you pay for empty headroom when architectures shrink.',
        'Run fault-tolerant batch, CI, and stateless workers on <b>Spot / Preemptible</b> nodes (up to 90% off), draining gracefully on a short interruption notice (AWS 2 min; Azure and Google Cloud about 30 s).',
      ],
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
      title: 'Caching and batching double as FinOps superpowers',
      body: [
        'Every avoided database query, LLM call, or third-party API hit drops both p95 latency <em>and</em> marginal cost. Adding Redis in front of hot reads or coalescing duplicate requests cuts expensive tier scale-out in half.',
        'Batching telemetry writes reduces IOPS bills, request counts, and compression overhead.',
      ],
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
      title: 'Price total cost of ownership, engineer hours included',
      body: [
        'Self-hosting Kafka, Postgres, or observability looks cheaper on a spreadsheet—until you count two senior engineers maintaining upgrades, paging at 3 AM, and building backups.',
        'Compare SaaS stickers against full <b>TCO</b>: cloud infra + on-call drag + opportunity cost of delayed product features.',
      ],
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
      title: 'Run showback before heavy-handed chargeback',
      body: [
        'Central finance teams can’t optimize code they don’t write. Start with <b>showback</b>: weekly automated reports showing each product squad their own spend, anomaly spikes, and idle assets.',
        'Once tagging hits 95%+ accuracy and owners trust the numbers, graduate to forecasting and real budget chargeback.',
      ],
      changes: ['+ Weekly team spend digests', '+ Real-time anomaly alerts'],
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
      title: 'Put cost checks inside PRs and design docs',
      body: [
        'Fixing a $40k/month design flaw before merge takes five minutes; refactoring it in production takes a quarter. Add a two-line <b>Cost & Scaling</b> estimate to every RFC and run automated Terraform diff estimators in CI.',
        'Treat dollars like latency and error rate: a first-class non-functional requirement.',
      ],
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
      title: 'Cloud FinOps cheat card',
      body: [
        'FinOps isn’t cutting cloud bills to zero—it’s earning maximum customer value per dollar spent. Anchor teams on unit metrics, kill egress and idle leaks, blend commitments with Spot, price real TCO, and shift cost awareness into PRs and RFCs.',
        'Inform, optimize, operate—every sprint.',
      ],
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
  'Think in trust boundaries: model threats with STRIDE and eliminate injection, XSS, CSRF, SSRF, BOLA, and resource-exhaustion bugs.',
  7,
  'intermediate',
  ['exposed', 'checks', 'leak', 'secReview'],
  [
    ['req', 'legit request'],
    ['poison', 'exploit attempt'],
    ['ping', 'policy check'],
    ['write', 'safe query / log'],
    ['res', 'verified allow'],
  ],
  [
    { text: 'Trust boundaries & STRIDE threat modeling', step: 0 },
    { text: 'Injection, XSS/CSP & CSRF defenses', step: 2 },
    { text: 'SSRF & blocking cloud IMDS metadata', step: 5 },
    { text: 'BOLA/IDOR & Mass Assignment (BOPLA)', step: 6 },
    { text: 'Resource caps, CORS & security headers', step: 8 },
    { text: 'Error leakage & fail-closed defaults', step: 10 },
  ],
  [
    {
      short: 'Trust lines',
      chapter: 'setup',
      title: 'Start every security review with trust boundaries',
      body: [
        'In Adam Shostack’s <em>Threat Modeling</em>, you don’t memorize checklists blindly—you draw data flows and mark every line where privilege changes: browser to edge, public API to internal mesh, app to database, tenant A to tenant B.',
        'Every crossing needs validation, identity, and least privilege.',
      ],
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
      title: 'Run STRIDE across every boundary crossing',
      body: [
        '<span class="term">STRIDE</span> gives six fast attack lenses per box and arrow: <b>S</b>poofing (fake identity), <b>T</b>ampering (altered bytes), <b>R</b>epudiation (no audit trail), <b>I</b>nformation Disclosure (leaks), <b>D</b>enial of Service (exhaustion), and <b>E</b>levation of Privilege (becoming admin).',
        'Ask one question per letter in twenty minutes during design review.',
      ],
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
      title: 'Separate data from code to kill SQL and shell injection',
      body: [
        'Concatenating untrusted input into SQL (<code>"WHERE id=" + q</code>) or shell commands lets attackers rewrite the program’s grammar—classic OWASP Top 10 injection.',
        'Always use <b>parameterized queries</b> / prepared statements so values travel strictly as bound data, and pass argument arrays to OS processes without invoking a shell.',
      ],
      changes: ['+ Parameterized queries everywhere', '+ Shell-free exec argument arrays'],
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
      title: 'Stop XSS with context encoding, HttpOnly cookies, and CSP',
      body: [
        '<b>Cross-Site Scripting</b> executes attacker JavaScript inside a victim’s browser origin, stealing sessions or triggering actions. Rely on framework auto-escaping and strictly sanitize rare rich HTML.',
        'Layer defenses: store session IDs in <code>HttpOnly</code> cookies so JS cannot read them, and ship a strict <b>Content-Security-Policy</b> blocking inline or unknown scripts.',
      ],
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
      title: 'Block cross-site forged requests with SameSite and tokens',
      body: [
        'Browsers attach cookies automatically—so a hostile tab can submit a hidden form to your bank API using the victim’s live session.',
        'Set <code>SameSite=Lax</code> (or <code>Strict</code>) on cookies, verify <code>Origin</code> / <code>Sec-Fetch-Site</code> on mutations, and require unpredictable CSRF tokens on classic cookie-authenticated forms.',
      ],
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
      title: 'Prevent SSRF from reaching internal metadata endpoints',
      body: [
        'Any webhook tester, PDF exporter, or URL previewer that fetches user-supplied URLs risks <b>SSRF</b>. An attacker points it at the cloud metadata service—<code>http://169.254.169.254/latest/meta-data/</code>—to steal temporary IAM credentials.',
        'Allowlist egress hosts, resolve DNS once and block private/link-local CIDRs, and enforce <b>IMDSv2</b> token hops.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never trust regex URL checks alone—DNS rebinding and decimal IPs bypass naive filters. Enforce egress rules at the socket/IP and proxy layers.',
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
      title: 'BOLA: authenticate the user, then authorize the object',
      body: [
        'OWASP API #1 is <b>Broken Object Level Authorization (IDOR)</b>. Alice logs in cleanly, requests <code>GET /invoices/9042</code> (Bob’s ID), and the server returns 200 because it only checked her JWT signature—not ownership.',
        'Bind every query to the caller’s <code>tenant_id</code> and owner check on the server.',
      ],
      changes: ['+ Per-object ownership predicate', '+ Cross-tenant integration tests'],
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
      title: 'Stop BOPLA & mass assignment with explicit DTO allowlists',
      body: [
        'Binding raw JSON straight into an ORM model lets a user POST <code>{"role":"admin","plan":"free"}</code> and overwrite privileged fields. Likewise, serializing raw DB rows leaks internal hashes or flags.',
        'Define strict input and output <span class="term">DTO schemas</span> that allowlist only fields each endpoint intends to expose.',
      ],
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
      title: 'Cap pagination, payload size, and query depth',
      body: [
        'OWASP API #4 targets <b>Unrestricted Resource Consumption</b>: <code>?limit=1000000</code>, 50 MB JSON uploads, regex backtracking (ReDoS), or 12-level nested GraphQL queries knock over healthy fleets with one request.',
        'Enforce hard max page sizes, request-body caps, query-cost budgets, and tiered rate limits at the gateway.',
      ],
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
      title: 'Lock down CORS origins and default security headers',
      body: [
        'Misconfigured <b>CORS</b> reflecting any <code>Origin</code> with <code>Access-Control-Allow-Credentials: true</code> defeats browser same-origin isolation across the web.',
        'Allowlist exact trusted origins, enable <b>HSTS</b>, set <code>X-Content-Type-Options: nosniff</code>, block clickjacking with <code>frame-ancestors \'none\'</code>, and strip noisy server-version banners from every public HTTP response.',
      ],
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
      title: 'Hide internals in errors and fail closed on ambiguity',
      body: [
        'Verbose 500 stack traces hand attackers SQL dialects, internal paths, and exact vulnerable library versions. Return opaque request IDs to clients while logging full context privately.',
        'Most importantly, <b>fail closed</b>: if the auth service times out or a rule throws, deny access—never default to allow.',
      ],
      callout: {
        kind: 'insight',
        text: 'A catch block that logs an error and returns true turns every transient outage into a silent authentication bypass.',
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
      title: 'Web & API security cheat card',
      body: [
        'Defend in depth at every trust boundary: model STRIDE early, parameterize queries, encode outputs with strict CSP/CORS/SameSite, block SSRF to link-local metadata, enforce per-object BOLA checks, allowlist DTOs, cap resource usage, and always fail closed.',
        'Security is architecture, not a last-minute penetration test.',
      ],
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
  'Protect everything from commit to runtime with pinned builds, SBOMs, SLSA provenance, ephemeral OIDC tokens, and Zero Trust mTLS.',
  6,
  'intermediate',
  ['exposure', 'privilege', 'secrets', 'secReview'],
  [
    ['req', 'verified artifact'],
    ['write', 'SBOM / attest'],
    ['ping', 'OIDC / mTLS'],
    ['poison', 'tamper / leak'],
    ['res', 'trusted deploy'],
  ],
  [
    { text: 'Dependencies as first-class attack surface', step: 0 },
    { text: 'Typosquatting, lockfiles & digest pinning', step: 1 },
    { text: 'CVE triage, reachability & SBOMs', step: 3 },
    { text: 'SLSA provenance & ephemeral OIDC CI', step: 5 },
    { text: 'Image signing & admission verification', step: 7 },
    { text: 'Zero Trust mTLS & secret scanning', step: 8 },
  ],
  [
    {
      short: 'Hidden code',
      chapter: 'problem',
      title: 'Your dependencies are your production code',
      body: [
        'A tiny 300-line API routinely ships 800 transitive packages from npm, PyPI, or Maven—all running with the exact same privileges, secrets, and database credentials as your own code.',
        'One hijacked maintainer account instantly grants attackers code execution inside your build and production servers.',
      ],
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
      title: 'Dependency confusion and typosquatting hijack installs',
      body: [
        'In <b>dependency confusion</b>, an attacker registers a higher version of your private internal package name on a public registry; careless package managers pull the public impostor automatically.',
        '<b>Typosquatting</b> exploits one-character mistakes (<code>reqeusts</code>). Reserve internal names publicly, install them from one private index only (pip has no index priority), and review new packages.',
      ],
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
      title: 'Lockfiles and SHA-256 digests freeze what you ship',
      body: [
        'Floating tags like <code>node:20</code> or <code>^1.4.0</code> mean Tuesday’s rebuild runs different bytes than Monday’s—breaking reproducibility and opening silent drift.',
        'Commit verified lockfiles (with integrity hashes) and pin base container images by immutable <code>@sha256:…</code> digest, refreshed continuously through automated dependency PRs.',
      ],
      changes: ['+ Frozen lockfiles in CI', '+ Container @sha256 digest pinning'],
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
      title: 'Triage CVEs by reachability, not raw scanner noise',
      body: [
        'Naive container scanners dump 400 CVEs per image—causing alert fatigue so engineers ignore the two critical bugs actually exposed to traffic.',
        'Prioritize by <b>exploitability and reachability</b> (is the vulnerable function ever called on an internet-facing path?) and trim distroless base images to shrink noise.',
      ],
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
      title: 'Generate an SBOM with every build artifact',
      body: [
        'When the next Log4Shell hits at 9 AM, you cannot wait days grepping repos. A <span class="term">Software Bill of Materials (SBOM)</span>—in CycloneDX or SPDX format—lists every library, OS package, and exact version inside an image.',
        'Store SBOMs beside each artifact so security answers “are we affected?” in seconds.',
      ],
      changes: ['+ Automated CycloneDX / SPDX SBOM'],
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
      title: 'SLSA provenance proves how and where code was built',
      body: [
        '<span class="term">SLSA</span> (Supply-chain Levels for Software Artifacts) guards against tampered build pipelines. Level 1 documents the build; Level 2 adds hosted, signed provenance; Level 3 hardens isolated runners against cross-build tampering.',
        'An older draft had a Level 4 (hermetic, reproducible builds with two-party review). Version 1.0 left it out.',
      ],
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
      title: 'Replace long-lived CI cloud keys with ephemeral OIDC',
      body: [
        'Static AWS or GCP keys pasted into CI secrets never rotate, get copied into forks, and survive employee departures for years.',
        'Use <span class="term">OIDC federation</span>: the CI runner trades a short-lived signed job token (bound to repo, branch, and environment) for 15-minute cloud credentials—zero stored keys.',
      ],
      changes: ['+ Static CI secrets deleted', '+ 15-minute OIDC-scoped roles'],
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
      title: 'Verify signed images at cluster admission time',
      body: [
        'Signing builds in CI means nothing if production accepts any unsigned image someone pushes manually. Pair keyless signing (Cosign/Sigstore) with a Kubernetes <b>admission controller</b> (Kyverno/OPA).',
        'Unsigned, unattested, or wrong-repo images are rejected automatically before a single pod ever schedules onto production nodes.',
      ],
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
      title: 'Why castle-and-moat network perimeters fail',
      body: [
        'Firewalls used to create a trusted “inside” where any packet could reach any database. Remote laptops, SaaS APIs, multi-cloud clusters, and compromised dependencies broke that fiction permanently.',
        'Once an attacker slips past one VPN or pod, a flat internal network lets them move laterally untouched.',
      ],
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
      title: 'Zero Trust: verify identity on every single request',
      body: [
        'Google’s BeyondCorp and SRE security model erase implicit network trust. Every service-to-service hop authenticates cryptographically via short-lived <span class="term">mTLS</span> workload identities (SPIFFE/mesh) and checks narrow <b>least-privilege</b> authorization.',
        'Even if Pod A falls, it cannot talk to Billing or drop production tables.',
      ],
      changes: ['+ Mutual TLS per workload identity', '+ Default-deny east-west policies'],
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
      title: 'Stop committed secrets with scanning and instant rotation',
      body: [
        'Once an API key touches a Git commit, assume bots scraped it inside sixty seconds—deleting the line in a follow-up commit leaves it live in history forever.',
        'Block leaks early with <b>pre-commit hooks</b>, enforce server-side push protection, monitor continuously, and automate revocation/rotation playbooks.',
      ],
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
      title: 'Supply chain & Zero Trust cheat card',
      body: [
        'Trust must be cryptographically earned from source line to live socket: freeze lockfiles and digests, attach SBOMs and SLSA provenance, replace static CI keys with OIDC, gate deploys with signature checks, scan for leaked secrets, and enforce Zero Trust mTLS everywhere.',
        'Assume breach—contain the blast radius.',
      ],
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
