import { block, db, crowd, device, zone, queue, ghost, link, panel, lesson } from './helpers.js';

// ======================== MOD 04: OOP & CLEAN DESIGN PRINCIPLES ========================

// ---------------------------------------------------------------------------
// Lesson 1: Complexity & Deep Modules (6m, beginner, 12 steps)
// ---------------------------------------------------------------------------
const deepModules = lesson(
  'deep-modules',
  'Complexity & Deep Modules',
  'Keep software simple as it grows by hiding real work behind narrow, honest interfaces — Ousterhout and Sandi Metz distilled.',
  6,
  'beginner',
  ['cognitiveLoad', 'coupling', 'rework', 'quality'],
  [
    ['req', 'call / message'],
    ['res', 'simple contract'],
    ['poison', 'leak / friction'],
    ['write', 'state change'],
  ],
  [
    { text: 'Recognize the symptoms of accidental complexity early', step: 0 },
    { text: 'Prefer deep modules over over-wrapped shallow classes', step: 1 },
    { text: 'Hide internal details and pull complexity downward', step: 3 },
    { text: 'Design errors out of existence at the API boundary', step: 5 },
    { text: 'Use POODR messages, composition, and strategic thinking', step: 6 },
    { text: 'Write comments that explain why, not what', step: 9 },
  ],
  [
    {
      short: 'Complexity',
      chapter: 'problem',
      title: 'Three symptoms tell you complexity is winning',
      body: [
        'Ousterhout calls complexity anything that makes a system hard to understand or modify. Its two everyday symptoms are <span class="term">change amplification</span> (one tiny tweak forces edits across eight files) and high <span class="term">cognitive load</span> (how much state you juggle to change one line).',
        'Worst of all are <b>unknown unknowns</b>: hidden couplings you only discover after production breaks.',
      ],
      callout: {
        kind: 'warn',
        text: 'If you cannot name every file affected by a change before editing, you are facing unknown unknowns.',
      },
      metrics: { cognitiveLoad: 'extreme', coupling: 'tangled', rework: 'massive', quality: 'dirty' },
      scene: {
        entities: {
          edit: device(-14, 0, { label: '1-line tweak' }),
          hub: block(-1, 0, { s: 4.4, h: 46, color: 'orange', glyph: 'alert', label: ['Change Spread', '8 files touched'], cpu: 0.9, heat: 0.85, tags: [{ text: 'unknown unknowns', tone: 'red' }] }),
          files: crowd(9, 16, -7, 7, 8, 'coupled callers'),
          card: panel({ x: -1, y: -9 }, 'Complexity Symptoms', [
            '! Change amplification · 1 edit -> N files',
            '! Cognitive load       · too much in RAM',
            '! Unknown unknowns     · hidden surprises',
            '# Goal: shrink surface, hide details',
          ], { icon: 'alert', w: 245 }),
        },
        links: {
          eh: link('edit', 'hub', ['edit', 'hub'], { label: 'add field' }),
          hf: link('hub', 'files', ['hub', 'files'], { label: 'ripple', fail: 0.4 }),
        },
        flows: [
          { route: ['eh'], kind: 'req', rate: 2.0 },
          { route: ['hf'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Shallow trap',
      chapter: 'problem',
      title: 'Shallow modules hide almost nothing behind wide APIs',
      body: [
        'A <span class="term">shallow module</span> has a broad interface whose learning cost rivals its tiny implementation. Classic example: an over-wrapped Java stack with <code>UserDto</code>, <code>UserValidator</code>, <code>UserMapper</code>, and <code>UserService</code> just to save one row.',
        'Tiny pass-through classes multiply cognitive load without removing any real complexity.',
      ],
      metrics: { cognitiveLoad: 'high', coupling: 'tight', rework: 'high', quality: 'dirty' },
      scene: {
        entities: {
          caller: device(-15, 0, { label: 'caller' }),
          w1: block(-6, 0, { s: 3.1, h: 24, color: 'orange', glyph: 'layers', label: ['Helper', '1 line'] }),
          w2: block(3, 0, { s: 3.1, h: 24, color: 'orange', glyph: 'layers', label: ['Wrapper', '2 lines'] }),
          w3: block(12, 0, { s: 3.1, h: 24, color: 'orange', glyph: 'layers', label: ['Impl', '4 lines'] }),
          card: panel({ x: 3, y: -9 }, 'Shallow Pass-Through', [
            '! getUser(id) -> mapper.toDto(',
            '!   service.load(repo.fetch(id)))',
            '# 4 files opened for 1 query',
          ], { icon: 'bug', w: 235 }),
        },
        links: {
          a: link('caller', 'w1', ['caller', 'w1']),
          b: link('w1', 'w2', ['w1', 'w2']),
          c: link('w2', 'w3', ['w2', 'w3']),
        },
        flows: [{ route: ['a', 'b', 'c'], kind: 'poison', rate: 2.2 }],
      },
    },
    {
      short: 'Deep modules',
      chapter: 'solution',
      title: 'Deep modules pack rich power behind tiny interfaces',
      body: [
        'Think of a tall, narrow iceberg: a tiny API on top, substantial machinery below. Unix file I/O is the gold standard — five verbs (<code>open</code>, <code>read</code>, <code>write</code>, <code>lseek</code>, <code>close</code>) conceal page caches, disk scheduling, and permissions. Durability is not hidden: you must call <code>fsync</code>.',
        'Measure module value by <b>benefit delivered minus interface cost</b>.',
      ],
      changes: ['+ Narrow, high-leverage interface', '+ Rich internals hidden below'],
      metrics: { cognitiveLoad: 'low', coupling: 'deep', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          caller: device(-13, 0, { label: 'app code' }),
          api: block(-2, -6, { s: 3.6, h: 24, color: 'blue', glyph: 'code', label: ['open/read/write', '5 verbs'] }),
          deep: block(-2, 3, { s: 4.8, h: 52, color: 'green', glyph: 'layers', label: ['Kernel VFS', 'cache · blocks · ACL'], tags: [{ text: 'deep module', tone: 'green' }] }),
          disk: db(12, 3, { r: 1.9, h: 38, glyph: 'database', label: 'NVMe / ext4' }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -235 }, 'Deep vs Shallow Modules', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['API Surface', 'Internals', 'Cog. Load'],
            rows: [
              { label: 'Shallow', cells: [{ text: 'Wide / chatty', tone: 'bad' }, { text: '1–4 lines', tone: 'warn' }, { text: 'High (leaks)', tone: 'bad' }] },
              { label: 'Deep', cells: [{ text: '5 clean verbs', tone: 'good' }, { text: 'Rich engine', tone: 'info' }, { text: 'Low (hidden)', tone: 'good' }] },
            ],
          }),
        },
        links: {
          ca: link('caller', 'api', ['caller', 'api'], { label: 'tiny API' }),
          ad: link('api', 'deep', ['api', 'deep']),
          dk: link('deep', 'disk', ['deep', 'disk']),
        },
        flows: [
          { route: ['ca', 'ad'], kind: 'res', rate: 1.8 },
          { route: ['dk'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Info hiding',
      chapter: 'technique',
      title: 'Eliminate information leakage across boundaries',
      body: [
        '<span class="term">Information hiding</span> keeps each design decision — storage format, wire encoding, lock strategy — inside one module. When a caller parses raw SQL error codes or knows a file uses JSON instead of protobuf, that decision has <b>leaked</b>.',
        'Watch for <i>temporal decomposition</i>: splitting “read, validate, write” classes forces all three to share the same file format.',
      ],
      metrics: { cognitiveLoad: 'low', coupling: 'isolated', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.8, h: 38, color: 'blue', glyph: 'code', label: ['Billing', 'calls store()'] }),
          zbox: zone(-4, 15, -8, 8, 'HIDDEN INTERNALS'),
          mod: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'lock', label: ['LedgerStore', 'owns format'] }),
          dbx: db(11, 0, { r: 1.8, h: 36, glyph: 'database', label: 'Protobuf / SQL' }),
          card: panel({ x: 0, y: -9 }, 'Hide vs Leak', [
            '! Leak: catch (pgErr.code === "23505")',
            '= Hide: catch (DuplicateEntryError)',
            '# Swap storage -> zero caller edits',
          ], { icon: 'shield', w: 245 }),
        },
        links: {
          am: link('app', 'mod', ['app', 'mod'], { label: 'save(entry)' }),
          md: link('mod', 'dbx', ['mod', 'dbx'], { label: 'private schema' }),
        },
        flows: [
          { route: ['am'], kind: 'res', rate: 1.8 },
          { route: ['md'], kind: 'write', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Pull down',
      chapter: 'technique',
      title: 'Pull complexity downward so callers stay simple',
      body: [
        'It is far better for one module author to solve a tricky problem once than for twenty callers to handle it poorly. Choose sensible defaults internally — like connection pooling, or retry with jitter (random delay) for idempotent requests (GET, or with an idempotency key) — instead of dumping 14 configuration flags onto every consumer.',
        'Only expose a knob when callers genuinely know something the module cannot.',
      ],
      changes: ['~ Defaults & retries moved inside'],
      metrics: { cognitiveLoad: 'small', coupling: 'deep', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          callers: crowd(-16, -9, -6, 6, 6, '20 callers'),
          api: block(-1, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['HttpClient', 'get(url)'], tags: [{ text: '1 simple call', tone: 'green' }] }),
          cfg: block(12, 0, { s: 3.6, h: 36, color: 'blue', glyph: 'settings', label: ['Defaults', 'pool · backoff · TLS'] }),
          card: panel({ x: 0, y: -9 }, 'Pull Complexity Down', [
            '! Bad:  fetch(u, pool, retry, jitter, tls)',
            '= Good: client.get(url)  // sane defaults',
            '# Override only when caller knows best',
          ], { icon: 'sparkles', w: 250 }),
        },
        links: {
          ca: link('callers', 'api', ['callers', 'api']),
          ac: link('api', 'cfg', ['api', 'cfg'], { label: 'absorbed' }),
        },
        flows: [{ route: ['ca', 'ac'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'Define out',
      chapter: 'insight',
      title: 'Design errors out of existence at the contract level',
      body: [
        'Every exception adds a branch callers forget to test. Often you can redefine the operation so no error exists: Java’s <code>map.remove(key)</code> succeeds cleanly when a key is already absent, Python’s slicing clamps out-of-range bounds, and <code>findUsers()</code> returns <code>[]</code> instead of <code>null</code>.',
        'Reserve exceptions for conditions the module truly cannot fulfill.',
      ],
      metrics: { cognitiveLoad: 'low', coupling: 'loose', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          bad: block(-10, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'alert', label: ['throw NotFound', 'try/catch sprawl'], heat: 0.7 }),
          good: block(9, 0, { s: 4.2, h: 46, color: 'green', glyph: 'check', label: ['No-op / Clamp', 'clean invariant'], tags: [{ text: 'fewer branches', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Errors Defined Out', [
            '= delete(missingKey) -> no-op (idempotent)',
            '= search(query)      -> [] (never null)',
            '= slice(str, -2, 99) -> clamp to bounds',
            '! Still throw on corrupt data or I/O loss',
          ], { icon: 'check', w: 250 }),
        },
        links: {
          fix: link('bad', 'good', ['bad', 'good'], { style: 'dashed', label: 'redefine semantics' }),
        },
        flows: [{ route: ['fix'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'POODR msgs',
      chapter: 'solution',
      title: 'Message-centric OOP: ask for what, never how',
      body: [
        'Sandi Metz (<i>POODR</i>) argues design lives in the <b>messages between objects</b>, not their class trees. Tell an object <i>what</i> you need instead of reaching through its guts: call <code>order.shippingZip()</code> rather than <code>order.customer.address.zip</code>.',
        'Passing clean messages honors the Law of Demeter and frees classes to reorganize internally.',
      ],
      metrics: { cognitiveLoad: 'low', coupling: 'loose', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          me: block(-12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'message', label: ['Invoice', 'asks "what"'] }),
          ord: block(1, 0, { s: 4.0, h: 42, color: 'green', glyph: 'boxes', label: ['Order', 'owns traversal'] }),
          adr: block(13, 0, { s: 3.2, h: 32, color: 'slab', glyph: 'lock', label: ['Address', 'private'] }),
          card: panel({ x: 0, y: -9 }, 'Tell, Don’t Ask', [
            '! order.getCustomer().getAddr().getZip()',
            '= order.shippingZip()  // 1 message',
            '# Caller depends on Order alone',
          ], { icon: 'message', w: 245 }),
        },
        links: {
          a: link('me', 'ord', ['me', 'ord'], { label: 'shippingZip()' }),
          b: link('ord', 'adr', ['ord', 'adr'], { style: 'dashed', label: 'internal' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 1.8 }],
      },
    },
    {
      short: 'Duck & comp',
      chapter: 'technique',
      title: 'Duck typing and composition beat brittle inheritance',
      body: [
        'Subclassing couples child to parent internals — change one base method and five children surprise you. Instead, trust small shared <b>roles</b> (duck typing: any object exposing <code>prepare(trip)</code>) and compose collaborators like <code>Gear</code> delegating diameter to <code>Wheel</code>.',
        'Favor <i>has-a</i> delegation over deep <i>is-a</i> hierarchies.',
      ],
      changes: ['+ Small role contract (prepare)', '− Fragile 4-level class tree'],
      metrics: { cognitiveLoad: 'low', coupling: 'loose', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          trip: block(-11, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'workflow', label: ['Trip', 'prepare(trip)'] }),
          r1: block(8, -9, { s: 3.3, h: 32, color: 'green', glyph: 'settings', label: ['Mechanic', 'role'] }),
          r2: block(8, 0, { s: 3.3, h: 32, color: 'purple', glyph: 'car', label: ['Driver', 'role'] }),
          r3: block(8, 9, { s: 3.3, h: 32, color: 'yellow', glyph: 'package', label: ['Coordinator', 'role'] }),
        },
        links: {
          a: link('trip', 'r1', ['trip', 'r1']),
          b: link('trip', 'r2', ['trip', 'r2']),
          c: link('trip', 'r3', ['trip', 'r3']),
        },
        flows: [
          { route: ['a'], kind: 'res', rate: 1.6 },
          { route: ['b'], kind: 'res', rate: 1.6 },
          { route: ['c'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Strategic',
      chapter: 'tradeoff',
      title: 'Strategic design beats tactical “just make it work”',
      body: [
        '<span class="term">Tactical programming</span> ships hacks fast today and pays compound interest tomorrow until every feature takes weeks. <span class="term">Strategic programming</span> invests 10–20% extra upfront in clean interfaces and small refactors.',
        'Working code is not the finish line; a design that stays easy to change is.',
      ],
      callout: {
        kind: 'insight',
        text: 'Tactical shortcuts pull ahead for a few weeks — strategic teams overtake them permanently within a few months.',
      },
      metrics: { cognitiveLoad: 'contained', coupling: 'deep', rework: 'small', quality: 'verified' },
      scene: {
        entities: {
          tac: block(-10, 0, { s: 4.0, h: 36, color: 'orange', glyph: 'zap', label: ['Tactical', 'fast day 1 · stalls'], heat: 0.75 }),
          str: block(10, 0, { s: 4.2, h: 48, color: 'green', glyph: 'trendingUp', label: ['Strategic', '15% design budget'], tags: [{ text: 'compounds speed', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Speed Over Time', [
            '! Tactical:  quick patch -> exponential drag',
            '= Strategic: clean seam -> steady velocity',
            '# Fix ugly boundaries while touching them',
          ], { icon: 'trendingUp', w: 245 }),
        },
        links: {
          cmp: link('tac', 'str', ['tac', 'str'], { style: 'dashed', label: 'invest 15%' }),
        },
        flows: [{ route: ['cmp'], kind: 'res', rate: 1.3 }],
      },
    },
    {
      short: 'Why comments',
      chapter: 'technique',
      title: 'Comment the why and the contract, never the what',
      body: [
        'Good comments capture information <b>missing from the code</b>: units (<code>ms</code> vs <code>s</code>), invariants, race-condition constraints, and why a simpler approach failed. Interface comments let callers use a module without reading its body.',
        'Delete comments that parrot syntax like <code>// loop over items</code>.',
      ],
      metrics: { cognitiveLoad: 'low', coupling: 'isolated', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          bad: block(-10, 0, { s: 3.8, h: 38, color: 'orange', glyph: 'file', label: ['"What" Noise', '// i += 1'] }),
          good: block(10, 0, { s: 4.0, h: 42, color: 'green', glyph: 'sparkles', label: ['"Why" & Units', 'invariant note'] }),
          card: panel({ x: 0, y: -9 }, 'Useful vs Noise', [
            '! // Increment retry count by 1',
            '= // Jitter prevents thundering herd on',
            '= // region failover; capped at 30_000 ms',
            '= /** Thread-safe; returns UTC epoch ms */',
          ], { icon: 'code', w: 255 }),
        },
        links: {
          t: link('bad', 'good', ['bad', 'good'], { style: 'dashed', label: 'higher signal' }),
        },
        flows: [{ route: ['t'], kind: 'res', rate: 1.2 }],
      },
    },
    {
      short: 'Cohesion',
      chapter: 'insight',
      title: 'Combine tightly related logic; stay general-purpose',
      body: [
        'Breaking one cohesive 50-line algorithm into six 8-line methods often hurts readability: now your brain jumps across six scopes to trace one invariant. Split only when a piece has a <b>clear independent concept</b> or hides real complexity.',
        'Slightly general-purpose modules (like a clean text buffer) stay deeper than one-off feature helpers.',
      ],
      metrics: { cognitiveLoad: '1 file', coupling: 'deep', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          frag: block(-11, 0, { s: 3.8, h: 36, color: 'orange', glyph: 'split', label: ['6 Micro-Fns', 'jump-scroll maze'] }),
          coh: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'boxes', label: ['1 Cohesive Unit', 'reads top-down'], tags: [{ text: 'self-contained', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Right-Sizing Test', [
            '= Can you read it without bouncing files?',
            '= Does the API stay smaller than the body?',
            '= Would a second caller reuse it cleanly?',
          ], { icon: 'scale', w: 250 }),
        },
        links: {
          m: link('frag', 'coh', ['frag', 'coh'], { style: 'dashed', label: 'merge related' }),
        },
        flows: [{ route: ['m'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Checklist before opening any pull request',
      body: [
        'Great design keeps interfaces small, internals cohesive, errors designed away, and dependencies flowing through honest messages rather than deep class trees.',
        'Next up: apply these instincts with concrete guardrails in <b>SOLID & Clean Boundaries</b>.',
      ],
      metrics: { cognitiveLoad: 'low', coupling: 'deep', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          a: block(-11, -3, { s: 3.6, h: 42, color: 'green', glyph: 'layers', label: ['Deep Module', 'tiny API'] }),
          b: block(0, -3, { s: 3.6, h: 42, color: 'blue', glyph: 'message', label: ['Messages', 'what, not how'] }),
          c: block(11, -3, { s: 3.6, h: 42, color: 'purple', glyph: 'shield', label: ['No Leaks', 'errors out'] }),
          card: panel({ x: 0, y: 6 }, 'Ousterhout + Metz Recall', [
            '= Hide storage, wire & lock choices',
            '= Pull edge-case complexity downward',
            '= Prefer composition & duck roles',
            '= Comment invariants, units & the why',
          ], { icon: 'check', w: 255 }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b'], { style: 'dashed' }),
          bc: link('b', 'c', ['b', 'c'], { style: 'dashed' }),
        },
        flows: [{ route: ['ab', 'bc'], kind: 'res', rate: 1.6 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: SOLID & Clean Boundaries (6m, beginner, 12 steps)
// ---------------------------------------------------------------------------
const lldSolid = lesson(
  'lld-solid',
  'SOLID & Clean Boundaries',
  'The five principles that isolate change behind crisp hexagonal ports — extend features in one new file without breaking tests.',
  6,
  'beginner',
  ['rework', 'forkCount', 'coupling', 'quality'],
  [
    ['req', 'call / flow'],
    ['res', 'clean contract'],
    ['poison', 'coupling fault'],
    ['write', 'test double'],
  ],
  [
    { text: 'Spot why a God class kills changeability and tests', step: 0 },
    { text: 'Map all five SOLID principles to clean ports', step: 1 },
    { text: 'Separate actors (SRP) and extend via new classes (OCP)', step: 2 },
    { text: 'Eliminate LSP contract breaks and fat ISP interfaces', step: 4 },
    { text: 'Invert arrows inward (DIP) and test pure core without mocks', step: 8 },
    { text: 'Apply the Rule of Three to avoid premature interfaces', step: 10 },
  ],
  [
    {
      short: 'God class',
      chapter: 'problem',
      title: 'One 1,500-line OrderService breaks on every edit',
      body: [
        'Packing tax math, Stripe HTTP calls, SQL queries, PDF rendering, and SMTP email inside one class breaks <span class="term">Single Responsibility</span>.',
        'Tweaking an invoice footer risks checkout math. Worse, testing a coupon requires Postgres, Stripe, and a live mail server.',
      ],
      callout: {
        kind: 'warn',
        text: 'Names ending in <code>Manager</code>, <code>Helper</code>, or <code>Processor</code> with 12 imports usually hide four jobs inside one blob.',
      },
      metrics: { rework: 'massive', forkCount: '12 forks', coupling: 'tangled', quality: 'dirty' },
      scene: {
        entities: {
          api: device(-14, 0, { label: 'checkout API' }),
          god: block(-1, 0, { s: 5.2, h: 52, color: 'orange', glyph: 'alert', label: ['OrderService', '1,500 lines'], cpu: 0.94, heat: 0.9, tags: [{ text: '4+ reasons to change', tone: 'red' }] }),
          ext: crowd(9, 16, -7, 7, 8, 'Stripe · SQL · SMTP · PDF'),
          card: panel({ x: -1, y: -9 }, 'class OrderService (anti-pattern)', [
            '! calcTax()  + applyCoupon()',
            '! chargeStripeCard()   // HTTP',
            '! insertOrderRow()     // SQL',
            '! renderPdf() + sendEmail()',
          ], { icon: 'bug', w: 235 }),
        },
        links: {
          ag: link('api', 'god', ['api', 'god'], { label: 'POST /order' }),
          ge: link('god', 'ext', ['god', 'ext'], { label: 'hard-coded deps', fail: 0.35 }),
        },
        flows: [
          { route: ['ag'], kind: 'req', rate: 2.0 },
          { route: ['ge'], kind: 'poison', rate: 2.5 },
        ],
      },
    },
    {
      short: 'SOLID map',
      chapter: 'insight',
      title: 'Five principles, one goal: isolate axes of change',
      body: [
        'Strong engineers skip textbook recitals and watch where edits land: adding a new payment vendor should touch <b>one new file</b>, never six existing classes.',
        'Point pure policy (<code>OrderCore</code>) solely at lean ports (<code>PaymentPort</code>, <code>NotifierPort</code>) while vendors plug in outside.',
      ],
      changes: ['+ OrderCore pure domain layer', '+ Small role-focused ports'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          zcore: zone(-14, 1, -7, 7, 'DOMAIN CORE (PURE)'),
          core: block(-6, 0, { s: 4.4, h: 46, color: 'green', glyph: 'boxes', label: ['OrderCore', 'policy only'], tags: [{ text: 'zero SDK imports', tone: 'green' }] }),
          pay: block(9, -6, { s: 3.5, h: 36, color: 'blue', glyph: 'creditCard', label: ['«interface»', 'PaymentPort'] }),
          not: block(9, 6, { s: 3.5, h: 36, color: 'purple', glyph: 'bell', label: ['«interface»', 'NotifierPort'] }),
          card: panel({ x: 0, y: -10 }, 'SOLID Quick Recall', [
            '= S · One actor / reason to change',
            '= O · Extend via new class, not edits',
            '= L · Subtypes honor parent contracts',
            '= I · Small, client-shaped interfaces',
            '= D · Depend inward on abstractions',
          ], { icon: 'shield', w: 245 }),
        },
        links: {
          cp: link('core', 'pay', ['core', 'pay'], { label: 'port' }),
          cn: link('core', 'not', ['core', 'not'], { label: 'port' }),
        },
        flows: [
          { route: ['cp'], kind: 'res', rate: 1.8 },
          { route: ['cn'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'SRP split',
      chapter: 'solution',
      title: 'SRP separates stakeholders, not tiny methods',
      body: [
        '<span class="term">Single Responsibility</span> means one module serves <b>one actor</b>: finance owns tax rules, persistence owns SQL, ops owns invoice formatting. It does not mean “one method per class.”',
        'Split the blob into <code>TaxCalc</code>, <code>OrderRepo</code>, <code>InvoicePdf</code>, and a 35-line <code>OrderCore.place()</code> coordinator.',
      ],
      callout: {
        kind: 'tip',
        text: 'Quick SRP test: describe what the class owns in one crisp sentence without using the word “and.”',
      },
      changes: ['~ Split God class into 4 cohesive units'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'isolated', quality: 'clean' },
      scene: {
        entities: {
          zcore: zone(-15, -3, -7, 7, 'COORDINATOR'),
          core: block(-9, 0, { s: 4.2, h: 46, color: 'green', glyph: 'workflow', label: ['OrderCore', '35 lines'] }),
          tax: block(5, -7, { s: 3.4, h: 34, color: 'blue', glyph: 'sigma', label: ['TaxCalc', 'finance'] }),
          repo: db(14, 0, { r: 1.8, h: 38, glyph: 'database', label: 'OrderRepo' }),
          inv: block(5, 7, { s: 3.4, h: 34, color: 'yellow', glyph: 'file', label: ['InvoicePdf', 'template'] }),
        },
        links: {
          ct: link('core', 'tax', ['core', 'tax']),
          cr: link('core', 'repo', ['core', 'repo']),
          ci: link('core', 'inv', ['core', 'inv']),
        },
        flows: [
          { route: ['ct'], kind: 'res', rate: 1.6 },
          { route: ['cr'], kind: 'write', rate: 1.4 },
          { route: ['ci'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'OCP extend',
      chapter: 'solution',
      title: 'OCP lets Apple Pay ship without editing checkout',
      body: [
        'Under <span class="term">Open/Closed</span>, tested core logic stays closed for modification yet open for extension via new implementations of a port.',
        'Adding <code>ApplePayGateway</code> becomes one isolated file implementing <code>charge(money, key)</code> — zero risky edits inside <code>if (method === "stripe")</code> branches.',
      ],
      changes: ['+ ApplePayGateway plugin class'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          core: block(-11, 0, { s: 4.2, h: 46, color: 'green', glyph: 'boxes', label: ['OrderCore', 'UNTOUCHED'], tags: [{ text: 'closed for edits', tone: 'green' }] }),
          pay: block(0, 0, { s: 3.7, h: 38, color: 'blue', glyph: 'creditCard', label: ['«interface»', 'PaymentPort'] }),
          s1: block(12, -9, { s: 3.2, h: 32, color: 'slab', glyph: 'check', label: ['Stripe', 'existing'] }),
          s2: block(12, 0, { s: 3.2, h: 32, color: 'slab', glyph: 'check', label: ['Adyen', 'existing'] }),
          s3: block(12, 9, { s: 3.2, h: 32, color: 'green', glyph: 'sparkles', label: ['ApplePay', 'NEW file'] }),
        },
        links: {
          cp: link('core', 'pay', ['core', 'pay']),
          p1: link('pay', 's1', ['pay', 's1']),
          p2: link('pay', 's2', ['pay', 's2']),
          p3: link('pay', 's3', ['pay', 's3'], { label: 'plug-in' }),
        },
        flows: [
          { route: ['cp', 'p1'], kind: 'res', rate: 1.4 },
          { route: ['cp', 'p3'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'LSP trap',
      chapter: 'problem',
      title: 'LSP breaks when subtypes lie about their contract',
      body: [
        'Classic <span class="term">Liskov Substitution</span> bug: <code>Square extends Rectangle</code> overrides <code>setWidth(w)</code> to mutate height too, breaking callers that call <code>setWidth(5)</code>, then <code>setHeight(4)</code>, and expect area 20 (they get 16).',
        'Backend twin: <code>ReadOnlyFile extends File</code> throwing <code>UnsupportedOperationException</code> inside <code>write()</code>. Callers can no longer trust the base type.',
      ],
      metrics: { rework: 'high', forkCount: 'many', coupling: 'tight', quality: 'broken' },
      scene: {
        entities: {
          caller: block(-12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'code', label: ['Caller', 'expects File'] }),
          base: block(0, 0, { s: 3.8, h: 38, color: 'yellow', glyph: 'file', label: ['File', 'read() + write()'] }),
          sub: block(12, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'ban', label: ['ReadOnlyFile', 'throws!'], heat: 0.85, tags: [{ text: 'broken stub', tone: 'red' }] }),
          card: panel({ x: 0, y: -9 }, 'LSP Violation Checks', [
            '! Throws on inherited base method',
            '! Tighter preconditions than parent',
            '! Square.setWidth mutates height too',
          ], { icon: 'alert', w: 240 }),
        },
        links: {
          cb: link('caller', 'base', ['caller', 'base'], { label: 'write()' }),
          bs: link('base', 'sub', ['base', 'sub'], { label: 'extends', fail: 0.8 }),
        },
        flows: [{ route: ['cb', 'bs'], kind: 'poison', rate: 2.2 }],
      },
    },
    {
      short: 'LSP fix',
      chapter: 'solution',
      title: 'Model honest capabilities instead of lying hierarchies',
      body: [
        'Replace the faulty base class with separate capability interfaces: <code>Readable</code> and <code>Writable</code>. Now <code>ReadOnlyFile</code> implements only <code>Readable</code>, and invalid writes fail cleanly at compile time.',
        'Likewise, immutable <code>Rectangle</code> and <code>Square</code> both implement <code>Shape.area()</code> without mutating invariants.',
      ],
      changes: ['+ Readable / Writable interfaces', '− Broken File subclass'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          caller: block(-12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'code', label: ['BackupJob', 'Readable only'] }),
          rd: block(0, -6, { s: 3.5, h: 36, color: 'green', glyph: 'eye', label: ['«interface»', 'Readable'] }),
          wr: block(0, 6, { s: 3.5, h: 36, color: 'purple', glyph: 'file', label: ['«interface»', 'Writable'] }),
          ro: block(12, -6, { s: 3.4, h: 34, color: 'green', glyph: 'lock', label: ['ReadOnly', 'File'] }),
          rw: block(12, 6, { s: 3.4, h: 34, color: 'blue', glyph: 'fileKey', label: ['DiskFile', 'R + W'] }),
        },
        links: {
          cr: link('caller', 'rd', ['caller', 'rd'], { label: 'compile-safe' }),
          rr: link('rd', 'ro', ['rd', 'ro']),
          rrw: link('rd', 'rw', ['rd', 'rw']),
          ww: link('wr', 'rw', ['wr', 'rw']),
        },
        flows: [
          { route: ['cr', 'rr'], kind: 'res', rate: 1.6 },
          { route: ['ww'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'ISP bloat',
      chapter: 'problem',
      title: 'Fat interfaces drag unrelated classes into dead stubs',
      body: [
        'A bloated <code>SmartDevice</code> contract declaring <code>print()</code>, <code>scan()</code>, <code>fax()</code>, and <code>staple()</code> forces a tiny receipt printer to stub three methods it can never run.',
        'Adding <code>emailPdf()</code> breaks compilation across every printer driver in the repository.',
      ],
      metrics: { rework: 'high', forkCount: 'many', coupling: 'tight', quality: 'dirty' },
      scene: {
        entities: {
          fat: block(-10, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'layers', label: ['SmartDevice', '4+ methods'], heat: 0.7, tags: [{ text: 'fat interface', tone: 'amber' }] }),
          p1: block(8, -7, { s: 3.4, h: 34, color: 'green', glyph: 'check', label: ['OfficeMFP', 'uses all 4'] }),
          p2: block(8, 7, { s: 3.4, h: 34, color: 'orange', glyph: 'ban', label: ['ReceiptPtr', '3 dead stubs'], tags: [{ text: 'TODO throw', tone: 'red' }] }),
        },
        links: {
          f1: link('fat', 'p1', ['fat', 'p1']),
          f2: link('fat', 'p2', ['fat', 'p2'], { label: 'unused methods', fail: 0.5 }),
        },
        flows: [
          { route: ['f1'], kind: 'res', rate: 1.5 },
          { route: ['f2'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: 'ISP lean',
      chapter: 'solution',
      title: 'Slice contracts by what each caller actually uses',
      body: [
        '<span class="term">Interface Segregation</span> splits one fat contract into lean roles: <code>Printable</code>, <code>Scannable</code>, and <code>Faxable</code>.',
        '<code>ReceiptPrinter</code> implements only <code>Printable</code>, while <code>OfficeMFP</code> implements all three. Fax changes never force receipt-printer rebuilds.',
      ],
      changes: ['~ Split SmartDevice into 3 role ports'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'loose', quality: 'clean' },
      scene: {
        entities: {
          i1: block(-10, -9, { s: 3.2, h: 32, color: 'blue', glyph: 'file', label: ['Printable'] }),
          i2: block(-10, 0, { s: 3.2, h: 32, color: 'purple', glyph: 'scan', label: ['Scannable'] }),
          i3: block(-10, 9, { s: 3.2, h: 32, color: 'yellow', glyph: 'send', label: ['Faxable'] }),
          p1: block(9, -7, { s: 3.5, h: 35, color: 'green', glyph: 'check', label: ['ReceiptPtr', 'clean'] }),
          p2: block(9, 4, { s: 3.8, h: 40, color: 'green', glyph: 'boxes', label: ['OfficeMFP', 'all 3'] }),
        },
        links: {
          a: link('i1', 'p1', ['i1', 'p1']),
          b: link('i1', 'p2', ['i1', 'p2']),
          c: link('i2', 'p2', ['i2', 'p2']),
          d: link('i3', 'p2', ['i3', 'p2']),
        },
        flows: [
          { route: ['a'], kind: 'res', rate: 1.6 },
          { route: ['b'], kind: 'res', rate: 1.2 },
          { route: ['c'], kind: 'res', rate: 1.2 },
          { route: ['d'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'DIP hexagon',
      chapter: 'technique',
      title: 'DIP flips dependency arrows inward (Ports & Adapters)',
      body: [
        'In Clean/Hexagonal Architecture, infrastructure bends to the domain — never the reverse. Inbound adapters (HTTP, CLI, queue consumers) call <b>driver ports</b>, while <code>OrderCore</code> owns <b>driven ports</b> implemented by Stripe and Postgres adapters outside.',
        'Business policy compiles with zero framework or vendor imports.',
      ],
      changes: ['+ Hexagonal driver & driven ports'],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          zin: zone(-16, -8, -9, 9, 'INBOUND'),
          zdom: zone(-5, 5, -9, 9, 'DOMAIN CORE'),
          zout: zone(8, 16, -9, 9, 'OUTBOUND'),
          http: device(-12, -5, { label: 'REST / CLI' }),
          job: device(-12, 5, { label: 'Queue job' }),
          core: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'boxes', label: ['OrderCore', 'pure rules'], tags: [{ text: 'arrows point IN', tone: 'green' }] }),
          pay: block(12, -5, { s: 3.3, h: 34, color: 'slab', glyph: 'creditCard', label: ['Stripe', 'Adapter'] }),
          repo: db(12, 5, { r: 1.7, h: 34, glyph: 'database', label: 'Postgres' }),
        },
        links: {
          hc: link('http', 'core', ['http', 'core'], { label: 'cmd' }),
          jc: link('job', 'core', ['job', 'core'], { label: 'cmd' }),
          pc: link('pay', 'core', ['pay', 'core'], { label: 'impl port' }),
          rc: link('repo', 'core', ['repo', 'core'], { label: 'impl port' }),
        },
        flows: [
          { route: ['hc'], kind: 'req', rate: 1.7 },
          { route: ['jc'], kind: 'req', rate: 1.2 },
          { route: ['pc'], kind: 'res', rate: 1.4 },
          { route: ['rc'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Pure tests',
      chapter: 'technique',
      title: 'Test the pure core fast — no mocking frameworks needed',
      body: [
        'Push I/O to the rim and your pricing, tax, and eligibility logic becomes <b>pure functions</b> — zero mocks, just input → expected output. For side-effecting workflows, constructor-inject tiny in-memory fakes (<code>FakeGateway</code>, <code>InMemRepo</code>).',
        'Hundreds of tests finish in milliseconds with zero brittle mock expectations.',
      ],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          test: block(-13, 0, { s: 3.8, h: 38, color: 'purple', glyph: 'flask', label: ['Unit Test', '12 ms suite'], tags: [{ text: 'zero mock lib', tone: 'green' }] }),
          core: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'boxes', label: ['OrderCore', 'constructor DI'] }),
          fake: block(11, -6, { s: 3.4, h: 34, color: 'yellow', glyph: 'check', label: ['FakePay', 'in-memory'] }),
          mem: db(11, 6, { r: 1.6, h: 34, glyph: 'database', label: 'InMemRepo' }),
          card: panel({ x: -1, y: -9 }, 'Pure Core + Tiny Fakes', [
            'expect(calcTax(1000, "CA")).toBe(82);',
            'const core = new OrderCore(fakePay, mem);',
            'await core.place(cmd);',
            '= assert mem.saved() && fakePay.total()',
          ], { icon: 'code', w: 250 }),
        },
        links: {
          tc: link('test', 'core', ['test', 'core'], { label: 'inject' }),
          cf: link('core', 'fake', ['core', 'fake']),
          cm: link('core', 'mem', ['core', 'mem']),
        },
        flows: [
          { route: ['tc'], kind: 'write', rate: 2.0 },
          { route: ['cf'], kind: 'res', rate: 1.7 },
          { route: ['cm'], kind: 'write', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Rule of 3',
      chapter: 'tradeoff',
      title: 'Spot over-abstraction: wait for the Rule of Three',
      body: [
        'Over-applying SOLID spawns <code>IUserFactoryProvider</code> soup — 28 files for one implementation nobody can trace. Every extra interface adds indirection tax.',
        'Follow the <b>Rule of Three</b>: wait for the third similar case before you extract a shared abstraction. Separately, a port (interface) is worth it at external I/O or a volatile business policy.',
      ],
      callout: {
        kind: 'insight',
        text: 'Concrete classes with clear names are easy to refactor later; wrong premature interfaces harden fast.',
      },
      metrics: { rework: 'small', forkCount: '1 core', coupling: 'deep', quality: 'clean' },
      scene: {
        entities: {
          bad: block(-10, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'gitBranch', label: ['12 Wrappers', 'for 1 impl'], heat: 0.55, tags: [{ text: 'over-abstracted', tone: 'amber' }] }),
          good: block(10, 0, { s: 4.2, h: 44, color: 'green', glyph: 'scale', label: ['Rule of Three', 'just enough'], tags: [{ text: 'I/O + volatile', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'When an Interface Earns Its Keep', [
            '= External I/O: DB, HTTP, clock, queue',
            '= Volatile rule: fees, ranking, discounts',
            '= Shared abstraction: third similar case',
            '! Skip for DTOs & single-impl glue',
          ], { icon: 'scale', w: 250 }),
        },
        links: { cmp: link('bad', 'good', ['bad', 'good'], { style: 'dashed', label: 'simplify' }) },
        flows: [{ route: ['cmp'], kind: 'res', rate: 1.2 }],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Hexagonal boundary blueprint you can reuse everywhere',
      body: [
        'Start every design from a pure core, slice ports by client need (SRP/ISP), enforce honest subtype contracts (LSP), plug extensions cleanly (OCP), and point infra arrows inward (DIP).',
        'Next up: shape the objects inside that core with <b>Domain Modeling & DDD Basics</b>.',
      ],
      metrics: { rework: 'low', forkCount: '1 core', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          zin: zone(-16, -9, -7, 7, 'DRIVER'),
          zdom: zone(-6, 6, -7, 7, 'PURE CORE'),
          zout: zone(9, 16, -7, 7, 'ADAPTERS'),
          api: device(-12.5, 0, { label: 'HTTP / CLI' }),
          core: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'boxes', label: ['OrderCore', 'SRP·OCP·DIP'] }),
          pay: block(12.5, -5, { s: 3.1, h: 32, color: 'blue', glyph: 'creditCard', label: ['Payment'] }),
          repo: db(12.5, 5, { r: 1.6, h: 32, glyph: 'database', label: 'Repo' }),
        },
        links: {
          ac: link('api', 'core', ['api', 'core']),
          pc: link('pay', 'core', ['pay', 'core'], { label: 'impl' }),
          rc: link('repo', 'core', ['repo', 'core'], { label: 'impl' }),
        },
        flows: [
          { route: ['ac'], kind: 'req', rate: 2.0 },
          { route: ['pc'], kind: 'res', rate: 1.5 },
          { route: ['rc'], kind: 'write', rate: 1.5 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: Domain Modeling & DDD Basics (7m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const domainModeling = lesson(
  'domain-modeling',
  'Domain Modeling & DDD Basics',
  'Stop scattering business rules across fat services and raw maps — model rich aggregates, value objects, and crisp bounded contexts.',
  7,
  'intermediate',
  ['defectEsc', 'coupling', 'cognitiveLoad', 'quality'],
  [
    ['req', 'command'],
    ['res', 'domain event'],
    ['poison', 'invariant leak'],
    ['write', 'aggregate tx'],
  ],
  [
    { text: 'Contrast anemic data bags with rich domain objects', step: 0 },
    { text: 'Distinguish Entities from immutable Value Objects', step: 2 },
    { text: 'Enforce invariants in constructors and illegal-state guards', step: 3 },
    { text: 'Size Aggregates right and reference across them by ID', step: 5 },
    { text: 'Separate Bounded Contexts with an Anti-Corruption Layer', step: 9 },
    { text: 'Know when NOT to reach for full DDD', step: 11 },
  ],
  [
    {
      short: 'Anemic trap',
      chapter: 'problem',
      title: 'Anemic models scatter rules across ten services',
      body: [
        'An <span class="term">anemic domain model</span> is a bag of getters and setters with zero behavior. Five different services mutate <code>order.setStatus("PAID")</code> or recalculate <code>total</code>, inevitably drifting out of sync.',
        'Rich domain objects own both data and the rules protecting it: <code>order.pay(money)</code> enforces invariants in one place.',
      ],
      metrics: { defectEsc: 'frequent', coupling: 'tangled', cognitiveLoad: 'high', quality: 'dirty' },
      scene: {
        entities: {
          svcs: crowd(-16, -9, -7, 7, 6, '5 mutating services'),
          bag: block(-1, 0, { s: 4.4, h: 40, color: 'orange', glyph: 'alert', label: ['Order DTO', 'get/set only'], heat: 0.8, tags: [{ text: 'rules leaked out', tone: 'red' }] }),
          rich: block(12, 0, { s: 4.0, h: 46, color: 'green', glyph: 'shield', label: ['Rich Order', 'order.pay()'], tags: [{ text: 'owns invariants', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Anemic vs Rich', [
            '! order.setTotal(sum); order.setStatus("PAID");',
            '= order.confirmPayment(receipt);',
            '# One gate protects the state rules',
          ], { icon: 'shield', w: 255 }),
        },
        links: {
          sb: link('svcs', 'bag', ['svcs', 'bag'], { fail: 0.4 }),
          br: link('bag', 'rich', ['bag', 'rich'], { style: 'dashed', label: 'move rules in' }),
        },
        flows: [
          { route: ['sb'], kind: 'poison', rate: 2.2 },
          { route: ['br'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Ubiquitous',
      chapter: 'insight',
      title: 'Ubiquitous Language aligns code with domain experts',
      body: [
        'Evans’ core insight: engineers and domain experts should share <b>one vocabulary</b> inside Slack, tickets, and code. Stop translating <code>record.flag = 3</code> in your head when underwriters actually say <code>Policy.bind()</code> or <code>Seat.hold()</code>.',
        'When the domain language shifts, rename the model — never leave fossil names behind.',
      ],
      metrics: { defectEsc: 'low', coupling: 'loose', cognitiveLoad: 'small', quality: 'clean' },
      scene: {
        entities: {
          biz: crowd(-15, -9, -5, 5, 5, 'domain experts'),
          lang: block(-1, 0, { s: 4.2, h: 44, color: 'blue', glyph: 'message', label: ['Shared Glossary', '1 vocabulary'] }),
          code: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'code', label: ['Domain Code', 'Policy.bind()'] }),
          card: panel({ x: 0, y: -9 }, 'Speak the Business', [
            '! updateUserRow(id, 4) // vague tech verb',
            '= loan.underwrite(terms) // exact verb',
            '= seat.hold(forMinutes)  // exact verb',
          ], { icon: 'bookmark', w: 245 }),
        },
        links: {
          bl: link('biz', 'lang', ['biz', 'lang']),
          lc: link('lang', 'code', ['lang', 'code'], { heads: 'both' }),
        },
        flows: [{ route: ['bl', 'lc'], kind: 'res', rate: 1.7 }],
      },
    },
    {
      short: 'Entity vs VO',
      chapter: 'solution',
      title: 'Entities have identity; Value Objects are immutable values',
      body: [
        'An <span class="term">Entity</span> carries a stable ID across mutations (two <code>Order</code>s with the same items are still distinct). A <span class="term">Value Object</span> has no ID — equality comes purely from fields (<code>Money(500, "USD")</code>, <code>DateRange(start, end)</code>).',
        'Make Value Objects immutable so sharing them never causes silent aliasing bugs.',
      ],
      changes: ['+ Immutable Money & DateRange VOs'],
      metrics: { defectEsc: 'rare', coupling: 'loose', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          ent: block(-10, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'user', label: ['Entity: Order', 'equal by ID'] }),
          vo: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'lock', label: ['VO: Money', 'immutable · value'] }),
          card: panel({ x: 0, y: -9 }, 'Entity vs Value Object', [
            '= class Money { readonly cents; readonly ccy; }',
            '= add(o): if (ccy !== o.ccy) throw;',
            '=   return new Money(cents + o.cents, ccy);',
          ], {
            icon: 'dollar',
            chart: 'matrix',
            cols: ['Identity', 'Mutable?', 'Equality'],
            rows: [
              { label: 'Entity', cells: [{ text: 'Stable ID', tone: 'info' }, { text: 'Yes (via ops)', tone: 'warn' }, { text: 'By ID', tone: 'info' }] },
              { label: 'Value Obj', cells: [{ text: 'None', tone: 'good' }, { text: 'Immutable', tone: 'good' }, { text: 'By fields', tone: 'good' }] },
            ],
          }),
        },
        links: {
          ev: link('ent', 'vo', ['ent', 'vo'], { label: 'composed of' }),
        },
        flows: [{ route: ['ev'], kind: 'res', rate: 1.6 }],
      },
    },
    {
      short: 'Invariants',
      chapter: 'technique',
      title: 'Make illegal states unrepresentable in your types',
      body: [
        'Rather than sprinkling <code>if (paid && refunded && cancelled)</code> guards across controllers, encode valid shapes directly in your type system: a discriminated union where only <code>PaidOrder</code> carries <code>paidAt</code> and <code>ShippedOrder</code> carries <code>trackingNo</code>.',
        'If a bad state cannot compile, no test or outage has to chase it.',
      ],
      metrics: { defectEsc: '0', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          bad: block(-11, 0, { s: 3.8, h: 38, color: 'orange', glyph: 'alert', label: ['Nullable Soup', 'paidAt?: Date'], heat: 0.7 }),
          good: block(9, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['Tagged Union', 'exact fields'], tags: [{ text: 'compile-safe', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Unrepresentable Illegal States', [
            '= type OrderState =',
            '=   | { kind: "DRAFT"; items: Item[] }',
            '=   | { kind: "PAID";  paidAt: Instant }',
            '=   | { kind: "SHIPPED"; trackId: string }',
          ], { icon: 'braces', w: 255 }),
        },
        links: {
          fix: link('bad', 'good', ['bad', 'good'], { style: 'dashed', label: 'narrow types' }),
        },
        flows: [{ route: ['fix'], kind: 'res', rate: 1.5 }],
      },
    },
    {
      short: 'Valid ctors',
      chapter: 'technique',
      title: 'Always-valid objects: enforce rules in constructors',
      body: [
        'Never allow <code>const r = new DateRange(); r.setStart(t2); r.setEnd(t1);</code> — that leaves a broken object floating in memory. Validate inside the constructor or static factory (<code>DateRange.of(start, end)</code>) and fail immediately if <code>end &lt; start</code>.',
        'Downstream methods can then trust every field without defensive null checks.',
      ],
      changes: ['+ Validated constructor / factory'],
      metrics: { defectEsc: '0', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          in: device(-14, 0, { label: 'raw input' }),
          ctor: block(-1, 0, { s: 4.2, h: 44, color: 'green', glyph: 'shield', label: ['DateRange.of()', 'end >= start'] }),
          ok: block(12, -5, { s: 3.3, h: 34, color: 'green', glyph: 'check', label: ['Valid VO', 'frozen'] }),
          err: block(12, 5, { s: 3.3, h: 34, color: 'orange', glyph: 'ban', label: ['Reject early', 'RangeError'] }),
        },
        links: {
          ic: link('in', 'ctor', ['in', 'ctor']),
          co: link('ctor', 'ok', ['ctor', 'ok'], { label: 'ok' }),
          ce: link('ctor', 'err', ['ctor', 'err'], { style: 'dashed', label: 'bad' }),
        },
        flows: [
          { route: ['ic', 'co'], kind: 'res', rate: 1.8 },
          { route: ['ce'], kind: 'poison', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Aggregates',
      chapter: 'solution',
      title: 'Aggregates define one atomic consistency boundary',
      body: [
        'An <span class="term">Aggregate</span> clusters entities that must stay consistent inside a single database transaction. The <b>Aggregate Root</b> (e.g., <code>Order</code>) is the sole entry gate protecting invariants like “sum of <code>OrderItem</code> prices never exceeds credit cap.”',
        'Callers never mutate child <code>OrderItem</code> rows directly behind the root’s back.',
      ],
      changes: ['+ Order root guarding OrderItems'],
      metrics: { defectEsc: '0', coupling: 'deep', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          caller: device(-14, 0, { label: 'use case' }),
          zagg: zone(-4, 15, -8, 8, 'ORDER AGGREGATE (1 TX)'),
          root: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'lock', label: ['Order', 'Aggregate Root'], tags: [{ text: 'sole gateway', tone: 'green' }] }),
          i1: block(11, -4.5, { s: 3.0, h: 30, color: 'blue', glyph: 'package', label: ['LineItem 1'] }),
          i2: block(11, 4.5, { s: 3.0, h: 30, color: 'blue', glyph: 'package', label: ['LineItem 2'] }),
        },
        links: {
          cr: link('caller', 'root', ['caller', 'root'], { label: 'addItem()' }),
          r1: link('root', 'i1', ['root', 'i1']),
          r2: link('root', 'i2', ['root', 'i2']),
        },
        flows: [{ route: ['cr', 'r1'], kind: 'write', rate: 1.8 }, { route: ['r2'], kind: 'write', rate: 1.4 }],
      },
    },
    {
      short: 'Ref by ID',
      chapter: 'technique',
      title: 'Reference other aggregates by ID, never object graph',
      body: [
        'Vernon’s golden rule: store <code>customerId: CustomerId</code> on <code>Order</code> instead of holding a live <code>Customer</code> object reference. Direct links tempt developers to mutate two aggregates in one transaction, causing lock contention and bloated ORM eager loads.',
        'One transaction, one aggregate — coordinate across boundaries with events.',
      ],
      metrics: { defectEsc: 'rare', coupling: 'loose', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          ord: block(-10, 0, { s: 4.2, h: 44, color: 'green', glyph: 'file', label: ['Order Agg', 'customerId: "c-9"'] }),
          cust: block(10, 0, { s: 4.2, h: 44, color: 'blue', glyph: 'user', label: ['Customer Agg', 'separate tx'] }),
          card: panel({ x: 0, y: -9 }, 'Cross-Aggregate Rule', [
            '! order.customer.creditLimit -= total',
            '= order.customerId = cust.id  // ID ref!',
            '# Keeps transactions small & deadlock-free',
          ], { icon: 'key', w: 250 }),
        },
        links: {
          ref: link('ord', 'cust', ['ord', 'cust'], { style: 'dashed', label: 'ID only (no FK mutation)' }),
        },
        flows: [{ route: ['ref'], kind: 'req', rate: 1.1 }],
      },
    },
    {
      short: 'God aggregate',
      chapter: 'problem',
      title: 'Avoid God aggregates that lock the whole system',
      body: [
        'Putting <code>Post</code> + 10,000 <code>Comments</code> + 50,000 <code>Likes</code> inside one aggregate forces every concurrent like to load megabytes and fight over one row version lock.',
        'Ask: <b>must this update be strictly atomic right now?</b> Usually no — promote <code>Comment</code> to its own small aggregate referencing <code>postId</code>.',
      ],
      metrics: { defectEsc: 'high', coupling: 'tight', cognitiveLoad: 'high', quality: 'broken' },
      scene: {
        entities: {
          users: crowd(-16, -9, -6, 6, 8, '1k concurrent likes'),
          god: block(0, 0, { s: 5.0, h: 52, color: 'orange', glyph: 'alert', label: ['Post Aggregate', '50k child rows'], heat: 0.9, cpu: 0.92, tags: [{ text: 'optimistic lock storm', tone: 'red' }] }),
          small: block(13, 0, { s: 3.4, h: 36, color: 'green', glyph: 'boxes', label: ['Split', 'by postId'] }),
        },
        links: {
          ug: link('users', 'god', ['users', 'god'], { fail: 0.5 }),
          gs: link('god', 'small', ['god', 'small'], { style: 'dashed', label: 'split' }),
        },
        flows: [{ route: ['ug'], kind: 'poison', rate: 2.5 }],
      },
    },
    {
      short: 'Repo & events',
      chapter: 'technique',
      title: 'Repositories persist roots; Domain Events decouple peers',
      body: [
        'Build <b>one Repository per Aggregate Root</b> presenting a collection-like API (<code>get(id)</code>, <code>save(order)</code>) hiding SQL completely. When state changes, record a <span class="term">Domain Event</span> (<code>OrderPlaced</code>) dispatched via an outbox after commit.',
        'Downstream aggregates (Inventory, Billing) react eventually — zero distributed locks.',
      ],
      changes: ['+ OrderRepo + Outbox Domain Events'],
      metrics: { defectEsc: 'rare', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          ord: block(-12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'boxes', label: ['Order', 'emit(OrderPlaced)'] }),
          repo: db(-1, -5, { r: 1.8, h: 36, glyph: 'database', label: 'OrderRepo' }),
          bus: block(-1, 5, { s: 3.6, h: 34, color: 'purple', glyph: 'radio', label: ['Event Outbox', 'post-commit'] }),
          inv: block(12, 0, { s: 3.5, h: 36, color: 'blue', glyph: 'package', label: ['Inventory', 'eventual sync'] }),
        },
        links: {
          or: link('ord', 'repo', ['ord', 'repo']),
          ob: link('ord', 'bus', ['ord', 'bus']),
          bi: link('bus', 'inv', ['bus', 'inv'], { label: 'OrderPlaced' }),
        },
        flows: [
          { route: ['or'], kind: 'write', rate: 1.6 },
          { route: ['ob', 'bi'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Bounded ctx',
      chapter: 'solution',
      title: 'Bounded Contexts give each word one clean meaning',
      body: [
        'One giant <code>Customer</code> class serving the whole company turns into 140 nullable columns. Instead, draw <span class="term">Bounded Contexts</span>: in <b>Billing</b>, a <code>Customer</code> holds tax ID and ledger; in <b>Shipping</b>, it is a recipient name and address.',
        'Map relationships explicitly (Customer-Supplier, Published Language, Shared Kernel).',
      ],
      changes: ['+ Distinct Billing & Shipping models'],
      metrics: { defectEsc: 'rare', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          zb: zone(-15, -2, -7, 7, 'BILLING CONTEXT'),
          zs: zone(2, 15, -7, 7, 'SHIPPING CONTEXT'),
          b: block(-8.5, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'creditCard', label: ['Customer', 'taxId · balance'] }),
          s: block(8.5, 0, { s: 4.0, h: 44, color: 'green', glyph: 'package', label: ['Recipient', 'address · dock'] }),
          card: panel({ x: 0, y: -10 }, 'Context Mapping', [
            '= Same human, two focused models',
            '= Synced via customerId + events',
            '! Never merge into 1 God table',
          ], { icon: 'split', w: 245 }),
        },
        links: {
          evt: link('b', 's', ['b', 's'], { style: 'dashed', label: 'event map' }),
        },
        flows: [{ route: ['evt'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'ACL guard',
      chapter: 'technique',
      title: 'Anti-Corruption Layer stops foreign schemas leaking in',
      body: [
        'Integrating a legacy ERP returning <code>CUST_FLG_2 = "X"</code>? Place an <span class="term">Anti-Corruption Layer (ACL)</span> translator at the boundary that converts ugly external DTOs into your clean domain Value Objects and discards foreign jargon.',
        'When the legacy system changes or retires, only the ACL moves.',
      ],
      metrics: { defectEsc: 'rare', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          erp: block(-13, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'building', label: ['Legacy ERP', 'CUST_FLG_2'], heat: 0.65 }),
          acl: block(-1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'shield', label: ['ACL Layer', 'translate + map'], tags: [{ text: 'quarantine', tone: 'green' }] }),
          dom: block(12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'boxes', label: ['Clean Domain', 'pure model'] }),
        },
        links: {
          ea: link('erp', 'acl', ['erp', 'acl'], { label: 'messy XML' }),
          ad: link('acl', 'dom', ['acl', 'dom'], { label: 'Order VO' }),
        },
        flows: [
          { route: ['ea'], kind: 'poison', rate: 1.3 },
          { route: ['ad'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'When to skip',
      chapter: 'recap',
      title: 'Skip full DDD for simple CRUD — match tool to pain',
      body: [
        'Tactical DDD shines in <b>complex, evolving business rules</b> (fintech ledgers, insurance, booking). For simple admin CRUD tables, internal dashboards, or short-lived prototypes, aggregates and domain events add pure ceremony — use plain transactions and SQL.',
        'Next up: turning tangled brownfield systems into clean models with <b>Legacy Code & Safe Refactoring</b>.',
      ],
      callout: {
        kind: 'tip',
        text: 'Invest heavy DDD only in your <b>Core Domain</b>; keep supporting CRUD subdomains boring and thin.',
      },
      metrics: { defectEsc: 'rare', coupling: 'deep', cognitiveLoad: 'contained', quality: 'verified' },
      scene: {
        entities: {
          crud: block(-10, -2, { s: 3.6, h: 34, color: 'slab', glyph: 'database', label: ['Simple CRUD', 'skip heavy DDD'] }),
          core: block(10, -2, { s: 4.2, h: 46, color: 'green', glyph: 'boxes', label: ['Core Domain', 'full tactical DDD'] }),
          card: panel({ x: 0, y: 6 }, 'DDD Quick Recall', [
            '= Rich model + Ubiquitous Language',
            '= Immutable VOs + valid constructors',
            '= Small Aggregates · ID refs across',
            '= Bounded Contexts + ACL at edge',
          ], { icon: 'bookmark', w: 255 }),
        },
        links: { cmp: link('crud', 'core', ['crud', 'core'], { style: 'dashed', label: 'rule complexity' }) },
        flows: [{ route: ['cmp'], kind: 'res', rate: 1.3 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: Legacy Code & Safe Refactoring (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const refactoringLegacy = lesson(
  'refactoring-legacy',
  'Legacy Code & Safe Refactoring',
  'Change brittle untested systems without big-bang rewrites — characterization tests, seams, sprouts, and strangler migrations.',
  6,
  'intermediate',
  ['defectEsc', 'confidence', 'rework', 'quality'],
  [
    ['req', 'traffic / edit'],
    ['res', 'safe path'],
    ['poison', 'regression'],
    ['write', 'test harness'],
  ],
  [
    { text: 'Define legacy code pragmatically (code without tests)', step: 0 },
    { text: 'Choose Boy Scout evolution over big-bang rewrites', step: 1 },
    { text: 'Spot Fowler’s top smells before refactoring', step: 2 },
    { text: 'Pin behavior with Characterization Tests and Seams', step: 3 },
    { text: 'Apply Sprout, Wrap, Extract & Override, and Strangler Fig', step: 5 },
    { text: 'Separate structural commits and delete dead code safely', step: 9 },
  ],
  [
    {
      short: 'No tests',
      chapter: 'problem',
      title: 'Legacy code is simply code without tests',
      body: [
        'Michael Feathers gives the sharpest definition: <span class="term">legacy code</span> is code without automated tests — even if you wrote it yesterday. Without a safety net, you cannot tell whether a small cleanup preserved behavior or silently broke billing.',
        'The dilemma: to edit safely you need tests, yet to add tests you often must edit first.',
      ],
      metrics: { defectEsc: 'prod', confidence: 'blind', rework: 'massive', quality: 'dirty' },
      scene: {
        entities: {
          dev: device(-14, 0, { label: 'engineer' }),
          leg: block(0, 0, { s: 4.8, h: 48, color: 'orange', glyph: 'alert', label: ['Legacy Blob', '0% tests'], heat: 0.85, tags: [{ text: 'edit-and-pray', tone: 'red' }] }),
          prod: block(13, 0, { s: 3.6, h: 36, color: 'slab', glyph: 'siren', label: ['Production', 'mystery bugs'] }),
        },
        links: {
          dl: link('dev', 'leg', ['dev', 'leg'], { label: 'blind tweak' }),
          lp: link('leg', 'prod', ['leg', 'prod'], { fail: 0.45 }),
        },
        flows: [
          { route: ['dl'], kind: 'req', rate: 1.6 },
          { route: ['lp'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Boy Scout',
      chapter: 'insight',
      title: 'Boy Scout Rule beats the big-bang rewrite trap',
      body: [
        'Rewriting from scratch looks heroic, yet the old system keeps gaining features while your rewrite struggles to rediscover ten years of undocumented edge cases. Most big-bang rewrites stall or ship worse bugs.',
        'Follow the <b>Boy Scout Rule</b>: leave every module slightly cleaner than you found it while shipping real work.',
      ],
      metrics: { defectEsc: 'low', confidence: 'tested', rework: 'small', quality: 'clean' },
      scene: {
        entities: {
          bb: block(-10, 0, { s: 4.0, h: 40, color: 'orange', glyph: 'ban', label: ['Big-Bang v2', '18 mo stall'], heat: 0.75 }),
          bs: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'trendingUp', label: ['Boy Scout', 'tiny weekly wins'], tags: [{ text: 'ships value', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Rewrite vs Evolve', [
            '! Rewrite: freezes product + loses quirks',
            '= Evolve:  test hotspot -> clean slice -> ship',
            '# Focus cleanup on high-churn files',
          ], { icon: 'scale', w: 250 }),
        },
        links: { cmp: link('bb', 'bs', ['bb', 'bs'], { style: 'dashed', label: 'safer path' }) },
        flows: [{ route: ['cmp'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'Code smells',
      chapter: 'problem',
      title: 'Spot the four high-ROI Fowler code smells',
      body: [
        'Before refactoring, name the friction. <b>Long Method</b> hides intent inside 200 lines; <b>Feature Envy</b> digs into another object’s fields; <b>Shotgun Surgery</b> edits 7 files per tweak; <b>Primitive Obsession</b> passes raw strings for money, emails, or zip codes.',
        'Smells guide <i>where</i> to invest — fix smells in code you are actively changing.',
      ],
      metrics: { defectEsc: 'high', confidence: 'low', rework: 'high', quality: 'dirty' },
      scene: {
        entities: {
          card: panel({ x: 0, y: -9 }, 'Smell -> Safe Refactoring', [
            '! Long Method         -> Extract Function',
            '! Feature Envy        -> Move Method',
            '! Shotgun Surgery     -> Consolidate module',
            '! Primitive Obsession -> Money / Email VO',
          ], { icon: 'search', w: 260 }),
          s1: block(-13.5, 2, { s: 3.3, h: 34, color: 'orange', glyph: 'file', label: ['LongFn'] }),
          s2: block(-4.5, 2, { s: 3.3, h: 34, color: 'orange', glyph: 'eye', label: ['Envy'] }),
          s3: block(4.5, 2, { s: 3.3, h: 34, color: 'orange', glyph: 'split', label: ['Shotgun'] }),
          s4: block(13.5, 2, { s: 3.3, h: 34, color: 'orange', glyph: 'hash', label: ['Primitives'] }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Char tests',
      chapter: 'solution',
      title: 'Characterization tests pin what the code actually does',
      body: [
        'A <span class="term">characterization test</span> records current production behavior — <i>including weird quirks</i> — without judging whether it is “right.” Call the function on real inputs, capture its output snapshot, and assert it stays identical.',
        'Now refactoring mistakes flash red in one second instead of hiding until Friday.',
      ],
      changes: ['+ Golden-output characterization suite'],
      metrics: { defectEsc: 'caught', confidence: 'proven', rework: 'low', quality: 'guarded' },
      scene: {
        entities: {
          inp: device(-14, 0, { label: 'real inputs' }),
          leg: block(-2, 0, { s: 4.2, h: 44, color: 'yellow', glyph: 'code', label: ['Legacy Fn', 'black box'] }),
          pin: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'lock', label: ['Golden Assert', 'exact output'], tags: [{ text: 'safety net', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Pin Before Editing', [
            'const out = legacyPrice(orderFixture);',
            '// Snapshot actual behavior as-is:',
            '= expect(out).toMatchSnapshot();',
            '# Fix bugs in a separate commit later',
          ], { icon: 'flask', w: 250 }),
        },
        links: {
          il: link('inp', 'leg', ['inp', 'leg']),
          lp: link('leg', 'pin', ['leg', 'pin'], { label: 'record' }),
        },
        flows: [{ route: ['il', 'lp'], kind: 'write', rate: 1.9 }],
      },
    },
    {
      short: 'Seams',
      chapter: 'solution',
      title: 'Use seams to break dependencies without risky edits',
      body: [
        'A <span class="term">seam</span> lets you swap behavior in tests without rewriting the caller. <b>Parameter seams</b> pass <code>clock</code> or <code>client</code> as args; <b>object seams</b> override a method in a test subclass; <b>link seams</b> stub an imported module at load time.',
        'One clean seam turns an untestable monster into a fast local unit test.',
      ],
      changes: ['+ Parameter / Object / Link seam'],
      metrics: { defectEsc: 'caught', confidence: 'proven', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          fn: block(-11, 0, { s: 4.2, h: 44, color: 'blue', glyph: 'workflow', label: ['Legacy Unit', 'seam inside'] }),
          p: block(8, -9, { s: 3.5, h: 32, color: 'green', glyph: 'unplug', label: ['Parameter Seam', 'pass fake'] }),
          o: block(8, 0, { s: 3.5, h: 32, color: 'purple', glyph: 'gitBranch', label: ['Object Seam', 'override fn'] }),
          l: block(8, 9, { s: 3.5, h: 32, color: 'yellow', glyph: 'layers', label: ['Link Seam', 'swap import'] }),
        },
        links: {
          a: link('fn', 'p', ['fn', 'p']),
          b: link('fn', 'o', ['fn', 'o']),
          c: link('fn', 'l', ['fn', 'l']),
        },
        flows: [{ route: ['a'], kind: 'res', rate: 1.7 }, { route: ['b'], kind: 'res', rate: 1.3 }],
      },
    },
    {
      short: 'Sprout',
      chapter: 'technique',
      title: 'Sprout Method & Class grow clean code beside the blob',
      body: [
        'Need a new tax rule inside a terrifying 800-line function? Do not tangle more lines in place. Write a brand-new, 100% unit-tested <b>Sprout Method</b> (or <b>Sprout Class</b>) and invoke it from <i>one single line</i> inside the legacy code.',
        'New code stays spotless while legacy blast radius stays one line.',
      ],
      changes: ['+ Tested sprout helper, 1-line hook'],
      metrics: { defectEsc: 'caught', confidence: 'tested', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          leg: block(-9, 0, { s: 4.4, h: 44, color: 'orange', glyph: 'file', label: ['800-Line Blob', 'untouched'] }),
          spr: block(10, 0, { s: 4.0, h: 46, color: 'green', glyph: 'sparkles', label: ['Sprout Class', '100% tested'], tags: [{ text: 'new clean island', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'One-Line Hook', [
            'function legacyPost(tx) {',
            '  // ... 799 untestable lines ...',
            '= tx.fee = new FeeGuard().calc(tx);',
            '} // sprout tested in isolation!',
          ], { icon: 'code', w: 250 }),
        },
        links: { hook: link('leg', 'spr', ['leg', 'spr'], { label: '1 line call' }) },
        flows: [{ route: ['hook'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'Wrap method',
      chapter: 'technique',
      title: 'Wrap Method adds cross-cutting rules without editing guts',
      body: [
        'When new behavior runs <i>before or after</i> legacy code — like audit logging, idempotency, or metrics — rename <code>pay()</code> to <code>dispatchPay()</code> and create a fresh <code>pay()</code> wrapper that calls the new tested code then delegates.',
        'Your old logic remains byte-for-byte untouched.',
      ],
      metrics: { defectEsc: 'rare', confidence: 'tested', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          call: device(-14, 0, { label: 'caller' }),
          wrap: block(-1, 0, { s: 4.2, h: 44, color: 'green', glyph: 'shield', label: ['pay() Wrapper', 'audit + guard'] }),
          old: block(12, 0, { s: 3.8, h: 38, color: 'slab', glyph: 'file', label: ['dispatchPay()', 'original body'] }),
        },
        links: {
          cw: link('call', 'wrap', ['call', 'wrap']),
          wo: link('wrap', 'old', ['wrap', 'old'], { label: 'delegates' }),
        },
        flows: [{ route: ['cw', 'wo'], kind: 'res', rate: 1.9 }],
      },
    },
    {
      short: 'Extract ovrd',
      chapter: 'technique',
      title: 'Extract & Override isolates hidden singletons in 3 lines',
      body: [
        'If a method calls <code>new SmsGateway()</code> or <code>Date.now()</code> directly, extract that single expression into a protected helper (<code>makeGateway()</code>). In your test file, subclass the legacy class and override just that one method to return a fake.',
        'For calls in a constructor, pass the object in instead (Parameterize Constructor): an override there is unsafe or ignored.',
      ],
      metrics: { defectEsc: 'caught', confidence: 'proven', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          cls: block(-10, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'code', label: ['OrderJob', 'protected makeGw()'] }),
          sub: block(10, 0, { s: 4.0, h: 42, color: 'green', glyph: 'flask', label: ['TestableOrderJob', 'returns FakeGw'] }),
          card: panel({ x: 0, y: -9 }, 'Extract & Override Call', [
            '= protected makeGw() { return new SmsGw(); }',
            '= // Test subclass:',
            '= class Sub extends OrderJob {',
            '=   makeGw() { return new FakeGw(); } }',
          ], { icon: 'code', w: 255 }),
        },
        links: { ov: link('cls', 'sub', ['cls', 'sub'], { style: 'dashed', label: 'override in test' }) },
        flows: [{ route: ['ov'], kind: 'write', rate: 1.5 }],
      },
    },
    {
      short: 'Strangler Fig',
      chapter: 'solution',
      title: 'Strangler Fig migrates legacy traffic slice by slice',
      body: [
        'Place a thin router in front of the legacy module. Build the clean replacement alongside it and shift traffic gradually — one endpoint, one tenant, shadow-compare responses — until the old path drops to zero traffic and can be deleted.',
        'Rollback stays a single flag flip at every milestone.',
      ],
      changes: ['+ Router + gradual traffic shift'],
      metrics: { defectEsc: 'rare', confidence: 'proven', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          req: device(-14, 0, { label: 'live traffic' }),
          rt: block(-3, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'balancer', label: ['Strangler Proxy', 'route by path'] }),
          old: block(11, -6, { s: 3.6, h: 34, color: 'orange', glyph: 'building', label: ['Legacy v1', '10% left'] }),
          oldGone: ghost(19, -6, 3.2, 30, 'retire @ 0%'),
          neu: block(11, 6, { s: 3.8, h: 40, color: 'green', glyph: 'sparkles', label: ['Clean v2', '90% migrated'], tags: [{ text: 'shadow verified', tone: 'green' }] }),
          mig: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -225 }, 'Strangler Traffic Split', [], {
            icon: 'scale',
            chart: 'stack',
            note: 'Rollback stays a 1-flag flip until Legacy v1 hits 0%',
            segments: [
              { label: 'Clean v2 (90%)', short: '90% v2', value: 90, tone: 'green' },
              { label: 'Legacy v1 (10%)', short: '10%', value: 10, tone: 'amber' },
            ],
          }),
        },
        links: {
          rr: link('req', 'rt', ['req', 'rt']),
          ro: link('rt', 'old', ['rt', 'old'], { style: 'dashed', label: '10%' }),
          rn: link('rt', 'neu', ['rt', 'neu'], { label: '90%' }),
        },
        flows: [
          { route: ['rr', 'rn'], kind: 'res', rate: 2.2 },
          { route: ['rr', 'ro'], kind: 'req', rate: 0.6 },
        ],
      },
    },
    {
      short: 'Small commits',
      chapter: 'technique',
      title: 'Separate structural cleanups from behavior changes',
      body: [
        'Never mix a 400-line rename with a subtle bug fix in one pull request. Make <b>small behavior-preserving commits</b> first (<i>“Tidy First”</i>), let CI go green, and ship the behavior change as its own tiny diff.',
        'Reviewers move faster, and <code>git revert</code> stays surgical.',
      ],
      metrics: { defectEsc: 'caught', confidence: 'green', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          c1: block(-12, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'gitBranch', label: ['Commit 1', 'rename · extract'] }),
          c2: block(0, 0, { s: 3.4, h: 34, color: 'green', glyph: 'check', label: ['CI Green', '0 behavior diff'] }),
          c3: block(12, 0, { s: 3.6, h: 36, color: 'purple', glyph: 'sparkles', label: ['Commit 2', '5-line feature'] }),
        },
        links: {
          a: link('c1', 'c2', ['c1', 'c2']),
          b: link('c2', 'c3', ['c2', 'c3']),
        },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 1.8 }],
      },
    },
    {
      short: 'Delete vs fix',
      chapter: 'tradeoff',
      title: 'Delete dead code before spending days refactoring it',
      body: [
        'The cleanest, fastest, zero-bug module is one you delete. Before polishing an ugly legacy helper, check runtime metrics, cron logs, and feature flags. Dead branches, expired experiments, and uncalled endpoints deserve safe deletion — not a prettier interface.',
        'Refactor only code that earns its keep in production.',
      ],
      metrics: { defectEsc: '0', confidence: 'proven', rework: 'low', quality: 'clean' },
      scene: {
        entities: {
          met: block(-11, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'activity', label: ['Telemetry', '0 calls / 90d'] }),
          del: block(10, -5, { s: 3.6, h: 34, color: 'green', glyph: 'check', label: ['Delete', '0 upkeep cost'] }),
          ref: block(10, 5, { s: 3.6, h: 34, color: 'purple', glyph: 'hammer', label: ['Refactor', 'hot paths only'] }),
        },
        links: {
          md: link('met', 'del', ['met', 'del'], { label: 'unused' }),
          mr: link('met', 'ref', ['met', 'ref'], { style: 'dashed', label: 'active' }),
        },
        flows: [
          { route: ['md'], kind: 'res', rate: 1.8 },
          { route: ['mr'], kind: 'req', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Feathers’ legacy code change algorithm',
      body: [
        'Every time you touch scary code: identify change points, find test points, break dependencies via seams, pin behavior with characterization tests, then sprout, wrap, or refactor in tiny green commits.',
        'Next module: <b>Design Patterns & LLD Classics</b>, starting with Creational & Structural patterns.',
      ],
      metrics: { defectEsc: 'rare', confidence: 'proven', rework: 'low', quality: 'verified' },
      scene: {
        entities: {
          a: block(-13.5, -3, { s: 3.2, h: 34, color: 'blue', glyph: 'search', label: ['1. Seams'] }),
          b: block(-4.5, -3, { s: 3.2, h: 34, color: 'yellow', glyph: 'lock', label: ['2. Pin tests'] }),
          c: block(4.5, -3, { s: 3.2, h: 34, color: 'green', glyph: 'sparkles', label: ['3. Sprout/Wrap'] }),
          d: block(13.5, -3, { s: 3.2, h: 34, color: 'purple', glyph: 'check', label: ['4. Tiny commits'] }),
          card: panel({ x: 0, y: 6 }, 'Safe Legacy Playbook', [
            '= Pin current quirks before changing logic',
            '= Prefer Strangler Fig over big-bang rewrite',
            '= Separate tidy commits from feature diffs',
            '= Measure traffic; delete dead code first',
          ], { icon: 'bookmark', w: 260 }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b']),
          bc: link('b', 'c', ['b', 'c']),
          cd: link('c', 'd', ['c', 'd']),
        },
        flows: [{ route: ['ab', 'bc', 'cd'], kind: 'res', rate: 1.7 }],
      },
    },
  ],
);

// ======================== MOD 05: DESIGN PATTERNS & LLD CLASSICS ========================

// ---------------------------------------------------------------------------
// Lesson 5: Creational & Structural Patterns (6m, beginner, 12 steps)
// ---------------------------------------------------------------------------
const lldPatternsCore = lesson(
  'lld-patterns-core',
  'Creational & Structural Patterns',
  'Stop fighting telescoping constructors, global singletons, and raw vendor SDKs — apply GoF patterns where real forces demand them.',
  6,
  'beginner',
  ['rework', 'coupling', 'cognitiveLoad', 'quality'],
  [
    ['req', 'create / call'],
    ['res', 'clean API'],
    ['poison', 'bad wiring'],
    ['write', 'compose'],
  ],
  [
    { text: 'Understand why patterns name recurring design forces', step: 0 },
    { text: 'Pick Simple Factory, Factory Method, or Abstract Factory', step: 1 },
    { text: 'Build immutable configs with validated Builders', step: 2 },
    { text: 'Avoid Singleton traps and wrap SDKs with Adapters', step: 3 },
    { text: 'Compose Decorator, Facade, Proxy, and Composite cleanly', step: 5 },
    { text: 'Use the selection matrix and avoid over-patterning', step: 9 },
  ],
  [
    {
      short: 'Why patterns',
      chapter: 'insight',
      title: 'Design patterns name recurring forces, not templates',
      body: [
        'A GoF pattern is shared shorthand for a proven tradeoff: “wrap this SDK in an Adapter” communicates ten minutes of architecture in one word. Patterns are <b>not</b> trophies to cram into every folder.',
        'Always start with the friction — concrete creation sprawl, rigid SDKs, subclass explosions — then pick the lightest fix.',
      ],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'small', quality: 'clean' },
      scene: {
        entities: {
          f: block(-11, 0, { s: 4.0, h: 40, color: 'orange', glyph: 'alert', label: ['Design Force', 'pain & change'] }),
          p: block(0, 0, { s: 4.2, h: 44, color: 'green', glyph: 'puzzle', label: ['Named Pattern', 'shared vocab'] }),
          c: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'check', label: ['Tradeoff', 'simpler change'] }),
        },
        links: {
          fp: link('f', 'p', ['f', 'p']),
          pc: link('p', 'c', ['p', 'c']),
        },
        flows: [{ route: ['fp', 'pc'], kind: 'res', rate: 1.8 }],
      },
    },
    {
      short: 'Factories',
      chapter: 'solution',
      title: 'Simple Factory vs Factory Method vs Abstract Factory',
      body: [
        '<b>Simple Factory</b> centralizes <code>create(type)</code> so callers stop scattering <code>new TwilioSms()</code>. <b>Factory Method</b> (or a creator registry) lets subclasses/plugins register new types with zero switch edits. <b>Abstract Factory</b> creates matched families — like AWS (<code>S3+SQS</code>) vs GCP (<code>GCS+PubSub</code>).',
        'Pick the simplest tier that matches how often new variants arrive.',
      ],
      changes: ['+ Centralized creation behind interface'],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          sf: block(-11, -3, { s: 3.6, h: 36, color: 'blue', glyph: 'puzzle', label: ['Simple Factory', '1 switch / helper'] }),
          fm: block(0, -3, { s: 3.6, h: 36, color: 'green', glyph: 'hash', label: ['Factory Method', 'registry / OCP'] }),
          af: block(11, -3, { s: 3.6, h: 36, color: 'purple', glyph: 'layers', label: ['Abstract Factory', 'matched family'] }),
          card: panel({ x: 0, y: 6 }, 'Creation Ladder', [
            '= Simple   · hide new() in one helper',
            '= Method   · subclass/map picks variant',
            '= Abstract · pair S3+SQS or GCS+PubSub',
          ], { icon: 'puzzle', w: 255 }),
        },
        links: {
          a: link('sf', 'fm', ['sf', 'fm'], { style: 'dashed' }),
          b: link('fm', 'af', ['fm', 'af'], { style: 'dashed' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 1.5 }],
      },
    },
    {
      short: 'Builder',
      chapter: 'solution',
      title: 'Builder replaces fragile 12-argument constructors',
      body: [
        'Swapping two booleans in <code>new HttpReq(url, "POST", h, b, 3000, 3, true, false)</code> compiles silently and disables TLS. A <span class="term">Builder</span> puts required fields in <code>builder(url)</code>, chains readable optional setters, and validates cross-field invariants inside <code>build()</code>.',
        'The output object is immutable and thread-safe.',
      ],
      changes: ['+ Fluent immutable Builder'],
      metrics: { rework: 'low', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          b1: block(-12, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'code', label: ['builder(url)', 'required'] }),
          b2: block(-1, 0, { s: 3.6, h: 36, color: 'purple', glyph: 'settings', label: ['.timeout().gzip()', 'optional'] }),
          b3: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'packageCheck', label: ['.build()', 'valid & frozen'], tags: [{ text: 'cross-field check', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Validated Immutable Config', [
            'const req = HttpRequest.builder(url)',
            '  .method("POST").timeoutMs(3000)',
            '  .retries(3).idempotencyKey(k)',
            '= .build(); // freezes + checks combo',
          ], { icon: 'sparkles', w: 255 }),
        },
        links: {
          a: link('b1', 'b2', ['b1', 'b2']),
          b: link('b2', 'b3', ['b2', 'b3']),
        },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 1.9 }],
      },
    },
    {
      short: 'Singleton',
      chapter: 'problem',
      title: 'Singleton hides global state and poisons tests',
      body: [
        'Static <code>getInstance()</code> creates an invisible dependency: parallel tests overwrite shared state, initialization order breaks silently, and swapping a fake requires ugly <code>resetInstance()</code> hooks.',
        'Need one shared DB pool or config? Instantiate it <b>once at the composition root</b> and pass it via constructor injection.',
      ],
      callout: {
        kind: 'warn',
        text: 'If tests must call <code>resetInstance()</code> in <code>afterEach</code>, your Singleton is just a disguised global variable.',
      },
      metrics: { rework: 'high', coupling: 'tight', cognitiveLoad: 'high', quality: 'dirty' },
      scene: {
        entities: {
          tests: crowd(-16, -9, -6, 6, 6, 'parallel tests'),
          g: block(-1, 0, { s: 4.2, h: 44, color: 'orange', glyph: 'alert', label: ['Singleton', 'global mutable'], heat: 0.85, tags: [{ text: 'test flakes!', tone: 'red' }] }),
          di: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'unplug', label: ['DI Scope', '1 instance passed'] }),
        },
        links: {
          tg: link('tests', 'g', ['tests', 'g'], { fail: 0.5 }),
          gd: link('g', 'di', ['g', 'di'], { style: 'dashed', label: 'inject instead' }),
        },
        flows: [{ route: ['tg'], kind: 'poison', rate: 2.2 }],
      },
    },
    {
      short: 'Adapter',
      chapter: 'solution',
      title: 'Adapter quarantines quirky third-party SDKs',
      body: [
        'PayFast takes callbacks and cents; Stripe returns Promises with snake_case payloads. Wrap each vendor inside a thin <span class="term">Adapter</span> implementing your clean <code>PaymentGateway</code> port — converting units, async shapes, and error codes.',
        'Failover or vendor migrations become trivial router swaps.',
      ],
      changes: ['+ PayFastAdapter + StripeAdapter'],
      metrics: { rework: 'low', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          app: block(-13, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'code', label: ['OrderCore', 'clean port'] }),
          adp: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'unplug', label: ['Adapter', 'translate + map'] }),
          ext: block(12, 0, { s: 3.8, h: 38, color: 'orange', glyph: 'building', label: ['Quirky SDK', 'callbacks/cents'] }),
        },
        links: {
          a: link('app', 'adp', ['app', 'adp'], { label: 'charge(money)' }),
          b: link('adp', 'ext', ['adp', 'ext'], { label: 'chargeCents()' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'Decorator',
      chapter: 'solution',
      title: 'Decorator stacks behaviors with zero subclass explosion',
      body: [
        'Avoid inventing <code>RetryingLoggedCachedClient</code> subclasses for every combo. A <span class="term">Decorator</span> implements the <b>exact same interface</b> it wraps, adding one layer — retries, timeouts, metrics, or caching — so behaviors stack cleanly like Russian dolls.',
        'Put a per-attempt <code>Timeout</code> inside <code>Retry</code>, and one total deadline outside it. Retry only idempotent calls (safe to repeat).',
      ],
      changes: ['+ Composable middleware stack'],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'small', quality: 'verified' },
      scene: {
        entities: {
          c: device(-17, 0, { label: 'caller' }),
          d1: block(-8, 0, { s: 3.2, h: 34, color: 'purple', glyph: 'replay', label: ['Retry'] }),
          d2: block(1, 0, { s: 3.2, h: 34, color: 'yellow', glyph: 'timer', label: ['Timeout'] }),
          d3: block(10, 0, { s: 3.2, h: 34, color: 'blue', glyph: 'activity', label: ['Metrics'] }),
          core: block(19, 0, { s: 3.2, h: 36, color: 'green', glyph: 'globe', label: ['Http'] }),
        },
        links: {
          a: link('c', 'd1', ['c', 'd1']),
          b: link('d1', 'd2', ['d1', 'd2']),
          e: link('d2', 'd3', ['d2', 'd3']),
          f: link('d3', 'core', ['d3', 'core']),
        },
        flows: [{ route: ['a', 'b', 'e', 'f'], kind: 'res', rate: 2.1 }],
      },
    },
    {
      short: 'Facade',
      chapter: 'solution',
      title: 'Facade gives callers one door over a busy subsystem',
      body: [
        'Subscribing a customer coordinates four collaborators: <code>Auth</code>, <code>Fraud</code>, <code>Stripe</code>, and <code>Ledger</code>. A <span class="term">Facade</span> exposes one calm entry point — <code>BillingFacade.subscribe(user)</code> — without hiding the subsystem from power users who still need direct access.',
        'Unlike Adapter, Facade simplifies rather than translating an incompatible interface.',
      ],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'low', quality: 'clean' },
      scene: {
        entities: {
          client: device(-14, 0, { label: 'controller' }),
          fac: block(-2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'window', label: ['BillingFacade', 'subscribe()'] }),
          zsub: zone(6, 16, -12, 12, 'SUBSYSTEM'),
          auth: block(11, -9, { s: 3.0, h: 30, color: 'blue', glyph: 'lock', label: ['Auth'] }),
          fraud: block(11, 0, { s: 3.0, h: 30, color: 'yellow', glyph: 'shield', label: ['Fraud'] }),
          led: db(11, 9, { r: 1.5, h: 30, glyph: 'database', label: 'Ledger' }),
        },
        links: {
          cf: link('client', 'fac', ['client', 'fac']),
          a: link('fac', 'auth', ['fac', 'auth']),
          b: link('fac', 'fraud', ['fac', 'fraud']),
          c: link('fac', 'led', ['fac', 'led']),
        },
        flows: [
          { route: ['cf', 'a'], kind: 'req', rate: 1.3 },
          { route: ['cf', 'b'], kind: 'res', rate: 1.3 },
          { route: ['cf', 'c'], kind: 'write', rate: 1.3 },
        ],
      },
    },
    {
      short: 'Proxy',
      chapter: 'technique',
      title: 'Proxy guards access: lazy init, auth, or caching',
      body: [
        'A <span class="term">Proxy</span> looks identical to Decorator on a diagram, yet serves a different intent: controlling <b>access or lifecycle</b> of an underlying target. Examples: lazy-loading a 200 MB model, enforcing RBAC permissions, rate-limiting calls, or transparent read-through caching.',
        'Clients never notice they are talking to the gatekeeper.',
      ],
      metrics: { rework: 'low', coupling: 'isolated', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          cli: device(-14, 0, { label: 'client' }),
          prx: block(-2, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'shield', label: ['AuthCacheProxy', 'same contract'] }),
          tgt: db(12, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Heavy Service' }),
          card: panel({ x: 0, y: -9 }, 'Adapter vs Decorator vs Proxy', [
            '= Adapter   · changes interface shape',
            '= Decorator · layers composable behavior',
            '= Proxy     · controls access / lifecycle',
          ], { icon: 'layers', w: 250 }),
        },
        links: {
          cp: link('cli', 'prx', ['cli', 'prx'], { label: 'fetch()' }),
          pt: link('prx', 'tgt', ['prx', 'tgt'], { style: 'dashed', label: 'on miss / auth ok' }),
        },
        flows: [{ route: ['cp'], kind: 'req', rate: 2.0 }, { route: ['pt'], kind: 'res', rate: 1.0 }],
      },
    },
    {
      short: 'Composite',
      chapter: 'technique',
      title: 'Composite treats leaves and whole trees uniformly',
      body: [
        'UI layouts, file folders, and RBAC permission groups are recursive trees. With <span class="term">Composite</span>, both <code>Role</code> (leaf) and <code>TeamGroup</code> (branch) implement <code>hasPermission(act)</code> — callers evaluate an entire org tree without <code>if (node.isFolder)</code> checks.',
        'Recursive code becomes flat and readable.',
      ],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'low', quality: 'clean' },
      scene: {
        entities: {
          root: block(-10, 0, { s: 4.0, h: 42, color: 'green', glyph: 'boxes', label: ['OrgGroup', 'eval()'] }),
          t1: block(2, -5.5, { s: 3.4, h: 34, color: 'blue', glyph: 'users', label: ['EngTeam', 'branch'] }),
          l1: block(13, -10, { s: 2.9, h: 28, color: 'yellow', glyph: 'user', label: ['Admin'] }),
          l2: block(13, -1, { s: 2.9, h: 28, color: 'yellow', glyph: 'user', label: ['Deployer'] }),
          l3: block(2, 6, { s: 3.1, h: 30, color: 'slab', glyph: 'user', label: ['Auditor', 'leaf'] }),
        },
        links: {
          a: link('root', 't1', ['root', 't1']),
          b: link('root', 'l3', ['root', 'l3']),
          c: link('t1', 'l1', ['t1', 'l1']),
          d: link('t1', 'l2', ['t1', 'l2']),
        },
        flows: [
          { route: ['a', 'c'], kind: 'res', rate: 1.5 },
          { route: ['b'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Cheat matrix',
      chapter: 'insight',
      title: 'Pattern-selection cheat matrix for real backends',
      body: [
        'Keep one fast mental lookup table. Whenever you hit a recurring structural pain, match the force directly to its lightest pattern — never force a GoF name onto a straightforward function.',
        'Clarity beats cleverness every time.',
      ],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Creational & Structural Cheat Matrix', [
            '= Hide concrete new()   -> Factory / Registry',
            '= Paired vendor families-> Abstract Factory',
            '= Many optional args    -> Builder + build()',
            '= Ugly 3rd-party SDK    -> Adapter',
            '= Stack retry/log/cache -> Decorator',
            '= 1 call over N services-> Facade',
            '= Auth / lazy / cache   -> Proxy',
            '= Recursive tree eval   -> Composite',
          ], { icon: 'bookmark', w: 265 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Over-pattern',
      chapter: 'tradeoff',
      title: 'Over-patterning turns 20 lines into 12 puzzle files',
      body: [
        'A classic trap after reading GoF: wrapping a single CRUD query inside <code>AbstractUserProxyFactoryBuilder</code>. Extra indirection makes debugging stack traces miserable and scares new teammates.',
        'Wait until a second variant, noisy SDK, or real composition axis shows up — <b>YAGNI first</b>.',
      ],
      metrics: { rework: 'small', coupling: 'deep', cognitiveLoad: 'contained', quality: 'clean' },
      scene: {
        entities: {
          over: block(-10, 0, { s: 4.2, h: 40, color: 'orange', glyph: 'alert', label: ['Pattern Soup', '6 layers · 1 impl'], heat: 0.6, tags: [{ text: 'YAGNI violation', tone: 'amber' }] }),
          fit: block(10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Plain Function', 'until pain hits'] }),
        },
        links: { cmp: link('over', 'fit', ['over', 'fit'], { style: 'dashed', label: 'strip layers' }) },
        flows: [{ route: ['cmp'], kind: 'res', rate: 1.3 }],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Creation and structure stay boring and predictable',
      body: [
        'Centralize construction (Factory/Builder), skip static global Singletons in favor of DI, and place Adapters, Decorators, Facades, Proxies, or Composites strictly where real friction lives.',
        'Next up: behavioral patterns — <b>Strategy, State & Observer</b>.',
      ],
      metrics: { rework: 'low', coupling: 'loose', cognitiveLoad: 'low', quality: 'verified' },
      scene: {
        entities: {
          a: block(-11, 2, { s: 3.4, h: 36, color: 'green', glyph: 'puzzle', label: ['Factory/Builder', 'create'] }),
          b: block(0, 2, { s: 3.4, h: 36, color: 'blue', glyph: 'unplug', label: ['Adapter/Facade', 'boundary'] }),
          c: block(11, 2, { s: 3.4, h: 36, color: 'purple', glyph: 'layers', label: ['Decor/Proxy', 'wrap'] }),
          card: panel({ x: 0, y: -8 }, 'Core Rule', [
            '= Reach for patterns to remove real pain,',
            '= never to impress a code reviewer.',
          ], { icon: 'sparkles', w: 245 }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b']),
          bc: link('b', 'c', ['b', 'c']),
        },
        flows: [{ route: ['ab', 'bc'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 6: Strategy, State & Observer (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const lldStateStrategy = lesson(
  'lld-state-strategy',
  'Strategy, State & Observer',
  'Replace sprawling if/else chains and boolean flags with clean behavioral contracts — plus Command, Chain, and leak-free testing.',
  6,
  'intermediate',
  ['rework', 'coupling', 'defectEsc', 'quality'],
  [
    ['req', 'command / event'],
    ['res', 'notify / dispatch'],
    ['poison', 'illegal / leak'],
    ['write', 'state change'],
  ],
  [
    { text: 'Swap algorithms cleanly with Strategy instead of if/else', step: 0 },
    { text: 'Prevent invalid transitions with explicit State machines', step: 2 },
    { text: 'Decouple side effects safely with Observer / Pub-Sub', step: 3 },
    { text: 'Apply Command and Chain of Responsibility pipelines', step: 4 },
    { text: 'Wire patterns via DI and prevent Observer memory leaks', step: 8 },
    { text: 'Exhaustively test transitions and edge paths', step: 10 },
  ],
  [
    {
      short: 'If/else smell',
      chapter: 'problem',
      title: 'Giant if/else chains fuse three separate change axes',
      body: [
        'One 240-line <code>processOrder()</code> mixing promo pricing branches, four order booleans (<code>isPaid</code>, <code>isShipped</code>), and inline email/Slack calls turns every edit into roulette.',
        'Separate <b>how</b> (Strategy), <b>when</b> (State), and <b>who reacts</b> (Observer) into isolated units.',
      ],
      metrics: { rework: 'massive', coupling: 'tangled', defectEsc: 'frequent', quality: 'dirty' },
      scene: {
        entities: {
          req: device(-14, 0, { label: 'order event' }),
          blob: block(1, 0, { s: 5.0, h: 52, color: 'orange', glyph: 'split', label: ['processOrder()', '240-line if/else'], cpu: 0.9, heat: 0.85, tags: [{ text: '3 axes tangled', tone: 'red' }] }),
          card: panel({ x: 1, y: -9 }, 'Tangled Branching', [
            '! if (isWeekend && vip && !holiday) ...',
            '! if (isPaid && !isCancelled) ...',
            '! sendEmail(); pingSlack(); updateInv();',
          ], { icon: 'bug', w: 245 }),
        },
        links: { rb: link('req', 'blob', ['req', 'blob'], { fail: 0.4 }) },
        flows: [{ route: ['rb'], kind: 'poison', rate: 2.4 }],
      },
    },
    {
      short: 'Strategy',
      chapter: 'solution',
      title: 'Strategy swaps pricing or routing rules in one new file',
      body: [
        'Extract volatile algorithms behind a single interface: <code>PricingStrategy.quote(cart)</code>. <code>Checkout</code> holds zero formulas and delegates cleanly to <code>FlatRate</code>, <code>Surge</code>, or <code>Weekend</code>.',
        'Compose strategies as a pure pipeline when discounts and surge multipliers stack.',
      ],
      changes: ['+ PricingStrategy interface & impls'],
      metrics: { rework: 'low', coupling: 'loose', defectEsc: 'rare', quality: 'verified' },
      scene: {
        entities: {
          ctx: block(-11, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'server', label: ['Checkout', 'delegates quote'] }),
          s1: block(9, -9, { s: 3.4, h: 32, color: 'green', glyph: 'dollar', label: ['FlatRate'] }),
          s2: block(9, 0, { s: 3.4, h: 32, color: 'purple', glyph: 'trendingUp', label: ['Surge 1.5x'] }),
          s3: block(9, 9, { s: 3.4, h: 32, color: 'yellow', glyph: 'gift', label: ['Weekend -20%'] }),
          card: panel({ x: 0, y: -10 }, 'Strategy Contract', [
            'interface PricingStrategy {',
            '  quote(cart: Cart): Money;',
            '}',
            '= checkout.quote(cart) // swappable!',
          ], { icon: 'dollar', w: 235 }),
        },
        links: {
          a: link('ctx', 's1', ['ctx', 's1']),
          b: link('ctx', 's2', ['ctx', 's2'], { style: 'dashed' }),
          c: link('ctx', 's3', ['ctx', 's3'], { style: 'dashed' }),
        },
        flows: [{ route: ['a'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'State',
      chapter: 'solution',
      title: 'State machine rejects impossible Order & Elevator moves',
      body: [
        'Four booleans permit 16 combinations when only 5 are legal. Replace flags with one explicit <span class="term">State</span> (<code>CREATED → PAID → SHIPPED → DELIVERED</code>) where each state implements <code>pay()</code>, <code>ship()</code>, and <code>cancel()</code>.',
        'Illegal moves like <code>ship()</code> on <code>CREATED</code> throw <code>InvalidTransitionError</code> loudly.',
      ],
      changes: ['+ Explicit State machine / table'],
      metrics: { rework: 'low', coupling: 'isolated', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          s0: block(-13, -1, { s: 3.2, h: 34, color: 'blue', glyph: 'file', label: ['CREATED'] }),
          s1: block(-4.5, -1, { s: 3.2, h: 34, color: 'yellow', glyph: 'creditCard', label: ['PAID'] }),
          s2: block(4.5, -1, { s: 3.2, h: 34, color: 'purple', glyph: 'package', label: ['SHIPPED'] }),
          s3: block(13, -1, { s: 3.2, h: 34, color: 'green', glyph: 'packageCheck', label: ['DELIVERED'] }),
          cx: block(-13, 8, { s: 3.1, h: 28, color: 'slab', glyph: 'ban', label: ['CANCELLED'] }),
        },
        links: {
          a: link('s0', 's1', ['s0', 's1'], { label: 'pay' }),
          b: link('s1', 's2', ['s1', 's2'], { label: 'ship' }),
          c: link('s2', 's3', ['s2', 's3'], { label: 'deliver' }),
          d: link('s0', 'cx', ['s0', 'cx'], { style: 'dashed', label: 'cancel' }),
          e: link('s1', 'cx', ['s1', 'cx'], { style: 'dashed', label: 'refund' }),
        },
        flows: [{ route: ['a', 'b', 'c'], kind: 'write', rate: 1.8 }],
      },
    },
    {
      short: 'Observer',
      chapter: 'solution',
      title: 'Observer decouples domain events from slow side effects',
      body: [
        'Instead of hard-coding SMTP, Slack, and inventory updates inside <code>OrderService</code>, publish <code>OrderPlaced</code> to an <span class="term">Observer</span> bus. New listeners subscribe independently without editing checkout.',
        'Dispatch slow I/O listeners asynchronously via bounded queues with retry and a Dead Letter Queue.',
      ],
      changes: ['+ EventBus + async isolated listeners'],
      metrics: { rework: 'low', coupling: 'isolated', defectEsc: 'rare', quality: 'verified' },
      scene: {
        entities: {
          pub: block(-14, 0, { s: 4.0, h: 44, color: 'green', glyph: 'radio', label: ['OrderService', 'publish(evt)'] }),
          q: queue(-5, 0, 4, [1, 0], { color: '#efb041' }),
          o1: block(10, -9, { s: 3.2, h: 30, color: 'yellow', glyph: 'mail', label: ['Email'] }),
          o2: block(10, 0, { s: 3.2, h: 30, color: 'blue', glyph: 'chart', label: ['Metrics'] }),
          o3: block(10, 9, { s: 3.2, h: 30, color: 'purple', glyph: 'package', label: ['Inventory'] }),
        },
        links: {
          pq: link('pub', 'q', ['pub', 'q']),
          a: link('q', 'o1', ['q', 'o1']),
          b: link('q', 'o2', ['q', 'o2']),
          c: link('q', 'o3', ['q', 'o3']),
        },
        flows: [{ fanout: true, routes: [{ path: ['pq', 'a'] }, { path: ['pq', 'b'] }, { path: ['pq', 'c'] }], kind: 'res', rate: 1.7 }],
      },
    },
    {
      short: 'Command',
      chapter: 'technique',
      title: 'Command turns actions into undoable, queueable objects',
      body: [
        'Encapsulate a request as an object carrying <code>execute()</code> and <code>undo()</code> (e.g., <code>MoveCursorCmd</code>, <code>DebitAccountCmd</code>). Now you get undo/redo stacks, audit logs, delayed retries, and background job queues for free.',
        'Commands serialize cleanly across networks unlike raw closures.',
      ],
      metrics: { rework: 'low', coupling: 'loose', defectEsc: 'rare', quality: 'clean' },
      scene: {
        entities: {
          ui: device(-14, 0, { label: 'action' }),
          cmd: block(-2, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'file', label: ['Command', 'execute / undo'] }),
          stk: db(11, -5, { r: 1.7, h: 34, glyph: 'undo', label: 'Undo Stack' }),
          jq: queue(9, 6, 4, [1, 0], { color: '#45a86b' }),
        },
        links: {
          uc: link('ui', 'cmd', ['ui', 'cmd']),
          cs: link('cmd', 'stk', ['cmd', 'stk'], { label: 'history' }),
          cj: link('cmd', 'jq', ['cmd', 'jq'], { label: 'enqueue' }),
        },
        flows: [
          { route: ['uc', 'cs'], kind: 'write', rate: 1.6 },
          { route: ['cj'], kind: 'req', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Chain of Resp',
      chapter: 'technique',
      title: 'Chain of Responsibility builds composable middleware',
      body: [
        'Pass an HTTP request through a linear pipeline: <code>Auth → RateLimit → Validate → Handler</code>. Each step inspects the context, either short-circuits with <code>401/429</code> or calls <code>next(req)</code>.',
        'Reorder, toggle, or unit-test every stage independently without touching the core handler.',
      ],
      metrics: { rework: 'low', coupling: 'isolated', defectEsc: 'caught', quality: 'verified' },
      scene: {
        entities: {
          c: device(-18, 0, { label: 'req' }),
          m1: block(-9, 0, { s: 3.1, h: 34, color: 'purple', glyph: 'key', label: ['Auth'] }),
          m2: block(0, 0, { s: 3.1, h: 34, color: 'yellow', glyph: 'gauge', label: ['RateLimit'] }),
          m3: block(9, 0, { s: 3.1, h: 34, color: 'blue', glyph: 'shield', label: ['Validate'] }),
          h: block(18, 0, { s: 3.2, h: 36, color: 'green', glyph: 'check', label: ['Handler'] }),
        },
        links: {
          a: link('c', 'm1', ['c', 'm1']),
          b: link('m1', 'm2', ['m1', 'm2']),
          e: link('m2', 'm3', ['m2', 'm3']),
          f: link('m3', 'h', ['m3', 'h']),
        },
        flows: [{ route: ['a', 'b', 'e', 'f'], kind: 'res', rate: 2.2 }],
      },
    },
    {
      short: 'Template vs C',
      chapter: 'tradeoff',
      title: 'Prefer composition callbacks over Template Method trees',
      body: [
        '<span class="term">Template Method</span> fixes an algorithm skeleton in a base class and forces subclasses to fill hooks (<code>parse()</code>, <code>format()</code>). It works, yet locks behavior at compile time inside an inheritance hierarchy.',
        'Passing Strategy callbacks into a plain runner achieves the same reuse with runtime swapping and simpler tests.',
      ],
      metrics: { rework: 'low', coupling: 'loose', defectEsc: 'rare', quality: 'clean' },
      scene: {
        entities: {
          tpl: block(-10, 0, { s: 4.0, h: 40, color: 'orange', glyph: 'gitBranch', label: ['Template Base', 'subclass lock-in'] }),
          cmp: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'puzzle', label: ['Runner + Hooks', 'inject functions'], tags: [{ text: 'runtime swap', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Inheritance vs Composition', [
            '! Template: class CsvJob extends BaseJob',
            '= Compose:  new Job(csvParser, s3Writer)',
            '# Mix & match without subclass matrix',
          ], { icon: 'scale', w: 250 }),
        },
        links: { x: link('tpl', 'cmp', ['tpl', 'cmp'], { style: 'dashed', label: 'favor compose' }) },
        flows: [{ route: ['x'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'Strat vs State',
      chapter: 'insight',
      title: 'Strategy vs State share one UML shape, opposite intents',
      body: [
        'On paper both hold a reference to a polymorphic object and delegate calls. In practice, <b>Strategy</b> lets the <i>caller</i> choose one algorithm (and siblings never know each other), whereas <b>State</b> lets internal transitions advance automatically through a lifecycle.',
        'Spot the difference quickly by checking who initiates the swap.',
      ],
      metrics: { rework: 'low', coupling: 'loose', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -115 }, 'Strategy vs State Comparison', [], {
            icon: 'workflow',
            chart: 'matrix',
            cols: ['Intent', 'Who Swaps', 'Peers Know?'],
            rows: [
              { label: 'Strategy', cells: [{ text: 'Swap algo', tone: 'info' }, { text: 'Caller / DI', tone: 'good' }, { text: 'No (blind)', tone: 'good' }] },
              { label: 'State', cells: [{ text: 'Lifecycle', tone: 'violet' }, { text: 'State / evt', tone: 'warn' }, { text: 'Yes (next)', tone: 'info' }] },
            ],
          }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Wire via DI',
      chapter: 'technique',
      title: 'Register strategies at the composition root, not inside core',
      body: [
        'Avoid burying <code>new SurgeStrategy()</code> inside <code>OrderService</code>. Wire a lookup map or DI registry once at startup: <code>Map&lt;Tier, PricingStrategy&gt;</code>, and inject it into the domain service.',
        'Feature flags, A/B experiments, and test fakes plug in cleanly without recompiling callers.',
      ],
      metrics: { rework: 'low', coupling: 'isolated', defectEsc: 'rare', quality: 'verified' },
      scene: {
        entities: {
          root: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'settings', label: ['main() / DI', 'composition root'] }),
          map: db(0, 0, { r: 1.8, h: 38, glyph: 'hash', label: 'Strategy Map' }),
          svc: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'boxes', label: ['OrderService', 'zero new()'] }),
        },
        links: {
          rm: link('root', 'map', ['root', 'map'], { label: 'register' }),
          ms: link('map', 'svc', ['map', 'svc'], { label: 'inject' }),
        },
        flows: [{ route: ['rm', 'ms'], kind: 'write', rate: 1.7 }],
      },
    },
    {
      short: 'Leak trap',
      chapter: 'problem',
      title: 'Lapsed Observer listeners leak RAM and halt siblings',
      body: [
        'Two classic Observer bugs bite production: forgetting <code>unsubscribe()</code> pins short-lived UI/session objects forever (<span class="term">lapsed listener leak</span>), and an uncaught exception in listener #2 silently aborts listeners #3 and #4.',
        'Return a <code>dispose()</code> handle (or use <code>WeakRef</code>/<code>AbortSignal</code>) and wrap every dispatch in isolated <code>try/catch</code>.',
      ],
      callout: {
        kind: 'warn',
        text: 'Any component calling <code>bus.on(evt, fn)</code> must own a matching cleanup path (<code>dispose()</code> or <code>signal</code>).',
      },
      metrics: { rework: 'high', coupling: 'tight', defectEsc: 'prod', quality: 'broken' },
      scene: {
        entities: {
          bus: block(-11, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'radio', label: ['EventBus', 'retains dead refs'], heat: 0.85, tags: [{ text: 'heap grows forever', tone: 'red' }] }),
          dead: crowd(1, 9, -7, -1, 5, 'leaked listeners'),
          bad: block(6, 6, { s: 3.6, h: 34, color: 'orange', glyph: 'alert', label: ['Listener #2', 'throws!'] }),
          ok: block(15, 6, { s: 3.0, h: 30, color: 'slab', glyph: 'ban', label: ['Skipped'] }),
        },
        links: {
          bd: link('bus', 'dead', ['bus', 'dead'], { fail: 0.6 }),
          bb: link('bus', 'bad', ['bus', 'bad'], { fail: 0.7 }),
          bo: link('bad', 'ok', ['bad', 'ok'], { style: 'dashed', fail: 0.9 }),
        },
        flows: [{ route: ['bb'], kind: 'poison', rate: 2.0 }],
      },
    },
    {
      short: 'Test states',
      chapter: 'technique',
      title: 'Test transitions with a table — valid AND illegal cases',
      body: [
        'Table-driven tests cover every <code>(state, event)</code> cell in seconds: assert legal moves produce the right next state and emitted events, and illegal moves throw without mutating state.',
        'For concurrency, verify optimistic CAS (<code>WHERE status = expected</code>) lets exactly one racing webhook win.',
      ],
      metrics: { rework: 'low', coupling: 'isolated', defectEsc: 'caught', quality: 'verified' },
      scene: {
        entities: {
          tbl: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'flask', label: ['Transition Tests', 'exhaustive grid'] }),
          cas: db(10, 0, { r: 1.9, h: 40, glyph: 'lock', label: 'CAS Race Test', tags: [{ text: '1 winner only', tone: 'green' }] }),
          card: panel({ x: 0, y: -9 }, 'Table-Driven State Test', [
            '= [CREATED, PAY]     -> PAID (+evt)',
            '= [PAID,    SHIP]    -> SHIPPED',
            '! [CREATED, SHIP]    -> InvalidTransition',
            '! [SHIPPED, CANCEL]  -> InvalidTransition',
          ], { icon: 'listChecks', w: 255 }),
        },
        links: { tc: link('tbl', 'cas', ['tbl', 'cas'], { style: 'dashed', label: 'concurrency' }) },
        flows: [{ route: ['tc'], kind: 'write', rate: 1.6 }],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Pick the behavioral pattern by the question it answers',
      body: [
        '<b>Strategy</b> swaps <i>how</i>; <b>State</b> governs <i>when</i>; <b>Observer</b> fans out to <i>who</i>; <b>Command</b> records actions for undo/queues; <b>Chain</b> pipelines cross-cutting checks.',
        'Next up: put these directly to work in <b>LLD: Parking Lot</b>.',
      ],
      metrics: { rework: 'low', coupling: 'loose', defectEsc: 'rare', quality: 'verified' },
      scene: {
        entities: {
          s1: block(-11, 2, { s: 3.4, h: 36, color: 'blue', glyph: 'dollar', label: ['Strategy', 'HOW'] }),
          s2: block(0, 2, { s: 3.4, h: 36, color: 'green', glyph: 'workflow', label: ['State', 'WHEN'] }),
          s3: block(11, 2, { s: 3.4, h: 36, color: 'purple', glyph: 'radio', label: ['Observer', 'WHO'] }),
          card: panel({ x: 0, y: -8 }, 'Behavioral Pocket Guide', [
            '= Command · undo stack / async jobs',
            '= Chain   · auth -> rate -> handler',
            '= Wire via DI; always unsubscribe!',
          ], { icon: 'bookmark', w: 250 }),
        },
        links: {
          a: link('s1', 's2', ['s1', 's2'], { style: 'dashed' }),
          b: link('s2', 's3', ['s2', 's3']),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 7: LLD: Parking Lot (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const lldParkingLot = lesson(
  'lld-parking-lot',
  'LLD: Parking Lot',
  'The flagship SDE-1/2 machine-coding interview — clean domain model, min-heap allocation, composable pricing, and race-free spot locks.',
  6,
  'intermediate',
  ['doubleBook', 'p95', 'coupling', 'quality'],
  [
    ['req', 'entry / exit'],
    ['res', 'assigned / paid'],
    ['poison', 'race / edge'],
    ['write', 'state / free'],
  ],
  [
    { text: 'Scope functional & concurrency requirements first', step: 0 },
    { text: 'Model Lot → Floor → Spot → Vehicle → Ticket cleanly', step: 1 },
    { text: 'Encode compatibility rules, Allocation & Pricing strategies', step: 3 },
    { text: 'Prevent double-booked spots under concurrent entry gates', step: 7 },
    { text: 'Handle lost tickets, full lots, outages, and EV addons', step: 8 },
    { text: 'Present a crisp class diagram and exit checklist', step: 10 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: 'Clarify scope and concurrency NFRs in the first 3 minutes',
      body: [
        'Ask before coding: how many floors and gates, which vehicle types (<code>BIKE</code>, <code>COMPACT</code>, <code>LARGE</code>, <code>EV</code>), live floor display boards, payment modes, and monthly passes or pre-bookings?',
        'Name the headline NFR immediately: <b>zero double-bookings</b> across simultaneous entry gates and <code>O(log S)</code> spot pickup.',
      ],
      metrics: { doubleBook: '0', p95: 10, coupling: 'loose', quality: 'clean' },
      scene: {
        entities: {
          gates: crowd(-16, -9, -6, 6, 6, 'entry & exit gates'),
          lot: block(-1, 0, { s: 4.4, h: 46, color: 'blue', glyph: 'building', label: ['ParkingLot', 'multi-floor'] }),
          board: device(12, 0, { label: 'display boards' }),
          card: panel({ x: 0, y: -9 }, 'Clarifying Questions', [
            '= Multi-floor? Vehicle & EV spot types?',
            '= Multiple concurrent entry/exit gates?',
            '= Hourly, surge, cap, or lost-ticket fee?',
            '! NFR: 0 double-bookings, O(log S) pick',
          ], { icon: 'listChecks', w: 255 }),
        },
        links: {
          gl: link('gates', 'lot', ['gates', 'lot']),
          lb: link('lot', 'board', ['lot', 'board']),
        },
        flows: [{ route: ['gl'], kind: 'req', rate: 2.0 }, { route: ['lb'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'Core nouns',
      chapter: 'solution',
      title: 'Decompose clean nouns: Lot, Floor, Spot, Vehicle, Ticket',
      body: [
        'Keep ownership tight: <code>ParkingLot</code> coordinates floors and gates; <code>Floor</code> holds spots and free-spot indexes; <code>Ticket</code> links <code>vehiclePlate</code>, <code>spotId</code>, and <code>entryTime</code>.',
        'Thin <code>EntryGate</code> and <code>ExitGate</code> controllers delegate spot picking and billing to injected strategies.',
      ],
      changes: ['+ Lot / Floor / Spot / Ticket model'],
      metrics: { doubleBook: '0', p95: 9, coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          g: block(-13, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'car', label: ['EntryGate', 'issueTicket()'] }),
          lot: block(-3, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'building', label: ['ParkingLot', 'coordinator'] }),
          fl: db(9, -5.5, { r: 1.8, h: 36, glyph: 'layers', label: 'Floors & Spots' }),
          tk: db(9, 5.5, { r: 1.7, h: 34, glyph: 'ticket', label: 'Ticket Repo' }),
        },
        links: {
          gl: link('g', 'lot', ['g', 'lot']),
          lf: link('lot', 'fl', ['lot', 'fl']),
          lt: link('lot', 'tk', ['lot', 'tk']),
        },
        flows: [{ route: ['gl', 'lf'], kind: 'req', rate: 1.8 }, { route: ['lt'], kind: 'write', rate: 1.4 }],
      },
    },
    {
      short: 'Enums & VOs',
      chapter: 'technique',
      title: 'Model strict enums and immutable Value Objects',
      body: [
        'Replace magic strings with enums (<code>VehicleType</code>, <code>SpotType</code>, <code>TicketStatus</code>, <code>SpotStatus</code>) and wrap primitives in immutable Value Objects: <code>SpotId("F2-14")</code>, <code>Plate</code>, <code>Money(cents, currency)</code>, and <code>TimeRange</code>.',
        'Reject negative durations or malformed IDs inside constructors.',
      ],
      metrics: { doubleBook: '0', p95: 9, coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          en: block(-10, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'listChecks', label: ['Enums', 'type & status'] }),
          vo: block(10, 0, { s: 3.8, h: 40, color: 'green', glyph: 'lock', label: ['Value Objects', 'Money · SpotId'] }),
          card: panel({ x: 0, y: -9 }, 'Types & Value Objects', [
            '= VehicleType: BIKE | CAR | TRUCK | EV',
            '= SpotStatus:  FREE | HELD | OCCUPIED | OUT',
            '= TicketStatus: ACTIVE | PAID | LOST',
            '= Money(cents: int, ccy)  // no floats!',
          ], { icon: 'braces', w: 255 }),
        },
        links: { ev: link('en', 'vo', ['en', 'vo'], { style: 'dashed', label: 'compose' }) },
        flows: [{ route: ['ev'], kind: 'res', rate: 1.4 }],
      },
    },
    {
      short: 'Sizing rules',
      chapter: 'technique',
      title: 'Encode spot compatibility as data, not nested switches',
      body: [
        'A bike fits in <code>SMALL</code>, <code>COMPACT</code>, or <code>LARGE</code>; a car fits in <code>COMPACT</code> or <code>LARGE</code>; an EV prefers <code>EV_CHARGER</code>. Store an ordered fallback table <code>COMPAT_MAP[vehicleType]</code> so selection tries the <b>smallest compatible spot</b> first.',
        'This preserves scarce large and EV spots for vehicles that need them.',
      ],
      metrics: { doubleBook: '0', p95: 6, coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Compatibility Matrix (Try in Order)', [
            '= BIKE   -> [SMALL, COMPACT, LARGE]',
            '= CAR    -> [COMPACT, LARGE]',
            '= TRUCK  -> [LARGE]',
            '= EV     -> [EV_CHARGER, COMPACT, LARGE]',
            '# Smallest-fit avoids stranding trucks',
          ], { icon: 'car', w: 260 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Alloc strategy',
      chapter: 'solution',
      title: 'AllocationStrategy uses per-gate min-heaps in O(log S)',
      body: [
        'Linearly scanning 5,000 spots wastes CPU and lengthens lock holds. Inject <code>AllocationStrategy</code> with implementations like <code>NearestToGate</code> (min-heap per <code>(gateId, spotType)</code> keyed by distance), <code>LowestFloor</code>, or <code>EvFirst</code>.',
        'Popping the best free spot runs in <b>O(log S)</b>; stale occupied entries skip cleanly via lazy check.',
      ],
      changes: ['+ AllocationStrategy + min-heaps'],
      metrics: { doubleBook: '0', p95: 4, coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          g: block(-13, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'car', label: ['EntryGate', 'gate #2'] }),
          st: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'signpost', label: ['Allocation', 'Strategy'], tags: [{ text: 'O(log S) pop', tone: 'green' }] }),
          h1: db(12, -5.5, { r: 1.7, h: 34, glyph: 'listOrdered', label: 'Compact Heap' }),
          h2: db(12, 5.5, { r: 1.7, h: 34, glyph: 'zap', label: 'EV Heap' }),
        },
        links: {
          gs: link('g', 'st', ['g', 'st']),
          s1: link('st', 'h1', ['st', 'h1'], { heads: 'both' }),
          s2: link('st', 'h2', ['st', 'h2'], { heads: 'both' }),
        },
        flows: [{ route: ['gs', 's1'], kind: 'res', rate: 2.0 }, { route: ['gs', 's2'], kind: 'res', rate: 1.3 }],
      },
    },
    {
      short: 'Price strategy',
      chapter: 'solution',
      title: 'Composable PricingStrategy handles hourly, surge & caps',
      body: [
        'Model billing as an interface: <code>PricingStrategy.calculate(ticket, exitTime)</code>. Combine <code>GracePeriod(15m)</code>, <code>HourlyRate</code>, <code>SurgeMultiplier</code>, and <code>DailyCap($40)</code> using Decorator wrappers.',
        'Adding weekend promos becomes one small class — never a <code>WeekendEvCapHourlyStrategy</code> matrix.',
      ],
      changes: ['+ Composable PricingStrategy stack'],
      metrics: { doubleBook: '0', p95: 5, coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          t0: block(-13, 0, { s: 3.2, h: 32, color: 'blue', glyph: 'clock', label: ['Grace 15m', 'free'] }),
          t1: block(-4.5, 0, { s: 3.2, h: 34, color: 'purple', glyph: 'dollar', label: ['Hourly', '$5/hr'] }),
          t2: block(4.5, 0, { s: 3.2, h: 34, color: 'orange', glyph: 'trendingUp', label: ['Surge 1.5x', 'peak'] }),
          t3: block(13, 0, { s: 3.4, h: 36, color: 'green', glyph: 'shield', label: ['DailyCap', 'max $40'] }),
        },
        links: {
          a: link('t0', 't1', ['t0', 't1']),
          b: link('t1', 't2', ['t1', 't2']),
          c: link('t2', 't3', ['t2', 't3']),
        },
        flows: [{ route: ['a', 'b', 'c'], kind: 'res', rate: 1.9 }],
      },
    },
    {
      short: 'Gate flows',
      chapter: 'technique',
      title: 'Entry issues ticket; Exit pays idempotently then frees',
      body: [
        '<b>Entry:</b> validate lot open → allocate & atomically mark spot <code>OCCUPIED</code> → persist <code>Ticket</code> → decrement board count → open barrier.',
        '<b>Exit:</b> calculate fee → charge (one key per attempt: <code>ticketId</code> + attempt number) → <i>only on success</i> mark ticket <code>PAID</code> (once only), free the spot, notify observers, lift gate.',
      ],
      metrics: { doubleBook: '0', p95: 8, coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          exit: block(-13, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'ticket', label: ['ExitGate', 'scan ticket'] }),
          fee: block(-2, -6, { s: 3.4, h: 34, color: 'blue', glyph: 'dollar', label: ['Pricing', 'quote'] }),
          pay: block(-2, 6, { s: 3.4, h: 34, color: 'purple', glyph: 'creditCard', label: ['Payment', 'idempotent'] }),
          spot: db(10, -5, { r: 1.7, h: 34, glyph: 'layers', label: 'Free Heap' }),
          bd: device(12, 6, { label: 'DisplayBoard' }),
        },
        links: {
          ef: link('exit', 'fee', ['exit', 'fee']),
          ep: link('exit', 'pay', ['exit', 'pay']),
          ps: link('pay', 'spot', ['pay', 'spot'], { label: 'release' }),
          sb: link('spot', 'bd', ['spot', 'bd'], { label: 'event' }),
        },
        flows: [{ route: ['ef'], kind: 'req', rate: 1.5 }, { route: ['ep', 'ps', 'sb'], kind: 'write', rate: 1.9 }],
      },
    },
    {
      short: 'Concurrency',
      chapter: 'tradeoff',
      title: 'Prevent two gates grabbing the last spot atomically',
      body: [
        'Two cars hitting Gate 1 and Gate 2 one millisecond apart both see <code>F1-04 = FREE</code> if peek and occupy are separate. A single global mutex fixes it yet serializes every floor.',
        'Better: <b>per-floor lock</b> in memory, or optimistic CAS in SQL (<code>UPDATE spots SET status=\'OCCUPIED\' WHERE id=? AND status=\'FREE\'</code>) / Redis <code>SET spot:id ticket NX</code>.',
      ],
      callout: {
        kind: 'insight',
        text: 'Check <code>affectedRows === 1</code> (or CAS return); on contention, pop the next spot from the heap and retry.',
      },
      changes: ['+ Per-floor lock / atomic CAS'],
      metrics: { doubleBook: '0', p95: 7, coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          g1: block(-13, -5.5, { s: 3.4, h: 34, color: 'green', glyph: 'car', label: ['Gate #1', 'wins F1-04'] }),
          g2: block(-13, 5.5, { s: 3.4, h: 34, color: 'blue', glyph: 'car', label: ['Gate #2', 'retries next'] }),
          lk: db(0, 0, { r: 2.0, h: 42, glyph: 'lock', label: 'Floor Lock / CAS', tags: [{ text: '0 double-book', tone: 'green' }] }),
          ok: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['F1-04 / F1-05', 'unique'] }),
        },
        links: {
          a: link('g1', 'lk', ['g1', 'lk']),
          b: link('g2', 'lk', ['g2', 'lk']),
          c: link('lk', 'ok', ['lk', 'ok'], { label: 'atomic flip' }),
        },
        flows: [{ route: ['a', 'c'], kind: 'res', rate: 1.9 }, { route: ['b', 'c'], kind: 'req', rate: 1.4 }],
      },
    },
    {
      short: 'Edge cases',
      chapter: 'problem',
      title: 'Handle lost tickets, full lots, and partial floor outages',
      body: [
        'Proactive edge cases impress senior interviewers: index active tickets by license plate to resolve <b>lost tickets</b> with a flat penalty; fail fast with a wait-queue on a <b>full lot</b>; flip Floor 2 spots to <code>OUT_OF_SERVICE</code> during maintenance without halting Floors 1 and 3.',
        'Keep the exit barrier locked on payment timeout — allow manual override audit log.',
      ],
      metrics: { doubleBook: '0', p95: 8, coupling: 'isolated', quality: 'guarded' },
      scene: {
        entities: {
          e1: block(-11, 0, { s: 3.4, h: 34, color: 'yellow', glyph: 'search', label: ['Lost Ticket', 'plate index'] }),
          e2: block(0, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'ban', label: ['Lot Full', 'fail fast'] }),
          e3: block(11, 0, { s: 3.4, h: 34, color: 'purple', glyph: 'settings', label: ['Floor Outage', 'OUT status'] }),
          card: panel({ x: 0, y: -9 }, 'Failure Modes Handled', [
            '! Lost ticket -> lookup plate + flat fee',
            '! Full lot    -> display FULL, reject entry',
            '! Maintenance -> mark spots OUT_OF_SERVICE',
            '! Pay timeout -> idempotent retry, keep gate',
          ], { icon: 'shield', w: 260 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'EV & valet',
      chapter: 'insight',
      title: 'Plug in EV charging and valet leases without rewrites',
      body: [
        'When the interviewer adds “bill EV charging per kWh,” compose a <code>ChargingAddon</code> decorator onto <code>PricingStrategy</code> using meter readings — zero edits to existing fee classes.',
        'For <b>valet or pre-booking</b>, reserve a spot in state <code>HELD</code> with a TTL lease; a sweeper releases unclaimed holds back into the free heap.',
      ],
      metrics: { doubleBook: '0', p95: 8, coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          core: block(-11, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'building', label: ['ParkingLot', 'unchanged'] }),
          ev: block(9, -6, { s: 3.6, h: 36, color: 'green', glyph: 'zap', label: ['ChargingAddon', 'kWh decorator'] }),
          val: block(9, 6, { s: 3.6, h: 36, color: 'purple', glyph: 'key', label: ['Valet / Hold', 'TTL lease'] }),
        },
        links: {
          a: link('core', 'ev', ['core', 'ev'], { label: 'plug-in' }),
          b: link('core', 'val', ['core', 'val'], { label: 'HELD state' }),
        },
        flows: [{ route: ['a'], kind: 'res', rate: 1.6 }, { route: ['b'], kind: 'write', rate: 1.4 }],
      },
    },
    {
      short: 'Class diagram',
      chapter: 'technique',
      title: 'Clean class-diagram blueprint for your whiteboard',
      body: [
        'Before writing code, sketch this compact contract map: every class owns one job, strategy interfaces isolate change, and persistence hides behind <code>TicketRepo</code> and <code>SpotStore</code>.',
        'Notice zero circular references across entities.',
      ],
      metrics: { doubleBook: '0', p95: 7, coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Parking Lot Class Map', [
            'ParkingLot  : floors[], alloc, pricing',
            '  + enter(veh, gateId) -> Ticket',
            '  + exit(ticketId, pay) -> Receipt',
            'Floor       : spots[], heapsByGateAndType',
            'Spot        : id, type, status, tryOccupy()',
            'Ticket      : id, plate, spotId, entryAt, status',
            '«interface» AllocationStrategy.pick(veh, gate)',
            '«interface» PricingStrategy.quote(ticket, now)',
          ], { icon: 'code', w: 270 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Parking Lot interview rubric at a glance',
      body: [
        'A winning solution hits four pillars: clear scope + NFRs, clean nouns with VOs, pluggable Allocation & Pricing strategies backed by <code>O(log S)</code> heaps, and atomic spot reservation preventing double-bookings.',
        'Next classic: <b>LLD: Elevator Controller</b> and its dual-heap LOOK/SCAN engine.',
      ],
      metrics: { doubleBook: '0', p95: 6, coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          a: block(-10, 2, { s: 3.4, h: 36, color: 'blue', glyph: 'building', label: ['Lot/Floor/Spot', 'clean OOP'] }),
          b: block(0, 2, { s: 3.4, h: 36, color: 'green', glyph: 'listOrdered', label: ['Min-Heap', 'O(log S)'] }),
          c: block(10, 2, { s: 3.4, h: 36, color: 'purple', glyph: 'lock', label: ['CAS / Lock', '0 races'] }),
          card: panel({ x: 0, y: -8 }, 'Rubric Hit List', [
            '= Strategy for allocation & fees (OCP)',
            '= Atomic tryOccupy() / DB CAS (thread-safe)',
            '= Lost ticket, full lot & EV decorator ready',
          ], { icon: 'check', w: 255 }),
        },
        links: { ab: link('a', 'b', ['a', 'b']), bc: link('b', 'c', ['b', 'c']) },
        flows: [{ route: ['ab', 'bc'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 8: LLD: Elevator Controller (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const lldElevator = lesson(
  'lld-elevator',
  'LLD: Elevator Controller',
  'Design a safe, starvation-free multi-car elevator controller powered by explicit state machines and dual-heap LOOK/SCAN scheduling.',
  6,
  'intermediate',
  ['p95', 'rework', 'coupling', 'quality'],
  [
    ['req', 'hall / cabin call'],
    ['res', 'LOOK sweep'],
    ['poison', 'thrash / stall'],
    ['write', 'stop queue'],
  ],
  [
    { text: 'Separate external hall calls from internal cabin presses', step: 0 },
    { text: 'Model CarState explicitly (IDLE, UP, DOWN, MAINT, EMERG)', step: 2 },
    { text: 'Replace naive FCFS thrashing with LOOK/SCAN dual heaps', step: 3 },
    { text: 'Trace a full directional sweep with O(log n) pops', step: 5 },
    { text: 'Add multi-car dispatch, safety interrupts & thread queues', step: 6 },
    { text: 'Prevent starvation and verify invariants with a test matrix', step: 9 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: 'Scope latency goals, hall calls vs cabin presses',
      body: [
        'Clarify building height, number of cars, capacity limits, peak lobby rush (9 AM up / 6 PM down), and target wait latency. Separate <b>external hall calls</b> <code>(floor, UP|DOWN)</code> routed by the Dispatcher from <b>internal cabin presses</b> sent directly to one car.',
        'Include maintenance mode and fire/emergency recall from day one.',
      ],
      metrics: { p95: 15, rework: 'low', coupling: 'loose', quality: 'clean' },
      scene: {
        entities: {
          hall: device(-14, -5.5, { label: 'hall (F7 UP)' }),
          cab: device(-14, 5.5, { label: 'cabin (F12)' }),
          disp: block(-1, -5.5, { s: 4.0, h: 42, color: 'blue', glyph: 'workflow', label: ['Dispatcher', 'picks best car'] }),
          car: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'trendingUp', label: ['ElevatorCar #2', 'stop heaps'] }),
        },
        links: {
          hd: link('hall', 'disp', ['hall', 'disp']),
          dc: link('disp', 'car', ['disp', 'car']),
          cc: link('cab', 'car', ['cab', 'car'], { label: 'direct' }),
        },
        flows: [{ route: ['hd', 'dc'], kind: 'req', rate: 1.8 }, { route: ['cc'], kind: 'write', rate: 1.5 }],
      },
    },
    {
      short: 'Domain model',
      chapter: 'solution',
      title: 'Clean nouns: Building, Car, Request, Button, Controller',
      body: [
        'Keep responsibilities crisp: <code>Building</code> owns floors and cars; <code>HallButton</code> and <code>CabinButton</code> emit typed <code>Request</code> objects; <code>ElevatorController</code> scores cars via <code>DispatchStrategy</code>; <code>ElevatorCar</code> owns movement, <code>Door</code>, <code>Display</code>, and its sorted stop sets.',
        'Never let buttons mutate car floor counters directly.',
      ],
      changes: ['+ Building / Car / Request / Controller'],
      metrics: { p95: 14, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          ctl: block(-11, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'server', label: ['Controller', 'DispatchStrategy'] }),
          c1: block(3, -9, { s: 3.2, h: 34, color: 'green', glyph: 'trendingUp', label: ['Car #1', 'UP @ F4'] }),
          c2: block(3, 0, { s: 3.2, h: 34, color: 'yellow', glyph: 'pause', label: ['Car #2', 'IDLE @ F1'] }),
          c3: block(3, 9, { s: 3.2, h: 34, color: 'slab', glyph: 'settings', label: ['Car #3', 'MAINT'] }),
          dsp: device(14, 0, { label: 'displays' }),
        },
        links: {
          a: link('ctl', 'c1', ['ctl', 'c1']),
          b: link('ctl', 'c2', ['ctl', 'c2']),
          c: link('ctl', 'c3', ['ctl', 'c3'], { style: 'dashed' }),
          d: link('c1', 'dsp', ['c1', 'dsp']),
        },
        flows: [{ route: ['a', 'd'], kind: 'res', rate: 1.8 }, { route: ['b'], kind: 'req', rate: 1.1 }],
      },
    },
    {
      short: 'Car state',
      chapter: 'technique',
      title: 'Explicit CarState prevents unsafe door and motion bugs',
      body: [
        'Model every car with an explicit <span class="term">State Machine</span>: <code>IDLE</code>, <code>MOVING_UP</code>, <code>MOVING_DOWN</code>, <code>DOORS_OPEN</code>, <code>MAINT</code>, and <code>EMERGENCY</code>.',
        'Transition guards make it impossible to start motors while <code>DOORS_OPEN</code> or assign hall riders to a car in <code>MAINT</code>.',
      ],
      metrics: { p95: 14, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          idle: block(-12, 0, { s: 3.2, h: 34, color: 'yellow', glyph: 'pause', label: ['IDLE'] }),
          up: block(-2, -6, { s: 3.2, h: 34, color: 'green', glyph: 'trendingUp', label: ['MOVING_UP'] }),
          dn: block(-2, 6, { s: 3.2, h: 34, color: 'blue', glyph: 'arrowRight', label: ['MOVING_DN'] }),
          door: block(9, -3, { s: 3.2, h: 32, color: 'purple', glyph: 'window', label: ['DOORS_OPEN'] }),
          mnt: block(9, 6, { s: 3.2, h: 32, color: 'slab', glyph: 'settings', label: ['MAINT'] }),
        },
        links: {
          iu: link('idle', 'up', ['idle', 'up']),
          id: link('idle', 'dn', ['idle', 'dn']),
          ud: link('up', 'door', ['up', 'door']),
          dd: link('dn', 'door', ['dn', 'door']),
          im: link('idle', 'mnt', ['idle', 'mnt'], { style: 'dashed' }),
        },
        flows: [{ route: ['iu', 'ud'], kind: 'write', rate: 1.7 }],
      },
    },
    {
      short: 'FCFS thrash',
      chapter: 'problem',
      title: 'Naive FCFS queues thrash the shaft and ruin wait times',
      body: [
        'If requests arrive as <code>10, 2, 9, 3, 11</code>, a first-come-first-served queue whips the car up and down — flying right past waiting passengers on floors 2 and 3.',
        'Shaft travel distance explodes and tail wait latency jumps sharply.',
      ],
      metrics: { p95: 920, rework: 'high', coupling: 'loose', quality: 'dirty' },
      scene: {
        entities: {
          q: queue(-13, 0, 5, [1, 0], { color: '#ef4444' }),
          car: block(0, 0, { s: 4.4, h: 46, color: 'orange', glyph: 'alert', label: ['FCFS Car', '1→10→2→9→3'], cpu: 0.92, heat: 0.9, tags: [{ text: 'wasted sweeps!', tone: 'red' }] }),
          wait: crowd(9, 16, -6, 6, 8, 'passed riders'),
          travel: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -225 }, 'Floors Traveled (10,2,9,3,11)', [], {
            icon: 'trendingUp',
            chart: 'bars',
            bars: [
              { label: 'FCFS queue', to: 0.96, tone: 'red', note: '38 floors!' },
              { label: 'SCAN (to roof)', to: 0.62, tone: 'amber', note: '29 floors' },
              { label: 'LOOK (heaps)', to: 0.34, tone: 'green', bold: true, note: '13 floors ✓' },
            ],
          }),
        },
        links: {
          qc: link('q', 'car', ['q', 'car'], { fail: 0.45 }),
          cw: link('car', 'wait', ['car', 'wait'], { style: 'dashed', fail: 0.5 }),
        },
        flows: [{ route: ['qc'], kind: 'poison', rate: 2.6 }],
      },
    },
    {
      short: 'Dual heaps',
      chapter: 'solution',
      title: 'Min-Heap & Max-Heap (TreeSets) power O(log n) LOOK dispatch',
      body: [
        'Give each car two sorted sets/heaps: <code>upSet</code> (min-heap: UP calls ahead) and <code>downSet</code> (max-heap: all DOWN calls), plus <code>pendingNextSweep</code> for UP calls behind. The car turns at the furthest stop of either set.',
        'Sorted sets deduplicate repeated button mashing and yield the next stop in <b>O(log n)</b> with zero wasted sweeps.',
      ],
      changes: ['+ upMinHeap / downMaxHeap (TreeSet)', '+ pendingNextSweep buffer'],
      metrics: { p95: 12, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          car: block(-11, 0, { s: 4.2, h: 46, color: 'green', glyph: 'trendingUp', label: ['Car Scheduler', 'O(log n) pop'], tags: [{ text: 'deduped TreeSet', tone: 'green' }] }),
          up: db(4, -9, { r: 1.7, h: 34, glyph: 'listOrdered', label: 'upMin [4, 5, 7, 9]' }),
          dn: db(4, 0, { r: 1.7, h: 34, glyph: 'listOrdered', label: 'downMax [2, 1]' }),
          nxt: db(4, 9, { r: 1.6, h: 30, glyph: 'clock', label: 'pendingNextSweep' }),
          card: panel({ x: 14, y: -1 }, 'Why Two Heaps?', [
            '= upSet: UP calls ahead; downSet: DOWN calls',
            '= Insert/pop O(log n); peek O(1)',
            '= Turn at the furthest stop of either set',
            '# UP call behind -> pendingNextSweep',
          ], { icon: 'layers', w: 205 }),
        },
        links: {
          a: link('car', 'up', ['car', 'up'], { heads: 'both' }),
          b: link('car', 'dn', ['car', 'dn'], { heads: 'both' }),
          c: link('car', 'nxt', ['car', 'nxt'], { style: 'dashed' }),
        },
        flows: [{ route: ['a'], kind: 'res', rate: 2.2 }, { route: ['b'], kind: 'write', rate: 1.2 }],
      },
    },
    {
      short: 'Sweep trace',
      chapter: 'technique',
      title: 'Step-by-step LOOK sweep: zero trips to an empty roof',
      body: [
        'Car starts at <b>F3 moving UP</b>; UP calls arrive at <code>F4, F5, F7, F9</code> and a DOWN call at <code>F2</code>. <code>upMin</code> holds <code>[4, 5, 7, 9]</code>; <code>downMax</code> holds <code>[2]</code>. The car visits <code>3→4→5→7→9</code>.',
        'Unlike strict <b>SCAN</b> (which climbs empty to top floor F20), <span class="term">LOOK</span> reverses right at F9 and serves F2 next.',
      ],
      metrics: { p95: 11, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          f3: block(-18, 0, { s: 2.9, h: 28, color: 'blue', glyph: 'play', label: ['F3', 'start UP'] }),
          f4: block(-9, 0, { s: 2.9, h: 32, color: 'green', glyph: 'check', label: ['F4'] }),
          f5: block(0, 0, { s: 2.9, h: 36, color: 'green', glyph: 'check', label: ['F5'] }),
          f7: block(9, 0, { s: 2.9, h: 40, color: 'green', glyph: 'check', label: ['F7'] }),
          f9: block(18, 0, { s: 3.1, h: 46, color: 'purple', glyph: 'undo', label: ['F9', 'reverse→F2'] }),
        },
        links: {
          a: link('f3', 'f4', ['f3', 'f4']),
          b: link('f4', 'f5', ['f4', 'f5']),
          c: link('f5', 'f7', ['f5', 'f7']),
          d: link('f7', 'f9', ['f7', 'f9']),
        },
        flows: [{ route: ['a', 'b', 'c', 'd'], kind: 'res', rate: 2.2 }],
      },
    },
    {
      short: 'Multi-car',
      chapter: 'solution',
      title: 'Multi-car DispatchStrategy balances cost and zoning',
      body: [
        'Plug different dispatchers into <code>ElevatorController</code>: score candidates by <code>distance + stopPenalty</code>, strongly preferring <b>same-direction cars approaching the floor</b> or the nearest <code>IDLE</code> car.',
        'In skyscrapers, swap in <b>PeakLobbyZoning</b> (odd/even banks, express floors 1–20 / 21–40) with zero edits to <code>ElevatorCar</code>.',
      ],
      metrics: { p95: 10, rework: 'low', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          req: device(-14, 0, { label: 'hall F7 UP' }),
          st: block(-2, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'scale', label: ['DispatchStrategy', 'min cost score'] }),
          c1: block(12, -9, { s: 3.4, h: 34, color: 'green', glyph: 'check', label: ['Car #1', 'F5 UP · score 2'], tags: [{ text: 'selected', tone: 'green' }] }),
          c2: block(12, 0, { s: 3.4, h: 32, color: 'slab', glyph: 'pause', label: ['Car #2', 'F12 IDLE · 5'] }),
          c3: block(12, 9, { s: 3.4, h: 32, color: 'slab', glyph: 'arrowRight', label: ['Car #3', 'F9 DN · 16'] }),
        },
        links: {
          rs: link('req', 'st', ['req', 'st']),
          s1: link('st', 'c1', ['st', 'c1']),
          s2: link('st', 'c2', ['st', 'c2'], { style: 'dashed' }),
          s3: link('st', 'c3', ['st', 'c3'], { style: 'dashed' }),
        },
        flows: [{ route: ['rs', 's1'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'Safety',
      chapter: 'technique',
      title: 'Door, weight, and emergency interrupts preempt normal loops',
      body: [
        'Model hardware safety as highest-priority guards: an <b>obstacle sensor</b> reopens closing doors, an <b>overweight sensor</b> halts motion and sounds alert, and <b>fire/emergency recall</b> drains queued stops and sends every car nonstop to the recall floor (or an alternate floor if the fire is there), then opens and holds the doors.',
        'Safety checks sit outside the Strategy layer so no policy can bypass them.',
      ],
      metrics: { p95: 10, rework: 'low', coupling: 'isolated', quality: 'guarded' },
      scene: {
        entities: {
          s1: block(-11, 0, { s: 3.4, h: 34, color: 'yellow', glyph: 'window', label: ['Obstacle', 'reopen door'] }),
          s2: block(0, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'gauge', label: ['Max Weight', 'block motion'] }),
          s3: block(11, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'siren', label: ['Fire Recall', 'to recall floor'], tags: [{ text: 'highest priority', tone: 'red' }] }),
        },
        links: {
          a: link('s1', 's2', ['s1', 's2'], { style: 'dashed' }),
          b: link('s2', 's3', ['s2', 's3'], { style: 'dashed' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'poison', rate: 1.5 }],
      },
    },
    {
      short: 'Thread queue',
      chapter: 'technique',
      title: 'One producer-consumer loop per car avoids lock contention',
      body: [
        'Multiple hall panels and cabin buttons submit requests concurrently. Guard each car’s <code>upSet</code>, <code>downSet</code>, and <code>pendingNextSweep</code> with a <b>per-car mutex + condition variable</b> (or channel).',
        'A dedicated car-loop worker consumes stops sequentially — eliminating cross-car locks and lost wakes.',
      ],
      changes: ['+ Per-car mutex + condvar loop'],
      metrics: { p95: 11, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          prod: crowd(-16, -9, -6, 6, 6, 'hall & cabin threads'),
          lk: block(-2, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'lock', label: ['Car #2 Lock', 'condvar wake'] }),
          loop: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'replay', label: ['step() Worker', 'single consumer'] }),
        },
        links: {
          pl: link('prod', 'lk', ['prod', 'lk'], { label: 'addRequest()' }),
          lw: link('lk', 'loop', ['lk', 'loop'], { label: 'signal' }),
        },
        flows: [{ route: ['pl', 'lw'], kind: 'write', rate: 2.0 }],
      },
    },
    {
      short: 'Starvation',
      chapter: 'problem',
      title: 'Prevent starvation with aging or max sweep distance',
      body: [
        'Under nonstop lobby-to-F5 traffic, a car could keep inserting new F1–F5 stops forever and starve a rider waiting on <b>F20</b>.',
        'Fix with two simple guards: stamp each request with <code>createdAt</code> to boost aged calls past a threshold, and cap consecutive same-direction extensions so pending opposite-side riders always get served.',
      ],
      metrics: { p95: 14, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          hot: block(-11, 0, { s: 3.8, h: 38, color: 'orange', glyph: 'activity', label: ['F1–F5 Burst', 'constant adds'] }),
          age: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'timer', label: ['Age Boost', 'SLA > 45 s'], tags: [{ text: 'fairness cap', tone: 'green' }] }),
          f20: block(12, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'userCheck', label: ['Floor 20', 'guaranteed turn'] }),
        },
        links: {
          ha: link('hot', 'age', ['hot', 'age']),
          af: link('age', 'f20', ['age', 'f20'], { label: 'promoted' }),
        },
        flows: [{ route: ['ha', 'af'], kind: 'res', rate: 1.7 }],
      },
    },
    {
      short: 'Test matrix',
      chapter: 'technique',
      title: 'Prove safety & fairness using a deterministic fake clock',
      body: [
        'Inject a simulated clock/stepper so unit tests advance one floor per tick instead of sleeping real seconds. Assert hard invariants after every step across concurrency and edge-case runs.',
      ],
      metrics: { p95: 12, rework: 'low', coupling: 'isolated', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Elevator Test Matrix & Invariants', [
            '= Invariant: never move while DOORS_OPEN',
            '= Invariant: never skip queued floor in path',
            '= Invariant: every accepted call gets served',
            '= Edge: duplicate hall presses deduped',
            '= Edge: overweight halts; fire recalls to safe floor',
            '= Load: 1k concurrent presses -> 0 lost',
          ], { icon: 'listChecks', w: 268 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Elevator interview blueprint in four pillars',
      body: [
        'Separate hall vs cabin calls, guard motion with an explicit <code>CarState</code> machine, drive directional LOOK sweeps with <code>upMinHeap</code> + <code>downMaxHeap</code> + <code>pendingNextSweep</code>, and protect each car with its own queue lock and safety overrides.',
        'Next classic: <b>LLD: Thread-Safe LRU & LFU Cache</b>.',
      ],
      metrics: { p95: 12, rework: 'low', coupling: 'loose', quality: 'verified' },
      scene: {
        entities: {
          a: block(-10, 2, { s: 3.4, h: 36, color: 'blue', glyph: 'workflow', label: ['CarState', 'safe guards'] }),
          b: block(0, 2, { s: 3.4, h: 36, color: 'green', glyph: 'listOrdered', label: ['Dual Heaps', 'LOOK O(log n)'] }),
          c: block(10, 2, { s: 3.4, h: 36, color: 'purple', glyph: 'lock', label: ['Per-Car Lock', '+ anti-starve'] }),
          card: panel({ x: 0, y: -8 }, 'LOOK vs SCAN', [
            '= SCAN rides empty to roof / basement',
            '= LOOK reverses at furthest queued stop',
          ], { icon: 'bookmark', w: 245 }),
        },
        links: { ab: link('a', 'b', ['a', 'b']), bc: link('b', 'c', ['b', 'c']) },
        flows: [{ route: ['ab', 'bc'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 9: LLD: Thread-Safe LRU & LFU Cache (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const lldLruCache = lesson(
  'lld-lru-cache',
  'LLD: Thread-Safe LRU & LFU Cache',
  'Master O(1) HashMap + Doubly Linked List with sentinels, TTL sweeping, LFU/TinyLFU upgrades, and sharded concurrency.',
  6,
  'intermediate',
  ['complexity', 'p95', 'memBytes', 'quality'],
  [
    ['req', 'get / put'],
    ['res', 'O(1) hit'],
    ['poison', 'O(n) / scan'],
    ['write', 'rewire ptrs'],
  ],
  [
    { text: 'Explain why single structures fail O(1) eviction', step: 1 },
    { text: 'Rewire HashMap + Doubly Linked List with dummy sentinels', step: 2 },
    { text: 'Walk through get() hits, put() inserts, and tail evictions', step: 3 },
    { text: 'Add TTL expiration and upgrade to LFU / TinyLFU', step: 5 },
    { text: 'Scale concurrency with sharded stripes (not RWLock!)', step: 8 },
    { text: 'Handle capacity-0, byte limits, overhead & stress tests', step: 9 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: 'Pin down O(1) ops, capacity bounds, and concurrency',
      body: [
        'Core contract: <code>get(key)</code> and <code>put(key, value)</code> both in strict <b>O(1)</b> time, bounded capacity evicting the least recently used entry, clear miss return value, optional TTL per entry, and thread safety under concurrent hits.',
        'Ask early: is capacity entry-count or bytes?',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'bounded', quality: 'clean' },
      scene: {
        entities: {
          cli: device(-14, 0, { label: 'get(k) / put(k,v)' }),
          cache: block(-1, 0, { s: 4.4, h: 46, color: 'green', glyph: 'zap', label: ['LRU Cache', 'O(1) bound'] }),
          ev: block(12, 0, { s: 3.6, h: 36, color: 'orange', glyph: 'ban', label: ['Evict LRU', 'at capacity'] }),
          card: panel({ x: 0, y: -9 }, 'Cache Contract', [
            '= get(k)    -> value | MISS    O(1)',
            '= put(k, v) -> insert / update O(1)',
            '= Capacity bound + optional TTL',
            '= Thread-safe under concurrent reads',
          ], { icon: 'listChecks', w: 250 }),
        },
        links: {
          cc: link('cli', 'cache', ['cli', 'cache']),
          ce: link('cache', 'ev', ['cache', 'ev'], { style: 'dashed', label: 'on full' }),
        },
        flows: [{ route: ['cc'], kind: 'req', rate: 2.2 }, { route: ['ce'], kind: 'write', rate: 1.0 }],
      },
    },
    {
      short: 'Why 1 fails',
      chapter: 'problem',
      title: 'Array, HashMap, or Singly List alone cannot hit O(1)',
      body: [
        'A <b>HashMap</b> finds keys in <code>O(1)</code> yet has no recency order — finding the oldest timestamp scans all N keys (<code>O(n)</code>). An <b>Array</b> shifts elements on promotion (<code>O(n)</code>).',
        'A <b>Singly Linked List</b> still fails: deleting a middle node requires walking from head to find <code>prev</code>.',
      ],
      metrics: { complexity: 'O(n)', p95: 48, memBytes: 'bounded', quality: 'dirty' },
      scene: {
        entities: {
          hm: block(-11, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'hash', label: ['Map Only', 'O(n) evict'] }),
          arr: block(0, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'layers', label: ['Array', 'O(n) shift'] }),
          sll: block(11, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'arrowRight', label: ['Singly List', 'no prev ptr'] }),
          card: panel({ x: 0, y: -9 }, 'Missing Capability', [
            '! HashMap  -> fast lookup, no order',
            '! Array    -> order, slow middle move',
            '! SLL      -> no O(1) unlink without prev',
          ], { icon: 'alert', w: 250 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Map + DLL',
      chapter: 'solution',
      title: 'HashMap + Doubly Linked List with sentinel nodes = O(1)',
      body: [
        'Store <code>key → Node*</code> in the HashMap and link those nodes inside a <span class="term">Doubly Linked List</span> from MRU (right after dummy <code>HEAD</code>) to LRU (right before dummy <code>TAIL</code>).',
        'Dummy sentinels mean every real node always has non-null <code>prev</code> and <code>next</code> — zero null-pointer edge bugs.',
      ],
      changes: ['+ HashMap<K, Node*>', '+ DLL with dummy HEAD & TAIL'],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'bounded', quality: 'verified' },
      scene: {
        entities: {
          map: db(-13.5, 6, { r: 1.8, h: 34, glyph: 'hash', label: 'Map: key→Node*' }),
          hd: block(-13.5, -3, { s: 2.8, h: 28, color: 'slab', glyph: 'lock', label: ['HEAD', 'dummy'] }),
          n1: block(-4.5, -3, { s: 3.2, h: 34, color: 'green', glyph: 'sparkles', label: ['MRU', '{k, v}'] }),
          n2: block(4.5, -3, { s: 3.2, h: 34, color: 'blue', glyph: 'file', label: ['LRU', '{k, v}'] }),
          tl: block(13.5, -3, { s: 2.8, h: 28, color: 'slab', glyph: 'lock', label: ['TAIL', 'dummy'] }),
        },
        links: {
          m1: link('map', 'n1', ['map', 'n1'], { style: 'dashed', label: 'O(1) ptr' }),
          a: link('hd', 'n1', ['hd', 'n1'], { heads: 'both' }),
          b: link('n1', 'n2', ['n1', 'n2'], { heads: 'both' }),
          c: link('n2', 'tl', ['n2', 'tl'], { heads: 'both' }),
        },
        flows: [{ route: ['m1'], kind: 'res', rate: 2.0 }, { route: ['a', 'b', 'c'], kind: 'write', rate: 1.4, bounce: true }],
      },
    },
    {
      short: 'get() hit',
      chapter: 'technique',
      title: 'get(k) unlinks and promotes to HEAD in 6 pointer writes',
      body: [
        'On cache hit: look up <code>node = map.get(k)</code>, unlink it (<code>n.prev.next = n.next; n.next.prev = n.prev</code>), insert directly after <code>HEAD</code>, and return <code>node.val</code>. Miss returns immediately without touching the list.',
        'Total work: one hash lookup plus six branch-free pointer writes.',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'bounded', quality: 'verified' },
      scene: {
        entities: {
          g: block(-13, 0, { s: 3.3, h: 34, color: 'blue', glyph: 'search', label: ['get(k)', 'map hit'] }),
          u: block(-1, 0, { s: 3.6, h: 36, color: 'yellow', glyph: 'split', label: ['unlink(n)', '2 ptr writes'] }),
          p: block(11, 0, { s: 3.8, h: 40, color: 'green', glyph: 'sparkles', label: ['pushFront(n)', '4 ptr writes'] }),
          card: panel({ x: 0, y: -9 }, 'Branch-Free Rewire', [
            'unlink(n):  n.prev.next = n.next;',
            '            n.next.prev = n.prev;',
            'pushHead(n): n.prev = H; n.next = H.next;',
            '             H.next.prev = n; H.next = n;',
          ], { icon: 'code', w: 258 }),
        },
        links: { a: link('g', 'u', ['g', 'u']), b: link('u', 'p', ['u', 'p']) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 2.2, tag: 'HIT' }],
      },
    },
    {
      short: 'put() evict',
      chapter: 'technique',
      title: 'Store key on Node so tail eviction cleans the Map in O(1)',
      body: [
        'If <code>k</code> already exists, overwrite <code>node.val</code> and promote it to <code>HEAD</code> (no eviction!). Otherwise allocate <code>Node(k, v)</code>, push front, add to map, and if <code>size &gt; cap</code> pop <code>victim = TAIL.prev</code> and run <code>map.delete(victim.key)</code>.',
        'Forgetting <code>key</code> on Node leaks map entries forever.',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'bounded', quality: 'verified' },
      scene: {
        entities: {
          op: block(-13, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'play', label: ['put(k, v)', 'size > cap'] }),
          pop: block(-1, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'layers', label: ['pop TAIL.prev', '{ key, val }'] }),
          del: db(12, 0, { r: 1.9, h: 40, glyph: 'hash', label: 'map.del(v.key)', tags: [{ text: '0 orphan leak', tone: 'green' }] }),
        },
        links: { a: link('op', 'pop', ['op', 'pop']), b: link('pop', 'del', ['pop', 'del'], { label: 'O(1) clean' }) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 2.1, tag: 'EVICT' }],
      },
    },
    {
      short: 'TTL expiry',
      chapter: 'technique',
      title: 'Combine lazy TTL checks with a light background sweep',
      body: [
        'Store <code>expiresAt</code> on each node. On <code>get(k)</code>, if <code>clock.now() &gt;= node.expiresAt</code>, unlink, delete from map, and return miss (<b>lazy expiry</b>).',
        'Add a periodic sweeper sampling a handful of buckets (or a timing wheel) so cold expired keys never pin RAM indefinitely.',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'KB', quality: 'verified' },
      scene: {
        entities: {
          get: block(-12, 0, { s: 3.6, h: 36, color: 'blue', glyph: 'timer', label: ['Lazy Check', 'on get(k)'] }),
          swp: block(0, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'replay', label: ['Background', 'sample sweep'] }),
          ram: db(12, 0, { r: 1.9, h: 38, glyph: 'database', label: 'Bounded RAM', tags: [{ text: 'no zombies', tone: 'green' }] }),
        },
        links: {
          a: link('get', 'ram', ['get', 'ram'], { label: 'hot expired' }),
          b: link('swp', 'ram', ['swp', 'ram'], { style: 'dashed', label: 'cold expired' }),
        },
        flows: [{ route: ['a'], kind: 'res', rate: 1.8 }, { route: ['b'], kind: 'write', rate: 1.0 }],
      },
    },
    {
      short: 'Scan trap',
      chapter: 'problem',
      title: 'One-hit-wonder scans flush the entire hot LRU cache',
      body: [
        'LRU assumes recently read means frequently needed. When a nightly backup or bot scans 100,000 cold IDs <i>once each</i>, every hot homepage key gets shoved past <code>TAIL</code> and evicted — hit rate crashes overnight.',
        'Scan resistance requires tracking access <b>frequency</b>, not just recency.',
      ],
      metrics: { complexity: 'O(1)', p95: 18, memBytes: 'bounded', quality: 'broken' },
      scene: {
        entities: {
          bot: crowd(-16, -9, -6, 6, 7, '100k cold scan'),
          lru: block(-1, 0, { s: 4.4, h: 46, color: 'orange', glyph: 'alert', label: ['Pure LRU', 'hot set flushed!'], heat: 0.85, tags: [{ text: 'hit rate collapses', tone: 'red' }] }),
          hot: block(12, 0, { s: 3.6, h: 36, color: 'slab', glyph: 'ban', label: ['Hot Keys', 'evicted'] }),
        },
        links: {
          bl: link('bot', 'lru', ['bot', 'lru']),
          lh: link('lru', 'hot', ['lru', 'hot'], { fail: 0.7 }),
        },
        flows: [{ route: ['bl', 'lh'], kind: 'poison', rate: 2.5 }],
      },
    },
    {
      short: 'LFU & TinyLFU',
      chapter: 'solution',
      title: 'LFU uses freq-bucket lists; TinyLFU filters admissions',
      body: [
        'Exact <b>LFU</b> stays <code>O(1)</code> with two maps: <code>key→Node</code> and <code>freq→DLL</code> plus a <code>minFreq</code> pointer (tie-break by LRU inside each bucket).',
        'Modern caches (like Caffeine) add <b>TinyLFU</b>: a tiny Count-Min Sketch admits a new item only if its estimated frequency beats the victim — crushing one-hit wonders.',
      ],
      changes: ['+ freq→DLL buckets + minFreq'],
      metrics: { complexity: 'O(1)', p95: 2, memBytes: 'MB', quality: 'verified' },
      scene: {
        entities: {
          adm: block(-12, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'shield', label: ['TinyLFU Filter', 'CM-Sketch'] }),
          f1: block(2, -5.5, { s: 3.4, h: 32, color: 'yellow', glyph: 'listOrdered', label: ['freq = 1', 'evict tail'] }),
          f5: block(2, 5.5, { s: 3.4, h: 32, color: 'green', glyph: 'sparkles', label: ['freq = 5', 'hot DLL'] }),
          mf: db(13, 0, { r: 1.6, h: 34, glyph: 'hash', label: 'minFreq ptr' }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -245 }, 'LRU vs LFU vs TinyLFU', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['Ops', 'Scan Safe', 'Best For'],
            rows: [
              { label: 'LRU', cells: [{ text: 'O(1)', tone: 'good' }, { text: 'No (flush)', tone: 'bad' }, { text: 'Recency', tone: 'info' }] },
              { label: 'LFU', cells: [{ text: 'O(1)', tone: 'good' }, { text: 'Yes (freq)', tone: 'good' }, { text: 'Hot skew', tone: 'info' }] },
              { label: 'TinyLFU', cells: [{ text: 'O(1) + CMS', tone: 'good' }, { text: 'Best ✓', tone: 'good' }, { text: 'Prod JVM', tone: 'violet' }] },
            ],
          }),
        },
        links: {
          a: link('adm', 'f1', ['adm', 'f1'], { label: 'pass' }),
          b: link('f1', 'f5', ['f1', 'f5'], { label: 'promote +1' }),
          c: link('mf', 'f1', ['mf', 'f1'], { style: 'dashed' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 1.8 }],
      },
    },
    {
      short: 'Concurrency',
      chapter: 'tradeoff',
      title: 'RWLock fails on get(); shard stripes to slash contention',
      body: [
        'Senior catch: a <code>ReadWriteLock</code> does <b>not</b> parallelize LRU <code>get()</code> because every hit mutates DLL pointers — <code>get()</code> is a write! With one global mutex, more cores add no speed: they all wait in one line.',
        'Fix: partition into <b>16 or 32 sharded stripes</b> keyed by <code>hash(k) % N</code> (each with its own small mutex), or use approximate CLOCK.',
      ],
      callout: {
        kind: 'insight',
        text: '16 shards cut lock contention ~16× while keeping exact <code>O(1)</code> LRU inside every stripe.',
      },
      changes: ['+ Sharded LRU stripes (hash % N)'],
      metrics: { complexity: 'O(1)', p95: 2, memBytes: 'bounded', quality: 'verified' },
      scene: {
        entities: {
          thr: crowd(-16, -10, -6, 6, 8, 'concurrent threads'),
          rt: block(-4, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'balancer', label: ['hash(k) % 16', 'stripe router'] }),
          zs: zone(5, 16, -12, 12, 'SHARDED LRU'),
          s1: block(10.5, -9, { s: 3.1, h: 30, color: 'green', glyph: 'lock', label: ['Shard 0'] }),
          s2: block(10.5, 0, { s: 3.1, h: 30, color: 'green', glyph: 'lock', label: ['Shard 1'] }),
          s3: block(10.5, 9, { s: 3.1, h: 30, color: 'green', glyph: 'lock', label: ['Shard 15'] }),
        },
        links: {
          t: link('thr', 'rt', ['thr', 'rt']),
          a: link('rt', 's1', ['rt', 's1']),
          b: link('rt', 's2', ['rt', 's2']),
          c: link('rt', 's3', ['rt', 's3']),
        },
        flows: [{ route: ['t', 'a'], kind: 'req', rate: 1.5, tag: 'LOCK' }, { route: ['t', 'b'], kind: 'req', rate: 1.5 }, { route: ['t', 'c'], kind: 'req', rate: 1.5 }],
      },
    },
    {
      short: 'Edge cases',
      chapter: 'problem',
      title: 'Catch capacity 0, duplicate puts, byte caps & hook locks',
      body: [
        'Verify four sneaky corners: <b>capacity === 0</b> returns early without inserting; <b>duplicate <code>put()</code></b> updates in place (and adjusts byte total if capping by bytes — evict in a <code>while</code> loop, not <code>if</code>!); and invoke <code>onEvict(k, v)</code> <b>outside the mutex</b> so user callbacks cannot deadlock.',
      ],
      metrics: { complexity: 'O(1)', p95: 2, memBytes: 'bounded', quality: 'guarded' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Subtle Cache Edge Cases', [
            '= cap === 0      -> no-op on put()',
            '= duplicate key  -> update + promote, no evict',
            '= size-in-bytes  -> while (bytes > max) evict',
            '! onEvict(k, v)  -> fire OUTSIDE the lock!',
          ], { icon: 'shield', w: 260 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Memory & test',
      chapter: 'technique',
      title: 'Account for node overhead and stress-test races',
      body: [
        'Each DLL node plus map entry costs roughly <b>64–120 bytes of metadata</b> before your value even counts — a huge surprise when caching tiny 8-byte ints (consider intrusive lists or compact byte slabs at scale).',
        'Test eviction order deterministically, advance TTL via a fake clock, and run multi-threaded race fuzzing.',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'MB', quality: 'verified' },
      scene: {
        entities: {
          ov: block(-10, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'database', label: ['Metadata Cost', '~64–120 B/entry'] }),
          tst: block(10, 0, { s: 4.0, h: 42, color: 'green', glyph: 'flask', label: ['Test Suite', 'clock + race fuzz'] }),
        },
        links: { cmp: link('ov', 'tst', ['ov', 'tst'], { style: 'dashed', label: 'verify bounds' }) },
        flows: [{ route: ['cmp'], kind: 'write', rate: 1.5 }],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'LRU & LFU interview checklist',
      body: [
        'Anchor every answer on <b>HashMap + DLL with dummy sentinels</b>, storing <code>key</code> on each node for clean eviction, lazy+swept TTL, LFU/TinyLFU against scans, and sharded mutexes because <code>get()</code> writes pointers.',
        'Final classic: <b>LLD: Splitwise & Expense Graph</b>.',
      ],
      metrics: { complexity: 'O(1)', p95: 1, memBytes: 'bounded', quality: 'verified' },
      scene: {
        entities: {
          a: block(-10, 2, { s: 3.4, h: 36, color: 'green', glyph: 'layers', label: ['Map + DLL', 'sentinels'] }),
          b: block(0, 2, { s: 3.4, h: 36, color: 'purple', glyph: 'sparkles', label: ['LFU / TinyLFU', 'scan-proof'] }),
          c: block(10, 2, { s: 3.4, h: 36, color: 'blue', glyph: 'lock', label: ['Sharded Lock', 'no RWLock'] }),
          card: panel({ x: 0, y: -8 }, 'Quick Recall', [
            '= Store key on Node for O(1) map.delete()',
            '= Fire onEvict outside lock; fake clock for TTL',
          ], { icon: 'bookmark', w: 255 }),
        },
        links: { ab: link('a', 'b', ['a', 'b']), bc: link('b', 'c', ['b', 'c']) },
        flows: [{ route: ['ab', 'bc'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 10: LLD: Splitwise & Expense Graph (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const lldSplitwise = lesson(
  'lld-splitwise',
  'LLD: Splitwise & Expense Graph',
  'Exact integer-cent double-entry ledgers, Strategy-validated splits, and greedy net-balance heaps that collapse O(n²) IOUs to ≤ n−1.',
  6,
  'intermediate',
  ['complexity', 'reconciled', 'defectEsc', 'quality'],
  [
    ['req', 'expense / settle'],
    ['res', 'simplified txn'],
    ['poison', 'drift / cycle'],
    ['write', 'ledger entry'],
  ],
  [
    { text: 'Enforce integer cents and double-entry money invariants', step: 0 },
    { text: 'Validate Equal, Exact, Percent & Share splits via Strategy', step: 2 },
    { text: 'Separate immutable Expense logs from cached balances', step: 3 },
    { text: 'Collapse circular O(n²) IOUs with net balances + 2 heaps', step: 4 },
    { text: 'Walk through a 4-person settlement & note NP-hard limits', step: 6 },
    { text: 'Add idempotent settle-up, soft deletes, and class layout', step: 8 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: 'Rule #1 of expense apps: integer cents, never floats',
      body: [
        'Scope group and direct expenses, multiple split modes, settle-up flows, multi-currency FX snapshots, and full audit history. Store every amount in <b>exact integer minor units</b> (cents) — IEEE-754 floats break equality checks (<code>0.1 + 0.2 !== 0.3</code>).',
        'Every expense must balance to the exact penny.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never store money as <code>float</code> or <code>double</code>. Use integer cents + explicit currency code (<code>Money</code> VO).',
      },
      metrics: { complexity: 'O(1)', reconciled: '0.00', defectEsc: '0', quality: 'clean' },
      scene: {
        entities: {
          grp: crowd(-16, -9, -6, 6, 6, 'group members'),
          svc: block(-1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'users', label: ['ExpenseSvc', 'exact cents'] }),
          led: db(12, 0, { r: 2.0, h: 42, glyph: 'dollar', label: 'Ledger (int ¢)', tags: [{ text: '∑ = 0.00', tone: 'green' }] }),
        },
        links: { gs: link('grp', 'svc', ['grp', 'svc']), sl: link('svc', 'led', ['svc', 'led']) },
        flows: [{ route: ['gs'], kind: 'req', rate: 1.8 }, { route: ['sl'], kind: 'write', rate: 1.7 }],
      },
    },
    {
      short: 'Domain nouns',
      chapter: 'solution',
      title: 'Model User, Group, Expense, Split & LedgerEntry',
      body: [
        'Core nouns stay clean: <code>User</code>, <code>Group</code>, <code>Expense</code> (payers, total, splitType, metadata), <code>Split</code> subclasses (per participant owed share), and <code>LedgerEntry</code> recording balanced debit/credit pairs.',
        'Invariant: for every expense and settlement, <code>∑ paid === ∑ owed</code>.',
      ],
      changes: ['+ User / Group / Expense / LedgerEntry'],
      metrics: { complexity: 'O(n)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          exp: block(-11, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'file', label: ['Expense', 'payers + splits'] }),
          sp: block(1, -5.5, { s: 3.4, h: 34, color: 'purple', glyph: 'split', label: ['Split[]', 'per member'] }),
          le: db(1, 5.5, { r: 1.7, h: 34, glyph: 'database', label: 'LedgerEntry' }),
          bal: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['Balanced', '∑dr == ∑cr'] }),
        },
        links: {
          a: link('exp', 'sp', ['exp', 'sp']),
          b: link('exp', 'le', ['exp', 'le']),
          c: link('le', 'bal', ['le', 'bal']),
        },
        flows: [{ route: ['a'], kind: 'req', rate: 1.5 }, { route: ['b', 'c'], kind: 'write', rate: 1.8 }],
      },
    },
    {
      short: 'Split strategy',
      chapter: 'solution',
      title: 'SplitStrategy handles remainder pennies deterministically',
      body: [
        'Inject a <code>SplitStrategy</code> per type: <code>EXACT</code> checks <code>∑ shares === total</code>; <code>PERCENT</code> uses basis points summing to <code>10,000</code>; <code>EQUAL</code> splits <code>1000¢ / 3</code> deterministically as <code>334¢, 333¢, 333¢</code> (giving remainder pennies in sorted user-ID order).',
        'Zero lost cents, reproducible results.',
      ],
      changes: ['+ SplitStrategy + remainder penny rule'],
      metrics: { complexity: 'O(k)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          tot: block(-12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'dollar', label: ['1000 cents', '3 friends'] }),
          str: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['SplitStrategy', 'validate sum'] }),
          out: block(12, 0, { s: 3.8, h: 38, color: 'purple', glyph: 'check', label: ['334 · 333 · 333', 'sum = 1000¢'], tags: [{ text: 'no penny lost', tone: 'green' }] }),
        },
        links: { a: link('tot', 'str', ['tot', 'str']), b: link('str', 'out', ['str', 'out']) },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: 'Imm vs cache',
      chapter: 'technique',
      title: 'Immutable Expense log + rebuildable BalanceCache',
      body: [
        'Treat <code>Expense</code> rows as the <b>immutable source of truth</b> (append-only). Maintain a mutable <code>BalanceCache</code> materialized view updated transactionally for <code>O(1)</code> “what do I owe?” reads.',
        'If a cache bug ever causes drift, replay the ledger to recompute exact balances cleanly.',
      ],
      metrics: { complexity: 'O(1)', reconciled: 'balanced', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          log: db(-11, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Expense Log (SoT)', tags: [{ text: 'append-only', tone: 'green' }] }),
          proj: block(1, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'workflow', label: ['Projector', 'same DB tx'] }),
          cache: db(12, 0, { r: 1.8, h: 36, glyph: 'zap', label: 'BalanceCache' }),
        },
        links: { a: link('log', 'proj', ['log', 'proj']), b: link('proj', 'cache', ['proj', 'cache']) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 1.9 }],
      },
    },
    {
      short: 'Naive N²',
      chapter: 'problem',
      title: 'All-pairs pairwise IOUs tangle into O(n²) wasted transfers',
      body: [
        'Tracking raw pairwise debts lets cycles accumulate: Alice owes Bob $40, Bob owes Carol $40, and Carol owes Alice $40. Naive settle-up shows <b>3 transfers moving $120</b> when everybody’s net position is literally <b>$0</b>.',
        'Across 20 travelers, pairwise edges explode up to 190 messy transfers.',
      ],
      metrics: { complexity: 'O(n²)', reconciled: 'balanced', defectEsc: 'low', quality: 'dirty' },
      scene: {
        entities: {
          a: block(-9, -6, { s: 3.3, h: 34, color: 'orange', glyph: 'user', label: ['Alice', 'net $0'] }),
          b: block(9, -6, { s: 3.3, h: 34, color: 'orange', glyph: 'user', label: ['Bob', 'net $0'] }),
          c: block(0, 7, { s: 3.3, h: 34, color: 'orange', glyph: 'user', label: ['Carol', 'net $0'], tags: [{ text: '3 useless txns', tone: 'amber' }] }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b'], { label: '$40' }),
          bc: link('b', 'c', ['b', 'c'], { label: '$40' }),
          ca: link('c', 'a', ['c', 'a'], { label: '$40' }),
        },
        flows: [{ route: ['ab', 'bc', 'ca'], kind: 'poison', rate: 1.8 }],
      },
    },
    {
      short: 'Graph + heaps',
      chapter: 'solution',
      title: 'Net-balance Min/Max heaps collapse O(n²) to ≤ n−1 transfers',
      body: [
        'Treat expenses as a weighted directed graph, then ignore edge history by collapsing each user to one net score: <code>net[u] = totalPaid − totalOwed</code> (always <b>∑ net[u] === 0</b>).',
        'Push negative balances into a <b>debtor min-heap</b> and positives into a <b>creditor max-heap</b>. Match extremes with <code>amt = min(|d|, c)</code> — zeroing one user per step in <code>O(n log n)</code>.',
      ],
      changes: ['+ Net-balance reduction (∑=0)', '+ Min/Max heap greedy matcher'],
      metrics: { complexity: 'O(n log n)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          dh: db(-12, 0, { r: 1.9, h: 40, glyph: 'listOrdered', label: 'Debtor Min-Heap' }),
          eng: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'scale', label: ['min(|d|, c)', '≤ n−1 txns'], tags: [{ text: '1 zeroed / step', tone: 'green' }] }),
          ch: db(12, 0, { r: 1.9, h: 40, glyph: 'listOrdered', label: 'Creditor Max-Heap' }),
          card: panel({ x: 0, y: -9 }, 'Greedy Simplifier Loop', [
            'while (debtors && creditors) {',
            '  const d = minHeap.pop(); // most neg',
            '  const c = maxHeap.pop(); // most pos',
            '  const amt = Math.min(-d.val, c.val);',
            '= emit(d -> c, amt); // push non-zero rem',
          ], { icon: 'sigma', w: 255 }),
        },
        links: { a: link('dh', 'eng', ['dh', 'eng']), b: link('eng', 'ch', ['eng', 'ch']) },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      short: '4-person walk',
      chapter: 'technique',
      title: 'Worked 4-person trace: 6 edges shrink to 2 payments',
      body: [
        'Suppose net balances after a weekend trip are: <b>Alice +$90</b>, <b>Bob −$50</b>, <b>Carol −$40</b>, <b>Dave $0</b> (check: <code>90 − 50 − 40 + 0 = 0</code>). Dave drops out immediately.',
        'Step 1: Bob pays Alice <b>$50</b> (Alice now +$40). Step 2: Carol pays Alice <b>$40</b>. Everyone hits $0 in <b>2 transfers</b>.',
      ],
      metrics: { complexity: 'O(n log n)', reconciled: '0.00', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          b: block(-12, -5.5, { s: 3.4, h: 34, color: 'orange', glyph: 'user', label: ['Bob', '−$50 → $0'] }),
          c: block(-12, 5.5, { s: 3.4, h: 34, color: 'orange', glyph: 'user', label: ['Carol', '−$40 → $0'] }),
          a: block(4, 0, { s: 4.2, h: 46, color: 'green', glyph: 'userCheck', label: ['Alice', '+$90 → $0'], tags: [{ text: '2 txns total', tone: 'green' }] }),
          d: block(14, 0, { s: 3.0, h: 28, color: 'slab', glyph: 'user', label: ['Dave', '$0 skip'] }),
        },
        links: {
          ba: link('b', 'a', ['b', 'a'], { label: '1. $50' }),
          ca: link('c', 'a', ['c', 'a'], { label: '2. $40' }),
        },
        flows: [{ route: ['ba'], kind: 'res', rate: 1.9 }, { route: ['ca'], kind: 'res', rate: 1.7 }],
      },
    },
    {
      short: 'NP-hard',
      chapter: 'tradeoff',
      title: 'Greedy gives ≤ n−1; absolute minimum is NP-hard',
      body: [
        'Smart follow-up fact: greedy does <i>not</i> always find the absolute fewest transfers. Exact minimization requires partitioning balances into the maximum number of zero-sum subsets — an <b>NP-hard</b> problem (equivalent to subset-sum partitioning).',
        'Use greedy as the default; run exact backtracking/DP only for small groups (<code>n ≤ 15</code>).',
      ],
      metrics: { complexity: 'O(n log n)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          g: block(-10, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['Greedy Heaps', 'O(n log n) default'] }),
          np: block(10, 0, { s: 4.0, h: 40, color: 'purple', glyph: 'sigma', label: ['Exact Min', 'NP-hard · n ≤ 15'] }),
          card: panel({ x: 0, y: -9 }, 'Greedy vs Optimal', [
            '= {-7,-6,+2,+5,+6}: greedy 4 moves, best 3',
            '= Greedy: fast, deterministic, <= n - 1 txns',
            '! Exact:  O(2^n) bitmask DP; small groups only',
          ], { icon: 'scale', w: 260 }),
        },
        links: { cmp: link('g', 'np', ['g', 'np'], { style: 'dashed', label: 'n <= 15?' }) },
        flows: [{ route: ['cmp'], kind: 'req', rate: 1.2 }],
      },
    },
    {
      short: 'Concurrency',
      chapter: 'tradeoff',
      title: 'Idempotent settle-up and optimistic locking prevent double pay',
      body: [
        'If a user double-taps “Settle Up” while a roommate adds dinner, naive writes record two payments or lose the update. Require a client <b><code>idempotencyKey</code></b> unique constraint on settlements, and wrap expense + balance-cache updates inside one DB transaction with optimistic group version checks.',
      ],
      metrics: { complexity: 'O(1)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          t1: block(-13, -5, { s: 3.4, h: 34, color: 'green', glyph: 'creditCard', label: ['Tap #1', 'key=abc · OK'] }),
          t2: block(-13, 5, { s: 3.4, h: 34, color: 'yellow', glyph: 'replay', label: ['Tap #2', 'deduped'] }),
          tx: db(4, 0, { r: 2.0, h: 42, glyph: 'lock', label: 'DB Tx + UNIQUE', tags: [{ text: 'version check', tone: 'green' }] }),
        },
        links: {
          a: link('t1', 'tx', ['t1', 'tx']),
          b: link('t2', 'tx', ['t2', 'tx'], { style: 'dashed', label: 'returns orig' }),
        },
        flows: [{ route: ['a'], kind: 'write', rate: 1.8 }, { route: ['b'], kind: 'req', rate: 0.9 }],
      },
    },
    {
      short: 'Audit & delete',
      chapter: 'technique',
      title: 'Never hard-DELETE expenses — append reversals & FX snapshots',
      body: [
        'Deleting an expense erases financial history and breaks disputes. Use <b>soft deletes via compensating reversal entries</b>: editing v1 appends a reversal of v1 plus a new v2. Store original currency plus FX rate snapshot at expense time.',
        'Scope simplification per group unless users explicitly opt into cross-group netting.',
      ],
      metrics: { complexity: 'O(1)', reconciled: 'balanced', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          v1: block(-12, 0, { s: 3.2, h: 32, color: 'slab', glyph: 'file', label: ['Expense v1', 'immutable'] }),
          rev: block(0, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'undo', label: ['Reversal', '−v1 entry'] }),
          v2: block(12, 0, { s: 3.4, h: 36, color: 'green', glyph: 'check', label: ['Expense v2', 'FX snapshot'] }),
        },
        links: { a: link('v1', 'rev', ['v1', 'rev']), b: link('rev', 'v2', ['rev', 'v2']) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 1.7 }],
      },
    },
    {
      short: 'Class layout',
      chapter: 'technique',
      title: 'Clean Splitwise class layout for your whiteboard',
      body: [
        'Keep the domain boundary razor sharp: <code>ExpenseService</code> orchestrates validation, persistence, and projection; <code>SplitStrategy</code> validates shares in cents; <code>DebtSimplifier</code> stays a pure stateless graph function you can unit-test in ten lines.',
      ],
      metrics: { complexity: 'O(n log n)', reconciled: 'exact', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0 }, 'Splitwise Clean Class Map', [
            'Money         : { cents: bigint, currency }',
            'Expense       : id, groupId, payers, splits, fxRate',
            'LedgerEntry   : id, expenseId, userId, deltaCents',
            '«interface» SplitStrategy.build(total, inputs)',
            'ExpenseService: addExpense() / edit() / settle()',
            'BalanceProjector: updateTx() / rebuild(groupId)',
            'DebtSimplifier: simplify(netMap) -> Settlement[]',
          ], { icon: 'code', w: 270 }),
        },
        links: {},
        flows: [],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'All four LLD classics share one reusable engineering DNA',
      body: [
        'Across <b>Parking Lot</b>, <b>Elevator</b>, <b>LRU/LFU Cache</b>, and <b>Splitwise</b>, every great design follows the same rhythm: clarify invariants, name crisp domain objects, pick the right <code>O(1)/O(log n)</code> structure, isolate change behind Strategy/State, and guard concurrency explicitly.',
        'You have completed Track 2: OOP, LLD & Software Craft.',
      ],
      metrics: { complexity: 'O(n log n)', reconciled: '0.00', defectEsc: '0', quality: 'verified' },
      scene: {
        entities: {
          p: block(-13.5, 2, { s: 3.1, h: 34, color: 'blue', glyph: 'car', label: ['Parking', 'Heap + CAS'] }),
          e: block(-4.5, 2, { s: 3.1, h: 34, color: 'green', glyph: 'trendingUp', label: ['Elevator', 'LOOK heaps'] }),
          l: block(4.5, 2, { s: 3.1, h: 34, color: 'purple', glyph: 'layers', label: ['LRU/LFU', 'Map + DLL'] }),
          s: block(13.5, 2, { s: 3.1, h: 34, color: 'yellow', glyph: 'dollar', label: ['Splitwise', '2 heaps'] }),
          card: panel({ x: 0, y: -8 }, 'Track 2 Complete · LLD Formula', [
            '= Invariants + Value Objects (no floats!)',
            '= Deep modules + SOLID ports + Strategy/State',
            '= Right DS + explicit lock/CAS + audit trail',
          ], { icon: 'bookmark', w: 265 }),
        },
        links: {
          a: link('p', 'e', ['p', 'e'], { style: 'dashed' }),
          b: link('e', 'l', ['e', 'l'], { style: 'dashed' }),
          c: link('l', 's', ['l', 's'], { style: 'dashed' }),
        },
        flows: [{ route: ['a', 'b', 'c'], kind: 'res', rate: 1.8 }],
      },
    },
  ],
);

export const LLD_LESSONS = {
  [deepModules.id]: deepModules,
  [lldSolid.id]: lldSolid,
  [domainModeling.id]: domainModeling,
  [refactoringLegacy.id]: refactoringLegacy,
  [lldPatternsCore.id]: lldPatternsCore,
  [lldStateStrategy.id]: lldStateStrategy,
  [lldParkingLot.id]: lldParkingLot,
  [lldElevator.id]: lldElevator,
  [lldLruCache.id]: lldLruCache,
  [lldSplitwise.id]: lldSplitwise,
};
