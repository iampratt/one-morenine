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
  "Learn how two kinds of storage engine write data, survive crashes and trade read speed for write speed.",
  7,
  "intermediate",
  ['diskPattern', 'p95', 'writes', 'reads'],
  [
    ['req', 'point / range read'],
    ['write', 'WAL / sequential flush'],
    ['res', 'index hit'],
    ['slow', 'random I/O / write amp'],
    ['msg', 'background compaction'],
  ],
  [
    { text: "Random page writes against adding at the end", step: 0 },
    { text: "Change pages in place, or write new sorted files", step: 1 },
    { text: "How a log and checkpoints survive a crash", step: 2 },
    { text: "The sorted memory list, filters and merge delays", step: 5 },
    { text: "Why row and column layouts suit different work", step: 10 },
  ],
  [
    {
      short: 'I/O physics',
      chapter: 'setup',
      title: "Writing in order is cheaper than writing anywhere",
      body: ["A shop's database saves millions of changes. Writing 8–16 KB pages at random places makes an SSD do much hidden cleanup. Adding data at the end of a file is far faster.", "So there are two designs. Postgres and InnoDB <b>change pages in place</b>, using a B+tree. RocksDB and Cassandra only <b>add new data</b>, using an LSM-tree."],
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
      title: "Fast reads or fast writes",
      body: ["A <span class=\"term\">B+tree</span> keeps data sorted in pages and changes them in place. It finds a row in 3–4 steps, but scattered updates rewrite whole pages.", "An <span class=\"term\">LSM-tree</span> first writes to a log and to memory. Later it saves sorted files and merges them. Writes are fast, but reads may check several files."],
      callout: {
        kind: 'insight',
        text: "You cannot make reading, writing and space all cheap at once.",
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
      title: "A log keeps saved data safe",
      body: ["Before the database changes a page in memory, it adds the change to a <span class=\"term\">write-ahead log</span> on disk. Many transactions share one flush. This raises about 1k safe orders a second to 50k+, with 1 ms per flush.", "Now and then, a <b>checkpoint</b> writes changed pages and notes the log position. After a crash, only the later part is replayed, in seconds to minutes."],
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
      title: "Random keys split pages",
      body: ["With about 500 keys in a page, 4 levels can index 100M+ rows. The shop uses random IDs (UUID v4) as keys. New rows land in pages that are already full, so a page <b>splits</b> into two.", "Pages end up about 69% full, with extra writes. Use keys that rise with time, such as UUID v7 or <code>bigserial</code>."],
      callout: {
        kind: 'warn',
        text: "Random keys make constant splits and waste memory.",
      },
      changes: ["~ A full page","+ It splits into 2 half-empty pages","~ The parent page and the log change too"],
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
      title: "Leave free space in pages for updates",
      body: ["Postgres table pages are filled to <b>100%</b> by default. An update then puts the new row version in another page, and indexes must change too.", "Set <code>fillfactor</code> to 70–90%. With 80, 20% stays free for updates in the same page. Without it, a 100-byte change can cause 10–100 times more bytes to be written."],
      changes: ["~ Fill factor: 100 → 80","+ 20% free space in each page","+ Fewer splits and more updates in the same page"],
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
      title: "An LSM-tree writes to a log and memory",
      body: ["The shop's click data arrives very fast. The engine adds each change to a log and puts it in a sorted list in memory, the <span class=\"term\">MemTable</span>.", "The list is often a skip list, a sorted list with shortcuts. No page on disk is changed, so writes can be 5–10 times faster."],
      changes: ["+ Add to the log","+ A sorted list in memory","− No random disk writes"],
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
      title: "Full memory lists become sorted files",
      body: ["At about 64 MB, the MemTable is frozen and written to disk in one go, compressed. This file is an <span class=\"term\">SSTable</span>. It never changes.", "An update writes a newer version in a later file. A delete writes a marker, called a <b>tombstone</b>. The old data stays until files are merged."],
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
      title: "A small filter skips files that lack the key",
      body: ["To find one key, the engine might check many files. Each file has a <span class=\"term\">Bloom filter</span> in memory. It answers \"not here\" or \"maybe here\". A \"no\" is always right.", "With about 10 bits per key, \"maybe\" is wrong about 1% of the time. A Cuckoo filter is similar and can also remove keys."],
      callout: {
        kind: 'tip',
        text: "100M keys need about 120 MB of memory for such filters.",
      },
      changes: ["+ A filter for each file","− 99% of useless reads for missing keys","+ An index to find the block in the file"],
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
      title: "Merging files has a price",
      body: ["The engine merges old files in the background. This is <b>compaction</b>. The levelled method of RocksDB gives fast reads and uses little extra space, about 1.1 times. The size-based method of Cassandra writes less, but can need <b>twice the disk</b> for a while.", "If new data arrives faster than merging, the engine must slow or stop writes."],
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
      title: "Many deletes make range reads slow",
      body: ["The shop uses the database as a job queue: add, take, delete. Delete markers pile up until a merge removes them with the old data.", "A read for 10 jobs may first skip <b>500k markers</b>. For data that expires, group files by time window, or use a real queue such as Kafka or SQS."],
      callout: {
        kind: 'warn',
        text: "Avoid queue use on such engines.",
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
      title: "Rows together or columns together",
      body: ["To show one order, a <b>row store</b> such as Postgres or MySQL reads all its fields from one place, in about 0.8 ms.", "To sum one column over 50M orders, a <span class=\"term\">column store</span> such as ClickHouse or DuckDB is better. It keeps each column together, compresses it about 10 times and skips other columns."],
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
      title: "Remember this",
      body: ["<ul><li><b>Log first.</b> A write-ahead log with shared flushes and checkpoints survives crashes.</li><li><b>Two designs.</b> B+trees read steadily, and LSM-trees write fast but need merging.</li><li><b>Layout fits work.</b> Row stores for single records, column stores for totals over many rows.</li></ul>", "Choose by what you do most: reads, writes or totals. For most applications, a normal SQL database is fine."],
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
  "Learn to read how a database runs a query, and to make slow queries fast.",
  6,
  "intermediate",
  ['p95', 'scanCost', 'dbLoad', 'errors'],
  [
    ['req', 'SQL query'],
    ['slow', 'Seq Scan / sort'],
    ['res', 'Index Seek'],
    ['heavy', 'join / hash spill'],
  ],
  [
    { text: "Order index columns: equal, then sort, then range", step: 0 },
    { text: "Answer a query from the index alone", step: 1 },
    { text: "Read the real plan and its row counts", step: 2 },
    { text: "Choose between the three ways to join tables", step: 6 },
    { text: "Remove repeated queries and filters that hide an index", step: 10 },
  ],
  [
    {
      short: 'Seq Scan',
      chapter: 'problem',
      title: "A wrong column order makes the index useless",
      body: ["A shop asks for the recent orders of customer company 42. The table has an index on <code>(created_at, tenant_id)</code>, date first. The rows of company 42 are spread over all dates, so the database reads the whole 5 GB table.", "Put columns that must be <b>equal</b> first, then the sort column, then the range. If a range keeps very few rows, check <code>EXPLAIN</code>."],
      callout: {
        kind: 'warn',
        text: "A wrong order turns a 2 ms lookup into a 1.8 s scan.",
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
      title: "Let the index answer the whole query",
      body: ["The shop reorders the index to <code>(tenant_id, created_at)</code> and adds <code>INCLUDE (status)</code>. The status is now stored in the index too.", "Postgres can then skip the table, when its map says that the pages are visible to everyone. This is an <span class=\"term\">Index-Only Scan</span>: <b>2 ms</b>."],
      changes: ["~ Index key: (tenant_id, created_at)","+ INCLUDE (status)","+ No table reads when pages are visible to all"],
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
      title: "Ask the database what it really did",
      body: ["<code>EXPLAIN</code> shows only guesses. <code>EXPLAIN (ANALYZE, BUFFERS)</code> <b>runs the query</b> and shows real times, rows and pages read. It really writes, so wrap writes in <code>BEGIN … ROLLBACK</code>.", "Read from the inner steps outwards. Compare guessed and real rows, both for one loop. A gap of 100 times means the plan was built on wrong numbers."],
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
      title: "Old statistics mislead the planner",
      body: ["The <span class=\"term\">planner</span> chooses a plan from samples of the data. After a large import, or with linked columns such as city and state, its guess can be very wrong.", "It then picks a method meant for few rows and uses it on 500k rows. A query of 100 ms becomes a 45 s timeout."],
      callout: {
        kind: 'tip',
        text: "Run <code>ANALYZE</code> after large imports. Add <code>CREATE STATISTICS</code> for linked columns.",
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
      title: "Reading the whole table can be right",
      body: ["The shop asks for 40% of all orders. Jumping from the index to the table for each row means thousands of random reads.", "When a query returns more than <b>10–15%</b> of a table, reading it in order can be about 3 times faster. A full scan is not always a fault."],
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
      title: "Collect page numbers first, then read in order",
      body: ["For a middle amount of rows, about 1–15%, Postgres first notes which pages hold matches. It can combine two indexes this way. Then it reads each page <b>once, in disk order</b>.", "This is a <span class=\"term\">bitmap scan</span>. If the report shows <code>lossy</code> blocks, the memory for the list was too small, and rows are checked again."],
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
      title: "For few rows, look up one by one",
      body: ["The shop joins 15 orders with 10M users. For each order, the database looks up the user in an index: 15 lookups, under 1 ms.", "This is a <span class=\"term\">nested loop join</span>. It is very fast for few rows. If wrong statistics hide 200k rows, it does 200k lookups, which is much slower."],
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
      title: "For many rows, build a lookup table",
      body: ["To join two large tables, the database puts the smaller one in memory, keyed by the join column. Then it reads the larger one once. This is a <span class=\"term\">hash join</span>.", "If the smaller one does not fit, about 8 MB by default, parts go to disk. That can be 10 times slower. The plan shows <code>Batches</code> above 1."],
      callout: {
        kind: 'tip',
        text: "Raise <code>work_mem</code> only for the session that needs it, or memory can run out.",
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
      title: "Two sorted lists can be joined in one pass",
      body: ["Both tables are large and already sorted by the join column through their indexes. The database walks through both together, like merging two sorted card piles.", "This is a <span class=\"term\">merge join</span>, and it needs little memory. If one side is not sorted, watch for a sort that uses the disk."],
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
      title: "Order columns well and index only what you need",
      body: ["The order is: <b>equal</b> columns, then <b>sort</b>, then <b>range</b>. A range before the sort column breaks the sorted order. An index on <code>(a, b, c)</code> helps searches on <code>a</code> or <code>a, b</code>, rarely on <code>b, c</code>.", "A <span class=\"term\">partial index</span> covers only some rows, such as pending jobs, 1% of all. It stays small."],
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
      title: "Avoid repeated queries and hidden columns",
      body: ["The shop's code loads 100 posts and then asks for each author: 100 extra queries. This is the <b>N+1 problem</b>. Ask for all at once with a join or <code>ANY($1)</code>.", "A filter such as <code>LOWER(email)</code> hides the column from a normal index. Rewrite it, or create an index on that expression."],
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
      title: "Remember this",
      body: ["<ul><li><b>Measure.</b> Use <code>EXPLAIN (ANALYZE, BUFFERS)</code> and compare guessed with real rows.</li><li><b>Index to fit.</b> Equal, sort, range, and add columns so the index can answer alone.</li><li><b>Avoid waste.</b> Stop N+1 queries and filters that hide a column.</li></ul>", "Use this for slow queries that matter. A full scan of a small table needs no fix."],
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
  "Learn how a database lets many users work at once, and which errors can still happen.",
  7,
  "advanced",
  ['lockWait', 'errors', 'p95', 'conflicts'],
  [
    ['write', 'new row version'],
    ['res', 'snapshot read'],
    ['req', 'tx operation'],
    ['slow', 'lock / retry'],
    ['poison', 'anomaly / skew'],
  ],
  [
    { text: "How row versions let reading and writing go together", step: 0 },
    { text: "How updates get lost, and three fixes", step: 4 },
    { text: "Database rules as a last guard, and short locks", step: 6 },
    { text: "A fixed view stops new rows, not every error", step: 8 },
    { text: "Serializable catches conflicts between different rows", step: 10 },
  ],
  [
    {
      short: 'MVCC',
      chapter: 'setup',
      title: "Writing makes a new version, so readers do not wait",
      body: ["A shop's report reads a price while an employee changes it. In Postgres, neither waits. The update creates a <b>new version</b> of the row, and the old one stays.", "Each version records which transaction created it (<code>xmin</code>) and which one replaced or deleted it (<code>xmax</code>). This method is <span class=\"term\">MVCC</span>."],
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
      title: "A snapshot decides which version you see",
      body: ["The report takes a <span class=\"term\">snapshot</span>: a note of which transactions are already saved.", "It sees a row version if its creator committed before the snapshot. Also, nobody may have removed it before then. A removal that was cancelled or committed later does not hide it."],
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
      title: "An update marks the old row and adds another",
      body: ["The employee is transaction 102. The <code>UPDATE</code> writes 102 as <code>xmax</code> on the old version. It adds a new version with 102 as <code>xmin</code>.", "If the employee cancels, the database only notes in its log that 102 <b>failed</b>. The old version is valid again at once, with nothing to undo."],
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
      title: "The default sees new data at each statement",
      body: ["By default, Postgres takes a <b>new snapshot for every statement</b>. This level is <span class=\"term\">Read Committed</span>. You never see unsaved changes of others.", "But the report reads a price twice and gets two different values, because someone committed in between."],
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
      title: "Two buyers can overwrite each other",
      body: ["The shop has 10 items. Two checkouts read <code>qty = 10</code>. Each subtracts 1 in the program and writes <code>9</code>.", "Two items are sold, but stock fell by one. This is a <span class=\"term\">lost update</span>. Never read, calculate in the program and write back without a guard."],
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
      title: "Three ways to stop lost updates",
      body: ["Best: let the database calculate: <code>SET qty = qty - 1 WHERE id = $1 AND qty &gt;= 1</code>. Then check that one row changed.", "For several steps with many conflicts, lock the row with <code>SELECT ... FOR UPDATE</code>. With rare conflicts, keep a version number and write only if it is unchanged, otherwise retry."],
      changes: ["+ Calculate inside the UPDATE","+ Lock the row first when conflicts are common","+ Check a version number when they are rare"],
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
      title: "Add database rules, and never wait under a lock",
      body: ["Add rules in the database, such as <code>CHECK (bal &gt;= 0)</code> and <code>UNIQUE</code>. A faulty new release of the program cannot get past them.", "Do not call the payment service or send mail while holding a row lock. Save first, then call, with a unique key so that a retry is safe."],
      callout: {
        kind: 'warn',
        text: "A 3-second wait inside a lock soon uses up all database connections.",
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
      title: "New rows can appear between two reads",
      body: ["The shop counts <b>5</b> reserved seats. Another transaction adds a sixth and commits. Counting again under Read Committed gives <b>6</b>.", "The extra row is called a <span class=\"term\">phantom</span>. A decision based on the first count may now be wrong."],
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
      title: "Repeatable Read keeps one view",
      body: ["At <span class=\"term\">Repeatable Read</span>, Postgres takes <b>one snapshot</b> at the first statement and keeps it. Repeated reads give the same rows, and no phantoms appear.", "If two transactions change the <b>same row</b>, the second gets error <code>40001</code> and must retry. It is good for reports that must agree with each other."],
      changes: ["+ One view for the whole transaction","− No changed or new rows between reads","~ A conflict on one row gives error 40001"],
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
      title: "Two correct changes can break a shared rule",
      body: ["A hospital needs at least 1 doctor on call. Alice and Bob are both on call. Each checks \"2 on call\", and each removes themself.", "They changed <b>different rows</b>, so both succeed. Now nobody is on call. This error is <span class=\"term\">write skew</span>."],
      callout: {
        kind: 'insight',
        text: "Such rules need Serializable, or locking the rows that you read.",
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
      title: "Serializable detects the conflict",
      body: ["At <span class=\"term\">Serializable</span>, Postgres notes what each transaction read, without making anyone wait. It finds that Alice and Bob each changed what the other had read.", "It stops one of them with error <code>40001</code>. The program runs it again, sees one doctor left and refuses."],
      changes: ["+ Records of what was read, with no waiting","+ Detection of the conflict","~ One transaction is stopped and retried"],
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
      title: "Remember this",
      body: ["<ul><li><b>Versions.</b> Readers and writers do not block each other, and the default hides only unsaved data.</li><li><b>Guard updates.</b> Calculate in the UPDATE, lock the row or check a version.</li><li><b>Stronger levels.</b> Repeatable Read keeps one view, and Serializable stops write skew with retries.</li></ul>", "Use the default for simple work. Choose stronger levels when a rule spans several rows."],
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
  "Learn why one schema change can stop a whole database, and how to keep it clean and fast.",
  6,
  "advanced",
  ['dbLoad', 'storage', 'p95', 'errors'],
  [
    ['write', 'dead tuple / DDL'],
    ['res', 'reclaimed slot'],
    ['req', 'tx lock'],
    ['slow', 'lock queue wait'],
    ['poison', 'deadlock / stall'],
  ],
  [
    { text: "Row locks against table locks, and waiting lines", step: 1 },
    { text: "Add a rule to a large table without stopping work", step: 2 },
    { text: "Find and prevent deadlocks", step: 3 },
    { text: "Old row versions, automatic cleanup and forgotten sessions", step: 5 },
    { text: "Why transaction numbers must be renewed", step: 10 },
  ],
  [
    {
      short: 'Lock levels',
      chapter: 'setup',
      title: "Row locks share well, table locks can stop everything",
      body: ["A shop's database is busy with reads and writes. A read takes a light lock on the table. A write also locks only the <b>rows</b> that it changes. So they work side by side.", "Changing the table's structure is different. <code>ALTER TABLE</code> often needs a lock that <b>blocks everything</b>, even reads."],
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
      title: "One waiting change makes everyone wait",
      body: ["A report runs for 30 s. A developer starts <code>ALTER TABLE</code>, which must wait for it.", "Lock requests are served <b>in order</b>. So each new 2 ms read now waits behind the change. In seconds, all database connections are busy and the shop stops."],
      callout: {
        kind: 'warn',
        text: "Set <code>lock_timeout = '2s'</code> for such changes and try again later.",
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
      title: "Add a rule in two safe steps",
      body: ["The developer adds a rule that all old and new orders must obey. Doing it at once reads the whole table under a strong lock.", "First add it with <code>NOT VALID</code>: it takes about 1 ms and checks new writes only. Then run <code>VALIDATE CONSTRAINT</code>, which checks old rows while work goes on."],
      changes: ["+ lock_timeout = 2s","+ Step 1: add with NOT VALID","+ Step 2: validate without blocking"],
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
      title: "Opposite lock order causes a deadlock",
      body: ["One transaction locks order 1 and then wants order 2. Another locks order 2 and wants order 1. Neither can finish.", "This is a <span class=\"term\">deadlock</span>. After 1 s by default, Postgres notices it, stops one transaction with error <code>40P01</code> and lets the other finish."],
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
      title: "Lock in one order and finish fast",
      body: ["Always lock rows in order of their ID, lowest first. For example, use <code>ORDER BY id FOR UPDATE</code>. Then no circle of waiting can form.", "Also keep transactions <b>very short</b>. Never call the payment or mail service while holding locks."],
      changes: ["+ Always lock the lowest ID first","− No circle of waiting","− No network calls inside a transaction"],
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
      title: "Updates leave old copies behind",
      body: ["Postgres never overwrites a row. Each <code>UPDATE</code> or <code>DELETE</code> leaves the old version in the page. Such a <span class=\"term\">dead row</span> takes space.", "Without cleanup, a busy 1 GB table grows to <b>5 GB</b>. Most of the memory and disk reading is then spent on rows that nobody needs."],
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
      title: "Automatic cleanup frees the space",
      body: ["<span class=\"term\">Autovacuum</span> marks the space of dead rows as free and cleans the indexes. It also notes which pages everyone can see, which speeds some queries.", "By default it waits for 50 rows plus 20% dead. On a table of 100M rows, that is too late. Set the scale factor to 0.01–0.05 for busy tables."],
      changes: ["+ Space marked free","+ Dead index entries removed","+ Visible pages noted"],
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
      title: "Normal cleanup does not shrink the file",
      body: ["<code>VACUUM</code> frees space inside the file for new rows. The file stays the same size.", "<code>VACUUM FULL</code> writes a new, smaller file, but <b>blocks everything</b> for minutes or hours. In a live system, use the tool <code>pg_repack</code>, which works while the table stays in use."],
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
      title: "A forgotten session stops the cleanup",
      body: ["A developer opens a transaction, goes to lunch and leaves it. It still holds an old view, or has written data.", "Autovacuum must <b>keep</b> all row versions that it might need. Tables in that database keep growing."],
      callout: {
        kind: 'warn',
        text: "Set <code>idle_in_transaction_session_timeout = '60s'</code> to end such sessions.",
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
      title: "Some updates skip the indexes",
      body: ["The shop updates <code>last_seen</code>, a column with no index. If the page has room, Postgres puts the new version in the same page.", "No index needs a change. This is a <span class=\"term\">HOT update</span>. A fill factor of 80 on busy tables leaves that room."],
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
      title: "Transaction numbers run out if you ignore them",
      body: ["Each transaction gets a number of 32 bits, so numbers must be used again. Old rows must be marked as frozen first, or they would seem to come from the future and vanish.", "At 200M age, Postgres forces a cleanup. Near 2B, it <b>refuses new writes</b>. Watch the age and remove stuck replication slots, which hold back cleanup."],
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
      title: "Remember this",
      body: ["<ul><li><b>Careful changes.</b> Use a lock timeout, <code>CONCURRENTLY</code> and <code>NOT VALID</code> then validate.</li><li><b>One lock order.</b> Lock lowest ID first and keep transactions short.</li><li><b>Keep cleanup working.</b> Tune autovacuum, end idle sessions and watch transaction age.</li></ul>", "Check this for any large, busy Postgres database. A small one usually works with the defaults."],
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
