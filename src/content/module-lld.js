import { block, db, crowd, device, zone, queue, ghost, link, panel, lesson } from './helpers.js';

// ======================== MOD 04: OOP & CLEAN DESIGN PRINCIPLES ========================

// ---------------------------------------------------------------------------
// Lesson 1: Complexity & Deep Modules (6m, beginner, 12 steps)
// ---------------------------------------------------------------------------
const deepModules = lesson(
  'deep-modules',
  'Complexity & Deep Modules',
  "Learn to keep code easy to change by hiding much work behind a small, simple interface.",
  6,
  "beginner",
  ['cognitiveLoad', 'coupling', 'rework', 'quality'],
  [
    ['req', 'call / message'],
    ['res', 'simple contract'],
    ['poison', 'leak / friction'],
    ['write', 'state change'],
  ],
  [
    { text: "Notice the early signs of code that grows too complex", step: 0 },
    { text: "Why large useful modules beat many thin ones", step: 1 },
    { text: "Hide details and solve hard problems inside the module", step: 3 },
    { text: "Design interfaces so that errors cannot happen", step: 5 },
    { text: "Send clear requests, combine objects and invest in design", step: 6 },
    { text: "Write comments that explain why, not what", step: 9 },
  ],
  [
    {
      short: 'Complexity',
      chapter: 'problem',
      title: "Three signs that code is too complex",
      body: ["A developer must add a tax field to a shop's program. This small change forces edits in eight files. This sign is <span class=\"term\">change amplification</span>.", "They must also keep many facts in mind to change one line. The worst sign is a hidden link that nobody knows about, until the live system breaks."],
      callout: {
        kind: 'warn',
        text: "If you cannot name each file that a change touches, you have hidden links.",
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
      title: "Thin layers hide almost nothing",
      body: ["To save one row, the shop's code has four classes: <code>UserDto</code>, <code>UserValidator</code>, <code>UserMapper</code> and <code>UserService</code>. Each mostly passes data to the next.", "The developer must learn four interfaces to get very little work done. Such a part is a <span class=\"term\">shallow module</span>: its interface is nearly as large as its content."],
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
      title: "Good modules do much behind few functions",
      body: ["Think of files in Unix. There are five functions: <code>open</code>, <code>read</code>, <code>write</code>, <code>lseek</code> and <code>close</code>. Behind them are caches, disk ordering and permissions.", "This is a <b>deep module</b>. It gives much and asks the caller to learn little. It does not hide everything: for safe storage, you must still call <code>fsync</code>."],
      changes: ["+ A small interface","+ A lot of work hidden below it"],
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
      title: "Keep each decision inside one module",
      body: ["The shop's code reads database error numbers in ten places. A database change then breaks all ten. A design decision has <b>leaked</b> out.", "Keep each decision, such as a file format or a lock, inside one module. Also avoid three classes for read, check and write, which all must know the same format."],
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
      title: "Solve hard problems inside the module",
      body: ["Twenty parts of the shop call other services. Each must set time limits and retries. Many do it badly.", "Put good defaults <b>inside the client module</b>: reuse of connections, and retries with random waits for requests that are safe to repeat. Offer a setting only when the caller knows something that the module cannot."],
      changes: ["~ Defaults and retries move inside"],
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
      title: "Design away errors where you can",
      body: ["Each possible error is a case that callers forget to handle. Often the function can be defined so that no error exists.", "Removing a missing key from a Java map does nothing. A search for users returns an <b>empty list</b>, not <code>null</code>. Keep errors for requests that the module really cannot fulfil."],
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
      title: "Ask an object for what you need",
      body: ["The shop's invoice code writes <code>order.customer.address.zip</code>. It knows the inside of three objects, and any change there breaks it.", "Ask the order itself: <code>order.shippingZip()</code>. Objects then send each other <b>requests</b> and keep their insides private. This rule is known as the Law of Demeter."],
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
      title: "Combine objects instead of deep class trees",
      body: ["The shop has a class tree four levels deep. One change in the base class surprises five subclasses.", "Instead, define a small <b>role</b>, such as \"can prepare a trip\". Any object with that function fits. Then build an object from helpers that it <b>has</b>, rather than from parents that it <b>is</b>."],
      changes: ["+ A small role","− A fragile class tree of 4 levels"],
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
      title: "Spend a little time on design each day",
      body: ["Quick fixes make today's task fast. Later, each new feature takes weeks. This habit is <span class=\"term\">tactical programming</span>.", "The other habit spends <b>10–20% more</b> time now on clean interfaces and small repairs. Working code is not the only goal: it must stay easy to change."],
      callout: {
        kind: 'insight',
        text: "Quick fixes lead for a few weeks. Careful design wins after a few months.",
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
      title: "Comments should say what code cannot",
      body: ["The shop's code says <code>timeout = 50</code>. Is that seconds or milliseconds? A good comment tells the unit, a rule that must stay true, or why the obvious way failed.", "A comment on an interface lets callers use it without reading inside. Delete comments such as <code>// loop over items</code>."],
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
      title: "Do not split code into too many pieces",
      body: ["A clear 50-line method is cut into six methods of 8 lines. Now the developer jumps between six places to follow one idea.", "Split only when a piece is a <b>clear idea of its own</b>, or hides real difficulty. A module that is a little general is often deeper than a helper made for one feature."],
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
      title: "Remember this",
      body: ["<ul><li><b>Deep modules.</b> Much work behind a small interface.</li><li><b>Hidden decisions.</b> Keep formats, retries and locks inside, and design errors away.</li><li><b>Steady care.</b> Spend some time on design, and comment the reasons.</li></ul>", "Use this for code that will live and change. A script that runs once does not need careful interfaces."],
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
  "Learn five design rules that let you add a feature in one new file, without breaking old code.",
  6,
  "beginner",
  ['rework', 'forkCount', 'coupling', 'quality'],
  [
    ['req', 'call / flow'],
    ['res', 'clean contract'],
    ['poison', 'coupling fault'],
    ['write', 'test double'],
  ],
  [
    { text: "Why one huge class is hard to change and test", step: 0 },
    { text: "What the five SOLID rules protect", step: 1 },
    { text: "Separate jobs, and add features with new classes", step: 2 },
    { text: "Avoid broken promises and oversized interfaces", step: 4 },
    { text: "Point dependencies to the business code and test it", step: 8 },
    { text: "Wait for the third case before adding an interface", step: 10 },
  ],
  [
    {
      short: 'God class',
      chapter: 'problem',
      title: "One huge class breaks at every change",
      body: ["A shop has one <code>OrderService</code> with 1,500 lines. It calculates tax, calls the payment vendor Stripe, writes to the database, makes a PDF and sends mail.", "A developer changes the invoice footer and breaks the price calculation. To test a discount code, they need a database, Stripe and a mail server."],
      callout: {
        kind: 'warn',
        text: "A class named <code>Manager</code> or <code>Processor</code> with 12 imports often hides four jobs.",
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
      title: "A change should touch few files",
      body: ["The goal is this: to add a new payment vendor, the developer writes <b>one new file</b> and edits no old ones.", "The business rules stay in the middle and use only small interfaces. Vendors connect from outside. Five rules help, known as <span class=\"term\">SOLID</span>. The next steps take them one by one."],
      changes: ["+ A core with only business rules","+ Small interfaces, each for one job"],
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
      title: "One class serves one group of people",
      body: ["In the shop, the finance team changes tax rules, the database team changes storage and operations changes invoices. Give each group its own class. This rule is <span class=\"term\">Single Responsibility</span>.", "Split the big class into tax, storage, invoice and a short coordinator of 35 lines. Test: describe each class in one sentence without \"and\"."],
      changes: ["~ One huge class becomes 4 small ones"],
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
      title: "Add a vendor without editing checkout",
      body: ["The shop wants Apple Pay. The old code has <code>if (method === \"stripe\")</code> branches, and each new method edits tested code.", "Give checkout one payment interface. Apple Pay is then a <b>new class</b> that implements it. Old code stays closed to edits and open to additions. This is the Open/Closed rule."],
      changes: ["+ A new Apple Pay class"],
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
      title: "A subclass must keep the parent's promise",
      body: ["A developer makes <code>ReadOnlyFile</code> a subclass of <code>File</code>. Its <code>write()</code> throws an error. Code that expects a file now fails.", "Or a <code>Square</code> extends a <code>Rectangle</code> and changes height when width is set. A caller sets 5 and 4, expects area 20 and gets 16. This breaks <span class=\"term\">Liskov Substitution</span>."],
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
      title: "Describe only what each class can do",
      body: ["Remove the false family. Make two small interfaces: <code>Readable</code> and <code>Writable</code>. The read-only file implements only the first.", "Now a wrong write is rejected before the program runs. In the same way, fixed rectangles and squares can both offer <code>area()</code> without sharing setters."],
      changes: ["+ Readable and Writable interfaces","− The broken subclass"],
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
      title: "Large interfaces force empty functions",
      body: ["The shop has one <code>SmartDevice</code> interface with print, scan, fax and staple. The small receipt printer can only print. It needs three empty functions.", "When someone adds <code>emailPdf()</code>, every printer driver stops compiling, although most do not send mail."],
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
      title: "Split interfaces by what callers use",
      body: ["Make three small interfaces: <code>Printable</code>, <code>Scannable</code> and <code>Faxable</code>. The receipt printer takes only the first. The office machine takes all three.", "A change to fax no longer touches the receipt printer. This rule is <span class=\"term\">Interface Segregation</span>: no class depends on functions that it does not use."],
      changes: ["~ One large interface becomes 3 small ones"],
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
      title: "Outer tools depend on the business code",
      body: ["In the old code, order rules call Stripe directly. A change at the vendor reaches into the rules.", "Turn it round. The core says \"I need a payment function\" as an interface. A Stripe class outside fulfils it. The core imports <b>no vendor or framework</b>. This is <span class=\"term\">Dependency Inversion</span>."],
      changes: ["+ Interfaces that the core owns"],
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
      title: "The core is now easy to test",
      body: ["Tax and price rules no longer touch the network or database. A test gives input and checks output.", "For order placing, pass in small false versions that work in memory, such as a false payment class. No special test tool is needed. Hundreds of tests finish in milliseconds."],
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
      title: "Do not add interfaces too early",
      body: ["A developer overdoes it: 28 files for one job, and nobody can follow them. Each interface adds a step to read.", "Wait for the <b>third similar case</b> before you create a shared abstraction. An interface is worth it at once for outside systems, or for business rules that change often."],
      callout: {
        kind: 'insight',
        text: "A clear concrete class is easy to change later. A wrong early interface is not.",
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
      title: "Remember this",
      body: ["<ul><li><b>One job each.</b> A class serves one group of users and keeps its promises.</li><li><b>Small interfaces.</b> Add features as new classes that implement them.</li><li><b>Rules in the middle.</b> Vendors and databases depend on the core, so tests stay fast.</li></ul>", "Use these rules where change and risk are high. A small tool does not need many interfaces."],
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
  "Learn to put business rules inside the objects that own the data, so no wrong state can appear.",
  7,
  "intermediate",
  ['defectEsc', 'coupling', 'cognitiveLoad', 'quality'],
  [
    ['req', 'command'],
    ['res', 'domain event'],
    ['poison', 'invariant leak'],
    ['write', 'aggregate tx'],
  ],
  [
    { text: "Objects with rules against objects that only hold data", step: 0 },
    { text: "Things with an identity against plain values", step: 2 },
    { text: "Block wrong states when an object is created", step: 3 },
    { text: "Keep each group of objects small and link by ID", step: 5 },
    { text: "Keep different meanings and outside formats separate", step: 9 },
    { text: "Know when this method is too much", step: 11 },
  ],
  [
    {
      short: 'Anemic trap',
      chapter: 'problem',
      title: "Rules spread across many places drift apart",
      body: ["In a shop, an <code>Order</code> object only holds data. Five services set <code>order.setStatus(\"PAID\")</code> and calculate the total, each a little differently.", "One service marks an unpaid order as paid. Put the rule inside the object: <code>order.pay(money)</code> checks it in <b>one place</b>. An object with data and no rules is called <span class=\"term\">anemic</span>."],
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
      title: "Use the words that the business uses",
      body: ["The shop's staff say \"hold a seat\". The code says <code>record.flag = 3</code>. Developers must translate, and make mistakes.", "Use <b>one set of words</b> in talk, tickets and code, such as <code>Seat.hold()</code>. When the business changes a word, rename it in the code too. This is called <span class=\"term\">ubiquitous language</span>."],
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
      title: "Some things have identity, others only value",
      body: ["Two orders with the same items are still two orders. Each has an ID. Such an object is an <span class=\"term\">Entity</span>.", "Ten dollars is ten dollars. Money and date ranges have no ID, and they are equal when their fields are equal. These are <b>value objects</b>. Never change one: create a new one."],
      changes: ["+ Money and date ranges that cannot change"],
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
      title: "Make wrong states impossible to write",
      body: ["An order can never be both paid and cancelled. But with three true-or-false fields, the code allows it.", "Use separate types instead: only a paid order has <code>paidAt</code>, and only a shipped order has <code>trackingNo</code>. The compiler then rejects the wrong combination, and no test has to search for it."],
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
      title: "Check the rules when an object is created",
      body: ["A date range is created empty, then receives an end before its start. The broken object moves around the program.", "Check inside the function that creates it: <code>DateRange.of(start, end)</code> fails at once if the end is before the start. All later code can <b>trust</b> the object."],
      changes: ["+ Creation that checks the input"],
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
      title: "Change a group through one door",
      body: ["An order and its items share a rule: the total must not exceed the customer's credit limit. Code that edits an item directly skips the check.", "Treat them as one group, saved in one transaction. All changes go through the <code>Order</code>. The group is an <span class=\"term\">Aggregate</span>, and the order is its root."],
      changes: ["+ One root that guards the items"],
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
      title: "Point to other groups by ID",
      body: ["Should the order hold the whole customer object? Then code soon changes both in one transaction. They block each other and load too much data.", "Store only <code>customerId</code>. Change <b>one group in one transaction</b>. Tell other groups what happened with a message, and let them react after."],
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
      title: "Large groups block each other",
      body: ["A social site puts a post, 10,000 comments and 50,000 likes in one group. Each new like loads all of it and waits for the same lock.", "Ask: must these change <b>together, right now</b>? Usually not. Make each comment its own small group that stores <code>postId</code>."],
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
      title: "Save whole groups and announce what happened",
      body: ["The shop saves an order through one class with <code>get(id)</code> and <code>save(order)</code>, which hides the database. This is a <span class=\"term\">repository</span>.", "It also records an event, <code>OrderPlaced</code>, in the same save. A separate step sends it later. Stock and billing react soon after, with no shared lock."],
      changes: ["+ A repository and events saved with the order"],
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
      title: "The same word can mean different things",
      body: ["For billing, a customer has a tax number and unpaid bills. For shipping, a customer is a name and address. One class for both grows to 140 mostly empty fields.", "Give each area its own model. Such an area is a <span class=\"term\">bounded context</span>. State clearly how the areas exchange data."],
      changes: ["+ Separate billing and shipping models"],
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
      title: "Translate outside formats at the edge",
      body: ["The shop connects to an old system that returns <code>CUST_FLG_2 = \"X\"</code>. Such names should not spread through the code.", "Write one translator at the border that turns them into your own objects. It is called an <span class=\"term\">anti-corruption layer</span>. When the old system changes, only this part changes."],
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
      title: "Remember this",
      body: ["<ul><li><b>Rules with data.</b> Check them inside objects, so wrong states cannot be created.</li><li><b>Small groups.</b> One transaction changes one group, and groups link by ID.</li><li><b>Separate areas.</b> Each area has its own words and model.</li></ul>", "Use this for rich rules, such as money, insurance or booking. For a simple admin screen, plain database code is enough."],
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
  "Learn to change old code with no tests in small, safe steps, without rewriting it all.",
  6,
  "intermediate",
  ['defectEsc', 'confidence', 'rework', 'quality'],
  [
    ['req', 'traffic / edit'],
    ['res', 'safe path'],
    ['poison', 'regression'],
    ['write', 'test harness'],
  ],
  [
    { text: "Why code without tests counts as legacy", step: 0 },
    { text: "Why small improvements beat a full rewrite", step: 1 },
    { text: "Recognize common signs of poor code", step: 2 },
    { text: "Record current behaviour and open places for tests", step: 3 },
    { text: "Add and replace code beside the old code", step: 5 },
    { text: "Separate tidying from changes, and delete unused code", step: 9 },
  ],
  [
    {
      short: 'No tests',
      chapter: 'problem',
      title: "Code without tests is risky to change",
      body: ["A developer must change billing code of 800 lines. There are no tests. After the edit, they cannot tell whether billing still works.", "Such code is called <span class=\"term\">legacy code</span>, even if written yesterday. The trap: a safe edit needs tests, but adding tests often needs an edit first."],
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
      title: "Improve step by step, do not rewrite",
      body: ["The developer wants to throw the billing code away. But the old system keeps getting features, and ten years of special cases are written nowhere. Most full rewrites stall or bring worse bugs.", "Leave each part <b>a little cleaner</b> than you found it, while you do real work. This is the Boy Scout rule."],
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
      title: "Name the problem before you fix it",
      body: ["The billing code shows four common signs. A function of 200 lines hides its purpose. A function uses another object's data more than its own.", "One small change edits 7 files. Money and emails are plain text strings. These signs are called <b>code smells</b>. Fix them only in code that you are changing anyway."],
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
      title: "Record what the code does now",
      body: ["Before editing, call the billing function with real inputs and save the outputs. A test checks that they stay the same. Keep odd results too.", "This is a <span class=\"term\">characterization test</span>. It does not say what is right, only what happens today. Now a mistake in your change shows at once."],
      changes: ["+ Tests that save today's output"],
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
      title: "Find a place to swap a part",
      body: ["The billing code reads the real clock and calls a real service, so a test cannot control it.", "A <span class=\"term\">seam</span> is a place where a test can swap a part without rewriting the code around it. For example, pass the clock as a parameter, or replace one method in a test subclass."],
      changes: ["+ A place to put a false part"],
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
      title: "Write new code outside the old function",
      body: ["The developer needs a new tax rule inside an 800-line function. Adding more lines there makes it worse.", "Write the rule as a <b>new function or class</b> with full tests. Call it from one line in the old code. This is called sprouting."],
      changes: ["+ A tested new function, called from 1 line"],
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
      title: "Wrap the old function to add behaviour",
      body: ["The developer must log every payment before it happens. They rename the old <code>pay()</code> to <code>dispatchPay()</code>.", "A new <code>pay()</code> writes the log with tested code, and then calls the old one. The old lines stay <b>untouched</b>. The same works for checks and counters."],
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
      title: "Override one small method in a test",
      body: ["A method creates a real SMS sender itself, so each test would send a message. Move that one line into a method <code>makeGateway()</code>.", "In the test, a subclass overrides it and returns a false sender. For a call in a constructor, pass the object in instead, because overriding there is unsafe or ignored."],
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
      title: "Replace the old system one slice at a time",
      body: ["Put a small router in front of the old billing code. Build the new one beside it. Move one address or one customer at a time, and compare the answers.", "If something is wrong, switch back with one setting. When the old code gets no traffic, delete it. This is the <span class=\"term\">Strangler Fig</span> pattern."],
      changes: ["+ A router that moves traffic slowly"],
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
      title: "Do not mix tidying and new behaviour",
      body: ["One change renames 400 lines and also fixes a small bug. The reviewer cannot see the fix.", "First commit <b>renames only</b>, and check that all tests pass. Then commit the fix, a few lines. Review is faster, and you can undo one without the other."],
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
      title: "Delete code that nobody uses",
      body: ["Before cleaning an ugly old function, check the logs, scheduled jobs and feature settings. Does anything still call it?", "If nothing does, after watching long enough, delete it. Deleted code has no bugs and needs no care. Spend refactoring time only on code that does real work."],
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
      title: "Remember this",
      body: ["<ul><li><b>Test first.</b> Save today's behaviour before you change the code.</li><li><b>Add beside.</b> Use seams, new functions, wrappers or a router instead of editing deep inside.</li><li><b>Small commits.</b> Keep tidying and new behaviour separate, and delete unused code.</li></ul>", "Use this for old code that you must change. Leave stable code that nobody needs to touch."],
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
  "Learn the common code patterns that create and connect objects, and when a plain function is better.",
  6,
  "beginner",
  ['rework', 'coupling', 'cognitiveLoad', 'quality'],
  [
    ['req', 'create / call'],
    ['res', 'clean API'],
    ['poison', 'bad wiring'],
    ['write', 'compose'],
  ],
  [
    { text: "Why patterns give names to repeated problems", step: 0 },
    { text: "Three ways to create objects in one place", step: 1 },
    { text: "Build settings objects step by step and check them", step: 2 },
    { text: "Avoid global single objects and wrap outside code", step: 3 },
    { text: "Add layers, one front door, guards and trees", step: 5 },
    { text: "Pick a pattern, and do not use too many", step: 9 },
  ],
  [
    {
      short: 'Why patterns',
      chapter: 'insight',
      title: "A pattern is a name for a common fix",
      body: ["A shop's developer must use a payment company's code. Its functions look nothing like the shop's own. A colleague says \"put an <b>Adapter</b> around it\", and both know the plan.", "A <span class=\"term\">design pattern</span> is such a shared name for a proven fix. Start from the problem, then pick the lightest fix. Do not add patterns for show."],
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
      title: "Create objects in one place",
      body: ["The shop writes <code>new TwilioSms()</code> in many files. Put creation in one function, <code>create(type)</code>. This is a <span class=\"term\">simple factory</span>.", "If new types arrive often, let each register its own creator, a Factory Method. If parts must match, such as storage and queue from one cloud, one Abstract Factory creates the whole family."],
      changes: ["+ Object creation behind one interface"],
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
      title: "A Builder replaces a long list of arguments",
      body: ["The shop's request needs 8 or more arguments. A developer swaps two true-or-false values. The code still compiles, and encryption is silently off.", "A <span class=\"term\">Builder</span> sets the required values first and each option by name. <code>build()</code> then checks that the values fit together. The result cannot change afterwards."],
      changes: ["+ A builder that checks before it creates"],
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
      title: "One global object hides dependencies",
      body: ["The developer makes one database pool that any code can get with <code>getInstance()</code>. This is a <span class=\"term\">Singleton</span>. Tests that run together now change the same object.", "Instead, create it <b>once when the program starts</b>. Pass it to each class that needs it. A test can then pass a false one."],
      callout: {
        kind: 'warn',
        text: "Tests that must reset the object after each run show that it is a hidden global variable.",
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
      title: "An Adapter translates an outside interface",
      body: ["One payment company uses callbacks and cents. Another returns results in a different shape. The shop's code should not care.", "Write a thin class for each that offers the shop's own <code>PaymentGateway</code> interface. It converts units, results and errors. This is an <span class=\"term\">Adapter</span>. Changing the company then changes one place."],
      changes: ["+ One adapter class for each payment company"],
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
      title: "A Decorator adds one layer of behaviour",
      body: ["The shop's calls need retries, time limits and a cache. One subclass for each mix would give many classes.", "A <span class=\"term\">Decorator</span> has the same interface as the thing inside and adds one behaviour. Stack them. Put a time limit on each try inside the retry, and one total limit outside. Retry only calls that are safe to repeat."],
      changes: ["+ Layers that can be stacked"],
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
      title: "A Facade offers one simple entry",
      body: ["To subscribe a customer, code must call the login, fraud check, payment and account book parts in order.", "Give callers one function, <code>BillingFacade.subscribe(user)</code>. This is a <span class=\"term\">Facade</span>. It simplifies, and the parts stay available for those who need them. An Adapter translates an interface instead."],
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
      title: "A Proxy controls access to an object",
      body: ["The shop uses a 200 MB model, but most requests do not need it. An object with the same interface loads it only on first use.", "This is a <span class=\"term\">Proxy</span>. It looks like a Decorator, but its job is to <b>control access</b>: load late, check permission, limit the rate or answer from a cache."],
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
      title: "A Composite treats one and many alike",
      body: ["The shop has single roles and teams that contain roles and other teams. Code must ask: may this one refund an order?", "Give both the same function, <code>hasPermission(act)</code>. A team asks each of its members. This is a <span class=\"term\">Composite</span>. The caller no longer checks what kind of object it has."],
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
      title: "Match the problem to the pattern",
      body: ["Creation spread out? Use a factory. Many options? A builder. A strange outside interface? An adapter.", "Extra behaviour? A decorator. Many steps to hide? A facade. Access to control? A proxy. A tree? A composite. If a <b>plain function</b> solves it, use that."],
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
      title: "Too many patterns make code hard to read",
      body: ["A developer wraps one database query in <code>AbstractUserProxyFactoryBuilder</code>. To find the query, a new colleague opens file after file.", "Wait for a real need: a second kind, a difficult outside library or behaviour that must be combined. Until then, write the simple code."],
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
      title: "Remember this",
      body: ["<ul><li><b>Create in one place.</b> Use a factory or builder, and pass shared objects in.</li><li><b>Wrap to fit.</b> Adapter translates, Decorator adds, Facade simplifies, Proxy guards.</li><li><b>Wait for need.</b> A pattern without a real problem only adds files.</li></ul>", "Use a pattern when you feel its problem. For one simple case, write plain code."],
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
  "Learn three patterns that replace long if-else code: swap a formula, control allowed steps and tell listeners.",
  6,
  "intermediate",
  ['rework', 'coupling', 'defectEsc', 'quality'],
  [
    ['req', 'command / event'],
    ['res', 'notify / dispatch'],
    ['poison', 'illegal / leak'],
    ['write', 'state change'],
  ],
  [
    { text: "Swap a formula without long if-else chains", step: 0 },
    { text: "Stop steps that are not allowed", step: 2 },
    { text: "Let other parts react without direct calls", step: 3 },
    { text: "Store actions as objects and pass requests through checks", step: 4 },
    { text: "Connect the parts at startup and remove listeners", step: 8 },
    { text: "Test each allowed and forbidden step", step: 10 },
  ],
  [
    {
      short: 'If/else smell',
      chapter: 'problem',
      title: "One function does three different jobs",
      body: ["A shop has a function of 240 lines, <code>processOrder()</code>. It works out prices, checks four flags such as <code>isPaid</code>, and sends mail.", "Every change risks another job. Split it into three questions: <b>how</b> to calculate, <b>when</b> a step is allowed and <b>who</b> should hear about it."],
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
      title: "Strategy swaps one formula for another",
      body: ["The shop has normal, weekend and busy-time prices. Put each formula in its own class with one function, <code>quote(cart)</code>.", "Checkout only calls <code>quote</code> and holds no formula. This is the <span class=\"term\">Strategy</span> pattern. A new price rule is one new file. Several can be chained when they add up."],
      changes: ["+ One price interface with several classes"],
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
      title: "State allows only the legal steps",
      body: ["Four true-or-false flags allow 16 combinations, but only 5 make sense. An order could be shipped and never paid.", "Keep <b>one state</b> instead: created, paid, shipped, delivered or cancelled. Each state says which steps it accepts. Shipping an unpaid order raises a clear error. This is the <span class=\"term\">State</span> pattern."],
      changes: ["+ One state with allowed steps"],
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
      title: "Observer lets other parts listen",
      body: ["After an order, the shop must send mail and update stock. If checkout calls each directly, every new task edits checkout.", "Checkout only announces <code>OrderPlaced</code>. Interested parts <b>subscribe</b> to it. This is the <span class=\"term\">Observer</span> pattern. Run slow listeners in the background, from a queue with a limit. Retry, and keep failed messages aside."],
      changes: ["+ Listeners that run on their own"],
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
      title: "Command stores an action as an object",
      body: ["The shop's editor needs an undo button. Make each action an object with <code>execute()</code> and <code>undo()</code>.", "Keep the objects in a list. You can undo them, record them, retry them later or put them in a queue. This is the <span class=\"term\">Command</span> pattern. Such objects can also be sent to another machine."],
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
      title: "Pass a request through a chain of checks",
      body: ["Each request to the shop needs a login check, a rate limit and an input check.", "Line up the checks. Each one rejects the request, with <code>401</code> or <code>429</code>, or passes it on. This is the <span class=\"term\">Chain of Responsibility</span>. You can reorder, switch off or test each step alone."],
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
      title: "Pass functions instead of building class trees",
      body: ["A base class holds the fixed order of steps, and subclasses fill in <code>parse()</code> or <code>format()</code>. This is <b>Template Method</b>. It works, but the choice is fixed in the class tree.", "A plain runner that <b>receives the functions</b> does the same. You can swap them while the program runs, and test more easily."],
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
      title: "Strategy and State look alike but differ",
      body: ["Both keep an object and call it. So their diagrams look the same.", "Ask who changes the object. With <b>Strategy</b>, the caller picks one price rule, and the rules do not know each other. With <b>State</b>, the order moves to the next state by its own rules."],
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
      title: "Choose the implementations at startup",
      body: ["<code>OrderService</code> creates <code>new SurgeStrategy()</code> inside itself. Now a test cannot replace it.", "Build a table from customer type to price rule <b>once, when the program starts</b>. Pass it into the service. Feature switches, experiments and false test rules then fit without editing the callers."],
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
      title: "Remove listeners you no longer need",
      body: ["A screen subscribes to order events and closes, but never unsubscribes. The list still holds it, so memory grows. Also, an error in listener two can stop three and four.", "Return a function that removes the listener, and call it. Catch errors around <b>each</b> listener."],
      callout: {
        kind: 'warn',
        text: "Each subscription needs a matching cleanup.",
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
      title: "Test every state with every event",
      body: ["The developer makes a table of states and events. For each legal pair, the test checks the next state and message. For each illegal pair, it checks that nothing changes.", "Two payment messages can arrive together. Update only if the status is still the expected one, so that just one wins."],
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
      title: "Remember this",
      body: ["<ul><li><b>Strategy and State.</b> Strategy changes how to calculate, State controls when a step is allowed.</li><li><b>Observer.</b> Parts react to events without edits to the sender.</li><li><b>Command and Chain.</b> Actions become objects, and checks become steps.</li></ul>", "Use these when conditions multiply and change often. Two simple branches are fine as an if statement."],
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
  "Design a parking garage in code, so that two drivers never get the same space.",
  6,
  "intermediate",
  ['doubleBook', 'p95', 'coupling', 'quality'],
  [
    ['req', 'entry / exit'],
    ['res', 'assigned / paid'],
    ['poison', 'race / edge'],
    ['write', 'state / free'],
  ],
  [
    { text: "Ask about features and concurrency before coding", step: 0 },
    { text: "Model the garage, floor, space and ticket", step: 1 },
    { text: "Store fit rules and make choice and price replaceable", step: 3 },
    { text: "Stop two entry gates from giving one space twice", step: 7 },
    { text: "Handle lost tickets, full garages, failures and car charging", step: 8 },
    { text: "Show a clear class plan and check it", step: 10 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: "First ask what the garage must do",
      body: ["An interviewer says \"design a parking garage\". Ask first: how many floors and gates? Which vehicles: bikes, small cars, large ones, electric ones? Is there a free-space display, pre-booking or a monthly pass?", "Name the key demand early: <b>no space is ever given twice</b>, even when gates work at the same moment."],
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
      title: "Give each object one clear job",
      body: ["The garage has floors and gates. A floor holds spaces and the list of free ones. A ticket links a number plate, a space and the entry time.", "The entry and exit gates stay small. They ask other objects to <b>choose a space</b> and to <b>calculate the fee</b>."],
      changes: ["+ Garage, floor, space and ticket objects"],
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
      title: "Use exact types, not loose text",
      body: ["A typing error turns <code>\"LARGE\"</code> into <code>\"LARG\"</code>, and no tool notices. Use a fixed list of values, an <b>enum</b>, for vehicle, space and ticket status.", "Make small objects for a space number, a plate, money and a time range, which never change. Reject a negative duration when the object is created."],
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
      title: "Keep the fit rules in a table",
      body: ["A bike fits a small, compact or large space. A car fits a compact or large one. An electric car prefers a space with a charger.", "Store this as a table: for each vehicle, the space types in order. The system tries the <b>smallest fitting one</b> first. Large and charger spaces stay free for those that need them."],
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
      title: "Find the nearest free space fast",
      body: ["Checking all 5,000 spaces for each car is slow. Keep for each gate and space type a <span class=\"term\">heap</span>: a list that gives the nearest free space first.", "Taking it costs very little, O(log S) for S spaces. If an entry is already taken, skip it. Choosing rules such as \"lowest floor\" are replaceable strategies."],
      changes: ["+ A replaceable choice rule with heaps"],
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
      title: "Build the price from small rules",
      body: ["The garage charges by the hour, gives 15 minutes free, raises prices at busy times and caps a day at <code>$40</code>.", "Put each rule in a small class with the same interface, and <b>wrap one around another</b>. A weekend offer is then one new class, not a new class for every mix."],
      changes: ["+ Price rules stacked on each other"],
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
      title: "Free the space only after payment",
      body: ["At entry: choose a space, mark it occupied in one safe step, save the ticket and open the barrier.", "At exit: calculate the fee and charge it. Use one key for each payment attempt, so a repeat does not charge twice. <b>Only after success</b>, mark the ticket paid, free the space and open."],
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
      title: "Two gates must not take one space",
      body: ["Two cars arrive at two gates almost together. Both gates see space <code>F1-04</code> as free and take it.", "Checking and taking must be <b>one step</b>. Use a lock for each floor. Or update the database only if the space is still free, and check that one row changed. If it failed, take the next space."],
      callout: {
        kind: 'insight',
        text: "One lock for the whole garage is safe but makes all gates wait.",
      },
      changes: ["+ A safe check-and-take step"],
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
      title: "Plan for lost tickets and closed floors",
      body: ["A driver loses the ticket. Find it by the number plate and add a fee. The garage is full: refuse at once and offer a waiting line.", "Floor 2 is under repair: mark its spaces out of service, while floors 1 and 3 work on. If payment times out, keep the barrier closed and let staff override, with a record."],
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
      title: "Add new features without rewriting",
      body: ["The interviewer adds: \"Bill electric charging per kWh.\" Wrap the price rule with a charging rule that reads the meter. Old price classes stay unchanged.", "For valet or pre-booking, mark a space <code>HELD</code> with an expiry time. A background job frees unclaimed spaces."],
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
      title: "Sketch the classes before you code",
      body: ["On the board, draw the garage, floor, space, ticket and the two strategy interfaces. Put storage behind two interfaces, <code>TicketRepo</code> and <code>SpotStore</code>.", "Check that each class has one job and that no two classes <b>depend on each other in a circle</b>."],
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
      title: "Remember this",
      body: ["<ul><li><b>Ask first.</b> Vehicles, gates and the rule that no space is given twice.</li><li><b>Small objects.</b> Choice and price are replaceable strategies.</li><li><b>One safe step.</b> Check and take a space together, with a lock or a conditional update.</li></ul>", "Use this method for any booking problem, such as seats or rooms. A single gate with one worker needs no locks."],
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
  "Design code that moves several lifts safely and serves every waiting person in the end.",
  6,
  "intermediate",
  ['p95', 'rework', 'coupling', 'quality'],
  [
    ['req', 'hall / cabin call'],
    ['res', 'LOOK sweep'],
    ['poison', 'thrash / stall'],
    ['write', 'stop queue'],
  ],
  [
    { text: "Separate hall calls from buttons inside the lift", step: 0 },
    { text: "Give each lift a clear state", step: 2 },
    { text: "Replace first-come order with two sorted lists", step: 3 },
    { text: "Follow one full trip through the floors", step: 5 },
    { text: "Add several lifts, safety signals and threads", step: 6 },
    { text: "Stop endless waiting and test the rules", step: 9 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: "Two kinds of button send requests",
      body: ["An office building has several lifts. Ask first: how many floors and lifts, what load, and when is the rush?", "A button in the hall says \"I am on floor 7 and want to go <b>up</b>\". A button inside says \"take me to floor 12\". The controller handles the first. The lift itself handles the second. Plan repair and fire modes from the start."],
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
      title: "Give each object a clear job",
      body: ["The building owns floors and lifts. Buttons only create requests. A controller chooses a lift. Each lift moves, controls its door and display and keeps its list of stops.", "A button must <b>never</b> change the lift's floor number directly."],
      changes: ["+ Building, lift, request and controller objects"],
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
      title: "A state stops unsafe moves",
      body: ["A lift with loose true-or-false flags could move with open doors. Give it <b>one state</b>: idle, moving up, moving down, doors open, repair or emergency.", "Each state allows only certain next steps. The motor cannot start while the doors are open. A lift under repair receives no new hall calls."],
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
      title: "First come, first served wastes travel",
      body: ["People ask for floors <code>10, 2, 9, 3, 11</code>. A lift that follows this order rides up and down again and again. It passes waiting people on floors 2 and 3.", "The travel distance grows, and some people wait very long."],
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
      title: "Keep two sorted lists of stops",
      body: ["The lift should finish one direction, then turn. It keeps the up stops <b>ahead</b> in a list that gives the lowest first. Down stops go in a list that gives the highest first.", "An up call behind the lift waits for the next round. Sorted lists ignore repeated presses and find the next stop fast, in O(log n)."],
      changes: ["+ A list of up stops and a list of down stops","+ A waiting list for the next round"],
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
      title: "The lift turns at the last stop",
      body: ["The lift is on floor 3 going up. Up calls come from 4, 5, 7 and 9, and a down call from 2. It visits 3, 4, 5, 7, 9, then turns and serves 2.", "It does not ride to the empty top floor F20. This rule is called <span class=\"term\">LOOK</span>. The rule that always goes to the end is SCAN."],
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
      title: "Choose which lift answers a call",
      body: ["With several lifts, the controller gives each a score from distance and number of stops. It prefers a lift <b>already coming</b> in the right direction, or a free one nearby.", "In a tall building, a different rule can split floors into zones at busy times. The lift code stays unchanged."],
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
      title: "Safety signals come before normal work",
      body: ["Something blocks a door: it opens again. The lift is too heavy: it stops and sounds an alarm.", "Fire alarm: all queued stops are dropped. Every lift goes to the safe floor, or another if the fire is there, and keeps its doors open. These checks sit <b>above the choosing rules</b>, so no rule can skip them."],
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
      title: "Give each lift its own worker",
      body: ["Many buttons send requests at once. Each lift has one thread that takes its stops one by one.", "A lock and a signal protect only <b>that lift's lists</b>. The worker sleeps until a request arrives. Lifts do not block each other, and no request is missed."],
      changes: ["+ A lock and a waiting signal for each lift"],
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
      title: "Nobody may wait for ever",
      body: ["Many people ride between floors 1 and 5. New stops keep arriving, and a person on floor <b>F20</b> waits and waits.", "Record when each request was made, and raise old ones in priority. Also limit how many new stops may extend one direction. Then the other side is served."],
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
      title: "Test with a false clock",
      body: ["Real lifts are slow, so tests should not wait real seconds. Pass in a clock that the test controls. Each tick moves a lift one floor.", "After every step, check the safety rules. For example, a lift never moves with open doors, and every request is served in the end."],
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
      title: "Remember this",
      body: ["<ul><li><b>Two kinds of call.</b> Hall calls go to the controller, inside buttons to the lift.</li><li><b>States and sorted stops.</b> Serve one direction, then turn at the last stop.</li><li><b>Safety and fairness.</b> Emergencies come first, and old requests gain priority.</li></ul>", "Use this design for any device that serves requests along a path. A two-floor lift can simply take them in order."],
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
  "Build a cache that finds and removes items in constant time, and keep it correct with many threads.",
  6,
  "intermediate",
  ['complexity', 'p95', 'memBytes', 'quality'],
  [
    ['req', 'get / put'],
    ['res', 'O(1) hit'],
    ['poison', 'O(n) / scan'],
    ['write', 'rewire ptrs'],
  ],
  [
    { text: "Why one simple structure is not enough", step: 1 },
    { text: "Join a hash map and a list with two end markers", step: 2 },
    { text: "Follow get, put and removal", step: 3 },
    { text: "Add expiry times and count how often items are used", step: 5 },
    { text: "Split one lock into several", step: 8 },
    { text: "Handle edge cases, memory cost and tests", step: 9 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: "Agree what the cache must do",
      body: ["A website keeps popular products in memory. The memory has a limit. When it is full, the <b>least recently used</b> item must go. This cache is called LRU.", "Both <code>get</code> and <code>put</code> must take constant time, O(1). Ask also: is the limit a number of items or bytes, do items expire, and do many threads call it?"],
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
      title: "One simple structure is not enough",
      body: ["A <b>hash map</b> finds a key at once, but keeps no order. To find the oldest item, you must check all.", "An array keeps order, but moving an item shifts many others. A list with only \"next\" pointers cannot remove a middle item fast, because it does not know the item before."],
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
      title: "Join a map with a two-way list",
      body: ["Use both. The map goes from key to a list item. The list has pointers <b>both ways</b>, from newest to oldest. This is a <span class=\"term\">doubly linked list</span>.", "Two empty marker items, <code>HEAD</code> and <code>TAIL</code>, stand at the ends. So every real item always has a neighbour on each side."],
      changes: ["+ A map from key to list item","+ A two-way list with two end markers"],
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
      title: "A read moves the item to the front",
      body: ["The site reads product C. The map finds its item. The cache takes it out of its place and puts it directly after <code>HEAD</code>, the newest position.", "This changes only <b>six pointers</b>, however large the cache is. If the key is missing, nothing changes."],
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
      title: "A full cache removes the oldest item",
      body: ["The site stores a key that exists: update the value and move it to the front. A new key is added at the front.", "If the cache is now too big, remove the item before <code>TAIL</code>. Remove its key from the map too. So each item must <b>also store its key</b>. Without it, the map grows for ever."],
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
      title: "Old items should also expire",
      body: ["A price must not stay longer than a set time. Store an expiry time in each item. On a read, if the time has passed, remove it and report a miss.", "Items that nobody reads would stay. So a background job also <b>checks a few</b> regularly and removes the expired ones."],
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
      title: "One scan can push out all popular items",
      body: ["At night, a backup reads 100,000 rare products, each once. Each one is now \"recent\". The popular products fall off the end.", "In the morning, most requests miss the cache. LRU looks only at <b>when</b> an item was used, not at how often."],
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
      title: "Count how often items are used",
      body: ["Removing the <b>least often used</b> item is called LFU. Keep a list for each count, and remember the lowest count. It stays constant time.", "<span class=\"term\">TinyLFU</span> goes further. It keeps a small, approximate counter. A new item enters only if it seems more popular than the one that would leave."],
      changes: ["+ A list for each use count"],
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
      title: "A read also writes, so split the lock",
      body: ["A read moves the item, so it changes the list. A read-write lock does not help, and with one lock all threads wait in line.", "Split the cache into 16 or 32 parts, each with its <b>own lock</b>. A calculation on the key picks the part. Each part removes its own oldest item."],
      callout: {
        kind: 'insight',
        text: "With 16 parts, waiting for locks falls about 16 times.",
      },
      changes: ["+ Separate parts, each with its own lock"],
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
      title: "Check the edge cases",
      body: ["A limit of zero: store nothing. Writing a key twice: update in place, and do not count it twice. A byte limit: remove items <b>in a loop</b> until the new one fits.", "A function that reports removed items must run after the lock is released. Otherwise it can cause a deadlock."],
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
      title: "Count the hidden memory and test",
      body: ["Each item carries pointers and a map entry, about <b>64–120 bytes</b> before your value. For 8-byte numbers, this is most of the memory.", "Test the removal order with fixed examples. Move a false clock to test expiry. Run many threads together to find timing errors."],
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
      title: "Remember this",
      body: ["<ul><li><b>Map plus two-way list.</b> Find at once, and reorder with a few pointer changes.</li><li><b>Store the key in the item.</b> Removal can then clean the map too.</li><li><b>Split the lock.</b> Reads change the list, so divide the cache into parts.</li></ul>", "Use LRU when recent use predicts future use. When rare scans are common, also count frequency."],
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
  "Design an app that splits shared costs exactly and settles all debts with few payments.",
  6,
  "intermediate",
  ['complexity', 'reconciled', 'defectEsc', 'quality'],
  [
    ['req', 'expense / settle'],
    ['res', 'simplified txn'],
    ['poison', 'drift / cycle'],
    ['write', 'ledger entry'],
  ],
  [
    { text: "Store money as whole cents, with balanced records", step: 0 },
    { text: "Offer several ways to split a bill", step: 2 },
    { text: "Keep expense records separate from quick totals", step: 3 },
    { text: "Reduce many debts with net balances", step: 4 },
    { text: "Settle a group of four, and know the limits", step: 6 },
    { text: "Add safe payment, corrections and clear classes", step: 8 },
  ],
  [
    {
      short: 'Requirements',
      chapter: 'setup',
      title: "Store money as whole cents",
      body: ["Alice, Bob and their friends share holiday costs in an app. Computers store decimals roughly: <code>0.1 + 0.2</code> is not exactly <code>0.3</code>. Over many bills, totals drift.", "Store each amount as a <b>whole number of cents</b>, with the currency. Every expense must balance to the last cent. Also ask about split types, currencies and history."],
      callout: {
        kind: 'warn',
        text: "Never store money as a floating-point number.",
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
      title: "Name the main objects",
      body: ["The app has users, groups, expenses, the share of each person and ledger records.", "Each record pairs who gives with who receives. One rule must always hold: for every expense, <b>what was paid equals what is owed</b>."],
      changes: ["+ User, group, expense and ledger objects"],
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
      title: "Each split type is its own rule",
      body: ["Alice pays a bill, and it is split in several ways. Exact amounts must add to the total. Percentages use hundredths of a percent and add to <code>10,000</code>.", "An equal split of <code>1000¢</code> between three gives 334, 333 and 333. A fixed order decides who gets the extra cent. Each type is its own <b>strategy</b> class."],
      changes: ["+ A rule class for each split type"],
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
      title: "Keep the history, and cache the totals",
      body: ["Adding up years of expenses for each screen is slow. Keep a quick table of balances, updated <b>in the same transaction</b> as the expense.", "The expense records stay the truth. They are only added, never changed. If the quick table is ever wrong, calculate it again from the records."],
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
      title: "Separate debts create useless payments",
      body: ["Alice owes Bob $40, Bob owes Carol $40, and Carol owes Alice $40. Paying each debt moves $120 in 3 payments. Yet everyone's result is <b>$0</b>.", "With 20 travellers, up to 190 separate debts are possible."],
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
      title: "Use one net balance for each person",
      body: ["Forget who owes whom. For each person, take <b>paid minus owed</b>. All these balances add to zero.", "Put debtors in one heap and creditors in another. Match the largest debtor with the largest creditor, and pay the smaller amount. Each payment finishes at least one person. So n people need at most n−1 payments."],
      changes: ["+ One net balance for each person","+ Two heaps that match the largest amounts"],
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
      title: "Four friends settle with two payments",
      body: ["After a weekend, Alice is owed $90. Bob owes $50, Carol owes $40 and Dave owes $0. The total is zero.", "Dave needs nothing. Bob pays Alice $50, and Alice is still owed $40. Carol pays Alice $40. All balances are zero after <b>2 payments</b>."],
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
      title: "The fewest payments is a hard problem",
      body: ["The matching method gives few payments, but not always the very fewest. Finding the minimum means splitting people into as many groups with sum zero as possible.", "No known fast method does this; it is <span class=\"term\">NP-hard</span>. Use the simple method, and search all options only for small groups, up to 15."],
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
      title: "A double tap must not pay twice",
      body: ["Bob taps \"Settle up\" twice. At the same time, Carol adds a dinner. A careless app records two payments or loses the dinner.", "The app sends a <b>unique key</b> with each payment, and the database refuses a repeat. Update expense and balances in one transaction, and check the group's version number."],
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
      title: "Never delete an expense, correct it",
      body: ["Bob deletes an old expense, and now nobody can explain the totals. Instead, add a record that <b>cancels it</b>, then a new correct one.", "Store the original currency and the exchange rate of that day. Combine debts inside one group only, unless users ask for more."],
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
      title: "Keep each class to one job",
      body: ["One service checks input, saves and updates the totals. The split classes check shares in cents.", "The class that simplifies debts takes balances and returns payments. It touches no database, so a test of it needs <b>only a few lines</b>."],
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
      title: "Remember this",
      body: ["<ul><li><b>Whole cents.</b> Every expense balances, and records are only added.</li><li><b>Net balances.</b> Match debtors and creditors for at most n−1 payments.</li><li><b>Safe updates.</b> Use a unique key and one transaction.</li></ul>", "Use this ledger design wherever people share money. For two people and a few bills, a simple list is enough."],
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
