import { block, db, crowd, device, zone, queue, panel, link, lesson } from './helpers.js';

// ======================== MODULE 24: STANDING OUT IN THE AI ERA ========================

// ---------------------------------------------------------------------------
// Lesson 1: First-Principles Debugging (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const firstPrinciplesDebugging = lesson(
  'first-principles-debugging',
  'First-Principles Debugging',
  "How to find the real cause of a hard bug by testing ideas one at a time, not by guessing at fixes.",
  6,
  "intermediate",
  ['locate', 'confidence', 'defectEsc', 'cognitiveLoad'],
  [
    ['req', 'hypothesis probe'],
    ['res', 'proven root cause'],
    ['poison', 'random guessing'],
    ['mine', 'trace / profile'],
    ['write', 'regression test'],
  ],
  [
    { text: "A five-step loop from what you see to proof", step: 1 },
    { text: "How small examples and halving the search find the cause", step: 2 },
    { text: "How to read error traces and time charts", step: 4 },
    { text: "How to look inside the system, network and database", step: 6 },
    { text: "How to change one thing, predict and stop repeats", step: 8 },
  ],
  [
    {
      short: 'Prompt thrash',
      chapter: 'problem',
      title: "Guessing with AI fails on hard bugs",
      body: ["Your service times out in production, but never on your laptop. You paste the error into an AI chat. It suggests five likely fixes.", "You apply them one after another. The bug stays, and the code now has extra checks that hide the cause. Twenty minutes of thinking become six hours of changes."],
      metrics: { locate: '6 hrs', confidence: 'guessed', defectEsc: 'prod', cognitiveLoad: 'high' },
      scene: {
        entities: {
          bug: block(-12, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'bug', label: ['Prod Bug', 'Unknown cause'], heat: 0.72 }),
          ai: block(0, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Guess Loop', '5 blind edits'], heat: 0.78, tags: [{ text: 'thrashing', tone: 'red' }] }),
          code: db(12, 0, { r: 1.9, h: 40, glyph: 'code', label: 'Noisy Diff', heat: 0.75 }),
        },
        links: {
          ba: link('bug', 'ai', ['bug', 'ai'], { heads: 'both' }),
          ac: link('ai', 'code', ['ai', 'code']),
        },
        flows: [
          { route: ['ba', 'ac'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: '5-step loop',
      chapter: 'solution',
      title: 'Run the five-step scientific debugging loop',
      body: [
        'Great debuggers follow one calm loop: <b>Observe</b> raw facts → <b>Reproduce</b> reliably → <b>Isolate</b> the smallest slice → <b>Hypothesize</b> a mechanism → <b>Prove</b> it with a falsifying test.',
        'Never edit production code until step four makes a testable prediction.',
      ],
      callout: {
        kind: 'insight',
        text: 'If you cannot explain why a fix worked, you did not fix the bug — you moved it.',
      },
      changes: ['+ Scientific 5-step investigation loop'],
      metrics: { locate: '25 min', confidence: 'tested', defectEsc: 'caught', cognitiveLoad: 'contained' },
      scene: {
        entities: {
          s1: block(-18, 0, { s: 3.1, h: 36, color: 'blue', glyph: 'eye', label: ['1. Observe', 'raw facts'] }),
          s2: block(-9, 0, { s: 3.1, h: 36, color: 'blue', glyph: 'replay', label: ['2. Repro', '100% fail'] }),
          s3: block(0, 0, { s: 3.1, h: 36, color: 'yellow', glyph: 'filter', label: ['3. Isolate', 'shrink'] }),
          s4: block(9, 0, { s: 3.1, h: 36, color: 'purple', glyph: 'bulb', label: ['4. Predict', 'hypothesis'] }),
          s5: block(18, 0, { s: 3.1, h: 36, color: 'green', glyph: 'check', label: ['5. Prove', 'fix + test'] }),
          pipe: panel({}, 'Scientific Debug Loop', [], {
            corner: 'tr',
            icon: 'bug',
            chart: 'pipeline',
            stages: [
              { label: 'Observe', value: 'Logs', sub: 'raw facts', tone: 'blue' },
              { label: 'Repro', value: '100%', sub: 'minimal', tone: 'amber' },
              { label: 'Isolate', value: 'Bisect', sub: 'cut noise', tone: 'orange' },
              { label: 'Predict', value: '1 hyp', sub: 'falsifiable', tone: 'violet' },
              { label: 'Prove', value: 'Test', sub: 'no regress', tone: 'green' },
            ],
          }),
        },
        links: {
          a: link('s1', 's2', ['s1', 's2']),
          b: link('s2', 's3', ['s2', 's3']),
          c: link('s3', 's4', ['s3', 's4']),
          d: link('s4', 's5', ['s4', 's5']),
        },
        flows: [
          { route: ['a', 'b', 'c', 'd'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Tiny repro',
      chapter: 'technique',
      title: 'Shrink the failure to a minimal reproducer',
      body: [
        'Strip away the browser UI, message queue, extra rows, and caching layers until only the broken line remains in a <b>20-line script or failing test</b>. A small repro turns a 5-minute deploy loop into a 200 ms iteration cycle.',
        'Half the time, deleting surroundings reveals the bug immediately.',
      ],
      metrics: { locate: '20 min', confidence: 'tested', defectEsc: 'caught', cognitiveLoad: 'small' },
      scene: {
        entities: {
          big: block(-11, 0, { s: 4.4, h: 48, color: 'slab', glyph: 'layers', label: ['Full App', '5 services'], tags: [{ text: 'slow loop', tone: 'amber' }] }),
          cut: block(1, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'filter', label: ['Strip Away', 'Half each step'] }),
          min: block(12, 0, { s: 3.6, h: 38, color: 'green', glyph: 'code', label: ['20-Line Repro', '200 ms'], tags: [{ text: 'deterministic', tone: 'green' }] }),
        },
        links: {
          bc: link('big', 'cut', ['big', 'cut']),
          cm: link('cut', 'min', ['cut', 'min']),
        },
        flows: [
          { route: ['bc', 'cm'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Binary search',
      chapter: 'technique',
      title: 'Use binary search everywhere',
      body: [
        'Linear reading dies at scale. Cut the search space in half every round: <code>git bisect</code> pinpoints the guilty commit out of 1,000 in 10 checks; log halving narrows a crashing pipeline; toggling feature flags splits suspect config.',
        'Ten bisections beat a hundred hunches.',
      ],
      metrics: { locate: '12 min', confidence: 'tested', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          hist: block(-12, 0, { s: 4.2, h: 42, color: 'blue', glyph: 'gitCommit', label: ['1,024 Commits', 'good → bad'] }),
          mid: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'split', label: ['git bisect', '10 steps max'], tags: [{ text: 'O(log n)', tone: 'green' }] }),
          guilt: block(12, 0, { s: 3.8, h: 42, color: 'yellow', glyph: 'target', label: ['Commit #418', 'exact culprit'] }),
        },
        links: {
          hm: link('hist', 'mid', ['hist', 'mid']),
          mg: link('mid', 'guilt', ['mid', 'guilt']),
        },
        flows: [
          { route: ['hm', 'mg'], kind: 'mine', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Stack traces',
      chapter: 'technique',
      title: 'Read real stack traces and error chains bottom-up',
      body: [
        'Skimming only the top wrapper (“Internal Server Error”) hides the crime scene. Read the <b>full chained stack trace bottom-up</b> to find the deepest <code>Caused by</code> frame inside <i>your</i> code, checking exact input values and line numbers.',
        'Verify the version deployed actually matches your local branch.',
      ],
      metrics: { locate: '12 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          top: block(-11, 0, { s: 3.6, h: 36, color: 'slab', glyph: 'window', label: ['HTTP 500', 'Wrapper'] }),
          mid: block(0, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'layers', label: ['ORM Pool', 'Caller'] }),
          root: block(11, 0, { s: 4.0, h: 46, color: 'green', glyph: 'target', label: ['Caused by:', 'null tenant_id'], tags: [{ text: 'read bottom-up', tone: 'green' }] }),
        },
        links: {
          tm: link('top', 'mid', ['top', 'mid'], { style: 'dashed' }),
          mr: link('mid', 'root', ['mid', 'root'], { label: 'root frame' }),
        },
        flows: [
          { route: ['tm', 'mr'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Flamegraphs',
      chapter: 'technique',
      title: 'Spot hot frames instantly with flamegraphs',
      body: [
        'Capture a <span class="term">flamegraph</span> (perf, pprof, py-spy): height is call-stack depth, <b>width is sample share</b>, sorted by name. DevTools flame charts put time on x. To see waits, use a wall-clock or off-CPU profile.',
        'Ignore tall narrow spikes — chase the wide flat plateau eating 65% of the request.',
      ],
      metrics: { locate: '10 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          prof: block(-12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'flame', label: ['Profiler', 'pprof / perf'] }),
          fg: block(2, 0, { s: 4.4, h: 46, color: 'orange', glyph: 'chartLine', label: ['Flamegraph', 'width = samples'], tags: [{ text: '65% regex', tone: 'amber' }] }),
          card: panel({ x: 2, y: 0, z: 0, dx: -135, dy: -225 }, 'How to Read a Flamegraph', [
            'Y-axis  = stack depth (caller → callee)',
            'X-axis  = sample share, sorted by name',
            '= Fix the widest leaf frame first',
          ]),
        },
        links: {
          pf: link('prof', 'fg', ['prof', 'fg']),
        },
        flows: [
          { route: ['pf'], kind: 'mine', rate: 2.0 },
        ],
      },
    },
    {
      short: 'OS & net tools',
      chapter: 'technique',
      title: 'Go one layer down: strace, tcpdump, curl -v, ss',
      body: [
        'When app logs lie or hang silently, ask the kernel what actually happened. <code>curl -w \'%{time_namelookup} %{time_appconnect}\'</code> shows DNS and TLS time, <code>ss -tnp</code> reveals exhausted sockets or stuck queues, <code>strace</code> prints syscalls and file errors (it slows the process: be brief in production), and <code>tcpdump</code> captures exact wire packets.',
        'The kernel never hallucinates.',
      ],
      callout: {
        kind: 'tip',
        text: 'One level below your abstraction usually settles an hour of guessing in 30 seconds.',
      },
      metrics: { locate: '8 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.6, h: 40, color: 'slab', glyph: 'server', label: ['Hung App', 'No logs'] }),
          kern: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'activity', label: ['OS Forensics', 'strace · ss'], tags: [{ text: 'ground truth', tone: 'green' }] }),
          net: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'network', label: ['Wire Tools', 'curl -w · pcap'] }),
        },
        links: {
          ak: link('app', 'kern', ['app', 'kern']),
          kn: link('kern', 'net', ['kern', 'net']),
        },
        flows: [
          { route: ['ak', 'kn'], kind: 'mine', rate: 2.0 },
        ],
      },
    },
    {
      short: 'DB forensics',
      chapter: 'technique',
      title: 'Database forensics: EXPLAIN ANALYZE and lock views',
      body: [
        'A “slow endpoint” is frequently one missing index or a stuck transaction. Run <code>EXPLAIN (ANALYZE, BUFFERS)</code> to compare estimated vs actual rows. <code>ANALYZE</code> runs the query for real: for a write, use <code>BEGIN; EXPLAIN ANALYZE …; ROLLBACK</code>.',
        'Check <code>pg_stat_activity</code> and lock-wait views before touching application code.',
      ],
      metrics: { locate: '8 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          api: block(-12, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'timer', label: ['Slow API', '4.2 s p95'] }),
          pg: db(0, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Postgres', tags: [{ text: 'Seq Scan', tone: 'amber' }] }),
          exp: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'search', label: ['EXPLAIN', 'ANALYZE'], tags: [{ text: 'buffers + locks', tone: 'green' }] }),
        },
        links: {
          ap: link('api', 'pg', ['api', 'pg']),
          pe: link('pg', 'exp', ['pg', 'exp'], { heads: 'both' }),
        },
        flows: [
          { route: ['ap'], kind: 'req', rate: 1.6 },
          { route: ['pe'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Write it down',
      chapter: 'technique',
      title: 'Rubber-duck hypotheses on paper before testing',
      body: [
        'Writing forces fuzzy hunches into crisp claims: <i>“If pool exhaustion causes the 502s, active connections will hit 50 right before each spike.”</i> That single sentence tells you the exact metric to check — and saves chasing comforting stories.',
        'A short scratchpad doubles as your incident timeline later.',
      ],
      metrics: { locate: '8 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'low' },
      scene: {
        entities: {
          note: block(-10, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'scroll', label: ['Hypothesis', 'Written first'], tags: [{ text: 'falsifiable', tone: 'green' }] }),
          chk: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Verify Metric', 'Confirm / Refute'] }),
        },
        links: {
          nc: link('note', 'chk', ['note', 'chk'], { label: 'test prediction' }),
        },
        flows: [
          { route: ['nc'], kind: 'req', rate: 1.6 },
        ],
      },
    },
    {
      short: 'One variable',
      chapter: 'problem',
      title: 'Avoid the correlated-change trap',
      body: [
        'Upgrade a library, tweak pool size, AND flip a timeout flag at the same time, and you learn <b>nothing</b> when the error vanishes — or worse, introduce a second bug that hides the first.',
        'Change <b>one variable per experiment</b>, record the result, and revert failed guesses immediately.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never leave speculative "just in case" tweaks behind after a failed hypothesis.',
      },
      metrics: { locate: '10 min', confidence: 'proven', defectEsc: 'caught', cognitiveLoad: 'small' },
      scene: {
        entities: {
          bad: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'split', label: ['3 Edits', 'At once'], heat: 0.7, tags: [{ text: 'zero learning', tone: 'red' }] }),
          good: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'target', label: ['1 Variable', 'Clear signal'], tags: [{ text: 'revert misses', tone: 'green' }] }),
        },
        links: {
          bg: link('bad', 'good', ['bad', 'good'], { label: 'isolate' }),
        },
        flows: [
          { route: ['bg'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Close the loop',
      chapter: 'solution',
      title: 'Log the root cause and lock in a regression test',
      body: [
        'The bug isn’t dead when prod turns green. Write the exact root cause in the commit/ticket, turn your minimal repro into a <b>permanent automated regression test</b>, and add the missing alert or invariant check that would have caught it in two minutes.',
        'Every hard bug should permanently sharpen the system.',
      ],
      changes: ['+ Root-cause note + regression test'],
      metrics: { locate: '8 min', confidence: 'proven', defectEsc: 'rare', cognitiveLoad: 'low' },
      scene: {
        entities: {
          fix: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Root Fix', 'Small diff'] }),
          tst: block(0, -5, { s: 3.6, h: 38, color: 'blue', glyph: 'listChecks', label: ['Regression', 'Test'] }),
          al: block(0, 5, { s: 3.6, h: 38, color: 'yellow', glyph: 'bell', label: ['Alert /', 'Invariant'] }),
          doc: db(12, 0, { r: 1.8, h: 38, glyph: 'book', label: 'RCA Note', tags: [{ text: 'team learns', tone: 'green' }] }),
        },
        links: {
          ft: link('fix', 'tst', ['fix', 'tst']),
          fa: link('fix', 'al', ['fix', 'al']),
          td: link('tst', 'doc', ['tst', 'doc']),
          ad: link('al', 'doc', ['al', 'doc']),
        },
        flows: [
          { route: ['ft', 'td'], kind: 'write', rate: 1.6 },
          { route: ['fa', 'ad'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Make it happen again.</b> A small example that fails lets you test each idea.</li><li><b>Narrow the search.</b> Halve the changes, read traces and inspect the system.</li><li><b>Test one idea.</b> Predict the result, change one thing and keep a test for the bug.</li></ul>", "Use this when quick fixes fail. A clear error with an obvious cause needs no full process."],
      metrics: { locate: '8 min', confidence: 'proven', defectEsc: 'rare', cognitiveLoad: 'low' },
      scene: {
        entities: {
          rep: block(-13, 0, { s: 3.5, h: 38, color: 'blue', glyph: 'replay', label: ['Minimal', 'Repro'] }),
          bis: block(-3, 0, { s: 3.5, h: 38, color: 'yellow', glyph: 'split', label: ['Bisect +', 'Forensics'] }),
          hyp: block(7, 0, { s: 3.5, h: 38, color: 'purple', glyph: 'bulb', label: ['1-Var', 'Proof'] }),
          tst: block(16, 0, { s: 3.3, h: 38, color: 'green', glyph: 'shield', label: ['Regression', 'Test'] }),
        },
        links: {
          a: link('rep', 'bis', ['rep', 'bis']),
          b: link('bis', 'hyp', ['bis', 'hyp']),
          c: link('hyp', 'tst', ['hyp', 'tst']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: Spec-Driven AI & Harnesses (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const specDrivenAi = lesson(
  'spec-driven-ai',
  'Spec-Driven AI & Harnesses',
  "How to tell a coding agent exactly what you want, check its work automatically and keep control of the design.",
  6,
  "intermediate",
  ['confidence', 'defectEsc', 'coupling', 'cognitiveLoad'],
  [
    ['req', 'spec / slice'],
    ['mine', 'agent loop'],
    ['res', 'green check'],
    ['poison', '70% trap'],
    ['write', 'repo rule'],
  ],
  [
    { text: "Why clear wishes matter more than typing and the 70% problem", step: 0 },
    { text: "How to write a spec before any code", step: 2 },
    { text: "How context, small slices and automatic checks help", step: 3 },
    { text: "How to run agents side by side and when not to use them", step: 7 },
    { text: "How to turn repeated mistakes into checks and keep design control", step: 9 },
  ],
  [
    {
      short: 'New scarcity',
      chapter: 'insight',
      title: "Writing code is fast, knowing what to build is hard",
      body: ["A coding agent writes 400 lines in 20 seconds. You ask it for a discount feature, and it guesses the rules.", "Can two discounts combine? What must never happen? Which cases matter to real users? The slow part is now saying clearly <b>what should exist</b>."],
      metrics: { confidence: 'low', defectEsc: 'high', coupling: 'tangled', cognitiveLoad: 'high' },
      scene: {
        entities: {
          int: block(-11, 0, { s: 4.0, h: 46, color: 'green', glyph: 'target', label: ['Clear Intent', 'Scarce!'], tags: [{ text: 'bottleneck', tone: 'amber' }] }),
          gen: block(11, 0, { s: 4.0, h: 40, color: 'purple', glyph: 'zap', label: ['Agent Code', 'Abundant'], tags: [{ text: 'near-free', tone: 'paper' }] }),
        },
        links: {
          ig: link('int', 'gen', ['int', 'gen'], { label: 'steers' }),
        },
        flows: [
          { route: ['ig'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: '70% trap',
      chapter: 'problem',
      title: "A fast demo hides the hard part",
      body: ["A vague request gives a working demo, <b>70%</b> done in 10 minutes. It looks great.", "The last 30% then breaks: sign-in rules, two users at once, retries, data changes and access for disabled users. Hidden guesses conflict with each other. This is the <span class=\"term\">70% trap</span>. Fixing tangled code takes longer than designing first."],
      callout: {
        kind: 'warn',
        text: "A fast demo is not ready for real users.",
      },
      metrics: { confidence: 'vibe', defectEsc: 'high', coupling: 'tight', cognitiveLoad: 'sprawl' },
      scene: {
        entities: {
          p1: block(-11, 0, { s: 3.6, h: 36, color: 'green', glyph: 'rocket', label: ['First 70%', '10 minutes'] }),
          p2: block(2, 0, { s: 4.2, h: 48, color: 'yellow', glyph: 'alert', label: ['Last 30%', 'Edge cases'], heat: 0.82, tags: [{ text: 'days of churn', tone: 'red' }] }),
          prod: block(13, 0, { s: 3.4, h: 38, color: 'slab', glyph: 'shield', label: ['Prod Bar', 'Hard wall'] }),
        },
        links: {
          ab: link('p1', 'p2', ['p1', 'p2']),
          bc: link('p2', 'prod', ['p2', 'prod'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ab'], kind: 'res', rate: 2.0 },
          { route: ['bc'], kind: 'poison', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Spec first',
      chapter: 'solution',
      title: "Write a short spec first",
      body: ["So decide before the agent writes. Make a short note with the goals, the things you will <b>not</b> do, and rules that must always hold.", "Add unusual cases and tests that show when you are done. This is <span class=\"term\">Spec-Driven Development</span>. A clear 25-line spec removes 80% of the agent's made-up details and rework."],
      changes: ['+ Spec + acceptance criteria first'],
      metrics: { confidence: 'high', defectEsc: 'low', coupling: 'loose', cognitiveLoad: 'small' },
      scene: {
        entities: {
          sp: block(-12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'scroll', label: ['25-Line Spec', 'Before code'], tags: [{ text: 'invariants', tone: 'green' }] }),
          ag: block(2, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'bot', label: ['Agent', 'Implements'] }),
          tst: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'check', label: ['Accept Tests', 'Pass'] }),
          card: panel({ x: 2, y: 0, z: 0, dx: -135, dy: -225 }, 'Mini-Spec Checklist', [
            'Goals & Non-Goals',
            'Data invariants & auth rules',
            'Failure / retry edge cases',
            '= Executable acceptance tests',
          ]),
        },
        links: {
          sa: link('sp', 'ag', ['sp', 'ag']),
          at: link('ag', 'tst', ['ag', 'tst']),
        },
        flows: [
          { route: ['sa', 'at'], kind: 'res', rate: 1.8, tag: 'SPEC' },
        ],
      },
    },
    {
      short: 'Context pack',
      chapter: 'technique',
      title: "Give the agent only what it needs",
      body: ["Give the agent the whole code base and it may copy an old, outdated pattern.", "Instead, give it a short list of project rules: style, commands and calls it must not use. Add a small map of the design and the 2–5 files that matter. This input is its <span class=\"term\">context</span>. Write it like a note to a new colleague."],
      metrics: { confidence: 'high', defectEsc: 'low', coupling: 'loose', cognitiveLoad: 'small' },
      scene: {
        entities: {
          rules: db(-12, -5, { r: 1.7, h: 34, glyph: 'book', label: 'Repo Rules' }),
          files: db(-12, 5, { r: 1.7, h: 34, glyph: 'file', label: '3 Target Files' }),
          ag: block(4, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Focused Agent', 'Zero noise'], tags: [{ text: 'clean match', tone: 'green' }] }),
        },
        links: {
          ra: link('rules', 'ag', ['rules', 'ag']),
          fa: link('files', 'ag', ['files', 'ag']),
        },
        flows: [
          { route: ['ra', 'fa'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Vertical slice',
      chapter: 'technique',
      title: "Build one small working piece at a time",
      body: ["One huge request gives one huge change that nobody can check.", "Ask for one thin piece that works from end to end: one server route, one data change, one screen state and one test. This is a <span class=\"term\">vertical slice</span>. Save it when its tests pass, then start the next. Small changes are easy to undo."],
      metrics: { confidence: 'tested', defectEsc: 'rare', coupling: 'loose', cognitiveLoad: '1 file' },
      scene: {
        entities: {
          s1: block(-12, 0, { s: 3.4, h: 38, color: 'green', glyph: 'check', label: ['Slice 1', 'DB + Test'] }),
          s2: block(0, 0, { s: 3.4, h: 38, color: 'green', glyph: 'check', label: ['Slice 2', 'API + Test'] }),
          s3: block(12, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'play', label: ['Slice 3', 'UI + E2E'] }),
        },
        links: {
          ab: link('s1', 's2', ['s1', 's2'], { label: 'commit' }),
          bc: link('s2', 's3', ['s2', 's3'], { label: 'commit' }),
        },
        flows: [
          { route: ['ab', 'bc'], kind: 'res', rate: 2.0, tag: 'SPEC' },
        ],
      },
    },
    {
      short: 'Feedback loop',
      chapter: 'solution',
      title: "Let the computer check the agent",
      body: ["An agent says \"it works\". It cannot know this without proof.", "Connect fast checks to its work: a type checker, a code style checker and tests. When one fails, the error goes back to the agent, and it fixes it. This set of checks is the <span class=\"term\">harness</span>."],
      changes: ['+ Auto typecheck, lint & test harness'],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'loose', cognitiveLoad: 'low' },
      scene: {
        entities: {
          ag: block(-10, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', 'Edit code'] }),
          har: block(6, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['Harness', 'tsc · lint · test'], tags: [{ text: '< 5s loop', tone: 'green' }] }),
        },
        links: {
          ah: link('ag', 'har', ['ag', 'har'], { label: 'run checks' }),
          ha: link('har', 'ag', ['har', 'ag'], { style: 'dashed', label: 'exact errors' }),
        },
        flows: [
          { route: ['ah'], kind: 'mine', rate: 2.0 },
          { route: ['ha'], kind: 'ping', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Junior partner',
      chapter: 'insight',
      title: "Treat the agent like a fast new colleague",
      body: ["You would not give a new colleague a vague task and merge without reading.", "Give clear specs, a narrow task and points where it must stop. Read its diff. Agents are good at repeated code, data moves, test setup and simple cleanup. You judge trade-offs, security and subtle business rules."],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'loose', cognitiveLoad: 'low' },
      scene: {
        entities: {
          sr: block(-10, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'userCheck', label: ['Engineer', 'Spec & review'], tags: [{ text: 'owns outcome', tone: 'green' }] }),
          jr: block(10, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'bot', label: ['Agent', 'Fast execution'] }),
        },
        links: {
          sj: link('sr', 'jr', ['sr', 'jr'], { label: 'plan / guard', heads: 'both' }),
        },
        flows: [
          { route: ['sj'], kind: 'req', rate: 1.6, bounce: true },
        ],
      },
    },
    {
      short: 'Worktrees',
      chapter: 'technique',
      title: "Separate parallel agents and limit them",
      body: ["Three agents edit the same branch, and their changes collide.", "Give each task its own branch or <span class=\"term\">git worktree</span>, a separate folder with its own copy. Do not start more agents than you can review carefully. Only reviewed work counts, not the number of open windows."],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'isolated', cognitiveLoad: 'contained' },
      scene: {
        entities: {
          main: db(-13, 0, { r: 1.8, h: 38, glyph: 'gitBranch', label: 'main repo' }),
          w1: block(2, -6, { s: 3.4, h: 36, color: 'green', glyph: 'code', label: ['Worktree A', 'auth slice'] }),
          w2: block(2, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'code', label: ['Worktree B', 'billing slice'] }),
          rev: block(13, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'eye', label: ['Human', 'Review Cap'] }),
        },
        links: {
          m1: link('main', 'w1', ['main', 'w1']),
          m2: link('main', 'w2', ['main', 'w2']),
          r1: link('w1', 'rev', ['w1', 'rev']),
          r2: link('w2', 'rev', ['w2', 'rev']),
        },
        flows: [
          { route: ['m1', 'r1'], kind: 'mine', rate: 1.4 },
          { route: ['m2', 'r2'], kind: 'mine', rate: 1.4 },
        ],
      },
    },
    {
      short: 'When NOT to',
      chapter: 'tradeoff',
      title: "Know when not to use an agent",
      body: ["Some work has too many unknowns to hand over.", "Do it yourself for unclear design choices, hard problems with many things running at once, and new security encryption. Do the same before you delete database structures, which you cannot undo, or for a bug you cannot yet reproduce."],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'isolated', cognitiveLoad: 'contained' },
      scene: {
        entities: {
          ok: block(-10, 0, { s: 3.8, h: 40, color: 'green', glyph: 'check', label: ['Delegate', 'Tests · CRUD'] }),
          no: block(10, 0, { s: 3.8, h: 44, color: 'orange', glyph: 'ban', label: ['Human First', 'Auth · Concurrency'], tags: [{ text: 'high ambiguity', tone: 'amber' }] }),
        },
        links: {
          sep: link('ok', 'no', ['ok', 'no'], { style: 'dashed' }),
        },
        flows: [
          { route: ['sep'], kind: 'ping', rate: 0.9 },
        ],
      },
    },
    {
      short: 'Repo harnesses',
      chapter: 'technique',
      title: "Turn repeated mistakes into checks",
      body: ["The agent forgets the customer ID in a query for the second time. Telling it again in chat does not last.", "Write an automatic rule that fails when this happens. It can be a <span class=\"term\">lint rule</span>, a check on the code's text, or a test in your build system. Then the mistake cannot return."],
      changes: ['+ Repeat mistakes → permanent lint rules'],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'loose', cognitiveLoad: 'low' },
      scene: {
        entities: {
          err: block(-11, 0, { s: 3.6, h: 38, color: 'yellow', glyph: 'bug', label: ['Repeat Bug', 'seen 2×'] }),
          lint: block(1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'hammer', label: ['Custom Rule', 'ESLint / Test'] }),
          ci: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'shield', label: ['CI Gate', 'Never again'] }),
        },
        links: {
          el: link('err', 'lint', ['err', 'lint']),
          lc: link('lint', 'ci', ['lint', 'ci']),
        },
        flows: [
          { route: ['el', 'lc'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Own shape',
      chapter: 'solution',
      title: "Keep the design in human hands",
      body: ["An agent tries to make today's file pass. It does not keep a system of 200 files clear for next year.", "You decide where the parts divide, how data is shaped, which calls others use and which safety rules hold. Agents fill in the work inside those <span class=\"term\">boundaries</span>."],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'deep', cognitiveLoad: 'low' },
      scene: {
        entities: {
          z: zone(-14, 14, -7, 7, 'HUMAN-OWNED SEAMS & SCHEMAS'),
          m1: block(-8, 0, { s: 3.6, h: 40, color: 'green', glyph: 'box', label: ['Module A', 'clean API'] }),
          m2: block(8, 0, { s: 3.6, h: 40, color: 'green', glyph: 'box', label: ['Module B', 'agent body'] }),
        },
        links: {
          ab: link('m1', 'm2', ['m1', 'm2'], { label: 'typed contract' }),
        },
        flows: [
          { route: ['ab'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Spec first.</b> Write goals, limits and tests before any code.</li><li><b>Small and checked.</b> Build thin slices, and let automatic checks report errors.</li><li><b>Own the design.</b> Review each diff and turn repeated mistakes into rules.</li></ul>", "Use this for features you hand to an agent. A one-line change needs no written spec."],
      metrics: { confidence: 'proven', defectEsc: 'rare', coupling: 'deep', cognitiveLoad: 'low' },
      scene: {
        entities: {
          sp: block(-13, 0, { s: 3.4, h: 38, color: 'green', glyph: 'scroll', label: ['1. Spec', 'invariants'] }),
          sl: block(-3, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'layers', label: ['2. Slice', 'worktree'] }),
          ha: block(7, 0, { s: 3.4, h: 38, color: 'purple', glyph: 'shield', label: ['3. Harness', 'auto checks'] }),
          hu: block(16, 0, { s: 3.2, h: 38, color: 'orange', glyph: 'userCheck', label: ['4. Own', 'seams'] }),
          pipe: panel({}, 'Spec-Driven AI Loop', [], {
            corner: 'tr',
            icon: 'scroll',
            chart: 'pipeline',
            stages: [
              { label: 'Spec', value: '25 lines', sub: 'invariants', tone: 'blue' },
              { label: 'Test', value: 'Red', sub: 'accept crit', tone: 'amber' },
              { label: 'Build', value: 'Slice', sub: 'worktree', tone: 'violet' },
              { label: 'Verify', value: 'Green', sub: 'CI + human', tone: 'green' },
            ],
          }),
        },
        links: {
          a: link('sp', 'sl', ['sp', 'sl']),
          b: link('sl', 'ha', ['sl', 'ha']),
          c: link('ha', 'hu', ['ha', 'hu']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0, tag: 'SPEC' },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: Code Review & Catching AI Bugs (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const catchingAiSlop = lesson(
  'catching-ai-slop',
  'Code Review & Catching AI Bugs',
  "How to review AI-written code and find the errors that look correct but break security, data or tests.",
  6,
  "intermediate",
  ['defectEsc', 'confidence', 'cognitiveLoad', 'coupling'],
  [
    ['req', 'PR diff'],
    ['poison', 'subtle AI bug'],
    ['res', 'verified merge'],
    ['mine', 'security / perf scan'],
    ['ping', 'review question'],
  ],
  [
    { text: "Why you own each line and why large changes get poor review", step: 0 },
    { text: "How to find invented calls, access holes and timing bugs", step: 2 },
    { text: "How to find slow loops, hidden errors and fake tests", step: 5 },
    { text: "How to spot needless layers and unsafe new packages", step: 8 },
    { text: "A short review order based on risk", step: 10 },
  ],
  [
    {
      short: 'Ownership',
      chapter: 'insight',
      title: "Do not merge code you cannot explain",
      body: ["An agent writes a clever block for your payment code. It passes, and you merge it. At 3 AM it fails, and you cannot explain it.", "Your name is on the change. Review means checking that the rules still hold, not only that the code looks tidy."],
      callout: {
        kind: 'insight',
        text: "The AI writes a draft. You own each line, test and failure.",
      },
      metrics: { defectEsc: 'high', confidence: 'vibe', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          ai: block(-12, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'bot', label: ['AI Draft', '800 lines'] }),
          own: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'userCheck', label: ['Author Gate', 'Can explain?'], tags: [{ text: 'owns pager', tone: 'green' }] }),
          main: db(12, 0, { r: 1.8, h: 38, glyph: 'gitPull', label: 'main branch' }),
        },
        links: {
          ao: link('ai', 'own', ['ai', 'own']),
          om: link('own', 'main', ['own', 'main'], { label: 'verified' }),
        },
        flows: [
          { route: ['ao'], kind: 'req', rate: 1.8 },
          { route: ['om'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Review flood',
      chapter: 'problem',
      title: "Large changes get approved without real reading",
      body: ["You send a teammate 1,500 new lines. They scroll, grow tired and click \"approve\".", "Above about 400 lines, reviewers find far fewer problems. This empty approval is called a <span class=\"term\">rubber stamp</span>. Split the work into small changes, and attach proof that you tested each one."],
      metrics: { defectEsc: 'high prod', confidence: 'low', cognitiveLoad: 'extreme', coupling: 'tight' },
      scene: {
        entities: {
          pr: block(-11, 0, { s: 4.4, h: 48, color: 'yellow', glyph: 'scroll', label: ['1,500-Line PR', 'Rubber stamp'], heat: 0.78, tags: [{ text: 'LGTM blind', tone: 'red' }] }),
          rev: block(9, 0, { s: 4.0, h: 42, color: 'slab', glyph: 'eyeOff', label: ['Reviewer', 'Fatigued'] }),
          mtx: panel({}, 'AI PR Risk Matrix', [], {
            corner: 'tr',
            icon: 'shield',
            chart: 'matrix',
            cols: ['Blast', 'Check', 'Gate'],
            rows: [
              { label: 'Auth/BOLA', cells: [{ text: 'Data leak', tone: 'bad' }, { text: 'Owner check', tone: 'warn' }, { text: 'Neg CI test', tone: 'good' }] },
              { label: 'Races', cells: [{ text: 'Corruption', tone: 'bad' }, { text: 'Locks/CAS', tone: 'warn' }, { text: 'Txn review', tone: 'good' }] },
              { label: 'N+1/RAM', cells: [{ text: 'Slow / OOM', tone: 'warn' }, { text: 'EXPLAIN', tone: 'info' }, { text: 'Query cap', tone: 'good' }] },
              { label: 'UI copy', cells: [{ text: 'Low', tone: 'good' }, { text: 'Visual diff', tone: 'info' }, { text: 'Auto lint', tone: 'good' }] },
            ],
          }),
        },
        links: {
          pr: link('pr', 'rev', ['pr', 'rev']),
        },
        flows: [
          { route: ['pr'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Fake APIs',
      chapter: 'problem',
      title: "Check that each call really exists and behaves",
      body: ["The code compiles, so it looks right. But the agent can invent an option or use an old way of calling a library.", "It can also mix units, such as seconds and milliseconds. These are <span class=\"term\">hallucinations</span>: confident details that are false. When a call looks unfamiliar, read the official documents and check the installed version."],
      metrics: { defectEsc: 'prod', confidence: 'low', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          call: block(-10, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'code', label: ['timeout: 30', 'sec or ms?'], heat: 0.7 }),
          doc: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'book', label: ['Pinned Docs', 'Verify signature'], tags: [{ text: 'real API', tone: 'green' }] }),
        },
        links: {
          cd: link('call', 'doc', ['call', 'doc'], { style: 'dashed', label: 'check exact unit' }),
        },
        flows: [
          { route: ['cd'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Auth / BOLA',
      chapter: 'problem',
      title: "Check that users see only their own data",
      body: ["The code checks that a user is signed in. It does not check that invoice <code>99</code> belongs to them.", "So any signed-in customer can read it. This hole is <span class=\"term\">BOLA</span>, broken object level authorization: nobody checks who owns the record. Follow each input from the request to the database."],
      metrics: { defectEsc: 'prod', confidence: 'low', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          req: device(-13, 0, { label: 'tenant A', tags: [{ text: 'GET /inv/99', tone: 'red' }] }),
          api: block(-1, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'shield', label: ['Missing Check', 'no tenant_id'], heat: 0.8 }),
          dbi: db(12, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Tenant B Row', heat: 0.85 }),
        },
        links: {
          ra: link('req', 'api', ['req', 'api']),
          ad: link('api', 'dbi', ['api', 'dbi'], { label: 'leaked!' }),
        },
        flows: [
          { route: ['ra', 'ad'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Races',
      chapter: 'problem',
      title: "Two clicks at once can spend money twice",
      body: ["The code reads a balance, sees at least 50 and subtracts 50. Two clicks can both pass the check.", "The tests run one request at a time and pass. This is a <span class=\"term\">race condition</span>. Look for a check followed by a separate write. Use a row lock or one conditional update."],
      metrics: { defectEsc: 'prod', confidence: 'low', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          r1: device(-13, -5, { label: 'req 1 (-50)' }),
          r2: device(-13, 5, { label: 'req 2 (-50)' }),
          row: db(6, 0, { r: 2.1, h: 44, glyph: 'lock', label: 'balance = 50', heat: 0.8, tags: [{ text: 'double spend', tone: 'red' }] }),
        },
        links: {
          l1: link('r1', 'row', ['r1', 'row'], { label: 'reads 50' }),
          l2: link('r2', 'row', ['r2', 'row'], { label: 'reads 50!' }),
        },
        flows: [
          { route: ['l1'], kind: 'poison', rate: 1.8 },
          { route: ['l2'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: 'N+1 & RAM',
      chapter: 'problem',
      title: "Test data hides slow loops and huge loads",
      body: ["With 5 rows on your machine, all is fast. In production there are 50,000.", "A loop that asks the database once per user makes 50,000 trips. This is the <span class=\"term\">N+1 problem</span>. A query with no <code>LIMIT</code> can fill all memory. Question each query inside a loop and each fetch without pages."],
      metrics: { defectEsc: 'prod', confidence: 'low', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          loop: block(-11, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'replay', label: ['for (user)', '50,000 queries'], heat: 0.82 }),
          pg: db(10, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Primary DB', heat: 0.85, tags: [{ text: 'N+1 / OOM', tone: 'red' }] }),
        },
        links: {
          lp: link('loop', 'pg', ['loop', 'pg'], { label: 'serial round-trips' }),
        },
        flows: [
          { route: ['lp'], kind: 'poison', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Silent catch',
      chapter: 'problem',
      title: "Hidden errors keep alerts silent",
      body: ["To make a test pass, the agent wraps code in <code>catch { return [] }</code>. The database fails, and users see an empty screen.", "No alert fires, because the error was <span class=\"term\">swallowed</span>: caught and thrown away. An error must fail loudly, or use a planned backup that is logged."],
      metrics: { defectEsc: 'prod', confidence: 'vibe', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          err: block(-11, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'alert', label: ['DB Error', '503 Timeout'], heat: 0.75 }),
          cat: block(1, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'eyeOff', label: ['catch {}', 'return []'], heat: 0.72, tags: [{ text: 'hides outage', tone: 'red' }] }),
          ui: device(13, 0, { label: 'shows 0 orders' }),
        },
        links: {
          ec: link('err', 'cat', ['err', 'cat']),
          cu: link('cat', 'ui', ['cat', 'ui'], { label: 'fake 200 OK' }),
        },
        flows: [
          { route: ['ec', 'cu'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Fake tests',
      chapter: 'problem',
      title: "Check that the tests can really fail",
      body: ["The agent writes 20 tests, and all pass. They replace the tested function with a fake, or only check that a fake was called.", "They prove nothing. Read the tests first and ask: would this fail if the logic broke?"],
      callout: {
        kind: 'warn',
        text: "Imagine one <code>if</code> reversed. If all tests still pass, the tests are only decoration.",
      },
      metrics: { defectEsc: 'high', confidence: 'vibe', cognitiveLoad: 'high', coupling: 'tight' },
      scene: {
        entities: {
          t: block(-10, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'flask', label: ['Mock Test', 'Asserts mock'], heat: 0.7, tags: [{ text: 'always green', tone: 'red' }] }),
          real: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'listChecks', label: ['Behavior Test', 'Real contract'], tags: [{ text: 'catches bugs', tone: 'green' }] }),
        },
        links: {
          tr: link('t', 'real', ['t', 'real'], { style: 'dashed', label: 'upgrade assertion' }),
        },
        flows: [
          { route: ['tr'], kind: 'mine', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Bloat layers',
      chapter: 'problem',
      title: "Remove layers that nobody asked for",
      body: ["You ask for one spreadsheet export. The agent builds a general export system across four new files.", "This is <span class=\"term\">over-abstraction</span>: flexible layers for a need that may never come. Delete unused options. Remove an interface that has only one user. Keep the change as small as the problem."],
      metrics: { defectEsc: 'caught', confidence: 'tested', cognitiveLoad: 'high', coupling: 'tangled' },
      scene: {
        entities: {
          f1: block(-11, 0, { s: 3.4, h: 36, color: 'slab', glyph: 'layers', label: ['Factory', '1 caller'] }),
          f2: block(-1, 0, { s: 3.4, h: 36, color: 'slab', glyph: 'layers', label: ['Adapter', 'pass-through'] }),
          f3: block(10, 0, { s: 3.8, h: 42, color: 'green', glyph: 'code', label: ['1 Function', '25 lines'], tags: [{ text: 'prefer simple', tone: 'green' }] }),
        },
        links: {
          ab: link('f1', 'f2', ['f1', 'f2'], { style: 'dashed' }),
          bc: link('f2', 'f3', ['f2', 'f3'], { label: 'collapse' }),
        },
        flows: [
          { route: ['ab', 'bc'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Supply chain',
      chapter: 'problem',
      title: "Check each new package and security setting",
      body: ["The agent adds a package with a name that looks familiar. It does not exist, or an attacker published a lookalike.", "This trick is <span class=\"term\">slopsquatting</span>. Check the exact name, maintainer, license and size. Also look for allow-all web access rules, turned-off certificate checks and passwords in logs."],
      metrics: { defectEsc: 'caught', confidence: 'tested', cognitiveLoad: 'contained', coupling: 'loose' },
      scene: {
        entities: {
          dep: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'package', label: ['New Package', 'Verify author'], tags: [{ text: 'slopsquat?', tone: 'amber' }] }),
          sec: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'lock', label: ['Lockfile &', 'Secret Scan'], tags: [{ text: 'CI gated', tone: 'green' }] }),
        },
        links: {
          ds: link('dep', 'sec', ['dep', 'sec']),
        },
        flows: [
          { route: ['ds'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Checklist',
      chapter: 'solution',
      title: "Review the riskiest things first",
      body: ["Reading from the first line to the last spends your attention on small things.", "Use this order instead. Read the goal of the change. Check that the tests are real. Follow access and data rules. Look for timing bugs, slow loops and hidden errors. Check new packages. Then remove extra code."],
      changes: ['+ Risk-tiered code review checklist'],
      metrics: { defectEsc: 'rare', confidence: 'proven', cognitiveLoad: 'low', coupling: 'loose' },
      scene: {
        entities: {
          chk: panel({ x: 0, y: 0, z: 0, dx: -140, dy: -225 }, '6-Point AI Diff Audit', [
            '1. Real APIs & units match docs',
            '2. Auth / tenant_id on every read/write',
            '3. Atomic updates, no N+1 / OOM',
            '4. Errors fail loud, no fake catch',
            '5. Tests assert behavior, not mocks',
            '= 6. Delete unused abstractions',
          ]),
          ok: block(0, 2, { s: 4.2, h: 44, color: 'green', glyph: 'check', label: ['High-Signal', 'Review'], tags: [{ text: 'risk first', tone: 'green' }] }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Own it.</b> Merge only small changes that you can explain.</li><li><b>Hunt the hidden bugs.</b> Check access, races, slow loops, swallowed errors and fake tests.</li><li><b>Trust nothing new.</b> Verify calls in the documents and check each added package.</li></ul>", "Use this for each AI-assisted change. Spend the most time on money, access and data."],
      metrics: { defectEsc: 'rare', confidence: 'proven', cognitiveLoad: 'low', coupling: 'loose' },
      scene: {
        entities: {
          pr: block(-13, 0, { s: 3.4, h: 38, color: 'purple', glyph: 'gitPull', label: ['Small PR', '< 400 lines'] }),
          sc: block(-2, 0, { s: 3.8, h: 42, color: 'yellow', glyph: 'scan', label: ['Hunt Slop', 'Auth · Races'] }),
          ts: block(8, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'flask', label: ['Real Tests', 'No fake mocks'] }),
          ok: block(17, 0, { s: 3.2, h: 38, color: 'green', glyph: 'check', label: ['Owned', 'Merge'] }),
        },
        links: {
          a: link('pr', 'sc', ['pr', 'sc']),
          b: link('sc', 'ts', ['sc', 'ts']),
          c: link('ts', 'ok', ['ts', 'ok']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: Deliberate Practice & Edge (6m, beginner, 12 steps)
// ---------------------------------------------------------------------------
const avoidingSkillDecay = lesson(
  'avoiding-skill-decay',
  'Deliberate Practice & Edge',
  "How to keep your own engineering skills while you use AI tools, with a few small habits each week.",
  6,
  "beginner",
  ['skillRetention', 'confidence', 'cognitiveLoad', 'alignment'],
  [
    ['req', 'practice rep'],
    ['res', 'compounding skill'],
    ['poison', 'offloading atrophy'],
    ['mine', 'deep reading'],
    ['ping', 'self-test'],
  ],
  [
    { text: "Why skills fade and why understanding is not mastery", step: 0 },
    { text: "How explaining and hands-on practice help", step: 2 },
    { text: "What to read and what to let AI look up", step: 4 },
    { text: "How to build judgment, debugging time and core ideas", step: 6 },
    { text: "How to ignore hype and build lasting skills", step: 9 },
  ],
  [
    {
      short: 'Skill decay',
      chapter: 'problem',
      title: "Asking AI every time weakens your skills",
      body: ["A query is tricky, so you ask the AI at once. You save five minutes. You do this for months.", "Then the AI gives a wrong answer, and you cannot see it. You skipped the practice that builds a sense for errors. This loss is <span class=\"term\">skill decay</span>."],
      metrics: { skillRetention: 'decay', confidence: 'low', cognitiveLoad: 'high', alignment: 'drift' },
      scene: {
        entities: {
          eng: block(-10, 0, { s: 3.8, h: 40, color: 'slab', glyph: 'user', label: ['Engineer', 'Auto-accept'], heat: 0.65, tags: [{ text: 'zero reps', tone: 'red' }] }),
          ai: block(10, 0, { s: 4.2, h: 48, color: 'purple', glyph: 'bot', label: ['Agent', 'Does thinking'] }),
          curve: panel({}, 'Offloading vs Deliberate Edge', [], {
            corner: 'tr',
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0,
            maxX: 12,
            minY: 0,
            maxY: 100,
            xMinLabel: 'Mo 1',
            xMaxLabel: 'Mo 12',
            yMinLabel: 'low',
            yMaxLabel: 'high',
            threshold: 38,
            thresholdLabel: 'debug floor',
            series: [
              { label: 'Deliberate edge', tone: 'green', points: [[0, 42], [3, 55], [6, 68], [9, 80], [12, 92]] },
              { label: 'Blind offload', tone: 'red', dashed: true, points: [[0, 42], [3, 39], [6, 30], [9, 22], [12, 16]] },
            ],
          }),
        },
        links: {
          ea: link('eng', 'ai', ['eng', 'ai'], { label: 'offload everything' }),
        },
        flows: [
          { route: ['ea'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Fluency trap',
      chapter: 'problem',
      title: "Understanding an answer is not knowing it",
      body: ["You read a clean cache design and think, \"I get it.\" Close the window and try to write it yourself. Gaps appear.", "Your brain mixes up <b>recognizing</b> an answer with <b>remembering</b> it. This false feeling is the <span class=\"term\">illusion of mastery</span>."],
      callout: {
        kind: 'warn',
        text: "Understanding is only step one. You must also be able to find problems without help.",
      },
      metrics: { skillRetention: 'atrophy', confidence: 'vibe', cognitiveLoad: 'high', alignment: 'drift' },
      scene: {
        entities: {
          read: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'eye', label: ['Read Diff', 'Feels easy'] }),
          build: block(10, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'code', label: ['Blank Page', 'Real test'], tags: [{ text: 'gaps appear', tone: 'amber' }] }),
        },
        links: {
          rb: link('read', 'build', ['read', 'build'], { style: 'dashed', label: 'close tool' }),
        },
        flows: [
          { route: ['rb'], kind: 'ping', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Explain-back',
      chapter: 'solution',
      title: "Explain the design without any help",
      body: ["How do you know that you understand a change? Close the chat and take a blank sheet.", "Draw how the data moves. Say aloud what can fail worst. This is the <span class=\"term\">explain-back test</span>. The place where you say \"then something happens\" is what you must study."],
      changes: ['+ Closed-tool explain-back habit'],
      metrics: { skillRetention: 'high', confidence: 'tested', cognitiveLoad: 'small', alignment: 'clear' },
      scene: {
        entities: {
          off: block(-10, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'scroll', label: ['Blank Page', 'Draw flow'] }),
          ok: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Teach It', 'Spot blind spots'], tags: [{ text: 'real mastery', tone: 'green' }] }),
        },
        links: {
          oo: link('off', 'ok', ['off', 'ok'], { label: 'no tool open' }),
        },
        flows: [
          { route: ['oo'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Friction',
      chapter: 'technique',
      title: "Practice by hand once a week",
      body: ["Athletes lose strength without training. So do you.", "Once a week, turn off code suggestions for an hour. Build a small thing by hand, such as a cache, a retry loop or a database query. This chosen difficulty is <span class=\"term\">deliberate friction</span>. It makes you meet the unusual cases yourself."],
      metrics: { skillRetention: 'sharp', confidence: 'tested', cognitiveLoad: 'small', alignment: 'clear' },
      scene: {
        entities: {
          raw: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'hammer', label: ['1h Solo Lab', 'No autocomplete'], tags: [{ text: 'deliberate rep', tone: 'green' }] }),
          edge: block(10, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'trendingUp', label: ['Sharper', 'Instincts'] }),
        },
        links: {
          re: link('raw', 'edge', ['raw', 'edge']),
        },
        flows: [
          { route: ['re'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Primary text',
      chapter: 'technique',
      title: "Read real code and failure reports",
      body: ["A summary drops the messy details that taught the author the lesson.", "So each week, read one original source: a report on a real outage, a design proposal or an open-source module. These are <span class=\"term\">primary sources</span>. Notice how experienced teams handle retries, locks and trade-offs."],
      metrics: { skillRetention: 'sharp', confidence: 'high', cognitiveLoad: 'small', alignment: 'clear' },
      scene: {
        entities: {
          src: db(-11, -5, { r: 1.7, h: 36, glyph: 'code', label: 'Real Source' }),
          pm: db(-11, 5, { r: 1.7, h: 36, glyph: 'scroll', label: 'Postmortems' }),
          br: block(6, 0, { s: 4.2, h: 46, color: 'green', glyph: 'book', label: ['Firsthand', 'Models'], tags: [{ text: 'rich context', tone: 'green' }] }),
        },
        links: {
          sb: link('src', 'br', ['src', 'br']),
          pb: link('pm', 'br', ['pm', 'br']),
        },
        flows: [
          { route: ['sb', 'pb'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Sparring AI',
      chapter: 'technique',
      title: "Let AI look things up, not think for you",
      body: ["Looking up an option's name teaches little. Let AI do that, and repeated setup code too.", "Keep the thinking. Write your own design or guess first. Then ask AI to attack it: find three ways it can fail or a simpler choice. This is <span class=\"term\">critique</span>."],
      callout: {
        kind: 'tip',
        text: "Use AI as a strict reviewer, not as the author.",
      },
      metrics: { skillRetention: 'compounding', confidence: 'proven', cognitiveLoad: 'low', alignment: 'clear' },
      scene: {
        entities: {
          you: block(-11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'bulb', label: ['Your Draft', 'Design first'] }),
          ai: block(10, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'scale', label: ['Sparring AI', 'Poke holes'], tags: [{ text: 'devil advocate', tone: 'violet' }] }),
        },
        links: {
          ya: link('you', 'ai', ['you', 'ai'], { heads: 'both', label: 'critique me' }),
        },
        flows: [
          { route: ['ya'], kind: 'ping', rate: 1.6, bounce: true },
        ],
      },
    },
    {
      short: 'Taste',
      chapter: 'insight',
      title: "Keep notes on your design choices",
      body: ["Which design will still work after the next change? No search result answers that for your system.", "Write short notes: \"We picked X over Y because Z, and this hurt six months later.\" Over time you gain <span class=\"term\">taste</span>, a sense for good design. Real results teach it fastest."],
      metrics: { skillRetention: 'compounding', confidence: 'proven', cognitiveLoad: 'low', alignment: 'shared' },
      scene: {
        entities: {
          dec: block(-10, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'gitBranch', label: ['Choice X vs Y', 'Record why'] }),
          log: db(10, 0, { r: 1.9, h: 40, glyph: 'bookmark', label: 'Taste Log', tags: [{ text: '6-mo check', tone: 'green' }] }),
        },
        links: {
          dl: link('dec', 'log', ['dec', 'log']),
        },
        flows: [
          { route: ['dl'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: '20-min solo',
      chapter: 'solution',
      title: "Try alone for 20 minutes before asking",
      body: ["A hard bug appears. Do not paste it into an agent at once.", "Set a <b>20-minute timer</b>. Read the logs, look at the system state and write one guess about the cause. This limit is a <span class=\"term\">timebox</span>. If you then ask, your question is sharper, and you catch wrong answers."],
      metrics: { skillRetention: 'sharp', confidence: 'proven', cognitiveLoad: 'low', alignment: 'clear' },
      scene: {
        entities: {
          tm: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'timer', label: ['20m Solo', 'Form theory'], tags: [{ text: 'deep focus', tone: 'green' }] }),
          ai: block(10, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'bot', label: ['Ask Smarter', 'Validate theory'] }),
        },
        links: {
          ta: link('tm', 'ai', ['tm', 'ai'], { label: 'after timer' }),
        },
        flows: [
          { route: ['ta'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Mental models',
      chapter: 'insight',
      title: "Study ideas that last",
      body: ["Frameworks change every two years. The basic limits of computers change slowly.", "So spend study time on queues, caches, locks, slowing overloaded senders, agreement between servers, failure isolation and data design. These <span class=\"term\">mental models</span>, ways to picture how things work, apply in every language."],
      metrics: { skillRetention: 'compounding', confidence: 'proven', cognitiveLoad: 'low', alignment: 'clear' },
      scene: {
        entities: {
          syn: block(-11, 0, { s: 3.4, h: 34, color: 'slab', glyph: 'code', label: ['Syntax Trivia', 'decays fast'] }),
          mod: block(9, 0, { s: 4.4, h: 48, color: 'green', glyph: 'layers', label: ['Fundamentals', 'queues · locks'], tags: [{ text: 'lasts decades', tone: 'green' }] }),
        },
        links: {
          sm: link('syn', 'mod', ['syn', 'mod'], { label: 'invest here' }),
        },
        flows: [
          { route: ['sm'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Ignore hype',
      chapter: 'tradeoff',
      title: "Do not chase every new AI tool",
      body: ["A new tool appears each week, with loud promises. Trying all of them takes your focus.", "Adopt a tool only if it clearly removes work from your real day. Test it for 2 days. Ignore the excited timelines. Small steady gains add up, which is called <span class=\"term\">compounding</span>."],
      metrics: { skillRetention: 'sharp', confidence: 'proven', cognitiveLoad: 'low', alignment: 'aligned' },
      scene: {
        entities: {
          noi: crowd(-15, -9, -5, 5, 6, 'daily hype'),
          flt: block(0, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'filter', label: ['2-Day Trial', 'Real leverage?'] }),
          ok: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'target', label: ['Calm Focus', 'Ship work'] }),
        },
        links: {
          nf: link('noi', 'flt', ['noi', 'flt']),
          fo: link('flt', 'ok', ['flt', 'ok']),
        },
        flows: [
          { route: ['nf'], kind: 'poison', rate: 1.5 },
          { route: ['fo'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Compound',
      chapter: 'solution',
      title: "Teach and write to learn more deeply",
      body: ["Explaining an idea shows where your knowledge is thin.", "Help a teammate with a hard bug. Write an honest report after a failure. Draft short proposals and review changes with care. This <span class=\"term\">teaching</span> habit keeps you growing, while people who only accept answers stop."],
      metrics: { skillRetention: 'compounding', confidence: 'proven', cognitiveLoad: 'low', alignment: 'aligned' },
      scene: {
        entities: {
          me: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'trendingUp', label: ['Your Craft', 'Compounding'], tags: [{ text: '+1% / week', tone: 'green' }] }),
          tm: crowd(6, 15, -5, 5, 6, 'stronger team'),
        },
        links: {
          mt: link('me', 'tm', ['me', 'tm'], { label: 'teach & write' }),
        },
        flows: [
          { route: ['mt'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Recall, not only read.</b> Explain designs and bugs without help.</li><li><b>Practice on purpose.</b> Each week, build by hand, read a real source and debug alone first.</li><li><b>Learn what lasts.</b> Study core ideas, use AI as a reviewer and teach others.</li></ul>", "Use these habits for skills that your work depends on. Let AI handle details that you never need to remember."],
      metrics: { skillRetention: 'compounding', confidence: 'proven', cognitiveLoad: 'low', alignment: 'aligned' },
      scene: {
        entities: {
          rep: block(-13, 0, { s: 3.4, h: 38, color: 'green', glyph: 'hammer', label: ['Solo Rep', '1h / wk'] }),
          src: block(-3, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'book', label: ['Primary', 'Sources'] }),
          sp: block(7, 0, { s: 3.4, h: 38, color: 'purple', glyph: 'scale', label: ['Spar AI', 'Critique'] }),
          tc: block(16, 0, { s: 3.2, h: 38, color: 'orange', glyph: 'users', label: ['Teach /', 'Write'] }),
        },
        links: {
          a: link('rep', 'src', ['rep', 'src']),
          b: link('src', 'sp', ['src', 'sp']),
          c: link('sp', 'tc', ['sp', 'tc']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 1.9 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 5: RFCs, ADRs & Design Docs (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const technicalWritingRfcs = lesson(
  'technical-writing-rfcs',
  'RFCs, ADRs & Design Docs',
  "How to write short design documents that find flaws early, record decisions and get useful feedback.",
  6,
  "intermediate",
  ['alignment', 'reversibility', 'confidence', 'cognitiveLoad'],
  [
    ['req', 'draft / comment'],
    ['res', 'clear decision'],
    ['mine', 'trade-off check'],
    ['write', 'ADR archive'],
    ['poison', 'doc bloat'],
  ],
  [
    { text: "When to write a design document and what goes in it", step: 1 },
    { text: "How to show other options and measure trade-offs", step: 3 },
    { text: "How to record decisions and draw honest diagrams", step: 5 },
    { text: "How to get feedback in time and report status", step: 7 },
    { text: "How to avoid very long or late documents", step: 10 },
  ],
  [
    {
      short: 'Why write',
      chapter: 'insight',
      title: "Writing shows the gaps in your plan",
      body: ["You want to change how orders are stored. In your head, it works. You start coding, and after weeks a colleague finds a fatal flaw.", "Put the plan and the data flow on one page first. Ten engineers can find the flaw in 15 minutes."],
      metrics: { alignment: 'clear', reversibility: '2-way', confidence: 'high', cognitiveLoad: 'low' },
      scene: {
        entities: {
          doc: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'scroll', label: ['1-Page Doc', 'Forces clarity'] }),
          tm: crowd(6, 15, -5, 5, 6, '10 readers'),
        },
        links: {
          dt: link('doc', 'tm', ['doc', 'tm'], { label: 'spot flaws early' }),
        },
        flows: [
          { route: ['dt'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'When to write',
      chapter: 'tradeoff',
      title: "Write before costly or hard-to-undo work",
      body: ["Not all work needs a document. A 2-hour cleanup that you can undo needs none.", "Write a proposal when a change affects other teams, changes public calls or data structures, costs much money or takes days to undo. Such a proposal is an <span class=\"term\">RFC</span>, a request for comments. More risk needs more writing."],
      metrics: { alignment: 'clear', reversibility: '1-way', confidence: 'high', cognitiveLoad: 'small' },
      scene: {
        entities: {
          sm: block(-10, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'zap', label: ['2h Tweak', 'PR note only'] }),
          lg: block(10, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'scroll', label: ['Cross-Team /', '1-Way Door'], tags: [{ text: 'write RFC', tone: 'green' }] }),
        },
        links: {
          sl: link('sm', 'lg', ['sm', 'lg'], { style: 'dashed', label: 'blast radius ↑' }),
        },
        flows: [
          { route: ['sl'], kind: 'mine', rate: 1.4 },
        ],
      },
    },
    {
      short: '1-page RFC',
      chapter: 'technique',
      title: "Keep the proposal to one page",
      body: ["Busy teammates finish short documents. Use six parts.", "Say why now. List goals and <span class=\"term\">non-goals</span>, the things you will leave out. Describe the proposal and the other options. List risks and how you reduce them. Explain the release and the way back. Non-goals stop many arguments about extra work."],
      metrics: { alignment: 'written', reversibility: 'reversible', confidence: 'high', cognitiveLoad: 'low' },
      scene: {
        entities: {
          card: panel({}, '1-Page RFC Anatomy', [], {
            corner: 'tr',
            icon: 'file',
            chart: 'stack',
            segments: [
              { value: 15, short: 'Ctx', label: 'Context (15%)', tone: 'gray' },
              { value: 20, short: 'Goals', label: 'Goals / Non-G (20%)', tone: 'blue' },
              { value: 25, short: 'Design', label: 'Proposal + diag (25%)', tone: 'green' },
              { value: 15, short: 'Alts', label: 'Alternatives (15%)', tone: 'violet' },
              { value: 15, short: 'Risks', label: 'Risks / cost (15%)', tone: 'amber' },
              { value: 10, short: 'Ship', label: 'Rollout (10%)', tone: 'teal' },
            ],
            note: 'Target length: 1 page (~10-min read before approval)',
          }),
          rfc: block(0, 2, { s: 4.0, h: 44, color: 'green', glyph: 'file', label: ['6 Sections', '10-min read'], tags: [{ text: 'non-goals key', tone: 'green' }] }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Alternatives',
      chapter: 'solution',
      title: "Show the options you rejected",
      body: ["A document with only one option reads like an advertisement.", "Give 2–3 serious options, and always include \"do nothing\" or the simple one. Say clearly why each one lost. These are your <span class=\"term\">alternatives</span>. Reviewers then do not suggest ideas that you already dropped."],
      metrics: { alignment: 'aligned', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          a: block(-12, 0, { s: 3.4, h: 36, color: 'slab', glyph: 'ban', label: ['Option A', 'Do nothing'] }),
          b: block(0, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Option B', 'Chosen ✓'], tags: [{ text: 'best trade-off', tone: 'green' }] }),
          c: block(12, 0, { s: 3.4, h: 36, color: 'slab', glyph: 'ban', label: ['Option C', 'Too complex'] }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b'], { style: 'dashed' }),
          cb: link('c', 'b', ['c', 'b'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ab', 'cb'], kind: 'mine', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Numbers',
      chapter: 'technique',
      title: "Replace vague words with numbers",
      body: ["One engineer says \"fast and cheap\". Another disagrees. Nobody can settle it.", "Write rough estimates: 4,000 requests per second, 180 GB a year, $620 a month, p95 under 80 ms and 2 weeks of work. p95 means that 95 of 100 requests are faster. Numbers turn opinions into comparisons."],
      metrics: { alignment: 'aligned', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          vag: block(-10, 0, { s: 3.6, h: 36, color: 'yellow', glyph: 'alert', label: ['“Very fast”', 'Hand-waving'] }),
          num: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'sigma', label: ['4k QPS · $620', 'p95 < 80 ms'], tags: [{ text: 'comparable', tone: 'green' }] }),
        },
        links: {
          vn: link('vag', 'num', ['vag', 'num'], { label: 'quantify' }),
        },
        flows: [
          { route: ['vn'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'ADRs',
      chapter: 'solution',
      title: "Record why you decided",
      body: ["Six months later, a new person asks, \"Why did we choose Postgres over Dynamo?\" Nobody remembers, and the debate starts again.", "Write half a page: the context, the decision and its results. Keep it in the code repository. This is an <span class=\"term\">Architecture Decision Record</span> (ADR). Do not rewrite old records."],
      changes: ['+ Versioned ADR log in git'],
      metrics: { alignment: 'shared', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          git: db(-11, 0, { r: 1.8, h: 38, glyph: 'gitBranch', label: 'docs/adr/' }),
          adr: block(3, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'bookmark', label: ['ADR-014', 'Why Postgres'], tags: [{ text: 'captures context', tone: 'green' }] }),
          fut: crowd(12, 17, -4, 4, 4, 'future team'),
        },
        links: {
          ga: link('git', 'adr', ['git', 'adr']),
          af: link('adr', 'fut', ['adr', 'fut']),
        },
        flows: [
          { route: ['ga', 'af'], kind: 'write', rate: 1.6, tag: 'RFC' },
        ],
      },
    },
    {
      short: 'Diagrams',
      chapter: 'technique',
      title: "Label every arrow and boundary in diagrams",
      body: ["Boxes joined by plain lines hide the hard bugs.", "For each arrow, write the protocol and direction, and whether the sender waits for a reply. Draw a dashed line where trust changes, for example around the private network or one customer's data. This line is a <span class=\"term\">trust boundary</span>."],
      metrics: { alignment: 'clear', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          z: zone(0, 14, -6, 6, 'TRUST BOUNDARY · VPC'),
          cli: device(-12, 0, { label: 'client' }),
          gw: block(3, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Gateway', 'mTLS + JWT'] }),
          db1: db(12, 0, { r: 1.6, h: 34, glyph: 'database', label: 'Orders' }),
        },
        links: {
          cg: link('cli', 'gw', ['cli', 'gw'], { label: 'HTTPS / sync' }),
          gd: link('gw', 'db1', ['gw', 'db1'], { label: 'SQL / tx' }),
        },
        flows: [
          { route: ['cg', 'gd'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Feedback',
      chapter: 'technique',
      title: "Give time to read and name a decider",
      body: ["A proposal sent at 4 PM with \"thoughts?\" gets silence or noise.", "Send it 24 hours before any meeting, so people read alone first. This is a <span class=\"term\">pre-read</span>. Set a last day for comments, ask exact questions and name one person who decides ties."],
      metrics: { alignment: 'aligned', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          doc: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'clock', label: ['Pre-read', '48h window'] }),
          com: crowd(-1, 5, -5, 5, 5, 'focused comments'),
          own: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'userCheck', label: ['Decision', 'Owner'], tags: [{ text: 'breaks ties', tone: 'green' }] }),
        },
        links: {
          dc: link('doc', 'com', ['doc', 'com']),
          co: link('com', 'own', ['com', 'own']),
        },
        flows: [
          { route: ['dc', 'co'], kind: 'req', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Status tags',
      chapter: 'solution',
      title: "Show the status at the top",
      body: ["A new engineer builds from an old draft that the team dropped. Weeks are lost.", "Put a clear <span class=\"term\">status</span> at the top: Draft, Proposed, Accepted or Superseded. Superseded means that a newer record replaced it. Update the status on the day of the decision, and link to the new record."],
      metrics: { alignment: 'shared', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          d1: block(-13, 0, { s: 3.2, h: 34, color: 'slab', glyph: 'file', label: ['Draft'] }),
          d2: block(-4, 0, { s: 3.2, h: 36, color: 'yellow', glyph: 'clock', label: ['Proposed'] }),
          d3: block(5, 0, { s: 3.4, h: 40, color: 'green', glyph: 'check', label: ['Accepted'] }),
          d4: block(14, 0, { s: 3.2, h: 34, color: 'blue', glyph: 'undo', label: ['Superseded'] }),
        },
        links: {
          a: link('d1', 'd2', ['d1', 'd2']),
          b: link('d2', 'd3', ['d2', 'd3']),
          c: link('d3', 'd4', ['d3', 'd4'], { style: 'dashed' }),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'PR updates',
      chapter: 'technique',
      title: "Write change descriptions the same way",
      body: ["A change arrives with the title \"fix\". The reviewer must guess the reason and the danger.", "Give five short points: why, what changed, the risk, how you tested it and how to undo it. This is a good <span class=\"term\">pull request description</span>. Reviews get faster, and fewer status meetings are needed."],
      metrics: { alignment: 'aligned', reversibility: '2-way', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          pr: block(-10, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'gitPull', label: ['Micro-Doc PR', 'Why · Risk · Test'] }),
          ok: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['Fast Async', 'No meeting needed'] }),
        },
        links: {
          po: link('pr', 'ok', ['pr', 'ok']),
        },
        flows: [
          { route: ['po'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Anti-patterns',
      chapter: 'problem',
      title: "Avoid documents that nobody needs or reads",
      body: ["A <b>15-page</b> document that nobody finishes helps nobody. A document written after the code only ticks a box.", "Endless comments about names hide real risks. This is called <span class=\"term\">bikeshedding</span>: long debate about small things. If it takes more than two days, hold a 20-minute call and record the result."],
      metrics: { alignment: 'circular', reversibility: '1-way', confidence: 'low', cognitiveLoad: 'extreme' },
      scene: {
        entities: {
          nov: block(-11, 0, { s: 3.8, h: 46, color: 'yellow', glyph: 'scroll', label: ['15-Page Novel', 'Unread'], heat: 0.72 }),
          fix: block(10, 0, { s: 4.0, h: 42, color: 'green', glyph: 'message', label: ['20m Call →', 'Log Outcome'], tags: [{ text: 'unblock', tone: 'green' }] }),
        },
        links: {
          nf: link('nov', 'fix', ['nov', 'fix'], { style: 'dashed', label: 'if stalled > 2d' }),
        },
        flows: [
          { route: ['nf'], kind: 'poison', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Write before risk.</b> One page with goals, options, numbers and a way back.</li><li><b>Record the decision.</b> A short ADR and a status show what holds today.</li><li><b>Make feedback easy.</b> Set a deadline, ask exact questions and name a decider.</li></ul>", "Use this for costly or shared decisions. A small change you can undo needs only a good change description."],
      metrics: { alignment: 'aligned', reversibility: 'reversible', confidence: 'proven', cognitiveLoad: 'low' },
      scene: {
        entities: {
          rfc: block(-13, 0, { s: 3.4, h: 38, color: 'green', glyph: 'scroll', label: ['1-Page RFC', '+ numbers'] }),
          dia: block(-3, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'network', label: ['Boundaries', 'Diagram'] }),
          own: block(7, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'userCheck', label: ['Timeboxed', 'Owner'] }),
          adr: block(16, 0, { s: 3.2, h: 38, color: 'purple', glyph: 'bookmark', label: ['ADR', 'in git'] }),
        },
        links: {
          a: link('rfc', 'dia', ['rfc', 'dia']),
          b: link('dia', 'own', ['dia', 'own']),
          c: link('own', 'adr', ['own', 'adr']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0, tag: 'RFC' },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 6: Taste, Trade-Offs & Ambiguity (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const engineeringJudgment = lesson(
  'engineering-judgment',
  'Taste, Trade-Offs & Ambiguity',
  "How to choose between good options by weighing risk, simplicity, cost and how easy a choice is to undo.",
  6,
  "intermediate",
  ['reversibility', 'coupling', 'blastRadius', 'alignment'],
  [
    ['req', 'decision option'],
    ['res', 'high-leverage call'],
    ['mine', 'risk probe'],
    ['poison', 'premature hype'],
    ['ping', 'disagree/commit'],
  ],
  [
    { text: "Which choices you can undo and how much new technology to use", step: 1 },
    { text: "Why the whole system matters and what to test first", step: 3 },
    { text: "When not to build and when general code comes too early", step: 5 },
    { text: "How to present choices, disagree and admit doubt", step: 7 },
    { text: "How to write code a stranger can maintain", step: 10 },
  ],
  [
    {
      short: 'Judgment',
      chapter: 'insight',
      title: "Code is cheap, choosing well is hard",
      body: ["An AI gives you five designs that all work. Which one fits your team?", "The answer depends on how many people you have, the traffic, the time and how much risk you accept. Choosing well under these limits is <span class=\"term\">judgment</span>. It is what sets senior engineers apart."],
      metrics: { reversibility: 'reversible', coupling: 'low', blastRadius: 'contained', alignment: 'aligned' },
      scene: {
        entities: {
          opt: block(-11, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['5 Options', 'All compile'] }),
          jdg: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'scale', label: ['Judgment', 'Right context'], tags: [{ text: 'scarce skill', tone: 'green' }] }),
        },
        links: {
          oj: link('opt', 'jdg', ['opt', 'jdg'], { label: 'filter trade-offs' }),
        },
        flows: [
          { route: ['oj'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Two doors',
      chapter: 'technique',
      title: "Decide fast when you can go back",
      body: ["Some choices you can reverse, such as a button text or an internal function. Decide quickly and change it if it is wrong.", "Others are hard to reverse, such as public calls, main data structures or a long supplier contract. These are <span class=\"term\">one-way doors</span>. Discuss them carefully. The reversible ones are two-way doors."],
      metrics: { reversibility: '2-way', coupling: 'low', blastRadius: '5%', alignment: 'clear' },
      scene: {
        entities: {
          d2: block(-10, 0, { s: 3.8, h: 42, color: 'green', glyph: 'undo', label: ['2-Way Door', 'Move fast'], tags: [{ text: 'reversible', tone: 'green' }] }),
          d1: block(10, 0, { s: 4.0, h: 46, color: 'orange', glyph: 'lock', label: ['1-Way Door', 'Measure twice'], tags: [{ text: 'hard to undo', tone: 'amber' }] }),
          mtx: panel({}, '1-Way vs 2-Way Doors', [], {
            corner: 'tr',
            icon: 'scale',
            chart: 'matrix',
            cols: ['2-Way Door', '1-Way Door'],
            rows: [
              { label: 'Undo', cells: [{ text: 'Cheap / fast', tone: 'good' }, { text: 'Costly / slow', tone: 'bad' }] },
              { label: 'Process', cells: [{ text: 'Ship & learn', tone: 'good' }, { text: '1-page RFC', tone: 'warn' }] },
              { label: 'Example', cells: [{ text: 'Flag / helper', tone: 'info' }, { text: 'Schema / API', tone: 'violet' }] },
            ],
          }),
        },
        links: {
          sep: link('d2', 'd1', ['d2', 'd1'], { style: 'dashed', label: 'rigor scales w/ risk' }),
        },
        flows: [
          { route: ['sep'], kind: 'req', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Boring tech',
      chapter: 'technique',
      title: "Use new technology only where it matters",
      body: ["Each new database or tool can fail in ways that nobody knows at 2 AM.", "Imagine that your company can afford only about 3 such new tools. These are <span class=\"term\">innovation tokens</span>. Spend them on what makes your product different. For the rest, use well-known tools."],
      callout: {
        kind: 'tip',
        text: "Choose tools that are mature and that people know.",
      },
      metrics: { reversibility: 'reversible', coupling: 'low', blastRadius: 'tiny', alignment: 'aligned' },
      scene: {
        entities: {
          bor: db(-11, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Postgres + Queue', tags: [{ text: 'boring wins', tone: 'green' }] }),
          tok: block(10, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'sparkles', label: ['3 Tokens', 'Core IP only'], tags: [{ text: 'spend wisely', tone: 'amber' }] }),
        },
        links: {
          bt: link('bor', 'tok', ['bor', 'tok'], { style: 'dashed', label: 'save energy for IP' }),
        },
        flows: [
          { route: ['bt'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Global simple',
      chapter: 'tradeoff',
      title: "Judge the whole system, not one part",
      body: ["A new small service looks neat in its own code folder. For the company, it adds network calls, releases and ways to fail.", "So ask what the change does to the <b>whole system</b>. A choice that is tidy in one place can raise total complexity. This is <span class=\"term\">global simplicity</span>."],
      metrics: { reversibility: 'reversible', coupling: 'loose', blastRadius: 'contained', alignment: 'shared' },
      scene: {
        entities: {
          loc: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'network', label: ['5 Services', 'Local neatness'], heat: 0.65 }),
          glb: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'box', label: ['1 Module', 'Global simple'], tags: [{ text: 'fewer hops', tone: 'green' }] }),
        },
        links: {
          lg: link('loc', 'glb', ['loc', 'glb'], { label: 'zoom out' }),
        },
        flows: [
          { route: ['lg'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Sequence risk',
      chapter: 'technique',
      title: "Test the scariest unknown in week 1",
      body: ["The team polishes buttons and delays one question: can the customer's old system take 200 messages per second?", "Do the reverse. Spend 2 days testing the biggest risk first. This short experiment is a <span class=\"term\">spike</span>. If the answer is bad, changing the plan is still cheap."],
      metrics: { reversibility: '2-way', coupling: 'low', blastRadius: 'tiny', alignment: 'clear' },
      scene: {
        entities: {
          r1: block(-11, 0, { s: 4.0, h: 46, color: 'orange', glyph: 'siren', label: ['Week 1 Spike', 'Scariest risk'], tags: [{ text: 'kill doubt early', tone: 'amber' }] }),
          r2: block(10, 0, { s: 3.8, h: 38, color: 'green', glyph: 'check', label: ['Then Build', 'UI & polish'] }),
        },
        links: {
          ab: link('r1', 'r2', ['r1', 'r2']),
        },
        flows: [
          { route: ['ab'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Don’t build',
      chapter: 'solution',
      title: "Sometimes the best choice is not to build",
      body: ["Someone asks for a custom approval system. Before you design it, ask three questions.", "Can you delete the old feature? Can you buy a ready tool? Can a small change in how people work solve it? Each line you write needs monitoring, tests and updates for years. This cost is <span class=\"term\">maintenance</span>."],
      metrics: { reversibility: '2-way', coupling: 'isolated', blastRadius: 'tiny', alignment: 'aligned' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -135, dy: -225 }, 'Build Ladder (Cheapest First)', [
            '1. Delete / skip low-value scope',
            '2. Fix the manual process',
            '3. Buy commodity SaaS',
            '= 4. Build only core differentiator',
          ]),
          bld: block(0, 2, { s: 4.0, h: 44, color: 'green', glyph: 'filter', label: ['Prune Scope', 'Save years'] }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Premature X',
      chapter: 'problem',
      title: "Do not solve problems that you do not have",
      body: ["A team adds a large cache for 5 requests per second. Another builds a plug-in system for one customer.", "Both add bugs for no gain. This is <span class=\"term\">premature optimization</span>: tuning before you measure. Measure first. Make general code only after the third real copy."],
      metrics: { reversibility: 'reversible', coupling: 'low', blastRadius: 'contained', alignment: 'clear' },
      scene: {
        entities: {
          prem: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'alert', label: ['5 QPS +', 'Kafka + Shards'], heat: 0.72, tags: [{ text: 'overbuilt', tone: 'red' }] }),
          wait: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'gauge', label: ['Measure First', 'Rule of Three'], tags: [{ text: 'earn complexity', tone: 'green' }] }),
        },
        links: {
          pw: link('prem', 'wait', ['prem', 'wait']),
        },
        flows: [
          { route: ['pw'], kind: 'poison', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Frame options',
      chapter: 'technique',
      title: "Bring options and a recommendation",
      body: ["\"What should we do?\" gives your manager all the work.", "Bring 2–3 clear options with the cost, the time and the risk of each. End with \"I recommend B because X\". This is a <span class=\"term\">recommendation</span>. The decision can then happen in one meeting."],
      metrics: { reversibility: 'reversible', coupling: 'low', blastRadius: 'contained', alignment: 'aligned' },
      scene: {
        entities: {
          amb: block(-12, 0, { s: 3.6, h: 38, color: 'yellow', glyph: 'split', label: ['Fuzzy Ask', 'Open problem'] }),
          opts: block(0, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'listOrdered', label: ['Options A/B/C', 'Cost + Risk'] }),
          rec: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'target', label: ['Recommend B', 'Unblocks team'], tags: [{ text: 'clear call', tone: 'green' }] }),
        },
        links: {
          ao: link('amb', 'opts', ['amb', 'opts']),
          or: link('opts', 'rec', ['opts', 'rec']),
        },
        flows: [
          { route: ['ao', 'or'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'No-ego debate',
      chapter: 'technique',
      title: "Disagree openly, then support the decision",
      body: ["Before you push your idea, state the best argument against it. You find weak points, and people trust you.", "When the person who decides has chosen, support the choice fully, even if you disagreed. This is called <span class=\"term\">disagree and commit</span>."],
      metrics: { reversibility: 'reversible', coupling: 'low', blastRadius: 'contained', alignment: 'aligned' },
      scene: {
        entities: {
          v1: block(-10, -5, { s: 3.6, h: 38, color: 'blue', glyph: 'message', label: ['View A', 'Steelman B'] }),
          v2: block(-10, 5, { s: 3.6, h: 38, color: 'purple', glyph: 'message', label: ['View B', 'Steelman A'] }),
          go: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'users', label: ['Commit & Ship', 'One team'], tags: [{ text: 'high trust', tone: 'green' }] }),
        },
        links: {
          l1: link('v1', 'go', ['v1', 'go']),
          l2: link('v2', 'go', ['v2', 'go']),
        },
        flows: [
          { route: ['l1', 'l2'], kind: 'ping', rate: 1.5 },
        ],
      },
    },
    {
      short: 'I don’t know',
      chapter: 'insight',
      title: "Say honestly what you do not know",
      body: ["Your lead asks, \"Will it handle the load?\" A confident guess can trap the team in a bad plan.", "Say, \"I do not know yet. A 2-day test will tell us.\" Matching your confidence to your evidence is <span class=\"term\">calibration</span>. Pair each unknown with the cheapest test."],
      metrics: { reversibility: '2-way', coupling: 'low', blastRadius: 'tiny', alignment: 'clear' },
      scene: {
        entities: {
          q: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'search', label: ['Unknown', 'Be honest'] }),
          pr: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'flask', label: ['2-Day Probe', 'Real numbers'], tags: [{ text: 'high trust', tone: 'green' }] }),
        },
        links: {
          qp: link('q', 'pr', ['q', 'pr'], { label: 'replace guess w/ test' }),
        },
        flows: [
          { route: ['qp'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: '18-mo lens',
      chapter: 'insight',
      title: "Write for the person who maintains it later",
      body: ["Clever code impresses today. In 18 months, a tired new engineer must fix it at night.", "Use clear names, little nesting and rules that always hold. Make failures easy to predict. This quality is <span class=\"term\">readability</span>. Leave the system easier to change than you found it."],
      metrics: { reversibility: 'reversible', coupling: 'deep', blastRadius: 'tiny', alignment: 'shared' },
      scene: {
        entities: {
          now: block(-10, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'code', label: ['Today’s PR', 'Obvious > clever'] }),
          fut: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'heartPulse', label: ['+18 Months', 'Calm 3 AM fix'], tags: [{ text: 'maintainable', tone: 'green' }] }),
        },
        links: {
          nf: link('now', 'fut', ['now', 'fut']),
        },
        flows: [
          { route: ['nf'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Match care to risk.</b> Move fast when you can go back, and slow down when you cannot.</li><li><b>Keep it simple.</b> Test the biggest risk first, and do not build what you can delete or buy.</li><li><b>Be clear and honest.</b> Offer options, recommend one and say what you do not know.</li></ul>", "Use this for choices with real costs. For a tiny reversible choice, just pick one."],
      metrics: { reversibility: 'reversible', coupling: 'deep', blastRadius: 'tiny', alignment: 'aligned' },
      scene: {
        entities: {
          dr: block(-13, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'undo', label: ['Door Type', '1 vs 2-way'] }),
          bt: block(-3, 0, { s: 3.4, h: 38, color: 'green', glyph: 'database', label: ['Boring Tech', '3 tokens'] }),
          rk: block(7, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'siren', label: ['De-Risk', 'Week 1'] }),
          op: block(16, 0, { s: 3.2, h: 38, color: 'purple', glyph: 'scale', label: ['Options +', 'Commit'] }),
        },
        links: {
          a: link('dr', 'bt', ['dr', 'bt']),
          b: link('bt', 'rk', ['bt', 'rk']),
          c: link('rk', 'op', ['rk', 'op']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 7: Product Sense & Influence (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const productImpactLeadership = lesson(
  'product-impact-leadership',
  'Product Sense & Influence',
  "How to link your engineering work to business results and lead people without being their manager.",
  6,
  "intermediate",
  ['alignment', 'unitCost', 'confidence', 'skillRetention'],
  [
    ['req', 'stakeholder ask'],
    ['res', 'customer outcome'],
    ['mine', 'data / trade-off'],
    ['ping', 'influence / align'],
    ['write', 'paved road'],
  ],
  [
    { text: "How to link technical choices to money", step: 0 },
    { text: "Four senior roles and leading without authority", step: 2 },
    { text: "How to balance coordination work with hands-on work", step: 4 },
    { text: "How to say no, inform leaders and move teams", step: 5 },
    { text: "How to coach others and own results for customers", step: 8 },
  ],
  [
    {
      short: 'Beyond tickets',
      chapter: 'insight',
      title: "Finishing tickets is not the same as helping",
      body: ["You close 30 tasks this month. Nobody uses the results.", "Before you code, ask who is stuck and what keeps customers or brings money. Then find the smallest change that helps them. This result is your <span class=\"term\">impact</span>. AI can finish tasks, but you must own the outcome."],
      metrics: { alignment: 'clear', unitCost: '−25%', confidence: 'high', skillRetention: 'sharp' },
      scene: {
        entities: {
          tkt: block(-10, 0, { s: 3.6, h: 36, color: 'slab', glyph: 'ticket', label: ['30 Tickets', 'Busy output'] }),
          out: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'target', label: ['Real Outcome', 'Revenue / Retention'], tags: [{ text: 'solve the why', tone: 'green' }] }),
        },
        links: {
          to: link('tkt', 'out', ['tkt', 'out'], { label: 'ask why first' }),
        },
        flows: [
          { route: ['to'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Tech → P&L',
      chapter: 'technique',
      title: "Explain technical work in business terms",
      body: ["You ask for time to \"clean up the cache\", and leaders refuse.", "Say what changes for the business. For example: 300 ms faster checkout raises sales 1.2%. Caching cuts hardware bills by $40k a month. Tests of AI answers cut support cases by 30%. This link is to <span class=\"term\">profit and loss</span>."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'sharp' },
      scene: {
        entities: {
          eng: block(-11, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'zap', label: ['−300 ms p95', 'Eng metric'] }),
          pnl: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'dollar', label: ['+1.2% Conv', '−$40k/mo'], tags: [{ text: 'business case', tone: 'green' }] }),
        },
        links: {
          ep: link('eng', 'pnl', ['eng', 'pnl'], { label: 'connect to value' }),
        },
        flows: [
          { route: ['ep'], kind: 'mine', rate: 2.0 },
        ],
      },
    },
    {
      short: '4 archetypes',
      chapter: 'technique',
      title: "Senior engineers help in different ways",
      body: ["Not every senior engineer does the same job. Will Larson names four types, called <span class=\"term\">archetypes</span>.", "A <b>Tech Lead</b> guides one team's work. An <b>Architect</b> sets technical direction across teams. A <b>Solver</b> takes on hard crises. A <b>Right Hand</b> extends a senior leader's judgment. Your type can change as company needs change."],
      metrics: { alignment: 'shared', unitCost: '−40%', confidence: 'proven', skillRetention: 'sharp' },
      scene: {
        entities: {
          a1: block(-12, -5, { s: 3.4, h: 36, color: 'blue', glyph: 'users', label: ['Tech Lead', '1 team'] }),
          a2: block(-12, 5, { s: 3.4, h: 36, color: 'green', glyph: 'network', label: ['Architect', 'multi-team'] }),
          a3: block(9, -5, { s: 3.4, h: 36, color: 'orange', glyph: 'flame', label: ['Solver', 'hard fires'] }),
          a4: block(9, 5, { s: 3.4, h: 36, color: 'purple', glyph: 'scale', label: ['Right Hand', 'org leverage'] }),
        },
        links: {
          l1: link('a1', 'a3', ['a1', 'a3'], { style: 'dashed' }),
          l2: link('a2', 'a4', ['a2', 'a4'], { style: 'dashed' }),
        },
        flows: [
          { route: ['l1'], kind: 'ping', rate: 1.2 },
          { route: ['l2'], kind: 'ping', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Influence',
      chapter: 'insight',
      title: "Lead people who do not report to you",
      body: ["You need another team to change their code. You are not their manager.", "People follow for four reasons: you have fixed hard things, your documents are clear, you solve their problem and you do what you promise. This is <span class=\"term\">influence</span>. They adopt ideas that make their own week easier."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'sharp' },
      scene: {
        entities: {
          you: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'userCheck', label: ['Credibility', '+ Clarity'], tags: [{ text: 'earns trust', tone: 'green' }] }),
          org: crowd(6, 16, -6, 6, 7, 'peer teams'),
        },
        links: {
          yo: link('you', 'org', ['you', 'org'], { heads: 'both', label: 'align goals' }),
        },
        flows: [
          { route: ['yo'], kind: 'ping', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'Being glue',
      chapter: 'tradeoff',
      title: "Coordinate, but keep building too",
      body: ["A launch is failing because nobody connects the teams. You clarify tasks and follow up. This is <span class=\"term\">glue work</span>, and the team needs it.", "But if you do only this, your coding skill loses trust over time. Keep building real systems too."],
      callout: {
        kind: 'warn',
        text: "Show your glue work in reviews, and share it with others.",
      },
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          gl: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'waypoints', label: ['Glue Work', 'Specs · Align'] }),
          tk: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'code', label: ['Technical Edge', 'Still shipping'], tags: [{ text: 'balanced', tone: 'green' }] }),
        },
        links: {
          gt: link('gl', 'tk', ['gl', 'tk'], { heads: 'both', label: 'keep both' }),
        },
        flows: [
          { route: ['gt'], kind: 'res', rate: 1.6, bounce: true },
        ],
      },
    },
    {
      short: 'Say no well',
      chapter: 'technique',
      title: "Say \"yes, if\" and show the cost",
      body: ["A leader wants company sign-in this sprint. \"No, we have no time\" sounds like refusal.", "Say: \"Adding it now moves the new billing by 3 weeks. Or we can ship email sign-in links in 2 days.\" This answer shows the <span class=\"term\">trade-off</span>, and the leader chooses."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'sharp' },
      scene: {
        entities: {
          ask: device(-12, 0, { label: 'urgent ask' }),
          opt: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'scale', label: ['Trade-Off Card', 'Cost + Alt'], tags: [{ text: 'yes, if...', tone: 'green' }] }),
          ld: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'check', label: ['Informed', 'Priority Call'] }),
        },
        links: {
          ao: link('ask', 'opt', ['ask', 'opt']),
          ol: link('opt', 'ld', ['opt', 'ld']),
        },
        flows: [
          { route: ['ao', 'ol'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Translate',
      chapter: 'technique',
      title: "Put a short summary first",
      body: ["A leader and an engineer read your document. They need different things.", "Leaders want the risk, the effect, the timeline and the decision they must make. Engineers want release steps, data changes and the way back. Put a three-line <span class=\"term\">summary</span> at the top, and the details below."],
      metrics: { alignment: 'clear', unitCost: '−40%', confidence: 'proven', skillRetention: 'sharp' },
      scene: {
        entities: {
          src: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'scroll', label: ['1 Core Truth', 'Clear update'] }),
          ex: block(8, -6, { s: 3.6, h: 38, color: 'green', glyph: 'dollar', label: ['VP / Exec', '3 lines: Impact'] }),
          en: block(8, 6, { s: 3.6, h: 38, color: 'purple', glyph: 'code', label: ['Eng Team', 'Diff + Rollback'] }),
        },
        links: {
          sx: link('src', 'ex', ['src', 'ex']),
          sn: link('src', 'en', ['src', 'en']),
        },
        flows: [
          { route: ['sx'], kind: 'res', rate: 1.6 },
          { route: ['sn'], kind: 'mine', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Migrations',
      chapter: 'solution',
      title: "Make moving to the new system easy",
      body: ["You send angry tasks telling teams to rewrite their code. Nothing moves.", "Build the easy way for them: automatic code changes, starter code, temporary writes to both systems and dashboards. This is a <span class=\"term\">paved road</span>. Move the easiest team first as proof. Track progress until the old system is off."],
      changes: ['+ Automated codemods & paved-road kit'],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          leg: block(-12, 0, { s: 3.6, h: 38, color: 'slab', glyph: 'server', label: ['Legacy v1', 'Retire slowly'] }),
          road: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'route', label: ['Paved Road', 'Codemod + Kit'], tags: [{ text: 'easy opt-in', tone: 'green' }] }),
          newp: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'rocket', label: ['New v2', 'Zero-pain cut'] }),
        },
        links: {
          lr: link('leg', 'road', ['leg', 'road']),
          rn: link('road', 'newp', ['road', 'newp']),
        },
        flows: [
          { route: ['lr', 'rn'], kind: 'write', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Mentor',
      chapter: 'technique',
      title: "Coach with questions, not by rewriting",
      body: ["At midnight you rewrite a teammate's change. Next time they wait for you again.", "Instead ask, \"What happens if this retry runs twice?\" Let them type the fix and give them credit. This is <span class=\"term\">coaching</span>. It grows people who may pass you."],
      metrics: { alignment: 'shared', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          hero: block(-10, 0, { s: 3.6, h: 38, color: 'yellow', glyph: 'alert', label: ['Hero Coder', 'Bottleneck = 1'], tags: [{ text: 'doesn’t scale', tone: 'red' }] }),
          mult: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'users', label: ['Coach w/ Qs', '10× team'], tags: [{ text: 'multiplies', tone: 'green' }] }),
        },
        links: {
          hm: link('hero', 'mult', ['hero', 'mult'], { label: 'hand over keyboard' }),
        },
        flows: [
          { route: ['hm'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'SDE + FDE',
      chapter: 'insight',
      title: "Stay close to the customers who use your work",
      body: ["Your code passes every test, yet the customer cannot import their file.", "Watch real users and read real failure records. Fix rough connections fast, then move the lasting fixes into the main product. This mixes software craft with <span class=\"term\">forward-deployed</span> work, done close to the customer."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          cust: crowd(-15, -9, -5, 5, 6, 'real customers'),
          fde: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'heartPulse', label: ['SDE + FDE', 'Close to pain'], tags: [{ text: 'fast insight', tone: 'violet' }] }),
          plat: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'layers', label: ['Core Platform', 'Durable fix'] }),
        },
        links: {
          cf: link('cust', 'fde', ['cust', 'fde'], { heads: 'both' }),
          fp: link('fde', 'plat', ['fde', 'plat']),
        },
        flows: [
          { route: ['cf'], kind: 'req', rate: 1.6, bounce: true },
          { route: ['fp'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Close loop',
      chapter: 'technique',
      title: "Measure results and remove what fails",
      body: ["You release a feature and move on. Did it help?", "Two weeks later, check the real number: did more customers stay, did delay fall or did test scores rise? Send everyone a 4-line <span class=\"term\">readout</span>, a short report. Remove experiments that missed."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          sh: block(-12, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'rocket', label: ['Launch', 'Day 0'] }),
          ms: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'chartLine', label: ['Day 14 Read', 'Real metric'] }),
          act: block(12, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'target', label: ['Double Down', 'or Sunset'] }),
        },
        links: {
          sm: link('sh', 'ms', ['sh', 'ms']),
          ma: link('ms', 'act', ['ms', 'act']),
        },
        flows: [
          { route: ['sm', 'ma'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Aim at results.</b> Link work to money and customers, and measure after release.</li><li><b>Lead by being useful.</b> Write clearly, keep promises, show trade-offs and pave the way.</li><li><b>Grow others.</b> Coach with questions, share credit and keep building yourself.</li></ul>", "Use this as your work grows beyond your own tasks. Early on, learn your craft first."],
      metrics: { alignment: 'aligned', unitCost: '−40%', confidence: 'proven', skillRetention: 'compounding' },
      scene: {
        entities: {
          biz: block(-13, 0, { s: 3.4, h: 38, color: 'green', glyph: 'dollar', label: ['P&L', 'Impact'] }),
          inf: block(-3, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'users', label: ['Influence', '+ Glue'] }),
          mig: block(7, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'route', label: ['Paved', 'Roads'] }),
          cus: block(16, 0, { s: 3.2, h: 38, color: 'purple', glyph: 'target', label: ['Customer', 'Outcome'] }),
        },
        links: {
          a: link('biz', 'inf', ['biz', 'inf']),
          b: link('inf', 'mig', ['inf', 'mig']),
          c: link('mig', 'cus', ['mig', 'cus']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

export const AI_ERA_LESSONS = {
  [firstPrinciplesDebugging.id]: firstPrinciplesDebugging,
  [specDrivenAi.id]: specDrivenAi,
  [catchingAiSlop.id]: catchingAiSlop,
  [avoidingSkillDecay.id]: avoidingSkillDecay,
  [technicalWritingRfcs.id]: technicalWritingRfcs,
  [engineeringJudgment.id]: engineeringJudgment,
  [productImpactLeadership.id]: productImpactLeadership,
};
