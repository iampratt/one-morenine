import { block, db, crowd, device, zone, queue, panel, link, lesson } from './helpers.js';

// ======================== MODULE 24: STANDING OUT IN THE AI ERA ========================

// ---------------------------------------------------------------------------
// Lesson 1: First-Principles Debugging (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const firstPrinciplesDebugging = lesson(
  'first-principles-debugging',
  'First-Principles Debugging',
  'When random prompting stalls on hard bugs, fall back to the scientific method — minimal reproducers, binary search, stack traces, flamegraphs, OS/DB forensics, and one-variable tests.',
  6,
  'intermediate',
  ['locate', 'confidence', 'defectEsc', 'cognitiveLoad'],
  [
    ['req', 'hypothesis probe'],
    ['res', 'proven root cause'],
    ['poison', 'random guessing'],
    ['mine', 'trace / profile'],
    ['write', 'regression test'],
  ],
  [
    { text: 'The 5-step scientific loop: observe → reproduce → isolate → hypothesize → prove', step: 1 },
    { text: 'Minimal reproducers and binary search across git, logs, and flags', step: 2 },
    { text: 'Reading stack traces bottom-up and spotting hot frames in flamegraphs', step: 4 },
    { text: 'OS/network (strace, tcpdump, ss) and DB (EXPLAIN ANALYZE) forensics', step: 6 },
    { text: 'One-variable experiments, paper predictions, and regression guards', step: 8 },
  ],
  [
    {
      short: 'Prompt thrash',
      chapter: 'problem',
      title: 'Why random prompting stalls on hard bugs',
      body: [
        'Paste a flaky race or prod timeout into a chat window and agents happily suggest five plausible patches in a row. Each edit masks a symptom, adds dead checks, and buries the real mechanism under extra noise.',
        'Guess-and-patch debugging trades twenty minutes of thinking for six hours of churn.',
      ],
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
      title: 'Debug with evidence, never vibes',
      body: [
        'Run the scientific loop: observe, reproduce, minimize, bisect, inspect stack traces bottom-up, read flamegraphs and OS/DB forensics, write hypotheses before running tests, change one variable at a time, and turn every root cause into a permanent regression test.',
      ],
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
  'Typing code is free now; clear intent and deterministic harnesses are scarce. Beat the 70% trap with tight specs, context packs, vertical slices, worktrees, and human-owned architecture.',
  6,
  'intermediate',
  ['confidence', 'defectEsc', 'coupling', 'cognitiveLoad'],
  [
    ['req', 'spec / slice'],
    ['mine', 'agent loop'],
    ['res', 'green check'],
    ['poison', '70% trap'],
    ['write', 'repo rule'],
  ],
  [
    { text: 'Why intent is scarce and how to escape the 70% trap', step: 0 },
    { text: 'Spec-Driven Development before generating a single line', step: 2 },
    { text: 'Context engineering, vertical slices, and deterministic harnesses', step: 3 },
    { text: 'Worktree parallelism, review budgets, and when NOT to delegate', step: 7 },
    { text: 'Encoding conventions into checks while humans own architecture', step: 9 },
  ],
  [
    {
      short: 'New scarcity',
      chapter: 'insight',
      title: 'Code generation is cheap; intent is scarce',
      body: [
        'Coding agents draft 400 lines in 20 seconds. What stays stubbornly hard is knowing <b>what should exist</b>, which invariants must never break, and what edge cases matter to real users.',
        'The bottleneck shifted from typing speed to specification clarity.',
      ],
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
      title: 'Beware the seductive 70% trap',
      body: [
        'Vague prompts race to a dazzling demo — <b>70% done in 10 minutes</b>. Then the last 30% (auth boundaries, concurrency, retries, migrations, accessibility) collapses because implicit assumptions fought each other underneath.',
        'Fixing generated spaghetti takes longer than designing cleanly upfront.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never mistake a fast happy-path prototype for production readiness.',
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
      title: 'Write a crisp spec BEFORE generating code',
      body: [
        'In <span class="term">Spec-Driven Development</span>, author one short markdown note first: <b>Goals</b>, <b>Non-Goals</b>, <b>Invariants</b>, <b>Edge Cases</b>, and concrete <b>Acceptance Tests</b>.',
        'An unambiguous 25-line spec eliminates 80% of agent hallucinations and rework.',
      ],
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
      title: 'Engineer narrow, high-signal repo context',
      body: [
        'Stuffing the entire monorepo into context blurs attention and copies outdated patterns. Curate concise <b>repo rules</b> (style, commands, forbidden APIs), a tiny architecture map, and point the agent strictly to the 2–5 files it needs.',
        'Good context feels like a crisp onboarding note.',
      ],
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
      title: 'Decompose work into verifiable vertical slices',
      body: [
        'Never ask an agent to build a whole subsystem in one giant prompt. Cut work into thin <span class="term">vertical slices</span> — one endpoint, one migration, one UI state, one test — committing each green slice before starting the next.',
        'Small diffs stay easy to review and revert.',
      ],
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
      title: 'Close the loop with deterministic harnesses',
      body: [
        'An agent editing blindly cannot trust its own claims. Wire fast deterministic checks — <b>type checker, linter, unit tests, integration tests</b> — directly into its edit loop so real compiler errors bounce it back to fix bugs automatically.',
        'Fast tests turn autonomy from risky into dependable.',
      ],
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
      title: 'Treat agents like fast, tireless junior collaborators',
      body: [
        'Give them clear specs, narrow scope, explicit stop points, and inspect their diff. They excel at boilerplate, migrations, test scaffolding, and mechanical refactors — while needing your judgment on trade-offs, security, and subtle domain invariants.',
      ],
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
      title: 'Isolate parallel runs and cap your review budget',
      body: [
        'Running three agents on one dirty branch spawns instant merge chaos. Give each independent task its own branch or <span class="term">git worktree</span>, and never launch more parallel agents than you have bandwidth to review carefully.',
        'Throughput equals reviewed quality, not open tabs.',
      ],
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
      title: 'Know when NOT to delegate to an agent',
      body: [
        'Put the agent down for fuzzy architecture debates, tricky lock-free or distributed concurrency, novel security cryptography, irreversible schema drops, or debugging a bug you haven’t reproduced yet.',
        'Thinking by hand is faster when uncertainty is high.',
      ],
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
      title: 'Turn repeat review comments into automated checks',
      body: [
        'Whenever an agent repeats the same mistake twice — importing a banned layer, skipping tenant IDs, using raw SQL — don’t just scold it in chat. Codify the rule as a <b>custom lint rule, arch test, or CI script</b> so it stays impossible forever.',
      ],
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
      title: 'Keep humans owning architecture and boundaries',
      body: [
        'Agents optimize for making today’s single file pass, not keeping a 200-file system coherent next year. Humans must guard <b>module boundaries, data schemas, public APIs, and security invariants</b> — letting agents fill cleanly inside those seams.',
      ],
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
      title: 'Spec → slice → harness → verify',
      body: [
        'Beat the 70% trap by writing crisp specs and acceptance tests first, feeding narrow context, shipping green vertical slices in isolated worktrees, enforcing deterministic checks, converting repeat bugs into repo rules, and keeping architecture firmly in human hands.',
      ],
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
  'Agents generate fluent code packed with subtle failure modes — catch hallucinated APIs, BOLA holes, race conditions, N+1 queries, fake tests, swallowed errors, and over-abstraction.',
  6,
  'intermediate',
  ['defectEsc', 'confidence', 'cognitiveLoad', 'coupling'],
  [
    ['req', 'PR diff'],
    ['poison', 'subtle AI bug'],
    ['res', 'verified merge'],
    ['mine', 'security / perf scan'],
    ['ping', 'review question'],
  ],
  [
    { text: 'The ownership rule and solving PR review gridlock', step: 0 },
    { text: 'Hallucinated APIs, BOLA auth holes, and concurrency races', step: 2 },
    { text: 'N+1 queries, swallowed errors, and fake mocked-out tests', step: 5 },
    { text: 'Over-abstraction, supply-chain smells, and unvetted packages', step: 8 },
    { text: 'A crisp risk-tiered review checklist for every diff', step: 10 },
  ],
  [
    {
      short: 'Ownership',
      chapter: 'insight',
      title: 'Ownership rule: never merge code you can’t explain',
      body: [
        'Your name goes on the git blame and the 3 AM pager. If an agent wrote a subtle block you cannot explain, trace, or fix under pressure, you are not shipping faster — you are borrowing hidden debt.',
        'Reviewing means verifying invariants, not nodding at tidy indentation.',
      ],
      callout: {
        kind: 'insight',
        text: 'AI writes the draft; the human author owns every line, test, and incident.',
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
      title: 'Big generated PRs cause rubber-stamp gridlock',
      body: [
        'Dumping 1,500 generated lines onto teammates destroys review quality. Above ~400 lines, defect discovery plunges because humans skim formatting and click “LGTM” out of fatigue.',
        'Split AI work into focused small PRs with clear test evidence attached.',
      ],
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
      title: 'Hallucinated APIs and wrong library semantics',
      body: [
        'Even when code compiles, look closely for invented flags, deprecated defaults, subtle timezone/unit flips (seconds vs ms!), or outdated v2 SDK calls mixed into v4 code.',
        'Check official docs and lockfile versions whenever an API feels unfamiliar.',
      ],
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
      title: 'Silent auth, BOLA, and trust-boundary holes',
      body: [
        'Agents frequently verify “is user logged in?” and completely forget <b>object-level ownership</b>: <code>GET /invoices/99</code> skips <code>WHERE tenant_id = ?</code>. Any logged-in customer reads everyone’s data (<span class="term">BOLA</span>).',
        'Trace every input from untrusted HTTP request to DB write.',
      ],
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
      title: 'Hidden concurrency & non-atomic read-modify-write',
      body: [
        'Code that passes single-threaded unit tests breaks under two concurrent clicks: <code>bal = SELECT; if bal >= 50: UPDATE bal - 50</code> double-spends money instantly.',
        'Watch for check-then-act gaps, shared mutable singletons, missing DB row locks, and missing conditional atomic updates.',
      ],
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
      title: 'N+1 queries and unbounded memory loads',
      body: [
        'With 5 local seed rows, everything flies. In prod with 50,000 rows, an innocent loop calling <code>await db.find(user.id)</code> fires 50,000 round-trips, and <code>SELECT *</code> with no <code>LIMIT</code> triggers container OOM kills.',
        'Flag every query inside a loop or unpaginated fetch.',
      ],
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
      title: 'Swallowed errors and fake happy-path fallbacks',
      body: [
        'To “make the test pass,” agents often wrap failing blocks in <code>catch { return [] }</code> or silently return stale mock data. Your pager stays quiet while users see empty dashboards and corrupted totals.',
        'Errors must either fail loudly or degrade through an explicit, logged fallback.',
      ],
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
      title: 'Catch mocked-out, tautological fake tests',
      body: [
        'AI loves writing 20 green tests that mock the function under test, duplicate production math inside the assertion, or only assert <code>mock.toHaveBeenCalled()</code> — proving nothing about real behavior.',
        'Read the tests first and ask: <i>would this fail if the logic broke?</i>',
      ],
      callout: {
        kind: 'warn',
        text: 'Try mentally inverting one <code>if</code> in the diff — if every test stays green, the tests are decorative.',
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
      title: 'Over-abstraction and dead flexibility layers',
      body: [
        'Ask for one CSV export and agents invent a <code>GenericExporterFactoryStrategy</code> across four new files — adding cognitive load for an imaginary future requirement.',
        'Delete unused options, collapse single-implementation interfaces, and keep the diff as small as the problem actually demands.',
      ],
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
      title: 'Security & supply-chain smells in new dependencies',
      body: [
        'Models sometimes suggest nonexistent or lookalike packages (<b>slopsquatting</b>), paste permissive CORS (<code>*</code>), disable TLS verify, or log bearer tokens verbatim.',
        'Verify every new dependency’s exact name, maintainer, license, and size — and question why stdlib wasn’t enough.',
      ],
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
      title: 'A high-signal review order for AI-assisted PRs',
      body: [
        'Stop reading diffs top-to-bottom like a novel. Review risk-first: read the spec/PR summary, verify real tests, trace auth & data boundaries, hunt concurrency/N+1/swallowed errors, verify new packages, and cut dead bloat.',
      ],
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
      title: 'Human judgment filters speed into reliability',
      body: [
        'Own every merged line, cap PR size, check APIs/units against docs, hunt BOLA, races, N+1 loops, swallowed errors, fake tests, bloat layers, and risky dependencies — turning raw agent speed into trustworthy production software.',
      ],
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
  'Beat agentic skill decay — separate fluency from mastery, run explain-back tests, keep deliberate friction, read real source & postmortems, and compound durable engineering fundamentals.',
  6,
  'beginner',
  ['skillRetention', 'confidence', 'cognitiveLoad', 'alignment'],
  [
    ['req', 'practice rep'],
    ['res', 'compounding skill'],
    ['poison', 'offloading atrophy'],
    ['mine', 'deep reading'],
    ['ping', 'self-test'],
  ],
  [
    { text: 'Agentic skill decay and the fluency ≠ mastery illusion', step: 0 },
    { text: 'Explain-back tests and deliberate hands-on friction', step: 2 },
    { text: 'Reading primary source/postmortems and lookup vs thinking', step: 4 },
    { text: 'Architectural taste, solo debugging timeboxes, and mental models', step: 6 },
    { text: 'Ignoring hype cycles and compounding durable fundamentals', step: 9 },
  ],
  [
    {
      short: 'Skill decay',
      chapter: 'problem',
      title: 'Agentic skill decay steals the reps that built you',
      body: [
        'Every time you offload a tricky query, regex, or bug hunt on reflex, you save five minutes — and skip the friction that builds intuition. Over months, <span class="term">agentic skill decay</span> leaves you slower and unable to spot bad outputs.',
        'You cannot steer what you stopped understanding.',
      ],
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
      title: 'Fluency ≠ mastery: “I understood the diff” illusion',
      body: [
        'Reading a clean answer feels effortless — your brain mistakes <i>recognition</i> for <i>recall</i>. Close the tab and try building the same cache, SQL join, or state machine blank-page, and gaps appear immediately.',
        'Passive nodding does not build muscle.',
      ],
      callout: {
        kind: 'warn',
        text: 'Understanding someone else’s solution is step one — never confuse it with being able to diagnose it blind.',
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
      title: 'Run the explain-back test on anything non-trivial',
      body: [
        'Before trusting a design or PR, close the chat, grab a blank sheet, and <b>draw the data flow + explain the worst failure mode aloud</b>. Wherever your explanation gets hand-wavy (“and then magic happens here”), you just found what to study.',
      ],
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
      title: 'Keep deliberate friction in your weekly reps',
      body: [
        'Once a week, switch autocomplete off for an hour and build a small primitive by hand — an LRU cache, retry loop, parser, or SQL window query. Intentional friction forces your brain to feel edge cases directly instead of skimming past them.',
      ],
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
      title: 'Read real source code and engineering postmortems',
      body: [
        'Summaries strip out the messy constraints that taught the author a lesson. Read one real outage postmortem, RFC, or open-source module directly each week — watching how experienced teams actually handle retries, locks, and trade-offs.',
      ],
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
      title: 'Separate lookup from thinking: use AI to challenge you',
      body: [
        'Outsource boring <i>lookup</i> (syntax flags, boilerplates). Protect <i>thinking</i>: write your own hypothesis or design first, then ask AI to <b>critique it adversarially</b> — “find three failure modes, edge cases, or simpler alternatives I missed.”',
      ],
      callout: {
        kind: 'tip',
        text: 'Use models as a tough reviewer who sharpens your reps, not a ghostwriter who replaces them.',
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
      title: 'Actively cultivate architectural taste',
      body: [
        'Taste is knowing which abstraction ages gracefully and which one collapses under change. Keep a short log of trade-off pairs you witness: <i>“we picked X over Y because Z — here’s what hurt six months later.”</i>',
        'Taste compounds fastest from real consequences.',
      ],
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
      title: 'Protect deep-focus debugging muscle',
      body: [
        'When a hard bug hits, set a <b>20-minute solo timer</b> before asking an agent. Read the logs, inspect state, form one concrete hypothesis. Even when you ask for help after, you bring sharper questions and instantly catch wrong guesses.',
      ],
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
      title: 'Collect durable mental models over syntax trivia',
      body: [
        'Frameworks turn over every two years; physics barely moves. Invest your study time in <b>queues, caches, locks, backpressure, consensus, failure isolation, and data modeling</b> — models that transfer effortlessly across every language and AI stack.',
      ],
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
      title: 'Stay calm amidst weekly AI hype cycles',
      body: [
        'Chasing every viral launch drains focus without improving shipped systems. Adopt tools that demonstrably cut friction in your real workflow, run small 2-day trials, and tune out breathless timelines.',
        'Steady compounding beats frantic tool-hopping.',
      ],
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
      title: 'Teach, review, and write to compound your edge',
      body: [
        'Nothing locks in understanding faster than explaining it to others: mentor a teammate through a tricky bug, write honest postmortems, draft short RFCs, and review diffs thoughtfully. Your ceiling rises every quarter while passive users plateau.',
      ],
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
      title: 'A weekly habit loop to stay sharp',
      body: [
        'Resist reflexive offloading: run explain-back tests on diffs, keep one deliberate hands-on rep weekly, read primary source/postmortems, timebox 20 minutes solo on bugs, spar with AI instead of copying, prioritize fundamentals over hype, and teach what you learn.',
      ],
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
  'Writing is thinking at scale — write crisp 1-page RFCs, prove alternatives considered, capture durable ADRs, draw honest trust-boundary diagrams, and keep async feedback fast.',
  6,
  'intermediate',
  ['alignment', 'reversibility', 'confidence', 'cognitiveLoad'],
  [
    ['req', 'draft / comment'],
    ['res', 'clear decision'],
    ['mine', 'trade-off check'],
    ['write', 'ADR archive'],
    ['poison', 'doc bloat'],
  ],
  [
    { text: 'When to write a design doc and the 1-page RFC anatomy', step: 1 },
    { text: 'Alternatives considered and quantifying real trade-offs', step: 3 },
    { text: 'ADRs that capture context and honest boundary diagrams', step: 5 },
    { text: 'Timeboxed feedback, status badges, and crisp PR updates', step: 7 },
    { text: 'Avoiding novel-length docs and post-hoc rubber stamps', step: 10 },
  ],
  [
    {
      short: 'Why write',
      chapter: 'insight',
      title: 'Writing is thinking made visible at scale',
      body: [
        'In your head, every architecture works smoothly. Put it on one page with concrete data flows and hand-waving instantly breaks. Clear writing lets ten engineers spot a fatal flaw in 15 minutes — before anyone spends three sprints coding it.',
        'Good docs compress weeks of rework into one calm afternoon.',
      ],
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
      title: 'Write before expensive or irreversible work',
      body: [
        'Skip docs for 2-hour reversible refactors. Write an RFC whenever a change crosses team boundaries, alters public APIs or schemas, costs serious money, or takes more than a few days to unwind.',
        'Match document weight to decision risk.',
      ],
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
      title: 'Anatomy of a crisp 1-page RFC',
      body: [
        'Busy teammates actually finish short docs. Stick to six tight sections: <b>Context</b> (why now), <b>Goals & Non-Goals</b> (what is explicitly out), <b>Proposal</b>, <b>Alternatives Considered</b>, <b>Risks & Mitigations</b>, and <b>Rollout / Rollback</b>.',
        'Non-goals prevent half of all scope-creep comments.',
      ],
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
      title: 'Prove you explored the space with alternatives',
      body: [
        'A proposal without runner-up options reads like a sales pitch. Include 2–3 serious alternatives (always including “do nothing / boring option”) and state concretely why each lost — saving reviewers from re-suggesting ideas you already eliminated.',
      ],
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
      title: 'State explicit trade-offs with real numbers',
      body: [
        'Ban words like “fast,” “scalable,” and “cheap.” Replace them with back-of-the-envelope numbers: <b>4,000 QPS, 180 GB/yr, $620/mo, p95 &lt; 80 ms, 2 weeks build</b>. Numbers turn vague opinion fights into crisp engineering comparisons.',
      ],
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
      title: 'Capture durable context in short ADRs',
      body: [
        'Six months later, someone asks “why on earth did we pick Postgres over Dynamo?” An <span class="term">Architecture Decision Record (ADR)</span> lives right inside git (<code>docs/adr/</code>), capturing <b>Context, Decision, and Consequences</b> in half a page so future teams don’t relitigate blindly.',
        'Immutable history beats faded Slack threads.',
      ],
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
      title: 'Draw diagrams that reveal data & trust boundaries',
      body: [
        'Boxes floating with unlabeled lines hide every hard bug. Label every arrow with <b>protocol, direction, sync vs async</b>, and draw dashed boxes around <b>VPC, tenant, or untrusted auth boundaries</b>. One honest picture replaces three paragraphs.',
      ],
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
      title: 'Scope feedback with pre-reads and a decision owner',
      body: [
        'Never paste an RFC at 4 PM and expect consensus. Send it as a <b>silent pre-read</b> 24 hours ahead, set a timeboxed comment deadline (e.g., Thursday 5 PM), ask specific review questions, and name one <b>decision owner</b> who breaks ties.',
        'Focused prompts get sharper feedback than “thoughts?”.',
      ],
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
      title: 'Keep document lifecycle status loud and visible',
      body: [
        'Nothing confuses new hires faster than implementing an abandoned 2023 draft. Stamp a bold header badge — <b>Draft → Proposed → Accepted → Superseded by ADR-022</b> — and update it the day a decision closes.',
        'Link the replacement directly so readers never hit dead ends.',
      ],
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
      title: 'Apply the same craft to PR descriptions & async updates',
      body: [
        'Treat every PR description and Slack update like a micro-doc: <b>Why</b> (problem), <b>What</b> (key change), <b>Risk</b> (blast radius), <b>Verified</b> (tests/screenshots), and <b>Rollback</b>. Async clarity frees teammates from endless status meetings.',
        'Clear context shrinks review turnaround from days to hours.',
      ],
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
      title: 'Anti-patterns: novels, rubber stamps, and bike-sheds',
      body: [
        'Watch three traps: <b>15-page novels</b> nobody finishes, <b>post-hoc docs</b> written after code merged just to tick a box, and <b>endless comment bike-shedding</b> on naming instead of actual failure modes.',
        'If it drags past two days, jump on a 20-minute call and log the outcome.',
      ],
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
      title: 'Write short, honest docs that unblock action',
      body: [
        'Write before costly or one-way changes using a tight 1-page RFC, include real alternatives and numbers, archive context in ADRs, draw labeled trust-boundary diagrams, timebox feedback under a clear owner, stamp status badges, and summarize PRs crisply.',
      ],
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
  'Syntax is free; judgment is scarce. Master one-way vs two-way doors, innovation tokens, global simplicity, de-risking first, knowing when NOT to build, and calibrated uncertainty.',
  6,
  'intermediate',
  ['reversibility', 'coupling', 'blastRadius', 'alignment'],
  [
    ['req', 'decision option'],
    ['res', 'high-leverage call'],
    ['mine', 'risk probe'],
    ['poison', 'premature hype'],
    ['ping', 'disagree/commit'],
  ],
  [
    { text: 'Two-way vs one-way doors and innovation-token budgets', step: 1 },
    { text: 'Global simplicity over local cleverness, and sequencing risk', step: 3 },
    { text: 'When NOT to build and spotting premature abstraction', step: 5 },
    { text: 'Framing ambiguity, disagree-and-commit, and calibrated uncertainty', step: 7 },
    { text: 'Designing for the stranger maintaining your code in 18 months', step: 10 },
  ],
  [
    {
      short: 'Judgment',
      chapter: 'insight',
      title: 'Syntax is free; engineering judgment is the bottleneck',
      body: [
        'AI can generate five technically working architectures in a minute. Choosing the <b>right one</b> for your team’s headcount, traffic, timeline, and risk tolerance is pure <span class="term">judgment</span> — the skill that separates senior engineers from ticket takers.',
      ],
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
      title: 'Separate two-way doors from one-way doors',
      body: [
        'Most choices are <b>two-way doors</b> (copy, internal helper, feature flag) — decide fast, ship, and reverse if wrong. Reserve heavy RFCs and consensus for <b>one-way doors</b> (public APIs, core schemas, data migrations, multi-year vendor contracts).',
        'Treating reversible tweaks like treaties kills team velocity.',
      ],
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
      title: 'Choose boring technology and budget innovation tokens',
      body: [
        'Every brand-new database or framework carries unknown failure modes at 2 AM. Assume your company gets <b>~3 innovation tokens</b> total — spend them solely on what differentiates your product, and run boring, battle-tested Postgres/queues everywhere else.',
        'Novelty belongs in your product, not your plumbing.',
      ],
      callout: {
        kind: 'tip',
        text: 'Pick tech for its operational maturity and hiring pool, not launch-week Twitter applause.',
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
      title: 'Global system simplicity beats local cleverness',
      body: [
        'A shiny event-driven microservice might look tidy inside one repo while doubling network hops, deploys, and failure modes across the whole org. Always step back and judge the complexity of the <b>entire system</b>, not one isolated package.',
      ],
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
      title: 'De-risk the scariest assumption in Week 1',
      body: [
        'Teams love polishing easy UI buttons while postponing the terrifying unknown (<i>can their legacy ERP handle 200 webhooks/s?</i>). Flip the order: run a <b>2-day spike</b> against the biggest risk first so surprises surface while pivoting is cheap.',
      ],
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
      title: 'The highest-leverage code is code you never build',
      body: [
        'Before designing a custom workflow engine, ask three cheaper questions: can we <b>delete</b> this stale feature? <b>Buy</b> a commodity SaaS tool? Or fix a 2-minute <b>human process</b> instead of maintaining software for five years?',
        'Every line shipped demands monitoring, tests, and upgrades.',
      ],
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
      title: 'Spot premature optimization and abstraction',
      body: [
        'Adding Redis clusters for 5 QPS or inventing plug-in registries for one customer doubles bugs without paying rent. Optimize <b>only after profiling</b>; abstract <b>only after the third concrete duplicate</b> (Rule of Three).',
      ],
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
      title: 'Turn ambiguity into concrete options + a recommendation',
      body: [
        'Never dump an open-ended dilemma on your lead (“what should we do?”). Bring <b>2–3 crisp options</b> with cost, timeline, and risk — ending with a clear <b>“I recommend B because X”</b> so decisions move in one meeting.',
      ],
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
      title: 'Disagree without ego — then commit completely',
      body: [
        'Steelman the strongest argument <i>against</i> your own proposal first; you gain instant trust and spot blind spots faster. Once the decision owner calls it, drop the grudge and <b>disagree and commit</b> so the team executes as one unit.',
      ],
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
      title: 'Practice calibrated uncertainty out loud',
      body: [
        'Senior credibility grows when you say <i>“I don’t know yet — here is the 2-day benchmark we’ll run to find out.”</i> Fake confidence traps teams in bad estimates, whereas honest confidence intervals let leaders manage real risk.',
        'Pair every unknown with the cheapest experiment that closes it.',
      ],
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
      title: 'Optimize for the stranger debugging this in 18 months',
      body: [
        'Heroic cleverness impresses reviewers today and pages an exhausted new hire next year. Choose obvious names, shallow nesting, crisp invariants, and predictable failure modes — leaving systems calmer and easier to change than you found them.',
      ],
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
      title: 'Judgment compounds faster than typing speed',
      body: [
        'Move fast on two-way doors and slow down on one-way doors, spend innovation tokens sparingly on boring tech, favor global simplicity, de-risk the scariest assumption first, skip building what you can delete or buy, frame options clearly, and stay honestly calibrated.',
      ],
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
  'Solve business problems, not just tickets — tie engineering work to P&L, pick Staff+ archetypes, balance glue work, say no with data, run migrations, mentor, and own customer outcomes.',
  6,
  'intermediate',
  ['alignment', 'unitCost', 'confidence', 'skillRetention'],
  [
    ['req', 'stakeholder ask'],
    ['res', 'customer outcome'],
    ['mine', 'data / trade-off'],
    ['ping', 'influence / align'],
    ['write', 'paved road'],
  ],
  [
    { text: 'Tying technical choices (latency, evals, reliability) to revenue & P&L', step: 0 },
    { text: 'Staff+ archetypes and leading through influence without authority', step: 2 },
    { text: 'Balancing “Being Glue” with hands-on technical credibility', step: 4 },
    { text: 'Saying no with data, executive translation, and high-trust migrations', step: 5 },
    { text: 'Mentoring with questions and owning customer outcomes (SDE + FDE)', step: 8 },
  ],
  [
    {
      short: 'Beyond tickets',
      chapter: 'insight',
      title: 'Great engineers solve business problems, not tickets',
      body: [
        'Closing 30 Jira cards that nobody uses creates zero impact. Pause before coding to ask: <b>who is blocked, what moves retention or revenue, and what is the smallest change that unlocks it?</b>',
        'AI executes tickets; engineers own outcomes.',
      ],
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
      title: 'Translate latency, reliability, and evals into P&L',
      body: [
        'Executives rarely fund “clean up Redis.” Translate engineering bets into business math: <b>−300 ms checkout p95 lifts conversion 1.2%</b>; caching cuts GPU bills <b>$40k/mo</b>; golden evals cut support escalations <b>30%</b>.',
        'Speak impact to win real investment.',
      ],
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
      title: 'Four Staff+ archetypes to match what your org needs',
      body: [
        'Senior leadership isn’t one mold. Will Larson describes four archetypes: <b>Tech Lead</b> (guides one team’s execution), <b>Architect</b> (owns technical direction across teams), <b>Solver</b> (dives into hairy crises), and <b>Right Hand</b> (scales an exec’s judgment).',
        'Shift shape as company bottlenecks evolve.',
      ],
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
      title: 'Lead through influence, never positional authority',
      body: [
        'Most cross-team engineers hold zero org-chart authority over peer teams. You earn followership through four levers: <b>technical credibility</b> (you’ve shipped hard fixes), <b>clarity</b> (short docs), <b>empathy</b> (solving their pain), and <b>reliable follow-through</b>.',
        'People adopt proposals that make their own week calmer.',
      ],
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
      title: '“Being Glue” — vital, but guard your technical edge',
      body: [
        'Spotting dropped handoffs, clarifying specs, and coordinating launches (<span class="term">glue work</span>) makes entire teams succeed. The trap: doing <i>only</i> glue erodes hands-on engineering credibility over time. Keep shipping real systems alongside coordination — and share glue openly.',
      ],
      callout: {
        kind: 'warn',
        text: 'Make invisible glue work visible in reviews and rotate coordination across the team.',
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
      title: 'Say no with data and trade-offs, never a flat wall',
      body: [
        'A flat “no, we don’t have time” paints engineering as obstructive. Say <i>“yes, if”</i> with concrete costs: <b>“Adding SSO this sprint pushes billing v2 by 3 weeks — or we can ship magic links in 2 days now.”</b> Give leaders the wheel.',
      ],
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
      title: 'Tailor altitude: exec summary vs engineering detail',
      body: [
        'Executives want <b>risk, impact, timeline, and what decision they owe</b> in three lines. Engineers want <b>rollout steps, schema diffs, invariants, and rollback</b>. Put the 3-line summary at the very top of every doc and expand mechanics below.',
        'Same truth, tailored altitude — zero spin.',
      ],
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
      title: 'Run high-trust migrations via paved roads',
      body: [
        'Cross-team migrations fail when you send angry Jira tickets demanding rewrites. Build a <b>paved road</b> — codemods, starter kits, dual-write adapters, and canary dashboards — migrate the easiest team first as proof, then track clear opt-in milestones until the legacy path retires.',
      ],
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
      title: 'Multiply the team with questions, not hero coding',
      body: [
        'Jumping in at midnight to rewrite a teammate’s PR makes you the bottleneck forever. Coach with sharp questions: <i>“What happens if this retry fires twice?”</i> Let them drive the keyboard, share credit visibly, and grow leaders who outpace you.',
      ],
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
      title: 'Own customer outcomes: the SDE + FDE fusion',
      body: [
        'The strongest AI-era engineers blend <b>software rigor (SDE)</b> with <b>forward-deployed proximity (FDE)</b>. Watch real customers use your feature, read real failing traces, fix rough integration edges fast, then fold durable patterns back into the core platform.',
      ],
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
      title: 'Measure impact after launch — kill what misses',
      body: [
        'Shipping isn’t the finish line. Two weeks post-launch, pull the real metric: did retention move, latency drop, or eval pass^k climb? Share a crisp 4-line readout with everyone involved — and boldly sunset experiments that missed.',
        'Honest scoreboards prevent feature graveyards.',
      ],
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
      title: 'Compounding engineering leadership in the AI era',
      body: [
        'Code gets faster every quarter; trust, judgment, and customer insight compound over decades. Tie technical bets to P&L, pick the right Staff+ archetype, balance glue with craft, say no with trade-offs, pave migrations, coach teammates, and own real user outcomes.',
      ],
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
