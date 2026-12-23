import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ---------------------------------------------------------------------------
// Module 14 · Lesson: Browser Pipeline & Core Web Vitals
// ---------------------------------------------------------------------------
const browserRendering = lesson(
  'browser-rendering',
  'Browser Pipeline & Core Web Vitals',
  "Follow a web page from the server to the screen, and find what makes it slow or jumpy.",
  6,
  "beginner",
  ['lcp', 'inp', 'cls', 'bundleKb'],
  [
    ['req', 'bytes / parse'],
    ['write', 'render work'],
    ['ping', 'RUM signal'],
    ['poison', 'jank / shift'],
    ['res', '60 fps frame'],
  ],
  [
    { text: "How bytes from the server become pixels", step: 0 },
    { text: "The difference between sizing, drawing and moving things", step: 2 },
    { text: "Why long JavaScript tasks freeze clicks and scrolling", step: 3 },
    { text: "How to improve load speed, click response and page jumps", step: 4 },
    { text: "How to stop repeated sizing and send smaller images", step: 7 },
    { text: "How to measure real users and keep motion smooth", step: 9 },
  ],
  [
    {
      short: 'Bytes to pixels',
      chapter: 'setup',
      title: "The page stays blank while files load",
      body: ["Alice opens an online shop on her phone. For a long moment, she sees a white screen.", "The server sends HTML, and the browser reads it piece by piece. Some style files and scripts in the <code>&lt;head&gt;</code> make the browser wait. Fewer of these blocking files means that Alice sees content sooner."], callout: { kind: 'tip', text: "Ilya Grigorik's book High Performance Browser Networking explains this path in detail." },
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
      title: "The browser builds two trees and joins them",
      body: ["The browser needs to know what to show and how it looks. From HTML it builds a tree of elements, the <b>DOM</b>. From CSS it builds a tree of styles, the <b>CSSOM</b>.", "It joins them into the <span class=\"term\">Render Tree</span>, which holds only visible things. Load unimportant styles later, and remove unused ones."],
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
      title: "Moving a layer is much cheaper than resizing",
      body: ["The shop slides a menu onto the screen. Some ways of doing this stutter. Why?", "<b>Layout</b> calculates the size and place of each box, which is expensive. <b>Paint</b> fills in the pixels, which costs less. <b>Composite</b> moves or fades layers that are already painted, on the graphics chip. It is nearly free."],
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
      title: "A long task freezes the page",
      body: ["Alice taps \"Add to cart\" and nothing happens. A script is busy. JavaScript, styles, layout and paint all share <b>one main thread</b>.", "A task longer than <b>50 ms</b> makes input wait. For 60 frames per second, each frame has only 16.6 ms. A task over 50 ms is called a <span class=\"term\">long task</span>."],
      callout: {
        kind: 'warn',
        text: "One task of 400 ms freezes the whole tab. Clicks wait until it ends.",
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
      title: "Show the main content early",
      body: ["The big product photo appears late, so the page feels slow. The time until the largest content shows is called <span class=\"term\">Largest Contentful Paint</span>, or LCP. Good is <b>2.5 s or less</b> for 75% of visits.", "Put the main content into the HTML on the server. Ask the browser to load the main image first, with <code>fetchpriority=\"high\"</code>. Do not load it lazily."],
      changes: ["+ SSR hero HTML","+ Preload + fetchpriority=high"],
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
      title: "Answer each tap quickly",
      body: ["Alice taps a filter, and the screen changes much later. The time from an action to the next screen update is called <span class=\"term\">Interaction to Next Paint</span>, or INP. Good is <b>200 ms or less</b>.", "Show a response first. Do less urgent work later, in small pieces. Between heavy steps, give control back to the browser with <code>scheduler.yield()</code>."],
      changes: ["+ Yield long tasks via scheduler.yield","+ Defer non-urgent updates"],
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
      title: "Keep space free so nothing jumps",
      body: ["Alice is about to tap \"Buy\". An image loads above it, the button moves, and she taps the wrong thing. This movement is scored as <span class=\"term\">Cumulative Layout Shift</span>, or CLS. Good is <b>0.1 or less</b>.", "Give each image a <code>width</code> and <code>height</code>, or an <code>aspect-ratio</code>. Reserve space for ads and banners. Pick a backup font with a similar size."],
      changes: ["+ Explicit aspect-ratio slots","+ Metric-matched font fallback"],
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
      title: "Do not mix reads and writes in loops",
      body: ["A loop moves a list of cards. In each turn it changes a style, then asks for a height: <code>el.style.top = ...; h = el.offsetHeight;</code>.", "To answer, the browser must calculate the layout at once, every time. This is called <b>layout thrashing</b>. Read all values first, then write all changes, or write inside <code>requestAnimationFrame</code>."],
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
      title: "Send each screen an image that fits",
      body: ["The shop sends a photo 4000 pixels wide to a phone that is 390 pixels wide. This wastes data, memory and time.", "Use a newer image format, <b>AVIF</b> or <b>WebP</b>. Offer several sizes with <code>srcset</code>, so the browser picks one. Load images further down only when needed. Serve them from a server close to the user."],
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
      title: "Measure real users, not only your laptop",
      body: ["A speed test on your fast laptop gives a great score. Customers use average phones on crowded trains.", "A lab tool such as <b>Lighthouse</b> catches clear problems early. Also collect numbers from real visits, which is called <span class=\"term\">Real User Monitoring</span>. Judge by the value that 75% of visits reach or beat."],
      callout: {
        kind: 'insight',
        text: "A Lighthouse score of 100 does not prove that real users are happy.",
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
      title: "Animate only position, scale and fade",
      body: ["An animation that changes <code>top</code>, <code>left</code>, <code>width</code> or <code>box-shadow</code> makes the browser redo layout or paint in each frame.", "Animate only <code>transform</code> and <code>opacity</code>. The graphics chip can do these without the main thread. The hint <code>will-change</code> puts an element on its own layer. Use it rarely, because layers use memory."],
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
      title: "Remember this",
      body: ["<ul><li><b>Show content early.</b> Remove blocking files, and give the main image priority.</li><li><b>Keep the main thread free.</b> Split long tasks and do not mix reads with writes.</li><li><b>Keep the page still and smooth.</b> Reserve space, and animate only transform and opacity.</li></ul>", "Use these for every public web page. Measure real users first, so that you fix what they really feel."],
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
  "Decide where each piece of data lives in a web app, and keep it fast when things fail.",
  6,
  "intermediate",
  ['bundleKb', 'lcp', 'inp', 'errors'],
  [
    ['req', 'fetch / route'],
    ['write', 'cache / chunk'],
    ['ping', 'revalidate / trace'],
    ['poison', 'bloat / error'],
    ['res', 'interactive UI'],
  ],
  [
    { text: "Server data, screen data and address data", step: 1 },
    { text: "A cache that shows old data while it updates", step: 2 },
    { text: "Where to build the page: browser or server", step: 3 },
    { text: "Why scripts cost time, and how to send less", step: 4 },
    { text: "Instant updates, contained crashes and loading shapes", step: 7 },
    { text: "Access for all users and watching real errors", step: 9 },
  ],
  [
    {
      short: 'Spaghetti',
      chapter: 'problem',
      title: "One big store holds everything",
      body: ["A team builds a web app for work. All data sits in one large store in the browser: server data, open menus, half-written forms and search filters.", "Now the same data is fetched twice. Old values stay on screen. A user shares a link, and the filters are lost. The fix starts with one question: where does the true value live?"],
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
      title: "Choose where the page is built",
      body: ["In <b>client-side rendering</b>, the phone builds the page, so the user waits at a blank screen. In <b>server-side rendering</b>, the server sends ready HTML, but waits for the slowest query.", "<b>Streaming</b> sends the page frame first and slow parts when ready. <span class=\"term\">React Server Components</span> run only on the server, so their code and libraries never reach the browser."],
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
      title: "Remember this",
      body: ["<ul><li><b>Give each value one home.</b> Server data goes in a cache, screen data stays local, filters go in the URL.</li><li><b>Send less JavaScript.</b> Build on the server where you can, and split the bundle by page.</li><li><b>Fail in small parts.</b> Contain crashes, make pages usable by all, and watch real errors.</li></ul>", "Use these for apps with many screens and much data. A simple page with little data needs far less."],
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
  "Design phone apps and their APIs for weak batteries, poor networks and old versions.",
  6,
  "intermediate",
  ['batteryDrain', 'payload', 'screenMs', 'errors'],
  [
    ['req', 'API call'],
    ['write', 'batched sync'],
    ['ping', 'push / flag'],
    ['poison', 'drain / crash'],
    ['res', 'smooth release'],
  ],
  [
    { text: "Why the radio drains the battery, and how to group requests", step: 1 },
    { text: "Network changes and cancelling requests", step: 2 },
    { text: "Apps closed by the phone, start time and size", step: 3 },
    { text: "Push messages and one server layer for the app", step: 5 },
    { text: "Supporting old app versions", step: 7 },
    { text: "Switches that turn features off, and gradual releases", step: 8 },
  ],
  [
    {
      short: 'Hostile hardware',
      chapter: 'setup',
      title: "Phones are not small laptops",
      body: ["A company moves its service from the website to a phone app. The app uses the same API as the website. Soon users complain: the battery empties fast and cheap phones crash.", "A phone runs on a battery and gets hot. Its network is slow, such as 200 ms for one round trip. Its system can close your app. Some users keep a five-year-old version."],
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
      title: "Send requests in groups",
      body: ["The app sends a tiny 1 KB usage report. To send it, the radio switches to full power. It then stays on for 5 to 15 seconds, waiting for more. This cost is called <span class=\"term\">tail energy</span>.", "An app that checks every 30 seconds drains the battery all day. So collect reports that can wait, and send them together. Fetch related data at once."],
      changes: ["+ Batched telemetry queue","+ Coalesced background wakes"],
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
      title: "Expect the network to change mid-request",
      body: ["A user walks out of a building. The phone moves from Wi-Fi to 5G, and open requests break. If the app just retries, old requests pile up.", "When the user leaves a screen, <b>cancel</b> its requests. Give each write a unique key, so the server applies it only once. Retry after random, growing waits. HTTP/3 can keep a connection across networks where it is available."],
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
      title: "The phone can close your app at any time",
      body: ["The user switches to the camera. The phone needs memory and closes your app without any warning.", "So save important screen data to storage all the time. When the user returns, the app starts again. The time of a start from nothing is called <span class=\"term\">cold start</span>. Keep it under <b>400–800 ms</b>: do less before the first screen."],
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
      title: "Keep the app and its images small",
      body: ["Some users have little storage and slow networks. Every 10 MB added to the app loses installs. Remove unused files, and check the size in each code change.", "Images hide a trap. A photo of 1 MB with 4000×3000 pixels needs <b>48 MB of memory</b> when opened. Shrink it to the screen size before you show it, away from the main thread."],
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
      title: "Let the server tell the app",
      body: ["The app asks the server again and again for news. The phone limits such background work to save the battery.", "Instead, the server sends a <span class=\"term\">push notification</span>, a short message through Apple or Google. It can get lost, so also sync when the app opens. Put only an id in it. The app then fetches the data safely."],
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
      title: "Give the app one call for each screen",
      body: ["One screen needs data from six services. Over a mobile network, six calls take much longer and use more battery.", "Add a small server layer made for the app. It calls the six services and returns only what the screen needs. This is a <span class=\"term\">Backend for Frontend</span>. Compress the data, and send long lists in pages with a position marker."],
      changes: ["+ Aggregated mobile BFF","+ Brotli + cursor pagination"],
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
      title: "Old app versions stay alive for months",
      body: ["A website changes for everyone at once. Apps do not: versions <b>v2.1, v2.9 and v3.4</b> call your API at the same time.", "So only add to your API. Never rename or delete a field, and let the app accept unknown values. Ask each app to send its version. Then you know when an old form is safe to remove."],
      callout: {
        kind: 'warn',
        text: "One small field rename can break checkout on 14% of active phones.",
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
      title: "Build a switch to turn features off",
      body: ["You cannot pull back an installed app in one minute. A store review also takes time.", "So put each risky feature behind a <b>feature flag</b>, a setting that the server controls. Keep a safe default on the phone. If a new part causes crashes at 2 AM, switch it off remotely. This is a <span class=\"term\">kill switch</span>."],
      changes: ["+ Cached remote flag defaults","+ Instant kill switch per risky flow"],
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
      title: "Release to a few users first",
      body: ["Do not give a new version to everyone on Monday morning. Release to 1% of users, then 10%, then 50%, then all.", "Move to the next step only when at least <b>99.8%</b> of sessions end without a crash. Freezes and start time must also stay good. Force users to update only for serious security fixes."],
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
      title: "Test on a cheap, old phone",
      body: ["The team tests on new, expensive phones. These hide stutter, slow database reads and memory pauses.", "Keep a cheap Android phone, about three years old, on each desk. Test it with a slow 3G or 4G network. When the app runs well on a $180 phone, it runs well on better ones."],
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
      title: "Remember this",
      body: ["<ul><li><b>Save battery and data.</b> Group requests, use push as a hint, and give one call per screen.</li><li><b>Expect interruptions.</b> Save state often, cancel old requests, and make writes safe to repeat.</li><li><b>Plan for slow releases.</b> Only add to the API, keep kill switches, and release in steps.</li></ul>", "Use these for any app on a phone. Design the switches and version rules before the first release."],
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
  "Build apps that work without a network and join edits from many devices without loss.",
  6,
  "advanced",
  ['offlineSync', 'mergeConflicts', 'syncMs', 'p95'],
  [
    ['req', 'local read/write'],
    ['write', 'outbox / delta'],
    ['ping', 'HLC / heartbeat'],
    ['poison', 'conflict / loss'],
    ['res', 'converged'],
  ],
  [
    { text: "The idea of keeping your data on your own device", step: 1 },
    { text: "Local storage and a queue of changes to send", step: 2 },
    { text: "Fetching only new changes and sending them safely", step: 4 },
    { text: "Why \"newest wins\" loses edits", step: 5 },
    { text: "Data types that merge by themselves", step: 6 },
    { text: "Ordering clocks, clean-up, upgrades and private sync", step: 7 },
  ],
  [
    {
      short: 'Spinner trap',
      chapter: 'problem',
      title: "Every click waits for the server",
      body: ["Alice edits a task list on a train. The only copy is on the server. Each change shows a spinner and waits for an answer.", "The train enters a tunnel. The request fails, and Alice loses a half-written note. Alice wants the app to react at once, with or without a network."],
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
      title: "Keep the main copy on the device",
      body: ["Turn the design around. Alice's device holds the <b>main copy</b>. The server only passes changes between devices and keeps a backup. This is called <span class=\"term\">local-first software</span>.", "The goals: fast, on many devices, works offline, supports teamwork, lasts long, private and owned by the user. An essay by Ink &amp; Switch describes them."],
      callout: {
        kind: 'insight',
        text: "A local read takes about 1 ms. A round trip to a far region takes about 80–200 ms.",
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
      title: "Use a real database on the device",
      body: ["Alice's data must survive when the app closes. On phones and computers, use <b>SQLite</b>, a small database inside the app. It has transactions and indexes.", "In a browser, SQLite can store its file in <span class=\"term\">OPFS</span>, a private file area for one site. For large structured data, this is much faster than the older browser storage, IndexedDB."],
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
      title: "Write down each change in a queue",
      body: ["Alice marks a task done while offline. How does the server learn of it later?", "In <b>one transaction</b>, update the task and add a record of the change with a unique <code>client_op_id</code>. The list of waiting records is called an <span class=\"term\">outbox</span>. It survives crashes and restarts. When the network returns, send the records in order."],
      changes: ["+ Atomic local write + outbox row","+ Durable client_op_id UUIDs"],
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
      title: "Send your changes, then fetch new ones",
      body: ["Alice is online again. First send the outbox. Each change has an id, so a repeated send is applied only once.", "Then ask only for newer changes: <code>GET /changes?since=cursor</code>. The <span class=\"term\">cursor</span> marks how far this device has read. Save the new cursor together with the changes, so a broken download can continue."],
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
      title: "Newest wins can silently lose work",
      body: ["Alice and Bob both edit one note offline. A simple rule keeps the version with the newer time. This rule is called <span class=\"term\">last write wins</span>.", "It fails twice. One person's whole edit disappears without a message. And if Alice's clock is ten minutes fast, Alice's version wins against later edits."],
      callout: {
        kind: 'warn',
        text: "Do not use device clocks to order changes. Clocks drift and users change them.",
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
      title: "Use data types that merge by themselves",
      body: ["We want both devices to end with the same result, without a central judge. Some data types are built for this, called <span class=\"term\">CRDTs</span>. Changes can arrive in any order, or twice.", "Choose by need. A <b>PN-Counter</b> adds up each person's increases and decreases. An <b>LWW-Element-Set</b> keeps the latest add or remove. An <b>RGA</b> merges text typed at the same time."],
      changes: ["+ Lock-free mathematical convergence","+ Structure-matched CRDT types"],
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
      title: "Keep cause before effect with better clocks",
      body: ["Bob replies to Alice's change. The reply must never sort before that change, even if Bob's clock is slow.", "A <span class=\"term\">Hybrid Logical Clock</span> holds the time, a counter and a device id. It stays near real time and keeps cause before effect. The device id breaks ties. It cannot say which of two separate edits is right."], callout: { kind: 'tip', text: "The server must reject clocks that are far in the future." },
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
      title: "Remove old delete markers safely",
      body: ["Alice deletes a task. Bob's tablet was asleep and still has it. If Alice's device keeps no trace, the task comes back.", "So a delete leaves a small marker, a <b>tombstone</b>. These and the change history grow forever. Sometimes, join old changes into one saved state. Remove markers only after every device has passed that point."],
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
      title: "Old apps need upgrades and can hide data",
      body: ["A laptop opens the app after missing five releases. Its local database must still upgrade. So make changes to the database in a simple chain, mostly adding, and test from old versions.", "The server only passes data along. So devices can encrypt changes with keys that only users hold. This is <b>end-to-end encryption</b>."],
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
      title: "Test with a broken network on purpose",
      body: ["Switching airplane mode by hand misses rare order problems. In automated tests, run two clients through a fake network. It delays, repeats, drops and reorders messages.", "After reconnecting, both clients must hold exactly the same data. Also generate many random cases. These tests find merge and queue bugs before users do."],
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
      title: "Remember this",
      body: ["<ul><li><b>Read and write locally.</b> Save each change and its outbox record in one transaction.</li><li><b>Sync safely.</b> Send with ids, fetch with a cursor, and merge without trusting device clocks.</li><li><b>Plan for years.</b> Remove old markers carefully, upgrade old databases, and test a broken network.</li></ul>", "Use this for notes, tasks and field work that must work offline. Do not use it where one server must decide at once."],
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
