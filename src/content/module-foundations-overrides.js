import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ======================== FOUNDATIONS & CORE OVERRIDES ========================
// 7 deeply researched, 12-step interactive lessons:
// 1. hardware-numbers  (NEW, Mod 01, 6m, beginner)
// 2. napkin-math       (override, Mod 01, 5m, beginner)
// 3. hld-lld           (override, Mod 04, 5m, beginner)
// 4. sharding          (merge sharding + db-partition-hotkeys, Mod 08, 6m, intermediate)
// 5. rate-limiting     (override, Mod 10, 6m, intermediate)
// 6. observability     (override, Mod 12, 6m, intermediate)
// 7. redundancy        (override, Mod 10, 6m, intermediate)

// ---------------------------------------------------------------------------
// 1. Hardware Physics & Latency Numbers (12 steps)
// ---------------------------------------------------------------------------
const hardwareNumbers = lesson(
  'hardware-numbers',
  'Hardware Physics & Latency Numbers',
  "Learn how long memory, disk and network take, so that you can design programs that stay fast.",
  6,
  "beginner",
  ['extra', 'throughputQps', 'memBytes', 'p99'],
  [
    ['req', 'hot / fast path'],
    ['slow', 'tier miss / stall'],
    ['heavy', 'bulk bandwidth'],
    ['write', 'sequential flush'],
    ['ping', 'cache bounce / RTT'],
  ],
  [
    { text: "How processor caches work, and how two threads can slow each other", step: 1 },
    { text: "How fast memory, SSD and spinning disk are", step: 3 },
    { text: "Why reading in order is much faster than jumping around", step: 4 },
    { text: "Why distance and GPU memory links set hard limits", step: 6 },
    { text: "How to picture these times and design around them", step: 8 },
  ],
  [
    {
      short: 'Latency wall',
      chapter: 'setup',
      title: "The place of the data sets the speed",
      body: ["A developer's page needs <b>10 microseconds</b> of work. But one piece of data lives far away, and now the page takes <b>100 milliseconds</b>. That is 10,000 times slower, with no bad code at all.", "The developer needs a rough map: how long it takes to reach each place, from memory inside the processor to a computer across an ocean."],
      callout: {
        kind: 'insight',
        text: "Good software works with the hardware and not against it. This idea is called mechanical sympathy.",
      },
      metrics: { extra: '1 ns → 150 ms', throughputQps: '100k+', memBytes: 'bounded', p99: 150 },
      scene: {
        entities: {
          core: block(-14, 0, { s: 3.8, h: 46, color: 'green', glyph: 'cpu', label: ['CPU Core', '1 ns tier'], tags: [{ text: 'hot', tone: 'green' }] }),
          dram: block(-5, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'layers', label: ['DRAM', '100 ns'] }),
          nvme: db(4, 0, { r: 1.8, h: 36, glyph: 'database', label: 'NVMe (100 µs)' }),
          ocean: block(14, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'globe', label: ['Cross-Ocean', '70–150 ms'], tags: [{ text: '10^8× slower', tone: 'red' }] }),
          ladder: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -265 }, 'Latency Ladder (log scale)', [], {
            icon: 'chart',
            chart: 'bars',
            bars: [
              { label: 'L1 cache', to: 0.06, tone: 'green', note: '1 ns' },
              { label: 'DRAM', to: 0.28, tone: 'blue', note: '100 ns' },
              { label: 'NVMe SSD', to: 0.56, tone: 'violet', note: '100 µs' },
              { label: '100GbE NIC', to: 0.64, tone: 'amber', note: '~200 µs' },
              { label: 'Cross-ocean', to: 0.96, tone: 'red', bold: true, note: '70–150 ms' },
            ],
          }),
        },
        links: {
          cd: link('core', 'dram', ['core', 'dram'], { label: '100×' }),
          dn: link('dram', 'nvme', ['dram', 'nvme'], { label: '1,000×' }),
          no: link('nvme', 'ocean', ['nvme', 'ocean'], { label: '1,000×' }),
        },
        flows: [
          { route: ['cd'], kind: 'req', rate: 3.4 },
          { route: ['dn'], kind: 'slow', rate: 1.8 },
          { route: ['no'], kind: 'ping', rate: 0.9 },
        ],
      },
    },
    {
      short: 'L1 / L2 / L3',
      chapter: 'technique',
      title: "Memory near the processor is much faster",
      body: ["The developer's program asks for a value. The processor first looks in small, fast memories inside the chip, called <span class=\"term\">caches</span>. <b>L1</b> answers in about 1 ns, <b>L2</b> in about 4 ns and <b>L3</b> in about 12 ns.", "If no cache has the value, it comes from main memory, <b>DRAM</b>, in about 100 ns. The processor waits for hundreds of its own steps."],
      metrics: { extra: '1 ns / 100 ns', throughputQps: '10x', memBytes: '64 KB L1', p99: 1 },
      scene: {
        entities: {
          zCpu: zone(-19, 10, -12, 12, 'CPU DIE (SILICON)'),
          alu: block(-15, 0, { s: 3.6, h: 46, color: 'green', glyph: 'zap', label: ['ALU Core', '3 GHz'], tags: [{ text: '0.3 ns/cyc', tone: 'green' }] }),
          l1: block(-6, -9, { s: 3.0, h: 36, color: 'green', glyph: 'cpu', label: ['L1 · 64 KB', '~1 ns'] }),
          l2: block(-6, 9, { s: 3.0, h: 36, color: 'blue', glyph: 'layers', label: ['L2 · 1 MB', '~4 ns'] }),
          l3: block(5, 0, { s: 3.2, h: 40, color: 'purple', glyph: 'boxes', label: ['L3 · 32 MB', '~12 ns'] }),
          ram: db(16, 0, { r: 2.0, h: 42, glyph: 'database', label: 'DRAM (~100 ns)', tags: [{ text: '300 cycles', tone: 'amber' }] }),
        },
        links: {
          al1: link('alu', 'l1', ['alu', 'l1']),
          l12: link('l1', 'l2', ['l1', 'l2']),
          l23: link('l2', 'l3', ['l2', 'l3']),
          l3r: link('l3', 'ram', ['l3', 'ram'], { style: 'dashed', label: 'cache miss' }),
        },
        flows: [
          { route: ['al1', 'l12'], kind: 'req', rate: 3.6, tag: 'HIT' },
          { route: ['l23', 'l3r'], kind: 'slow', rate: 1.1, tag: 'MISS' },
        ],
      },
    },
    {
      short: 'Cache lines',
      chapter: 'insight',
      title: "Two threads can slow each other by accident",
      body: ["A processor never fetches one byte. It moves a block of <b>64 bytes</b>, called a <span class=\"term\">cache line</span>. So reading a list in order is cheap, because the next values are already there.", "The developer gives two threads two separate counters in the same block. Each write by one core takes the block away from the other. This can cut speed by 5 to 10 times."],
      callout: {
        kind: 'warn',
        text: "Put busy counters 64 bytes apart, so that each core has its own block.",
      },
      metrics: { extra: '64 B line', throughputQps: 'low', memBytes: '64 B', p99: 4 },
      scene: {
        entities: {
          c0: block(-12, -5, { s: 3.8, h: 42, color: 'orange', glyph: 'cpu', label: ['Core 0', 'writes A'], cpu: 0.9, heat: 0.75 }),
          c1: block(-12, 5, { s: 3.8, h: 42, color: 'orange', glyph: 'cpu', label: ['Core 1', 'writes B'], cpu: 0.9, heat: 0.75 }),
          line: block(2, 0, { s: 4.4, h: 40, color: 'yellow', glyph: 'alert', label: ['Single 64 B Line', 'A | B | ...'], tags: [{ text: 'MESI bounce!', tone: 'red' }] }),
          fix: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Padded Fix', 'alignas(64)'], tags: [{ text: 'zero bounce', tone: 'green' }] }),
          cliff: panel({ x: 0, y: 0, z: 0, dx: -150, dy: -265 }, 'Cache-Line Cliff (ns/read)', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0, maxX: 100, minY: 0, maxY: 110,
            xMinLabel: '32 KB (L1)', xMaxLabel: '256 MB (DRAM)',
            yMinLabel: '1 ns', yMaxLabel: '100 ns',
            threshold: 64, thresholdLabel: '64 B line cliff',
            series: [
              { label: 'Seq array', tone: 'green', points: [[0, 2], [25, 4], [55, 8], [80, 14], [100, 18]] },
              { label: 'Random ptr', tone: 'red', points: [[0, 2], [20, 6], [42, 16], [62, 58], [78, 96], [100, 102]] },
            ],
          }),
        },
        links: {
          l0: link('c0', 'line', ['c0', 'line'], { heads: 'both', label: 'invalidate' }),
          l1: link('c1', 'line', ['c1', 'line'], { heads: 'both', label: 'invalidate' }),
          lf: link('line', 'fix', ['line', 'fix'], { style: 'dashed', label: 'pad' }),
        },
        flows: [
          { route: ['l0'], kind: 'ping', rate: 3.2, bounce: true, tag: 'CAS' },
          { route: ['l1'], kind: 'ping', rate: 3.2, bounce: true, tag: 'MISS' },
        ],
      },
    },
    {
      short: 'DRAM vs SSD',
      chapter: 'technique',
      title: "RAM, SSD and spinning disk differ enormously",
      body: ["The developer's data does not all fit in memory. <b>RAM</b> answers in about 100 ns and moves about 40–60 GB each second. A fast <b>NVMe SSD</b> needs about 100 µs and moves about 7 GB each second.", "A spinning <b>disk</b> must move a mechanical head: about 10 ms for each jump, and only about 150 jumps each second. Keep it for old data that people rarely read."],
      metrics: { extra: '100 ns → 10 ms', throughputQps: '100k+', memBytes: 'bounded', p99: 10 },
      scene: {
        entities: {
          app: block(-14, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['App Node', 'I/O mix'] }),
          dram: db(1, -9, { r: 1.8, h: 42, glyph: 'zap', label: 'DRAM · 50 GB/s', tags: [{ text: '100 ns', tone: 'green' }] }),
          nvme: db(1, 0, { r: 1.8, h: 38, glyph: 'database', label: 'NVMe · 7 GB/s', tags: [{ text: '100 µs', tone: 'blue' }] }),
          hdd: db(1, 9, { r: 1.8, h: 32, glyph: 'clock', label: 'HDD · 150 MB/s', tags: [{ text: '10 ms seek', tone: 'red' }] }),
          card: panel({ x: 13, y: 0, z: 0, dx: 0, dy: -82 }, 'Random IOPS', [
            '= DRAM   millions / s',
            '= NVMe   100k–1M / s',
            '! HDD    ~150 / s',
          ], {
            icon: 'gauge',
            chart: 'bars',
            bars: [
              { label: 'DRAM', to: 0.98, tone: 'green', bold: true, note: '10M+ IOPS' },
              { label: 'NVMe', to: 0.62, tone: 'blue', note: '500k IOPS' },
              { label: 'HDD', to: 0.08, tone: 'red', note: '~150 IOPS' },
            ],
          }),
        },
        links: {
          ad: link('app', 'dram', ['app', 'dram']),
          an: link('app', 'nvme', ['app', 'nvme']),
          ah: link('app', 'hdd', ['app', 'hdd'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ad'], kind: 'req', rate: 3.8 },
          { route: ['an'], kind: 'heavy', rate: 2.2 },
          { route: ['ah'], kind: 'slow', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Seq vs rand',
      chapter: 'insight',
      title: "Reading and writing in order is faster",
      body: ["On a spinning disk, reading data in order is about <b>100 times faster</b> than jumping to random places. An SSD also has less hidden extra work when new data is added at the end.", "So the developer writes each change at the end of a file, one after the other. Databases and <b>Apache Kafka</b> use this idea: they turn random writes into writes in order."],
      metrics: { extra: '7 GB/s seq', throughputQps: '100k+', memBytes: 'bounded', p99: 2 },
      scene: {
        entities: {
          zTop: zone(-16, 15, -9, -1, 'RANDOM 4 KB WRITES'),
          w1: device(-12, -5, { label: 'random ptrs' }),
          ssd1: db(4, -5, { r: 1.8, h: 36, glyph: 'alert', label: 'GC Churn', cpu: 0.85, heat: 0.7, tags: [{ text: 'write amp', tone: 'red' }] }),
          zBot: zone(-16, 15, 1, 9, 'SEQUENTIAL APPEND LOG'),
          w2: device(-12, 5, { label: 'batch append' }),
          ssd2: db(4, 5, { r: 1.9, h: 42, glyph: 'layers', label: 'WAL / Kafka', cpu: 0.3, tags: [{ text: 'wire speed ✓', tone: 'green' }] }),
        },
        links: {
          r1: link('w1', 'ssd1', ['w1', 'ssd1'], { style: 'dashed' }),
          r2: link('w2', 'ssd2', ['w2', 'ssd2']),
        },
        flows: [
          { route: ['r1'], kind: 'slow', rate: 1.5 },
          { route: ['r2'], kind: 'write', rate: 4.0 },
        ],
      },
    },
    {
      short: 'NIC & PCIe',
      chapter: 'technique',
      title: "The network and internal links have limits too",
      body: ["The developer's server receives data through a network card. A <b>10GbE</b> card moves about 1.1 GB each second, and a <b>100GbE</b> card about 11 GB. Inside the server, the link called <b>PCIe</b> moves about 32 GB each second (Gen4 x16) or 64 (Gen5 x16).", "At 100GbE, copying each small packet uses much processor time. So programs send data in groups and avoid extra copies."],
      metrics: { extra: '1.1–11 GB/s', throughputQps: '100k+', memBytes: 'bounded', p99: 1 },
      scene: {
        entities: {
          net: crowd(-17, -13, -5, 5, 6, '100GbE wire'),
          nic: block(-5, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'network', label: ['100GbE NIC', '~11 GB/s'], tags: [{ text: 'DMA ring', tone: 'amber' }] }),
          pcie: block(5, 0, { s: 3.6, h: 38, color: 'purple', glyph: 'route', label: ['PCIe Gen5', '~64 GB/s'] }),
          cpu: block(14, 0, { s: 3.8, h: 44, color: 'blue', glyph: 'cpu', label: ['Host RAM', 'zero-copy'], tags: [{ text: 'batch I/O', tone: 'green' }] }),
        },
        links: {
          nn: link('net', 'nic', ['net', 'nic']),
          np: link('nic', 'pcie', ['nic', 'pcie'], { label: 'DMA' }),
          pc: link('pcie', 'cpu', ['pcie', 'cpu']),
        },
        flows: [
          { route: ['nn', 'np', 'pc'], kind: 'heavy', rate: 3.8 },
        ],
      },
    },
    {
      short: 'Cross-ocean',
      chapter: 'problem',
      title: "Distance adds delay that no code removes",
      body: ["Light in a glass cable needs about <b>5 ms for 1,000 km</b>, one way. A <span class=\"term\">round trip</span>, there and back, takes about 70 ms from New York to London and 110 ms from San Francisco to Tokyo. Inside one data centre zone, it takes less than 0.5 ms.", "The developer's code calls a far service ten times, one call after another. The waiting can pass a full second."],
      callout: {
        kind: 'warn',
        text: "Over long distances, send fewer and larger requests. Keep copies of fixed content near the users.",
      },
      metrics: { extra: '70–150 ms RTT', throughputQps: 'low', memBytes: 'bounded', p99: 150 },
      scene: {
        entities: {
          nyc: block(-14, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'server', label: ['US-East', 'NYC'] }),
          lon: block(0, -6, { s: 3.8, h: 40, color: 'orange', glyph: 'globe', label: ['EU-West', 'London'], tags: [{ text: '~70 ms RTT', tone: 'amber' }] }),
          tok: block(0, 6, { s: 3.8, h: 40, color: 'purple', glyph: 'globe', label: ['AP-East', 'Tokyo'], tags: [{ text: '~150 ms RTT', tone: 'red' }] }),
          az: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'zap', label: ['Same AZ', '< 0.5 ms'], tags: [{ text: '200× closer', tone: 'green' }] }),
        },
        links: {
          nl: link('nyc', 'lon', ['nyc', 'lon'], { heads: 'both', label: '5,500 km' }),
          nt: link('nyc', 'tok', ['nyc', 'tok'], { heads: 'both', label: '11,000 km' }),
          la: link('lon', 'az', ['lon', 'az'], { style: 'dashed' }),
        },
        flows: [
          { route: ['nl'], kind: 'ping', rate: 1.6, bounce: true },
          { route: ['nt'], kind: 'slow', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      short: 'GPU HBM',
      chapter: 'technique',
      title: "GPU memory is far faster than its link",
      body: ["The developer now runs an AI model on a graphics processor, a <b>GPU</b>. Its own memory, called <b>HBM3e</b>, moves <b>3–8 TB</b> each second. The PCIe Gen5 link from the server moves only about 64 GB.", "That is 50 to 100 times less. So the model's data should stay in GPU memory. If it must cross the link again and again, the costly GPU waits."],
      metrics: { extra: '3–8 TB/s HBM', throughputQps: '50k', memBytes: 'bounded HBM', p99: 45 },
      scene: {
        entities: {
          host: block(-14, 0, { s: 3.8, h: 40, color: 'slab', glyph: 'server', label: ['CPU Host', 'System RAM'] }),
          pcie: block(-3, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'alert', label: ['PCIe Gen5', '64 GB/s'], tags: [{ text: 'straw!', tone: 'red' }] }),
          zGpu: zone(4, 20, -8, 8, 'GPU PACKAGE (ON-DIE)'),
          hbm: db(7, 0, { r: 1.9, h: 44, glyph: 'layers', label: 'HBM3e · 8 TB/s', tags: [{ text: 'weights + KV', tone: 'green' }] }),
          sm: block(16, 0, { s: 3.4, h: 46, color: 'green', glyph: 'cpu', label: ['Tensor', 'Cores'], cpu: 0.94 }),
          bw: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -240 }, 'GPU Bandwidth Chasm', [], {
            icon: 'zap',
            chart: 'bars',
            bars: [
              { label: 'HBM3e (on-die)', to: 0.98, tone: 'green', bold: true, note: '8 TB/s' },
              { label: 'NVLink', to: 0.34, tone: 'blue', note: '900 GB/s' },
              { label: 'PCIe Gen5', to: 0.11, tone: 'amber', note: '64 GB/s' },
              { label: '100GbE NIC', to: 0.04, tone: 'red', note: '11 GB/s' },
            ],
          }),
        },
        links: {
          hp: link('host', 'pcie', ['host', 'pcie'], { style: 'dashed', label: '64 GB/s' }),
          ph: link('pcie', 'hbm', ['pcie', 'hbm'], { style: 'dashed' }),
          hs: link('hbm', 'sm', ['hbm', 'sm'], { label: '8 TB/s' }),
        },
        flows: [
          { route: ['hp', 'ph'], kind: 'slow', rate: 1.0 },
          { route: ['hs'], kind: 'heavy', rate: 4.5 },
        ],
      },
    },
    {
      short: 'Human scale',
      chapter: 'insight',
      title: 'Human-scale analogies make orders of magnitude stick',
      body: [
        'If <b>1 L1 hit = 1 second</b> (grabbing a pen off your desk), then <b>DRAM = 1.7 min</b> (walk down the hall), <b>NVMe = 1.2 days</b>, <b>HDD seek = 4 months</b>, and a <b>NYC ↔ London round-trip = 2.2 years</b>.',
        'Recalling those ratios prevents silly plans like hitting disk inside a tight inner loop.',
      ],
      metrics: { extra: '1 s → 2.2 yrs', throughputQps: '10x', memBytes: 'bounded', p99: 70 },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -115 }, 'IF L1 CACHE = 1 SECOND', [
            '= L1 cache (1 ns)      1 second',
            '= L2 / L3 (4–12 ns)    4–12 sec',
            '= DRAM (100 ns)        1.7 min',
            '= NVMe SSD (100 µs)    1.2 days',
            '! HDD seek (10 ms)     4 months',
            '! Cross-ocean (70 ms)  2.2 years',
          ], { icon: 'clock', w: 300 }),
          desk: block(-12, 6, { s: 3.2, h: 32, color: 'green', glyph: 'zap', label: ['L1', '1 s'] }),
          road: block(12, 6, { s: 3.4, h: 36, color: 'orange', glyph: 'plane', label: ['WAN', '2.2 yrs'] }),
        },
        links: {
          dr: link('desk', 'road', ['desk', 'road'], { style: 'dashed', label: '70,000,000×' }),
        },
        flows: [
          { route: ['dr'], kind: 'slow', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Sympathy',
      chapter: 'solution',
      title: "Keep busy data close to the processor",
      body: ["The developer makes the page fast again with four habits. Keep the busy data in cache or RAM. Store related values next to each other. Write in order, in groups. Make fewer trips to far computers.", "For example, 100 database rows sent in one round trip instead of 100 trips cut the delay by nearly 100 times. No new hardware is necessary."],
      metrics: { extra: '100× cheaper', throughputQps: '100k+', memBytes: 'bounded', p99: 4 },
      scene: {
        entities: {
          cli: crowd(-16, -13, -5, 5, 6, 'requests'),
          app: block(-3, 0, { s: 4.2, h: 46, color: 'green', glyph: 'cpu', label: ['Packed App', 'L1 + batch'], cpu: 0.36, tags: [{ text: 'same AZ', tone: 'green' }] }),
          cache: db(9, -6, { r: 1.8, h: 38, glyph: 'zap', label: 'Hot RAM' }),
          wal: db(9, 6, { r: 1.8, h: 38, glyph: 'layers', label: 'Seq WAL' }),
        },
        links: {
          ca: link('cli', 'app', ['cli', 'app'], { label: 'batched' }),
          ac: link('app', 'cache', ['app', 'cache'], { heads: 'both' }),
          aw: link('app', 'wal', ['app', 'wal']),
        },
        flows: [
          { route: ['ca'], kind: 'req', rate: 2.6 },
          { route: ['ac'], kind: 'req', rate: 3.4, bounce: true },
          { route: ['aw'], kind: 'write', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Rule of 10s',
      chapter: 'tradeoff',
      title: "Fix the largest delay first",
      body: ["A colleague works hard to cut 2 µs from the code that builds the reply. But the same page waits 150 ms for a database in another region. Nobody will see the gain.", "So <b>measure first</b> where the time goes. Then remove the largest delay. A step to a much faster place gains far more than small code tricks."],
      metrics: { extra: '150 ms vs 2 µs', throughputQps: '10x', memBytes: 'bounded', p99: 150 },
      scene: {
        entities: {
          json: block(-12, 0, { s: 3.4, h: 34, color: 'green', glyph: 'code', label: ['JSON parse', '2 µs (0.001%)'] }),
          wan: block(2, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'globe', label: ['WAN DB Call', '150 ms (99.9%)'], heat: 0.85, tags: [{ text: 'fix THIS', tone: 'red' }] }),
          out: block(14, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'target', label: ['Local Replica', '2 ms ✓'], tags: [{ text: '75× win', tone: 'green' }] }),
        },
        links: {
          jw: link('json', 'wan', ['json', 'wan']),
          wo: link('wan', 'out', ['wan', 'out'], { style: 'dashed', label: 'move closer' }),
        },
        flows: [
          { route: ['jw'], kind: 'slow', rate: 2.2 },
          { route: ['wo'], kind: 'req', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Memory is layered.</b> L1 takes about 1 ns, L2 about 4 ns, L3 about 12 ns, RAM about 100 ns.</li><li><b>Disks are slower.</b> An SSD needs about 100 µs and a spinning disk about 10 ms, so write in order.</li><li><b>Distance costs time.</b> Light needs about 5 ms for 1,000 km, so make fewer trips and keep busy data close.</li></ul>", "Use these numbers when you design a system or look for a slow part. Do not tune tiny code before you measure."],
      metrics: { extra: 'physics-aligned', throughputQps: '100k+', memBytes: 'bounded', p99: 4 },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -110 }, 'Numbers Worth Knowing', [
            '= L1 / L2 / L3   1 / 4 / 12 ns',
            '= DRAM / line    100 ns · 64 B',
            '= NVMe / HDD     100 µs / 10 ms',
            '= 10 / 100GbE    1.1 / 11 GB/s',
            '= Fiber RTT      ~5 ms / 1,000 km',
            '= HBM3e / PCIe   8 TB/s vs 64 GB/s',
          ], { icon: 'listChecks', w: 295 }),
          ok: block(-12, 6, { s: 3.6, h: 38, color: 'green', glyph: 'circleCheck', label: ['Batch & Local', 'respect tiers'] }),
          gpu: block(12, 6, { s: 3.6, h: 38, color: 'purple', glyph: 'cpu', label: ['Keep on HBM', 'avoid PCIe'] }),
        },
        links: {
          og: link('ok', 'gpu', ['ok', 'gpu'], { style: 'dashed' }),
        },
        flows: [
          { route: ['og'], kind: 'req', rate: 1.8 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 2. Back-of-the-Envelope Math (override, 12 steps)
// ---------------------------------------------------------------------------
const napkinMath = lesson(
  'napkin-math',
  'Back-of-the-Envelope Math',
  'Turn any product prompt into QPS, peak concurrency, server count, RAM, storage, and egress bandwidth — using mental shortcuts that fit on a napkin.',
  5,
  "beginner",
  ['dau', 'avg', 'peak', 'servers', 'storage'],
  [
    ['req', 'traffic / read'],
    ['write', 'disk / replica'],
    ['heavy', 'egress bytes'],
    ['kill', 'under-sized'],
  ],
  [
    { text: 'Powers of 2/10 and the 86,400 ≈ 100k rule', step: 1 },
    { text: 'DAU → average QPS → 3× peak traffic', step: 2 },
    { text: 'Little’s Law for server count & headroom', step: 4 },
    { text: 'Storage with copies, egress & RAM sizing', step: 5 },
    { text: 'Worked social-app estimate & sanity checks', step: 9 },
  ],
  [
    {
      short: 'Why estimate',
      chapter: 'setup',
      title: 'Is this one machine, or a hundred?',
      body: [
        'Before picking Kafka, Kubernetes, or shards, estimate the <b>order of magnitude</b>. You never need 4-digit precision — being within 2× tells you immediately whether Postgres suffices or horizontal scale is mandatory.',
        'Good napkin math stops premature over-engineering and catches physical walls early.',
      ],
      metrics: { dau: '10M', avg: '—', peak: '—', servers: '?', storage: '?' },
      scene: {
        entities: {
          idea: block(-13, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'bulb', label: ['Product Prompt', '10M DAU'] }),
          one: block(2, -5, { s: 3.4, h: 36, color: 'slab', glyph: 'server', label: ['1 Box?', 'maybe?'] }),
          fleet: block(2, 5, { s: 3.8, h: 42, color: 'blue', glyph: 'boxes', label: ['100 Nodes?', 'overkill?'] }),
          math: block(14, 0, { s: 3.8, h: 44, color: 'green', glyph: 'sigma', label: ['Napkin Math', '±2× precision'], tags: [{ text: '2 min', tone: 'green' }] }),
        },
        links: {
          io: link('idea', 'one', ['idea', 'one'], { style: 'dashed' }),
          if: link('idea', 'fleet', ['idea', 'fleet'], { style: 'dashed' }),
          om: link('one', 'math', ['one', 'math']),
          fm: link('fleet', 'math', ['fleet', 'math']),
        },
        flows: [
          { route: ['io', 'om'], kind: 'req', rate: 1.8 },
          { route: ['if', 'fm'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Powers 2/10',
      chapter: 'technique',
      title: 'Memorize powers of 2 ≈ 10 and 86,400 s ≈ 100k',
      body: [
        'Three shortcuts unlock 90% of estimates: <b>2¹⁰ ≈ 10³ (KB)</b>, <b>2²⁰ ≈ 10⁶ (MB)</b>, <b>2³⁰ ≈ 10⁹ (GB)</b>, <b>2⁴⁰ ≈ 10¹² (TB)</b>, and <b>1 day = 86,400 s ≈ 10⁵ s</b>.',
        'Dividing daily counts by 10⁵ literally means dropping five zeros — instant mental QPS.',
      ],
      metrics: { dau: '10M', avg: '÷ 10⁵', peak: '—', servers: '—', storage: 'KB→TB' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -115 }, 'CHEAT SHEET', [
            '= 2^10 ≈ 10^3     1 KB',
            '= 2^20 ≈ 10^6     1 MB',
            '= 2^30 ≈ 10^9     1 GB',
            '= 2^40 ≈ 10^12    1 TB',
            '= 1 day = 86,400s ≈ 10^5 s',
            '= 1 year ≈ 365 d  ≈ 3 × 10^7 s',
          ], { icon: 'sigma', w: 280 }),
          p1: block(-12, 6, { s: 3.2, h: 34, color: 'blue', glyph: 'hash', label: ['÷ 10^5', 'drop 5 zeros'] }),
          p2: block(12, 6, { s: 3.2, h: 34, color: 'green', glyph: 'clock', label: ['86,400 s', '≈ 100k/day'] }),
        },
        links: {
          pp: link('p1', 'p2', ['p1', 'p2'], { style: 'dashed' }),
        },
        flows: [
          { route: ['pp'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'DAU → QPS',
      chapter: 'technique',
      title: 'Convert daily active users into average QPS',
      body: [
        'Suppose <b>PhotoShare</b> has <b>10M DAU</b>, and each user triggers ~10 API reads/day (plus 1 upload/day). That is <b>100M reads/day ÷ 10⁵ s = 1,000 avg read QPS</b>, and 10M ÷ 10⁵ = 100 avg write QPS.',
        'Always split reads and writes: they stress completely different bottlenecks.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '—', servers: '—', storage: '—' },
      scene: {
        entities: {
          users: crowd(-16, -10, -6, 6, 10, '10M DAU'),
          reads: block(4, -5, { s: 4.0, h: 42, color: 'green', glyph: 'activity', label: ['Reads', '100M / 10^5'], tags: [{ text: '1,000 QPS', tone: 'green' }] }),
          writes: block(4, 5, { s: 3.8, h: 38, color: 'purple', glyph: 'package', label: ['Writes', '10M / 10^5'], tags: [{ text: '100 QPS', tone: 'violet' }] }),
        },
        links: {
          ur: link('users', 'reads', ['users', 'reads'], { label: '10×/day' }),
          uw: link('users', 'writes', ['users', 'writes'], { label: '1×/day' }),
        },
        flows: [
          { route: ['ur'], kind: 'req', rate: 3.6 },
          { route: ['uw'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Peak 3×',
      chapter: 'problem',
      title: 'Size for peak traffic — never the sleepy daily average',
      body: [
        'Real humans do not spread clicks evenly at 3 AM. A normal diurnal curve peaks at <b>2–3× average</b> (use <b>5–10×</b> for ticket drops, live sports, or US-timezone launches).',
        'Sizing for 1,000 QPS crashes every evening when <b>3,000 QPS</b> arrives.',
      ],
      callout: {
        kind: 'warn',
        text: '1,000 avg × 3 = 3,000 peak QPS. Add 30% CPU headroom so garbage collection and one dead node never push you over the cliff.',
      },
      metrics: { dau: '10M', avg: '1,000/s', peak: '3,000/s', servers: '—', storage: '—' },
      scene: {
        entities: {
          avg: block(-12, 0, { s: 3.8, h: 38, color: 'blue', glyph: 'activity', label: ['Avg Curve', '1,000 QPS'] }),
          peak: block(2, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'trendingUp', label: ['Peak (3×)', '3,000 QPS'], heat: 0.78, tags: [{ text: 'size for THIS', tone: 'red' }] }),
          spike: block(14, 0, { s: 3.6, h: 42, color: 'yellow', glyph: 'alert', label: ['Launch Spike', '5–10×'], tags: [{ text: 'burst', tone: 'amber' }] }),
        },
        links: {
          ap: link('avg', 'peak', ['avg', 'peak'], { label: '×3' }),
          ps: link('peak', 'spike', ['peak', 'spike'], { style: 'dashed', label: 'rare event' }),
        },
        flows: [
          { route: ['ap'], kind: 'req', rate: 3.4 },
          { route: ['ps'], kind: 'kill', rate: 1.4 },
        ],
      },
    },
    {
      short: "Little's Law",
      chapter: 'insight',
      title: "Little's Law (L = λ × W) turns QPS into server count",
      body: [
        'In-flight concurrency equals arrival rate times latency: <b>L = λ × W</b>. At <b>3,000 QPS</b> and <b>50 ms</b> average work, <b>3,000 × 0.05 = 150 concurrent requests</b> sit in flight at any instant.',
        'At ~30–50 concurrent workers per node (plus N+1 fault headroom), <b>6 stateless nodes</b> handle it comfortably.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '3,000/s', servers: '6 nodes', storage: '—' },
      scene: {
        entities: {
          inflow: crowd(-16, -12, -5, 5, 6, 'λ = 3k/s'),
          box: block(-2, 0, { s: 4.4, h: 46, color: 'green', glyph: 'gauge', label: ['L = λ × W', '150 in-flight'], tags: [{ text: 'W = 50 ms', tone: 'green' }] }),
          n1: block(12, -6, { s: 3.2, h: 32, color: 'blue', glyph: 'server', label: ['Pods 1–3', '75 req'] }),
          n2: block(12, 6, { s: 3.2, h: 32, color: 'blue', glyph: 'server', label: ['Pods 4–6', '75 req + N+1'] }),
          little: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -255 }, "Little's Law (L = λ × W)", [], {
            icon: 'gauge',
            chart: 'curve',
            minX: 10, maxX: 200, minY: 0, maxY: 600,
            xMinLabel: '10 ms', xMaxLabel: '200 ms', xLabel: 'latency W (at 3k QPS)',
            yMinLabel: '0', yMaxLabel: '600',
            threshold: 300, thresholdLabel: '6-pod cap',
            series: [
              { label: 'In-flight L', tone: 'blue', points: [[10, 30], [50, 150], [100, 300], [150, 450], [200, 600]] },
            ],
          }),
        },
        links: {
          ib: link('inflow', 'box', ['inflow', 'box']),
          b1: link('box', 'n1', ['box', 'n1']),
          b2: link('box', 'n2', ['box', 'n2']),
        },
        flows: [
          { route: ['ib', 'b1'], kind: 'req', rate: 2.6 },
          { route: ['ib', 'b2'], kind: 'req', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Storage + 3×',
      chapter: 'technique',
      title: 'Storage: multiply for copies, indexes and slack',
      body: [
        'Each upload saves a <b>1 KB metadata row</b> + <b>200 KB compressed photo</b>. At 10M uploads/day: metadata is 10 GB/day (<b>3.6 TB/yr</b>); photos are <b>2 TB/day (730 TB/yr)</b>.',
        'Multiply by <b>3× replication</b> (or erasure coding ~1.5×) plus indexes and 20% slack — metadata ~16 TB/yr, photos ~1.3–2.6 PB/yr raw.',
      ],
      metrics: { dau: '10M', avg: '100 w/s', peak: '300 w/s', servers: '6 nodes', storage: '2.6 PB/yr' },
      scene: {
        entities: {
          up: device(-14, 0, { label: '10M photos/d' }),
          meta: db(0, -6, { r: 1.8, h: 36, glyph: 'database', label: 'Meta · 16 TB/yr', tags: [{ text: '3× rep', tone: 'blue' }] }),
          blob: db(0, 6, { r: 2.1, h: 46, glyph: 'package', label: 'Photos · 2.6 PB/yr', tags: [{ text: '200 KB × 3', tone: 'amber' }] }),
          card: panel({ x: 12, y: 0, z: 0, dx: -24, dy: -46 }, 'MULTIPLIERS', [
            '= 3× replication',
            '= +25% B-tree indexes',
            '= +20% disk headroom',
          ], { icon: 'layers', w: 190 }),
        },
        links: {
          um: link('up', 'meta', ['up', 'meta']),
          ub: link('up', 'blob', ['up', 'blob']),
        },
        flows: [
          { route: ['um'], kind: 'write', rate: 1.4 },
          { route: ['ub'], kind: 'heavy', rate: 3.6 },
        ],
      },
    },
    {
      short: 'Egress ceil',
      chapter: 'problem',
      title: 'Bandwidth bills explode long before CPU runs hot',
      body: [
        'At <b>3,000 photo reads/s × 200 KB</b>, peak egress hits <b>600 MB/s ≈ 4.8 Gbps</b> — pushing <b>~500 TB/month</b> if every byte leaves your origin VPC.',
        'At $0.05–$0.09/GB cloud egress, that is <b>$25k–$45k/month</b>. CDN offloading and WebP/AVIF compression slash it dramatically.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '4.8 Gbps', servers: 'CDN + 6', storage: '500 TB/mo' },
      scene: {
        entities: {
          origin: block(-13, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'server', label: ['Origin VPC', '4.8 Gbps!'], heat: 0.85, tags: [{ text: '$40k/mo egress', tone: 'red' }] }),
          cdn: block(2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'globe', label: ['Edge CDN', '95% hit rate'], tags: [{ text: '240 Mbps origin', tone: 'green' }] }),
          users: crowd(11, 17, -6, 6, 8, 'viewers'),
        },
        links: {
          oc: link('origin', 'cdn', ['origin', 'cdn'], { label: '5% miss' }),
          cu: link('cdn', 'users', ['cdn', 'users'], { label: '95% edge' }),
        },
        flows: [
          { route: ['oc'], kind: 'heavy', rate: 0.7 },
          { route: ['cu'], kind: 'heavy', rate: 4.0 },
        ],
      },
    },
    {
      short: 'RAM sizing',
      chapter: 'technique',
      title: 'Cache the hot 20% in RAM (Pareto 80/20 rule)',
      body: [
        'You rarely need the whole database in memory. Cache the hot objects. Upper bound: 100M reads/day × 20% × 1 KB = <b>20 GB</b>. The real size is the number of different hot objects × size. Measure the hit rate.',
        'Even with 2× Redis overhead, one <b>64 GB node (+ replica)</b> absorbs 80%+ of read load.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '3,000/s', servers: '1+1 Redis', storage: '40 GB RAM' },
      scene: {
        entities: {
          hot: block(-13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'zap', label: ['Hot set', '≤ 20 GB'], tags: [{ text: 'measure hits', tone: 'green' }] }),
          redis: db(1, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'Redis · 64 GB', tags: [{ text: '2× overhead', tone: 'blue' }] }),
          cold: db(13, 0, { r: 2.1, h: 46, glyph: 'database', label: 'Cold 80% · Disk', tags: [{ text: '16 TB/yr', tone: 'sand' }] }),
          ram: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -235 }, '64 GB Redis RAM Budget', [], {
            icon: 'layers',
            chart: 'stack',
            note: 'Pareto 80/20: hot 20% objects serve 80%+ of reads',
            segments: [
              { label: 'Hot JSON (≤ 20 GB)', short: '20 GB', value: 20, tone: 'green' },
              { label: 'Redis overhead (20 GB)', short: '20 GB', value: 20, tone: 'blue' },
              { label: 'Copy/frag slack (24 GB)', short: '24 GB', value: 24, tone: 'amber' },
            ],
          }),
        },
        links: {
          hr: link('hot', 'redis', ['hot', 'redis'], { heads: 'both', label: '1 ms' }),
          rc: link('redis', 'cold', ['redis', 'cold'], { style: 'dashed', label: 'miss' }),
        },
        flows: [
          { route: ['hr'], kind: 'req', rate: 3.6, bounce: true },
          { route: ['rc'], kind: 'write', rate: 0.7 },
        ],
      },
    },
    {
      short: 'IOPS & disk',
      chapter: 'tradeoff',
      title: 'Storage capacity is cheap; random IOPS are the ceiling',
      body: [
        'A single cloud volume holds 16 TB easily yet starts at only 3,000 IOPS, and you pay for each one above that. At <b>3,000 random QPS</b> if each query needs 5 random reads, you need 15,000 IOPS and stall while disk space sits 90% empty.',
        'Always check <b>both TB needed AND random IOPS/s</b> before declaring one DB enough.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '15k IOPS', servers: 'NVMe tier', storage: '16 TB/yr' },
      scene: {
        entities: {
          cap: db(-11, 0, { r: 1.9, h: 40, glyph: 'database', label: '16 TB Disk', tags: [{ text: '10% full', tone: 'green' }] }),
          iops: block(3, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'alert', label: ['IOPS Ceiling', '15k / 3k!'], heat: 0.85, tags: [{ text: 'throttled', tone: 'red' }] }),
          nvme: block(14, 0, { s: 3.8, h: 42, color: 'green', glyph: 'zap', label: ['NVMe + Index', '100k IOPS'], tags: [{ text: 'fixed ✓', tone: 'green' }] }),
        },
        links: {
          ci: link('cap', 'iops', ['cap', 'iops']),
          in: link('iops', 'nvme', ['iops', 'nvme'], { style: 'dashed', label: 'upgrade' }),
        },
        flows: [
          { route: ['ci'], kind: 'kill', rate: 2.8 },
          { route: ['in'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Social app',
      chapter: 'solution',
      title: 'Worked PhotoShare estimate on one napkin',
      body: [
        'Putting it together for <b>10M DAU</b>: 3k peak reads + 300 writes/s → <b>6 API pods</b>, <b>64 GB Redis</b> (80% hit), <b>1 primary + 2 read replicas</b> (16 TB/yr metadata), and <b>CDN + object store</b> (2.6 PB/yr photos).',
        'No shards, no Kafka, no multi-region complexity required on day one.',
      ],
      metrics: { dau: '10M', avg: '1,100/s', peak: '3,300/s', servers: '6 + DB + CDN', storage: '2.6 PB/yr' },
      scene: {
        entities: {
          u: crowd(-17, -13, -5, 5, 6, '10M DAU'),
          cdn: block(-7, -6, { s: 3.4, h: 36, color: 'green', glyph: 'globe', label: ['CDN', '4.8 Gbps'] }),
          api: block(-7, 4, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['6× API Pods', '3k peak QPS'] }),
          cache: db(5, -3, { r: 1.7, h: 34, glyph: 'zap', label: 'Redis 64 GB' }),
          sql: db(5, 6, { r: 1.9, h: 40, glyph: 'database', label: 'PG + 2 Rep' }),
          obj: db(16, -9, { r: 1.8, h: 38, glyph: 'package', label: 'S3 · 2.6 PB' }),
        },
        links: {
          uc: link('u', 'cdn', ['u', 'cdn']),
          ua: link('u', 'api', ['u', 'api']),
          co: link('cdn', 'obj', ['cdn', 'obj'], { style: 'dashed' }),
          ac: link('api', 'cache', ['api', 'cache']),
          as: link('api', 'sql', ['api', 'sql']),
        },
        flows: [
          { route: ['uc', 'co'], kind: 'heavy', rate: 2.2 },
          { route: ['ua', 'ac'], kind: 'req', rate: 3.0 },
          { route: ['ua', 'as'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Sanity check',
      chapter: 'insight',
      title: 'Pause and ask: is this actually smaller than I think?',
      body: [
        'Engineers routinely over-estimate scale by 100×. A single modern NVMe server handles <b>10,000+ simple JSON requests/s</b> and stores terabytes cheaply.',
        'Challenge every box on your diagram: <i>“What concrete number forces this component to exist?”</i> If none does, delete it.',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '3,000/s', servers: '2–6 nodes', storage: 'fits easily' },
      scene: {
        entities: {
          over: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'layers', label: ['40 Microservices', 'no math'], heat: 0.65, tags: [{ text: 'premature', tone: 'red' }] }),
          ask: block(1, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'scale', label: ['Sanity Check', 'what breaks?'] }),
          lean: block(13, 0, { s: 4.0, h: 44, color: 'green', glyph: 'circleCheck', label: ['1 DB + 4 Pods', 'plenty!'], tags: [{ text: 'simple wins', tone: 'green' }] }),
        },
        links: {
          oa: link('over', 'ask', ['over', 'ask']),
          al: link('ask', 'lean', ['ask', 'lean']),
        },
        flows: [
          { route: ['oa'], kind: 'kill', rate: 1.5 },
          { route: ['al'], kind: 'req', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Recap: five-minute napkin math loop',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Shortcuts</b>: 2¹⁰/2²⁰/2³⁰/2⁴⁰ ≈ KB/MB/GB/TB; 86,400 s/day ≈ 10⁵.</li>' +
        '<li><b>Traffic</b>: DAU × actions ÷ 10⁵ = avg QPS; multiply by <b>3×</b> for normal peak (10× for spikes).</li>' +
        '<li><b>Compute</b>: apply Little’s Law <code>L = λ × W</code> plus headroom for server count.</li>' +
        '<li><b>Data &amp; cost</b>: multiply storage for copies, indexes and slack, check egress TB/month, size RAM for hot 20%, and verify IOPS.</li>' +
        '</ul>',
      ],
      metrics: { dau: '10M', avg: '1,000/s', peak: '3,000/s', servers: '6 nodes', storage: 'verified' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -108 }, 'NAPKIN ORDER', [
            '= 1. DAU → avg QPS (÷ 10^5)',
            '= 2. Peak = avg × 3 (or 10)',
            '= 3. L = λ × W → pods + N+1',
            '= 4. Storage × copies + slack',
            '= 5. Egress Gbps & 20% RAM',
          ], { icon: 'listChecks', w: 280 }),
          ok: block(0, 7, { s: 3.6, h: 36, color: 'green', glyph: 'check', label: ['Right-Sized', 'no guesswork'] }),
        },
        links: {},
        flows: [],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 3. HLD vs LLD: The Two Lenses (override, 12 steps)
// ---------------------------------------------------------------------------
const hldLld = lesson(
  'hld-lld',
  'HLD vs LLD: The Two Lenses',
  "Learn to look at a system from far away and up close, and know which view each problem needs.",
  5,
  "beginner",
  ['zoom', 'unit', 'output', 'coupling'],
  [
    ['req', 'sync call / flow'],
    ['res', 'contract response'],
    ['msg', 'async event'],
    ['slow', 'boundary fault'],
  ],
  [
    { text: "What a system must do and how well it must do it", step: 1 },
    { text: "The difference between the big map and the code inside", step: 2 },
    { text: "How interfaces and message formats join the two", step: 4 },
    { text: "How failures look at each level", step: 5 },
    { text: "A URL shortener seen both ways, and design documents", step: 9 },
  ],
  [
    {
      short: 'Two lenses',
      chapter: 'setup',
      title: "Good engineers look from far and near",
      body: ["A developer builds a service that makes long web links short. One question is which programs and databases it needs. Another is how the code inside one program works.", "The first view is <span class=\"term\">High-Level Design</span> (HLD), like a city map. The second is Low-Level Design (LLD), like the plan of one building. A project needs both to work."],
      metrics: { zoom: 'macro + micro', unit: 'system / class', output: 'map + API', coupling: 'low' },
      scene: {
        entities: {
          zH: zone(-20, -2, -11, 11, 'HLD · CITY MAP'),
          gw: block(-16, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'signpost', label: ['Gateway', 'LB'] }),
          svc: block(-7, -7, { s: 3.4, h: 38, color: 'blue', glyph: 'server', label: ['Service', 'boxes'] }),
          db1: db(-7, 7, { r: 1.5, h: 30, glyph: 'database', label: 'DB' }),
          zL: zone(2, 20, -11, 11, 'LLD · BLUEPRINT'),
          iface: block(6, 0, { s: 3.4, h: 38, color: 'purple', glyph: 'braces', label: ['Interface', 'contract'] }),
          impl: block(15, 0, { s: 3.4, h: 38, color: 'green', glyph: 'code', label: ['State &', 'Locks'] }),
        },
        links: {
          gs: link('gw', 'svc', ['gw', 'svc']),
          sd: link('svc', 'db1', ['svc', 'db1']),
          zi: link('svc', 'iface', ['svc', 'iface'], { style: 'dashed', label: 'zoom in' }),
          ii: link('iface', 'impl', ['iface', 'impl']),
        },
        flows: [
          { route: ['gs', 'sd'], kind: 'req', rate: 2.0 },
          { route: ['zi', 'ii'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Scope NFRs',
      chapter: 'technique',
      title: "How well it must work shapes the design",
      body: ["Two teams build \"upload and fetch files\". One serves 50 colleagues. The other must work <b>99.99%</b> of the time, answer 99 of every hundred requests within 50 ms and hold <b>10 PB</b>.", "The features are the same. The demands on speed, safety and size are not. They are called <span class=\"term\">non-functional requirements</span>, and they decide the big design."],
      metrics: { zoom: 'macro', unit: 'constraints', output: 'SLOs / caps', coupling: 'low' },
      scene: {
        entities: {
          func: block(-13, -5, { s: 3.8, h: 38, color: 'blue', glyph: 'clipboard', label: ['Functional', 'what it does'] }),
          nfr: block(-13, 5, { s: 3.8, h: 42, color: 'orange', glyph: 'gauge', label: ['Non-Functional', 'p99 · 99.99%'], tags: [{ text: 'shapes HLD', tone: 'amber' }] }),
          arch: block(4, 0, { s: 4.4, h: 48, color: 'green', glyph: 'component', label: ['System Shape', 'cache · queue · DB'] }),
          card: panel({ x: 14, y: 0, z: 0, dx: -30, dy: -46 }, 'ASK FIRST', [
            '= Read / write ratio?',
            '= Max acceptable p99?',
            '= Strong vs eventual?',
          ], { icon: 'info', w: 185 }),
        },
        links: {
          fa: link('func', 'arch', ['func', 'arch']),
          na: link('nfr', 'arch', ['nfr', 'arch']),
        },
        flows: [
          { route: ['fa'], kind: 'req', rate: 1.8 },
          { route: ['na'], kind: 'msg', rate: 2.8 },
        ],
      },
    },
    {
      short: 'HLD boxes',
      chapter: 'technique',
      title: "The big map shows who owns the data",
      body: ["For the link service, the big map ignores small code classes. It shows which part <b>owns which data</b>. It shows where one part waits for another, and how reads and writes can grow.", "A good map fits on one screen. If it needs 30 boxes, group related ones."],
      metrics: { zoom: 'macro', unit: 'services', output: 'topology', coupling: 'loose' },
      scene: {
        entities: {
          cli: crowd(-17, -13, -5, 5, 5, 'clients'),
          gw: block(-8, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'signpost', label: ['API GW', 'auth + limit'] }),
          api: block(3, -5, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Core API', 'stateless'] }),
          q: queue(3, 5, 4, [1, 0], { label: 'event bus' }),
          db1: db(12, -5, { r: 1.8, h: 38, glyph: 'database', label: 'Primary DB' }),
          wrk: block(12, 5, { s: 3.6, h: 38, color: 'green', glyph: 'workflow', label: ['Workers', 'async jobs'] }),
        },
        links: {
          cg: link('cli', 'gw', ['cli', 'gw']),
          ga: link('gw', 'api', ['gw', 'api']),
          ad: link('api', 'db1', ['api', 'db1'], { heads: 'both' }),
          aq: link('api', 'q', ['api', 'q']),
          qw: link('q', 'wrk', ['q', 'wrk']),
        },
        flows: [
          { route: ['cg', 'ga', 'ad'], kind: 'req', rate: 2.6, bounce: true },
          { route: ['aq', 'qw'], kind: 'msg', rate: 1.6 },
        ],
      },
    },
    {
      short: 'LLD inside',
      chapter: 'technique',
      title: "Inside one box, design data and rules",
      body: ["Now open one box. Which things does it hold? Which changes are allowed? Which data structure finds a link in one step?", "This is the <b>low-level design</b>. A good one makes wrong states impossible, for example with strict types. Each piece of data has one clear owner in the code."],
      metrics: { zoom: 'micro', unit: 'classes / structs', output: 'code model', coupling: 'deep' },
      scene: {
        entities: {
          zSvc: zone(-16, 16, -9, 9, 'INSIDE ONE SERVICE BOX'),
          ctrl: block(-11, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'flow', label: ['Handler', 'validate DTO'] }),
          dom: block(0, 0, { s: 4.0, h: 46, color: 'purple', glyph: 'braces', label: ['StateMachine', 'invariants'], tags: [{ text: 'no bad state', tone: 'violet' }] }),
          repo: block(11, -5, { s: 3.4, h: 36, color: 'green', glyph: 'database', label: ['Repository', 'SQL adapter'] }),
          map: block(11, 5, { s: 3.4, h: 36, color: 'yellow', glyph: 'layers', label: ['LRU Map', 'O(1) hot path'] }),
        },
        links: {
          cd: link('ctrl', 'dom', ['ctrl', 'dom']),
          dr: link('dom', 'repo', ['dom', 'repo']),
          dm: link('dom', 'map', ['dom', 'map']),
        },
        flows: [
          { route: ['cd', 'dr'], kind: 'req', rate: 2.0 },
          { route: ['cd', 'dm'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Contracts',
      chapter: 'insight',
      title: "A clear agreement joins the two views",
      body: ["The link service and its users must agree on what goes in and what comes out. This agreement is a <span class=\"term\">contract</span>: message formats and error codes outside, interfaces inside the code.", "When it stays small and stable, a team can change the inside freely. The others do not notice."],
      callout: {
        kind: 'insight',
        text: "Before you write the code, state the inputs, outputs, errors, time limit and whether a retry is safe.",
      },
      metrics: { zoom: 'boundary', unit: 'interfaces', output: 'OpenAPI / proto', coupling: 'isolated' },
      scene: {
        entities: {
          hld: block(-13, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'network', label: ['Caller Service', 'HLD neighbor'] }),
          seam: block(0, 0, { s: 4.4, h: 48, color: 'yellow', glyph: 'fileKey', label: ['Contract Seam', 'proto · errors · SLA'], tags: [{ text: 'stable API', tone: 'green' }] }),
          lld: block(13, 0, { s: 4.0, h: 44, color: 'green', glyph: 'code', label: ['Service Core', 'LLD internals'] }),
        },
        links: {
          hs: link('hld', 'seam', ['hld', 'seam'], { heads: 'both', label: 'typed call' }),
          sl: link('seam', 'lld', ['seam', 'lld'], { heads: 'both', label: 'implements' }),
        },
        flows: [
          { route: ['hs', 'sl'], kind: 'res', rate: 2.6, bounce: true },
        ],
      },
    },
    {
      short: 'Failures HLD',
      chapter: 'problem',
      title: "Big-map failures involve machines and networks",
      body: ["The database machine of the link service loses power. No clever class in the code can help.", "Other such failures are a slow zone, lost messages and many clients retrying at once. The big design answers them with <b>spare copies, time limits, separated parts and queues</b>."],
      metrics: { zoom: 'macro', unit: 'clusters', output: 'fault isolation', coupling: 'low' },
      scene: {
        entities: {
          azA: zone(-15, -1, -8, 8, 'AZ-A · DEGRADED'),
          n1: block(-8, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'alert', label: ['Node Down', 'packet loss'], heat: 0.9, dead: 0.55 }),
          azB: zone(1, 16, -8, 8, 'AZ-B · HEALTHY'),
          n2: block(9, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['Failover Node', 'bulkheaded'], tags: [{ text: 'survives ✓', tone: 'green' }] }),
        },
        links: {
          ab: link('n1', 'n2', ['n1', 'n2'], { style: 'dashed', label: 'reroute' }),
        },
        flows: [
          { route: ['ab'], kind: 'slow', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Failures LLD',
      chapter: 'problem',
      title: "Code failures involve threads and memory",
      body: ["Inside one program, the failures differ. Two threads change the same list at once. Two locks are taken in opposite order. Memory grows without limit, or a file stays open after an error.", "The answers are in the code: data that does not change, automatic closing, one order for locks and many tests."],
      metrics: { zoom: 'micro', unit: 'threads / objs', output: 'safety guards', coupling: 'isolated' },
      scene: {
        entities: {
          t1: block(-13, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'lock', label: ['Thread 1', 'holds A → wants B'], heat: 0.8 }),
          t2: block(-13, 5, { s: 3.6, h: 38, color: 'orange', glyph: 'lock', label: ['Thread 2', 'holds B → wants A'], heat: 0.8 }),
          dead: block(1, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'bug', label: ['Deadlock!', 'cycle A ↔ B'], tags: [{ text: 'hangs forever', tone: 'red' }] }),
          fix: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Lock Order', 'always A → B'], tags: [{ text: 'cycle-free', tone: 'green' }] }),
        },
        links: {
          l1: link('t1', 'dead', ['t1', 'dead']),
          l2: link('t2', 'dead', ['t2', 'dead']),
          df: link('dead', 'fix', ['dead', 'fix'], { style: 'dashed' }),
        },
        flows: [
          { route: ['l1'], kind: 'slow', rate: 1.8 },
          { route: ['l2'], kind: 'slow', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Concurrency',
      chapter: 'tradeoff',
      title: "Threads and servers coordinate differently",
      body: ["Threads in one program share memory, and a lock coordinates them in billionths of a second.", "Two servers of the link service share nothing. Messages can vanish and clocks disagree. They need tools such as leases, numbered tokens or voting. A call to another server is <b>not</b> like a normal function call."],
      metrics: { zoom: 'both', unit: 'sync model', output: 'locks / quorum', coupling: 'low' },
      scene: {
        entities: {
          zLocal: zone(-16, -2, -7, 7, 'IN-PROCESS (NS)'),
          mut: block(-9, 0, { s: 3.8, h: 40, color: 'green', glyph: 'lock', label: ['Mutex / CAS', 'shared RAM'] }),
          zDist: zone(2, 16, -7, 7, 'DISTRIBUTED (MS)'),
          raf: block(9, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'waypoints', label: ['Quorum + Lease', 'unreliable net'], tags: [{ text: 'idempotent', tone: 'violet' }] }),
        },
        links: {
          md: link('mut', 'raf', ['mut', 'raf'], { style: 'dashed', label: '10^6× slower' }),
        },
        flows: [
          { route: ['md'], kind: 'msg', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Zoom control',
      chapter: 'insight',
      title: "Choose the view that fits the problem",
      body: ["Traffic doubles, or a new team connects its system. Look at the <b>big map</b>.", "Two users claim the same short name, and only one may get it. Look at the <b>code</b>, where correctness depends on a careful rule. In an interview, say which view you use before you draw."],
      metrics: { zoom: 'adaptive', unit: 'hot path', output: 'right depth', coupling: 'low' },
      scene: {
        entities: {
          out: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'globe', label: ['Zoom Out', 'scaling / HA'] }),
          lens: block(0, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'zoomIn', label: ['Risk Compass', 'where is risk?'] }),
          inB: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'code', label: ['Zoom In', 'invariants / O(1)'] }),
        },
        links: {
          ol: link('out', 'lens', ['out', 'lens'], { heads: 'both' }),
          li: link('lens', 'inB', ['lens', 'inB'], { heads: 'both' }),
        },
        flows: [
          { route: ['ol'], kind: 'req', rate: 2.0, bounce: true },
          { route: ['li'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'URL shortener',
      chapter: 'solution',
      title: "A link shortener seen both ways",
      body: ["<b>The big map:</b> servers near users. Then application servers, a fast cache and a split database. Also an ID number service and a stream of click events.", "<b>The code:</b> a part that turns a number into a short text. An interface to the stored links. A check for a taken name. A choice between redirect codes 301 and 302."],
      metrics: { zoom: 'both', unit: 'TinyURL', output: 'full spec', coupling: 'isolated' },
      scene: {
        entities: {
          zH: zone(-20, -1, -11, 11, 'HLD · TOPOLOGY'),
          api: block(-16, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'server', label: ['Shortener', 'API pods'] }),
          rd: db(-7, -7, { r: 1.5, h: 30, glyph: 'zap', label: 'Redis' }),
          kv: db(-7, 7, { r: 1.6, h: 34, glyph: 'database', label: 'KV Shards' }),
          zL: zone(2, 20, -11, 11, 'LLD · MODULES'),
          svc: block(6, -7, { s: 3.4, h: 36, color: 'green', glyph: 'code', label: ['ShortenSvc', 'collision chk'] }),
          codec: block(6, 7, { s: 3.4, h: 36, color: 'purple', glyph: 'hash', label: ['Base62Codec', 'encode(id)'] }),
          repo: block(15, 0, { s: 3.4, h: 36, color: 'yellow', glyph: 'braces', label: ['UrlRepo', 'interface'] }),
        },
        links: {
          ar: link('api', 'rd', ['api', 'rd']),
          ak: link('api', 'kv', ['api', 'kv']),
          sr: link('svc', 'repo', ['svc', 'repo']),
          sc: link('svc', 'codec', ['svc', 'codec']),
        },
        flows: [
          { route: ['ar'], kind: 'req', rate: 2.6, tag: 'HIT' },
          { route: ['ak'], kind: 'write', rate: 1.2 },
          { route: ['sr'], kind: 'res', rate: 2.0 },
          { route: ['sc'], kind: 'msg', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Design docs',
      chapter: 'technique',
      title: "Write the design down before you build",
      body: ["Before a large build, the developer writes <b>2–4 pages</b>: the situation, goals and non-goals, the big map, the main interfaces, failures and release plan.", "It also lists <b>rejected options</b> and why. Months later, people do not have to guess. Such a document is often called an RFC, a request for comments."],
      metrics: { zoom: 'both', unit: 'RFC doc', output: 'shared plan', coupling: 'low' },
      scene: {
        entities: {
          rfc: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -110 }, 'RFC TEMPLATE', [
            '= 1. Context & Constraints (NFRs)',
            '= 2. Goals & explicit Non-Goals',
            '= 3. HLD boxes + data flow',
            '= 4. Key LLD interfaces & schema',
            '= 5. Failure modes & rollback',
            '! 6. Alternatives rejected + why',
          ], { icon: 'clipboard', w: 295 }),
          team: crowd(-14, -8, 4, 8, 5, 'reviewers'),
          ship: block(12, 6, { s: 3.6, h: 38, color: 'green', glyph: 'rocket', label: ['Aligned Ship', 'fewer rewrites'] }),
        },
        links: {
          ts: link('team', 'ship', ['team', 'ship'], { style: 'dashed', label: 'sign-off' }),
        },
        flows: [
          { route: ['ts'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Big map.</b> Services, data owners, speed demands and machine failures.</li><li><b>Code view.</b> Classes, rules, locks and states inside one service.</li><li><b>The join.</b> A small, stable contract lets each side change on its own.</li></ul>", "Use the big view for growth and failures, and the code view where rules must be exact. A tiny script needs neither document."],
      metrics: { zoom: 'both', unit: 'complete', output: 'RFC + code', coupling: 'low' },
      scene: {
        entities: {
          h: block(-12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'globe', label: ['HLD Lens', 'boxes · HA · SLO'] }),
          c: block(0, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'fileKey', label: ['Contracts', 'the bridge'] }),
          l: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'code', label: ['LLD Lens', 'types · invariants'] }),
        },
        links: {
          hc: link('h', 'c', ['h', 'c'], { heads: 'both' }),
          cl: link('c', 'l', ['c', 'l'], { heads: 'both' }),
        },
        flows: [
          { route: ['hc', 'cl'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 4. Sharding, Partitioning & Hot Keys (merges sharding + db-partition-hotkeys, 12 steps)
// ---------------------------------------------------------------------------
const sharding = lesson(
  'sharding',
  'Sharding, Partitioning & Hot Keys',
  "Learn to split a database over several machines when one machine cannot take all the writes.",
  6,
  "intermediate",
  ['shards', 'perShard', 'hottest', 'p95'],
  [
    ['write', 'write / flush'],
    ['req', 'point query'],
    ['res', 'hit / merged'],
    ['slow', 'scatter / stall'],
    ['poison', 'hot-key storm'],
  ],
  [
    { text: "Why read copies do not help with more writes", step: 0 },
    { text: "Why splitting by date or by simple remainder causes trouble", step: 1 },
    { text: "Choose a shard key, and what queries across shards cost", step: 3 },
    { text: "Handle one very popular item, for reads and for writes", step: 6 },
    { text: "Give large customers their own shard, move data live, drop old months", step: 8 },
  ],
  [
    {
      short: 'Write wall',
      chapter: 'setup',
      title: "Read copies do not add write capacity",
      body: ["A shop's database is too slow. The team adds 10 read copies, called replicas, and reading gets much faster.", "But <b>every write still goes to the one main database</b>, and every copy must repeat it. When writes grow too large for one machine, the rows must be split over several. Each part is a <span class=\"term\">shard</span>."],
      metrics: { shards: '1 primary', perShard: 120000, hottest: 100, p95: 940 },
      scene: {
        entities: {
          cli: crowd(-16, -12, -5, 5, 6, '120k writes/s'),
          pri: db(-2, 0, { r: 2.3, h: 48, glyph: 'flame', label: 'Primary (100%)', cpu: 0.99, heat: 0.92, tags: [{ text: 'write wall!', tone: 'red' }] }),
          r1: db(11, -5, { r: 1.6, h: 32, glyph: 'database', label: 'Replica 1 (replays)' }),
          r2: db(11, 5, { r: 1.6, h: 32, glyph: 'database', label: 'Replica 2 (replays)' }),
        },
        links: {
          cp: link('cli', 'pri', ['cli', 'pri']),
          p1: link('pri', 'r1', ['pri', 'r1'], { style: 'dashed', label: 'WAL' }),
          p2: link('pri', 'r2', ['pri', 'r2'], { style: 'dashed', label: 'WAL' }),
        },
        flows: [
          { route: ['cp'], kind: 'poison', rate: 4.2 },
          { route: ['p1'], kind: 'write', rate: 2.0, tag: 'WAL' },
          { route: ['p2'], kind: 'write', rate: 2.0, tag: 'WAL' },
        ],
      },
    },
    {
      short: 'Range hot',
      chapter: 'problem',
      title: "Splitting by date puts all writes in one place",
      body: ["The team first puts each month of orders on its own shard. Reading one month is easy.", "But every new order has today's date. <b>All new writes go to the newest shard</b>, while the others do almost nothing. Do not start a shard key with time. Start with the customer or source, or a hash, and then time."],
      metrics: { shards: '4 range', perShard: 100000, hottest: 95, p95: 720 },
      scene: {
        entities: {
          w: crowd(-16, -12, -5, 5, 6, 'new inserts'),
          rtr: block(-6, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'signpost', label: ['Range Router', 'by created_at'] }),
          s1: db(5, -6, { r: 1.5, h: 30, glyph: 'database', label: 'Q1 (idle 2%)', cpu: 0.02 }),
          s2: db(5, 3, { r: 1.5, h: 30, glyph: 'database', label: 'Q2 (idle 2%)', cpu: 0.02 }),
          s3: db(14, -6, { r: 1.5, h: 30, glyph: 'database', label: 'Q3 (idle 1%)', cpu: 0.01 }),
          s4: db(14, 3, { r: 2.0, h: 44, glyph: 'flame', label: 'Q4 (95%!)', cpu: 0.96, heat: 0.9, tags: [{ text: 'hot tail!', tone: 'red' }] }),
          skew: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -240 }, 'Write Share per Shard', [], {
            icon: 'chart',
            chart: 'bars',
            bars: [
              { label: 'Q1 (old)', to: 0.03, tone: 'gray', note: '2%' },
              { label: 'Q2 (old)', to: 0.03, tone: 'gray', note: '2%' },
              { label: 'Q3 (old)', to: 0.02, tone: 'gray', note: '1%' },
              { label: 'Q4 (today)', to: 0.95, tone: 'red', bold: true, note: '95% hot!' },
            ],
          }),
        },
        links: {
          wr: link('w', 'rtr', ['w', 'rtr']),
          l1: link('rtr', 's1', ['rtr', 's1'], { style: 'dashed' }),
          l4: link('rtr', 's4', ['rtr', 's4'], { label: 'all today' }),
        },
        flows: [
          { route: ['wr', 'l4'], kind: 'poison', rate: 4.0 },
          { route: ['wr', 'l1'], kind: 'req', rate: 0.3 },
        ],
      },
    },
    {
      short: 'Hash % N',
      chapter: 'problem',
      title: "A simple remainder moves most keys",
      body: ["A <span class=\"term\">hash</span> turns a user ID into a large, mixed number. The shard is the remainder after dividing by the number of shards. Writes spread evenly.", "The shop grows from <b>4 to 5 shards</b>. Now about <b>80% of the keys</b> belong somewhere else and must move. Step 10 shows a better way."],
      metrics: { shards: '4 → 5 hash', perShard: 25000, hottest: 28, p95: 480 },
      scene: {
        entities: {
          rtr: block(-13, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'hash', label: ['hash(id) % 5', '80% keys move!'], heat: 0.72, tags: [{ text: 'reshard storm', tone: 'red' }] }),
          s1: db(4, -9, { r: 1.7, h: 34, glyph: 'database', label: 'Shard 0', cpu: 0.55 }),
          s2: db(4, 0, { r: 1.7, h: 34, glyph: 'database', label: 'Shard 1', cpu: 0.58 }),
          s3: db(4, 9, { r: 1.7, h: 34, glyph: 'database', label: 'Shard 2', cpu: 0.6 }),
          s4: db(14, 0, { r: 1.8, h: 38, glyph: 'server', label: 'New Shard 4', tags: [{ text: 'backfill flood', tone: 'amber' }] }),
          move: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -245 }, 'Keys Moved (4 → 5 Shards)', [], {
            icon: 'layers',
            chart: 'stack',
            note: 'Consistent hashing / vShards move ~20% instead of 80%',
            segments: [
              { label: 'Moved (% N: 80%)', short: '80% move', value: 80, tone: 'red' },
              { label: 'Stays put (20%)', short: '20%', value: 20, tone: 'green' },
            ],
          }),
        },
        links: {
          r1: link('rtr', 's1', ['rtr', 's1']),
          r2: link('rtr', 's2', ['rtr', 's2']),
          r3: link('rtr', 's3', ['rtr', 's3']),
          mv: link('s2', 's4', ['s2', 's4'], { style: 'dashed', label: 'copy 80%' }),
        },
        flows: [
          { route: ['r1'], kind: 'write', rate: 1.6 },
          { route: ['r2'], kind: 'write', rate: 1.6 },
          { route: ['r3'], kind: 'write', rate: 1.6 },
          { route: ['mv'], kind: 'slow', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Shard key',
      chapter: 'technique',
      title: "Choose the shard key from your queries",
      body: ["The <span class=\"term\">shard key</span> is very hard to change later. Keep together what you read together: <code>tenant_id</code> for business customers, <code>user_id</code> for orders, <code>chat_id</code> for messages.", "It needs millions of different values, spread evenly. No single value, such as an empty one, should hold a large share."],
      metrics: { shards: '4 shards', perShard: 30000, hottest: 27, p95: 16 },
      scene: {
        entities: {
          rtr: block(-12, 0, { s: 4.0, h: 42, color: 'green', glyph: 'key', label: ['Shard Key', 'tenant_id'], tags: [{ text: 'high card.', tone: 'green' }] }),
          s1: db(6, -9, { r: 1.7, h: 34, glyph: 'building', label: 'Shard 1 · Acme', cpu: 0.27 }),
          s2: db(6, 0, { r: 1.7, h: 34, glyph: 'building', label: 'Shard 2 · Beta', cpu: 0.25 }),
          s3: db(6, 9, { r: 1.7, h: 34, glyph: 'building', label: 'Shard 3 · Nova', cpu: 0.26 }),
        },
        links: {
          l1: link('rtr', 's1', ['rtr', 's1']),
          l2: link('rtr', 's2', ['rtr', 's2']),
          l3: link('rtr', 's3', ['rtr', 's3']),
        },
        flows: [
          { route: ['l1'], kind: 'req', rate: 2.0 },
          { route: ['l2'], kind: 'req', rate: 2.0 },
          { route: ['l3'], kind: 'req', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Scatter trap',
      chapter: 'problem',
      title: "A query without the key asks every shard",
      body: ["The orders are split by <code>user_id</code>. Someone searches by email. The router cannot know the shard, so it asks <b>all 64 shards</b>.", "The answer is as slow as the <b>slowest</b> shard, and 47% of such queries meet at least one slow reply. Keep a small table from email to <code>user_id</code>, or a separate search index."],
      metrics: { shards: '64 shards', perShard: 1900, hottest: 45, p95: 760 },
      scene: {
        entities: {
          rtr: block(-13, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'waypoints', label: ['No Shard Key', 'broadcast 64×'], heat: 0.78, tags: [{ text: 'scatter-gather', tone: 'red' }] }),
          s1: db(6, -9, { r: 1.6, h: 32, glyph: 'database', label: 'Shard 1 · 12 ms' }),
          s2: db(6, 0, { r: 1.6, h: 32, glyph: 'database', label: 'Shard 2 · 14 ms' }),
          s3: db(6, 9, { r: 1.9, h: 40, glyph: 'alert', label: 'Shard 64 · 760 ms', cpu: 0.9, heat: 0.85, tags: [{ text: 'slowest wins', tone: 'red' }] }),
        },
        links: {
          l1: link('rtr', 's1', ['rtr', 's1']),
          l2: link('rtr', 's2', ['rtr', 's2']),
          l3: link('rtr', 's3', ['rtr', 's3']),
        },
        flows: [
          { route: ['l1'], kind: 'req', rate: 2.0 },
          { route: ['l2'], kind: 'req', rate: 2.0 },
          { route: ['l3'], kind: 'slow', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Joins & IDs',
      chapter: 'tradeoff',
      title: "Some database features stop working",
      body: ["Users and their orders may now be on different machines. The database can no longer join them, check links between them or keep a value unique across all shards. One shared ID counter also slows everything.", "Use IDs that each machine can create, such as UUIDv7. Join in your program, copy some fields, or keep each customer's data together."],
      metrics: { shards: '8 shards', perShard: 15000, hottest: 26, p95: 28 },
      scene: {
        entities: {
          app: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'merge', label: ['App Layer', 'batch enrich'], tags: [{ text: 'UUIDv7 / Snowflake', tone: 'violet' }] }),
          uDb: db(5, -5, { r: 1.8, h: 36, glyph: 'users', label: 'Users Shard' }),
          oDb: db(5, 5, { r: 1.8, h: 36, glyph: 'cart', label: 'Orders Shard' }),
          card: panel({ x: 14, y: 0, z: 0, dx: -26, dy: -46 }, 'NO LONGER FREE', [
            '! Cross-shard JOIN',
            '! Global UNIQUE / FK',
            '! Single auto-increment',
          ], { icon: 'ban', w: 195 }),
        },
        links: {
          au: link('app', 'uDb', ['app', 'uDb'], { heads: 'both' }),
          ao: link('app', 'oDb', ['app', 'oDb'], { heads: 'both' }),
        },
        flows: [
          { route: ['au'], kind: 'req', rate: 2.0, bounce: true },
          { route: ['ao'], kind: 'req', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Read-hot',
      chapter: 'solution',
      title: "Keep a very popular item in each server",
      body: ["A sale page receives <b>100k reads each second</b>. All of them go to one shard, which cannot cope.", "Keep a copy for <b>2 seconds</b> in the memory of each application server. When it expires, let each server send only one request, and the others wait for it. This is called <span class=\"term\">singleflight</span>."],
      callout: {
        kind: 'tip',
        text: "With 20 servers, the database then receives only about 10 reads each second.",
      },
      metrics: { shards: '8 shards', perShard: 1200, hottest: 14, p95: 2 },
      scene: {
        entities: {
          vip: crowd(-16, -12, -5, 5, 7, '100k reads/s'),
          p1: block(-2, -5, { s: 3.6, h: 36, color: 'green', glyph: 'zap', label: ['Pod 1 · L1', 'TTL 2 s'], tags: [{ text: '0.5 qps DB', tone: 'green' }] }),
          p2: block(-2, 5, { s: 3.6, h: 36, color: 'green', glyph: 'zap', label: ['Pod 2 · L1', 'TTL 2 s'], tags: [{ text: '0.5 qps DB', tone: 'green' }] }),
          s3: db(12, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Shard 3', cpu: 0.08, tags: [{ text: '1 req / 2 s ✓', tone: 'green' }] }),
        },
        links: {
          v1: link('vip', 'p1', ['vip', 'p1']),
          v2: link('vip', 'p2', ['vip', 'p2']),
          d1: link('p1', 's3', ['p1', 's3'], { style: 'dashed', label: 'singleflight' }),
          d2: link('p2', 's3', ['p2', 's3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['v1'], kind: 'res', rate: 3.6, tag: 'HIT' },
          { route: ['v2'], kind: 'res', rate: 3.6, tag: 'HIT' },
          { route: ['d1'], kind: 'ping', rate: 0.4, tag: 'MISS' },
          { route: ['d2'], kind: 'ping', rate: 0.4 },
        ],
      },
    },
    {
      short: 'Write-hot',
      chapter: 'solution',
      title: "Split a popular counter into 10 parts",
      body: ["A video gets <b>100k likes each second</b>. A cache does not help, because these are writes to one counter.", "Add a random number from 0 to 9 to the key: <code>likes:42#0</code> to <code>likes:42#9</code>. The writes spread over 10 shards. Every second, a background job adds the 10 parts and stores the total for readers."],
      metrics: { shards: '10 salted', perShard: 10000, hottest: 11, p95: 18 },
      scene: {
        entities: {
          rt: block(-13, 0, { s: 4.0, h: 44, color: 'green', glyph: 'split', label: ['Salt Router', 'likes:42#{0..9}'], tags: [{ text: 'only hot keys', tone: 'green' }] }),
          b0: db(1, -9, { r: 1.6, h: 32, glyph: 'layers', label: 'Shard A (#0..2)', cpu: 0.28 }),
          b1: db(1, 0, { r: 1.6, h: 32, glyph: 'layers', label: 'Shard B (#3..6)', cpu: 0.3 }),
          b2: db(1, 9, { r: 1.6, h: 32, glyph: 'layers', label: 'Shard C (#7..9)', cpu: 0.29 }),
          agg: block(13, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'merge', label: ['Async Rollup', 'SUM every 1 s'], tags: [{ text: 'O(1) read', tone: 'violet' }] }),
        },
        links: {
          l0: link('rt', 'b0', ['rt', 'b0']),
          l1: link('rt', 'b1', ['rt', 'b1']),
          l2: link('rt', 'b2', ['rt', 'b2']),
          a0: link('b0', 'agg', ['b0', 'agg'], { style: 'dashed' }),
          a1: link('b1', 'agg', ['b1', 'agg'], { style: 'dashed' }),
          a2: link('b2', 'agg', ['b2', 'agg'], { style: 'dashed' }),
        },
        flows: [
          { route: ['l0'], kind: 'write', rate: 2.2 },
          { route: ['l1'], kind: 'write', rate: 2.2 },
          { route: ['l2'], kind: 'write', rate: 2.2 },
          { route: ['a1'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'VIP directory',
      chapter: 'technique',
      title: "Give a very large customer its own shard",
      body: ["One large customer creates 40% of all traffic. It shares a shard with 500 small companies and slows them all.", "Keep a small table: customer ID to shard. This is a <span class=\"term\">directory</span>. Normal customers are still placed by hash. The large one gets its own machine. Cache this table, because every request reads it."],
      metrics: { shards: 'pool + VIP', perShard: 22000, hottest: 24, p95: 14 },
      scene: {
        entities: {
          dir: block(-13, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'map', label: ['Directory Map', 'cached in GW'], tags: [{ text: 'O(1) lookup', tone: 'green' }] }),
          pool: db(5, -5, { r: 1.8, h: 36, glyph: 'users', label: 'Shared Pool (500)' }),
          vip: db(5, 5, { r: 2.0, h: 44, glyph: 'building', label: 'Dedicated VIP', tags: [{ text: 'isolated ✓', tone: 'violet' }] }),
          card: panel({ x: 14, y: 0, z: 0, dx: -24, dy: -46 }, 'PROS & CONS', [
            '= Pin noisy whales safely',
            '= Noisy tenant cannot slow others',
            '! Directory must stay HA',
          ], { icon: 'scale', w: 190 }),
        },
        links: {
          dp: link('dir', 'pool', ['dir', 'pool']),
          dv: link('dir', 'vip', ['dir', 'vip']),
        },
        flows: [
          { route: ['dp'], kind: 'req', rate: 2.2 },
          { route: ['dv'], kind: 'write', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Live splits',
      chapter: 'technique',
      title: "Use many small buckets, and move them one by one",
      body: ["Do not tie keys to machines. Tie each key to one of <b>1,024 buckets</b>, and tie buckets to machines. These are <span class=\"term\">virtual shards</span>.", "To add a machine, copy one bucket and send over the new changes. Stop writes to that bucket for a moment. Then point it to the new machine."],
      metrics: { shards: '1,024 vShards', perShard: 18000, hottest: 22, p95: 16 },
      scene: {
        entities: {
          map: block(-13, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'layers', label: ['vShard Table', '0..1023 buckets'], tags: [{ text: 'brief pause, switch', tone: 'green' }] }),
          nA: db(2, -5, { r: 1.8, h: 36, glyph: 'server', label: 'Node A (0..511)', cpu: 0.42 }),
          nB: db(2, 5, { r: 1.8, h: 36, glyph: 'server', label: 'Node B (512..)', cpu: 0.42 }),
          nC: db(14, 0, { r: 1.8, h: 38, glyph: 'rocket', label: 'New Node C', tags: [{ text: 'change catch-up', tone: 'blue' }] }),
        },
        links: {
          ma: link('map', 'nA', ['map', 'nA']),
          mb: link('map', 'nB', ['map', 'nB']),
          bc: link('nB', 'nC', ['nB', 'nC'], { style: 'dashed', label: 'stream bucket' }),
        },
        flows: [
          { route: ['ma'], kind: 'req', rate: 2.0 },
          { route: ['mb'], kind: 'req', rate: 1.8 },
          { route: ['bc'], kind: 'write', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Time pruning',
      chapter: 'solution',
      title: "Drop old months in one step",
      body: ["Inside one database, split a table of events by month. A query for one month then skips the others, if the filter does not wrap the date in a function.", "To remove an old month, drop its part: <code>DROP TABLE events_2024_01</code>. It takes seconds or less. First detach it with <code>DETACH PARTITION CONCURRENTLY</code>, or the whole table is locked. This is not sharding."],
      metrics: { shards: '24 monthly', perShard: 8000, hottest: 20, p95: 11 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'clean WHERE' }),
          pr: block(-2, 0, { s: 4.0, h: 42, color: 'green', glyph: 'filter', label: ['Partition Pruner', '23 skipped ✓'], tags: [{ text: 'static prune', tone: 'green' }] }),
          cur: db(12, -5, { r: 1.8, h: 38, glyph: 'zap', label: '2026_12 (HIT)' }),
          old: db(12, 5, { r: 1.6, h: 30, glyph: 'ban', label: '2024_01 dropped' }),
        },
        links: {
          qp: link('q', 'pr', ['q', 'pr']),
          pc: link('pr', 'cur', ['pr', 'cur'], { heads: 'both' }),
          po: link('pr', 'old', ['pr', 'old'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qp', 'pc'], kind: 'res', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Choose the key well.</b> Match your queries, spread evenly and do not start with time.</li><li><b>Treat popular keys apart.</b> Cache popular reads, and split popular counters.</li><li><b>Plan the moves.</b> Use many small buckets, and a directory for very large customers.</li></ul>", "Shard only when one machine cannot take the writes or hold the data. Until then, keep one database."],
      metrics: { shards: 'balanced', perShard: 15000, hottest: 18, p95: 12 },
      scene: {
        entities: {
          rtr: block(-12, 0, { s: 4.0, h: 42, color: 'green', glyph: 'share', label: ['Smart Router', 'vShards + salt'] }),
          s1: db(2, -5, { r: 1.7, h: 34, glyph: 'database', label: 'Shard A', cpu: 0.25 }),
          s2: db(2, 5, { r: 1.7, h: 34, glyph: 'database', label: 'Shard B', cpu: 0.25 }),
          card: panel({ x: 12, y: 0, z: 0, dx: -24, dy: -58 }, 'PLAYBOOK', [
            '= Read hot → L1 + singleflight',
            '= Write hot → salt #0..#9',
            '= VIP whale → directory pin',
            '= Time logs → drop old partition',
          ], { icon: 'listChecks', w: 225 }),
        },
        links: {
          r1: link('rtr', 's1', ['rtr', 's1']),
          r2: link('rtr', 's2', ['rtr', 's2']),
        },
        flows: [
          { route: ['r1'], kind: 'res', rate: 2.2 },
          { route: ['r2'], kind: 'res', rate: 2.2 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 5. Rate Limiting, Shedding & Backpressure (override, 12 steps)
// ---------------------------------------------------------------------------
const rateLimiting = lesson(
  'rate-limiting',
  'Rate Limiting, Shedding & Backpressure',
  "Learn to refuse extra requests early, so that a busy service stays useful for everyone else.",
  6,
  "intermediate",
  ['abuser', 'served', 'apiCpu', 'limited'],
  [
    ['req', 'normal user'],
    ['poison', 'flood / burst'],
    ['res', 'allowed (200)'],
    ['kill', '429 rejected'],
    ['slow', 'low priority'],
  ],
  [
    { text: "The burst at the edge of a fixed window", step: 1 },
    { text: "Allowing short bursts or sending at a steady rate", step: 3 },
    { text: "One shared limit on many servers, and its price", step: 5 },
    { text: "Limits that adapt, and dropping less important work", step: 7 },
    { text: "Telling callers to wait, and failing open or closed", step: 9 },
  ],
  [
    {
      short: 'Unbounded',
      chapter: 'problem',
      title: "One faulty client starves all real users",
      body: ["A partner's program has a bug. It calls a shop's API <b>5,000 times each second</b>.", "The servers spend everything on it. The database is 99% busy, and requests from real customers time out. A limit for each client is needed, also without any attacker."],
      metrics: { abuser: 5000, served: 38, apiCpu: 99, limited: 0 },
      scene: {
        entities: {
          bot: block(-14, -5, { s: 3.8, h: 40, color: 'orange', glyph: 'bot', label: ['Runaway Script', '5,000 req/s'], heat: 0.9, tags: [{ text: 'unbounded', tone: 'red' }] }),
          real: crowd(-16, -12, 2, 8, 5, 'real users'),
          api: block(2, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'flame', label: ['API Fleet', 'CPU 99%!'], cpu: 0.99, heat: 0.92 }),
          db1: db(14, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Primary DB', cpu: 0.96 }),
        },
        links: {
          ba: link('bot', 'api', ['bot', 'api']),
          ra: link('real', 'api', ['real', 'api']),
          ad: link('api', 'db1', ['api', 'db1']),
        },
        flows: [
          { route: ['ba'], kind: 'poison', rate: 4.5 },
          { route: ['ra'], kind: 'slow', rate: 1.0 },
          { route: ['ad'], kind: 'poison', rate: 3.6 },
        ],
      },
    },
    {
      short: 'Fixed window',
      chapter: 'problem',
      title: "Counting by minute allows double bursts",
      body: ["The shop allows 100 requests each minute and resets the count on the minute. This is a <span class=\"term\">fixed window</span>.", "A client sends <b>100 at 00:59</b> and another <b>100 at 01:01</b>. Both are allowed. So the servers get 200 requests in 2 seconds, twice what was planned."],
      metrics: { abuser: 200, served: 84, apiCpu: 86, limited: 0 },
      scene: {
        entities: {
          w1: block(-12, -3, { s: 3.8, h: 38, color: 'blue', glyph: 'clock', label: ['Window 00:xx', '100 at :59'] }),
          w2: block(-2, -3, { s: 3.8, h: 38, color: 'purple', glyph: 'clock', label: ['Window 01:xx', '100 at :01'] }),
          seam: block(11, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'alert', label: ['2 s Edge Burst', '200 reqs!'], heat: 0.85, tags: [{ text: '2× limit!', tone: 'red' }] }),
          burst: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -255 }, 'Fixed vs Sliding Burst (100/min)', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0, maxX: 120, minY: 0, maxY: 220,
            xMinLabel: '00:00', xMaxLabel: '02:00', xLabel: 'window edge @ 01:00',
            yMinLabel: '0', yMaxLabel: '200',
            threshold: 100, thresholdLabel: '100/min cap',
            series: [
              { label: 'Sliding counter', tone: 'green', points: [[0, 20], [30, 65], [58, 98], [62, 100], [90, 82], [120, 45]] },
              { label: 'Fixed (2× burst)', tone: 'red', points: [[0, 15], [45, 22], [58, 100], [60, 200], [64, 196], [90, 50], [120, 20]] },
            ],
          }),
        },
        links: {
          l1: link('w1', 'seam', ['w1', 'seam']),
          l2: link('w2', 'seam', ['w2', 'seam']),
        },
        flows: [
          { route: ['l1'], kind: 'poison', rate: 3.2 },
          { route: ['l2'], kind: 'poison', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Sliding win',
      chapter: 'technique',
      title: "Look at the last minute, not the clock minute",
      body: ["Instead, look back one minute from now. You can store the time of every request. This is exact but needs much memory.", "A cheaper way keeps <b>2 numbers</b>: the current count and the last count, with part of the last added. This is a <span class=\"term\">sliding window counter</span>. In one Cloudflare test, only 0.003% of requests were judged wrongly."],
      metrics: { abuser: 100, served: 97, apiCpu: 58, limited: 4900 },
      scene: {
        entities: {
          zTop: zone(-16, 15, -8, -1, 'SLIDING LOG · EXACT'),
          log: db(-2, -4.5, { r: 1.8, h: 34, glyph: 'listOrdered', label: 'Sorted Set [t1..tN]', tags: [{ text: 'heavy RAM', tone: 'amber' }] }),
          zBot: zone(-16, 15, 1, 8, 'SLIDING COUNTER · O(1)'),
          ctr: block(-2, 4.5, { s: 4.2, h: 38, color: 'green', glyph: 'gauge', label: ['prev×overlap + curr', '2 ints / user'], tags: [{ text: 'approximate', tone: 'green' }] }),
        },
        links: {
          lc: link('log', 'ctr', ['log', 'ctr'], { style: 'dashed', label: 'prefer' }),
        },
        flows: [
          { route: ['lc'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Token bucket',
      chapter: 'solution',
      title: "A token bucket allows short bursts",
      body: ["Each client gets a bucket that holds up to <code>b</code> tokens. It refills with <code>r</code> tokens each second. Each request takes one. An empty bucket means the answer <code>429</code>, \"too many\".", "A person who opens a page can use many at once. A program that never stops is held to the steady rate. This is a <span class=\"term\">token bucket</span>."],
      metrics: { abuser: 100, served: 99, apiCpu: 46, limited: 4900 },
      scene: {
        entities: {
          inB: crowd(-16, -12, -5, 5, 6, 'bursty traffic'),
          bkt: block(-2, 0, { s: 4.4, h: 48, color: 'green', glyph: 'inbox', label: ['Token Bucket', 'cap b · refill r/s'], tags: [{ text: 'allows bursts', tone: 'green' }] }),
          ok: block(12, -5, { s: 3.6, h: 36, color: 'blue', glyph: 'circleCheck', label: ['200 OK', 'token spent'] }),
          rej: block(12, 5, { s: 3.6, h: 36, color: 'orange', glyph: 'ban', label: ['429 Rejected', 'bucket empty'] }),
        },
        links: {
          ib: link('inB', 'bkt', ['inB', 'bkt']),
          bo: link('bkt', 'ok', ['bkt', 'ok']),
          br: link('bkt', 'rej', ['bkt', 'rej'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ib', 'bo'], kind: 'res', rate: 2.8 },
          { route: ['br'], kind: 'kill', rate: 1.8, tag: 'DROP' },
        ],
      },
    },
    {
      short: 'Leaky bucket',
      chapter: 'technique',
      title: "A leaky bucket sends at a steady rate",
      body: ["A bank that the shop calls cannot take bursts. Put requests in a queue of fixed size, and release them at a <b>steady rate</b>. When the queue is full, drop new ones. This is a <span class=\"term\">leaky bucket</span>.", "GCRA is a related method with one timestamp. It limits like a token bucket, but does not queue."],
      metrics: { abuser: 100, served: 98, apiCpu: 42, limited: 4900 },
      scene: {
        entities: {
          burst: crowd(-16, -12, -5, 5, 6, 'jagged spikes'),
          q: queue(-4, 0, 5, [1, 0], { label: 'fixed bucket' }),
          drip: block(7, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'waves', label: ['Constant Drip', '100/s smooth'], tags: [{ text: 'flat egress', tone: 'blue' }] }),
          bank: block(16, 0, { s: 3.4, h: 36, color: 'green', glyph: 'shield', label: ['Partner API', 'happy ✓'] }),
        },
        links: {
          bq: link('burst', 'q', ['burst', 'q']),
          qd: link('q', 'drip', ['q', 'drip']),
          db: link('drip', 'bank', ['drip', 'bank']),
        },
        flows: [
          { route: ['bq'], kind: 'poison', rate: 3.8 },
          { route: ['qd', 'db'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Redis Lua',
      chapter: 'technique',
      title: "Share one count between many gateways",
      body: ["The shop has 20 gateways and one counter in Redis. All read \"1 token left\" at once, and all let a request through.", "Run the check and the update as <b>one script inside Redis</b>. Redis runs it without interruption, in one trip. No two gateways can use the same token."],
      metrics: { abuser: 100, served: 99, apiCpu: 48, limited: 4900 },
      scene: {
        entities: {
          gw1: block(-12, -5, { s: 3.6, h: 36, color: 'blue', glyph: 'signpost', label: ['Gateway 1', 'EVALSHA'] }),
          gw2: block(-12, 5, { s: 3.6, h: 36, color: 'blue', glyph: 'signpost', label: ['Gateway 2', 'EVALSHA'] }),
          red: db(2, 0, { r: 2.1, h: 46, glyph: 'lock', label: 'Redis Lua (atomic)', tags: [{ text: '1 RTT · no race', tone: 'green' }] }),
          api: block(14, 0, { s: 3.6, h: 38, color: 'green', glyph: 'server', label: ['API Pool', 'protected'] }),
        },
        links: {
          g1: link('gw1', 'red', ['gw1', 'red'], { heads: 'both' }),
          g2: link('gw2', 'red', ['gw2', 'red'], { heads: 'both' }),
          ra: link('red', 'api', ['red', 'api']),
        },
        flows: [
          { route: ['g1'], kind: 'req', rate: 2.4, bounce: true },
          { route: ['g2'], kind: 'req', rate: 2.4, bounce: true },
          { route: ['ra'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Local sync',
      chapter: 'tradeoff',
      title: "Count locally to save a trip",
      body: ["Asking Redis for each request adds 1–2 ms, and at 1M requests each second Redis is overloaded. So each gateway counts <b>in its own memory</b> and sends changes every 100 ms.", "The price: clients can pass the limit for a short time. More gateways, longer gaps and bigger bursts make it worse. Give each gateway a share of the limit."],
      metrics: { abuser: 105, served: 99, apiCpu: 39, limited: 4895 },
      scene: {
        entities: {
          gw1: block(-11, -5, { s: 3.8, h: 38, color: 'green', glyph: 'zap', label: ['GW 1 · L1', '0 ms check'] }),
          gw2: block(-11, 5, { s: 3.8, h: 38, color: 'green', glyph: 'zap', label: ['GW 2 · L1', '0 ms check'] }),
          red: db(5, 0, { r: 1.9, h: 40, glyph: 'refresh', label: 'Redis Sync', tags: [{ text: 'every 100 ms', tone: 'blue' }] }),
          note: block(14, 0, { s: 3.4, h: 34, color: 'yellow', glyph: 'scale', label: ['Split limit', 'per gateway'] }),
        },
        links: {
          g1: link('gw1', 'red', ['gw1', 'red'], { style: 'dashed', heads: 'both' }),
          g2: link('gw2', 'red', ['gw2', 'red'], { style: 'dashed', heads: 'both' }),
        },
        flows: [
          { route: ['g1'], kind: 'res', rate: 0.9, bounce: true },
          { route: ['g2'], kind: 'res', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      short: 'Adaptive AIMD',
      chapter: 'insight',
      title: "A fixed rate limit ages badly",
      body: ["The limit is 1,000 requests each second, fine when each takes 20 ms. A slow query makes each take 200 ms. Now <b>10 times more</b> requests run at once, and the servers fail.", "Limit requests <b>in progress</b> instead. Raise the limit slowly while delay stays flat. Halve it quickly when queues grow."],
      metrics: { abuser: 80, served: 100, apiCpu: 66, limited: 4920 },
      scene: {
        entities: {
          mon: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'activity', label: ['RTT Observer', 'minRTT vs cur'], tags: [{ text: 'AIMD loop', tone: 'violet' }] }),
          lim: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'gauge', label: ['Dynamic Gate', 'in-flight cap'], tags: [{ text: 'self-tuning ✓', tone: 'green' }] }),
          svc: block(13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Service', '66% sweet spot'], cpu: 0.66 }),
          aimd: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -250 }, 'AIMD Concurrency Sawtooth', [], {
            icon: 'activity',
            chart: 'curve',
            minX: 0, maxX: 100, minY: 0, maxY: 160,
            xMinLabel: 't0', xMaxLabel: 't100', xLabel: 'RTT spike → halve fast',
            yMinLabel: '0', yMaxLabel: '160',
            threshold: 110, thresholdLabel: 'overload',
            series: [
              { label: 'In-flight limit', tone: 'green', points: [[0, 40], [20, 75], [40, 112], [44, 56], [66, 94], [82, 118], [86, 59], [100, 84]] },
              { label: 'Static cap', tone: 'amber', dashed: true, points: [[0, 120], [100, 120]] },
            ],
          }),
        },
        links: {
          lm: link('svc', 'mon', ['svc', 'mon'], { style: 'dashed', label: 'p95 drift' }),
          ml: link('mon', 'lim', ['mon', 'lim'], { label: 'halve/grow' }),
          ls: link('lim', 'svc', ['lim', 'svc']),
        },
        flows: [
          { route: ['ls'], kind: 'req', rate: 2.8 },
          { route: ['lm', 'ml'], kind: 'msg', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Load shedding',
      chapter: 'solution',
      title: "Drop the least important work first",
      body: ["It is a sale day, and the shop is overloaded. Mark each request: payment and login first, browsing second, recommendations last.", "Drop the last group at <b>70%</b> load and browsing at 85%. Customers can still pay."],
      metrics: { abuser: 100, served: 100, apiCpu: 68, limited: 4900 },
      scene: {
        entities: {
          inB: crowd(-16, -12, -5, 5, 6, 'surge mix'),
          sh: block(-2, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'filter', label: ['Priority Shed', 'P0 > P1 > P2'] }),
          p0: block(12, -6, { s: 3.8, h: 40, color: 'green', glyph: 'cart', label: ['P0 Checkout', '100% served ✓'], tags: [{ text: 'protected', tone: 'green' }] }),
          p2: block(12, 6, { s: 3.6, h: 34, color: 'slab', glyph: 'ban', label: ['P2 Recs / Logs', 'shed gracefully'], tags: [{ text: 'fallback cache', tone: 'amber' }] }),
        },
        links: {
          is: link('inB', 'sh', ['inB', 'sh']),
          s0: link('sh', 'p0', ['sh', 'p0']),
          s2: link('sh', 'p2', ['sh', 'p2'], { style: 'dashed' }),
        },
        flows: [
          { route: ['is', 's0'], kind: 'res', rate: 3.0 },
          { route: ['s2'], kind: 'slow', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Backpressure',
      chapter: 'technique',
      title: "Refuse fast and say when to return",
      body: ["A queue without a limit hides overload until memory is full. Give each queue a maximum.", "Answer <code>429</code> or <code>503</code> at once, with a <code>Retry-After</code> header that says how long to wait. Clients should wait longer each time, with a random part. A quick refusal costs little."],
      metrics: { abuser: 40, served: 99, apiCpu: 54, limited: 4960 },
      scene: {
        entities: {
          cli: block(-14, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'smartphone', label: ['Smart Client', 'backoff + jitter'] }),
          gw: block(-1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['Bounded Gate', 'queue max 200'], tags: [{ text: 'no OOM', tone: 'green' }] }),
          db1: db(13, 0, { r: 1.9, h: 40, glyph: 'database', label: 'DB (steady)', cpu: 0.54 }),
        },
        links: {
          cg: link('cli', 'gw', ['cli', 'gw'], { label: 'req' }),
          gc: link('gw', 'cli', ['gw', 'cli'], { style: 'dashed', label: '429 Retry-After' }),
          gd: link('gw', 'db1', ['gw', 'db1']),
        },
        flows: [
          { route: ['cg', 'gd'], kind: 'req', rate: 2.2 },
          { route: ['gc'], kind: 'kill', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Fail open/closed',
      chapter: 'tradeoff',
      title: "Decide what happens if the limiter fails",
      body: ["One day Redis, which holds the counts, does not answer. Should requests pass or be refused?", "For login, reading and checkout, <span class=\"term\">fail open</span>: let them pass, with a local safety limit. For costly things, such as AI calls or SMS, <b>fail closed</b>: refuse them, to protect money and security."],
      metrics: { abuser: 100, served: 99, apiCpu: 60, limited: 4900 },
      scene: {
        entities: {
          dead: db(-12, 0, { r: 1.9, h: 40, glyph: 'unplug', label: 'Limiter Down!', heat: 0.9, dead: 0.5 }),
          open: block(4, -5, { s: 4.0, h: 40, color: 'green', glyph: 'shield', label: ['Fail-Open', 'checkout / auth'], tags: [{ text: 'stay online', tone: 'green' }] }),
          closed: block(4, 5, { s: 4.0, h: 40, color: 'orange', glyph: 'lock', label: ['Fail-Closed', 'LLM / billing'], tags: [{ text: 'protect cost', tone: 'amber' }] }),
        },
        links: {
          do: link('dead', 'open', ['dead', 'open'], { style: 'dashed' }),
          dc: link('dead', 'closed', ['dead', 'closed'], { style: 'dashed' }),
        },
        flows: [
          { route: ['do'], kind: 'res', rate: 2.4 },
          { route: ['dc'], kind: 'kill', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Choose the method.</b> A token bucket allows bursts, and a leaky bucket queue sends evenly.</li><li><b>Share with care.</b> A Redis script is exact, and local counts are faster but loose.</li><li><b>Protect under load.</b> Drop unimportant work, keep queues short and choose fail open or closed.</li></ul>", "Use limits on any API that others can call. A private tool with a few known users may not need them."],
      metrics: { abuser: 40, served: 100, apiCpu: 52, limited: 4960 },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -108 }, 'LIMITING STACK', [
            '= Edge: WAF + IP Token Bucket',
            '= GW: local + Redis Lua sync',
            '= Service: AIMD concurrency',
            '= Shed: drop P2, keep P0 100%',
            '= Fail: open vs closed policy',
          ], { icon: 'listChecks', w: 280 }),
          ok: block(0, 7, { s: 3.6, h: 36, color: 'green', glyph: 'shield', label: ['Protected', 'steady p99'] }),
        },
        links: {},
        flows: [],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 6. Logs, Metrics, Traces & OpenTelemetry (override, 12 steps)
// ---------------------------------------------------------------------------
const observability = lesson(
  'observability',
  'Logs, Metrics, Traces & OpenTelemetry',
  "Learn to find why a live system fails, using numbers, logs and the path of each request.",
  6,
  "intermediate",
  ['detect', 'locate', 'p99', 'cardinality'],
  [
    ['req', 'normal telemetry'],
    ['mine', 'traced request'],
    ['res', 'root cause found'],
    ['kill', 'error / burn'],
    ['slow', 'cardinality bloat'],
  ],
  [
    { text: "Watching known problems against explaining new ones", step: 0 },
    { text: "Useful logs and the main numbers to measure", step: 2 },
    { text: "Why too many label values break the metrics store", step: 5 },
    { text: "Traces, keeping the useful ones and OpenTelemetry", step: 6 },
    { text: "Alerts that follow user pain, and one outage solved", step: 9 },
  ],
  [
    {
      short: 'Mon vs Obs',
      chapter: 'setup',
      title: "Something is broken, but why?",
      body: ["A shop's on-call engineer is woken at night. One customer's orders time out, but all dashboards look normal.", "<span class=\"term\">Monitoring</span> asks questions that you prepared. For example: \"is the disk full?\" <b>Observability</b> lets you ask new ones about live data, and find failures that you never expected."],
      metrics: { detect: '45 min', locate: '—', p99: 2100, cardinality: 'bounded' },
      scene: {
        entities: {
          blind: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'eyeOff', label: ['“Site is slow”', 'no context'], heat: 0.85, tags: [{ text: 'guessing', tone: 'red' }] }),
          obs: block(2, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'search', label: ['Observability', 'ask new Qs'] }),
          why: block(14, 0, { s: 3.8, h: 40, color: 'green', glyph: 'circleCheck', label: ['Root Cause', 'tenant + pod'], tags: [{ text: 'fast MTTR', tone: 'green' }] }),
        },
        links: {
          bo: link('blind', 'obs', ['blind', 'obs']),
          ow: link('obs', 'why', ['obs', 'why']),
        },
        flows: [
          { route: ['bo'], kind: 'kill', rate: 2.0 },
          { route: ['ow'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Three pillars',
      chapter: 'insight',
      title: "Three kinds of data, linked by one number",
      body: ["<b>Metrics</b> are cheap counts over time, good for alerts. <b>Logs</b> tell details of single events. A <b>trace</b> follows one request through every service and shows where time went.", "Give all three the same <span class=\"term\">trace ID</span>. Then the engineer can jump from a spike in a graph to the exact event."],
      metrics: { detect: '2 min', locate: '8 min', p99: 220, cardinality: 'bounded' },
      scene: {
        entities: {
          met: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'chartLine', label: ['Metrics', 'cheap · alerts'], tags: [{ text: 'WHEN?', tone: 'blue' }] }),
          trc: block(0, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'route', label: ['Traces', 'spans · path'], tags: [{ text: 'WHERE?', tone: 'violet' }] }),
          log: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'scroll', label: ['JSON Logs', 'rich payload'], tags: [{ text: 'WHY?', tone: 'green' }] }),
        },
        links: {
          mt: link('met', 'trc', ['met', 'trc'], { label: 'exemplar' }),
          tl: link('trc', 'log', ['trc', 'log'], { label: 'trace_id' }),
        },
        flows: [
          { route: ['mt', 'tl'], kind: 'mine', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Struct logs',
      chapter: 'technique',
      title: "Write logs that a program can search",
      body: ["The log line <code>\"ERR failed checkout user=42\"</code> is hard to search. Write each event as <b>JSON</b>: named fields on one line.", "Include time, level, service, trace ID, customer, error code and duration. Remove secrets before writing: never log passwords, card numbers or tokens."],
      metrics: { detect: '2 min', locate: '6 min', p99: 190, cardinality: 'bounded' },
      scene: {
        entities: {
          svc: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Checkout Svc', 'JSON logger'] }),
          card: panel({ x: 3, y: 0, z: 0, dx: -100, dy: -66 }, 'STRUCTURED LOG EVENT', [
            '{ "lvl":"error", "op":"charge",',
            '  "trace_id":"4bf92f3577b3",',
            '  "tenant":"acme", "ms":812,',
            '  "code":"SHARD_TIMEOUT" }',
          ], { icon: 'braces', w: 265 }),
          idx: db(14, 0, { r: 1.8, h: 38, glyph: 'search', label: 'Log Store' }),
        },
        links: {
          si: link('svc', 'idx', ['svc', 'idx'], { style: 'dashed', label: 'no PII' }),
        },
        flows: [
          { route: ['si'], kind: 'req', rate: 2.4 },
        ],
      },
    },
    {
      short: 'RED vs USE',
      chapter: 'technique',
      title: "Measure a few things everywhere",
      body: ["For every service, measure three things: request <b>rate</b>, <b>errors</b> and <b>duration</b>. This set is called <span class=\"term\">RED</span>.", "For every processor, disk and queue, measure how busy it is, how much work waits and its errors. This is called USE. Together they cover most dashboards."],
      metrics: { detect: '1 min', locate: '5 min', p99: 180, cardinality: 'bounded' },
      scene: {
        entities: {
          zR: zone(-16, -2, -7, 7, 'RED · SERVICES'),
          red: block(-9, 0, { s: 4.0, h: 44, color: 'green', glyph: 'activity', label: ['Rate · Errors', 'Duration'], tags: [{ text: 'user view', tone: 'green' }] }),
          zU: zone(2, 16, -7, 7, 'USE · RESOURCES'),
          use: block(9, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'cpu', label: ['Util · Saturation', 'Errors'], tags: [{ text: 'infra view', tone: 'blue' }] }),
          mat: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -235 }, 'RED vs USE Coverage', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['Target', 'Throughput', 'Queue / Lag'],
            rows: [
              { label: 'RED', cells: [{ text: 'Services', tone: 'good' }, { text: 'Rate (req/s)', tone: 'info' }, { text: 'Duration p99', tone: 'warn' }] },
              { label: 'USE', cells: [{ text: 'CPU / Disk', tone: 'info' }, { text: 'Utilization %', tone: 'good' }, { text: 'Saturation', tone: 'bad' }] },
            ],
          }),
        },
        links: {
          ru: link('red', 'use', ['red', 'use'], { style: 'dashed', heads: 'both', label: 'correlate' }),
        },
        flows: [
          { route: ['ru'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Golden sigs',
      chapter: 'insight',
      title: "Never average slow-request values",
      body: ["The key signals are delay, traffic, errors and fullness. For delay, look at <span class=\"term\">p99</span>: 99 of 100 requests are faster.", "Ten servers each report a p99. Their average can hide one server that stalls for 10 s. Send counts in delay ranges (histograms), add them up, then calculate one true p99."],
      metrics: { detect: '1 min', locate: '4 min', p99: 210, cardinality: 'bounded' },
      scene: {
        entities: {
          p1: block(-12, -5, { s: 3.4, h: 34, color: 'green', glyph: 'server', label: ['Pod 1..9', 'p99 = 80 ms'] }),
          p2: block(-12, 5, { s: 3.4, h: 36, color: 'orange', glyph: 'alert', label: ['Pod 10', 'p99 = 9 s!'], heat: 0.85 }),
          hist: db(3, 0, { r: 2.0, h: 44, glyph: 'chart', label: 'HDR Histograms', tags: [{ text: 'mergeable!', tone: 'green' }] }),
          out: block(14, 0, { s: 3.6, h: 38, color: 'purple', glyph: 'gauge', label: ['True Fleet p99', 'catches Pod 10'] }),
        },
        links: {
          l1: link('p1', 'hist', ['p1', 'hist']),
          l2: link('p2', 'hist', ['p2', 'hist']),
          ho: link('hist', 'out', ['hist', 'out']),
        },
        flows: [
          { route: ['l1'], kind: 'req', rate: 2.0 },
          { route: ['l2'], kind: 'kill', rate: 2.8 },
          { route: ['ho'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Cardinality',
      chapter: 'problem',
      title: "Too many label values break the store",
      body: ["Each metric has labels, such as the route. Each different combination is stored as its own series in memory.", "The engineer adds the user ID as a label. With <code>1M users × 50 paths = 50M series</code>, the metric database crashes. Put such IDs in <b>logs and traces</b>, and keep labels to a short list."],
      callout: {
        kind: 'warn',
        text: "Write <code>/users/:id</code> and not <code>/users/42</code> in a label.",
      },
      metrics: { detect: 'blind', locate: '—', p99: 1800, cardinality: '100M OOM!' },
      scene: {
        entities: {
          bad: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'alert', label: ['Bad Labels', 'user_id · raw URL'], heat: 0.9, tags: [{ text: '100M series', tone: 'red' }] }),
          tsdb: db(2, 0, { r: 2.2, h: 46, glyph: 'flame', label: 'Prometheus OOM', cpu: 0.99, heat: 0.92 }),
          good: block(14, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Bounded Tags', 'az · /users/:id'], tags: [{ text: '< 100k safe', tone: 'green' }] }),
        },
        links: {
          bt: link('bad', 'tsdb', ['bad', 'tsdb']),
          tg: link('tsdb', 'good', ['tsdb', 'good'], { style: 'dashed', label: 'normalize' }),
        },
        flows: [
          { route: ['bt'], kind: 'slow', rate: 4.0 },
          { route: ['tg'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Dist traces',
      chapter: 'technique',
      title: "Follow one request through all services",
      body: ["One click goes through the gateway, login, orders, a queue and payments. Each call passes on a standard header with the trace ID, <code>traceparent</code>.", "Each service records its timed part, a <span class=\"term\">span</span>. Together they show at a glance whether 800 ms went into a slow query or a retry."],
      metrics: { detect: '1 min', locate: '3 min', p99: 190, cardinality: 'bounded' },
      scene: {
        entities: {
          gw: block(-14, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'signpost', label: ['Gateway', 'span 0 (root)'] }),
          ord: block(-4, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'cart', label: ['Orders', 'span 1 · 18ms'] }),
          pay: block(6, -5, { s: 3.6, h: 38, color: 'purple', glyph: 'creditCard', label: ['Payments', 'span 2 · 812ms'], heat: 0.78, tags: [{ text: 'bottleneck!', tone: 'red' }] }),
          kfk: block(6, 5, { s: 3.4, h: 34, color: 'green', glyph: 'waves', label: ['Kafka', 'span 3 · 4ms'] }),
          hdr: panel({ x: 14, y: 0, z: 0, dx: -26, dy: -46 }, 'W3C HEADER', [
            '= traceparent:',
            '  00-<32hex>-<16hex>-01',
          ], { icon: 'route', w: 205 }),
        },
        links: {
          go: link('gw', 'ord', ['gw', 'ord']),
          op: link('ord', 'pay', ['ord', 'pay']),
          ok: link('ord', 'kfk', ['ord', 'kfk']),
        },
        flows: [
          { route: ['go', 'op'], kind: 'mine', rate: 2.8 },
          { route: ['go', 'ok'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Sampling',
      chapter: 'tradeoff',
      title: "Keep all the bad traces, few good ones",
      body: ["Storing every trace costs too much. Keeping a random 1% at the start, called head sampling, drops 99% of rare failures.", "<span class=\"term\">Tail sampling</span> waits until the request ends, then decides. It keeps <b>all errors and slow ones</b> and 1% of normal ones."],
      metrics: { detect: '1 min', locate: '3 min', p99: 190, cardinality: 'bounded' },
      scene: {
        entities: {
          inB: crowd(-16, -12, -5, 5, 6, 'all traces'),
          col: block(-2, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'filter', label: ['Tail Sampler', 'inspect end'], tags: [{ text: 'buffer 10–30 s', tone: 'violet' }] }),
          err: db(12, -5, { r: 1.8, h: 38, glyph: 'alert', label: '100% Errors / p99', tags: [{ text: 'KEEP ALL ✓', tone: 'green' }] }),
          ok: db(12, 5, { r: 1.6, h: 32, glyph: 'check', label: '1% Healthy', tags: [{ text: 'low cost', tone: 'blue' }] }),
        },
        links: {
          ic: link('inB', 'col', ['inB', 'col']),
          ce: link('col', 'err', ['col', 'err']),
          co: link('col', 'ok', ['col', 'ok'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ic'], kind: 'mine', rate: 3.4 },
          { route: ['ce'], kind: 'kill', rate: 2.2 },
          { route: ['co'], kind: 'res', rate: 0.7 },
        ],
      },
    },
    {
      short: 'OTel pipe',
      chapter: 'solution',
      title: "One open standard for all the data",
      body: ["If code uses one company's tool directly, changing tools means rewriting code.", "<span class=\"term\">OpenTelemetry</span> is an open standard. The code sends data to a collector, which cleans personal data, samples and forwards it. To change tools, you change the collector's settings, not the code."],
      metrics: { detect: '1 min', locate: '3 min', p99: 170, cardinality: 'bounded' },
      scene: {
        entities: {
          apps: crowd(-16, -12, -5, 5, 5, 'OTel SDK apps'),
          col: block(-2, 0, { s: 4.4, h: 48, color: 'green', glyph: 'workflow', label: ['OTel Collector', 'batch · scrub · sample'], tags: [{ text: 'vendor-neutral', tone: 'green' }] }),
          met: db(12, -9, { r: 1.6, h: 32, glyph: 'chartLine', label: 'Metrics TSDB' }),
          trc: db(12, 0, { r: 1.6, h: 32, glyph: 'route', label: 'Trace Store' }),
          log: db(12, 9, { r: 1.6, h: 32, glyph: 'scroll', label: 'Log Store' }),
          pipe: panel({ x: 0, y: 0, z: 0, dx: -190, dy: -245 }, 'OpenTelemetry Pipeline', [], {
            icon: 'workflow',
            chart: 'pipeline',
            note: 'Vendor-neutral YAML swap — zero app code rewrites',
            stages: [
              { label: 'OTel SDK', value: 'OTLP', sub: 'ctx inject', tone: 'blue' },
              { label: 'Collector', value: 'Batch', sub: 'scrub PII', tone: 'violet' },
              { label: 'Sampler', value: 'Tail', sub: '100% errs', tone: 'amber' },
              { label: 'Backends', value: '3×', sub: 'TSDB/Loki/Trc', tone: 'green' },
            ],
          }),
        },
        links: {
          ac: link('apps', 'col', ['apps', 'col'], { label: 'OTLP' }),
          cm: link('col', 'met', ['col', 'met']),
          ct: link('col', 'trc', ['col', 'trc']),
          cl: link('col', 'log', ['col', 'log']),
        },
        flows: [
          { route: ['ac'], kind: 'mine', rate: 3.4 },
          { route: ['cm'], kind: 'req', rate: 1.8 },
          { route: ['ct'], kind: 'mine', rate: 1.8 },
          { route: ['cl'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'SLO alerts',
      chapter: 'insight',
      title: "Wake people only for user pain",
      body: ["The processor is at 85%, but users are fine. That is not a reason to wake anyone.", "Set a goal such as 99.9% good requests. The small allowed failure is the <span class=\"term\">error budget</span>. Alert when it is used up fast, such as 2% of the month's budget in 1 hour. Slow loss becomes a daytime task."],
      metrics: { detect: '2 min', locate: '3 min', p99: 170, cardinality: 'bounded' },
      scene: {
        entities: {
          cpu: block(-12, -5, { s: 3.6, h: 36, color: 'slab', glyph: 'cpu', label: ['CPU > 80%', 'noisy ticket'], tags: [{ text: 'no page', tone: 'gray' }] }),
          slo: block(-12, 5, { s: 4.0, h: 44, color: 'orange', glyph: 'siren', label: ['SLO Burn 14×', 'users hurting!'], heat: 0.85, tags: [{ text: 'PAGE NOW', tone: 'red' }] }),
          oncall: block(5, 0, { s: 4.0, h: 44, color: 'green', glyph: 'userCheck', label: ['On-Call', 'fresh & focused'], tags: [{ text: 'actionable ✓', tone: 'green' }] }),
        },
        links: {
          so: link('slo', 'oncall', ['slo', 'oncall']),
          co: link('cpu', 'oncall', ['cpu', 'oncall'], { style: 'dashed', label: 'muted' }),
        },
        flows: [
          { route: ['so'], kind: 'kill', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Debug outage',
      chapter: 'solution',
      title: "An outage solved in minutes",
      body: ["Minute 0: an alert says errors rose from 0.05% to 4%. Minute 1: the dashboard shows that checkout is failing.", "Minute 2: a trace shows 900 ms in <code>Shard 3</code>. Minute 3: the logs point to a bad release, <code>v4.2</code>. The engineer <b>returns to the old version</b>, and errors fall."],
      metrics: { detect: '1 min', locate: '3 min', p99: 165, cardinality: 'bounded' },
      scene: {
        entities: {
          s1: block(-14, 0, { s: 3.2, h: 36, color: 'orange', glyph: 'siren', label: ['1. Burn Alert', 't = 0 m'] }),
          s2: block(-5, 0, { s: 3.2, h: 36, color: 'blue', glyph: 'chartLine', label: ['2. RED Spike', 'Checkout'] }),
          s3: block(4, 0, { s: 3.4, h: 38, color: 'purple', glyph: 'route', label: ['3. Trace', 'Shard 3 · 900ms'] }),
          s4: block(14, 0, { s: 3.6, h: 40, color: 'green', glyph: 'scroll', label: ['4. Log → Rollback', 'v4.2 fixed ✓'], tags: [{ text: 'MTTR 4 min', tone: 'green' }] }),
        },
        links: {
          a: link('s1', 's2', ['s1', 's2']),
          b: link('s2', 's3', ['s2', 's3']),
          c: link('s3', 's4', ['s3', 's4']),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Link everything.</b> One trace ID joins numbers, logs and traces.</li><li><b>Control cost.</b> Keep IDs out of metric labels, and keep the bad traces.</li><li><b>Alert on user pain.</b> Page when the error budget burns fast.</li></ul>", "Build this for systems with several services. A single small app needs good logs and a few numbers."],
      metrics: { detect: '1 min', locate: '3 min', p99: 165, cardinality: 'bounded' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -108 }, 'OTEL PLAYBOOK', [
            '= Logs: JSON + trace_id (no PII)',
            '= Metrics: RED/USE + HDR hist',
            '= Traces: W3C + tail sampling',
            '= Labels: strictly bounded!',
            '= Alerts: SLO burn rate only',
          ], { icon: 'listChecks', w: 280 }),
          ok: block(0, 7, { s: 3.6, h: 36, color: 'green', glyph: 'circleCheck', label: ['Low MTTR', 'zero guesswork'] }),
        },
        links: {},
        flows: [],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// 7. Redundancy, Cells & Shuffle Sharding (override, 12 steps)
// ---------------------------------------------------------------------------
const redundancy = lesson(
  'redundancy',
  'Redundancy, Cells & Shuffle Sharding',
  "Learn to remove single points of failure, and to stop one failure from reaching all your customers.",
  6,
  "intermediate",
  ['avail', 'spofs', 'blastRadius', 'rto'],
  [
    ['req', 'client traffic'],
    ['res', 'healthy cell'],
    ['write', 'replication'],
    ['kill', 'fault / drop'],
    ['ping', 'health check'],
  ],
  [
    { text: "Find single points of failure and calculate uptime", step: 0 },
    { text: "Run one side or two, across zones or regions", step: 1 },
    { text: "Limit damage with cells and random server pairs", step: 4 },
    { text: "Survive without the control system, and avoid two leaders", step: 6 },
    { text: "Practise failures and choose recovery targets", step: 9 },
  ],
  [
    {
      short: 'SPOFs',
      chapter: 'setup',
      title: "One broken part can stop everything",
      body: ["A company's billing app needs two parts in a chain, each working 99% of the time. Together they work only <b>98.01%</b>: over 7 days down each year.", "With two parts side by side, where either is enough, it is <b>99.99%</b>, about 52 minutes a year. A part whose loss stops everything is a <span class=\"term\">single point of failure</span>."],
      metrics: { avail: '98.0%', spofs: 3, blastRadius: '100% global', rto: 'hours' },
      scene: {
        entities: {
          cli: crowd(-16, -12, -5, 5, 5, 'users'),
          lb: block(-6, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['1× LB', 'SPOF #1'], heat: 0.72 }),
          app: block(4, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['1× App', 'SPOF #2'], heat: 0.72 }),
          db1: db(14, 0, { r: 1.9, h: 40, glyph: 'flame', label: '1× DB (SPOF #3)', heat: 0.85, tags: [{ text: 'series chain', tone: 'red' }] }),
        },
        links: {
          cl: link('cli', 'lb', ['cli', 'lb']),
          la: link('lb', 'app', ['lb', 'app']),
          ad: link('app', 'db1', ['app', 'db1']),
        },
        flows: [
          { route: ['cl', 'la', 'ad'], kind: 'kill', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Active modes',
      chapter: 'technique',
      title: "One active copy or several",
      body: ["The company adds a spare. In <b>active-passive</b>, one database takes all writes and a spare follows it. This is simple, with a short pause when you switch.", "In <b>active-active</b>, every copy serves users. Switching is almost instant. But two copies can accept different changes, and each side needs room for double the load."],
      metrics: { avail: '99.95%', spofs: 0, blastRadius: '50%', rto: '2 min' },
      scene: {
        entities: {
          zAP: zone(-18, -2, -8, 12, 'ACTIVE-PASSIVE'),
          p1: block(-12, -3, { s: 3.4, h: 38, color: 'green', glyph: 'server', label: ['Primary', '100% live'] }),
          s1: block(-6, 4, { s: 3.4, h: 34, color: 'slab', glyph: 'hourglass', label: ['Standby', 'warm copy'] }),
          sGhost: ghost(-15, 9, 3.0, 28, 'auto-promote'),
          zAA: zone(2, 16, -8, 8, 'ACTIVE-ACTIVE'),
          a1: block(6, -3, { s: 3.4, h: 38, color: 'blue', glyph: 'server', label: ['Node A', '50% live'] }),
          a2: block(12, 4, { s: 3.4, h: 38, color: 'blue', glyph: 'server', label: ['Node B', '50% live'] }),
        },
        links: {
          ps: link('p1', 's1', ['p1', 's1'], { style: 'dashed', label: 'rep' }),
          aa: link('a1', 'a2', ['a1', 'a2'], { heads: 'both', label: 'sync' }),
        },
        flows: [
          { route: ['ps'], kind: 'write', rate: 1.8 },
          { route: ['aa'], kind: 'write', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      short: 'AZ vs region',
      chapter: 'technique',
      title: "Zones for local faults, regions for disasters",
      body: ["An <span class=\"term\">availability zone</span> is a data centre with its own power and cooling, some miles from others. A round trip between zones takes under 2 ms, so the database can wait for copies.", "A <b>region</b> is hundreds of miles away, 40–100 ms. It protects against large disasters. Copies there follow with a delay."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '100% global', rto: '< 5 min' },
      scene: {
        entities: {
          zR1: zone(-18, -2, -9, 10, 'US-EAST · < 2 MS SYNC'),
          az1: db(-12, -3, { r: 1.5, h: 34, glyph: 'server', label: 'AZ-a' }),
          az2: db(-6, 3, { r: 1.5, h: 34, glyph: 'server', label: 'AZ-b' }),
          az3: ghost(-14, 6, 3.0, 30, 'AZ-c standby'),
          zR2: zone(2, 18, -9, 10, 'EU-WEST · ASYNC DR'),
          eu1: db(9, 0, { r: 1.8, h: 38, glyph: 'globe', label: 'Region Copy', tags: [{ text: '65 ms RTT', tone: 'blue' }] }),
          euSpare: ghost(15, 6, 3.0, 30, 'pilot light'),
        },
        links: {
          z12: link('az1', 'az2', ['az1', 'az2'], { heads: 'both', label: 'sync' }),
          re: link('az2', 'eu1', ['az2', 'eu1'], { style: 'dashed', label: 'async' }),
        },
        flows: [
          { route: ['z12'], kind: 'write', rate: 2.6, bounce: true },
          { route: ['re'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Blast radius',
      chapter: 'problem',
      title: "Spares do not stop a bad request",
      body: ["The company has many spare servers in 3 zones. All customers share one database and one group of workers.", "One harmful query or one wrong setting stops <b>100% of customers</b> at once. Spares protect against broken machines. You also need walls between workloads, called <span class=\"term\">bulkheads</span>."],
      metrics: { avail: '99.5%', spofs: 0, blastRadius: '100% all', rto: 'hour' },
      scene: {
        entities: {
          bad: block(-13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'bug', label: ['Poison Query', '1 tenant'], heat: 0.9, tags: [{ text: 'shared pool', tone: 'red' }] }),
          mega: block(2, 0, { s: 4.8, h: 48, color: 'orange', glyph: 'flame', label: ['Shared Fleet', 'ALL customers'], cpu: 0.98, heat: 0.92 }),
          out: crowd(11, 17, -6, 6, 7, '100% impacted'),
        },
        links: {
          bm: link('bad', 'mega', ['bad', 'mega']),
          mo: link('mega', 'out', ['mega', 'out']),
        },
        flows: [
          { route: ['bm', 'mo'], kind: 'kill', rate: 4.0 },
        ],
      },
    },
    {
      short: 'Cells',
      chapter: 'solution',
      title: "Cells limit damage to a small share",
      body: ["The company builds several full copies of the system. Each has its own servers, cache and database part. A thin router sends each customer to one. Each copy is a <span class=\"term\">cell</span>.", "With 5% of customers in each cell, a broken one harms <b>at most 5%</b>. The other 95% notice nothing."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '5%', rto: '< 5 min' },
      scene: {
        entities: {
          rtr: block(-14, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'signpost', label: ['Cell Router', 'thin & static'] }),
          z1: zone(-4, 18, -12, -6, 'CELL 1 · HEALTHY'),
          c1: block(5, -9, { s: 3.4, h: 30, color: 'green', glyph: 'server', label: ['App+DB', '5%'] }),
          z2: zone(-4, 18, -3, 3, 'CELL 2 · DEGRADED'),
          c2: block(5, 0, { s: 3.4, h: 30, color: 'orange', glyph: 'alert', label: ['Poisoned', 'capped 5%!'], heat: 0.9 }),
          c2Spare: ghost(14, 0, 3.2, 30, 'spare cell'),
          z3: zone(-4, 18, 6, 12, 'CELL 3 · HEALTHY'),
          c3: block(5, 9, { s: 3.4, h: 30, color: 'green', glyph: 'server', label: ['App+DB', '5%'] }),
        },
        links: {
          r1: link('rtr', 'c1', ['rtr', 'c1']),
          r2: link('rtr', 'c2', ['rtr', 'c2']),
          r3: link('rtr', 'c3', ['rtr', 'c3']),
        },
        flows: [
          { route: ['r1'], kind: 'res', rate: 2.4 },
          { route: ['r2'], kind: 'kill', rate: 1.8 },
          { route: ['r3'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Shuffle shard',
      chapter: 'insight',
      title: "Give each customer a random pair of servers",
      body: ["The company gives each customer <b>2 of 8</b> servers at random. There are 28 possible pairs. This is <span class=\"term\">shuffle sharding</span>.", "Alice's harmful request kills both of her servers. The chance that Bob has the same two is <b>1 in 28</b>. If Bob's client retries on his other server, he keeps working. With 5 of 100 servers, there are 75 million groups."],
      callout: {
        kind: 'insight',
        text: "The same 8 servers: no extra machines.",
      },
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '3.6%', rto: 'instant' },
      scene: {
        entities: {
          alice: block(-14, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['Tenant Alice', 'poison → {w1,w2}'], heat: 0.8 }),
          bob: block(-14, 5, { s: 3.6, h: 38, color: 'green', glyph: 'userCheck', label: ['Tenant Bob', 'subset {w2,w5}'], tags: [{ text: 'still UP via w5 ✓', tone: 'green' }] }),
          w1: block(-2, -6, { s: 3.0, h: 30, color: 'orange', glyph: 'server', label: ['w1', 'down'], dead: 0.6 }),
          w2: block(-2, 3, { s: 3.0, h: 30, color: 'orange', glyph: 'server', label: ['w2', 'down'], dead: 0.6 }),
          w5: block(7, -6, { s: 3.2, h: 34, color: 'green', glyph: 'server', label: ['w5', 'healthy ✓'] }),
          w8: block(7, 3, { s: 3.0, h: 30, color: 'blue', glyph: 'server', label: ['w3..w8', 'untouched'] }),
          math: panel({ x: 14, y: 0, z: 0, dx: 8, dy: -58 }, 'C(n, k) ISOLATION', [
            '= C(8, 2)   = 28 shards',
            '= C(20, 4)  = 4,845 shards',
            '= C(100, 5) = 75M shards',
          ], { icon: 'sparkles', w: 210 }),
        },
        links: {
          a1: link('alice', 'w1', ['alice', 'w1']),
          a2: link('alice', 'w2', ['alice', 'w2']),
          b2: link('bob', 'w2', ['bob', 'w2'], { style: 'dashed' }),
          b5: link('bob', 'w5', ['bob', 'w5']),
        },
        flows: [
          { route: ['a1'], kind: 'kill', rate: 2.2 },
          { route: ['a2'], kind: 'kill', rate: 2.2 },
          { route: ['b5'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Static stab',
      chapter: 'insight',
      title: "Do not depend on the control system during failure",
      body: ["To switch over, the company must start new servers and change routing through a management system. That system may be broken too.", "So prepare the spare room <b>before</b>, and keep the last good settings on each server. Then user traffic continues without the management system. This is <span class=\"term\">static stability</span>."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '1 cell', rto: 'sec' },
      scene: {
        entities: {
          cp: block(-12, -5, { s: 3.8, h: 38, color: 'orange', glyph: 'unplug', label: ['Control Plane', 'degraded'], dead: 0.5 }),
          dp: block(2, 2, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['Data Plane', 'cached config'], tags: [{ text: 'keeps serving ✓', tone: 'green' }] }),
          u: crowd(11, 17, -4, 6, 6, 'zero impact'),
        },
        links: {
          cd: link('cp', 'dp', ['cp', 'dp'], { style: 'dashed', label: 'push (paused)' }),
          du: link('dp', 'u', ['dp', 'u']),
        },
        flows: [
          { route: ['du'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'DNS & TTL',
      chapter: 'problem',
      title: "DNS switching can be slow",
      body: ["The company changes the DNS address to the other region. Some providers and Java programs keep the old answer, so users reach the dead region for minutes. Health checks that change quickly make routes jump.", "A shared address served from many sites, such as <b>Anycast</b>, switches in tens of seconds. Also let clients retry, and stop calls to broken parts."],
      metrics: { avail: '99.95%', spofs: 0, blastRadius: '1 cell', rto: '2 min' },
      scene: {
        entities: {
          cli: block(-14, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'clock', label: ['Sticky Resolver', 'ignores TTL'] }),
          old: block(0, -5, { s: 3.6, h: 36, color: 'orange', glyph: 'skull', label: ['Dead IP', 'still gets hits'], dead: 0.6 }),
          bgp: block(0, 5, { s: 4.0, h: 42, color: 'green', glyph: 'globe', label: ['Anycast / L4', 'drains fast ✓'], tags: [{ text: 'tens of sec', tone: 'green' }] }),
          ok: block(13, 5, { s: 3.6, h: 38, color: 'blue', glyph: 'server', label: ['Healthy Region', 'live traffic'] }),
        },
        links: {
          co: link('cli', 'old', ['cli', 'old'], { style: 'dashed' }),
          cb: link('cli', 'bgp', ['cli', 'bgp']),
          bo: link('bgp', 'ok', ['bgp', 'ok']),
        },
        flows: [
          { route: ['co'], kind: 'kill', rate: 1.6 },
          { route: ['cb', 'bo'], kind: 'res', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Split brain',
      chapter: 'problem',
      title: "Two leaders can damage the data",
      body: ["The link between two data centres breaks. Each thinks the other is dead and takes over. Both accept writes that disagree.", "Let a change count only when a <b>majority</b> of 3 or 5 voters agree. Also give each new leader a higher number, a <span class=\"term\">fencing token</span>. Storage refuses writes with an old number."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: 'contained', rto: 'sec' },
      scene: {
        entities: {
          oldL: block(-13, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['Stale Leader', 'token #4'], heat: 0.8 }),
          newL: block(-13, 5, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Quorum Leader', 'token #5'], tags: [{ text: '2 of 3 votes', tone: 'green' }] }),
          store: db(8, 0, { r: 2.1, h: 46, glyph: 'lock', label: 'Storage Fence', tags: [{ text: 'reject #4 < #5', tone: 'green' }] }),
        },
        links: {
          os: link('oldL', 'store', ['oldL', 'store'], { style: 'dashed', label: 'token #4' }),
          ns: link('newL', 'store', ['newL', 'store'], { label: 'token #5 ✓' }),
        },
        flows: [
          { route: ['os'], kind: 'kill', rate: 1.6, tag: 'DROP' },
          { route: ['ns'], kind: 'write', rate: 2.8, tag: 'LOCK' },
        ],
      },
    },
    {
      short: 'Game days',
      chapter: 'technique',
      title: "Practise failures before they happen",
      body: ["In a real failure, teams find that the spare's certificate has expired, access rights are missing or backups do not restore.", "Every few months, plan a <span class=\"term\">game day</span>. Switch off one zone on purpose, during working hours, with the written steps open. The team learns, and fixes what fails."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '1 cell', rto: '< 5 min' },
      scene: {
        entities: {
          drill: block(-13, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'flask', label: ['Game Day', 'drain AZ-a'], tags: [{ text: 'planned test', tone: 'violet' }] }),
          azA: block(1, -5, { s: 3.6, h: 36, color: 'slab', glyph: 'power', label: ['AZ-a', 'drained safe'] }),
          azB: block(1, 5, { s: 3.8, h: 40, color: 'green', glyph: 'heartPulse', label: ['AZ-b & AZ-c', '100% traffic ✓'] }),
          rb: block(14, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'clipboard', label: ['Runbook', 'verified ✓'] }),
        },
        links: {
          da: link('drill', 'azA', ['drill', 'azA'], { style: 'dashed' }),
          db: link('drill', 'azB', ['drill', 'azB']),
          br: link('azB', 'rb', ['azB', 'rb']),
        },
        flows: [
          { route: ['db', 'br'], kind: 'res', rate: 2.6 },
          { route: ['da'], kind: 'ping', rate: 0.9 },
        ],
      },
    },
    {
      short: 'RTO vs RPO',
      chapter: 'tradeoff',
      title: "Choose targets by business cost",
      body: ["Two targets guide the design. <b>RPO</b> is how much data you may lose, as time. <b>RTO</b> is how long you may be down. Smaller values cost much more.", "Payments need almost zero loss: copies that confirm each write, and one writer for each account. Never let two regions take the same payment. Internal reports can lose 1 hour and be down 2 hours."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '1 cell', rto: '< 5 min' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -165 }, 'RTO / RPO Recovery Tiers', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['RPO (loss)', 'RTO (down)', 'Cost'],
            rows: [
              { label: 'Sync / Quorum', cells: [{ text: '~0 sec', tone: 'good' }, { text: 'sec–min', tone: 'good' }, { text: '$$$$', tone: 'bad' }] },
              { label: 'Warm Pilot', cells: [{ text: 'minutes', tone: 'info' }, { text: '5–15 min', tone: 'warn' }, { text: '$$', tone: 'warn' }] },
              { label: 'Cold Backup', cells: [{ text: '1–24 hr', tone: 'warn' }, { text: 'hours', tone: 'bad' }, { text: '$', tone: 'good' }] },
            ],
          }),
          p0: block(-12, 6, { s: 3.6, h: 38, color: 'green', glyph: 'creditCard', label: ['Payments', 'RPO ~0'] }),
          bi: block(12, 6, { s: 3.6, h: 36, color: 'blue', glyph: 'chart', label: ['BI Reports', 'RPO 1 h'] }),
        },
        links: {
          pb: link('p0', 'bi', ['p0', 'bi'], { style: 'dashed', label: 'right-tier cost' }),
        },
        flows: [
          { route: ['pb'], kind: 'req', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Spares.</b> No single part should stop the system, across zones and, for disasters, regions.</li><li><b>Small damage.</b> Cells and shuffle sharding limit who is affected.</li><li><b>Proof.</b> Prepare room before failures, prevent two leaders and practise restoring.</li></ul>", "Use spares for any service that must stay up. Add cells and shuffle sharding only with many customers."],
      metrics: { avail: '99.99%', spofs: 0, blastRadius: '3.6%', rto: 'sec' },
      scene: {
        entities: {
          card: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -108 }, 'RESILIENCE CHECKLIST', [
            '= 0 SPOFs across AZs',
            '= Cells + Shuffle Sharding C(n,k)',
            '= Static stability on data plane',
            '= Quorum + fencing (no split brain)',
            '= Rehearsed game-day failovers',
          ], { icon: 'listChecks', w: 280 }),
          ok: block(0, 7, { s: 3.6, h: 36, color: 'green', glyph: 'shield', label: ['99.99% Ready', 'blast ≤ 3.6%'] }),
        },
        links: {},
        flows: [],
      },
    },
  ],
);

export const FOUNDATIONS_OVERRIDES_LESSONS = {
  [hardwareNumbers.id]: hardwareNumbers,
  [napkinMath.id]: napkinMath,
  [hldLld.id]: hldLld,
  [sharding.id]: sharding,
  [rateLimiting.id]: rateLimiting,
  [observability.id]: observability,
  [redundancy.id]: redundancy,
};
