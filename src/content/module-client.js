import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ---------------------------------------------------------------------------
// Module 14 · Lesson: Browser Pipeline & Core Web Vitals
// ---------------------------------------------------------------------------
const browserRendering = lesson(
  'browser-rendering',
  'Browser Pipeline & Core Web Vitals',
  'Trace bytes to 60 fps pixels — master the critical rendering path, main-thread contention, LCP, INP, CLS, and real-user metrics.',
  6,
  'beginner',
  ['lcp', 'inp', 'cls', 'bundleKb'],
  [
    ['req', 'bytes / parse'],
    ['write', 'render work'],
    ['ping', 'RUM signal'],
    ['poison', 'jank / shift'],
    ['res', '60 fps frame'],
  ],
  [
    { text: 'Critical rendering path: bytes to pixels', step: 0 },
    { text: 'Layout vs Paint vs GPU Composite', step: 2 },
    { text: 'Main-thread contention & >50 ms long tasks', step: 3 },
    { text: 'Optimizing LCP, INP & CLS', step: 4 },
    { text: 'Layout thrashing & responsive images', step: 7 },
    { text: 'Lab tests vs CrUX field RUM & 60 fps rules', step: 9 },
  ],
  [
    {
      short: 'Bytes to pixels',
      chapter: 'setup',
      title: 'Every millisecond on the critical path delays first paint',
      body: [
        'In Ilya Grigorik’s <em>High Performance Browser Networking</em>, rendering starts the moment the first TCP packet lands. The browser parses HTML incrementally, fetches render-blocking CSS and sync scripts, and turns bytes into objects.',
        'Trimming blocking resources in <code>&lt;head&gt;</code> unlocks visual progress rounds earlier.',
      ],
      metrics: { lcp: 3600, inp: 280, cls: '0.18', bundleKb: 420 },
      scene: {
        entities: {
          net: block(-13, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'globe', label: ['HTML Bytes', 'TTFB + stream'] }),
          css: block(-4, -7, { s: 3.2, h: 32, color: 'orange', glyph: 'layers', label: ['Blocking CSS', 'waits first'] }),
          js: block(-4, 6, { s: 3.2, h: 32, color: 'yellow', glyph: 'code', label: ['Sync Script', 'pauses parser'] }),
          scr: device(11, 0, { label: 'first paint' }),
        },
        links: {
          nc: link('net', 'css', ['net', 'css']),
          nj: link('net', 'js', ['net', 'js']),
          cs: link('css', 'scr', ['css', 'scr']),
          js: link('js', 'scr', ['js', 'scr'], { style: 'dashed' }),
        },
        flows: [
          { route: ['nc', 'cs'], kind: 'req', rate: 1.6 },
          { route: ['nj'], kind: 'slow', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Render Tree',
      chapter: 'technique',
      title: 'DOM + CSSOM merge into the Render Tree',
      body: [
        'HTML builds the <b>DOM</b> tree; CSS builds the <b>CSSOM</b> tree. The browser merges both—dropping invisible nodes like <code>display: none</code> and <code>&lt;head&gt;</code>—to produce the <span class="term">Render Tree</span>.',
        'Defer non-critical CSS and avoid monstrous unused stylesheets so style recalculation stays under a few milliseconds.',
      ],
      metrics: { lcp: 3100, inp: 250, cls: '0.18', bundleKb: 380 },
      scene: {
        entities: {
          dom: block(-12, -5, { s: 3.4, h: 34, color: 'blue', glyph: 'gitBranch', label: ['DOM', 'markup tree'] }),
          css: block(-12, 6, { s: 3.4, h: 34, color: 'purple', glyph: 'layers', label: ['CSSOM', 'computed rules'] }),
          rt: block(1, 0, { s: 3.9, h: 44, color: 'green', glyph: 'merge', label: ['Render Tree', 'visible nodes only'], tags: [{ text: 'no display:none', tone: 'green' }] }),
          geo: block(13, 0, { s: 3.4, h: 38, color: 'slab', glyph: 'window', label: ['Box Tree', 'ready to size'] }),
        },
        links: {
          dr: link('dom', 'rt', ['dom', 'rt']),
          cr: link('css', 'rt', ['css', 'rt']),
          rg: link('rt', 'geo', ['rt', 'geo']),
        },
        flows: [
          { route: ['dr'], kind: 'write', rate: 1.5 },
          { route: ['cr'], kind: 'write', rate: 1.5 },
          { route: ['rg'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: '3 paint stages',
      chapter: 'insight',
      title: 'Layout, Paint, and GPU Composite cost wildly differently',
      body: [
        '<b>Layout (reflow)</b> computes exact box coordinates across the page—expensive. <b>Paint</b> rasterizes pixels, borders, and shadows—moderate. <b>Composite</b> asks the GPU to slide, fade, or scale already-painted layers—nearly free.',
        'Staying higher up the pipeline is the core secret to reliably smooth motion.',
      ],
      metrics: { lcp: 2800, inp: 220, cls: '0.14', bundleKb: 320 },
      scene: {
        entities: {
          lay: block(-12, 0, { s: 3.6, h: 46, color: 'orange', glyph: 'map', label: ['1. Layout', 'geometry $$$'], heat: 0.75 }),
          pnt: block(0, 0, { s: 3.6, h: 38, color: 'yellow', glyph: 'layers', label: ['2. Paint', 'pixels $$'] }),
          cmp: block(12, 0, { s: 3.6, h: 32, color: 'green', glyph: 'zap', label: ['3. Composite', 'GPU layer $'], tags: [{ text: '60/120 fps', tone: 'green' }] }),
        },
        links: {
          lp: link('lay', 'pnt', ['lay', 'pnt']),
          pc: link('pnt', 'cmp', ['pnt', 'cmp']),
        },
        flows: [
          { route: ['lp'], kind: 'heavy', rate: 1.2 },
          { route: ['pc'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Main thread',
      chapter: 'problem',
      title: 'Long tasks (>50 ms) freeze clicks and scrolling',
      body: [
        'JavaScript, style calculation, layout, and paint share <b>one main thread</b>. Any task running past <b>50 ms</b> blocks user input from being handled, making buttons feel dead and animations stutter.',
        'A 16.6 ms budget gives 60 fps—every extra millisecond inside heavy loops compounds visibly.',
      ],
      callout: {
        kind: 'warn',
        text: 'One 400 ms synchronous hydration or JSON parse freezes the entire tab—clicks queue silently until the call stack empties.',
      },
      metrics: { lcp: 2900, inp: 480, cls: '0.14', bundleKb: 460 },
      scene: {
        entities: {
          tap: device(-13, 0, { label: 'user clicks' }),
          q: queue(-4, 0, 5, [1, 0], { label: 'blocked 400ms' }),
          cpu: block(7, 0, { s: 4.0, h: 48, color: 'orange', glyph: 'cpu', label: ['Main Thread', '400ms JS task'], cpu: 0.96, heat: 0.9, tags: [{ text: '>50ms long task', tone: 'red' }] }),
          budget: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -335 }, '16.6 ms Frame Budget (60 fps)', [], {
            icon: 'timer',
            chart: 'stack',
            segments: [
              { label: 'JS 6.0 ms', short: 'JS 6ms', value: 6.0, tone: 'blue' },
              { label: 'Style/Layout 4.5 ms', short: 'Lay 4.5', value: 4.5, tone: 'amber' },
              { label: 'Paint 2.6 ms', short: 'Pnt', value: 2.6, tone: 'orange' },
              { label: 'Composite 1.5 ms', short: '', value: 1.5, tone: 'green' },
              { label: 'Headroom 2.0 ms', short: '', value: 2.0, tone: 'gray' },
            ],
            note: 'Tasks > 50 ms freeze clicks & drop frames',
          }),
        },
        links: {
          tq: link('tap', 'q', ['tap', 'q']),
          qc: link('q', 'cpu', ['q', 'cpu'], { style: 'cut', label: 'stalled' }),
        },
        flows: [
          { route: ['tq'], kind: 'req', rate: 2.0 },
          { route: ['qc'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: 'LCP',
      chapter: 'solution',
      title: 'LCP: ship the hero image or heading first',
      body: [
        '<span class="term">Largest Contentful Paint (LCP)</span> measures when the main visible content renders—good is <b>≤ 2.5 s</b> at p75. Classic killers: client-only waterfall fetching, un-preloaded hero images, and slow server TTFB.',
        'Server-render hero HTML, set <code>fetchpriority="high"</code>, preload it, and never lazy-load above-the-fold media.',
      ],
      changes: ['+ SSR hero HTML', '+ Preload + fetchpriority=high'],
      metrics: { lcp: 1700, inp: 220, cls: '0.12', bundleKb: 240 },
      scene: {
        entities: {
          ssr: block(-12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'server', label: ['SSR Edge', 'fast TTFB'] }),
          hero: block(0, -5, { s: 3.5, h: 36, color: 'green', glyph: 'window', label: ['Hero Media', 'priority: high'], tags: [{ text: 'preloaded ✓', tone: 'green' }] }),
          low: block(0, 6, { s: 3.2, h: 28, color: 'slab', glyph: 'clock', label: ['Analytics JS', 'deferred'] }),
          scr: device(12, 0, { label: 'LCP 1.7 s ✓' }),
          lcpPipe: panel({ x: 0, y: 0, z: 0, dx: -176, dy: -312 }, 'LCP Critical Path (1.7 s Good)', [], {
            icon: 'globe',
            chart: 'pipeline',
            stages: [
              { label: 'TTFB', value: '320 ms', sub: 'SSR edge', tone: 'blue' },
              { label: 'HTML', value: '180 ms', sub: 'stream head', tone: 'violet' },
              { label: 'Hero Img', value: '850 ms', sub: 'preload high', tone: 'amber' },
              { label: 'Paint', value: '350 ms', sub: '≤ 2.5 s OK', tone: 'green' },
            ],
            note: 'Never lazy-load above-the-fold hero media',
          }),
        },
        links: {
          sh: link('ssr', 'hero', ['ssr', 'hero'], { label: 'preload' }),
          sl: link('ssr', 'low', ['ssr', 'low'], { style: 'dashed', label: 'defer' }),
          hs: link('hero', 'scr', ['hero', 'scr']),
        },
        flows: [
          { route: ['sh', 'hs'], kind: 'res', rate: 2.5 },
          { route: ['sl'], kind: 'ping', rate: 0.6 },
        ],
      },
    },
    {
      short: 'INP',
      chapter: 'solution',
      title: 'INP: keep interactions responsive by yielding work',
      body: [
        '<span class="term">Interaction to Next Paint (INP)</span> replaced FID to measure every click, tap, and keystroke end to end—good is <b>≤ 200 ms</b>.',
        'Update visual feedback immediately, defer non-urgent filtering into transitions or micro-slices, and yield between heavy steps with <code>scheduler.yield()</code> so the browser paints.',
      ],
      changes: ['+ Yield long tasks via scheduler.yield', '+ Defer non-urgent updates'],
      metrics: { lcp: 1700, inp: 110, cls: '0.12', bundleKb: 210 },
      scene: {
        entities: {
          tap: device(-13, 0, { label: 'click event' }),
          ui: block(-2, -6, { s: 3.5, h: 36, color: 'green', glyph: 'zap', label: ['Urgent Paint', 'frame 1 (18ms)'], tags: [{ text: 'visual ack', tone: 'green' }] }),
          yld: block(-2, 6, { s: 3.5, h: 36, color: 'blue', glyph: 'split', label: ['Yield Slices', '4× 25ms chunks'] }),
          scr: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'circleCheck', label: ['INP 110 ms', 'snappy ✓'] }),
        },
        links: {
          tu: link('tap', 'ui', ['tap', 'ui']),
          ty: link('tap', 'yld', ['tap', 'yld'], { style: 'dashed' }),
          us: link('ui', 'scr', ['ui', 'scr']),
          ys: link('yld', 'scr', ['yld', 'scr']),
        },
        flows: [
          { route: ['tu', 'us'], kind: 'res', rate: 2.5 },
          { route: ['ty', 'ys'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'CLS',
      chapter: 'solution',
      title: 'CLS: reserve exact geometry before assets arrive',
      body: [
        '<span class="term">Cumulative Layout Shift (CLS)</span> penalizes content jumping under a reader’s finger—good is <b>≤ 0.1</b>. Unsized images, late-injected cookie banners, and mismatched web-font fallbacks cause accidental misclicks.',
        'Always set <code>width</code>/<code>height</code> or <code>aspect-ratio</code>, reserve ad slots early, and match fallback font metrics.',
      ],
      changes: ['+ Explicit aspect-ratio slots', '+ Metric-matched font fallback'],
      metrics: { lcp: 1700, inp: 110, cls: '0.03', bundleKb: 180 },
      scene: {
        entities: {
          bad: block(-11, -5, { s: 3.5, h: 36, color: 'orange', glyph: 'alert', label: ['No Dimensions', 'banner pushes ↓'], heat: 0.7 }),
          good: block(-11, 6, { s: 3.5, h: 36, color: 'green', glyph: 'boxes', label: ['Reserved Box', 'aspect: 16/9'], tags: [{ text: '0 jump', tone: 'green' }] }),
          img: block(2, 6, { s: 3.4, h: 34, color: 'blue', glyph: 'window', label: ['Image Lands', 'fits exact slot'] }),
          scr: block(13, 0, { s: 3.5, h: 38, color: 'green', glyph: 'check', label: ['CLS 0.03', 'stable ✓'] }),
        },
        links: {
          bs: link('bad', 'scr', ['bad', 'scr'], { style: 'cut', label: 'shift!' }),
          gi: link('good', 'img', ['good', 'img']),
          is: link('img', 'scr', ['img', 'scr']),
        },
        flows: [
          { route: ['bs'], kind: 'poison', rate: 1.0 },
          { route: ['gi', 'is'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Thrashing',
      chapter: 'tradeoff',
      title: 'Avoid forced synchronous layout thrashing in loops',
      body: [
        'Interleaving DOM style writes with layout reads (<code>el.style.top = ...; h = el.offsetHeight;</code>) inside a loop forces the browser to pause JavaScript and recalculate layout <em>every single iteration</em>.',
        'Batch all reads first, then batch all writes—or trigger updates inside <code>requestAnimationFrame</code>.',
      ],
      metrics: { lcp: 1650, inp: 95, cls: '0.03', bundleKb: 170 },
      scene: {
        entities: {
          bad: block(-11, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'refresh', label: ['Read/Write Loop', '50× reflows!'], heat: 0.8 }),
          rd: block(-11, 6, { s: 3.2, h: 32, color: 'blue', glyph: 'eye', label: ['1. Batch Reads', 'measure all'] }),
          wr: block(1, 6, { s: 3.2, h: 32, color: 'green', glyph: 'layers', label: ['2. Batch Writes', '1 reflow ✓'] }),
          gpu: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'zap', label: ['16ms Budget', 'preserved'] }),
        },
        links: {
          bg: link('bad', 'gpu', ['bad', 'gpu'], { style: 'cut', label: 'jank' }),
          rw: link('rd', 'wr', ['rd', 'wr']),
          wg: link('wr', 'gpu', ['wr', 'gpu']),
        },
        flows: [
          { route: ['bg'], kind: 'poison', rate: 1.1 },
          { route: ['rw', 'wg'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Images',
      chapter: 'technique',
      title: 'Serve AVIF/WebP, right sizes via srcset, and lazy below-fold',
      body: [
        'Images dominate page bytes. Shipping a 4000 px JPEG to a 390 px phone wastes bandwidth, memory, and decode time.',
        'Transcode to <b>AVIF/WebP</b>, declare responsive <code>srcset</code>/<code>sizes</code>, apply <code>loading="lazy"</code> strictly below the fold, and serve resized copies from an edge CDN.',
      ],
      metrics: { lcp: 1450, inp: 95, cls: '0.02', bundleKb: 165 },
      scene: {
        entities: {
          orig: db(-13, 0, { r: 1.8, h: 42, glyph: 'package', label: '4 MB RAW PNG', tags: [{ text: 'too huge', tone: 'red' }] }),
          cdn: block(-1, 0, { s: 3.8, h: 42, color: 'green', glyph: 'globe', label: ['Image CDN', 'AVIF + srcset'] }),
          mob: device(12, -5, { label: 'phone: 48 KB' }),
          dsk: device(12, 6, { label: 'desktop: 140 KB' }),
        },
        links: {
          oc: link('orig', 'cdn', ['orig', 'cdn'], { label: 'compress' }),
          cm: link('cdn', 'mob', ['cdn', 'mob'], { label: '480w' }),
          cd: link('cdn', 'dsk', ['cdn', 'dsk'], { label: '1440w' }),
        },
        flows: [
          { route: ['oc'], kind: 'write', rate: 1.4 },
          { route: ['cm'], kind: 'res', rate: 2.0 },
          { route: ['cd'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Lab vs field',
      chapter: 'insight',
      title: 'Trust field RUM (CrUX p75) over a fast laptop Lighthouse run',
      body: [
        'A synthetic <b>Lighthouse</b> run on your M-series laptop catches obvious regressions in CI, but real customers ride crowded trains on mid-tier Android phones.',
        'Instrument <b>Real User Monitoring (RUM)</b> using <code>web-vitals</code> beacons and grade progress by the <b>p75</b> field slice in CrUX.',
      ],
      callout: {
        kind: 'insight',
        text: 'A 100 Lighthouse score does not prove real users are happy. Only field INP and LCP capture actual devices and caches.',
      },
      metrics: { lcp: 1450, inp: 95, cls: '0.02', bundleKb: 165 },
      scene: {
        entities: {
          lab: block(-12, -5, { s: 3.5, h: 36, color: 'blue', glyph: 'flask', label: ['CI Lab Run', 'synthetic gate'] }),
          rum: crowd(-15, -9, 3, 9, 8, 'real devices'),
          col: block(1, 0, { s: 3.9, h: 44, color: 'purple', glyph: 'activity', label: ['RUM Collector', 'CrUX p75'], tags: [{ text: 'truth source', tone: 'green' }] }),
          dash: block(13, 0, { s: 3.6, h: 40, color: 'green', glyph: 'chart', label: ['Vitals Board', 'LCP·INP·CLS'] }),
        },
        links: {
          lc: link('lab', 'col', ['lab', 'col'], { style: 'dashed', label: 'regression' }),
          rc: link('rum', 'col', ['rum', 'col'], { label: 'beacon' }),
          cd: link('col', 'dash', ['col', 'dash']),
        },
        flows: [
          { route: ['lc'], kind: 'ping', rate: 0.9 },
          { route: ['rc'], kind: 'ping', rate: 2.2 },
          { route: ['cd'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: '60 fps rule',
      chapter: 'technique',
      title: 'Animate only transform and opacity for smooth 60 fps',
      body: [
        'Animating <code>top</code>, <code>left</code>, <code>width</code>, or <code>box-shadow</code> drags the CPU through Layout and Paint on every frame. Sticking exclusively to <code>transform</code> and <code>opacity</code> runs directly on the GPU compositor thread.',
        'Promote layers sparingly with <code>will-change</code>—too many promoted layers quickly exhaust mobile VRAM.',
      ],
      metrics: { lcp: 1450, inp: 85, cls: '0.02', bundleKb: 165 },
      scene: {
        entities: {
          bad: block(-11, -5, { s: 3.4, h: 34, color: 'orange', glyph: 'ban', label: ['width / top', 'CPU reflow'] }),
          good: block(-11, 6, { s: 3.4, h: 34, color: 'green', glyph: 'play', label: ['transform/opacity', 'compositor only'] }),
          gpu: block(3, 0, { s: 4.0, h: 44, color: 'green', glyph: 'cpu', label: ['GPU Thread', 'off main thread'], tags: [{ text: '60+ fps ✓', tone: 'green' }] }),
          scr: device(14, 0, { label: 'silky motion' }),
        },
        links: {
          bg: link('bad', 'gpu', ['bad', 'gpu'], { style: 'cut', label: 'dropped frames' }),
          gg: link('good', 'gpu', ['good', 'gpu']),
          gs: link('gpu', 'scr', ['gpu', 'scr']),
        },
        flows: [
          { route: ['bg'], kind: 'poison', rate: 1.0 },
          { route: ['gg', 'gs'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Browser pipeline & Core Web Vitals cheat card',
      body: [
        'Great web speed respects physics: clear the critical path for fast LCP, break up >50 ms tasks for snappy INP, reserve dimensions for near-zero CLS, optimize images, animate on the GPU compositor, and verify every win with real-user p75 telemetry.',
        'Fast feels trustworthy.',
      ],
      metrics: { lcp: 1450, inp: 85, cls: '0.02', bundleKb: 165 },
      scene: {
        entities: {
          net: block(-13, 0, { s: 3.3, h: 34, color: 'blue', glyph: 'globe', label: ['Bytes', 'SSR + preload'] }),
          scr: device(13, 0, { label: '60 fps p75 ✓' }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -50 }, 'Core Web Vitals Targets (p75)', [
            '= **LCP ≤ 2.5 s:** SSR hero, preload, AVIF/srcset',
            '= **INP ≤ 200 ms:** yield >50 ms tasks, light JS',
            '# **CLS ≤ 0.1:** reserve box sizes & font metrics',
            '! **60 fps:** animate transform & opacity on GPU only',
          ]),
        },
        links: {
          ns: link('net', 'scr', ['net', 'scr'], { label: 'critical path' }),
        },
        flows: [
          { route: ['ns'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 14 · Lesson: State, Caching, RSC & Bundles
// ---------------------------------------------------------------------------
const frontendArchitecture = lesson(
  'frontend-architecture',
  'State, Caching, RSC & Bundles',
  'Untangle frontend sprawl with clear state ownership, SWR caching, streaming SSR/RSC, lean bundles, resilience, accessibility, and RUM traces.',
  6,
  'intermediate',
  ['bundleKb', 'lcp', 'inp', 'errors'],
  [
    ['req', 'fetch / route'],
    ['write', 'cache / chunk'],
    ['ping', 'revalidate / trace'],
    ['poison', 'bloat / error'],
    ['res', 'interactive UI'],
  ],
  [
    { text: 'Server state vs UI state vs URL state', step: 1 },
    { text: 'Normalized cache & stale-while-revalidate', step: 2 },
    { text: 'CSR, SSR, streaming & RSC tradeoffs', step: 3 },
    { text: 'Hydration cost, code splitting & tree-shaking', step: 4 },
    { text: 'Optimistic UI, error boundaries & skeletons', step: 7 },
    { text: 'WCAG 2.2 semantics & frontend observability', step: 9 },
  ],
  [
    {
      short: 'Spaghetti',
      chapter: 'problem',
      title: 'Apps rot when one global store owns every concern',
      body: [
        'Frontend codebases turn fragile when fetched API data, modal toggles, form drafts, and search filters all collide inside one giant client store—forcing manual invalidation, duplicate fetches, and lost deep links.',
        'Separating state by <em>where the truth lives</em> removes half your bugs immediately.',
      ],
      metrics: { bundleKb: 680, lcp: 3800, inp: 340, errors: 3.2 },
      scene: {
        entities: {
          api: db(-13, -5, { r: 1.7, h: 34, glyph: 'database', label: 'API Truth' }),
          url: block(-13, 6, { s: 3.2, h: 30, color: 'blue', glyph: 'globe', label: ['URL Params', 'out of sync'] }),
          blob: block(0, 0, { s: 4.3, h: 48, color: 'orange', glyph: 'bug', label: ['Giant Store', 'stale + tangled'], heat: 0.85, tags: [{ text: 'double fetches', tone: 'red' }] }),
          ui: crowd(10, 15, -6, 6, 6, 're-render storm'),
        },
        links: {
          ab: link('api', 'blob', ['api', 'blob'], { style: 'cut' }),
          ub: link('url', 'blob', ['url', 'blob'], { style: 'dashed' }),
          bu: link('blob', 'ui', ['blob', 'ui'], { fail: 0.25 }),
        },
        flows: [
          { route: ['ab'], kind: 'poison', rate: 1.6 },
          { route: ['bu'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: '3 state tiers',
      chapter: 'solution',
      title: 'Split server state, client UI state, and URL state',
      body: [
        '<b>Server state</b> (async, shared, cached) belongs in query caches like TanStack Query. <b>Client UI state</b> (modals, drafts) lives locally near components. <b>URL state</b> (filters, sort, tabs) belongs in query strings so refresh and share always work.',
        'Right home, right lifetime.',
      ],
      changes: ['+ Query cache for server data', '+ Filters promoted to URL'],
      metrics: { bundleKb: 420, lcp: 2700, inp: 220, errors: 1.2 },
      scene: {
        entities: {
          srv: db(-12, -9, { r: 1.7, h: 34, glyph: 'database', label: 'Server Cache', tags: [{ text: 'async truth', tone: 'green' }] }),
          ui: block(-12, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'toggle', label: ['Local UI', 'modals / drafts'] }),
          url: block(-12, 9, { s: 3.4, h: 34, color: 'purple', glyph: 'route', label: ['URL State', 'shareable'] }),
          view: block(8, 0, { s: 4.0, h: 44, color: 'green', glyph: 'window', label: ['Clean View', 'predictable'], tags: [{ text: 'no sync bugs', tone: 'green' }] }),
        },
        links: {
          s1: link('srv', 'view', ['srv', 'view']),
          s2: link('ui', 'view', ['ui', 'view']),
          s3: link('url', 'view', ['url', 'view']),
        },
        flows: [
          { route: ['s1'], kind: 'res', rate: 1.6 },
          { route: ['s2'], kind: 'ping', rate: 1.2 },
          { route: ['s3'], kind: 'write', rate: 1.0 },
        ],
      },
    },
    {
      short: 'SWR cache',
      chapter: 'technique',
      title: 'Normalized caches & stale-while-revalidate feel instant',
      body: [
        'With <span class="term">stale-while-revalidate (SWR)</span>, repeat visits render cached data in <b>0 ms</b> while a background fetch silently refreshes it. Normalizing entities by ID stops a renamed user from showing stale text in three widgets.',
        'Deduplicate concurrent identical keys so mount bursts send one request.',
      ],
      metrics: { bundleKb: 380, lcp: 1900, inp: 180, errors: 0.8 },
      scene: {
        entities: {
          view: device(-13, 0, { label: 'instant paint' }),
          cache: db(-1, 0, { r: 1.9, h: 42, glyph: 'zap', label: 'ID Cache (SWR)', tags: [{ text: '0 ms stale hit', tone: 'green' }] }),
          api: block(12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['API', 'deduped GET'] }),
        },
        links: {
          vc: link('view', 'cache', ['view', 'cache'], { heads: 'both', label: '0 ms' }),
          ca: link('cache', 'api', ['cache', 'api'], { style: 'dashed', heads: 'both', label: 'revalidate' }),
        },
        flows: [
          { route: ['vc'], kind: 'res', rate: 2.6, bounce: true },
          { route: ['ca'], kind: 'ping', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      short: 'Rendering modes',
      chapter: 'tradeoff',
      title: 'CSR vs SSR vs Streaming SSR vs React Server Components',
      body: [
        '<b>CSR</b> shifts blank-screen cost to phones. <b>SSR</b> sends immediate HTML but waits on the slowest query. <b>Streaming SSR</b> flushes shell first and streams slow sections as ready.',
        '<span class="term">RSC</span> keeps data-fetching and heavy Markdown/SDK dependencies strictly on the server—zero KB shipped to browsers.',
      ],
      metrics: { bundleKb: 220, lcp: 1550, inp: 150, errors: 0.6 },
      scene: {
        entities: {
          csr: block(-14, 2, { s: 3.1, h: 28, color: 'orange', glyph: 'smartphone', label: ['CSR', 'heavy JS'] }),
          ssr: block(-5, 2, { s: 3.1, h: 36, color: 'yellow', glyph: 'server', label: ['SSR', 'waits all'] }),
          str: block(4, 2, { s: 3.1, h: 44, color: 'blue', glyph: 'waves', label: ['Stream', 'flush shell'] }),
          rsc: block(13, 2, { s: 3.1, h: 52, color: 'green', glyph: 'packageCheck', label: ['RSC', '0 KB deps'] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -193, dy: -410 }, 'Render Boundary Comparison', [], {
            icon: 'layers',
            chart: 'matrix',
            cols: ['TTFB', 'JS Sent', 'Best For'],
            rows: [
              { label: 'CSR', cells: [{ text: 'slow blank', tone: 'bad' }, { text: 'heavy', tone: 'bad' }, { text: 'app canvas', tone: 'info' }] },
              { label: 'SSR', cells: [{ text: 'wait slowest', tone: 'warn' }, { text: 'medium', tone: 'warn' }, { text: 'SEO pages', tone: 'info' }] },
              { label: 'Stream', cells: [{ text: 'shell fast', tone: 'good' }, { text: 'medium', tone: 'warn' }, { text: 'dashboards', tone: 'info' }] },
              { label: 'RSC', cells: [{ text: 'fast HTML', tone: 'good' }, { text: '0 KB deps', tone: 'good' }, { text: 'content+UI', tone: 'good' }] },
            ],
          }),
        },
        links: {
          l1: link('csr', 'ssr', ['csr', 'ssr'], { style: 'dashed' }),
          l2: link('ssr', 'str', ['ssr', 'str']),
          l3: link('str', 'rsc', ['str', 'rsc']),
        },
        flows: [
          { route: ['l2', 'l3'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Hydration',
      chapter: 'insight',
      title: 'Hydration isn’t free — ship interactive islands only',
      body: [
        'HTML arrives fast, yet buttons ignore clicks until JavaScript downloads, parses, and replays the entire tree to attach event listeners—<b>hydration</b>.',
        'The <b>islands</b> intuition keeps headers, prose, and footers pure static HTML, hydrating only genuine interactive widgets like carts, filters, and live editors.',
      ],
      metrics: { bundleKb: 160, lcp: 1450, inp: 115, errors: 0.5 },
      scene: {
        entities: {
          page: zone(-14, 14, -8, 8, 'STATIC HTML SHELL · 0 KB JS'),
          hdr: block(-9, -3, { s: 3.2, h: 24, color: 'slab', glyph: 'file', label: ['Header', 'static'] }),
          art: block(0, 3, { s: 3.6, h: 24, color: 'slab', glyph: 'book', label: ['Article Prose', 'static'] }),
          cart: block(9, -3, { s: 3.4, h: 40, color: 'green', glyph: 'cart', label: ['Cart Island', 'hydrated ✓'], tags: [{ text: 'only 12 KB', tone: 'green' }] }),
        },
        links: {
          hc: link('art', 'cart', ['art', 'cart'], { style: 'dashed', label: 'hydrate island' }),
        },
        flows: [
          { route: ['hc'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Code splitting',
      chapter: 'technique',
      title: 'Split bundles by route and heavy interaction',
      body: [
        'Users visiting a landing page shouldn’t download your PDF exporter, admin charts, and rich-text editor upfront. Route-level lazy loading keeps initial boot lean and caches stable vendor chunks across releases.',
        'Prefetch the next likely route on hover or idle so transitions stay instant.',
      ],
      changes: ['+ Route-based lazy chunks', '+ Dynamic import for heavy modals'],
      metrics: { bundleKb: 135, lcp: 1350, inp: 105, errors: 0.4 },
      scene: {
        entities: {
          boot: block(-12, 0, { s: 3.8, h: 38, color: 'green', glyph: 'package', label: ['Main Chunk', '135 KB gz'], tags: [{ text: 'fast parse', tone: 'green' }] }),
          c1: block(5, -9, { s: 3.2, h: 28, color: 'blue', glyph: 'chart', label: ['/analytics', 'lazy'] }),
          c2: block(5, 0, { s: 3.2, h: 28, color: 'purple', glyph: 'file', label: ['/editor', 'lazy'] }),
          c3: block(5, 9, { s: 3.2, h: 28, color: 'slab', glyph: 'settings', label: ['/admin', 'lazy'] }),
        },
        links: {
          b1: link('boot', 'c1', ['boot', 'c1'], { style: 'dashed', label: 'on route' }),
          b2: link('boot', 'c2', ['boot', 'c2'], { style: 'dashed', label: 'on hover' }),
          b3: link('boot', 'c3', ['boot', 'c3'], { style: 'dashed', label: 'on demand' }),
        },
        flows: [
          { route: ['b1'], kind: 'write', rate: 0.8 },
          { route: ['b2'], kind: 'write', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Tree-shaking',
      chapter: 'technique',
      title: 'Audit dependencies and keep builds tree-shakeable',
      body: [
        'One innocent <code>import</code> of a legacy date or icon library can silently pull 300 KB of dead code if it relies on CommonJS or side effects.',
        'Prefer ESM packages with <code>sideEffects: false</code>, inspect bundle treemaps on PRs, and enforce strict size budgets in CI.',
      ],
      metrics: { bundleKb: 118, lcp: 1300, inp: 98, errors: 0.4 },
      scene: {
        entities: {
          raw: block(-12, 0, { s: 3.8, h: 46, color: 'orange', glyph: 'boxes', label: ['Full Lib', '410 KB CJS'] }),
          shk: block(0, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'filter', label: ['Tree-Shaker', 'ESM + CI budget'] }),
          out: block(12, 0, { s: 3.4, h: 30, color: 'green', glyph: 'packageCheck', label: ['Trimmed', '18 KB used'], tags: [{ text: '−95% dead code', tone: 'green' }] }),
        },
        links: {
          rs: link('raw', 'shk', ['raw', 'shk']),
          so: link('shk', 'out', ['shk', 'out']),
        },
        flows: [
          { route: ['rs'], kind: 'heavy', rate: 1.3 },
          { route: ['so'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Optimistic UI',
      chapter: 'technique',
      title: 'Update UI optimistically—and roll back honestly on failure',
      body: [
        'Waiting 400 ms for a server round trip before toggling a like button feels sluggish. <b>Optimistic updates</b> snapshot prior cache state, apply the change immediately, and send the mutation behind the scenes.',
        'If the server rejects it, restore the exact snapshot and show a clear retry toast.',
      ],
      metrics: { bundleKb: 118, lcp: 1300, inp: 72, errors: 0.4 },
      scene: {
        entities: {
          tap: device(-13, 0, { label: 'click Like' }),
          opt: block(-1, -5, { s: 3.5, h: 36, color: 'green', glyph: 'zap', label: ['Cache Flip', '0 ms visual'], tags: [{ text: 'snapshot saved', tone: 'green' }] }),
          srv: block(-1, 6, { s: 3.5, h: 36, color: 'blue', glyph: 'server', label: ['POST /like', 'async confirm'] }),
          rb: block(12, 6, { s: 3.5, h: 36, color: 'orange', glyph: 'undo', label: ['On 5xx', 'rollback + toast'] }),
        },
        links: {
          to: link('tap', 'opt', ['tap', 'opt']),
          ts: link('tap', 'srv', ['tap', 'srv'], { style: 'dashed' }),
          sr: link('srv', 'rb', ['srv', 'rb'], { style: 'cut', label: 'if failed' }),
        },
        flows: [
          { route: ['to'], kind: 'res', rate: 2.4 },
          { route: ['ts'], kind: 'write', rate: 1.2 },
          { route: ['sr'], kind: 'poison', rate: 0.5 },
        ],
      },
    },
    {
      short: 'Resilient UX',
      chapter: 'technique',
      title: 'Isolate crashes with error boundaries and honest skeletons',
      body: [
        'One malformed chart payload must never white-screen the entire workspace. Wrap independent panels in <b>error boundaries</b> with focused retry buttons so users keep navigating.',
        'Match skeleton placeholders to final geometry to prevent CLS—and reserve spinners for short actions, never full pages.',
      ],
      metrics: { bundleKb: 118, lcp: 1300, inp: 72, errors: 0.2 },
      scene: {
        entities: {
          nav: block(-12, -5, { s: 3.4, h: 34, color: 'green', glyph: 'window', label: ['App Shell', 'stays alive ✓'] }),
          feed: block(-12, 6, { s: 3.4, h: 34, color: 'green', glyph: 'layers', label: ['Main Feed', 'skeleton → data'] }),
          wgt: block(3, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'alert', label: ['Chart Panel', 'isolated fault'], tags: [{ text: 'Retry button', tone: 'amber' }] }),
          z: zone(-2, 8, -6, 6, 'ERROR BOUNDARY'),
        },
        links: {
          nf: link('nav', 'feed', ['nav', 'feed']),
          nw: link('nav', 'wgt', ['nav', 'wgt'], { style: 'dashed', label: 'contained' }),
        },
        flows: [
          { route: ['nf'], kind: 'res', rate: 2.0 },
          { route: ['nw'], kind: 'poison', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Accessibility',
      chapter: 'insight',
      title: 'Semantic HTML and WCAG 2.2 are architecture invariants',
      body: [
        'Bolting accessibility on before launch fails every time. Use native <code>&lt;button&gt;</code>, <code>&lt;nav&gt;</code>, and labeled inputs first: they give keyboard and focus for free. You must still set 4.5:1 contrast, 24 px touch targets and dialog focus, then test.',
        'Screen readers consume the DOM tree directly; clean semantics make automation and tests simpler too.',
      ],
      callout: {
        kind: 'tip',
        text: 'Rule #1 of ARIA: never build a div with role="button" when a real button element already gives you Enter, Space, focus, and semantics for free.',
      },
      metrics: { bundleKb: 118, lcp: 1300, inp: 72, errors: 0.2 },
      scene: {
        entities: {
          html: block(-12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'code', label: ['Semantic DOM', 'native elements'] }),
          kb: block(0, -6, { s: 3.4, h: 32, color: 'blue', glyph: 'keyboard', label: ['Keyboard Nav', 'focus + Tab'] }),
          sr: block(0, 6, { s: 3.4, h: 32, color: 'purple', glyph: 'userCheck', label: ['A11y Tree', 'labels + ARIA'] }),
          wc: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'circleCheck', label: ['WCAG 2.2 AA', 'contrast + target'] }),
        },
        links: {
          hk: link('html', 'kb', ['html', 'kb']),
          hs: link('html', 'sr', ['html', 'sr']),
          kw: link('kb', 'wc', ['kb', 'wc']),
          sw: link('sr', 'wc', ['sr', 'wc']),
        },
        flows: [
          { route: ['hk', 'kw'], kind: 'res', rate: 1.5 },
          { route: ['hs', 'sw'], kind: 'ping', rate: 1.5 },
        ],
      },
    },
    {
      short: 'FE observability',
      chapter: 'technique',
      title: 'Correlate frontend Web Vitals and errors with backend traces',
      body: [
        'A green backend 200 dashboard hides broken clients. Ship source-mapped JS error stacks, Web Vitals RUM, and W3C <code>traceparent</code> headers from browser fetch calls straight into OpenTelemetry.',
        'One click connects a slow checkout INP spike to the exact API span causing it.',
      ],
      metrics: { bundleKb: 118, lcp: 1300, inp: 72, errors: 0.1 },
      scene: {
        entities: {
          br: device(-13, 0, { label: 'browser RUM', tags: [{ text: 'traceparent', tone: 'blue' }] }),
          col: block(-1, -5, { s: 3.5, h: 36, color: 'purple', glyph: 'activity', label: ['Error + Vitals', 'source maps'] }),
          api: block(-1, 6, { s: 3.5, h: 36, color: 'blue', glyph: 'server', label: ['Backend Span', 'linked trace'] }),
          ot: block(12, 0, { s: 3.8, h: 44, color: 'green', glyph: 'search', label: ['Unified Trace', 'click → DB'] }),
        },
        links: {
          bc: link('br', 'col', ['br', 'col']),
          ba: link('br', 'api', ['br', 'api'], { label: 'W3C header' }),
          co: link('col', 'ot', ['col', 'ot']),
          ao: link('api', 'ot', ['api', 'ot']),
        },
        flows: [
          { route: ['bc', 'co'], kind: 'ping', rate: 1.4 },
          { route: ['ba', 'ao'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Frontend architecture cheat card',
      body: [
        'Modern frontend engineering is distributed systems inside hostile devices. Put server, UI, and URL state in distinct homes, serve stale-while-revalidate caches, minimize shipped JS via RSC and route splitting, degrade gracefully with boundaries, build WCAG-first, and trace clicks end to end.',
        'Keep the client lean and resilient.',
      ],
      metrics: { bundleKb: 118, lcp: 1300, inp: 72, errors: 0.1 },
      scene: {
        entities: {
          srv: block(-13, 0, { s: 3.3, h: 36, color: 'green', glyph: 'server', label: ['RSC / Edge', 'HTML + cache'] }),
          usr: device(13, 0, { label: 'lean UI ✓' }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -50 }, 'Frontend Systems Playbook', [
            '= **State:** server cache, local UI, shareable URL',
            '= **Ship:** RSC + islands + route split + tree-shaking',
            '# **UX:** SWR, optimistic rollback, error boundaries',
            '! **Quality:** semantic WCAG 2.2 + end-to-end RUM traces',
          ]),
        },
        links: {
          su: link('srv', 'usr', ['srv', 'usr'], { label: 'stream + trace' }),
        },
        flows: [
          { route: ['su'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 14 · Lesson: Mobile Constraints: Battery, Net & Releases
// ---------------------------------------------------------------------------
const mobileSystems = lesson(
  'mobile-systems',
  'Mobile Constraints: Battery, Net & Releases',
  'Design mobile apps and APIs for radio tail power, flaky handoffs, OS memory kills, multi-version clients, and safe staged store rollouts.',
  6,
  'intermediate',
  ['batteryDrain', 'payload', 'screenMs', 'errors'],
  [
    ['req', 'API call'],
    ['write', 'batched sync'],
    ['ping', 'push / flag'],
    ['poison', 'drain / crash'],
    ['res', 'smooth release'],
  ],
  [
    { text: 'Cellular radio tail power & wake batching', step: 1 },
    { text: 'Network handoffs & request cancellation', step: 2 },
    { text: 'Memory kills, cold start & binary size', step: 3 },
    { text: 'Push vs background fetch & mobile BFF APIs', step: 5 },
    { text: 'Multi-version backward compatibility', step: 7 },
    { text: 'Feature flags, kill switches & staged rollouts', step: 8 },
  ],
  [
    {
      short: 'Hostile hardware',
      chapter: 'setup',
      title: 'Desktop assumptions break immediately on phones',
      body: [
        'Phones run on batteries, overheat in pockets, juggle 200 ms cellular RTTs, get killed by the OS without warning, and hold five-year-old builds users refuse to update.',
        'Backend APIs designed for fiber-wired laptops drain batteries and crash mid-tier handsets fast.',
      ],
      metrics: { batteryDrain: 'constant', payload: '2.4 MB', screenMs: 1400, errors: 4.1 },
      scene: {
        entities: {
          ph: device(-13, 0, { label: 'mid-tier phone', tags: [{ text: '2 GB RAM · 35% batt', tone: 'red' }] }),
          cell: block(-1, -6, { s: 3.4, h: 36, color: 'orange', glyph: 'signal', label: ['Cell Radio', '200 ms RTT'], heat: 0.7 }),
          os: block(-1, 6, { s: 3.4, h: 36, color: 'orange', glyph: 'flame', label: ['OS Watchdog', 'thermal + OOM'], heat: 0.8 }),
          srv: block(12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['Desktop API', 'chatty + 2.4 MB'] }),
        },
        links: {
          pc: link('ph', 'cell', ['ph', 'cell']),
          po: link('ph', 'os', ['ph', 'os'], { style: 'dashed' }),
          cs: link('cell', 'srv', ['cell', 'srv'], { fail: 0.25 }),
        },
        flows: [
          { route: ['pc', 'cs'], kind: 'poison', rate: 2.2 },
          { route: ['po'], kind: 'poison', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Radio tail',
      chapter: 'problem',
      title: 'Batch requests so the cellular radio can actually sleep',
      body: [
        'Sending a 1 KB analytics ping wakes the cellular modem to full power, where it stays lit for a 5–15 second <b>tail energy</b> window waiting for more packets. Polling every 30 seconds melts batteries all afternoon.',
        'Batch non-urgent logs, prefetch related data together, and coalesce wakes.',
      ],
      changes: ['+ Batched telemetry queue', '+ Coalesced background wakes'],
      metrics: { batteryDrain: 'batched', payload: '1.9 MB', screenMs: 920, errors: 3.2 },
      scene: {
        entities: {
          bad: block(-12, -6, { s: 3.4, h: 34, color: 'orange', glyph: 'radio', label: ['1 ping / 30s', 'radio stuck HIGH'], heat: 0.85, tags: [{ text: 'tail drain', tone: 'red' }] }),
          q: queue(-12, 6, 4, [1, 0], { label: 'coalesced batch' }),
          mod: block(1, 0, { s: 3.8, h: 42, color: 'green', glyph: 'moon', label: ['Modem Sleeps', '95% idle'], tags: [{ text: '1 wake / batch', tone: 'green' }] }),
          srv: block(13, 0, { s: 3.5, h: 38, color: 'blue', glyph: 'server', label: ['Ingest API', 'compressed'] }),
        },
        links: {
          bm: link('bad', 'mod', ['bad', 'mod'], { style: 'cut', label: 'avoid' }),
          qm: link('q', 'mod', ['q', 'mod'], { label: 'burst' }),
          ms: link('mod', 'srv', ['mod', 'srv']),
        },
        flows: [
          { route: ['bm'], kind: 'poison', rate: 1.5 },
          { route: ['qm', 'ms'], kind: 'write', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Handoffs',
      chapter: 'technique',
      title: 'Survive Wi-Fi ↔ 5G ↔ tunnel drops with cancellation',
      body: [
        'Walking out of a building drops sockets mid-flight during Wi-Fi-to-cellular handoffs. Blindly retrying stacks zombie requests when users swipe back.',
        'Bind requests to screen lifecycles for <b>cancellation</b>, queue writes with an idempotency key each (the server applies it once), use HTTP/3 QUIC migration where available, and apply jittered backoff.',
      ],
      metrics: { batteryDrain: 'batched', payload: '1.6 MB', screenMs: 740, errors: 1.4 },
      scene: {
        entities: {
          wifi: block(-12, -5, { s: 3.3, h: 32, color: 'blue', glyph: 'wifi', label: ['Wi-Fi', 'leaving range'] }),
          five: block(-12, 6, { s: 3.3, h: 32, color: 'green', glyph: 'signal', label: ['5G / QUIC', 'resumed ID'] }),
          mgr: block(1, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'route', label: ['Net Manager', 'cancel + backoff'], tags: [{ text: 'no zombies', tone: 'green' }] }),
          api: block(13, 0, { s: 3.5, h: 38, color: 'green', glyph: 'server', label: ['API Edge', 'idempotent'] }),
        },
        links: {
          wm: link('wifi', 'mgr', ['wifi', 'mgr'], { style: 'cut', label: 'drop' }),
          fm: link('five', 'mgr', ['five', 'mgr'], { label: 'migrate' }),
          ma: link('mgr', 'api', ['mgr', 'api']),
        },
        flows: [
          { route: ['wm'], kind: 'poison', rate: 0.7 },
          { route: ['fm', 'ma'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Memory & boot',
      chapter: 'problem',
      title: 'Respect cold-start budgets and silent OS memory kills',
      body: [
        'iOS and Android terminate background apps ruthlessly whenever RAM runs tight—no shutdown hook, no graceful flush. Save critical UI state continuously to disk.',
        'Keep <b>cold start under 400–800 ms</b> by deferring SDK initializations, lazy-loading screens, and avoiding heavy synchronous disk reads before frame 1.',
      ],
      metrics: { batteryDrain: 'batched', payload: '1.4 MB', screenMs: 420, errors: 1.1 },
      scene: {
        entities: {
          sdks: block(-12, -5, { s: 3.4, h: 36, color: 'orange', glyph: 'boxes', label: ['12 Init SDKs', '1.8s boot stall'], heat: 0.75 }),
          core: block(-12, 6, { s: 3.4, h: 34, color: 'green', glyph: 'zap', label: ['Minimal Boot', 'first frame 420ms'] }),
          ram: block(2, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'cpu', label: ['OS Jetsam/LMK', 'kills fat apps'], tags: [{ text: 'checkpoint state', tone: 'amber' }] }),
          disk: db(13, 0, { r: 1.7, h: 34, glyph: 'database', label: 'Local State' }),
        },
        links: {
          sr: link('sdks', 'ram', ['sdks', 'ram'], { style: 'cut', label: 'OOM kill!' }),
          cr: link('core', 'ram', ['core', 'ram']),
          rd: link('ram', 'disk', ['ram', 'disk'], { label: 'restore' }),
        },
        flows: [
          { route: ['sr'], kind: 'poison', rate: 0.8 },
          { route: ['cr', 'rd'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Size & decode',
      chapter: 'technique',
      title: 'Shrink app binaries and downsample images before decode',
      body: [
        'Every 10 MB of binary bloat cuts emerging-market installs measurably. Use app bundles, strip unused resources/architectures, and guard PRs with binary-size checks.',
        'Remember <b>decoded memory</b>: a 1 MB compressed 4000×3000 JPEG explodes into <b>48 MB of RAM</b> (RGBA). Downsample to target pixel bounds off the UI thread.',
      ],
      metrics: { batteryDrain: 'batched', payload: '480 KB', screenMs: 320, errors: 0.9 },
      scene: {
        entities: {
          jpg: db(-12, 0, { r: 1.7, h: 34, glyph: 'package', label: '1 MB JPEG', tags: [{ text: '48 MB raw RAM!', tone: 'red' }] }),
          dec: block(0, 0, { s: 3.8, h: 42, color: 'green', glyph: 'filter', label: ['Downsampler', 'decode to 360px'], tags: [{ text: 'bg thread', tone: 'green' }] }),
          ui: device(12, 0, { label: '0.5 MB bitmap ✓' }),
        },
        links: {
          jd: link('jpg', 'dec', ['jpg', 'dec']),
          du: link('dec', 'ui', ['dec', 'ui']),
        },
        flows: [
          { route: ['jd'], kind: 'heavy', rate: 1.4 },
          { route: ['du'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Push vs fetch',
      chapter: 'technique',
      title: 'Use push hints instead of aggressive background polling',
      body: [
        'Both OS platforms throttle background timers aggressively to protect users’ batteries. Replace frequent polling with silent <b>APNs / FCM push notifications</b>. Push is only a best-effort hint: also sync when the app opens.',
        'Send only IDs in push payloads—let the app fetch fresh, encrypted content when opened or inside OS-scheduled maintenance windows.',
      ],
      metrics: { batteryDrain: '1/min', payload: '260 KB', screenMs: 280, errors: 0.7 },
      scene: {
        entities: {
          srv: block(-12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'server', label: ['Backend', 'new event'] }),
          push: block(0, -5, { s: 3.5, h: 36, color: 'green', glyph: 'bell', label: ['APNs / FCM', 'tiny hint ID'], tags: [{ text: 'OS-coalesced', tone: 'green' }] }),
          poll: block(0, 6, { s: 3.5, h: 34, color: 'orange', glyph: 'clock', label: ['Polling Loop', 'throttled by OS'] }),
          ph: device(12, 0, { label: 'fetch on open' }),
        },
        links: {
          sp: link('srv', 'push', ['srv', 'push']),
          pp: link('push', 'ph', ['push', 'ph'], { label: 'hint' }),
          lo: link('poll', 'ph', ['poll', 'ph'], { style: 'cut', label: 'killed' }),
        },
        flows: [
          { route: ['sp', 'pp'], kind: 'ping', rate: 1.6, tag: 'PUSH' },
          { route: ['lo'], kind: 'poison', rate: 0.6 },
        ],
      },
    },
    {
      short: 'Mobile BFF',
      chapter: 'solution',
      title: 'Shape compact payloads with a mobile BFF and cursor paging',
      body: [
        'Forcing a phone to stitch six microservice REST calls over cellular triples latency and drains battery. A <span class="term">Backend for Frontend (BFF)</span> aggregates exactly what one screen needs.',
        'Add Brotli/gzip compression, sparse fieldsets, ETag caching, and <b>cursor pagination</b> so infinite lists stay tiny and deterministic.',
      ],
      changes: ['+ Aggregated mobile BFF', '+ Brotli + cursor pagination'],
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 185, errors: 0.4 },
      scene: {
        entities: {
          ph: device(-13, 0, { label: '1 round trip' }),
          bff: block(-1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'layers', label: ['Mobile BFF', 'Brotli + cursor'], tags: [{ text: '48 KB screen', tone: 'green' }] }),
          s1: block(12, -9, { s: 3.1, h: 30, color: 'blue', glyph: 'user', label: ['Profile'] }),
          s2: block(12, 0, { s: 3.1, h: 30, color: 'blue', glyph: 'listOrdered', label: ['Feed'] }),
          s3: block(12, 9, { s: 3.1, h: 30, color: 'blue', glyph: 'bell', label: ['Badges'] }),
        },
        links: {
          pb: link('ph', 'bff', ['ph', 'bff'], { label: '1× GET' }),
          b1: link('bff', 's1', ['bff', 's1']),
          b2: link('bff', 's2', ['bff', 's2']),
          b3: link('bff', 's3', ['bff', 's3']),
        },
        flows: [
          { route: ['pb'], kind: 'req', rate: 1.8 },
          { fanout: true, routes: [{ path: ['b1'] }, { path: ['b2'] }, { path: ['b3'] }], kind: 'res', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Multi-version API',
      chapter: 'tradeoff',
      title: 'Design APIs for years of old clients you cannot force-upgrade',
      body: [
        'On the web, one deploy updates everyone. On mobile, <b>v2.1, v2.9, and v3.4</b> hit your API simultaneously for months because app stores cache reviews and users turn off auto-update.',
        'Treat APIs as additive-only: never rename or delete fields, tolerate unknown enums, and track client version headers to sunset safely.',
      ],
      callout: {
        kind: 'warn',
        text: 'One “harmless” JSON field rename breaks checkout on 14% of active phones—and a fix inside the app waits for store review.',
      },
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 185, errors: 0.4 },
      scene: {
        entities: {
          v1: device(-13, -9, { label: 'app v2.1 (14%)' }),
          v2: device(-13, 0, { label: 'app v2.9 (38%)' }),
          v3: device(-13, 9, { label: 'app v3.4 (48%)' }),
          api: block(3, 0, { s: 4.1, h: 48, color: 'purple', glyph: 'gitBranch', label: ['Additive API', 'X-App-Version'], tags: [{ text: 'expand-contract', tone: 'green' }] }),
          db: db(14, 0, { r: 1.7, h: 36, glyph: 'database', label: 'Core Data' }),
        },
        links: {
          l1: link('v1', 'api', ['v1', 'api']),
          l2: link('v2', 'api', ['v2', 'api']),
          l3: link('v3', 'api', ['v3', 'api']),
          ad: link('api', 'db', ['api', 'db']),
        },
        flows: [
          { route: ['l1', 'ad'], kind: 'req', rate: 1.0 },
          { route: ['l2', 'ad'], kind: 'req', rate: 1.4 },
          { route: ['l3', 'ad'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Flags & kills',
      chapter: 'solution',
      title: 'Decouple deploys from releases with flags and kill switches',
      body: [
        'Because you cannot roll back installed phone binaries in one minute, wrap risky flows in <b>remote feature flags</b> and server-driven <b>kill switches</b> backed by cached safe defaults.',
        'When a new SDK spikes crashes at 2 AM, flip one config off remotely in seconds—bypassing store review.',
      ],
      changes: ['+ Cached remote flag defaults', '+ Instant kill switch per risky flow'],
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 185, errors: 0.2 },
      scene: {
        entities: {
          cfg: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'toggle', label: ['Flag Config', 'kill switch: OFF'], tags: [{ text: '30s propagation', tone: 'green' }] }),
          ph1: device(2, -6, { label: 'new checkout off' }),
          ph2: device(2, 6, { label: 'safe legacy path' }),
          mon: block(13, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'heartPulse', label: ['Alerts', 'instant recovery'] }),
        },
        links: {
          c1: link('cfg', 'ph1', ['cfg', 'ph1'], { label: 'disable' }),
          c2: link('cfg', 'ph2', ['cfg', 'ph2'], { label: 'fallback' }),
          pm: link('ph2', 'mon', ['ph2', 'mon']),
        },
        flows: [
          { route: ['c1'], kind: 'ping', rate: 1.4 },
          { route: ['c2', 'pm'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Staged rollout',
      chapter: 'technique',
      title: 'Roll out 1% → 10% → 50% → 100% gated on crash-free rate',
      body: [
        'Never push 100% of users onto a fresh binary on Monday morning. Advance phased store releases only while <b>crash-free sessions stay ≥ 99.8%</b>, ANRs hold flat, and cold-start latency passes guardrails.',
        'Keep a minimum-supported-version prompt solely for critical security advisories.',
      ],
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 185, errors: 0.2 },
      scene: {
        entities: {
          s1: block(-14, 0, { s: 3.1, h: 28, color: 'yellow', glyph: 'flag', label: ['1%', 'day 1'] }),
          s2: block(-5, 0, { s: 3.1, h: 34, color: 'blue', glyph: 'flag', label: ['10%', '99.8% OK'] }),
          s3: block(4, 0, { s: 3.1, h: 42, color: 'purple', glyph: 'flag', label: ['50%', 'ANR flat'] }),
          s4: block(13, 0, { s: 3.1, h: 50, color: 'green', glyph: 'rocket', label: ['100%', 'full release'], tags: [{ text: 'haltable', tone: 'green' }] }),
          rollPipe: panel({ x: 0, y: 0, z: 0, dx: -176, dy: -314 }, 'Staged Store Rollout Gates', [], {
            icon: 'rocket',
            chart: 'pipeline',
            stages: [
              { label: 'Day 1', value: '1%', sub: 'smoke check', tone: 'amber' },
              { label: 'Day 3', value: '10%', sub: '99.8% crash-free', tone: 'blue' },
              { label: 'Day 5', value: '50%', sub: 'ANR flat', tone: 'violet' },
              { label: 'Day 7', value: '100%', sub: 'GA release', tone: 'green' },
            ],
            note: 'Halt instantly if crash-free drops below 99.8%',
          }),
        },
        links: {
          a: link('s1', 's2', ['s1', 's2']),
          b: link('s2', 's3', ['s2', 's3']),
          c: link('s3', 's4', ['s3', 's4']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Low-end QA',
      chapter: 'insight',
      title: 'Profile on cheap three-year-old Android hardware',
      body: [
        'Flagship phones hide frame drops, slow SQLite scans, and excessive GC pauses completely. Keep one budget Android device on every desk running with throttled 3G/4G profiles.',
        'Fixing jank on a $180 phone guarantees an effortless experience on every flagship in the field.',
      ],
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 180, errors: 0.1 },
      scene: {
        entities: {
          pro: device(-12, -5, { label: 'flagship (hides bugs)' }),
          low: device(-12, 6, { label: 'budget 2GB RAM', tags: [{ text: 'truth profiler', tone: 'green' }] }),
          prf: block(2, 0, { s: 3.8, h: 42, color: 'green', glyph: 'gauge', label: ['CI Benchmarks', 'cold start + RAM'] }),
          all: crowd(10, 15, -6, 6, 7, 'happy fleet'),
        },
        links: {
          lp: link('low', 'prf', ['low', 'prf']),
          pa: link('prf', 'all', ['prf', 'all']),
          pp: link('pro', 'prf', ['pro', 'prf'], { style: 'dashed' }),
        },
        flows: [
          { route: ['lp', 'pa'], kind: 'res', rate: 2.0 },
          { route: ['pp'], kind: 'ping', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Mobile systems cheat card',
      body: [
        'Build for the worst phone on the weakest tower: batch wakes past radio tail power, cancel stale handoffs, budget cold start and decoded bitmap RAM, use push hints over polling, aggregate via a BFF, keep APIs additive for old builds, and ship through kill switches and staged rollouts.',
        'Mobile releases are slow—design escape hatches upfront.',
      ],
      metrics: { batteryDrain: 'low', payload: '48 KB', screenMs: 180, errors: 0.1 },
      scene: {
        entities: {
          ph: device(-13, 0, { label: 'resilient app' }),
          bff: block(13, 0, { s: 3.4, h: 38, color: 'green', glyph: 'server', label: ['Additive BFF', 'v1..v3 OK'] }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -50 }, 'Mobile Constraints Playbook', [
            '= **Power & Net:** batch radio wakes, cancel on leave, push hints',
            '= **Device:** 400ms cold start, downsample bitmaps, persist state',
            '# **API:** compact BFF, Brotli, cursor paging, additive-only',
            '! **Release:** remote kill switches + 1%→100% staged rollouts',
          ]),
        },
        links: {
          pb: link('ph', 'bff', ['ph', 'bff'], { heads: 'both', label: '48 KB compressed' }),
        },
        flows: [
          { route: ['pb'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Module 14 · Lesson: Offline-First & Local-First Sync
// ---------------------------------------------------------------------------
const localFirstSync = lesson(
  'local-first-sync',
  'Offline-First & Local-First Sync',
  'Replace spinner-driven apps with instant on-device reads, durable write outboxes, CRDT convergence, HLC ordering, and encrypted sync.',
  6,
  'intermediate',
  ['offlineSync', 'mergeConflicts', 'syncMs', 'p95'],
  [
    ['req', 'local read/write'],
    ['write', 'outbox / delta'],
    ['ping', 'HLC / heartbeat'],
    ['poison', 'conflict / loss'],
    ['res', 'converged'],
  ],
  [
    { text: 'Seven principles of local-first software', step: 1 },
    { text: 'On-device SQLite/OPFS & mutation outbox', step: 2 },
    { text: 'Cursor delta pull & idempotent push', step: 4 },
    { text: 'Why LWW clocks silently destroy edits', step: 5 },
    { text: 'CRDTs: LWW-Set, Counters & RGA', step: 6 },
    { text: 'HLC, compaction, migrations & E2EE', step: 7 },
  ],
  [
    {
      short: 'Spinner trap',
      chapter: 'problem',
      title: 'Cloud-only apps turn every click into a network wait',
      body: [
        'Traditional SaaS apps treat the server database as the sole copy: edit a title, show a spinner, pray the tunnel doesn’t drop your Wi-Fi. One hiccup wipes work mid-sentence.',
        'Users expect <b>instant local feedback</b> and seamless continuity—online, flaky, or completely airborne.',
      ],
      metrics: { offlineSync: 'broken', mergeConflicts: '14 edits', syncMs: 480, p95: 890 },
      scene: {
        entities: {
          ph: device(-13, 0, { label: 'plane mode', tags: [{ text: 'spinner stuck', tone: 'red' }] }),
          gap: block(-1, 0, { s: 3.4, h: 32, color: 'orange', glyph: 'unplug', label: ['No Signal', 'blocked!'], heat: 0.85 }),
          srv: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Cloud Only' }),
        },
        links: {
          pg: link('ph', 'gap', ['ph', 'gap'], { style: 'cut', label: 'timeout' }),
          gs: link('gap', 'srv', ['gap', 'srv'], { style: 'cut' }),
        },
        flows: [
          { route: ['pg'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: '7 principles',
      chapter: 'insight',
      title: 'The seven ideals of local-first software',
      body: [
        'Ink & Switch’s landmark essay flips the architecture: primary data lives <b>on your device</b>, while the cloud acts as a sync relay and backup. Result: fast, multi-device, works offline, collaborative, long-lived, private, and user-owned.',
        'Zero spinners for ordinary reads and edits.',
      ],
      callout: {
        kind: 'insight',
        text: 'Even with blazing fiber internet, reading a local database (~1 ms) beats a cross-region round trip (~80–200 ms) by two orders of magnitude.',
      },
      metrics: { offlineSync: 'local', mergeConflicts: '0', syncMs: 120, p95: 12 },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'zap', label: ['Local UI', '< 1 ms read'], tags: [{ text: 'never blocks', tone: 'green' }] }),
          ldb: db(0, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Local Truth', tags: [{ text: 'works offline', tone: 'green' }] }),
          cld: block(12, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'refresh', label: ['Sync Relay', 'backup + peers'] }),
        },
        links: {
          al: link('app', 'ldb', ['app', 'ldb'], { heads: 'both', label: '1 ms' }),
          lc: link('ldb', 'cld', ['ldb', 'cld'], { style: 'dashed', heads: 'both', label: 'async sync' }),
        },
        flows: [
          { route: ['al'], kind: 'res', rate: 2.6, bounce: true },
          { route: ['lc'], kind: 'write', rate: 1.2, bounce: true },
        ],
      },
    },
    {
      short: 'Local DB',
      chapter: 'technique',
      title: 'Choose durable on-device storage: SQLite, OPFS, or IndexedDB',
      body: [
        'On mobile and desktop, embedded <b>SQLite</b> gives full ACID transactions, indexes, and reactive queries. On the web, WASM SQLite backed by <span class="term">OPFS</span> (Origin Private File System) outpaces legacy IndexedDB dramatically for large structured datasets.',
        'Treat the client DB as a real engine with indexes and journaling.',
      ],
      metrics: { offlineSync: 'local', mergeConflicts: '0', syncMs: 120, p95: 8 },
      scene: {
        entities: {
          mob: device(-12, -6, { label: 'iOS / Android' }),
          web: block(-12, 6, { s: 3.4, h: 34, color: 'purple', glyph: 'window', label: ['Web Tab', 'WASM worker'] }),
          sql: db(2, -6, { r: 1.8, h: 36, glyph: 'database', label: 'Native SQLite', tags: [{ text: 'WAL mode', tone: 'green' }] }),
          opfs: db(2, 6, { r: 1.8, h: 36, glyph: 'package', label: 'OPFS + SQLite', tags: [{ text: 'fast sync I/O', tone: 'green' }] }),
          ui: block(13, 0, { s: 3.5, h: 38, color: 'green', glyph: 'zap', label: ['Live Queries', 'auto re-render'] }),
        },
        links: {
          ms: link('mob', 'sql', ['mob', 'sql']),
          wo: link('web', 'opfs', ['web', 'opfs']),
          su: link('sql', 'ui', ['sql', 'ui']),
          ou: link('opfs', 'ui', ['opfs', 'ui']),
        },
        flows: [
          { route: ['ms', 'su'], kind: 'res', rate: 2.0 },
          { route: ['wo', 'ou'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Write outbox',
      chapter: 'technique',
      title: 'Record every local mutation in a durable outbox queue',
      body: [
        'When the user edits a task offline, update the local table <em>and</em> append a typed mutation with a unique <code>client_op_id</code> inside the <b>same SQLite transaction</b>.',
        'That durable outbox survives crashes, restarts, and week-long flights—draining strictly in order once connectivity returns.',
      ],
      changes: ['+ Atomic local write + outbox row', '+ Durable client_op_id UUIDs'],
      metrics: { offlineSync: 'queued', mergeConflicts: '0', syncMs: 110, p95: 8 },
      scene: {
        entities: {
          ed: device(-13, 0, { label: 'edit offline' }),
          tx: block(-2, 0, { s: 3.8, h: 44, color: 'green', glyph: 'lock', label: ['1 ACID Tx', 'state + outbox'], tags: [{ text: 'crash safe', tone: 'green' }] }),
          tbl: db(11, -6, { r: 1.7, h: 34, glyph: 'database', label: 'Local Tables' }),
          ob: queue(10, 6, 4, [1, 0], { label: 'outbox queue' }),
        },
        links: {
          et: link('ed', 'tx', ['ed', 'tx']),
          tl: link('tx', 'tbl', ['tx', 'tbl']),
          to: link('tx', 'ob', ['tx', 'ob']),
        },
        flows: [
          { route: ['et'], kind: 'req', rate: 1.8 },
          { fanout: true, routes: [{ path: ['tl'] }, { path: ['to'] }], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Delta sync',
      chapter: 'solution',
      title: 'Sync cleanly with cursor delta pulls and idempotent pushes',
      body: [
        'On reconnect, push queued outbox mutations with their <code>op_id</code> so the server deduplicates retries safely (<b>idempotent push</b>). Then request <code>GET /changes?since=cursor</code> to pull only newer deltas from peers.',
        'Persist the returned cursor atomically alongside applied changes so interrupted pulls resume cleanly.',
      ],
      metrics: { offlineSync: 'instant', mergeConflicts: '0', syncMs: 65, p95: 8 },
      scene: {
        entities: {
          ob: queue(-13, -4, 4, [1, 0], { label: 'outbox push' }),
          cur: db(-13, 6, { r: 1.5, h: 30, glyph: 'bookmark', label: 'cursor: 482' }),
          srv: block(2, 0, { s: 4.0, h: 46, color: 'blue', glyph: 'server', label: ['Sync Server', 'dedupe by op_id'], tags: [{ text: 'delta log', tone: 'green' }] }),
          p2: device(13, 0, { label: 'peer device' }),
          seqCard: panel({ x: 0, y: 0, z: 0, dx: -158, dy: -423 }, 'Delta Push / Pull Handshake', [], {
            icon: 'refresh',
            chart: 'seq',
            actors: ['Device', 'Sync Srv', 'Peer'],
            messages: [
              { from: 0, to: 1, label: 'push op_id', tone: 'amber' },
              { from: 1, to: 0, label: '200 deduped', tone: 'green', dashed: true },
              { from: 0, to: 1, label: 'GET ?since=482', tone: 'blue' },
              { from: 1, to: 0, label: 'deltas 483..490', tone: 'green', dashed: true },
              { from: 1, to: 2, label: 'fanout delta', tone: 'violet' },
            ],
          }),
        },
        links: {
          os: link('ob', 'srv', ['ob', 'srv'], { label: 'push idemp.' }),
          sc: link('srv', 'cur', ['srv', 'cur'], { style: 'dashed', label: 'pull >482' }),
          sp: link('srv', 'p2', ['srv', 'p2'], { label: 'fanout' }),
        },
        flows: [
          { route: ['os'], kind: 'write', rate: 1.6, tag: 'SYNC' },
          { route: ['sc'], kind: 'ping', rate: 1.2 },
          { route: ['sp'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'LWW trap',
      chapter: 'problem',
      title: 'Last-Write-Wins silently erases offline edits and skews on clocks',
      body: [
        'The simplest conflict rule—keep whichever timestamp is newer—breaks twice. First, a phone clock set ten minutes fast overwrites everyone forever. Second, editing offline notes on two devices discards one entire document silently.',
        'Naive LWW feels simple until a customer loses a week of field edits.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never trust raw client wall clocks (Date.now) to order distributed writes. Users change time zones, NTP jumps, and laptops drift.',
      },
      metrics: { offlineSync: 'lost', mergeConflicts: '14 edits', syncMs: 75, p95: 8 },
      scene: {
        entities: {
          a: device(-12, -5, { label: 'laptop (10:02)', tags: [{ text: 'clock +5m fast', tone: 'red' }] }),
          b: device(-12, 6, { label: 'phone (09:59)', tags: [{ text: 'edited 20 lines', tone: 'amber' }] }),
          srv: block(2, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'clock', label: ['Naive LWW', 'max(wallClock)'], heat: 0.85 }),
          lost: block(13, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'skull', label: ['Phone Edit', 'silently gone!'], tags: [{ text: 'data loss', tone: 'red' }] }),
        },
        links: {
          as: link('a', 'srv', ['a', 'srv'], { label: 'wins falsely' }),
          bs: link('b', 'srv', ['b', 'srv'], { style: 'cut', label: 'dropped!' }),
          sl: link('srv', 'lost', ['srv', 'lost'], { style: 'cut' }),
        },
        flows: [
          { route: ['as'], kind: 'write', rate: 1.4 },
          { route: ['bs', 'sl'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: 'CRDTs',
      chapter: 'solution',
      title: 'Subtopic: CRDTs (LWW-Element-Set, Counters & RGA)',
      body: [
        'In Martin Kleppmann’s talks, <span class="term">CRDTs</span> guarantee peers converge identically with zero central lock whenever merges are <b>commutative, associative, and idempotent</b>.',
        'Pick per structure: <b>PN-Counters</b> sum per-actor increments; <b>LWW-Element-Set</b> keeps the latest add or remove by time; <b>RGA</b> orders concurrent characters in collaborative text without clobbering.',
      ],
      changes: ['+ Lock-free mathematical convergence', '+ Structure-matched CRDT types'],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 65, p95: 8 },
      scene: {
        entities: {
          p1: device(-13, -5, { label: 'Alice offline' }),
          p2: device(-13, 6, { label: 'Bob offline' }),
          set: block(1, -9, { s: 3.6, h: 32, color: 'purple', glyph: 'boxes', label: ['LWW-Element-Set', 'tags / members'] }),
          cnt: block(1, 0, { s: 3.6, h: 32, color: 'blue', glyph: 'sigma', label: ['PN-Counter', 'likes / votes'] }),
          rga: block(1, 9, { s: 3.6, h: 32, color: 'green', glyph: 'code', label: ['RGA Sequence', 'collab text'] }),
          ok: block(13, 0, { s: 3.5, h: 42, color: 'green', glyph: 'merge', label: ['Same State', 'A⊕B = B⊕A'], tags: [{ text: '0 lost edits', tone: 'green' }] }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -148, dy: -439 }, 'Naive LWW vs CRDT', [], {
            icon: 'merge',
            chart: 'matrix',
            cols: ['Naive LWW', 'CRDT'],
            rows: [
              { label: 'Offline', cells: [{ text: 'drops edits', tone: 'bad' }, { text: 'auto-merges', tone: 'good' }] },
              { label: 'Clock skew', cells: [{ text: 'corrupts', tone: 'bad' }, { text: 'HLC safe', tone: 'good' }] },
              { label: 'Metadata', cells: [{ text: 'tiny (ts)', tone: 'good' }, { text: 'tombstones', tone: 'warn' }] },
              { label: 'Best for', cells: [{ text: 'single field', tone: 'info' }, { text: 'docs / sets', tone: 'good' }] },
            ],
          }),
        },
        links: {
          a1: link('p1', 'set', ['p1', 'set']),
          a2: link('p1', 'cnt', ['p1', 'cnt']),
          b1: link('p2', 'cnt', ['p2', 'cnt']),
          b2: link('p2', 'rga', ['p2', 'rga']),
          o1: link('set', 'ok', ['set', 'ok']),
          o2: link('cnt', 'ok', ['cnt', 'ok']),
          o3: link('rga', 'ok', ['rga', 'ok']),
        },
        flows: [
          { route: ['a1', 'o1'], kind: 'write', rate: 1.2 },
          { route: ['a2', 'o2'], kind: 'res', rate: 1.4 },
          { route: ['b1', 'o2'], kind: 'res', rate: 1.4 },
          { route: ['b2', 'o3'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'HLC clocks',
      chapter: 'technique',
      title: 'Keep cause before effect with Hybrid Logical Clocks',
      body: [
        '<span class="term">Hybrid Logical Clocks (HLC)</span> pack three fields: <code>(physical_ms, logical_counter, node_id)</code>. They stay close to real wall time for human readability and keep cause before effect. They do not judge which concurrent edit is right: the server must reject clocks far in the future.',
        'The node ID breaks exact ties deterministically across every device worldwide.',
      ],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 60, p95: 8 },
      scene: {
        entities: {
          n1: block(-12, -5, { s: 3.5, h: 34, color: 'blue', glyph: 'clock', label: ['Node A', '(1000, 0, A)'] }),
          n2: block(-12, 6, { s: 3.5, h: 34, color: 'purple', glyph: 'clock', label: ['Node B', '(1000, 1, B)'] }),
          hlc: block(2, 0, { s: 4.0, h: 44, color: 'green', glyph: 'listOrdered', label: ['HLC Merge', 'max(pt,wall), ctr++'], tags: [{ text: 'causal order', tone: 'green' }] }),
          log: db(13, 0, { r: 1.8, h: 38, glyph: 'scroll', label: 'Ordered Delta' }),
        },
        links: {
          l1: link('n1', 'hlc', ['n1', 'hlc']),
          l2: link('n2', 'hlc', ['n2', 'hlc']),
          hl: link('hlc', 'log', ['hlc', 'log']),
        },
        flows: [
          { route: ['l1'], kind: 'ping', rate: 1.4 },
          { route: ['l2'], kind: 'ping', rate: 1.4 },
          { route: ['hl'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Compaction',
      chapter: 'tradeoff',
      title: 'Tame tombstone bloat with snapshot compaction',
      body: [
        'In CRDTs, deleted items cannot simply vanish immediately—otherwise a sleeping device reconnects and resurrects them. Deletes leave behind tiny <b>tombstones</b>, and operation histories grow forever.',
        'Periodically compact old ops into immutable snapshots, garbage-collecting tombstones once all peers pass the checkpoint.',
      ],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 55, p95: 7 },
      scene: {
        entities: {
          ops: queue(-13, 0, 7, [1, 0], { label: '100k ops + tombs' }),
          cmp: block(-1, 0, { s: 3.9, h: 44, color: 'purple', glyph: 'package', label: ['Compactor', 'snapshot + GC'], tags: [{ text: 'safe horizon', tone: 'amber' }] }),
          snp: db(12, 0, { r: 1.8, h: 36, glyph: 'packageCheck', label: 'Compact Snapshot', tags: [{ text: '42 KB fast load', tone: 'green' }] }),
        },
        links: {
          oc: link('ops', 'cmp', ['ops', 'cmp']),
          cs: link('cmp', 'snp', ['cmp', 'snp']),
        },
        flows: [
          { route: ['oc'], kind: 'heavy', rate: 1.3 },
          { route: ['cs'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Migrations & E2EE',
      chapter: 'technique',
      title: 'Plan local schema migrations and optional E2EE sync',
      body: [
        'Old laptops may open your app after missing five releases—keep client SQLite migrations linear, additive, and thoroughly tested across stale versions.',
        'Bonus of local-first: since servers never need to query plaintext, clients can encrypt deltas with <b>user-held keys (E2EE)</b> so the relay sees opaque blobs only.',
      ],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 55, p95: 7 },
      scene: {
        entities: {
          old: db(-12, -5, { r: 1.6, h: 32, glyph: 'database', label: 'Schema v1 → v5' }),
          key: block(-12, 6, { s: 3.3, h: 32, color: 'green', glyph: 'key', label: ['Device Key', 'AES-GCM E2EE'] }),
          enc: block(1, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'lock', label: ['Ciphertext Delta', 'server blind'], tags: [{ text: 'zero-knowledge', tone: 'green' }] }),
          rel: db(13, 0, { r: 1.8, h: 38, glyph: 'shield', label: 'Blind Relay' }),
        },
        links: {
          oe: link('old', 'enc', ['old', 'enc'], { label: 'migrate' }),
          ke: link('key', 'enc', ['key', 'enc'], { label: 'seal' }),
          er: link('enc', 'rel', ['enc', 'rel'], { label: 'opaque blob' }),
        },
        flows: [
          { route: ['oe'], kind: 'write', rate: 1.2 },
          { route: ['ke'], kind: 'ping', rate: 1.0 },
          { route: ['er'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Test partitions',
      chapter: 'technique',
      title: 'Fuzz network partitions and multi-device edits in CI',
      body: [
        'Manual airplane-mode toggling misses subtle reordering bugs. Spin up two virtual clients against a chaos proxy that delays, duplicates, drops, and reorders sync messages—then assert byte-identical convergence after reconnecting.',
        'Property-based tests catch CRDT and outbox bugs long before users hit them.',
      ],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 55, p95: 7 },
      scene: {
        entities: {
          c1: device(-13, -5, { label: 'virtual peer A' }),
          c2: device(-13, 6, { label: 'virtual peer B' }),
          prx: block(0, 0, { s: 3.8, h: 44, color: 'orange', glyph: 'split', label: ['Chaos Proxy', 'drop / dup / reorder'], tags: [{ text: 'seeded fuzz', tone: 'amber' }] }),
          ok: block(12, 0, { s: 3.6, h: 40, color: 'green', glyph: 'circleCheck', label: ['Assert Equal', 'hash(A) == hash(B)'], tags: [{ text: 'CI green ✓', tone: 'green' }] }),
        },
        links: {
          l1: link('c1', 'prx', ['c1', 'prx']),
          l2: link('c2', 'prx', ['c2', 'prx']),
          po: link('prx', 'ok', ['prx', 'ok']),
        },
        flows: [
          { route: ['l1'], kind: 'poison', rate: 1.2 },
          { route: ['l2'], kind: 'write', rate: 1.2 },
          { route: ['po'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Offline-first & local-first sync cheat card',
      body: [
        'Put truth closest to the user: read/write local SQLite/OPFS instantly, queue mutations atomically in an outbox, sync with idempotent pushes and cursor deltas, merge offline concurrency via CRDTs and HLCs, compact tombstones, plan additive migrations with E2EE, and fuzz partitions in CI.',
        'Zero spinners. Zero lost edits.',
      ],
      metrics: { offlineSync: 'merged', mergeConflicts: '0', syncMs: 55, p95: 7 },
      scene: {
        entities: {
          d1: device(-13, 0, { label: 'local < 1ms' }),
          d2: device(13, 0, { label: 'converged peer' }),
          card: panel({ x: 0, y: 0, dx: -115, dy: -50 }, 'Local-First Sync Playbook', [
            '= **Store:** SQLite / OPFS + atomic mutation outbox',
            '= **Sync:** idempotent push + cursor delta pull',
            '# **Merge:** CRDTs (LWW-Set, Counter, RGA) + HLC clocks',
            '! **Harden:** snapshot GC, migrations, E2EE, partition fuzz',
          ]),
        },
        links: {
          dd: link('d1', 'd2', ['d1', 'd2'], { heads: 'both', label: 'A⊕B = B⊕A' }),
        },
        flows: [
          { route: ['dd'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
  ],
);

export const CLIENT_LESSONS = {
  'browser-rendering': browserRendering,
  'frontend-architecture': frontendArchitecture,
  'mobile-systems': mobileSystems,
  'local-first-sync': localFirstSync,
};
