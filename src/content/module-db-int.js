import { block, db, crowd, device, zone, queue, panel, link } from './helpers.js';

const L = (id, title, summary, minutes, level, metrics, legend, goals, steps) => ({
  id, title, summary, minutes, level, metrics, legend, goals, steps,
});

export const DB_INT_MODULE = {
  id: 'db-internals',
  num: '21',
  title: 'Database Internals & SQL',
  color: 'crimson',
  lessons: [
    { id: 'db-btree-lsm', title: 'Storage Engines: WAL, B-Tree & LSM' },
    { id: 'db-query-planner', title: 'EXPLAIN & Query Planning' },
    { id: 'db-mvcc-isolation', title: 'Transactions, MVCC & Isolation' },
    { id: 'db-locks-vacuum', title: 'Deadlocks, Bloat & VACUUM' },
  ],
};

// ======================== MODULE 21: DATABASE INTERNALS ========================

// ---------------------------------------------------------------------------
// Lesson 1: B-Tree vs LSM-Tree Deep Dive (12 steps)
// Cross-ref preserved: db-btree-lsm/2 -> step index 1
// ---------------------------------------------------------------------------
const dbBtreeLsm = L(
  'db-btree-lsm',
  'Storage Engines: WAL, B-Tree & LSM',
  'WAL + fsync group commit + checkpoints, B+Tree pages & splits, LSM sequential writes with Skip List MemTables, SSTables, Bloom/Cuckoo filters, compaction backlog, and row vs column stores.',
  7,
  'intermediate',
  ['diskPattern', 'p95', 'writes', 'reads'],
  [
    ['req', 'point / range read'],
    ['write', 'WAL / sequential flush'],
    ['res', 'index hit'],
    ['slow', 'random I/O / write amp'],
    ['msg', 'background compaction'],
  ],
  [
    { text: 'Random page writes vs sequential append-only logs', step: 0 },
    { text: 'B-Tree in-place pages vs LSM MemTable + SSTables', step: 1 },
    { text: 'WAL group commit & checkpoints guarantee crash durability', step: 2 },
    { text: 'Skip List MemTable, Bloom/Cuckoo filters & compaction stalls', step: 5 },
    { text: 'Row vs column store layout dictates OLTP vs OLAP speed', step: 10 },
  ],
  [
    {
      short: 'I/O physics',
      chapter: 'setup',
      title: 'Storage engines are shaped by random vs sequential disk I/O',
      body: [
        'Storage engines trade off <b>read, write, and space overhead</b> around one physics rule: random 8–16 KB writes trigger SSD garbage collection and controller overhead, while sequential appends fly.',
        'That splits engines into <b>update-in-place B+Trees</b> (Postgres, InnoDB) and <b>append-only LSM-Trees</b> (RocksDB, Cassandra, ScyllaDB).',
      ],
      metrics: { diskPattern: 'random vs seq', p95: 8, writes: 25000, reads: 70000 },
      scene: {
        entities: {
          clients: crowd(-17, -14, -6, 6, 6, 'app traffic'),
          zEng: zone(-5, 17, -10, 10, 'STORAGE ENGINE CHOICE'),
          bt: db(2, -6, { r: 1.9, h: 40, glyph: 'gitBranch', label: 'B-Tree', tags: [{ text: 'in-place pages', tone: 'green' }] }),
          lsm: db(2, 6, { r: 1.9, h: 40, glyph: 'layers', label: 'LSM-Tree', tags: [{ text: 'append-only', tone: 'amber' }] }),
          disk: block(13, 0, { s: 4.0, h: 40, color: 'slab', glyph: 'database', label: ['NVMe SSD', '4–16 KB'] }),
        },
        links: {
          cb: link('clients', 'bt', ['clients', 'bt']),
          cl: link('clients', 'lsm', ['clients', 'lsm']),
          bd: link('bt', 'disk', ['bt', 'disk'], { style: 'dashed', label: 'random' }),
          ld: link('lsm', 'disk', ['lsm', 'disk'], { label: 'seq' }),
        },
        flows: [
          { route: ['cb'], kind: 'req', rate: 2.2 },
          { route: ['cl'], kind: 'write', rate: 2.2 },
          { route: ['bd'], kind: 'slow', rate: 1.4 },
          { route: ['ld'], kind: 'write', rate: 2.6 },
        ],
      },
    },
    {
      short: 'B-Tree vs LSM',
      chapter: 'insight',
      title: 'In-place pages (great reads) vs MemTable + SSTables (blazing writes)',
      body: [
        '<b>B+Tree</b> mutates 8–16 KB pages in place: 3–4 hop lookups and steady p99 reads, but scattered updates rewrite whole pages.',
        '<b>LSM-Tree</b> writes to a sequential <b>WAL</b> + RAM <b>MemTable</b>, flushing sorted immutable <b>SSTables</b> merged later by compaction.',
      ],
      callout: {
        kind: 'insight',
        text: 'RUM Conjecture: optimize any two of Read, Update (write), or Memory overhead — never all three.',
      },
      metrics: { diskPattern: 'all sequential', p95: 5, writes: 140000, reads: 65000 },
      scene: {
        entities: {
          zTop: zone(-16, 16, -10, -2, 'B-TREE · READ-OPTIMIZED'),
          q: device(-12, -6, { label: 'point query' }),
          bt: db(2, -6, { r: 2.0, h: 42, glyph: 'gitBranch', label: 'B-Tree Pages', tags: [{ text: '3–4 hops', tone: 'green' }] }),
          zBot: zone(-16, 16, 2, 10, 'LSM-TREE · WRITE-OPTIMIZED'),
          mem: block(-12, 6, { s: 3.8, h: 38, color: 'green', glyph: 'zap', label: ['MemTable', 'RAM + WAL'] }),
          sst: db(2, 6, { r: 2.0, h: 42, glyph: 'layers', label: 'SSTables', tags: [{ text: 'Bloom filter', tone: 'amber' }] }),
          cmp: block(13, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'merge', label: ['Compact', 'bg merge'] }),
          mat: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -245 }, 'B+Tree vs LSM-Tree', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['Writes', 'Point Read', 'Space Amp'],
            rows: [
              { label: 'B+Tree', cells: [{ text: 'Random I/O', tone: 'warn' }, { text: '3–4 hops ✓', tone: 'good' }, { text: '~1.5× (69%)', tone: 'info' }] },
              { label: 'LSM-Tree', cells: [{ text: 'Seq append ✓', tone: 'good' }, { text: 'Bloom + L0..', tone: 'warn' }, { text: '1.1–2×', tone: 'info' }] },
            ],
          }),
        },
        links: {
          qb: link('q', 'bt', ['q', 'bt'], { heads: 'both' }),
          ms: link('mem', 'sst', ['mem', 'sst'], { label: 'flush' }),
          sc: link('sst', 'cmp', ['sst', 'cmp'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qb'], kind: 'res', rate: 2.8, bounce: true },
          { route: ['ms'], kind: 'write', rate: 3.8 },
          { route: ['sc'], kind: 'msg', rate: 1.4 },
        ],
      },
    },
    {
      short: 'WAL & fsync',
      chapter: 'technique',
      title: 'WAL + group commit + checkpoints guarantee crash recovery',
      body: [
        'Before modifying any B+Tree page, engines append sequentially to a <b>WAL (Write-Ahead Log)</b>. <b>Group commit</b> batches concurrent transactions into a single <code>fdatasync()</code>, turning ~1k (on a disk with 1 ms fsync) into 50k+ durable tx/s.',
        'Periodic <b>checkpoints</b> flush dirty RAM pages to disk and record a safe log position. Crash recovery then replays only the work since the last checkpoint (seconds to minutes).',
      ],
      metrics: { diskPattern: 'seq WAL + ckpt', p95: 3, writes: 64000, reads: 95000 },
      scene: {
        entities: {
          q: device(-15, 0, { label: 'batch tx commits' }),
          root: block(-4, 0, { s: 3.6, h: 42, color: 'green', glyph: 'scroll', label: ['WAL Group', '1 fdatasync()'], tags: [{ text: 'durable ✓', tone: 'green' }] }),
          br: block(6, -6, { s: 3.4, h: 36, color: 'blue', glyph: 'layers', label: ['Dirty Pages', 'RAM buffer'] }),
          br2: block(6, 6, { s: 3.4, h: 36, color: 'purple', glyph: 'flag', label: ['Checkpoint', 'safe LSN'] }),
          leaf: db(15, -6, { r: 1.8, h: 38, glyph: 'database', label: 'Data Files' }),
          leaf2: db(15, 6, { r: 1.7, h: 34, glyph: 'replay', label: 'Fast Replay' }),
        },
        links: {
          qr: link('q', 'root', ['q', 'root'], { heads: 'both' }),
          rb1: link('root', 'br', ['root', 'br']),
          rb2: link('root', 'br2', ['root', 'br2'], { style: 'dashed' }),
          bl1: link('br', 'leaf', ['br', 'leaf'], { label: 'async flush' }),
          ll: link('br2', 'leaf2', ['br2', 'leaf2'], { style: 'dashed', label: 'on crash' }),
        },
        flows: [
          { route: ['qr', 'rb1', 'bl1'], kind: 'write', rate: 3.0, tag: 'WAL' },
        ],
      },
    },
    {
      short: 'B+Tree splits',
      chapter: 'problem',
      title: 'B+Tree pages give 3–4 hop reads — random keys split pages',
      body: [
        'With ~500 keys per <b>8–16 KB page</b>, 4 levels index 100M+ rows (top levels stay pinned in RAM), and linked leaf pointers speed ordered range scans.',
        'Insert random UUID v4 keys into a full leaf and it <b>splits</b> (~69% average fill), rewriting parent + WAL. Prefer time-ordered <b>UUID v7 / bigserial</b>.',
      ],
      callout: {
        kind: 'warn',
        text: 'Random UUID v4 PKs trash buffer caches with constant splits; use UUID v7 or bigserial.',
      },
      changes: ['~ Leaf page full (100%)', '+ Split into 2 half-empty pages', '~ Parent node updated + WAL'],
      metrics: { diskPattern: 'random splits', p95: 28, writes: 9000, reads: 72000 },
      scene: {
        entities: {
          w: device(-16, 0, { label: 'UUID v4 INSERT' }),
          wal: db(-4, 7, { r: 1.6, h: 32, glyph: 'scroll', label: 'WAL (FPI)' }),
          pOld: block(-4, -3, { s: 3.8, h: 40, color: 'orange', glyph: 'alert', label: ['Leaf Page A', '100% FULL'], cpu: 0.85, heat: 0.8, tags: [{ text: 'SPLIT!', tone: 'red' }] }),
          pLeft: db(8, -9, { r: 1.7, h: 34, glyph: 'layers', label: 'Page A (50%)' }),
          pRight: db(8, 2, { r: 1.7, h: 34, glyph: 'layers', label: 'Page B (50%)' }),
          par: block(18, -3.5, { s: 3.2, h: 36, color: 'yellow', glyph: 'gitBranch', label: ['Parent', 'rewrite'] }),
        },
        links: {
          wp: link('w', 'pOld', ['w', 'pOld']),
          pw: link('pOld', 'wal', ['pOld', 'wal'], { label: 'full page' }),
          pl: link('pOld', 'pLeft', ['pOld', 'pLeft']),
          pr: link('pOld', 'pRight', ['pOld', 'pRight']),
          lp: link('pLeft', 'par', ['pLeft', 'par'], { style: 'dashed' }),
          rp: link('pRight', 'par', ['pRight', 'par'], { style: 'dashed' }),
        },
        flows: [
          { route: ['wp'], kind: 'slow', rate: 2.4 },
          { route: ['pw'], kind: 'write', rate: 2.0 },
          { route: ['pl'], kind: 'slow', rate: 1.6 },
          { route: ['pr'], kind: 'slow', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Fillfactor',
      chapter: 'technique',
      title: 'Tune fillfactor (70–90%) to leave headroom for updates & inserts',
      body: [
        'Default heap pages pack to <b>100%</b>, causing updates to spill and break HOT chains. Setting <code>fillfactor = 80</code> keeps 20% headroom so updates stay in-page — trading disk for stable write p99.',
        'Without slack, a <b>100-byte update</b> dirties an 8 KB heap page, WAL full-page image, and secondary index pages: <b>10×–100× write amplification</b>.',
      ],
      changes: ['~ Heap fillfactor: 100 → 80', '+ 20% slack per 8 KB page', '+ Fewer splits + more HOT updates'],
      metrics: { diskPattern: 'random (buffered)', p95: 9, writes: 24000, reads: 88000 },
      scene: {
        entities: {
          w: device(-15, 0, { label: 'hot UPDATEs' }),
          pFull: block(-3, -6, { s: 3.6, h: 38, color: 'orange', glyph: 'ban', label: ['fillfactor 100', 'spills page'], heat: 0.65, tags: [{ text: 'page split', tone: 'red' }] }),
          pTuned: block(-3, 6, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['fillfactor 80', '20% headroom'], cpu: 0.3, tags: [{ text: 'in-page HOT ✓', tone: 'green' }] }),
          idx: db(11, -6, { r: 1.8, h: 36, glyph: 'gitBranch', label: 'Index Churn' }),
          hot: db(11, 6, { r: 1.8, h: 36, glyph: 'zap', label: 'Local Page' }),
        },
        links: {
          wf: link('w', 'pFull', ['w', 'pFull']),
          wt: link('w', 'pTuned', ['w', 'pTuned']),
          fi: link('pFull', 'idx', ['pFull', 'idx'], { label: 'rewrite idx' }),
          th: link('pTuned', 'hot', ['pTuned', 'hot'], { label: 'no idx touch' }),
        },
        flows: [
          { route: ['wf', 'fi'], kind: 'slow', rate: 1.6 },
          { route: ['wt', 'th'], kind: 'res', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Skip List Mem',
      chapter: 'solution',
      title: 'LSM writes: sequential WAL + Skip List MemTable',
      body: [
        'LSM-Trees append sequentially to a durable <b>WAL</b> and insert into a RAM <b>MemTable</b> — usually a <b>Skip List</b> (layered probabilistic linked list giving O(log n) sorted inserts/scans with lock-free CAS and zero complex tree rotations).',
        'No random disk seeks or page splits on the write path — write throughput jumps <b>5×–10×</b>.',
      ],
      changes: ['+ Sequential WAL append', '+ Skip List MemTable (lock-free)', '- Zero random disk seeks'],
      metrics: { diskPattern: 'all sequential', p95: 2, writes: 165000, reads: 50000 },
      scene: {
        entities: {
          w: crowd(-17, -14, -5, 5, 6, '165k writes/s'),
          node: zone(-6, 16, -9, 9, 'LSM WRITE PATH (FAST)'),
          mem: block(-1, -4, { s: 4.0, h: 42, color: 'green', glyph: 'zap', label: ['MemTable', 'sorted RAM'], cpu: 0.35, tags: [{ text: 'skip list', tone: 'green' }] }),
          wal: db(-1, 5, { r: 1.8, h: 36, glyph: 'scroll', label: 'WAL (append)', tags: [{ text: 'crash-safe', tone: 'paper' }] }),
          sst: db(12, -4, { r: 1.9, h: 40, glyph: 'layers', label: 'L0 SSTables', tags: [{ text: 'immutable', tone: 'amber' }] }),
        },
        links: {
          wm: link('w', 'mem', ['w', 'mem']),
          ww: link('w', 'wal', ['w', 'wal']),
          ms: link('mem', 'sst', ['mem', 'sst'], { style: 'dashed', label: 'flush @ 64 MB' }),
        },
        flows: [
          { route: ['wm'], kind: 'write', rate: 4.2 },
          { route: ['ww'], kind: 'write', rate: 4.2, tag: 'WAL' },
          { route: ['ms'], kind: 'msg', rate: 1.1 },
        ],
      },
    },
    {
      short: 'SSTable flush',
      chapter: 'technique',
      title: 'Flush frozen MemTables into immutable, sorted SSTables',
      body: [
        'At ~64 MB, the active MemTable freezes and flushes sequentially to disk as an immutable, LZ4/Zstd-compressed sorted <b>SSTable</b>.',
        'Updates append a newer sequence number; deletes append a <b>tombstone</b> marker — never mutating old files.',
      ],
      metrics: { diskPattern: 'all sequential', p95: 4, writes: 145000, reads: 48000 },
      scene: {
        entities: {
          active: block(-14, -4, { s: 3.6, h: 38, color: 'green', glyph: 'zap', label: ['Active Mem', 'accepting'] }),
          imm: block(-3, -4, { s: 3.6, h: 38, color: 'blue', glyph: 'pause', label: ['Frozen Mem', '64 MB full'] }),
          zDisk: zone(5, 17, -12, 12, 'DISK · L0 IMMUTABLE FILES'),
          s1: db(10, -9, { r: 1.5, h: 32, glyph: 'layers', label: 'SST-01' }),
          s2: db(10, 0, { r: 1.5, h: 32, glyph: 'layers', label: 'SST-02' }),
          s3: db(10, 9, { r: 1.5, h: 32, glyph: 'layers', label: 'SST-03', tags: [{ text: 'LZ4 sorted', tone: 'green' }] }),
        },
        links: {
          ai: link('active', 'imm', ['active', 'imm'], { label: 'swap' }),
          is: link('imm', 's3', ['imm', 's3'], { label: 'seq flush' }),
        },
        flows: [
          { route: ['ai'], kind: 'msg', rate: 1.5 },
          { route: ['is'], kind: 'write', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Bloom/Cuckoo',
      chapter: 'solution',
      title: 'Bloom & Cuckoo filters skip missing SSTables',
      body: [
        'Each SSTable carries an in-memory <b>Bloom filter</b> (~10 bits/key → ~1% false positive, <b>0% false negative</b>): if it says “NO,” skip the SSD read completely.',
        'Need deletes without rebuilding the filter? A <b>Cuckoo filter</b> stores compact fingerprints in bucket slots, supporting deletions and tighter space at low false-positive rates.',
      ],
      callout: {
        kind: 'tip',
        text: '10 bits/key lets 100M keys sit in ~120 MB RAM and skip 99% of wasted SSTable reads.',
      },
      changes: ['+ Per-SSTable Bloom / Cuckoo filter', '- 99% of missing-key I/O skipped', '+ Fence pointers locate block'],
      metrics: { diskPattern: 'all sequential', p95: 5, writes: 140000, reads: 82000 },
      scene: {
        entities: {
          q: device(-15, 0, { label: 'GET user_999' }),
          bf: block(-4, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'filter', label: ['Bloom Filter', '10 bits/key'], tags: [{ text: '99% skip ✓', tone: 'green' }] }),
          s1: db(10, -9, { r: 1.6, h: 32, glyph: 'ban', label: 'SST-1 (skip)', tags: [{ text: 'definitely NO', tone: 'gray' }] }),
          s2: db(10, 0, { r: 1.6, h: 32, glyph: 'ban', label: 'SST-2 (skip)', tags: [{ text: 'definitely NO', tone: 'gray' }] }),
          s3: db(10, 9, { r: 1.8, h: 36, glyph: 'check', label: 'SST-3 (hit ✓)', tags: [{ text: '1 disk read', tone: 'green' }] }),
        },
        links: {
          qb: link('q', 'bf', ['q', 'bf'], { heads: 'both' }),
          b1: link('bf', 's1', ['bf', 's1'], { style: 'dashed' }),
          b2: link('bf', 's2', ['bf', 's2'], { style: 'dashed' }),
          b3: link('bf', 's3', ['bf', 's3'], { heads: 'both' }),
        },
        flows: [
          { route: ['qb', 'b3'], kind: 'res', rate: 3.0, bounce: true },
        ],
      },
    },
    {
      short: 'Compaction',
      chapter: 'tradeoff',
      title: 'Leveled (RocksDB) vs Size-Tiered (Cassandra) compaction',
      body: [
        '<b>Leveled</b> (RocksDB): 10× disjoint levels — fast reads, ~1.1× space amp. <b>Size-Tiered</b> (Cassandra): lower write amp, <b>2× free disk</b> spikes.',
        '<b>Compaction backlog trap:</b> if flush rate outpaces merge I/O, L0 files pile up and the engine triggers write stalls to protect reads.',
      ],
      metrics: { diskPattern: 'all sequential', p95: 7, writes: 120000, reads: 74000 },
      scene: {
        entities: {
          zLev: zone(-16, -2, -10, 10, 'LEVELED (ROCKSDB)'),
          l1: db(-9, -5, { r: 1.6, h: 30, glyph: 'layers', label: 'L1 · 10 MB' }),
          l2: db(-9, 5, { r: 1.9, h: 38, glyph: 'layers', label: 'L2 · 100 MB', tags: [{ text: 'disjoint ranges', tone: 'green' }] }),
          zTier: zone(2, 16, -10, 10, 'SIZE-TIERED (CASSANDRA)'),
          t1: db(9, -5, { r: 1.7, h: 34, glyph: 'boxes', label: '4× 50 MB' }),
          t2: db(9, 5, { r: 2.1, h: 42, glyph: 'merge', label: 'Merged 200 MB', tags: [{ text: '2× temp disk', tone: 'amber' }] }),
        },
        links: {
          lm: link('l1', 'l2', ['l1', 'l2'], { label: 'merge 1:10' }),
          tm: link('t1', 't2', ['t1', 't2'], { label: 'combine' }),
        },
        flows: [
          { route: ['lm'], kind: 'msg', rate: 1.8 },
          { route: ['tm'], kind: 'write', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Tombstones',
      chapter: 'problem',
      title: 'Tombstone storms: deletes actually slow down LSM range scans',
      body: [
        'Queue-style insert/delete churn piles up <b>tombstones</b> until compaction reaches the oldest overlapping SSTable.',
        'A <code>LIMIT 10</code> range scan may skip <b>500k tombstones</b> first — exploding latency. Partition TTL data by time window (TWCS) or use Kafka/SQS.',
      ],
      callout: {
        kind: 'warn',
        text: 'Avoid FIFO queue patterns on LSM engines; use time-window compaction or a real queue.',
      },
      metrics: { diskPattern: 'all sequential', p95: 420, writes: 95000, reads: 8000 },
      scene: {
        entities: {
          scan: device(-15, 0, { label: 'SELECT LIMIT 10' }),
          tomb: block(-4, 0, { s: 4.2, h: 44, color: 'orange', glyph: 'skull', label: ['500k Tombstones', 'awaiting L6'], cpu: 0.9, heat: 0.85, tags: [{ text: 'scan poison!', tone: 'red' }] }),
          live: db(10, 0, { r: 1.9, h: 40, glyph: 'database', label: '10 Live Rows', tags: [{ text: '420 ms p95', tone: 'red' }] }),
          gc: block(10, -9, { s: 3.2, h: 30, color: 'blue', glyph: 'refresh', label: ['Compaction', 'lagging'] }),
        },
        links: {
          st: link('scan', 'tomb', ['scan', 'tomb']),
          tl: link('tomb', 'live', ['tomb', 'live'], { label: 'skip 500k' }),
          gl: link('gc', 'tomb', ['gc', 'tomb'], { style: 'dashed' }),
        },
        flows: [
          { route: ['st', 'tl'], kind: 'slow', rate: 2.8 },
          { route: ['gl'], kind: 'msg', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Row vs Col',
      chapter: 'insight',
      title: 'Row stores (OLTP) vs column stores (OLAP)',
      body: [
        '<b>Row stores</b> (Postgres, MySQL) pack all columns of one record together — ideal for 0.8 ms single-row PK reads/updates, slow when summing 1 column across 50M rows.',
        '<b>Column stores</b> (ClickHouse, Parquet, DuckDB) group each column contiguously for <b>10× compression</b> and vectorized SIMD scans skipping unused columns.',
      ],
      metrics: { diskPattern: 'row vs column', p95: 4, writes: 140000, reads: 95000 },
      scene: {
        entities: {
          bt: db(-11, -5, { r: 2.0, h: 42, glyph: 'database', label: 'Row Store', tags: [{ text: 'OLTP · 0.8 ms PK', tone: 'green' }] }),
          lsm: db(-11, 5, { r: 2.0, h: 42, glyph: 'chartLine', label: 'Column Store', tags: [{ text: 'OLAP · SIMD scan', tone: 'amber' }] }),
          card: panel({ x: 4, y: 0, z: 0, dx: -10, dy: -62 }, 'Layout Trade-off', [
            '= Row    point PK read/update',
            '= Column SUM/GROUP BY millions',
            '# Dict + RLE + ZSTD codecs',
            '! Never run giant OLAP on OLTP',
          ], { icon: 'layers', w: 225 }),
        },
        links: {
          bl: link('bt', 'lsm', ['bt', 'lsm'], { style: 'dashed', heads: 'both', label: 'CDC stream' }),
        },
        flows: [
          { route: ['bl'], kind: 'write', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Recap: storage engine cheat sheet',
      body: [
        '<ul class="takeaways">' +
        '<li><b>WAL + group commit + checkpoints</b> keep writes durable and crash recovery fast.</li>' +
        '<li><b>B+Tree</b>: in-place 8–16 KB pages, steady reads; avoid random UUID v4 PKs and tune <code>fillfactor</code>.</li>' +
        '<li><b>LSM-Tree</b>: Skip List MemTable → immutable SSTables, <b>Bloom/Cuckoo filters</b>, watch compaction backlog &amp; tombstones.</li>' +
        '<li><b>Row vs Column</b>: row stores power OLTP point writes; column stores power analytical scans.</li>' +
        '</ul>',
      ],
      metrics: { diskPattern: 'all sequential', p95: 4, writes: 140000, reads: 95000 },
      scene: {
        entities: {
          bt: db(-11, -5, { r: 2.0, h: 42, glyph: 'gitBranch', label: 'B-Tree', tags: [{ text: 'OLTP + joins', tone: 'green' }] }),
          lsm: db(-11, 5, { r: 2.0, h: 42, glyph: 'layers', label: 'LSM-Tree', tags: [{ text: 'write storm', tone: 'amber' }] }),
          card: panel({ x: 4, y: 0, z: 0, dx: -10, dy: -62 }, 'Engine Cheat Sheet', [
            '= Read/range heavy → B-Tree',
            '= Write-heavy ingest → LSM',
            '# Tune fillfactor on hot updates',
            '# Bloom filters guard LSM reads',
            '! Avoid UUID v4 PK on B-Trees',
          ], { icon: 'listChecks', w: 225 }),
        },
        links: {
          bl: link('bt', 'lsm', ['bt', 'lsm'], { style: 'dashed', heads: 'both', label: 'RUM trade-off' }),
        },
        flows: [
          { route: ['bl'], kind: 'ping', rate: 1.4, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: EXPLAIN & Query Planning (12 steps)
// Cross-refs preserved:
//   db-query-planner/1 -> step index 0 (composite index order / Seq Scan)
//   db-query-planner/2 -> step index 1 (covering index / Index-Only Scan)
// ---------------------------------------------------------------------------
const dbQueryPlanner = L(
  'db-query-planner',
  'EXPLAIN & Query Planning',
  'EXPLAIN ANALYZE, Seq/Index/Bitmap scans, Nested Loop/Hash/Merge joins, cardinality misestimates, composite equality-sort-range order, covering & partial indexes.',
  6,
  'intermediate',
  ['p95', 'scanCost', 'dbLoad', 'errors'],
  [
    ['req', 'SQL query'],
    ['slow', 'Seq Scan / sort'],
    ['res', 'Index Seek'],
    ['heavy', 'join / hash spill'],
  ],
  [
    { text: 'Composite index rule: Equality first, Sort second, Range last', step: 0 },
    { text: 'Covering indexes (INCLUDE) enable Index-Only Scans', step: 1 },
    { text: 'Read EXPLAIN (ANALYZE, BUFFERS) cost & row mismatches', step: 2 },
    { text: 'Pick Nested Loop vs Hash Join vs Merge Join', step: 6 },
    { text: 'Eliminate N+1 storms & non-SARGable predicates', step: 10 },
  ],
  [
    {
      short: 'Seq Scan',
      chapter: 'problem',
      title: 'Wrong composite index order forces a 5 GB Seq Scan',
      body: [
        'An index on <code>(created_at, tenant_id)</code> cannot seek (jump straight to the rows for) <code>WHERE tenant_id = 42 AND created_at &gt; ...</code> because rows sort by date first.',
        'Rule: <b>equality (<code>=</code>) columns first, then the sort column (<code>ORDER BY</code>), then the range (<code>&gt;, BETWEEN</code>).</b> If the range keeps very few rows, range before sort can win: check <code>EXPLAIN</code>.',
      ],
      callout: {
        kind: 'warn',
        text: 'Reversed column order turns a 2 ms seek into a 1.8 s full table scan.',
      },
      metrics: { p95: 1800, scanCost: '5 GB full', dbLoad: 88, errors: 0 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'tenant_id = 42' }),
          idx: block(-2, -6, { s: 3.6, h: 36, color: 'orange', glyph: 'ban', label: ['Bad Index', '(created, tenant)'], tags: [{ text: 'skipped!', tone: 'red' }] }),
          tbl: db(9, 2, { r: 2.2, h: 46, glyph: 'database', label: 'Seq Scan 10M', cpu: 0.88, heat: 0.85, tags: [{ text: '1,800 ms!', tone: 'red' }] }),
          costs: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -245 }, 'Query Scan Latency (10M rows)', [], {
            icon: 'chart',
            chart: 'bars',
            bars: [
              { label: 'Covering Idx', to: 0.05, tone: 'green', bold: true, note: '2 ms' },
              { label: 'Bitmap Heap', to: 0.22, tone: 'blue', note: '24 ms' },
              { label: 'Idx + Heap', to: 0.36, tone: 'amber', note: '58 ms' },
              { label: 'Seq Scan 5 GB', to: 0.96, tone: 'red', note: '1,800 ms!' },
            ],
          }),
        },
        links: {
          qi: link('q', 'idx', ['q', 'idx'], { style: 'dashed', label: 'unusable' }),
          qt: link('q', 'tbl', ['q', 'tbl'], { label: 'reads all 5 GB' }),
        },
        flows: [
          { route: ['qt'], kind: 'slow', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Covering idx',
      chapter: 'solution',
      title: 'INCLUDE creates a covering index for 2 ms Index-Only Scans',
      body: [
        'Reorder to <code>(tenant_id, created_at) INCLUDE (status)</code> so the payload rides inside leaf pages.',
        'When the <b>Visibility Map</b> marks pages all-visible, Postgres runs an <b>Index-Only Scan</b> — 0 heap fetches, <b>2 ms</b>.',
      ],
      changes: ['~ Key: (tenant_id, created_at)', '+ INCLUDE (status) covering', '+ Heap fetches: 0 (all-visible)'],
      metrics: { p95: 2, scanCost: '16 KB pruned', dbLoad: 8, errors: 0 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'same query' }),
          idx: db(-1, 0, { r: 2.1, h: 44, glyph: 'zap', label: 'Covering Index', cpu: 0.08, tags: [{ text: '2 ms seek ✓', tone: 'green' }] }),
          tbl: db(12, 0, { r: 1.8, h: 38, glyph: 'database', label: 'Table Heap', tags: [{ text: '0 fetches!', tone: 'gray' }] }),
        },
        links: {
          qi: link('q', 'idx', ['q', 'idx'], { heads: 'both', label: 'Index-Only' }),
          it: link('idx', 'tbl', ['idx', 'tbl'], { style: 'dashed', label: 'skipped' }),
        },
        flows: [
          { route: ['qi'], kind: 'res', rate: 3.8, bounce: true },
        ],
      },
    },
    {
      short: 'EXPLAIN cost',
      chapter: 'setup',
      title: 'Read EXPLAIN (ANALYZE, BUFFERS) from the bottom leaf node up',
      body: [
        'Plain <code>EXPLAIN</code> prints estimates; <b><code>EXPLAIN (ANALYZE, BUFFERS)</code></b> runs the query and prints real time, loop counts, and pages read from memory or disk. It really runs writes: wrap them in <code>BEGIN … ROLLBACK</code>.',
        'Compare estimated <code>rows=</code> with <code>actual rows</code>: both are per loop. Multiply by loops only for total work. A 100× gap means the planner chose its plan on wrong numbers.',
      ],
      metrics: { p95: 42, scanCost: '12 MB cached', dbLoad: 24, errors: 0 },
      scene: {
        entities: {
          q: device(-15, 0, { label: 'EXPLAIN query' }),
          plan: block(-4, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'search', label: ['Query Planner', 'cost model'], cpu: 0.24 }),
          buf: panel({ x: 8, y: 0, z: 0, dx: -16, dy: -66 }, 'EXPLAIN (ANALYZE, BUFFERS)', [
            'cost=0.43..18.2  (est)',
            '= actual time=0.2..1.9 ms',
            '! rows=10 vs actual=48,000',
            '# Buffers: shared hit=1,420',
            '#          read=38 (disk!)',
          ], { icon: 'code', w: 225 }),
        },
        links: {
          qp: link('q', 'plan', ['q', 'plan'], { heads: 'both' }),
        },
        flows: [
          { route: ['qp'], kind: 'req', rate: 2.2, bounce: true },
        ],
      },
    },
    {
      short: 'Stale stats',
      chapter: 'problem',
      title: 'Stale histograms & correlated columns trick the planner',
      body: [
        'The planner estimates selectivity from sampled histograms in <code>pg_statistic</code>. After bulk backfills or on correlated columns (<code>city = \'SF\' AND state = \'CA\'</code>), cardinality estimates collapse — causing the planner to pick a Nested Loop for 500k rows instead of a Hash Join, turning 100 ms into a 45 s timeout.',
      ],
      callout: {
        kind: 'tip',
        text: 'Run ANALYZE after bulk loads; add CREATE STATISTICS for correlated columns.',
      },
      metrics: { p95: 940, scanCost: '1.8 GB full', dbLoad: 76, errors: 1 },
      scene: {
        entities: {
          stats: block(-13, -5, { s: 3.6, h: 38, color: 'yellow', glyph: 'chart', label: ['pg_statistic', '3 weeks old'], tags: [{ text: 'est: 10 rows', tone: 'amber' }] }),
          plan: block(0, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'alert', label: ['Bad Plan', 'Nested Loop'], cpu: 0.76, heat: 0.7, tags: [{ text: '48,000× off!', tone: 'red' }] }),
          tbl: db(13, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Actual: 500k' }),
        },
        links: {
          sp: link('stats', 'plan', ['stats', 'plan'], { style: 'dashed', label: 'stale hist' }),
          pt: link('plan', 'tbl', ['plan', 'tbl'], { label: 'loops=500k' }),
        },
        flows: [
          { route: ['pt'], kind: 'slow', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Seq wins',
      chapter: 'technique',
      title: 'When a Seq Scan actually BEATS an index scan',
      body: [
        'A common myth is “Seq Scan = bug.” If a query returns <b>&gt;10–15% of a table</b>, sequential OS read-ahead streams megabytes linearly and beats thousands of random 8 KB index-to-heap jumps by <b>3×</b>.',
      ],
      metrics: { p95: 18, scanCost: '64 MB seq', dbLoad: 28, errors: 0 },
      scene: {
        entities: {
          q: device(-14, 0, { label: '40% of rows' }),
          seq: db(2, -6, { r: 2.0, h: 40, glyph: 'waves', label: 'Seq Read-Ahead', tags: [{ text: '18 ms ✓', tone: 'green' }] }),
          rnd: db(2, 6, { r: 1.9, h: 38, glyph: 'split', label: 'Random Idx', tags: [{ text: '58 ms slower', tone: 'amber' }] }),
          disk: block(14, 0, { s: 3.6, h: 38, color: 'slab', glyph: 'database', label: ['Table Heap', '1M rows'] }),
        },
        links: {
          qs: link('q', 'seq', ['q', 'seq']),
          sd: link('seq', 'disk', ['seq', 'disk'], { label: 'linear' }),
          qr: link('q', 'rnd', ['q', 'rnd'], { style: 'dashed' }),
          rd: link('rnd', 'disk', ['rnd', 'disk'], { style: 'dashed', label: 'thrash' }),
        },
        flows: [
          { route: ['qs', 'sd'], kind: 'res', rate: 3.0 },
          { route: ['qr', 'rd'], kind: 'slow', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Bitmap Heap',
      chapter: 'technique',
      title: 'Bitmap Heap Scan combines indexes & sorts physical page I/O',
      body: [
        'For medium selectivity (1–15% of rows), Postgres collects matching page numbers into an in-memory bitmap, bitwise-ANDs multiple indexes, and reads each heap page <b>once in physical disk order</b>.',
        'Watch <code>Heap Blocks: lossy=N</code> — it signals <code>work_mem</code> overflow forcing per-row rechecks.',
      ],
      metrics: { p95: 24, scanCost: '48 MB bitmap', dbLoad: 32, errors: 0 },
      scene: {
        entities: {
          i1: db(-13, -6, { r: 1.7, h: 34, glyph: 'filter', label: 'idx_status' }),
          i2: db(-13, 6, { r: 1.7, h: 34, glyph: 'filter', label: 'idx_region' }),
          bm: block(-1, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'merge', label: ['Bitmap AND', 'sort TIDs'], tags: [{ text: 'exact / lossy', tone: 'violet' }] }),
          heap: db(12, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Heap Scan', tags: [{ text: '1 pass/page ✓', tone: 'green' }] }),
        },
        links: {
          l1: link('i1', 'bm', ['i1', 'bm']),
          l2: link('i2', 'bm', ['i2', 'bm']),
          bh: link('bm', 'heap', ['bm', 'heap'], { label: 'ordered pages' }),
        },
        flows: [
          { route: ['l1', 'bh'], kind: 'req', rate: 2.0 },
          { route: ['l2', 'bh'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Nested Loop',
      chapter: 'technique',
      title: 'Nested Loop Join: unbeatable for tiny outer × indexed inner',
      body: [
        'For each row of the first (outer) table, Postgres looks up the second (inner) table, usually by index. Joining <b>15 orders</b> to 10M users takes 15 lookups (&lt;1 ms). If stale statistics hide 200k outer rows, 200k lookups are far slower than one hash join.',
      ],
      metrics: { p95: 4, scanCost: '120 KB pruned', dbLoad: 12, errors: 0 },
      scene: {
        entities: {
          out: block(-13, 0, { s: 3.6, h: 36, color: 'green', glyph: 'listOrdered', label: ['Outer Set', '15 orders'], tags: [{ text: 'small ✓', tone: 'green' }] }),
          nl: block(0, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'replay', label: ['Nested Loop', 'O(N log M)'], cpu: 0.12 }),
          inn: db(12, 0, { r: 2.0, h: 44, glyph: 'zap', label: 'Users (PK idx)', tags: [{ text: '15 seeks', tone: 'green' }] }),
        },
        links: {
          on: link('out', 'nl', ['out', 'nl']),
          ni: link('nl', 'inn', ['nl', 'inn'], { heads: 'both', label: 'PK lookup' }),
        },
        flows: [
          { route: ['on', 'ni'], kind: 'res', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'Hash Join',
      chapter: 'technique',
      title: 'Hash Join runs O(N+M) — watch work_mem for disk spills',
      body: [
        'Large unsorted equality joins (<code>a.org_id = b.org_id</code>) hash the smaller input in RAM and stream-probe the larger in <b>O(N + M)</b>.',
        'When the hash exceeds <b><code>work_mem × 2</code></b> (8 MB by default), Postgres partitions into <code>Batches: 16</code> and spills temp files to disk — spiking latency 10×.',
      ],
      callout: {
        kind: 'tip',
        text: 'Aim for Batches: 1; raise work_mem per session to avoid global OOM.',
      },
      metrics: { p95: 38, scanCost: '32 MB RAM hash', dbLoad: 44, errors: 0 },
      scene: {
        entities: {
          sm: db(-13, -6, { r: 1.7, h: 34, glyph: 'database', label: 'Orgs (small)' }),
          lg: db(-13, 6, { r: 2.0, h: 42, glyph: 'database', label: 'Events (big)' }),
          hj: block(0, 0, { s: 4.2, h: 44, color: 'purple', glyph: 'hash', label: ['Hash Table', 'work_mem RAM'], cpu: 0.44, tags: [{ text: 'Batches: 1 ✓', tone: 'green' }] }),
          spill: block(13, 0, { s: 3.4, h: 36, color: 'orange', glyph: 'alert', label: ['Temp Disk', 'if > work_mem'], tags: [{ text: 'avoid spill', tone: 'amber' }] }),
        },
        links: {
          sh: link('sm', 'hj', ['sm', 'hj'], { label: 'build' }),
          lh: link('lg', 'hj', ['lg', 'hj'], { label: 'probe' }),
          hs: link('hj', 'spill', ['hj', 'spill'], { style: 'dashed', label: 'overflow' }),
        },
        flows: [
          { route: ['sh'], kind: 'write', rate: 2.0 },
          { route: ['lh'], kind: 'heavy', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Merge Join',
      chapter: 'technique',
      title: 'Sort-Merge Join streams two sorted inputs in lockstep',
      body: [
        'When both huge inputs are <b>already sorted</b> on the join key (via B-Tree index scans), Merge Join zips both cursors in one low-RAM linear pass. If either input isn’t pre-sorted, watch for <code>Sort Method: external merge Disk</code>.',
      ],
      metrics: { p95: 32, scanCost: 'stream sorted', dbLoad: 34, errors: 0 },
      scene: {
        entities: {
          a: db(-13, -6, { r: 1.8, h: 38, glyph: 'listOrdered', label: 'Orders (sorted)' }),
          b: db(-13, 6, { r: 1.8, h: 38, glyph: 'listOrdered', label: 'Lines (sorted)' }),
          mj: block(1, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'merge', label: ['Merge Join', 'zip cursors'], cpu: 0.34, tags: [{ text: 'low RAM ✓', tone: 'green' }] }),
          out: device(14, 0, { label: 'joined stream' }),
        },
        links: {
          am: link('a', 'mj', ['a', 'mj']),
          bm: link('b', 'mj', ['b', 'mj']),
          mo: link('mj', 'out', ['mj', 'out']),
        },
        flows: [
          { route: ['am', 'mo'], kind: 'res', rate: 2.2 },
          { route: ['bm', 'mo'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'E-S-R rule',
      chapter: 'insight',
      title: 'Master E-S-R: Equality → Sort → Range + Partial Indexes',
      body: [
        'Order multi-column index keys: <b>Equality (<code>=</code>) → Sort (<code>ORDER BY</code>) → Range (<code>&gt;, BETWEEN</code>)</b>, because a range before the sort column breaks its order. A very selective range can win first: check <code>EXPLAIN</code>. <code>(a, b, c)</code> serves <code>(a)</code> and <code>(a, b)</code>, rarely <code>(b, c)</code>.',
        'A <b>partial index</b> (<code>ON jobs(run_at) WHERE status = \'pending\'</code>) indexes only the 1% live rows — staying tiny in RAM and fast to vacuum.',
      ],
      metrics: { p95: 3, scanCost: '8 KB partial', dbLoad: 10, errors: 0 },
      scene: {
        entities: {
          e: block(-13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'target', label: ['1. Equality', 'tenant_id = ?'], tags: [{ text: 'first', tone: 'green' }] }),
          r: block(-1, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'chartLine', label: ['2. Sort', 'ORDER BY id'], tags: [{ text: 'second', tone: 'violet' }] }),
          s: block(11, 0, { s: 3.6, h: 38, color: 'purple', glyph: 'listOrdered', label: ['3. Range / INC', 'created_at > ?'], tags: [{ text: 'last', tone: 'amber' }] }),
        },
        links: {
          er: link('e', 'r', ['e', 'r']),
          rs: link('r', 's', ['r', 's']),
        },
        flows: [
          { route: ['er', 'rs'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'N+1 & SARG',
      chapter: 'problem',
      title: 'Kill ORM N+1 query storms & non-SARGable expressions',
      body: [
        '<b>N+1 queries</b> fire 100 round trips for 100 posts — batch them into <b>1 query</b> with <code>WHERE id = ANY($1)</code> or a JOIN.',
        '<b>Non-SARGable filters</b> wrap indexed columns in functions (<code>LOWER(email)</code>, <code>created_at::date</code>), hiding them from B-Trees — rewrite as ranges or create an <b>expression index</b>.',
      ],
      metrics: { p95: 620, scanCost: '101 round trips', dbLoad: 68, errors: 0 },
      scene: {
        entities: {
          orm: block(-13, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'bug', label: ['ORM Loop', 'N+1 queries'], cpu: 0.68, heat: 0.72, tags: [{ text: '101 SQL calls!', tone: 'red' }] }),
          fn: block(0, -6, { s: 3.6, h: 36, color: 'yellow', glyph: 'code', label: ['Non-SARGable', 'LOWER(email)'], tags: [{ text: 'breaks idx', tone: 'amber' }] }),
          fix: block(0, 6, { s: 3.6, h: 36, color: 'green', glyph: 'zap', label: ['Fix: Batch', 'WHERE id=ANY()'], tags: [{ text: '1 query ✓', tone: 'green' }] }),
          db: db(13, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Postgres', cpu: 0.68 }),
        },
        links: {
          of: link('orm', 'fn', ['orm', 'fn'], { style: 'dashed' }),
          fd: link('fn', 'db', ['fn', 'db'], { style: 'dashed' }),
          ox: link('orm', 'fix', ['orm', 'fix']),
          xd: link('fix', 'db', ['fix', 'db']),
        },
        flows: [
          { route: ['of', 'fd'], kind: 'slow', rate: 3.6 },
          { route: ['ox', 'xd'], kind: 'res', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Recap: 30-second EXPLAIN triage checklist',
      body: [
        '<ul class="takeaways">' +
        '<li><b>EXPLAIN (ANALYZE, BUFFERS)</b>: spot large Seq Scans, row-estimate gaps, and disk spills.</li>' +
        '<li><b>E-S-R + Covering + Partial</b>: Equality → Sort → Range, <code>INCLUDE</code> payload, narrow <code>WHERE</code>.</li>' +
        '<li><b>Joins</b>: Nested Loop (tiny × indexed), Hash (<code>Batches: 1</code>), Merge (pre-sorted).</li>' +
        '<li>Kill <b>N+1 loops</b> and non-SARGable function filters.</li>' +
        '</ul>',
      ],
      metrics: { p95: 3, scanCost: '16 KB pruned', dbLoad: 10, errors: 0 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'fast query' }),
          idx: db(-2, 0, { r: 2.0, h: 42, glyph: 'zap', label: 'E-S-R + INC', tags: [{ text: '2–3 ms ✓', tone: 'green' }] }),
          card: panel({ x: 9, y: 0, z: 0, dx: -15, dy: -62 }, 'EXPLAIN Triage', [
            '= Check actual vs est rows',
            '= Check Buffers hit vs read',
            '= Composite: = → ORDER → >',
            '# Watch Hash Batches > 1',
            '! Kill N+1 & LOWER(col)',
          ], { icon: 'listChecks', w: 215 }),
        },
        links: {
          qi: link('q', 'idx', ['q', 'idx'], { heads: 'both' }),
        },
        flows: [
          { route: ['qi'], kind: 'res', rate: 3.2, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: MVCC & Isolation Levels (12 steps)
// ---------------------------------------------------------------------------
const dbMvccIsolation = L(
  'db-mvcc-isolation',
  'Transactions, MVCC & Isolation',
  'MVCC xmin/xmax versions, lost updates under Read Committed, atomic UPDATEs, SELECT FOR UPDATE vs optimistic version checks, constraints as last defense, phantom reads, Snapshot vs Serializable (SSI).',
  7,
  'advanced',
  ['lockWait', 'errors', 'p95', 'conflicts'],
  [
    ['write', 'new row version'],
    ['res', 'snapshot read'],
    ['req', 'tx operation'],
    ['slow', 'lock / retry'],
    ['poison', 'anomaly / skew'],
  ],
  [
    { text: 'MVCC xmin/xmax versions let readers never block writers', step: 0 },
    { text: 'Lost updates under Read Committed & atomic/lock/CAS fixes', step: 4 },
    { text: 'DB constraints defend invariants; never hold locks on HTTP calls', step: 6 },
    { text: 'Repeatable Read freezes snapshots; stops phantoms, not write skew', step: 8 },
    { text: 'Serializable (SSI) catches cross-row cycles non-blockingly', step: 10 },
  ],
  [
    {
      short: 'MVCC',
      chapter: 'setup',
      title: 'Writers create new row versions — readers never block writers',
      body: [
        'Postgres uses <b>MVCC</b> so readers never block writers. Every tuple carries hidden <b><code>xmin</code></b> (inserting tx) and <b><code>xmax</code></b> (updating/deleting tx, or 0 if live) — old and new versions coexist.',
      ],
      metrics: { lockWait: 0, errors: 0, p95: 5, conflicts: 0 },
      scene: {
        entities: {
          w: block(-12, -6, { s: 3.8, h: 38, color: 'orange', glyph: 'file', label: ['Writer tx=102', 'creates v2'] }),
          r: block(-12, 6, { s: 3.8, h: 38, color: 'green', glyph: 'eye', label: ['Reader tx=101', 'reads v1'] }),
          db: db(4, 0, { r: 2.2, h: 46, glyph: 'layers', label: 'Heap Versions', tags: [{ text: 'v1 + v2 coexist', tone: 'green' }] }),
        },
        links: {
          wd: link('w', 'db', ['w', 'db'], { label: 'append v2' }),
          rd: link('r', 'db', ['r', 'db'], { heads: 'both', label: '0 locks ✓' }),
        },
        flows: [
          { route: ['wd'], kind: 'write', rate: 2.0 },
          { route: ['rd'], kind: 'res', rate: 3.0, bounce: true },
        ],
      },
    },
    {
      short: 'Visibility',
      chapter: 'technique',
      title: 'Snapshot visibility decides which tuple version you see',
      body: [
        'Snapshots store <code>snap.xmin</code>, <code>snap.xmax</code>, and active <code>xip[]</code>.',
        'A tuple is visible iff <code>xmin</code> committed before the snapshot (not in <code>xip[]</code>) and <code>xmax</code> (the deleting transaction) is 0, aborted, still running at snapshot time, or committed after.',
      ],
      metrics: { lockWait: 0, errors: 0, p95: 6, conflicts: 0 },
      scene: {
        entities: {
          tx: block(-13, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'eye', label: ['Snapshot 102', 'xip=[100]'] }),
          v1: db(-1, -6, { r: 1.7, h: 34, glyph: 'check', label: 'v1 (95, 0)', tags: [{ text: 'VISIBLE ✓', tone: 'green' }] }),
          v2: db(-1, 6, { r: 1.7, h: 34, glyph: 'eyeOff', label: 'v2 (100, 0)', tags: [{ text: 'in-flight, hide', tone: 'amber' }] }),
          card: panel({ x: 9, y: 0, z: 0, dx: -10, dy: -56 }, 'Visibility Rule', [
            '= xmin committed & < snap',
            '= xmin NOT in active xip[]',
            '= xmax 0 / aborted / running / > snap',
            '# Zero reader-writer blocking',
          ], { icon: 'shield', w: 215 }),
        },
        links: {
          t1: link('tx', 'v1', ['tx', 'v1'], { heads: 'both' }),
          t2: link('tx', 'v2', ['tx', 'v2'], { style: 'dashed' }),
        },
        flows: [
          { route: ['t1'], kind: 'res', rate: 2.6, bounce: true },
        ],
      },
    },
    {
      short: 'UPDATE path',
      chapter: 'technique',
      title: 'Under the hood, UPDATE is DELETE (mark xmax) + INSERT (new xmin)',
      body: [
        '<code>UPDATE</code> stamps old tuple <code>xmax = 102</code> and appends a new tuple with <code>xmin = 102</code>.',
        'Rolling back simply marks tx 102 aborted in <code>pg_xact</code> — instant rollback with zero undo replay.',
      ],
      metrics: { lockWait: 0, errors: 0, p95: 6, conflicts: 0 },
      scene: {
        entities: {
          u: device(-14, 0, { label: 'UPDATE bal=80' }),
          old: block(-1, -6, { s: 3.8, h: 36, color: 'slab', glyph: 'clock', label: ['v1 · bal=100', 'xmin=90 xmax=102'], tags: [{ text: 'old readers', tone: 'gray' }] }),
          nw: block(-1, 6, { s: 3.8, h: 36, color: 'green', glyph: 'sparkles', label: ['v2 · bal=80', 'xmin=102 xmax=0'], tags: [{ text: 'new readers', tone: 'green' }] }),
          clog: db(13, 0, { r: 1.8, h: 38, glyph: 'scroll', label: 'pg_xact', tags: [{ text: '102: committed', tone: 'green' }] }),
        },
        links: {
          uo: link('u', 'old', ['u', 'old'], { label: 'stamp xmax' }),
          un: link('u', 'nw', ['u', 'nw'], { label: 'insert v2' }),
          oc: link('old', 'clog', ['old', 'clog'], { style: 'dashed' }),
          nc: link('nw', 'clog', ['nw', 'clog'], { style: 'dashed' }),
        },
        flows: [
          { route: ['uo'], kind: 'write', rate: 1.8 },
          { route: ['un'], kind: 'write', rate: 2.4, tag: 'TX' },
        ],
      },
    },
    {
      short: 'Read Commit',
      chapter: 'solution',
      title: 'Read Committed: fresh snapshot per SQL statement',
      body: [
        'Postgres’s default takes a <b>new snapshot per statement</b>: zero dirty reads (Read Uncommitted maps straight here because MVCC hides uncommitted <code>xmin</code>), high concurrency.',
        'Trade-off: two identical reads inside one tx can see different results (<b>non-repeatable read</b>) if another tx commits in between.',
      ],
      metrics: { lockWait: 2, errors: 0, p95: 6, conflicts: 0 },
      scene: {
        entities: {
          zTx: zone(-15, 1, -10, 10, 'TX A · READ COMMITTED'),
          s1: block(-10, -5, { s: 3.4, h: 34, color: 'blue', glyph: 'eye', label: ['SELECT #1', 'snap @ t=1'] }),
          s2: block(-10, 5, { s: 3.4, h: 34, color: 'purple', glyph: 'eye', label: ['SELECT #2', 'snap @ t=3'], tags: [{ text: 'newer snap!', tone: 'amber' }] }),
          db: db(10, 0, { r: 2.1, h: 46, glyph: 'layers', label: 'Committed Log', tags: [{ text: 't=2 commit', tone: 'green' }] }),
        },
        links: {
          l1: link('s1', 'db', ['s1', 'db'], { heads: 'both', label: 'sees t≤1' }),
          l2: link('s2', 'db', ['s2', 'db'], { heads: 'both', label: 'sees t≤3' }),
        },
        flows: [
          { route: ['l1'], kind: 'res', rate: 2.0, bounce: true },
          { route: ['l2'], kind: 'req', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Lost update',
      chapter: 'problem',
      title: 'Lost updates silently overwrite work under Read Committed',
      body: [
        'Under Read Committed, both checkouts read <code>qty = 10</code>, subtract 1 in app code, and write <code>9</code> — two items sold, inventory only dropped once!',
        'Never do read-modify-write in application memory without an atomic guard or version check.',
      ],
      metrics: { lockWait: 8, errors: 2, p95: 10, conflicts: 1 },
      scene: {
        entities: {
          a: block(-13, -6, { s: 3.6, h: 36, color: 'blue', glyph: 'cart', label: ['Tx A', '10 → 9'] }),
          b: block(-13, 6, { s: 3.6, h: 36, color: 'orange', glyph: 'cart', label: ['Tx B', '10 → 9 (lost!)'] }),
          db: db(2, 0, { r: 2.0, h: 42, glyph: 'database', label: 'qty = 9', heat: 0.55, tags: [{ text: 'should be 8!', tone: 'red' }] }),
          fix: block(14, 0, { s: 3.6, h: 38, color: 'green', glyph: 'lock', label: ['Atomic / CAS', 'qty = qty - 1'], tags: [{ text: 'safe ✓', tone: 'green' }] }),
        },
        links: {
          ad: link('a', 'db', ['a', 'db']),
          bd: link('b', 'db', ['b', 'db']),
          df: link('db', 'fix', ['db', 'fix'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ad'], kind: 'write', rate: 1.8, tag: 'TX' },
          { route: ['bd'], kind: 'poison', rate: 2.2, tag: 'TX' },
        ],
      },
    },
    {
      short: 'Lock vs Opt',
      chapter: 'solution',
      title: 'Atomic UPDATE, SELECT FOR UPDATE, or optimistic version',
      body: [
        'Best fix: <b>atomic SQL</b> — <code>UPDATE items SET qty = qty - 1 WHERE id = $1 AND qty &gt;= 1</code> (checks affected rows).',
        'Multi-step logic: use pessimistic <b><code>SELECT ... FOR UPDATE</code></b> under high contention, or optimistic <b><code>WHERE version = $v</code></b> (retry if 0 rows) when conflicts are rare.',
      ],
      changes: ['+ Atomic UPDATE ... WHERE guard', '+ Pessimistic FOR UPDATE (hot)', '+ Optimistic version check (low conflict)'],
      metrics: { lockWait: 3, errors: 0, p95: 7, conflicts: 0 },
      scene: {
        entities: {
          txB: block(-13, -5, { s: 3.8, h: 38, color: 'green', glyph: 'zap', label: ['Atomic SQL', 'qty >= 1 guard'], tags: [{ text: 'fastest ✓', tone: 'green' }] }),
          db: db(0, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Row Guard' }),
          txA: block(13, -5, { s: 3.8, h: 38, color: 'blue', glyph: 'lock', label: ['FOR UPDATE', 'high contention'] }),
          pg: block(0, 9, { s: 3.8, h: 34, color: 'purple', glyph: 'refresh', label: ['WHERE version=v', 'optimistic CAS'] }),
        },
        links: {
          bd: link('txB', 'db', ['txB', 'db']),
          da: link('txA', 'db', ['txA', 'db'], { style: 'dashed' }),
          pd: link('pg', 'db', ['pg', 'db'], { style: 'dashed' }),
        },
        flows: [
          { route: ['bd'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Safe TX',
      chapter: 'technique',
      title: 'Constraints as last defense & no network calls under locks',
      body: [
        'Treat DB constraints (<b><code>CHECK (bal &gt;= 0)</code></b>, <b><code>UNIQUE</code></b>, foreign keys) as your unbypassable last line of defense against buggy app deploys.',
        'And <b>never hold row locks across slow network calls</b> (Stripe, email, LLM): commit state locally first, then run external calls with an idempotency key.',
      ],
      callout: {
        kind: 'warn',
        text: 'One 3-second Stripe timeout inside BEGIN...FOR UPDATE exhausts your whole DB pool fast.',
      },
      metrics: { lockWait: 2, errors: 0, p95: 6, conflicts: 0 },
      scene: {
        entities: {
          rep: block(-13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['DB Constraints', 'CHECK + UNIQUE'], tags: [{ text: 'last defense', tone: 'green' }] }),
          t1: db(0, -6, { r: 1.8, h: 36, glyph: 'dollar', label: 'Local TX (3 ms)' }),
          t2: db(0, 6, { r: 1.8, h: 36, glyph: 'check', label: 'Committed ✓' }),
          txB: block(13, 0, { s: 3.6, h: 36, color: 'yellow', glyph: 'globe', label: ['Stripe / HTTP', 'OUTSIDE lock!'], tags: [{ text: 'idempotency key', tone: 'amber' }] }),
        },
        links: {
          r1: link('rep', 't1', ['rep', 't1'], { heads: 'both' }),
          r2: link('t1', 't2', ['t1', 't2']),
          b2: link('t2', 'txB', ['t2', 'txB'], { style: 'dashed', label: 'after commit' }),
        },
        flows: [
          { route: ['r1', 'r2'], kind: 'res', rate: 2.6 },
          { route: ['b2'], kind: 'req', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Phantom',
      chapter: 'problem',
      title: 'Phantom reads: new matching rows appear in a range query',
      body: [
        'Tx A counts <b>5</b> open seats; Tx B <b>inserts</b> seat #6 and commits. Re-running the range query under Read Committed returns <b>6</b> — a <b>phantom row</b>.',
      ],
      metrics: { lockWait: 0, errors: 3, p95: 9, conflicts: 1 },
      scene: {
        entities: {
          txA: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'search', label: ['Tx A Range', 'COUNT = 5 → 6'] }),
          tbl: db(1, 0, { r: 2.1, h: 44, glyph: 'layers', label: 'Open Seats', tags: [{ text: '+1 phantom', tone: 'amber' }] }),
          txB: block(14, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'sparkles', label: ['Tx B INSERT', 'new seat #6'] }),
        },
        links: {
          at: link('txA', 'tbl', ['txA', 'tbl'], { heads: 'both', label: 'range scan' }),
          bt: link('txB', 'tbl', ['txB', 'tbl'], { label: 'insert' }),
        },
        flows: [
          { route: ['at'], kind: 'res', rate: 2.2, bounce: true },
          { route: ['bt'], kind: 'poison', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Repeatable',
      chapter: 'solution',
      title: 'Repeatable Read freezes ONE snapshot at the first statement',
      body: [
        '<b>Repeatable Read (Snapshot Isolation)</b> pins one snapshot on the first statement — blocking non-repeatable and phantom reads.',
        'Concurrent writes to the <b>same row</b> trigger <i>first-committer-wins</i> (<code>ERROR 40001</code> — retry in app code).',
      ],
      callout: {
        kind: 'tip',
        text: 'Ideal for consistent financial reports and pg_dump snapshots.',
      },
      changes: ['+ Frozen snapshot for whole tx', '- No fuzzy or phantom reads', '~ Concurrent same-row write → 40001'],
      metrics: { lockWait: 2, errors: 1, p95: 7, conflicts: 0 },
      scene: {
        entities: {
          rep: block(-13, 0, { s: 4.0, h: 42, color: 'green', glyph: 'shield', label: ['Repeatable Read', 'pinned t=1'], tags: [{ text: 'frozen snap ✓', tone: 'green' }] }),
          t1: db(1, -6, { r: 1.8, h: 36, glyph: 'dollar', label: 'Checking $100' }),
          t2: db(1, 6, { r: 1.8, h: 36, glyph: 'dollar', label: 'Savings $100', tags: [{ text: 'ignores t=2!', tone: 'green' }] }),
          txB: block(14, 0, { s: 3.6, h: 36, color: 'yellow', glyph: 'send', label: ['Tx B (t=2)', 'hidden from A'] }),
        },
        links: {
          r1: link('rep', 't1', ['rep', 't1'], { heads: 'both' }),
          r2: link('rep', 't2', ['rep', 't2'], { heads: 'both' }),
          b2: link('txB', 't2', ['txB', 't2'], { style: 'dashed' }),
        },
        flows: [
          { route: ['r1'], kind: 'res', rate: 2.4, bounce: true },
          { route: ['r2'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      short: 'Write skew',
      chapter: 'problem',
      title: 'Write skew breaks invariants across DIFFERENT rows',
      body: [
        'Invariant: <i>≥1 doctor on call</i>. Under Snapshot Isolation, Alice updates <b>row A</b> to <code>off</code> while Bob updates <b>row B</b> to <code>off</code> — both saw <code>count = 2</code>.',
        'Because they edited <b>different rows</b>, both commit and <b>0 doctors remain on call!</b>',
      ],
      callout: {
        kind: 'insight',
        text: 'Cross-row invariants need Serializable (SSI) or explicit SELECT ... FOR UPDATE.',
      },
      metrics: { lockWait: 0, errors: 0, p95: 8, conflicts: 2 },
      scene: {
        entities: {
          al: block(-13, -6, { s: 3.8, h: 38, color: 'orange', glyph: 'user', label: ['Alice Tx', 'reads count=2'], tags: [{ text: 'updates row A', tone: 'amber' }] }),
          bob: block(-13, 6, { s: 3.8, h: 38, color: 'orange', glyph: 'user', label: ['Bob Tx', 'reads count=2'], tags: [{ text: 'updates row B', tone: 'amber' }] }),
          rA: db(2, -6, { r: 1.8, h: 36, glyph: 'ban', label: 'Row A: OFF', heat: 0.75 }),
          rB: db(2, 6, { r: 1.8, h: 36, glyph: 'ban', label: 'Row B: OFF', heat: 0.75 }),
          alr: block(14, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'siren', label: ['ER Unstaffed!', '0 on call'], heat: 0.9, tags: [{ text: 'WRITE SKEW!', tone: 'red' }] }),
        },
        links: {
          aa: link('al', 'rA', ['al', 'rA']),
          bb: link('bob', 'rB', ['bob', 'rB']),
          ra: link('rA', 'alr', ['rA', 'alr']),
          rb: link('rB', 'alr', ['rB', 'alr']),
        },
        flows: [
          { route: ['aa', 'ra'], kind: 'poison', rate: 2.2 },
          { route: ['bb', 'rb'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'SSI',
      chapter: 'solution',
      title: 'Serializable Snapshot Isolation (SSI) catches skew without blocking',
      body: [
        'Postgres <b>Serializable (SSI)</b> uses non-blocking <code>SIREAD</code> predicate locks to spot <code>rw</code>-antidependency cycles (Alice/Bob), aborting one tx with <code>40001</code> to retry cleanly.',
      ],
      changes: ['+ Non-blocking SIREAD locks', '+ Detects rw-dependency cycles', '~ Abort + retry 1 tx (40001)'],
      metrics: { lockWait: 4, errors: 1, p95: 14, conflicts: 0 },
      scene: {
        entities: {
          al: block(-13, -6, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['Alice Tx', 'commits ✓'] }),
          bob: block(-13, 6, { s: 3.6, h: 38, color: 'yellow', glyph: 'replay', label: ['Bob Tx', '40001 → retry'], tags: [{ text: 'sees count=1', tone: 'amber' }] }),
          ssi: block(1, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'shield', label: ['SSI Detector', 'rw-cycle check'], cpu: 0.28, tags: [{ text: 'zero skew ✓', tone: 'green' }] }),
          er: db(14, 0, { r: 2.0, h: 42, glyph: 'heartPulse', label: '1 Doctor ON' }),
        },
        links: {
          as: link('al', 'ssi', ['al', 'ssi'], { label: 'rw' }),
          bs: link('bob', 'ssi', ['bob', 'ssi'], { style: 'dashed', label: 'rw-cycle!' }),
          se: link('ssi', 'er', ['ssi', 'er']),
        },
        flows: [
          { route: ['as', 'se'], kind: 'res', rate: 2.4 },
          { route: ['bs'], kind: 'slow', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Recap: isolation levels & anomaly matrix',
      body: [
        '<ul class="takeaways">' +
        '<li><b>MVCC</b> uses <code>xmin/xmax</code> so readers never block writers; <b>Read Committed</b> bans dirty reads only.</li>' +
        '<li>Fix <b>lost updates</b> with atomic <code>UPDATE ... WHERE</code>, <code>FOR UPDATE</code>, or optimistic <code>version</code> checks.</li>' +
        '<li>Keep <b>constraints</b> as last defense; never hold locks across slow network calls.</li>' +
        '<li><b>Repeatable Read</b> stops phantoms; <b>Serializable (SSI)</b> stops write skew (retry <code>40001</code>).</li>' +
        '</ul>',
      ],
      metrics: { lockWait: 2, errors: 0, p95: 8, conflicts: 0 },
      scene: {
        entities: {
          rc: block(-13, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'layers', label: ['Read Comm', 'fast default'] }),
          rr: block(-2, 0, { s: 3.4, h: 38, color: 'green', glyph: 'shield', label: ['Repeatable', '1 snapshot'] }),
          ser: panel({ x: 9, y: 0, z: 0, dx: -155, dy: -165 }, 'Isolation Levels & Anomalies', [], {
            icon: 'shield',
            chart: 'matrix',
            cols: ['Dirty', 'Non-Rep', 'Phantom', 'Write Skew'],
            rows: [
              { label: 'Read Comm', cells: [{ text: 'No ✓', tone: 'good' }, { text: 'Yes', tone: 'bad' }, { text: 'Yes', tone: 'bad' }, { text: 'Yes', tone: 'bad' }] },
              { label: 'Repeatable', cells: [{ text: 'No ✓', tone: 'good' }, { text: 'No ✓', tone: 'good' }, { text: 'No ✓', tone: 'good' }, { text: 'Yes', tone: 'warn' }] },
              { label: 'Serializable', cells: [{ text: 'No ✓', tone: 'good' }, { text: 'No ✓', tone: 'good' }, { text: 'No ✓', tone: 'good' }, { text: 'No (SSI)', tone: 'good' }] },
            ],
          }),
        },
        links: {
          cr: link('rc', 'rr', ['rc', 'rr'], { label: 'stronger' }),
        },
        flows: [
          { route: ['cr'], kind: 'ping', rate: 1.4 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: Deadlocks, Bloat & VACUUM (12 steps)
// ---------------------------------------------------------------------------
const dbLocksVacuum = L(
  'db-locks-vacuum',
  'Deadlocks, Bloat & VACUUM',
  'Row vs table locks, lock-queue pile-ups, NOT VALID migrations, deadlocks, HOT updates, autovacuum, bloat, and TXID wraparound.',
  6,
  'advanced',
  ['dbLoad', 'storage', 'p95', 'errors'],
  [
    ['write', 'dead tuple / DDL'],
    ['res', 'reclaimed slot'],
    ['req', 'tx lock'],
    ['slow', 'lock queue wait'],
    ['poison', 'deadlock / stall'],
  ],
  [
    { text: 'Row locks vs table locks & DDL lock-queue pile-ups', step: 1 },
    { text: 'Zero-downtime ADD CONSTRAINT ... NOT VALID', step: 2 },
    { text: 'Deadlock detection & canonical lock ordering', step: 3 },
    { text: 'Dead tuples, autovacuum, FSM/VM & idle-in-tx danger', step: 5 },
    { text: 'TXID wraparound: why freezing keeps Postgres alive', step: 10 },
  ],
  [
    {
      short: 'Lock levels',
      chapter: 'setup',
      title: 'Row locks coexist; table locks can freeze the whole fleet',
      body: [
        'Postgres uses a strict table-lock hierarchy. Normal <code>SELECT</code> takes <code>ACCESS SHARE</code>; <code>INSERT/UPDATE/DELETE</code> takes <code>ROW EXCLUSIVE</code> plus a per-row lock — readers and writers coexist peacefully.',
        'Danger starts with heavy DDL: <code>ALTER TABLE</code> often asks for <b><code>ACCESS EXCLUSIVE</code></b>, blocking every query including reads.',
      ],
      metrics: { dbLoad: 18, storage: 'clean', p95: 6, errors: 0 },
      scene: {
        entities: {
          rd: block(-13, -6, { s: 3.4, h: 36, color: 'green', glyph: 'eye', label: ['SELECT', 'ACCESS SHARE'] }),
          wr: block(-13, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'file', label: ['UPDATE', 'ROW EXCL'] }),
          tbl: db(2, 0, { r: 2.1, h: 44, glyph: 'database', label: 'orders table', tags: [{ text: 'coexist ✓', tone: 'green' }] }),
          ddl: block(14, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'lock', label: ['ALTER TABLE', 'ACCESS EXCL'], tags: [{ text: 'blocks ALL!', tone: 'red' }] }),
        },
        links: {
          rt: link('rd', 'tbl', ['rd', 'tbl'], { heads: 'both' }),
          wt: link('wr', 'tbl', ['wr', 'tbl']),
          dt: link('ddl', 'tbl', ['ddl', 'tbl'], { style: 'dashed' }),
        },
        flows: [
          { route: ['rt'], kind: 'res', rate: 2.2, bounce: true },
          { route: ['wt'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Lock queue',
      chapter: 'problem',
      title: 'One waiting ALTER TABLE blocks EVERY new SELECT behind it',
      body: [
        'Postgres lock queues are strictly <b>FIFO</b>. If a 30 s analytics query holds <code>ACCESS SHARE</code> when your migration requests <code>ALTER TABLE</code>, the migration waits in line.',
        'Every brand-new 2 ms <code>SELECT</code> now queues <b>behind the waiting migration</b> — saturating your connection pool within seconds.',
      ],
      callout: {
        kind: 'warn',
        text: 'Always set lock_timeout = \'2s\' on migrations and retry safely.',
      },
      metrics: { dbLoad: 92, storage: 'clean', p95: 8500, errors: 18 },
      scene: {
        entities: {
          ana: block(-13, -6, { s: 3.6, h: 36, color: 'yellow', glyph: 'clock', label: ['Analytics', '30 s SELECT'] }),
          ddl: block(-1, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'lock', label: ['ALTER TABLE', 'waiting!'], cpu: 0.9, heat: 0.85, tags: [{ text: 'blocks queue', tone: 'red' }] }),
          q: queue(-12, 6, 6, [1, 0]),
          tbl: db(13, 0, { r: 2.0, h: 44, glyph: 'database', label: 'orders (locked)', heat: 0.8 }),
        },
        links: {
          at: link('ana', 'tbl', ['ana', 'tbl']),
          dt: link('ddl', 'tbl', ['ddl', 'tbl'], { style: 'dashed', label: 'needs EXCL' }),
          qd: link('q', 'ddl', ['q', 'ddl'], { label: 'stuck behind!' }),
        },
        flows: [
          { route: ['qd'], kind: 'slow', rate: 3.4 },
          { route: ['at'], kind: 'slow', rate: 1.4 },
        ],
      },
    },
    {
      short: 'NOT VALID',
      chapter: 'solution',
      title: 'Zero-downtime constraints: ADD ... NOT VALID, then VALIDATE',
      body: [
        'Adding a FK or <code>CHECK</code> constraint normally scans the entire table under an exclusive lock. Split DDL into two safe steps: <b>1.</b> <code>ADD CONSTRAINT ... NOT VALID</code> (1 ms metadata lock enforcing new writes). <b>2.</b> <code>VALIDATE CONSTRAINT</code> (non-blocking scan while reads and writes flow) — same spirit as <code>CREATE INDEX CONCURRENTLY</code>.',
      ],
      changes: ['+ SET lock_timeout = 2s', '+ Step 1: NOT VALID (1 ms)', '+ Step 2: VALIDATE (non-blocking)'],
      metrics: { dbLoad: 26, storage: 'clean', p95: 7, errors: 0 },
      scene: {
        entities: {
          app: crowd(-16, -13, -5, 5, 5, 'live traffic'),
          s1: block(-3, -6, { s: 3.8, h: 38, color: 'green', glyph: 'zap', label: ['1. NOT VALID', '1 ms metadata'], tags: [{ text: 'guards new rows', tone: 'green' }] }),
          s2: block(-3, 6, { s: 3.8, h: 38, color: 'blue', glyph: 'check', label: ['2. VALIDATE', 'online scan'], tags: [{ text: 'no blocking ✓', tone: 'green' }] }),
          tbl: db(12, 0, { r: 2.1, h: 44, glyph: 'database', label: 'orders table', cpu: 0.26 }),
        },
        links: {
          at: link('app', 'tbl', ['app', 'tbl'], { heads: 'both' }),
          l1: link('s1', 'tbl', ['s1', 'tbl']),
          l2: link('s2', 'tbl', ['s2', 'tbl']),
        },
        flows: [
          { route: ['at'], kind: 'res', rate: 3.2, bounce: true },
          { route: ['l1'], kind: 'write', rate: 1.0 },
          { route: ['l2'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Deadlock',
      chapter: 'problem',
      title: 'Deadlocks happen when two transactions lock rows in opposite order',
      body: [
        'Tx A locks row #1 then waits for row #2, while Tx B locks row #2 then waits for row #1. Neither can finish. After <b><code>deadlock_timeout</code> (default 1 s)</b>, Postgres detects the cycle in its wait-for graph and aborts one victim transaction with <code>ERROR 40P01</code>.',
      ],
      metrics: { dbLoad: 48, storage: 'clean', p95: 1020, errors: 6 },
      scene: {
        entities: {
          txA: block(-12, -5, { s: 3.8, h: 38, color: 'orange', glyph: 'lock', label: ['Tx A', 'holds #1 → #2'], heat: 0.75 }),
          txB: block(-12, 5, { s: 3.8, h: 38, color: 'orange', glyph: 'lock', label: ['Tx B', 'holds #2 → #1'], heat: 0.75 }),
          r1: db(4, -5, { r: 1.7, h: 34, glyph: 'key', label: 'Row #1' }),
          r2: db(4, 5, { r: 1.7, h: 34, glyph: 'key', label: 'Row #2' }),
          det: block(14, 0, { s: 3.4, h: 38, color: 'yellow', glyph: 'skull', label: ['Cycle!', 'kill 40P01'], tags: [{ text: 'after 1 s', tone: 'red' }] }),
        },
        links: {
          a1: link('txA', 'r1', ['txA', 'r1'], { label: 'owns' }),
          a2: link('txA', 'r2', ['txA', 'r2'], { style: 'dashed', label: 'waits' }),
          b2: link('txB', 'r2', ['txB', 'r2'], { label: 'owns' }),
          b1: link('txB', 'r1', ['txB', 'r1'], { style: 'dashed', label: 'waits' }),
          cd: link('r1', 'det', ['r1', 'det'], { style: 'dashed' }),
        },
        flows: [
          { route: ['a2'], kind: 'poison', rate: 1.8, tag: 'LOCK' },
          { route: ['b1'], kind: 'poison', rate: 1.8, tag: 'LOCK' },
        ],
      },
    },
    {
      short: 'Lock order',
      chapter: 'solution',
      title: 'Sort lock acquisition order & keep transactions ultra-short',
      body: [
        'Break cycles mathematically by acquiring row locks in <b>ascending primary-key order</b> (<code>SELECT ... WHERE id IN (1, 2) ORDER BY id FOR UPDATE</code>).',
        'Equally vital: keep transactions ultra-short and <b>never hold DB locks across slow external HTTP calls</b> (Stripe, email, LLM).',
      ],
      changes: ['+ Canonical ORDER BY id ASC', '- Zero circular wait possible', '- Zero network I/O inside tx'],
      metrics: { dbLoad: 22, storage: 'clean', p95: 8, errors: 0 },
      scene: {
        entities: {
          txA: block(-13, -5, { s: 3.6, h: 36, color: 'green', glyph: 'listOrdered', label: ['Tx A', '#1 then #2'] }),
          txB: block(-13, 5, { s: 3.6, h: 36, color: 'blue', glyph: 'listOrdered', label: ['Tx B', '#1 then #2'] }),
          r1: db(1, 0, { r: 1.8, h: 38, glyph: 'key', label: '1. Lock #1', tags: [{ text: 'strict order ✓', tone: 'green' }] }),
          r2: db(13, 0, { r: 1.8, h: 38, glyph: 'key', label: '2. Lock #2' }),
        },
        links: {
          a1: link('txA', 'r1', ['txA', 'r1']),
          b1: link('txB', 'r1', ['txB', 'r1'], { style: 'dashed' }),
          r12: link('r1', 'r2', ['r1', 'r2']),
        },
        flows: [
          { route: ['a1', 'r12'], kind: 'res', rate: 2.6 },
          { route: ['b1'], kind: 'req', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Dead tuples',
      chapter: 'problem',
      title: 'MVCC updates leave dead tuples behind — bloating tables 5×',
      body: [
        'Because MVCC never overwrites bytes in place, every <code>UPDATE</code> or <code>DELETE</code> leaves an old <b>dead tuple</b> sitting inside the 8 KB heap page.',
        'Without reclamation, a 1 GB update-heavy table balloons to <b>5 GB</b> — wasting 80% of buffer cache RAM and SSD bandwidth on dead rows.',
      ],
      metrics: { dbLoad: 64, storage: '5× bloated', p95: 48, errors: 0 },
      scene: {
        entities: {
          u: crowd(-16, -13, -5, 5, 5, 'churn UPDATEs'),
          tbl: db(0, 0, { r: 2.3, h: 48, glyph: 'database', label: 'Table: 5 GB!', cpu: 0.64, heat: 0.72, tags: [{ text: '80% dead rows', tone: 'red' }] }),
          cache: block(13, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'layers', label: ['Buffer Cache', 'full of ghosts'], tags: [{ text: 'low hit rate', tone: 'amber' }] }),
        },
        links: {
          ut: link('u', 'tbl', ['u', 'tbl']),
          tc: link('tbl', 'cache', ['tbl', 'cache'], { label: 'pollutes RAM' }),
        },
        flows: [
          { route: ['ut'], kind: 'write', rate: 3.2 },
          { route: ['tc'], kind: 'slow', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Autovacuum',
      chapter: 'solution',
      title: 'Autovacuum reclaims dead slots, updates FSM & Visibility Map',
      body: [
        'Autovacuum defaults (50 + 20% dead rows) wait too long on 100M-row tables — lower <code>autovacuum_vacuum_scale_factor</code> to <code>0.01–0.05</code> on hot tables.',
        'It marks freed slots reusable in the <b>Free Space Map (FSM)</b>, cleans dead index pointers, and updates the <b>Visibility Map (VM)</b> to unlock Index-Only Scans.',
      ],
      changes: ['+ Dead slots marked free (FSM)', '+ Dead index entries pruned', '+ VM bits set → Index-Only Scan'],
      metrics: { dbLoad: 24, storage: 'clean', p95: 8, errors: 0 },
      scene: {
        entities: {
          tbl: db(-11, 0, { r: 2.1, h: 44, glyph: 'database', label: 'Table (live+dead)' }),
          vac: block(2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'refresh', label: ['Autovacuum', 'sweep dead'], cpu: 0.24, tags: [{ text: 'scale=0.02', tone: 'green' }] }),
          fsm: block(14, -5, { s: 3.2, h: 32, color: 'blue', glyph: 'box', label: ['FSM', 'reusable'] }),
          vm: block(14, 5, { s: 3.2, h: 32, color: 'purple', glyph: 'eye', label: ['VM', 'all-visible'] }),
        },
        links: {
          tv: link('tbl', 'vac', ['tbl', 'vac'], { heads: 'both' }),
          vf: link('vac', 'fsm', ['vac', 'fsm']),
          vv: link('vac', 'vm', ['vac', 'vm']),
        },
        flows: [
          { route: ['tv'], kind: 'res', rate: 2.6, bounce: true },
          { route: ['vf'], kind: 'res', rate: 1.4 },
          { route: ['vv'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'VACUUM FULL',
      chapter: 'tradeoff',
      title: 'VACUUM reuses space; VACUUM FULL shrinks disk (but locks everything)',
      body: [
        'Plain <code>VACUUM</code> marks internal slots free for reuse without shrinking disk files. <code>VACUUM FULL</code> rewrites the table to return disk space, but grabs a blocking <b><code>ACCESS EXCLUSIVE</code> lock</b> for minutes or hours. Use online <b><code>pg_repack</code></b> in production instead.',
      ],
      metrics: { dbLoad: 34, storage: 'repacked', p95: 12, errors: 0 },
      scene: {
        entities: {
          v1: block(-12, -5, { s: 3.8, h: 38, color: 'green', glyph: 'refresh', label: ['VACUUM', 'no lock · reuse'] }),
          vf: block(-12, 5, { s: 3.8, h: 38, color: 'orange', glyph: 'lock', label: ['VACUUM FULL', 'ACCESS EXCL!'], tags: [{ text: 'outage risk', tone: 'red' }] }),
          rep: block(6, 0, { s: 4.0, h: 42, color: 'purple', glyph: 'sparkles', label: ['pg_repack', 'online shrink'], tags: [{ text: 'prod safe ✓', tone: 'green' }] }),
        },
        links: {
          fr: link('vf', 'rep', ['vf', 'rep'], { style: 'dashed', label: 'replace with' }),
          vr: link('v1', 'rep', ['v1', 'rep'], { style: 'dashed' }),
        },
        flows: [
          { route: ['fr'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Idle in tx',
      chapter: 'problem',
      title: 'One forgotten “idle in transaction” can pin xmin and block VACUUM',
      body: [
        'A psql tab left <code>idle in transaction</code> that holds a snapshot or has written data holds back the <b><code>xmin</code> horizon</b> (the oldest row version still needed). Autovacuum must keep old row versions, so tables in that database <b>bloat</b> (grow with dead rows).',
      ],
      callout: {
        kind: 'warn',
        text: 'Set idle_in_transaction_session_timeout = \'60s\' to kill forgotten sessions.',
      },
      metrics: { dbLoad: 78, storage: 'bloat exploding', p95: 190, errors: 2 },
      scene: {
        entities: {
          idle: block(-13, -5, { s: 3.8, h: 40, color: 'orange', glyph: 'hourglass', label: ['idle in tx', 'xmin=401 (2h!)'], heat: 0.85, tags: [{ text: 'pins horizon!', tone: 'red' }] }),
          vac: block(-13, 5, { s: 3.8, h: 38, color: 'yellow', glyph: 'ban', label: ['Autovacuum', '0 rows removed'] }),
          tbl: db(4, 0, { r: 2.3, h: 48, glyph: 'database', label: 'Database Bloat', cpu: 0.78, heat: 0.8, tags: [{ text: 'can’t reclaim', tone: 'red' }] }),
        },
        links: {
          it: link('idle', 'tbl', ['idle', 'tbl'], { label: 'pins 401' }),
          vt: link('vac', 'tbl', ['vac', 'tbl'], { style: 'dashed', label: 'blocked' }),
        },
        flows: [
          { route: ['it'], kind: 'poison', rate: 2.8 },
        ],
      },
    },
    {
      short: 'HOT updates',
      chapter: 'technique',
      title: 'HOT updates skip ALL indexes when the row stays on the same page',
      body: [
        'When you update a <b>non-indexed column</b> (like <code>last_seen</code>) and the same 8 KB heap page has free space, Postgres writes a <b>HOT (Heap-Only Tuple) update</b> chained inside that page — requiring <b>zero index updates</b>. Pair with <code>fillfactor = 80</code> on hot tables.',
      ],
      metrics: { dbLoad: 18, storage: 'lean', p95: 4, errors: 0 },
      scene: {
        entities: {
          u: device(-14, 0, { label: 'UPDATE last_seen' }),
          pg: block(-1, 0, { s: 4.2, h: 44, color: 'green', glyph: 'zap', label: ['Same 8 KB Page', 'v1 → v2 chain'], tags: [{ text: 'HOT ✓', tone: 'green' }] }),
          idx: db(13, 0, { r: 1.8, h: 38, glyph: 'gitBranch', label: 'Indexes', tags: [{ text: 'untouched!', tone: 'gray' }] }),
        },
        links: {
          up: link('u', 'pg', ['u', 'pg']),
          pi: link('pg', 'idx', ['pg', 'idx'], { style: 'dashed', label: 'skipped' }),
        },
        flows: [
          { route: ['up'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Wraparound',
      chapter: 'problem',
      title: 'TXID wraparound: freeze old rows or Postgres stops ALL writes',
      body: [
        'Postgres TXIDs are <b>32-bit integers</b> (~2.1B past, ~2.1B future). If old rows aren’t frozen in time, their <code>xmin</code> wraps around and makes live rows vanish into the “future.”',
        'At 200M age, Postgres forces an anti-wraparound vacuum. Near 2B, it <b>refuses all new writes</b> (~3M left). Alert on <code>max(age(datfrozenxid))</code> early and kill stuck replication slots.',
      ],
      metrics: { dbLoad: 96, storage: 'freeze storm', p95: 980, errors: 100 },
      scene: {
        entities: {
          clk: block(-13, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'siren', label: ['TXID Age', '2.09B / 2.1B'], heat: 0.95, tags: [{ text: 'WRITES HALTED', tone: 'red' }] }),
          vac: block(1, -6, { s: 3.8, h: 38, color: 'yellow', glyph: 'flame', label: ['Freeze Vacuum', 'emergency I/O'], cpu: 0.96 }),
          db: db(1, 6, { r: 2.1, h: 44, glyph: 'database', label: 'Read-Only DB', heat: 0.9 }),
          card: panel({ x: 11, y: 0, z: 0, dx: -16, dy: -56 }, 'Wraparound Guard', [
            '! Alert @ age(txid) > 500M',
            '# Tune autovacuum_freeze_max_age',
            '= Vacuum freezes xmin → FrozenXID',
            '= Kill stuck replication slots!',
          ], { icon: 'shield', w: 225 }),
        },
        links: {
          cv: link('clk', 'vac', ['clk', 'vac']),
          vd: link('vac', 'db', ['vac', 'db']),
        },
        flows: [
          { route: ['cv', 'vd'], kind: 'poison', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Recap: production Postgres hygiene checklist',
      body: [
        '<ul class="takeaways">' +
        '<li><b>Safe DDL</b>: <code>lock_timeout = \'2s\'</code>, <code>CONCURRENTLY</code>, <code>NOT VALID → VALIDATE</code>.</li>' +
        '<li><b>Deadlocks</b>: lock in <code>ORDER BY id ASC</code> order; no network I/O in tx.</li>' +
        '<li><b>VACUUM</b>: lower <code>scale_factor</code>, kill <code>idle in tx</code>, prefer <code>pg_repack</code>.</li>' +
        '<li><b>Wraparound</b>: alert on <code>age(datfrozenxid)</code> and stuck replication slots.</li>' +
        '</ul>',
      ],
      metrics: { dbLoad: 22, storage: 'clean', p95: 7, errors: 0 },
      scene: {
        entities: {
          tbl: db(-11, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Healthy DB', cpu: 0.22, tags: [{ text: 'low bloat ✓', tone: 'green' }] }),
          vac: block(0, 0, { s: 3.8, h: 40, color: 'green', glyph: 'refresh', label: ['Autovacuum', 'keeping up'] }),
          card: panel({ x: 10, y: 0, z: 0, dx: -16, dy: -60 }, 'Ops Checklist', [
            '= lock_timeout = 2s',
            '= idle_in_tx_timeout = 60s',
            '= Canonical lock ordering',
            '= pg_repack over VACUUM FULL',
            '! Alert TXID age > 500M',
          ], { icon: 'listChecks', w: 215 }),
        },
        links: {
          tv: link('tbl', 'vac', ['tbl', 'vac'], { heads: 'both' }),
        },
        flows: [
          { route: ['tv'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
  ],
);

export const DB_INT_LESSONS = {
  [dbBtreeLsm.id]: dbBtreeLsm,
  [dbQueryPlanner.id]: dbQueryPlanner,
  [dbMvccIsolation.id]: dbMvccIsolation,
  [dbLocksVacuum.id]: dbLocksVacuum,
};
