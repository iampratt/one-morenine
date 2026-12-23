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
  'Build mechanical sympathy from L1 cache lines and NVMe physics up to cross-ocean fiber and GPU HBM — so every architecture decision respects real hardware limits.',
  6,
  'beginner',
  ['extra', 'throughputQps', 'memBytes', 'p99'],
  [
    ['req', 'hot / fast path'],
    ['slow', 'tier miss / stall'],
    ['heavy', 'bulk bandwidth'],
    ['write', 'sequential flush'],
    ['ping', 'cache bounce / RTT'],
  ],
  [
    { text: 'CPU cache hierarchy & 64-byte false sharing', step: 1 },
    { text: 'DRAM vs NVMe SSD vs HDD latency & throughput', step: 3 },
    { text: 'Why sequential I/O crushes random seeks', step: 4 },
    { text: 'Cross-ocean speed-of-light & GPU HBM walls', step: 6 },
    { text: 'Human-scale analogies & mechanical sympathy', step: 8 },
  ],
  [
    {
      short: 'Latency wall',
      chapter: 'setup',
      title: 'Physical distance sets the floor on every system',
      body: [
        'Software cannot outrun physics. Reading data from the wrong tier turns a 10-microsecond request into a 100-millisecond stall — a <b>10,000× jump</b> before you even write a bad loop.',
        'Great architects carry a mental map of hardware tiers, from silicon registers inside one core to fiber cables crossing oceans.',
      ],
      callout: {
        kind: 'insight',
        text: 'Mechanical sympathy (Jackie Stewart, popularized in systems by Martin Thompson): design software that works with the hardware grain, not against it.',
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
      title: 'The CPU cache cliff: 1 ns inside silicon vs 100 ns to DRAM',
      body: [
        'Modern cores read <b>L1 cache</b> in ~1 ns (32–64 KB), <b>L2</b> in ~4 ns (256 KB–1 MB), and shared <b>L3</b> in ~12 ns (tens of MB). Missing all three fetches from main <b>DRAM</b> in ~100 ns.',
        'That is <b>hundreds of wasted clock cycles</b> stalling for one pointer chase.',
      ],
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
      title: '64-byte cache lines and the false sharing trap',
      body: [
        'CPUs never fetch a single byte — they move fixed <b>64-byte cache lines</b>. Sequential array scans get free spatial locality; linked-list pointer chases miss on every hop.',
        'Worse, two threads updating <i>separate</i> counters that share one 64-byte line trigger <b>false sharing</b>: cores ping-pong ownership via MESI invalidations.',
      ],
      callout: {
        kind: 'warn',
        text: 'False sharing silently cuts multi-core throughput by 5–10×. Pad hot per-thread counters to 64 bytes (cache-line align) so each core owns its own line.',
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
      title: 'Storage tiers: DRAM vs NVMe SSD vs spinning HDD',
      body: [
        'One <b>DRAM</b> channel pushes ~40–60 GB/s at ~100 ns latency. Enterprise <b>NVMe SSDs</b> deliver ~7 GB/s at ~100 µs (1,000× slower than RAM, 100× faster than disks).',
        'Spinning <b>HDDs</b> physically move a read head (~10 ms seek, ~150 IOPS, ~150 MB/s sequential) — great for cold archival bytes, fatal for random lookups.',
      ],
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
      title: 'Sequential I/O outruns random I/O on every medium',
      body: [
        'On HDDs, sequential reads run <b>100× faster</b> than random seeks. Even on NVMe SSDs, sequential appends cause much less flash garbage collection and write amplification (extra internal writes).',
        'That fact shapes <b>WALs, LSM-trees and Apache Kafka</b>: turn random writes into sequential appends.',
      ],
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
      title: 'NIC speeds (10/100GbE) and PCIe lanes cap node ingress',
      body: [
        'Divide bits by 8 (plus framing): <b>10GbE</b> moves ~1.1 GB/s; <b>100GbE</b> moves ~11 GB/s. Inside a server, <b>PCIe Gen4 x16</b> delivers ~32 GB/s and Gen5 x16 doubles that to ~64 GB/s.',
        'At 100GbE, naive per-packet kernel copies burn CPU — forcing batching, <code>sendfile</code> zero-copy, or io_uring.',
      ],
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
      title: 'Speed of light in fiber sets an unbreakable RTT floor',
      body: [
        'Light travels ~200,000 km/s in glass fiber — roughly <b>5 ms per 1,000 km</b> one way. The floor is physics, not a bug. Typical round trips: NYC ↔ London ~70 ms, SF ↔ Tokyo ~110 ms, same-AZ < 0.5 ms.',
        'Ten sequential RPCs across oceans burn <b>over a full second</b> with zero compute.',
      ],
      callout: {
        kind: 'warn',
        text: 'Chatty APIs die over WAN links. Batch requests, push static reads to edge CDNs, and never run cross-region 2PC on a hot user path.',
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
      title: 'GPU HBM3e vs PCIe: a 50–100× bandwidth chasm',
      body: [
        'Modern AI GPUs attach stacked <b>HBM3e</b> directly on-package at <b>3–8 TB/s</b>, while the host <b>PCIe Gen5</b> link feeds only ~64 GB/s — a 50–100× cliff.',
        'LLM token generation is memory-bandwidth bound: streaming weights or KV cache across PCIe starves multi-million-dollar compute.',
      ],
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
      title: 'Mechanical sympathy: put hot state beside compute',
      body: [
        'Fast systems apply four moves: keep working sets in <b>L1/L2 or RAM</b>, pack structs contiguously for 64-byte prefetching, turn random writes into <b>sequential batches</b>, and minimize <b>cross-AZ/WAN hops</b>.',
        'Batching 100 SQL rows into one round-trip slashes latency nearly 100× with zero extra hardware.',
      ],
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
      title: 'Optimize the dominant tier, never the microsecond noise',
      body: [
        'Amdahl’s Law meets latency numbers: shaving 2 µs off JSON serialization is invisible behind a 150 ms cross-region database call. Always measure where time goes first (flame graphs, histograms).',
        'Every 10×–100× tier jump you eliminate buys far more headroom than clever micro-tweaks.',
      ],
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
      title: 'Recap: hardware physics cheatsheet',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Silicon &amp; RAM</b>: L1 ~1 ns, L2 ~4 ns, L3 ~12 ns, DRAM ~100 ns — pad hot counters to 64 B to avoid false sharing.</li>' +
        '<li><b>Storage</b>: NVMe ~100 µs (7 GB/s), HDD ~10 ms (150 IOPS) — convert random writes into sequential logs.</li>' +
        '<li><b>Network &amp; GPU</b>: 100GbE ~11 GB/s, fiber ~5 ms / 1,000 km, GPU HBM3e ~8 TB/s vs PCIe 64 GB/s.</li>' +
        '<li><b>Design rule</b>: batch round-trips, keep hot data local, and attack the biggest tier cliff first.</li>' +
        '</ul>',
      ],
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
  'beginner',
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
  'Switch fluently between the macro architecture map (HLD) and the micro contracts, classes, and invariants inside one service (LLD) — and master the interface boundary joining them.',
  5,
  'beginner',
  ['zoom', 'unit', 'output', 'coupling'],
  [
    ['req', 'sync call / flow'],
    ['res', 'contract response'],
    ['msg', 'async event'],
    ['slow', 'boundary fault'],
  ],
  [
    { text: 'Functional vs non-functional requirements', step: 1 },
    { text: 'Macro boxes (HLD) vs micro code state (LLD)', step: 2 },
    { text: 'Interfaces & schemas bridge the two worlds', step: 4 },
    { text: 'Failure modes & concurrency at each level', step: 5 },
    { text: 'Worked URL-shortener split & design docs', step: 9 },
  ],
  [
    {
      short: 'Two lenses',
      chapter: 'setup',
      title: 'Why strong engineers zoom both out and in',
      body: [
        '<b>High-Level Design (HLD)</b> is the city map: services, databases, queues, CDNs, and traffic flow across machines. <b>Low-Level Design (LLD)</b> is the building blueprint: classes, state machines, interfaces, locks, and invariants inside one service.',
        'Great HLD with sloppy LLD deadlocks in prod; clean LLD in the wrong topology collapses under scale.',
      ],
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
      title: 'Functional specs set features; NFRs dictate architecture',
      body: [
        'Two teams can build the same functional spec (“upload and fetch files”). One serves 50 internal users; the other guarantees <b>99.99% uptime, 50 ms p99, and 10 PB</b>.',
        'Non-functional requirements (latency, durability, consistency, throughput, security) are what push your HLD into caches, replicas, queues, and cells.',
      ],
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
      title: 'HLD draws trust boundaries, state owners, and flows',
      body: [
        'At HLD zoom, ignore helper classes. Focus on <b>who owns which data</b>, synchronous vs asynchronous edges, load-balancing boundaries, and read/write scaling paths.',
        'A crisp HLD diagram fits on one screen — if you need 30 boxes, group related capabilities into bounded contexts.',
      ],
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
      title: 'LLD designs data structures, state transitions, and invariants',
      body: [
        'Zoom into one box and the questions flip: <i>What are the entities? Which transitions are legal? What data structure guarantees O(1) lookup?</i>',
        'Good LLD makes illegal states unrepresentable via strict types, cohesive methods, and clear single ownership.',
      ],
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
      title: 'Interfaces and API schemas are the bridge between HLD & LLD',
      body: [
        'HLD and LLD lock together at the <b>contract seam</b>: OpenAPI/Protobuf schemas, idempotency keys, error codes, and pagination tokens externally; traits/interfaces internally.',
        'When contracts stay small and stable, teams evolve internals fearlessly without cascading rewrites.',
      ],
      callout: {
        kind: 'insight',
        text: 'Design interfaces before implementations: define inputs, outputs, error modes, timeout budget, and retry safety right at the seam.',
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
      title: 'HLD failure modes: dead nodes, partitions, and retry storms',
      body: [
        'At the distributed layer, everything fails partially: slow AZs, dropped packets, stale DNS, cascading retries, and split-brain leaders.',
        'No clever class design fixes a single database node losing power — HLD defends with <b>redundancy, timeouts, bulkheads, and queues</b>.',
      ],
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
      title: 'LLD failure modes: races, deadlocks, leaks, and broken invariants',
      body: [
        'Inside a single process, bugs look different: two threads racing a shared map, lock ordering deadlocks, unbounded buffers leaking RAM, or forgetting to release a file descriptor on error.',
        'Defend inside LLD using <b>immutable data, RAII/<code>defer</code>, strict lock ordering, and fuzz/property tests</b>.',
      ],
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
      title: 'Concurrency across nodes ≠ concurrency across threads',
      body: [
        'Inside one JVM or Go binary, threads share memory and coordinate in nanoseconds via mutexes or atomics. Across servers, clocks drift and messages disappear — you need <b>idempotency keys, leases, fencing tokens, or Raft quorums</b>.',
        'Never treat a remote RPC like a local method call.',
      ],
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
      title: 'Know exactly when to zoom out and when to zoom in',
      body: [
        '<b>Zoom out (HLD)</b> whenever traffic shifts, a new team integrates, or a bottleneck crosses network hops. <b>Zoom in (LLD)</b> whenever correctness depends on a tricky invariant (double-booking, ledger balance, rate limiter math).',
        'Interviews test this agility — state your lens aloud before drawing.',
      ],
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
      title: 'Worked split: URL shortener in HLD vs LLD',
      body: [
        '<b>HLD view</b>: CDN/edge → stateless API → Redis cache → sharded KV store + ID-range allocator → async click stream.',
        '<b>LLD view</b>: <code>Base62Codec</code>, <code>UrlRepository</code> interface, <code>ShortenService</code> with custom-alias collision check, cache-aside wrapper, and <code>302 vs 301</code> redirect policy.',
      ],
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
      title: 'Design doc discipline makes trade-offs reviewable',
      body: [
        'Write a crisp 2–4 page RFC before big builds: <b>Context</b>, <b>Goals &amp; Non-goals</b>, <b>HLD diagram</b>, <b>key LLD interfaces</b>, <b>failure &amp; rollout plan</b>, and <b>alternatives rejected</b>.',
        'Putting “why we did NOT pick X” in writing saves months of future archaeology.',
      ],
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
      title: 'Recap: mastering both design lenses',
      body: [
        '<ul class="takeaways">' +
        '<li><b>HLD (macro)</b>: owns NFRs, trust boundaries, storage engines, async paths, redundancy, and cross-node failure isolation.</li>' +
        '<li><b>LLD (micro)</b>: owns domain entities, O(1) structures, invariants, lock order, and clean unit-testable state machines.</li>' +
        '<li><b>The bridge</b>: stable typed contracts (API schemas, error codes, idempotency, SLAs) decouple the two levels.</li>' +
        '<li><b>Habit</b>: zoom out for scale/availability, zoom in for correctness risk, and capture rejected alternatives in an RFC.</li>' +
        '</ul>',
      ],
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
  'Scale writes past a single machine with range, hash, and directory sharding — dodge scatter-gather storms, salt write-hot keys, cache read-hot keys, and reshard live with only a brief write pause.',
  6,
  'intermediate',
  ['shards', 'perShard', 'hottest', 'p95'],
  [
    ['write', 'write / flush'],
    ['req', 'point query'],
    ['res', 'hit / merged'],
    ['slow', 'scatter / stall'],
    ['poison', 'hot-key storm'],
  ],
  [
    { text: 'Why read replicas stop scaling writes', step: 0 },
    { text: 'Range hot spots vs hash % N resharding pain', step: 1 },
    { text: 'Shard keys, scatter-gather & cross-shard limits', step: 3 },
    { text: 'Hot keys: L1 read cache vs salted writes', step: 6 },
    { text: 'VIP directory, live bucket moves & time pruning', step: 8 },
  ],
  [
    {
      short: 'Write wall',
      chapter: 'setup',
      title: 'Why replication stops scaling writes',
      body: [
        'Adding 10 read replicas adds up to 10× more read capacity, less the work of replaying writes — yet <b>every write still lands on the single primary</b> and replays on all 10 replicas. Write ceiling stays flat at 1 machine.',
        'When writes or RAM working sets outgrow your biggest box, you must split rows across independent <b>shards</b>.',
      ],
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
      title: 'Range partitioning by time creates write hot spots',
      body: [
        'Splitting by <b>time or auto-increment ID</b> (<code>Jan</code>, <code>Feb</code>, <code>Mar</code>) makes range scans fast. The trap: <b>100% of new inserts</b> carry today’s timestamp, hammering the single newest shard while older shards sleep.',
        'Do not lead a shard key with time. Lead with a source or tenant (customer) id, or a hash, then time.',
      ],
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
      title: 'Hash partitioning balances writes — until % N reshards everything',
      body: [
        'Routing by <code>hash(user_id) % N</code> spreads uniform writes evenly across all N shards. Trouble hits when you grow from <b>4 to 5 shards</b>: <code>% 4</code> becomes <code>% 5</code>, relocating <b>~80% of all keys</b> in a massive migration storm.',
        'Fix this with consistent hashing or 1,024 virtual buckets (step 10).',
      ],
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
      title: 'Pick the shard key that matches 95% of your access pattern',
      body: [
        'Your shard key is a one-way architectural commitment. Co-locate data queried together: <b><code>tenant_id</code></b> for B2B SaaS, <b><code>user_id</code></b> for profiles/orders, or <b><code>chat_id</code></b> for messaging.',
        'Check cardinality (millions of values), evenness (no giant NULL/default bucket), and query alignment before committing.',
      ],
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
      title: 'Missing the shard key triggers scatter-gather tail latency',
      body: [
        'Query <code>WHERE email = \'a@b.com\'</code> on a table sharded by <code>user_id</code> and the router must broadcast to <b>all 64 shards</b>.',
        'Total latency equals the <b>slowest shard</b> (47% of queries hit at least one shard’s p99!). Fix it with a small secondary lookup index (<code>email → user_id</code>) or async search index.',
      ],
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
      title: 'Cross-shard joins & auto-increment IDs stop working',
      body: [
        'Once rows live on separate machines, foreign-key constraints, global <code>UNIQUE</code> indexes, and <code>JOIN</code>s vanish. A single <code>SERIAL</code> sequence becomes a hotspot.',
        'Replace them with <b>Snowflake / UUIDv7 distributed IDs</b>, selective denormalization, and app-side batched fetches — or keep tables co-located by tenant.',
      ],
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
      title: 'Read-hot celebrity keys: shield shards with L1 RAM + singleflight',
      body: [
        'One viral tweet or flash-sale page hits <b>100k reads/s</b> on a single key — melting even one Redis shard. Add a <b>2-second in-process L1 cache</b> inside every app pod.',
        'Pair with <b>singleflight</b> coalescing so TTL expiry sends <b>1 request per pod</b>, not 10,000.',
      ],
      callout: {
        kind: 'tip',
        text: '100k reads/s across 20 pods with a 2 s L1 TTL + singleflight = just 10 DB reads/s total (a 10,000× reduction!).',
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
      title: 'Write-hot keys: salt likes:42#0..#9 + async rollup',
      body: [
        'Caching cannot absorb <b>100k writes/s</b> to one counter (<code>likes:42</code>). Append a random salt suffix (<code>likes:42#0..#9</code>) so writes fan evenly across 10 shards.',
        'An <b>async rollup worker</b> sums the 10 buckets every second into a single cached total so readers stay O(1).',
      ],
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
      title: 'Directory-based routing isolates noisy VIP tenants',
      body: [
        'One Fortune 500 tenant often produces 40% of total load. Static hashing traps that giant inside a shared shard alongside 500 tiny startups.',
        'A lightweight cached <b>directory table</b> (<code>tenant_id → shard_id</code>: which database holds each customer) keeps normal tenants hashed while pinning VIPs onto dedicated hardware.',
      ],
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
      title: 'Live resharding with virtual shards',
      body: [
        'Never map keys straight to servers. Map them to <b>1,024 virtual shards</b> (small logical buckets, like Redis Cluster’s fixed hash slots) spread over the servers.',
        'To add capacity, copy one bucket, stream the new changes, pause writes to that bucket for a moment, then switch its route.',
      ],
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
      title: 'Time partitions: drop a month instead of slow DELETEs',
      body: [
        'For logs, events, and invoices, <code>RANGE (created_at)</code> by month lets the planner skip 23 of 24 partitions — <i>provided</i> you avoid wrapping the key in a function like <code>date_trunc()</code>.',
        'When retention ends, <b><code>DROP TABLE events_2024_01</code></b> removes that month in seconds or less, leaving no dead rows. It locks the parent table: run <code>DETACH PARTITION CONCURRENTLY</code> first. Partitioning stays inside one database; it is not sharding.',
      ],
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
      title: 'Recap: sharding, partitioning & hot-key playbook',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Shard keys</b>: choose high-cardinality keys aligned with queries; avoid monotonic range hot spots and scatter-gather scans.</li>' +
        '<li><b>Hot reads</b>: add 1–5 s in-process L1 RAM cache + singleflight before scaling Redis or DB shards.</li>' +
        '<li><b>Hot writes</b>: salt <i>only</i> hot keys (<code>key#0..#9</code>) and roll up asynchronously; isolate VIP whales via directory routing.</li>' +
        '<li><b>Operations</b>: use 1,024 vShards for live moves with a brief write pause, and <code>RANGE(month)</code> + dropping old partitions for time-series retention.</li>' +
        '</ul>',
      ],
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
  'Protect APIs from runaway scripts and retry storms with sliding windows, token/leaky buckets, atomic Redis Lua, AIMD concurrency limits, priority load shedding, and clean 429 backpressure.',
  6,
  'intermediate',
  ['abuser', 'served', 'apiCpu', 'limited'],
  [
    ['req', 'normal user'],
    ['poison', 'flood / burst'],
    ['res', 'allowed (200)'],
    ['kill', '429 rejected'],
    ['slow', 'low priority'],
  ],
  [
    { text: 'Fixed-window boundary burst vs sliding counters', step: 1 },
    { text: 'Token Bucket (bursts) vs Leaky Bucket (smooth)', step: 3 },
    { text: 'Distributed Redis Lua vs local-cache trade-offs', step: 5 },
    { text: 'Adaptive AIMD concurrency & priority load shedding', step: 7 },
    { text: '429 Retry-After backpressure & fail-open vs closed', step: 9 },
  ],
  [
    {
      short: 'Unbounded',
      chapter: 'problem',
      title: 'One runaway client starves every real user',
      body: [
        'Without admission control, one broken loop sending <b>5,000 req/s</b> fills thread pools, pushes DB CPU to 99%, and drives p99 timeouts for every honest customer.',
        'Rate limiting is not just abuse defense — it is survival math for shared multi-tenant infrastructure.',
      ],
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
      title: 'Fixed window counters suffer the 2× boundary burst bug',
      body: [
        'Limit = 100 req/min. A client sends <b>100 requests at 00:59</b> and another <b>100 at 01:01</b> when the bucket resets. Both windows look legal — yet your backend gets slammed with <b>200 requests in 2 seconds</b>.',
        'Simple counters lie across minute edges.',
      ],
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
      title: 'Sliding window log (exact RAM) vs sliding window counter (O(1))',
      body: [
        '<b>Sliding window log</b> keeps every request time in a sorted set: exact, but heavy on RAM. <b>Sliding window counter</b> adds a weighted share of the previous window to the current count: just 2 numbers. It is approximate: in one Cloudflare test only 0.003% of requests were judged wrongly.',
      ],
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
      title: 'Token Bucket welcomes healthy bursts, caps sustained rate',
      body: [
        'A bucket holds up to <b><code>b</code> tokens</b> and refills at steady rate <b><code>r</code>/s</b>. Each request consumes 1 token; empty buckets return <code>429</code>.',
        'Used by Stripe and AWS API Gateway: humans loading a dashboard burst cleanly, while sustained scrapers hit the wall.',
      ],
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
      title: 'Leaky Bucket smooths bursts; GCRA only meters them',
      body: [
        'When downstream partners choke on bursts (legacy banks, SMS carriers), invert the bucket: queue requests in a fixed FIFO buffer that <b>drains at a constant rate</b>. Overflow drops immediately.',
        '<b>GCRA</b> (Generic Cell Rate Algorithm) is the meter form: one timestamp, same effect as a token bucket. It does not queue or smooth by itself.',
      ],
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
      title: 'Distributed atomic limiting via Redis Lua scripts',
      body: [
        'With 20 API gateways, a naive <code>GET → check → SET</code> against Redis suffers race conditions where 20 threads all see <code>tokens = 1</code>.',
        'Run the math inside a single <b>Redis Lua script</b>: Redis executes it atomically in one RTT, eliminating TOCTOU double-spends.',
      ],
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
      title: 'Local RAM counters + async sync cut Redis latency to zero',
      body: [
        'Calling Redis on every request adds 1–2 ms and makes it a hotspot at 1M requests/s. Instead, count <b>in gateway memory</b> and send changes to Redis every 100 ms.',
        'The cost: <b>overshoot</b> past the limit. It grows with the number of gateways, the sync interval and the burst. Give each gateway a share of the limit.',
      ],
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
      title: 'Static RPS limits rot — adapt concurrency with Little’s Law / AIMD',
      body: [
        'A limit of 1,000 RPS works at 20 ms latency, yet melts servers when a query slows to 200 ms (<b>10× more in-flight work</b>!).',
        '<b>Adaptive concurrency limits</b> (Netflix Gradient2 / TCP AIMD) grow capacity gently when latency stays flat, and halve fast the moment queues build.',
      ],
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
      title: 'Shed low-priority traffic so checkout keeps working',
      body: [
        'During a huge outage or Black Friday surge, treat traffic unequally. Tag requests by criticality: <b>P0 checkout &amp; auth</b>, <b>P1 core browse</b>, <b>P2 recommendations &amp; analytics</b>.',
        'Drop P2 first at 70% load, P1 at 85% — revenue flows uninterrupted.',
      ],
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
      title: 'Bounded queues and 429 Retry-After propagate backpressure',
      body: [
        'Unbounded queues hide overload until memory hits OOM. Cap every queue and return <b><code>429 Too Many Requests</code></b> (or <code>503</code>) with a <b><code>Retry-After</code></b> header plus client exponential backoff and jitter.',
        'Fast rejection saves CPU and lets upstream callers slow down gracefully.',
      ],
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
      title: 'When Redis goes dark: fail-open vs fail-closed',
      body: [
        'Your limiter store <i>will</i> blip eventually. For core user reads, login, and checkout, <b>fail-open</b> (with a safe local fallback cap) so a Redis hiccup never causes a total site outage.',
        'For expensive LLM tokens, SMS gateways, or fraud endpoints, <b>fail-closed</b> protects wallets and security.',
      ],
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
      title: 'Recap: defense-in-depth admission control',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Algorithms</b>: skip fixed windows; use sliding window counters (O(1)), Token Bucket (bursts), or a Leaky Bucket queue (smooth egress). GCRA meters like a token bucket.</li>' +
        '<li><b>Distribution</b>: Redis Lua guarantees atomicity; local RAM + async sync removes network latency from hot paths.</li>' +
        '<li><b>Resilience</b>: add adaptive AIMD concurrency limits, priority load shedding (P0 &gt; P2), and bounded queues with <code>429 Retry-After</code>.</li>' +
        '<li><b>Failure policy</b>: explicitly decide fail-open (availability) vs fail-closed (security/cost) per route.</li>' +
        '</ul>',
      ],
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
  'Move beyond noisy CPU alarms: unify structured JSON logs, RED/USE metrics, percentile histograms, tail-sampled W3C traces, OpenTelemetry pipelines, and SLO burn alerts.',
  6,
  'intermediate',
  ['detect', 'locate', 'p99', 'cardinality'],
  [
    ['req', 'normal telemetry'],
    ['mine', 'traced request'],
    ['res', 'root cause found'],
    ['kill', 'error / burn'],
    ['slow', 'cardinality bloat'],
  ],
  [
    { text: 'Monitoring vs observability & the three pillars', step: 0 },
    { text: 'Structured logs, RED vs USE, golden signals', step: 2 },
    { text: 'Avoiding metric label cardinality explosions', step: 5 },
    { text: 'W3C traces, tail sampling & OpenTelemetry', step: 6 },
    { text: 'SLO burn alerts & end-to-end outage debug', step: 9 },
  ],
  [
    {
      short: 'Mon vs Obs',
      chapter: 'setup',
      title: 'Monitoring spots known breaks; observability explains unknown ones',
      body: [
        '<b>Monitoring</b> asks predefined questions: “Is disk full? Is API up?” <b>Observability</b> lets you slice live production telemetry to diagnose failures you <i>never predicted</i> — like a single tenant timing out on one shard.',
        'At 2 AM, dashboards tell you <i>something</i> broke; observability tells you <i>why</i>.',
      ],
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
      title: 'Metrics, logs, and traces reinforce each other via trace IDs',
      body: [
        '<b>Metrics</b> are cheap numeric counters aggregated over time (alerts). <b>Logs</b> capture rich discrete events with payloads (context). <b>Traces</b> follow one request end-to-end across services (where time went).',
        'Bind all three with the same <code>trace_id</code> so one click jumps from spike to exact stack frame.',
      ],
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
      title: 'Emit structured JSON logs stamped with correlation IDs',
      body: [
        'Plain-text logs (<code>"ERR failed checkout user=42"</code>) break brittle regexes. Emit single-line <b>JSON events</b> containing <code>ts</code>, <code>level</code>, <code>service</code>, <code>trace_id</code>, <code>tenant_id</code>, <code>err_code</code>, and <code>duration_ms</code>.',
        'Scrub secrets and PII at the emitter — never log tokens, card numbers, or raw passwords.',
      ],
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
      title: 'RED for request services; USE for hardware resources',
      body: [
        'Instrument every API/service with <b>RED</b>: <b>R</b>ate (req/s), <b>E</b>rrors (5xx rate), <b>D</b>uration (latency histogram).',
        'Instrument every CPU, disk, NIC, and queue with <b>USE</b> (Brendan Gregg): <b>U</b>tilization, <b>S</b>aturation (queue depth), <b>E</b>rrors. Two acronyms cover 95% of dashboards.',
      ],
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
      title: 'Four Golden Signals & HDR histograms for real p99s',
      body: [
        'Google SRE’s <b>Four Golden Signals</b> track Latency, Traffic, Errors, and Saturation. Crucial trap: <b>never average percentiles</b> across pods (the average of ten p99s can hide one pod that stalls at 10 s!).',
        'Ship <b>HDR / exponential histograms</b> so backends sum buckets and compute true fleet p99.',
      ],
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
      title: 'Metric label cardinality explosions OOM Prometheus',
      body: [
        'Each unique combination of metric name + labels creates a <b>separate time series</b> in RAM. Putting <code>user_id</code>, <code>order_id</code>, or raw URL paths into labels multiplies <code>1M users × 50 paths = 50M series</code> — crashing your TSDB.',
        'Keep high-cardinality IDs in <b>logs and traces</b>; keep metric labels strictly bounded (<code>status_class</code>, <code>route_template</code>, <code>az</code>).',
      ],
      callout: {
        kind: 'warn',
        text: 'Rule: never put unbounded IDs (user_id, email, UUID, raw URL) inside metric tags. Always normalize /users/42 → /users/:id.',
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
      title: 'Distributed tracing with spans and W3C traceparent headers',
      body: [
        'One user click crosses Gateway → Auth → Orders → Kafka → Payments. Passing the standard <b>W3C <code>traceparent</code></b> header (<code>00-traceId-spanId-flags</code>) links every service’s timed <b>span</b> into one flame-like waterfall.',
        'You see immediately whether 800 ms died in TLS, SQL locking, or a downstream retry.',
      ],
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
      title: 'Head sampling misses bugs; tail sampling keeps 100% of errors',
      body: [
        'Tracing 100% of traffic bankrupts storage. <b>Head-based sampling</b> flips a coin (e.g., 1%) at ingress — dropping 99% of rare crashes.',
        '<b>Tail-based sampling</b> buffers completed traces briefly in a collector, keeping <b>100% of errors and slow p99s</b> plus 1% of healthy baseline traffic.',
      ],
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
      title: 'OpenTelemetry gives one vendor-neutral telemetry pipeline',
      body: [
        'Instrument code once with the <b>OpenTelemetry (OTel) SDK</b>. Ship signals to an <b>OTel Collector</b> tier that batches, scrubs PII, runs tail sampling, enforces memory caps, and exports to Prometheus, Tempo, Loki, Datadog, or Honeycomb.',
        'Swap vendors in YAML config — zero code rewrites.',
      ],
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
      title: 'Page on SLO error-budget burn rate — kill noisy CPU alerts',
      body: [
        'CPU at 85% while customers see 20 ms 200s is healthy efficiency, not a 3 AM page. Alert on <b>symptom-based SLO burn rates</b> (e.g., burning 2% of your monthly 99.9% error budget in 1 hour).',
        'High-burn pages wake humans; slow-burn alerts create daytime tickets.',
      ],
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
      title: 'End-to-end outage walkthrough in 4 minutes',
      body: [
        '<b>Minute 0</b>: SLO burn alert pages (5xx jumped 0.05% → 4%). <b>Minute 1</b>: RED dashboard isolates Checkout. <b>Minute 2</b>: Exemplar opens a tail-sampled trace — 900 ms spent inside <code>Shard 3</code>. <b>Minute 3</b>: Correlated JSON log shows bad deploy <code>v4.2</code>; rollback restores SLO.',
      ],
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
      title: 'Recap: observability & OpenTelemetry checklist',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Correlate everything</b>: stamp every log, metric exemplar, and span with W3C <code>traceparent</code> / <code>trace_id</code>.</li>' +
        '<li><b>RED &amp; USE</b>: track Rate/Errors/Duration on services, Util/Saturation/Errors on infra, using mergeable HDR histograms.</li>' +
        '<li><b>Guard cost &amp; RAM</b>: forbid high-cardinality metric labels; use tail-based sampling to keep 100% of errors and slow traces.</li>' +
        '<li><b>Alert like SREs</b>: page on SLO burn rate via a vendor-neutral OpenTelemetry Collector pipeline.</li>' +
        '</ul>',
      ],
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
  'Eliminate single points of failure and shrink blast radius using cell-based architecture, AWS-style Shuffle Sharding math, static stability, fencing tokens, and rehearsed game-day failovers.',
  6,
  'intermediate',
  ['avail', 'spofs', 'blastRadius', 'rto'],
  [
    ['req', 'client traffic'],
    ['res', 'healthy cell'],
    ['write', 'replication'],
    ['kill', 'fault / drop'],
    ['ping', 'health check'],
  ],
  [
    { text: 'Eliminating SPOFs & availability math', step: 0 },
    { text: 'Active-passive vs active-active, AZ vs region', step: 1 },
    { text: 'Cells & Shuffle Sharding combinatorial math', step: 4 },
    { text: 'Static stability, DNS TTL traps & split brain', step: 6 },
    { text: 'Game days & RTO/RPO recovery tiers', step: 9 },
  ],
  [
    {
      short: 'SPOFs',
      chapter: 'setup',
      title: 'Series availability multiplies — kill every single point of failure',
      body: [
        'Chain two components rated at 99% uptime in series and combined uptime drops to <b>98.01%</b> (over 7 days down/year!). Put two in parallel and downtime multiplies: <b>1 − 0.01² = 99.99%</b> (52 min/yr).',
        'Walk every box asking: <i>“If this cable or machine dies, do all users break?”</i>',
      ],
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
      title: 'Active-passive (simple) vs active-active (instant capacity)',
      body: [
        '<b>Active-passive</b> sends 100% of writes to one primary while a warm standby replicates — simpler consistency, brief failover pause. <b>Active-active</b> serves live traffic from every copy — near-zero failover lag, yet demands conflict resolution and double headroom.',
      ],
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
      title: 'Multi-AZ for data-centre faults; multi-region for disasters',
      body: [
        '<b>Availability Zones</b> sit miles apart with independent power/cooling yet &lt; 2 ms RTT — enabling synchronous quorum replication. <b>Regions</b> sit hundreds of miles apart (40–100 ms RTT), protecting against hurricanes and regional control-plane outages via async replication.',
      ],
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
      title: 'A shared global fleet turns one poison pill into 100% downtime',
      body: [
        'Even with 500 redundant servers across 3 AZs, if all tenants share one giant database and worker pool, a single bad query, toxic retry, or config typo takes down <b>100% of customers simultaneously</b>.',
        'Redundancy survives dead hardware; <b>bulkheads</b> survive bad workloads.',
      ],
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
      title: 'Cell-based architecture caps every outage to a fixed slice',
      body: [
        'Split your system into independent <b>cells</b> — each holds its own mini app pool, cache, and DB shard (plus a thin cell router on top). Assign 5% of tenants per cell.',
        'One broken cell affects <b>at most 5% of users</b>; 95% never notice.',
      ],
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
      title: 'Shuffle Sharding: combinatorial isolation without buying 28× hardware',
      body: [
        'From the Amazon Builders’ Library: give each tenant a unique random subset of <b>k = 2 workers</b> out of <b>n = 8</b>. That creates <b>C(8, 2) = 28 virtual shards</b> on the exact same 8 servers.',
        'If Alice sends a poison request killing both of her workers, Bob’s chance of sharing <i>both</i> is just <b>1 in 28 (3.6%)</b>, if clients retry on their other worker — and with k = 5 from n = 100, C(100, 5) = <b>75 million</b>!',
      ],
      callout: {
        kind: 'insight',
        text: 'Even with just 8 nodes, Shuffle Sharding slashes total-outage overlap from 100% down to 3.6% (1/28) — zero extra servers.',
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
      title: 'Static stability: never depend on the control plane during an outage',
      body: [
        'If failing over requires calling an orchestrator API, launching new pods, or rewriting routing configs, your recovery <b>depends on the very control plane likely broken</b>.',
        'Pre-provision extra AZ headroom and cache last-known-good state locally so the <b>data plane keeps serving untouched</b>.',
      ],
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
      title: 'DNS failover traps: sticky caches and flapping health checks',
      body: [
        'Many ISP and JVM resolvers ignore 30-second DNS TTLs, pinning users to a dead region for minutes. Rapidly toggling health checks causes <b>route flapping</b>.',
        'Prefer <b>BGP Anycast or L4 global accelerators</b> (one IP served from many sites): they fail over in tens of seconds, without waiting for DNS caches. Add client retries with circuit breakers.',
      ],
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
      title: 'Prevent split brain with majority quorums and fencing tokens',
      body: [
        'When a network link drops, <i>both</i> datacenters may think the other died and promote themselves to primary — silently accepting conflicting writes that corrupt history.',
        'Enforce <b>Raft/Paxos majority quorums</b> (3 or 5 voters) and attach monotonic <b>fencing tokens</b> to writes so stale leaders get rejected.',
      ],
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
      title: 'Untested failover is fiction — rehearse with game days',
      body: [
        'Teams discover expired standby certs, missing IAM roles, and unindexed backup restores <i>during real outages</i>. Schedule quarterly <b>game days</b>: intentionally evacuate one AZ during business hours with runbooks open.',
        'Muscle memory turns terrifying failures into boring routines.',
      ],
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
      title: 'Match RTO & RPO recovery tiers to actual business cost',
      body: [
        '<b>RPO</b> = max acceptable data loss (time). <b>RTO</b> = max acceptable downtime. Every zero you remove from RPO/RTO multiplies cloud spend.',
        'Tier services honestly: payments need near-zero RPO: synchronous or quorum (majority) replication with one writer per account. Do not let two regions take the same payment. In contrast, internal reporting runs fine on hourly snapshots (RPO 1 h, RTO 2 h).',
      ],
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
      title: 'Recap: resilient systems playbook',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Kill SPOFs</b>: parallelize every layer across AZs; use regions for disaster recovery with honest RTO/RPO tiers.</li>' +
        '<li><b>Shrink blast radius</b>: isolate whole stacks in cells (≤ 5%) and multiply protection with <b>Shuffle Sharding</b> <code>C(n,k)</code>.</li>' +
        '<li><b>Stay up under stress</b>: rely on static stability (data plane runs without control plane) and fencing tokens to block split brain.</li>' +
        '<li><b>Prove it</b>: rehearse AZ drains and backup restores regularly in business-hour game days.</li>' +
        '</ul>',
      ],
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
