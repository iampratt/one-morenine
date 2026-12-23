import { block, db, crowd, device, zone, queue, link, panel } from './helpers.js';

export const DATA_MODULE = {
  id: 'data-eng',
  num: '13',
  title: 'Data Engineering',
  color: 'emerald',
  lessons: [
    { id: 'cdc-pipelines', title: 'Change Data Capture (CDC)' },
    { id: 'data-lakehouse', title: 'Data Lakes & Lakehouse' },
    { id: 'pipeline-orchestration', title: 'DAGs, Backfills & Quality' },
    { id: 'pii-governance', title: 'PII, Masking & Lineage' },
    { id: 'realtime-analytics', title: 'Real-Time Analytics (OLAP)' },
  ],
};

// ---------------------------------------------------------------------------
// Lesson 56: Change Data Capture (CDC)
// Linked references: cdc-pipelines/2 (step 1: WAL tailing), cdc-pipelines/4 (step 3: Schema Registry)
// ---------------------------------------------------------------------------
const cdcPipelines = {
  id: 'cdc-pipelines',
  title: 'Change Data Capture (CDC)',
  summary: 'Stream DB inserts, updates, and deletes in ms via Debezium WAL — guarded by Schema Registry and data contracts.',
  minutes: 6,
  level: 'intermediate',
  metrics: ['dataLoss', 'syncLag', 'dbLoad', 'errors'],
  legend: [
    ['write', 'WAL change'],
    ['res', 'stream event'],
    ['slow', 'SELECT * batch'],
    ['poison', 'schema break'],
    ['kill', 'tombstone / DLQ'],
  ],
  goals: [
    { text: 'Why polling SELECT * misses deletes and spikes DB CPU', step: 0 },
    { text: 'How Debezium tails Postgres WAL via logical replication', step: 1 },
    { text: 'How Schema Registry stops breaking column changes', step: 3 },
    { text: 'Incremental snapshots and replication-slot bloat outages', step: 5 },
    { text: 'Ordering, transactional outbox, and replayable recovery', step: 9 },
  ],
  steps: [
    {
      short: 'Batch dump',
      chapter: 'problem',
      title: 'Cron SELECT * misses deletes and hammers prod',
      body: [
        'Running <code>SELECT * FROM orders WHERE updated_at &gt; last_run</code> every hour scans unindexed heap pages, spikes production CPU to <b>88%</b>, and leaves dashboards up to 60 minutes stale.',
        'Worse, it <b>silently misses every hard DELETE</b> — deleted rows cannot match a <code>WHERE</code> clause — and clock skew between app servers skips boundary commits.',
      ],
      callout: {
        kind: 'warn',
        text: 'Even soft-deletes fail when manual cleanups or GDPR purges run.',
      },
      metrics: { dataLoss: 'deletes lost', syncLag: '1 hour', dbLoad: 88, errors: 5 },
      scene: {
        entities: {
          oltpZone: zone(-18, -3, -8, 8, 'PROD DATABASE', { opacity: 0.7 }),
          prod: db(-11, 0, { r: 2.1, h: 44, glyph: 'database', label: 'Prod SQL', cpu: 0.88, heat: 0.78, tags: [{ text: 'I/O stalled', tone: 'red' }] }),
          cron: block(4, -2, { s: 4.2, h: 44, color: 'orange', glyph: 'clock', label: ['Hourly', 'Batch Job'], cpu: 0.72, tags: [{ text: 'misses DELETEs', tone: 'red' }] }),
          sink: db(14, -2, { r: 1.8, h: 38, glyph: 'layers', label: 'Warehouse', tags: [{ text: '1 h stale', tone: 'amber' }] }),
          drift: device(4, 7, { label: 'skewed KPIs', tags: [{ text: 'ghost rows', tone: 'red' }] }),
        },
        links: {
          pc: link('prod', 'cron', ['prod', 'cron'], { label: 'heavy SELECT *' }),
          cs: link('cron', 'sink', ['cron', 'sink']),
          cd: link('cron', 'drift', ['cron', 'drift'], { style: 'dashed', label: 'missing deletes' }),
        },
        flows: [
          { route: ['pc', 'cs'], kind: 'slow', rate: 2.6 },
          { route: ['cd'], kind: 'poison', rate: 0.8 },
        ],
      },
    },
    {
      short: 'WAL tailing',
      chapter: 'solution',
      title: 'Read the database’s own Write-Ahead Log (CDC)',
      body: [
        'Postgres already writes every committed insert, update, and delete to its sequential <span class="term">WAL (Write-Ahead Log)</span>. With <code>wal_level=logical</code>, <b>Debezium</b> decodes changes via <code>pgoutput</code> without querying heap tables — dropping prod DB load to <b>~12%</b> while capturing <b>100% of deletes</b> in under a second.',
      ],
      callout: {
        kind: 'insight',
        text: 'Kafka retention (7–30 d) lets consumers reset offsets and replay history.',
      },
      changes: ['+ Debezium logical WAL reader', '+ Durable Kafka change topic', '− Hourly SELECT * polling'],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0.1 },
      scene: {
        entities: {
          oltpZone: zone(-18, -10, -8, 8, 'PROD DB', { opacity: 0.65 }),
          cdcZone: zone(-8, 12, -8, 8, 'CDC BACKBONE', { opacity: 0.65 }),
          prod: db(-14, 0, { r: 2, h: 42, glyph: 'database', label: 'Prod SQL', cpu: 0.12, tags: [{ text: 'logical WAL', tone: 'green' }] }),
          deb: block(-4, 0, { s: 4, h: 44, color: 'green', glyph: 'activity', label: ['Debezium', 'Connector'], cpu: 0.28, tags: [{ text: 'zero SQL scan', tone: 'green' }] }),
          kafka: queue(6, 0, 5, [1, 0]),
          sink: db(15, 0, { r: 1.8, h: 38, glyph: 'layers', label: 'Warehouse', tags: [{ text: '< 1 s lag', tone: 'green' }] }),
        },
        links: {
          pd: link('prod', 'deb', ['prod', 'deb'], { label: 'pgoutput WAL' }),
          dk: link('deb', 'kafka', ['deb', 'kafka'], { label: 'JSON / Avro' }),
          ks: link('kafka', 'sink', ['kafka', 'sink']),
        },
        flows: [{ route: ['pd', 'dk', 'ks'], kind: 'write', rate: 3.4, tag: 'WAL' }],
      },
    },
    {
      short: 'Envelope',
      chapter: 'technique',
      title: 'Before/after payloads and delete tombstones',
      body: [
        'Each CDC envelope carries <code>before</code>, <code>after</code>, <code>op</code> (<code>c</code> create, <code>u</code> update, <code>d</code> delete, <code>r</code> snapshot), commit timestamp, and <b>LSN (Log Sequence Number)</b>.',
        'On delete, Debezium emits <code>op: "d"</code> followed by a <b>null tombstone</b> (key set, value <code>null</code>) so Kafka log compaction purges deleted keys permanently.',
      ],
      callout: {
        kind: 'tip',
        text: 'Set <code>REPLICA IDENTITY FULL</code> if consumers need old values in <code>before</code>.',
      },
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0.1 },
      scene: {
        entities: {
          prod: db(-15, 2, { r: 1.9, h: 40, glyph: 'database', label: 'Prod SQL', cpu: 0.12 }),
          deb: block(-4, 2, { s: 4, h: 44, color: 'green', glyph: 'code', label: ['Debezium', 'Envelope'], cpu: 0.3, tags: [{ text: 'op: c|u|d|r', tone: 'green' }] }),
          kafka: queue(6, 2, 5, [1, 0]),
          compact: block(15, 2, { s: 3.8, h: 40, color: 'blue', glyph: 'layers', label: ['Log', 'Compact'], cpu: 0.22, tags: [{ text: 'drops nulls', tone: 'paper' }] }),
          envPanel: panel({ x: -13, y: -10, dx: 0, dy: -8, w: 230 }, 'CDC Delete Event + Tombstone', [
            'key: **{ "order_id": 4821 }**',
            'op: **"d"**  ·  ts_ms: 1766302104',
            'lsn: **0/4A91F20**  ·  before: { status: "open" }',
            '= followed by value: **null** (tombstone)',
            '# Kafka compaction removes key cleanly',
          ], { icon: 'braces' }),
        },
        links: {
          pd: link('prod', 'deb', ['prod', 'deb'], { label: 'WAL' }),
          dk: link('deb', 'kafka', ['deb', 'kafka']),
          kc: link('kafka', 'compact', ['kafka', 'compact'], { label: 'tombstone' }),
        },
        flows: [
          { route: ['pd', 'dk'], kind: 'write', rate: 2.8 },
          { route: ['kc'], kind: 'kill', rate: 1.1 },
        ],
      },
    },
    {
      short: 'Schema reg',
      chapter: 'technique',
      title: 'Protect consumers with a Schema Registry',
      body: [
        'Renaming SQL column <code>amount</code> to <code>total_cents</code> breaks downstream consumers silently for days. A <span class="term">Schema Registry</span> versions Avro/Protobuf schemas by ID and enforces <b>data contracts</b> (<code>BACKWARD</code> / <code>FULL</code> compatibility) right in CI — rejecting breaking PRs before bad bytes enter Kafka.',
      ],
      callout: {
        kind: 'tip',
        text: 'Use <b>expand-and-contract</b> migrations: add column, dual-write, switch readers, drop old.',
      },
      changes: ['+ Schema Registry (Avro/Protobuf)', '+ CI compatibility gate'],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0 },
      scene: {
        entities: {
          mig: block(-15, -6, { s: 3.6, h: 38, color: 'orange', glyph: 'gitPull', label: ['DDL PR', 'rename col'], tags: [{ text: 'blocked!', tone: 'red' }] }),
          deb: block(-11, 4, { s: 4, h: 44, color: 'green', glyph: 'activity', label: ['Debezium', 'Producer'], cpu: 0.28 }),
          reg: block(0, -6, { s: 4, h: 44, color: 'yellow', glyph: 'braces', label: ['Schema', 'Registry'], cpu: 0.2, tags: [{ text: 'BACKWARD compat', tone: 'green' }] }),
          kafka: queue(2, 4, 4, [1, 0]),
          sinks: crowd(10, 17, -2, 8, 6, 'downstream apps'),
        },
        links: {
          mr: link('mig', 'reg', ['mig', 'reg'], { style: 'cut', label: 'rejected' }),
          dr: link('deb', 'reg', ['deb', 'reg'], { style: 'dashed', heads: 'both', label: 'schema ID #14' }),
          dk: link('deb', 'kafka', ['deb', 'kafka']),
          ks: link('kafka', 'sinks', ['kafka', 'sinks']),
        },
        flows: [
          { route: ['mr'], kind: 'poison', rate: 0.9 },
          { route: ['dk', 'ks'], kind: 'write', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Fan-out',
      chapter: 'solution',
      title: 'One change stream feeds every downstream system',
      body: [
        'Application <b>dual-writes</b> (write Postgres, then Redis, then Search) silently diverge when step 2 fails mid-flight.',
        'With CDC, Postgres stays the single source of truth: one Kafka topic fans out independently to OpenSearch, Redis cache invalidation, and Iceberg via separate consumer groups.',
      ],
      changes: ['+ Independent consumer groups', '− Fragile app dual-writes'],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0 },
      scene: {
        entities: {
          kafka: queue(-13, 0, 5, [1, 0]),
          grpZone: zone(0, 18, -12, 12, 'INDEPENDENT CONSUMERS', { opacity: 0.65 }),
          search: db(7, -9, { r: 1.7, h: 34, glyph: 'search', label: 'OpenSearch', tags: [{ text: 'grp: search', tone: 'paper' }] }),
          cache: db(7, 0, { r: 1.7, h: 34, glyph: 'zap', label: 'Redis Cache', tags: [{ text: 'invalidate', tone: 'green' }] }),
          lake: db(7, 9, { r: 1.7, h: 34, glyph: 'database', label: 'Iceberg Lake', tags: [{ text: 'batch 5m', tone: 'amber' }] }),
        },
        links: {
          ks: link('kafka', 'search', ['kafka', 'search'], { label: '200 ms' }),
          kc: link('kafka', 'cache', ['kafka', 'cache'], { label: '50 ms' }),
          kl: link('kafka', 'lake', ['kafka', 'lake'], { label: '5 min' }),
        },
        flows: [
          { fanout: true, routes: [{ path: ['ks'] }, { path: ['kc'] }, { path: ['kl'] }], kind: 'res', rate: 2.0, tag: 'CDC' },
        ],
      },
    },
    {
      short: 'Init snapshot',
      chapter: 'technique',
      title: 'Backfill 500M existing rows without locking prod',
      body: [
        'Tailing the WAL captures only new writes. To backfill 500M existing rows without <code>LOCK TABLE</code> stalling checkout, use <span class="term">incremental snapshotting</span>: Debezium reads 10k-row PK chunks interleaved with live WAL events via a watermark signal table.',
      ],
      callout: {
        kind: 'insight',
        text: 'Pod restarts resume at chunk 421 instead of row 1.',
      },
      metrics: { dataLoss: '0 (replayable)', syncLag: '2 s', dbLoad: 22, errors: 0 },
      scene: {
        entities: {
          prod: db(-14, 0, { r: 2, h: 42, glyph: 'database', label: 'Prod 500M', cpu: 0.22, tags: [{ text: 'no table lock', tone: 'green' }] }),
          sig: block(-4, -8, { s: 3.4, h: 34, color: 'yellow', glyph: 'flag', label: ['Signal', 'Watermarks'], tags: [{ text: 'chunk 420/50k', tone: 'amber' }] }),
          deb: block(-4, 2, { s: 4, h: 44, color: 'green', glyph: 'layers', label: ['Incremental', 'Snapshot'], cpu: 0.45 }),
          kafka: queue(6, 2, 5, [1, 0]),
          lake: db(15, 2, { r: 1.8, h: 38, glyph: 'database', label: 'Target' }),
        },
        links: {
          ps: link('prod', 'deb', ['prod', 'deb'], { label: '10k chunks + WAL' }),
          sd: link('sig', 'deb', ['sig', 'deb'], { style: 'dashed', heads: 'both' }),
          dk: link('deb', 'kafka', ['deb', 'kafka']),
          kl: link('kafka', 'lake', ['kafka', 'lake']),
        },
        flows: [
          { route: ['ps', 'dk', 'kl'], kind: 'write', rate: 2.6 },
          { route: ['sd'], kind: 'ping', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Slot bloat',
      chapter: 'problem',
      title: 'The #1 CDC outage: runaway WAL disk bloat',
      body: [
        'Postgres pins WAL segments behind Debezium’s <span class="term">replication slot</span>. If the connector stalls over a long weekend at 4 GB/hr, <code>pg_wal/</code> swells to <b>~400 GB</b> until disk hits 100% and production crashes.',
      ],
      callout: {
        kind: 'warn',
        text: 'Writes to unrelated tables still pin WAL unless a heartbeat advances your slot.',
      },
      metrics: { dataLoss: 'disk risk', syncLag: '14 hours', dbLoad: 94, errors: 18 },
      scene: {
        entities: {
          prod: db(-13, 0, { r: 2.1, h: 46, glyph: 'database', label: 'Prod SQL', cpu: 0.94, heat: 0.92, tags: [{ text: 'pg_wal 400 GB!', tone: 'red' }] }),
          wal: queue(-3, 0, 7, [1, 0], { color: '#e5534b' }),
          deb: block(7, 0, { s: 4, h: 42, color: 'orange', glyph: 'pause', label: ['Debezium', 'CRASHED'], cpu: 0.05, heat: 0.8, tags: [{ text: 'slot stuck', tone: 'red' }] }),
          alert: device(16, 0, { label: 'disk 100%!', tags: [{ text: 'SEV-1 page', tone: 'red' }] }),
        },
        links: {
          pw: link('prod', 'wal', ['prod', 'wal'], { label: '4 GB/hr piling' }),
          wd: link('wal', 'deb', ['wal', 'deb'], { style: 'cut', label: 'stalled LSN' }),
          da: link('deb', 'alert', ['deb', 'alert'], { style: 'dashed' }),
        },
        flows: [
          { route: ['pw'], kind: 'heavy', rate: 3.4 },
          { route: ['da'], kind: 'poison', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Guardrails',
      chapter: 'technique',
      title: 'Cap slot WAL, send heartbeats, page on lag',
      body: [
        'Never ship Debezium without three guardrails: cap retained WAL with <code>max_slot_wal_keep_size = 50GB</code> (past it, the slot breaks and you must re-snapshot; alert well below), emit a <b>60 s heartbeat</b> so quiet tables advance the slot LSN, and page on-call when lag crosses 5 GB or 5 minutes.',
      ],
      changes: ['+ max_slot_wal_keep_size=50GB', '+ 60 s heartbeat table', '+ Prometheus lag alert'],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 14, errors: 0.1 },
      scene: {
        entities: {
          prod: db(-14, 0, { r: 2, h: 42, glyph: 'database', label: 'Prod SQL', cpu: 0.14, tags: [{ text: 'WAL cap 50 GB', tone: 'green' }] }),
          hb: block(-4, -8, { s: 3.4, h: 34, color: 'blue', glyph: 'heartPulse', label: ['Heartbeat', 'every 60s'], tags: [{ text: 'advances LSN', tone: 'green' }] }),
          deb: block(-4, 2, { s: 4, h: 44, color: 'green', glyph: 'shield', label: ['Debezium', 'Guarded'], cpu: 0.3 }),
          mon: block(8, -6, { s: 3.6, h: 36, color: 'yellow', glyph: 'gauge', label: ['Prom Alert', 'lag > 5 GB'] }),
          kafka: queue(8, 3, 4, [1, 0]),
        },
        links: {
          hd: link('hb', 'prod', ['hb', 'prod'], { style: 'dashed', label: 'tick' }),
          pd: link('prod', 'deb', ['prod', 'deb'], { label: 'healthy WAL' }),
          dm: link('deb', 'mon', ['deb', 'mon'], { style: 'dashed', label: 'metrics' }),
          dk: link('deb', 'kafka', ['deb', 'kafka']),
        },
        flows: [
          { route: ['pd', 'dk'], kind: 'write', rate: 3.0 },
          { route: ['hd'], kind: 'ping', rate: 1.0 },
          { route: ['dm'], kind: 'res', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Ordering',
      chapter: 'insight',
      title: 'Keyed partitions preserve per-row event order',
      body: [
        'Kafka guarantees order <b>within one partition</b> — key messages by primary key (<code>order_id</code>) so <code>CREATE → PAY → CANCEL</code> stay sequenced. Cross-table joins need event-time state in Flink.',
      ],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0 },
      scene: {
        entities: {
          deb: block(-14, 0, { s: 4, h: 44, color: 'green', glyph: 'split', label: ['Key Router', 'hash(id)'] }),
          partZone: zone(-4, 10, -12, 12, 'KAFKA PARTITIONS', { opacity: 0.65 }),
          p0: queue(-1, -9, 5, [1, 0], { color: '#9fd28f' }),
          p1: queue(-1, 0, 5, [1, 0], { color: '#a9c5e8' }),
          p2: queue(-1, 9, 5, [1, 0], { color: '#cbbae6' }),
          w0: block(14, -9, { s: 3.2, h: 32, color: 'green', glyph: 'listOrdered', label: ['Order', '#4821'] }),
          w1: block(14, 0, { s: 3.2, h: 32, color: 'blue', glyph: 'listOrdered', label: ['Order', '#4822'] }),
          w2: block(14, 9, { s: 3.2, h: 32, color: 'purple', glyph: 'listOrdered', label: ['Order', '#4823'] }),
        },
        links: {
          dp0: link('deb', 'p0', ['deb', 'p0']),
          dp1: link('deb', 'p1', ['deb', 'p1']),
          dp2: link('deb', 'p2', ['deb', 'p2']),
          pw0: link('p0', 'w0', ['p0', 'w0']),
          pw1: link('p1', 'w1', ['p1', 'w1']),
          pw2: link('p2', 'w2', ['p2', 'w2']),
        },
        flows: [
          { route: ['dp0', 'pw0'], kind: 'write', rate: 1.8 },
          { route: ['dp1', 'pw1'], kind: 'req', rate: 1.8 },
          { route: ['dp2', 'pw2'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Outbox pattern',
      chapter: 'technique',
      title: 'Transactional Outbox eliminates dual-write bugs',
      body: [
        'Write the business row and an <code>outbox</code> event row inside <b>one ACID transaction</b>. Debezium relays clean domain events (<code>OrderPaid</code>) — zero lost or phantom publishes.',
      ],
      changes: ['+ outbox table in same TX', '+ Debezium Outbox Router SMT'],
      metrics: { dataLoss: '0 (atomic)', syncLag: '< 1 s', dbLoad: 14, errors: 0 },
      scene: {
        entities: {
          api: block(-15, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Checkout', 'API'], cpu: 0.35 }),
          txZone: zone(-8, 2, -10, 10, 'SINGLE ACID TX', { opacity: 0.7 }),
          orders: db(-3, -5, { r: 1.7, h: 34, glyph: 'database', label: 'orders', cpu: 0.14 }),
          outbox: db(-3, 5, { r: 1.7, h: 34, glyph: 'inbox', label: 'outbox', tags: [{ text: 'clean event', tone: 'green' }] }),
          deb: block(7, 5, { s: 3.8, h: 40, color: 'green', glyph: 'route', label: ['Outbox', 'Router'] }),
          bus: queue(16, 5, 3, [0, -1]),
        },
        links: {
          ao: link('api', 'orders', ['api', 'orders'], { label: '1. UPDATE' }),
          ax: link('api', 'outbox', ['api', 'outbox'], { label: '2. INSERT' }),
          xd: link('outbox', 'deb', ['outbox', 'deb'], { label: 'WAL' }),
          db: link('deb', 'bus', ['deb', 'bus'], { label: 'OrderPaid' }),
        },
        flows: [
          { fanout: true, routes: [{ path: ['ao'] }, { path: ['ax'] }], kind: 'write', rate: 2.0 },
          { route: ['xd', 'db'], kind: 'res', rate: 2.4, tag: 'WAL' },
        ],
      },
    },
    {
      short: 'Replay & SMT',
      chapter: 'tradeoff',
      title: 'At-least-once means idempotent sinks + DLQ',
      body: [
        'CDC is <b>at-least-once</b>: guard upserts with <code>WHERE EXCLUDED.lsn &gt; target.lsn</code>, and send corrupt rows to a <b>DLQ</b> so one poison pill never halts throughput.',
      ],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0.05 },
      scene: {
        entities: {
          kafka: queue(-13, 0, 5, [1, 0]),
          worker: block(-1, 0, { s: 4.2, h: 44, color: 'green', glyph: 'refresh', label: ['Idempotent', 'Consumer'], cpu: 0.36, tags: [{ text: 'guard: lsn > cur', tone: 'green' }] }),
          sink: db(12, -5, { r: 1.9, h: 40, glyph: 'database', label: 'Warehouse', tags: [{ text: 'upsert safe', tone: 'green' }] }),
          dlq: block(12, 6, { s: 3.6, h: 36, color: 'orange', glyph: 'inbox', label: ['DLQ', 'inspect later'], tags: [{ text: 'no stall', tone: 'amber' }] }),
        },
        links: {
          kw: link('kafka', 'worker', ['kafka', 'worker'], { label: 'at-least-once' }),
          ws: link('worker', 'sink', ['worker', 'sink'], { label: 'newer LSN' }),
          wd: link('worker', 'dlq', ['worker', 'dlq'], { style: 'dashed', label: 'bad row' }),
        },
        flows: [
          { route: ['kw', 'ws'], kind: 'write', rate: 3.0 },
          { route: ['wd'], kind: 'kill', rate: 0.45 },
        ],
      },
    },
    {
      short: 'CDC playbook',
      chapter: 'recap',
      title: 'When to pick polling vs dual-write vs WAL CDC',
      body: [
        'Use <b>WAL CDC + Schema Registry + data contracts + Outbox</b> for live pipelines feeding search, caches, lakehouses, or AI indexes.',
        '<b>Checklist:</b> WAL keep-size cap (alert before it), 60 s heartbeat, backward-compat contracts, LSN-guarded upserts, and DLQ alerts.',
      ],
      metrics: { dataLoss: '0 (replayable)', syncLag: '< 1 s', dbLoad: 12, errors: 0 },
      scene: {
        entities: {
          prod: db(-15, 2, { r: 1.9, h: 40, glyph: 'database', label: 'Prod SQL', cpu: 0.12 }),
          deb: block(-5, 2, { s: 3.8, h: 42, color: 'green', glyph: 'activity', label: ['Debezium', 'WAL'] }),
          reg: block(-5, -8, { s: 3.4, h: 32, color: 'yellow', glyph: 'braces', label: ['Schema', 'Reg'] }),
          kafka: queue(4, 2, 4, [1, 0]),
          sinks: crowd(11, 17, -3, 7, 6, 'search · cache · lake'),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -242, dy: -336 }, 'Sync Pattern Comparison', [
            'Compare DB load, deletes & replayability:',
          ], {
            icon: 'chart',
            chart: 'bars',
            bars: [
              { label: 'SELECT * poll', from: 0, to: 0.88, tone: 'red', note: '88% CPU · misses DEL' },
              { label: 'App dual-write', from: 0, to: 0.55, tone: 'amber', note: 'silent drift' },
              { label: 'WAL CDC (Debezium)', from: 0, to: 0.14, tone: 'green', bold: true, note: '<1 s · 100% DEL' },
            ],
          }),
        },
        links: {
          pd: link('prod', 'deb', ['prod', 'deb']),
          dr: link('deb', 'reg', ['deb', 'reg'], { style: 'dashed', heads: 'both' }),
          dk: link('deb', 'kafka', ['deb', 'kafka']),
          ks: link('kafka', 'sinks', ['kafka', 'sinks']),
        },
        flows: [{ route: ['pd', 'dk', 'ks'], kind: 'write', rate: 3.0 }],
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// Lesson 57: Data Lakes & Lakehouse (Medallion Architecture)
// Linked references: data-lakehouse/2 (step 1: Medallion Bronze -> Silver -> Gold)
// ---------------------------------------------------------------------------
const dataLakehouse = {
  id: 'data-lakehouse',
  title: 'Data Lakes & Lakehouse',
  summary: 'Medallion layers, columnar Parquet, and Apache Iceberg ACID snapshots, hidden partitioning, and time travel on S3.',
  minutes: 6,
  level: 'beginner',
  metrics: ['scanCost', 'quality', 'syncLag', 'errors'],
  legend: [
    ['write', 'raw ingest'],
    ['req', 'transform'],
    ['res', 'BI / ML query'],
    ['slow', 'full CSV scan'],
    ['heavy', 'compaction'],
  ],
  goals: [
    { text: 'Why raw CSV/JSON dumps turn a data lake into a swamp', step: 0 },
    { text: 'The Medallion pattern: Bronze → Silver → Gold', step: 1 },
    { text: 'How columnar Parquet pruning cuts TB scans down to MB', step: 3 },
    { text: 'Apache Iceberg ACID commits, time travel & schema evolution', step: 5 },
    { text: 'Solving the small-files problem via compaction & cold tiering', step: 9 },
  ],
  steps: [
    {
      short: 'Data swamp',
      chapter: 'problem',
      title: 'Dumping raw CSVs turns a lake into a swamp',
      body: [
        'Raw CSV/JSON dumps mix types, retries, and half-written files: <code>"$12.50"</code> sits beside <code>1250</code>.',
        'One analyst query summing <code>revenue</code> scans <b>2 TB of uncompressed text</b> ($10–$80 per run on serverless SQL) and still returns wrong numbers.',
      ],
      metrics: { scanCost: '2 TB full scan', quality: 'dirty', syncLag: '24 h', errors: 14 },
      scene: {
        entities: {
          sources: crowd(-18, -11, -6, 6, 6, 'apps · SaaS · logs'),
          raw: db(-2, 0, { r: 2.3, h: 46, glyph: 'box', label: 'Raw S3 Swamp', heat: 0.85, cpu: 0.82, tags: [{ text: 'CSV/JSON · no schema', tone: 'red' }] }),
          bi: device(12, -3, { label: 'analyst SQL', tags: [{ text: '$80 / query', tone: 'red' }] }),
          ml: device(12, 6, { label: 'ML notebook', tags: [{ text: 'bad nulls', tone: 'amber' }] }),
        },
        links: {
          sr: link('sources', 'raw', ['sources', 'raw']),
          rb: link('raw', 'bi', ['raw', 'bi'], { label: 'scan 2 TB' }),
          rm: link('raw', 'ml', ['raw', 'ml'], { style: 'dashed', label: 'dirty reads' }),
        },
        flows: [
          { route: ['sr'], kind: 'write', rate: 2.4 },
          { route: ['rb'], kind: 'slow', rate: 2.6 },
          { route: ['rm'], kind: 'slow', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Medallion',
      chapter: 'solution',
      title: 'Bronze → Silver → Gold keeps data clean',
      body: [
        'The <span class="term">Medallion Architecture</span> separates tables by trust level: <b>Bronze</b> keeps untouched immutable raw inputs (replay insurance), <b>Silver</b> deduplicates, parses strict types, and masks PII in Parquet, and <b>Gold</b> publishes curated business KPI tables (<code>daily_revenue</code>) for BI and ML.',
      ],
      callout: {
        kind: 'tip',
        text: 'Columnar Parquet lets 1-column queries read MBs instead of TBs.',
      },
      changes: ['+ Bronze raw archive', '+ Silver cleaned Parquet', '+ Gold metric tables'],
      metrics: { scanCost: '180 MB pruned', quality: '99.8% clean', syncLag: '5 min', errors: 0.2 },
      scene: {
        entities: {
          brZone: zone(-18, -8, -8, 8, 'RAW', { opacity: 0.6 }),
          siZone: zone(-6, 6, -8, 8, 'CURATED', { opacity: 0.6 }),
          goZone: zone(8, 18, -8, 8, 'SERVING', { opacity: 0.6 }),
          br: db(-13, 0, { r: 1.8, h: 38, glyph: 'box', label: 'Bronze', tags: [{ text: 'immutable raw', tone: 'paper' }] }),
          si: db(0, 0, { r: 1.9, h: 42, glyph: 'filter', label: 'Silver', tags: [{ text: 'Parquet · typed', tone: 'amber' }] }),
          go: db(13, 0, { r: 2, h: 46, glyph: 'sparkles', label: 'Gold', tags: [{ text: 'BI + ML ready', tone: 'green' }] }),
          medPipe: panel({ x: 0, y: 0, z: 0, dx: -155, dy: -317 }, 'Medallion Trust Pipeline', [], {
            icon: 'layers',
            chart: 'pipeline',
            stages: [
              { label: 'Bronze', value: 'Raw S3', sub: 'immutable JSON', tone: 'gray' },
              { label: 'Silver', value: 'Parquet', sub: 'typed + dedupe', tone: 'amber' },
              { label: 'Gold', value: 'Iceberg', sub: 'curated KPIs', tone: 'green' },
            ],
            note: 'Replay Silver anytime from untouched Bronze',
          }),
        },
        links: {
          bs: link('br', 'si', ['br', 'si'], { label: 'dedupe + type' }),
          sg: link('si', 'go', ['si', 'go'], { label: 'aggregate' }),
        },
        flows: [
          { route: ['bs'], kind: 'write', rate: 2.2 },
          { route: ['sg'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Bronze raw',
      chapter: 'setup',
      title: 'Bronze is your immutable replay insurance',
      body: [
        'Never mutate source payloads in Bronze. Append every API response, webhook, or CDC event verbatim alongside <code>_ingested_at</code>, <code>_source</code>, <code>_batch_id</code>, and <code>_schema_version</code>.',
        'When a mapping bug surfaces months later, fix Silver SQL and <b>replay straight from Bronze</b> with zero rate-limited vendor re-fetches.',
      ],
      metrics: { scanCost: 'archive only', quality: 'raw preserved', syncLag: '1 min', errors: 0.2 },
      scene: {
        entities: {
          api: block(-15, -5, { s: 3.4, h: 34, color: 'blue', glyph: 'globe', label: ['Stripe', 'Webhooks'] }),
          cdc: block(-15, 5, { s: 3.4, h: 34, color: 'green', glyph: 'activity', label: ['Postgres', 'CDC'] }),
          br: db(-2, 0, { r: 2.1, h: 44, glyph: 'box', label: 'Bronze S3', tags: [{ text: 'append-only', tone: 'green' }] }),
          meta: block(12, -5, { s: 3.6, h: 36, color: 'yellow', glyph: 'bookmark', label: ['Ingest', 'Metadata'], tags: [{ text: '_batch_id · ts', tone: 'paper' }] }),
          si: db(12, 5, { r: 1.8, h: 36, glyph: 'replay', label: 'Silver', tags: [{ text: 'replay target', tone: 'amber' }] }),
        },
        links: {
          ab: link('api', 'br', ['api', 'br']),
          cb: link('cdc', 'br', ['cdc', 'br']),
          bm: link('br', 'meta', ['br', 'meta'], { style: 'dashed', label: 'tag' }),
          bs: link('br', 'si', ['br', 'si'], { label: 're-runnable' }),
        },
        flows: [
          { route: ['ab'], kind: 'write', rate: 1.8 },
          { route: ['cb'], kind: 'write', rate: 1.8 },
          { route: ['bs'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Parquet win',
      chapter: 'insight',
      title: 'Columnar Parquet shrinks scans by 100×+',
      body: [
        'CSV forces S3 to transfer all 80 columns even when reading 2. <span class="term">Apache Parquet</span> stores each column contiguously using <b>dictionary + RLE + ZSTD</b> codecs, plus row-group <b>min/max stats</b> so engines skip 99% of irrelevant bytes.',
      ],
      metrics: { scanCost: '180 MB pruned', quality: 'typed', syncLag: '5 min', errors: 0.2 },
      scene: {
        entities: {
          s3: db(-13, 2, { r: 2, h: 42, glyph: 'layers', label: 'Parquet', tags: [{ text: 'col pruned + ZSTD', tone: 'green' }] }),
          eng: block(1, 2, { s: 4, h: 44, color: 'blue', glyph: 'search', label: ['Query', 'Planner'], cpu: 0.22, tags: [{ text: 'skips 99% cols', tone: 'green' }] }),
          bi: device(14, 2, { label: 'SUM(revenue)', tags: [{ text: '0.4 s · $0.01', tone: 'green' }] }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -216, dy: -324 }, 'Same 1-Column Query Over 100M Rows', [
            'Bytes transferred from S3 object storage:',
          ], {
            icon: 'database',
            chart: 'bars',
            bars: [
              { label: 'Raw CSV', from: 0, to: 1.0, tone: 'red', note: '2.0 TB ($80)' },
              { label: 'Gzip JSON', from: 0, to: 0.42, tone: 'amber', note: '420 GB ($16)' },
              { label: 'Parquet (pruned)', from: 0, to: 0.06, tone: 'green', bold: true, note: '180 MB ($0.01)' },
            ],
          }),
        },
        links: {
          se: link('s3', 'eng', ['s3', 'eng'], { label: '2 of 80 cols' }),
          eb: link('eng', 'bi', ['eng', 'bi']),
        },
        flows: [
          { route: ['se', 'eb'], kind: 'res', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Silver clean',
      chapter: 'technique',
      title: 'Silver enforces types, dedupe, and quarantine',
      body: [
        'Silver transforms raw blobs into trusted entities: deduplicate retries by <code>event_id</code>, normalize timestamps to <b>UTC</b>, store money in integer cents, and enforce strict schemas.',
        'Route malformed records to a <code>_quarantine</code> table with the failure reason instead of dropping them silently.',
      ],
      metrics: { scanCost: '180 MB pruned', quality: '99.8% clean', syncLag: '5 min', errors: 0.1 },
      scene: {
        entities: {
          br: db(-14, 0, { r: 1.8, h: 38, glyph: 'box', label: 'Bronze' }),
          xf: block(-2, 0, { s: 4.2, h: 44, color: 'green', glyph: 'filter', label: ['Spark / dbt', 'Cleanse'], cpu: 0.46, tags: [{ text: 'dedupe · UTC', tone: 'green' }] }),
          si: db(12, -6, { r: 1.9, h: 40, glyph: 'check', label: 'Silver Clean', tags: [{ text: '99.8% valid', tone: 'green' }] }),
          qr: db(12, 6, { r: 1.7, h: 34, glyph: 'bug', label: 'Quarantine', tags: [{ text: '0.2% inspect', tone: 'amber' }] }),
        },
        links: {
          bx: link('br', 'xf', ['br', 'xf']),
          xs: link('xf', 'si', ['xf', 'si'], { label: 'valid' }),
          xq: link('xf', 'qr', ['xf', 'qr'], { style: 'dashed', label: 'bad schema' }),
        },
        flows: [
          { route: ['bx', 'xs'], kind: 'req', rate: 2.8 },
          { route: ['xq'], kind: 'poison', rate: 0.45 },
        ],
      },
    },
    {
      short: 'Iceberg ACID',
      chapter: 'solution',
      title: 'Apache Iceberg adds ACID commits on cheap S3',
      body: [
        'Plain S3 folders lack ACID transactions: a crashed Spark job leaves half-written files visible to analysts. <span class="term">Apache Iceberg</span> adds an atomic <b>metadata catalog + snapshot manifest tree</b>.',
        'Writers build new Parquet files silently in the background, then swap one pointer atomically so readers always see a consistent snapshot.',
      ],
      changes: ['+ Iceberg Catalog + Manifest Tree', '+ Atomic snapshot swap'],
      metrics: { scanCost: '160 MB pruned', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          wr: block(-15, 0, { s: 3.8, h: 40, color: 'green', glyph: 'rocket', label: ['Writer', 'Spark/Flink'], cpu: 0.42 }),
          cat: block(-3, -7, { s: 3.8, h: 38, color: 'yellow', glyph: 'gitCommit', label: ['Iceberg', 'Catalog'], tags: [{ text: 'atomic swap', tone: 'green' }] }),
          man: block(-3, 4, { s: 3.8, h: 38, color: 'purple', glyph: 'listChecks', label: ['Manifest', 'List (v42)'], tags: [{ text: 'file stats', tone: 'violet' }] }),
          s3: db(11, 4, { r: 2, h: 42, glyph: 'layers', label: 'S3 Parquet', tags: [{ text: 'immutable files', tone: 'paper' }] }),
          rd: device(11, -7, { label: 'BI readers', tags: [{ text: 'isolated v41', tone: 'green' }] }),
        },
        links: {
          ws: link('wr', 's3', ['wr', 's3'], { label: '1. write files' }),
          wc: link('wr', 'cat', ['wr', 'cat'], { label: '2. commit v42' }),
          cm: link('cat', 'man', ['cat', 'man'], { style: 'dashed' }),
          ms: link('man', 's3', ['man', 's3'], { style: 'dashed' }),
          rc: link('rd', 'cat', ['rd', 'cat'], { heads: 'both', label: 'snapshot ptr' }),
        },
        flows: [
          { route: ['wc'], kind: 'write', rate: 1.4 },
          { route: ['rc'], kind: 'res', rate: 2.2, bounce: true },
        ],
      },
    },
    {
      short: 'Time travel',
      chapter: 'technique',
      title: 'Time travel and instant zero-copy rollback',
      body: [
        'Iceberg retains previous manifest pointers, turning every commit into a queryable <b>snapshot</b>. Reproduce an ML dataset from any snapshot you still retain (tag the ones to keep) with <code>FOR SYSTEM_TIME AS OF</code>, inspect sudden KPI jumps, or roll back a botched job in <b>&lt;1 s</b> by flipping the table pointer back to <code>v41</code>.',
      ],
      metrics: { scanCost: '160 MB pruned', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          v40: block(-13, 0, { s: 3.3, h: 32, color: 'blue', glyph: 'clock', label: ['v40', 'Mon 00:00'] }),
          v41: block(-2, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['v41', 'GOOD PTR'], tags: [{ text: 'rollback target', tone: 'green' }] }),
          v42: block(9, 0, { s: 3.4, h: 34, color: 'orange', glyph: 'alert', label: ['v42', 'bad deploy'], heat: 0.75, tags: [{ text: 'reverted!', tone: 'red' }] }),
          ml: device(-2, -9, { label: 'ML repro', tags: [{ text: 'AS OF v40', tone: 'violet' }] }),
        },
        links: {
          a: link('v40', 'v41', ['v40', 'v41']),
          b: link('v41', 'v42', ['v41', 'v42'], { style: 'cut', label: 'bad write' }),
          r: link('v42', 'v41', ['v42', 'v41'], { style: 'dashed', label: 'instant rollback' }),
          m: link('ml', 'v40', ['ml', 'v40'], { heads: 'both' }),
        },
        flows: [
          { route: ['m'], kind: 'req', rate: 1.8, bounce: true },
          { route: ['r'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Partitioning',
      chapter: 'technique',
      title: 'Hidden partitioning ends brittle Hive folders',
      body: [
        'Legacy Hive lakes forced analysts to filter <code>dt = "2026-12-21"</code> manually or miss pruning. <span class="term">Iceberg hidden partitioning</span> derives buckets from transforms like <code>days(event_ts)</code> and <code>bucket(16, tenant_id)</code> automatically.',
        '<b>Partition evolution</b> even changes monthly to daily going forward with zero historical file rewrites.',
      ],
      metrics: { scanCost: '95 MB pruned', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'WHERE ts > 7d', tags: [{ text: 'no dt= hack', tone: 'green' }] }),
          plan: block(-2, 0, { s: 4, h: 42, color: 'blue', glyph: 'filter', label: ['Partition', 'Pruner'], tags: [{ text: 'days(ts) + bkt', tone: 'green' }] }),
          p1: db(12, -9, { r: 1.6, h: 30, glyph: 'layers', label: 'Dec 15–21', tags: [{ text: 'READ', tone: 'green' }] }),
          p2: db(12, 0, { r: 1.6, h: 30, glyph: 'layers', label: 'Nov (old)', opacity: 0.45, tags: [{ text: 'SKIP', tone: 'gray' }] }),
          p3: db(12, 9, { r: 1.6, h: 30, glyph: 'layers', label: 'Oct (old)', opacity: 0.45, tags: [{ text: 'SKIP', tone: 'gray' }] }),
        },
        links: {
          qp: link('q', 'plan', ['q', 'plan']),
          pp1: link('plan', 'p1', ['plan', 'p1'], { label: 'match' }),
          pp2: link('plan', 'p2', ['plan', 'p2'], { style: 'dashed' }),
          pp3: link('plan', 'p3', ['plan', 'p3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qp', 'pp1'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Schema evol',
      chapter: 'technique',
      title: 'Column-ID tracking makes schema changes safe',
      body: [
        'Traditional Parquet pipelines match columns by name or position, filling renamed columns with NULLs. Iceberg assigns every column an immutable <b>integer ID</b> — letting you add, rename, widen <code>int → bigint</code>, or reorder columns safely without rewriting historic files.',
      ],
      metrics: { scanCost: '95 MB pruned', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          oldF: db(-13, -5, { r: 1.8, h: 34, glyph: 'file', label: 'Old File', tags: [{ text: '#1: user_id (int)', tone: 'paper' }] }),
          newF: db(-13, 5, { r: 1.8, h: 34, glyph: 'file', label: 'New File', tags: [{ text: '#1: acct_id (long)', tone: 'green' }] }),
          map: block(1, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'braces', label: ['ID Schema', 'Resolver'], tags: [{ text: 'id #1 = same col', tone: 'green' }] }),
          eng: device(14, 0, { label: 'SELECT acct_id', tags: [{ text: '0 NULLs', tone: 'green' }] }),
        },
        links: {
          om: link('oldF', 'map', ['oldF', 'map'], { label: 'id #1' }),
          nm: link('newF', 'map', ['newF', 'map'], { label: 'id #1' }),
          me: link('map', 'eng', ['map', 'eng']),
        },
        flows: [
          { route: ['om', 'me'], kind: 'req', rate: 1.8 },
          { route: ['nm', 'me'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Small files',
      chapter: 'problem',
      title: 'Streaming micro-batches create the small-files tax',
      body: [
        'Streaming jobs committing every 10 seconds emit <b>8,640 tiny 200 KB Parquet files/day</b> per partition. Query planners burn 90% of runtime just calling S3 <code>LIST/GET</code> and reading file footers — turning 200 ms queries into 18-second stalls.',
      ],
      callout: {
        kind: 'warn',
        text: 'Target <b>128–512 MB</b> Parquet files; <5 MB destroys scan speed and S3 cost.',
      },
      metrics: { scanCost: '8,640 S3 GETs', quality: '99.9% ACID', syncLag: '18 s query', errors: 4 },
      scene: {
        entities: {
          strm: block(-14, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'zap', label: ['Flink', 'every 10s'], cpu: 0.4 }),
          tiny: crowd(-6, 5, -6, 6, 12, '8,640 tiny 200 KB files'),
          eng: block(13, 0, { s: 4, h: 44, color: 'orange', glyph: 'hourglass', label: ['Trino', 'Planning'], cpu: 0.9, heat: 0.8, tags: [{ text: '18 s metadata', tone: 'red' }] }),
        },
        links: {
          st: link('strm', 'tiny', ['strm', 'tiny'], { label: 'spray' }),
          te: link('tiny', 'eng', ['tiny', 'eng'], { label: '8,640 GETs' }),
        },
        flows: [
          { route: ['st'], kind: 'write', rate: 3.4 },
          { route: ['te'], kind: 'slow', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Compaction',
      chapter: 'technique',
      title: 'Bin-pack compaction, sort keys & Glacier tiering',
      body: [
        'Run scheduled off-peak <b>compaction</b> to bin-pack tiny files into sorted <b>256 MB Parquet files</b> clustered on hot filter columns like <code>tenant_id</code>.',
        'Pair with <code>expire_snapshots</code> (retain 7 d; tagged snapshots stay), orphan-file GC, and S3 lifecycle rules shifting partitions &gt;90 d to <b>Glacier Instant Retrieval</b> (~80% cheaper).',
      ],
      changes: ['+ Rewrite-data-files compaction', '+ Snapshot expiry + orphan GC', '+ S3 90-day cold tiering'],
      metrics: { scanCost: '90 MB (3 files)', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          tiny: crowd(-17, -10, -5, 5, 10, 'tiny files'),
          cmp: block(-3, 0, { s: 4.2, h: 46, color: 'green', glyph: 'boxes', label: ['Compactor', 'bin-pack + sort'], cpu: 0.52, tags: [{ text: '256 MB target', tone: 'green' }] }),
          hot: db(11, -5, { r: 1.9, h: 38, glyph: 'zap', label: 'S3 Standard', tags: [{ text: '0–90 d hot', tone: 'green' }] }),
          cold: db(11, 6, { r: 1.9, h: 38, glyph: 'package', label: 'S3 Glacier', tags: [{ text: '80% cheaper', tone: 'paper' }] }),
        },
        links: {
          tc: link('tiny', 'cmp', ['tiny', 'cmp']),
          ch: link('cmp', 'hot', ['cmp', 'hot'], { label: '3 big files' }),
          hc: link('hot', 'cold', ['hot', 'cold'], { style: 'dashed', label: '>90 d rule' }),
        },
        flows: [
          { route: ['tc'], kind: 'heavy', rate: 2.2 },
          { route: ['ch'], kind: 'res', rate: 2.2 },
          { route: ['hc'], kind: 'write', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Gold + FDE',
      chapter: 'recap',
      title: 'One open lakehouse serves BI, ML, and AI',
      body: [
        'Instead of paying to duplicate tables across a proprietary warehouse, an ML bucket, and an analytics cluster, one open <b>Gold Iceberg</b> copy serves Trino/Snowflake (BI), Spark/Ray (ML), and RAG ingestion simultaneously.',
        'Confirm daily compaction SLA, retention window, and partition keys aligned with top filters.',
      ],
      metrics: { scanCost: '90 MB pruned', quality: '99.9% ACID', syncLag: '2 min', errors: 0 },
      scene: {
        entities: {
          br: db(-15, 0, { r: 1.7, h: 34, glyph: 'box', label: 'Bronze' }),
          si: db(-6, 0, { r: 1.8, h: 38, glyph: 'filter', label: 'Silver' }),
          go: db(3, 0, { r: 2, h: 46, glyph: 'layers', label: 'Gold Iceberg', tags: [{ text: 'single open copy', tone: 'green' }] }),
          bi: block(14, -9, { s: 3.3, h: 34, color: 'blue', glyph: 'chart', label: ['BI / SQL', 'Trino'] }),
          ml: block(14, 0, { s: 3.3, h: 34, color: 'purple', glyph: 'cpu', label: ['ML / AI', 'Ray/Spark'] }),
          rag: block(14, 9, { s: 3.3, h: 34, color: 'green', glyph: 'sparkles', label: ['RAG', 'Vectors'] }),
        },
        links: {
          bs: link('br', 'si', ['br', 'si']),
          sg: link('si', 'go', ['si', 'go']),
          gb: link('go', 'bi', ['go', 'bi'], { heads: 'both' }),
          gm: link('go', 'ml', ['go', 'ml'], { heads: 'both' }),
          gr: link('go', 'rag', ['go', 'rag'], { heads: 'both' }),
        },
        flows: [
          { route: ['bs', 'sg'], kind: 'write', rate: 2.2 },
          { fanout: true, routes: [{ path: ['gb'] }, { path: ['gm'] }, { path: ['gr'] }], kind: 'res', rate: 1.8 },
        ],
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// Lesson 58: DAGs, Backfills & Data Quality
// Linked references: pipeline-orchestration/2 (step 1: DAG orchestration)
// ---------------------------------------------------------------------------
const pipelineOrchestration = {
  id: 'pipeline-orchestration',
  title: 'DAGs, Backfills & Quality',
  summary: 'DAGs & topological sort, idempotent partition overwrites, throttled backfills, data quality gates, and WAP publishing.',
  minutes: 6,
  level: 'intermediate',
  metrics: ['quality', 'dataLoss', 'errors', 'mttr'],
  legend: [
    ['write', 'partition run'],
    ['poison', 'bad upstream'],
    ['res', 'verified table'],
    ['req', 'retry / trigger'],
    ['kill', 'halted publish'],
  ],
  goals: [
    { text: 'Why clock-chained cron jobs publish silently corrupt data', step: 0 },
    { text: 'DAGs & topological sort run tasks strictly in dependency order', step: 1 },
    { text: 'Idempotent date partitions and safe bounded backfills', step: 3 },
    { text: 'Data quality contracts, anomaly checks & WAP publishing', step: 6 },
    { text: 'Retries, quarantine DLQs, and SLA-based alerting', step: 9 },
  ],
  steps: [
    {
      short: 'Cron guess',
      chapter: 'problem',
      title: '“Run job B at 2:15 AM and hope A finished”',
      body: [
        'Chaining ETL jobs by wall-clock time works only on calm days. When Black Friday makes Job A run 25 minutes instead of 10, Job B wakes on time, reads <b>half-written tables</b>, exits <code>0</code>, and CEO charts plunge −40% with zero pages fired.',
      ],
      metrics: { quality: 'silent errors', dataLoss: 'partial day', errors: 9, mttr: '3 hours' },
      scene: {
        entities: {
          a: block(-13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'clock', label: ['Job A', '2:00 (25m late!)'], cpu: 0.9, heat: 0.8, tags: [{ text: 'still running', tone: 'red' }] }),
          b: block(-1, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'clock', label: ['Job B', '2:15 (too early)'], cpu: 0.5, heat: 0.72, tags: [{ text: 'exit code 0', tone: 'amber' }] }),
          c: device(12, 0, { label: 'wrong CEO chart', tags: [{ text: '−40% fake drop', tone: 'red' }] }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b'], { style: 'cut', label: 'race condition' }),
          bc: link('b', 'c', ['b', 'c'], { label: 'partial rows' }),
        },
        flows: [{ route: ['bc'], kind: 'poison', rate: 2.2 }],
      },
    },
    {
      short: 'DAG & Topo Sort',
      chapter: 'solution',
      title: 'DAGs & Topological Sort schedule by dependencies, not clocks',
      body: [
        'Airflow, Dagster, and dbt model pipelines as a <b>DAG (Directed Acyclic Graph)</b>. <b>Topological Sort</b> (Kahn’s in-degree 0 algorithm) catches illegal cycles before launch, outputs a valid execution order, and runs independent zero-indegree branches (<code>orders</code>, <code>users</code>, <code>refunds</code>) in parallel.',
        'If extraction fails, downstream Gold tasks stay cleanly in <code>upstream_failed</code> — never reading partial data.',
      ],
      changes: ['+ DAG + Topological Sort scheduler', '+ Cycle check & parallel branches', '− Clock-time guessing'],
      metrics: { quality: 'verified', dataLoss: '0', errors: 0.5, mttr: '8 min' },
      scene: {
        entities: {
          raw: block(-13, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'database', label: ['Extract', '2026-12-21'], cpu: 0.3 }),
          t1: block(-1, -9, { s: 3.3, h: 34, color: 'green', glyph: 'workflow', label: ['Orders', 'dbt'], cpu: 0.35 }),
          t2: block(-1, 0, { s: 3.3, h: 34, color: 'green', glyph: 'workflow', label: ['Users', 'dbt'], cpu: 0.32 }),
          t3: block(-1, 9, { s: 3.3, h: 34, color: 'green', glyph: 'workflow', label: ['Refunds', 'dbt'], cpu: 0.25 }),
          gold: db(12, 0, { r: 1.9, h: 44, glyph: 'sparkles', label: 'Daily KPIs', tags: [{ text: 'waits for all 3', tone: 'green' }] }),
        },
        links: {
          r1: link('raw', 't1', ['raw', 't1']),
          r2: link('raw', 't2', ['raw', 't2']),
          r3: link('raw', 't3', ['raw', 't3']),
          g1: link('t1', 'gold', ['t1', 'gold']),
          g2: link('t2', 'gold', ['t2', 'gold']),
          g3: link('t3', 'gold', ['t3', 'gold']),
        },
        flows: [
          { route: ['r1', 'g1'], kind: 'write', rate: 1.8 },
          { route: ['r2', 'g2'], kind: 'write', rate: 1.8 },
          { route: ['r3', 'g3'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'dbt layers',
      chapter: 'technique',
      title: 'Structure SQL transforms like software with dbt',
      body: [
        'Replace hidden 1,000-line stored procedures with <span class="term">dbt</span> SQL models chained via <code>ref()</code>: <b>staging</b> (renames/types) → <b>intermediate</b> (joins/dedupe) → <b>marts</b> (business KPIs). Every PR builds a CI staging schema and tests contracts before merge.',
      ],
      metrics: { quality: 'verified', dataLoss: '0', errors: 0.4, mttr: '7 min' },
      scene: {
        entities: {
          git: block(-15, -7, { s: 3.2, h: 32, color: 'yellow', glyph: 'gitPull', label: ['PR + CI', 'thin clone'] }),
          stg: block(-11, 3, { s: 3.5, h: 36, color: 'blue', glyph: 'filter', label: ['staging', 'stg_orders'] }),
          int: block(0, 3, { s: 3.6, h: 38, color: 'purple', glyph: 'merge', label: ['intermediate', 'int_payments'] }),
          mrt: db(12, 3, { r: 1.9, h: 42, glyph: 'sparkles', label: 'marts', tags: [{ text: 'fct_revenue', tone: 'green' }] }),
        },
        links: {
          gs: link('git', 'stg', ['git', 'stg'], { style: 'dashed', label: 'test' }),
          si: link('stg', 'int', ['stg', 'int'], { label: 'ref()' }),
          im: link('int', 'mrt', ['int', 'mrt'], { label: 'ref()' }),
        },
        flows: [
          { route: ['si', 'im'], kind: 'res', rate: 2.6 },
          { route: ['gs'], kind: 'ping', rate: 1.1 },
        ],
      },
    },
    {
      short: 'Idempotency',
      chapter: 'solution',
      title: 'Idempotent partitions stop duplicate revenue',
      body: [
        'If a task runs plain <code>INSERT INTO daily_kpis</code> and crashes at 60%, retries duplicate rows and inflate revenue. Make tasks <span class="term">idempotent</span>: scope writes to logical date <code>{{ ds }}</code> and run atomic <b>INSERT OVERWRITE</b> (or <code>DELETE + INSERT</code> in one transaction) so reruns yield identical bytes.',
      ],
      callout: {
        kind: 'insight',
        text: 'Pass <code>{{ ds }}</code> explicitly; never call <code>NOW()</code> inside ETL SQL.',
      },
      changes: ['+ Logical date partition overwrite', '− Blind append INSERT'],
      metrics: { quality: 'verified', dataLoss: '0', errors: 0.2, mttr: '6 min' },
      scene: {
        entities: {
          run1: block(-13, -5, { s: 3.4, h: 34, color: 'blue', glyph: 'play', label: ['Run #1', '2026-12-21'] }),
          run2: block(-13, 5, { s: 3.4, h: 34, color: 'green', glyph: 'replay', label: ['Retry #2', 'same ds'] }),
          ovr: block(-1, 0, { s: 4, h: 44, color: 'green', glyph: 'refresh', label: ['OVERWRITE', 'partition=ds'], tags: [{ text: 'same result!', tone: 'green' }] }),
          tbl: db(12, 0, { r: 2, h: 44, glyph: 'layers', label: 'daily_kpis', tags: [{ text: '0 duplicates', tone: 'green' }] }),
        },
        links: {
          a: link('run1', 'ovr', ['run1', 'ovr']),
          b: link('run2', 'ovr', ['run2', 'ovr']),
          t: link('ovr', 'tbl', ['ovr', 'tbl'], { label: 'atomic swap' }),
        },
        flows: [
          { route: ['a', 't'], kind: 'write', rate: 1.6 },
          { route: ['b', 't'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Backfills',
      chapter: 'technique',
      title: 'Throttle 365-day backfills so prod stays fast',
      body: [
        'Re-running 365 daily partitions at once saturates warehouse slots and starves today’s live dashboard SLA. Isolate historical <b>backfills</b> inside a capped concurrency pool (e.g., <code>max_active_runs = 4</code>) running newest-first so recent numbers recover immediately.',
      ],
      metrics: { quality: 'verified', dataLoss: '0', errors: 0.2, mttr: '6 min' },
      scene: {
        entities: {
          bf: queue(-14, 5, 6, [1, 0], { color: '#cbbae6' }),
          live: block(-10, -7, { s: 3.4, h: 34, color: 'green', glyph: 'rocket', label: ['Today', 'Priority 1'], tags: [{ text: 'protected SLA', tone: 'green' }] }),
          pool: block(0, 0, { s: 4.2, h: 44, color: 'purple', glyph: 'gauge', label: ['Worker Pool', 'cap = 4 slots'], cpu: 0.58, tags: [{ text: 'newest first', tone: 'violet' }] }),
          wh: db(13, 0, { r: 2, h: 44, glyph: 'database', label: 'Warehouse', cpu: 0.55 }),
        },
        links: {
          lp: link('live', 'pool', ['live', 'pool'], { label: 'P1' }),
          bp: link('bf', 'pool', ['bf', 'pool'], { label: '365 days · P2' }),
          pw: link('pool', 'wh', ['pool', 'wh'], { label: 'capped' }),
        },
        flows: [
          { route: ['lp', 'pw'], kind: 'res', rate: 2.2 },
          { route: ['bp', 'pw'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Late data',
      chapter: 'problem',
      title: 'Offline mobile events arrive 14 hours late',
      body: [
        'An offline delivery driver uploads 400 package scans 14 hours late — vanishing from yesterday’s dashboard if you only process yesterday once. Re-merge a <b>3-day rolling lookback window</b> (or watermarked event time) to absorb late events cheaply.',
      ],
      metrics: { quality: 'guarded 99.8%', dataLoss: '0 (3 d window)', errors: 0.2, mttr: '6 min' },
      scene: {
        entities: {
          mob: device(-15, -5, { label: 'offline app', tags: [{ text: '14 h late!', tone: 'amber' }] }),
          on: device(-15, 5, { label: 'live events' }),
          win: block(-1, 0, { s: 4.2, h: 44, color: 'blue', glyph: 'hourglass', label: ['Lookback', '3-day window'], tags: [{ text: 'merge by event_ts', tone: 'green' }] }),
          gold: db(12, 0, { r: 2, h: 42, glyph: 'layers', label: 'Daily Partitions', tags: [{ text: 're-merges D-1', tone: 'green' }] }),
        },
        links: {
          mw: link('mob', 'win', ['mob', 'win'], { style: 'dashed', label: 'late upload' }),
          ow: link('on', 'win', ['on', 'win']),
          wg: link('win', 'gold', ['win', 'gold'], { label: 'upsert D-1..D-3' }),
        },
        flows: [
          { route: ['mw', 'wg'], kind: 'req', rate: 1.2 },
          { route: ['ow', 'wg'], kind: 'write', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Quality gates',
      chapter: 'technique',
      title: 'Test data contracts like you test production code',
      body: [
        'Run automated data-quality assertions right after Silver and before promoting Gold: <b>not_null</b> primary keys, <b>unique</b> grain checks, <b>accepted_values</b> enums, <b>relationships</b> foreign keys, and <b>freshness</b> (<code>max(loaded_at) &lt; 30m</code>).',
      ],
      changes: ['+ Automated dbt / Great Expectations checks'],
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0.2, mttr: '5 min' },
      scene: {
        entities: {
          sil: db(-13, 0, { r: 1.8, h: 38, glyph: 'layers', label: 'Silver' }),
          gate: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'check', label: ['Quality', 'Contracts'], tags: [{ text: 'nulls=0 · uniq', tone: 'green' }] }),
          gold: db(12, -6, { r: 1.8, h: 38, glyph: 'sparkles', label: 'Gold Live', tags: [{ text: 'promoted', tone: 'green' }] }),
          alert: device(12, 6, { label: 'halt + page', tags: [{ text: 'on failure', tone: 'red' }] }),
        },
        links: {
          sg: link('sil', 'gate', ['sil', 'gate']),
          gg: link('gate', 'gold', ['gate', 'gold'], { label: 'all pass' }),
          ga: link('gate', 'alert', ['gate', 'alert'], { style: 'dashed', label: 'fail' }),
        },
        flows: [
          { route: ['sg', 'gg'], kind: 'res', rate: 2.6 },
          { route: ['ga'], kind: 'poison', rate: 0.35 },
        ],
      },
    },
    {
      short: 'Volume drift',
      chapter: 'insight',
      title: 'Valid schemas can still hide empty tables',
      body: [
        'An upstream API returning 0 rows passes every type and null test! Layer <span class="term">statistical anomaly checks</span> comparing today’s row count, null ratio, and revenue sum against a <b>14-day rolling band (±20%)</b>.',
      ],
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0.1, mttr: '5 min' },
      scene: {
        entities: {
          sil: db(-13, 2, { r: 1.8, h: 38, glyph: 'layers', label: 'Today Run' }),
          det: block(0, 2, { s: 4.2, h: 44, color: 'yellow', glyph: 'activity', label: ['Anomaly', 'Detector'], tags: [{ text: '14 d baseline', tone: 'amber' }] }),
          page: device(13, 2, { label: 'halt publish!', tags: [{ text: '−68% volume', tone: 'red' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -204, dy: -320 }, 'Volume Anomaly Check (14 d avg: 1.2M)', [
            'Schema valid, but row count dropped sharply:',
          ], {
            icon: 'alert',
            chart: 'bars',
            bars: [
              { label: 'Yesterday', from: 0, to: 0.78, tone: 'green', note: '1.18M rows' },
              { label: '14 d avg', from: 0, to: 0.80, tone: 'blue', note: '1.20M rows' },
              { label: 'Today (halted!)', from: 0, to: 0.25, tone: 'red', bold: true, note: '380k (−68%)' },
            ],
          }),
        },
        links: {
          sd: link('sil', 'det', ['sil', 'det']),
          dp: link('det', 'page', ['det', 'page'], { style: 'dashed', label: 'outside ±20%' }),
        },
        flows: [
          { route: ['sd'], kind: 'write', rate: 2.0 },
          { route: ['dp'], kind: 'poison', rate: 1.2 },
        ],
      },
    },
    {
      short: 'WAP pattern',
      chapter: 'technique',
      title: 'Write-Audit-Publish keeps bad runs invisible',
      body: [
        'Writing straight to Gold exposes bad runs for 10 minutes before rollback. <span class="term">WAP (Write → Audit → Publish)</span> writes onto an isolated Iceberg branch, audits every contract and anomaly test, and flips the live pointer <b>only when 100% green</b>.',
      ],
      callout: {
        kind: 'tip',
        text: 'Failed audits leave yesterday’s clean snapshot visible — zero bad charts.',
      },
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0, mttr: '4 min' },
      scene: {
        entities: {
          wr: block(-15, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'rocket', label: ['1. WRITE', 'stage branch'] }),
          stg: db(-4, 5, { r: 1.8, h: 36, glyph: 'gitBranch', label: 'Audit Branch', tags: [{ text: 'hidden', tone: 'paper' }] }),
          aud: block(-4, -5, { s: 3.8, h: 40, color: 'green', glyph: 'shield', label: ['2. AUDIT', '18 checks'], tags: [{ text: 'PASS', tone: 'green' }] }),
          pub: db(12, 0, { r: 2, h: 46, glyph: 'sparkles', label: '3. PUBLISH', tags: [{ text: 'atomic ptr flip', tone: 'green' }] }),
        },
        links: {
          ws: link('wr', 'stg', ['wr', 'stg'], { label: 'isolated' }),
          sa: link('stg', 'aud', ['stg', 'aud'], { heads: 'both', label: 'verify' }),
          ap: link('aud', 'pub', ['aud', 'pub'], { label: 'fast-forward' }),
        },
        flows: [
          { route: ['ws'], kind: 'write', rate: 2.0 },
          { route: ['sa'], kind: 'req', rate: 1.8, bounce: true },
          { route: ['ap'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Retries & DLQ',
      chapter: 'technique',
      title: 'Backoff retries for flakes, DLQ for poison rows',
      body: [
        'Transient vendor 429/503 blips self-heal with <b>exponential backoff retries</b> (1m → 4m → 16m + jitter). Deterministic corrupt rows never recover on retry — quarantine them to a <span class="term">DLQ</span> so 3 poison pills never block 10M clean rows.',
      ],
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0.1, mttr: '5 min' },
      scene: {
        entities: {
          api: block(-15, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'globe', label: ['Source', 'API'] }),
          ret: block(-3, 0, { s: 4, h: 44, color: 'yellow', glyph: 'refresh', label: ['Retry Loop', '1m · 4m · 16m'], cpu: 0.35, tags: [{ text: 'jittered', tone: 'amber' }] }),
          ok: db(12, -6, { r: 1.8, h: 38, glyph: 'check', label: 'Silver OK', tags: [{ text: '9.999M rows', tone: 'green' }] }),
          dlq: block(12, 6, { s: 3.6, h: 36, color: 'orange', glyph: 'inbox', label: ['DLQ', '3 poison rows'], tags: [{ text: 'manual fix', tone: 'amber' }] }),
        },
        links: {
          ar: link('api', 'ret', ['api', 'ret']),
          ro: link('ret', 'ok', ['ret', 'ok'], { label: '200 OK' }),
          rd: link('ret', 'dlq', ['ret', 'dlq'], { style: 'dashed', label: 'bad payload' }),
        },
        flows: [
          { route: ['ar', 'ro'], kind: 'req', rate: 2.8 },
          { route: ['rd'], kind: 'kill', rate: 0.4 },
        ],
      },
    },
    {
      short: 'SLAs & MTTR',
      chapter: 'tradeoff',
      title: 'Page on broken SLAs, not every transient retry',
      body: [
        'Paging on-call for every transient retry burns teams out. Log retries to Slack and wake a human <i>only</i> when a customer-facing <b>data SLA</b> is threatened (<i>"Gold revenue &gt;45 min late"</i>), attaching a runbook link and owner tag.',
      ],
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0.1, mttr: '5 min' },
      scene: {
        entities: {
          dag: block(-13, 0, { s: 4, h: 42, color: 'green', glyph: 'workflow', label: ['DAG Run', 'Airflow/Dagster'] }),
          sla: block(-1, -5, { s: 3.8, h: 38, color: 'yellow', glyph: 'timer', label: ['SLA Timer', 'due 07:00'], tags: [{ text: 'symptomatic', tone: 'amber' }] }),
          log: block(-1, 6, { s: 3.6, h: 34, color: 'blue', glyph: 'scroll', label: ['Slack Log', 'auto-retries'], tags: [{ text: 'no page', tone: 'paper' }] }),
          oncall: device(12, -5, { label: 'on-call + runbook', tags: [{ text: '5 min MTTR', tone: 'green' }] }),
        },
        links: {
          ds: link('dag', 'sla', ['dag', 'sla'], { label: 'late > 45m' }),
          dl: link('dag', 'log', ['dag', 'log'], { style: 'dashed', label: 'retry #1' }),
          so: link('sla', 'oncall', ['sla', 'oncall'], { label: 'actionable alert' }),
        },
        flows: [
          { route: ['dl'], kind: 'req', rate: 0.9 },
          { route: ['ds', 'so'], kind: 'res', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Ops recap',
      chapter: 'recap',
      title: 'Production orchestration in one clean diagram',
      body: [
        'Reliable flow: <b>DAG + topological sort</b> → <b>idempotent <code>ds</code> overwrite</b> → <b>WAP branch</b> → <b>contracts &amp; ±20% anomaly checks</b> → <b>atomic Gold publish</b>.',
      ],
      metrics: { quality: 'guarded 99.9%', dataLoss: '0', errors: 0, mttr: '5 min' },
      scene: {
        entities: {
          src: db(-15, 0, { r: 1.7, h: 34, glyph: 'database', label: 'Bronze' }),
          dag: block(-5, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'workflow', label: ['DAG + dbt', 'idempotent'], tags: [{ text: 'ds overwrite', tone: 'green' }] }),
          wap: block(5, 0, { s: 3.8, h: 44, color: 'green', glyph: 'shield', label: ['WAP Gate', 'schema + ±20%'] }),
          gold: db(15, -5, { r: 1.8, h: 38, glyph: 'sparkles', label: 'Gold Live' }),
          dlq: block(15, 6, { s: 3.2, h: 32, color: 'orange', glyph: 'inbox', label: ['DLQ /', 'On-Call'] }),
        },
        links: {
          sd: link('src', 'dag', ['src', 'dag']),
          dw: link('dag', 'wap', ['dag', 'wap'], { label: 'audit branch' }),
          wg: link('wap', 'gold', ['wap', 'gold'], { label: 'flip ptr' }),
          wl: link('wap', 'dlq', ['wap', 'dlq'], { style: 'dashed', label: 'halt' }),
        },
        flows: [
          { route: ['sd', 'dw', 'wg'], kind: 'res', rate: 2.8 },
          { route: ['wl'], kind: 'kill', rate: 0.35 },
        ],
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// Lesson 59: PII, Masking & Data Lineage
// Linked references: pii-governance/2 (step 1: Tokenize/Vault), pii-governance/3 (step 2: Crypto-shred)
// ---------------------------------------------------------------------------
const piiGovernance = {
  id: 'pii-governance',
  title: 'PII, Masking & Data Lineage',
  summary: 'Tokenization vaults, column lineage, dynamic masking, LLM redaction, and instant GDPR crypto-shredding across backups.',
  minutes: 6,
  level: 'intermediate',
  metrics: ['piiRisk', 'isolation', 'errors', 'quality'],
  legend: [
    ['poison', 'raw PII'],
    ['res', 'masked / token'],
    ['write', 'vault write'],
    ['kill', 'GDPR shred'],
    ['req', 'policy check'],
  ],
  goals: [
    { text: 'Where raw PII leaks silently across logs, BI & LLM traces', step: 0 },
    { text: 'Tokenization and encrypted PII Vault isolation', step: 1 },
    { text: 'Crypto-shredding makes GDPR deletes instant across backups', step: 2 },
    { text: 'Dynamic column masking, RBAC & EU residency isolation', step: 5 },
    { text: 'LLM redaction proxies, column lineage & SOC 2 audit logs', step: 8 },
  ],
  steps: [
    {
      short: 'PII sprawl',
      chapter: 'problem',
      title: 'One signup leaks raw emails into 9 systems',
      body: [
        'A customer enters their email, phone, and SSN once — minutes later those raw values appear inside debug logs, Sentry crashes, staging DB clones, analytics tables, and <b>LLM prompt traces</b>. One leaked log token or missed backup purge becomes a major breach.',
      ],
      metrics: { piiRisk: 'raw exposed', isolation: 'weak', errors: 0, quality: 'risky' },
      scene: {
        entities: {
          app: block(-13, 0, { s: 4, h: 44, color: 'orange', glyph: 'user', label: ['Signup', 'API'], cpu: 0.4, heat: 0.78, tags: [{ text: 'echoes raw PII', tone: 'red' }] }),
          logs: db(7, -9, { r: 1.7, h: 32, glyph: 'scroll', label: 'App Logs', heat: 0.85, tags: [{ text: 'plain SSN!', tone: 'red' }] }),
          bi: db(7, 0, { r: 1.7, h: 32, glyph: 'chart', label: 'Analytics', heat: 0.8 }),
          llm: db(7, 9, { r: 1.7, h: 32, glyph: 'sparkles', label: 'LLM Traces', heat: 0.85, tags: [{ text: 'unredacted!', tone: 'red' }] }),
        },
        links: {
          al: link('app', 'logs', ['app', 'logs']),
          ab: link('app', 'bi', ['app', 'bi']),
          ap: link('app', 'llm', ['app', 'llm']),
        },
        flows: [{ fanout: true, routes: [{ path: ['al'] }, { path: ['ab'] }, { path: ['ap'] }], kind: 'poison', rate: 1.8 }],
      },
    },
    {
      short: 'Tokenize',
      chapter: 'solution',
      title: 'Lock real PII in a vault, share tokens everywhere else',
      body: [
        'Lock raw sensitive fields inside one KMS-encrypted <span class="term">PII Vault</span> in a restricted VPC, and emit opaque surrogate tokens (<code>usr_tok_81f2</code>) into Kafka, BI, staging, and LLMs. Analytics joins still work with <b>zero raw PII exposure</b>.',
      ],
      changes: ['+ Encrypted PII Vault (isolated VPC)', '+ Redact / tokenize ingest proxy'],
      metrics: { piiRisk: 'tokenized', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          app: block(-14, 0, { s: 4, h: 44, color: 'blue', glyph: 'user', label: ['App', 'Ingest'] }),
          vaultZone: zone(-6, 6, 3, 11, 'RESTRICTED VPC', { opacity: 0.7 }),
          proxy: block(-2, -5, { s: 4, h: 42, color: 'green', glyph: 'eyeOff', label: ['Tokenize', 'Proxy'], tags: [{ text: '→ usr_tok_81', tone: 'green' }] }),
          vault: db(0, 7, { r: 1.8, h: 38, glyph: 'lock', label: 'PII Vault', tags: [{ text: 'KMS encrypted', tone: 'green' }] }),
          down: crowd(9, 17, -10, -1, 6, 'BI · logs · AI'),
        },
        links: {
          av: link('app', 'vault', ['app', 'vault'], { label: 'raw PII' }),
          ap: link('app', 'proxy', ['app', 'proxy']),
          pv: link('proxy', 'vault', ['proxy', 'vault'], { style: 'dashed', heads: 'both', label: 'mint token' }),
          pd: link('proxy', 'down', ['proxy', 'down'], { label: 'usr_tok_81' }),
        },
        flows: [
          { route: ['av'], kind: 'write', rate: 1.5 },
          { route: ['ap', 'pd'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Crypto-shred',
      chapter: 'solution',
      title: 'Crypto-shredding simplifies GDPR deletes',
      body: [
        'Hunting through 400 immutable S3 backups to erase one user is slow and error-prone. Encrypt each user’s vault record with a unique <b>per-user DEK</b> wrapped in KMS.',
        'Keep the wrapped keys in a separate store, outside long-lived backups. <b>Destroy the key</b> (<span class="term">crypto-shredding</span>): erasure is complete when every key copy is gone. Delete plaintext copies.',
      ],
      callout: {
        kind: 'insight',
        text: 'Keep tax-ledger totals under opaque tokens while shredding the identity key.',
      },
      changes: ['+ Per-user DEK in KMS', '+ One-call GDPR key shred'],
      metrics: { piiRisk: 'none', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          req: device(-14, 0, { label: 'GDPR delete', tags: [{ text: 'user #42', tone: 'amber' }] }),
          kms: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'key', label: ['KMS Vault', 'shred DEK #42'], tags: [{ text: 'irreversible', tone: 'green' }] }),
          bak1: db(12, -6, { r: 1.7, h: 34, glyph: 'database', label: 'S3 Backups', tags: [{ text: 'unreadable', tone: 'paper' }] }),
          bak2: db(12, 6, { r: 1.7, h: 34, glyph: 'layers', label: 'Snapshots', tags: [{ text: 'unreadable', tone: 'paper' }] }),
        },
        links: {
          rk: link('req', 'kms', ['req', 'kms'], { label: 'forget #42' }),
          kb1: link('kms', 'bak1', ['kms', 'bak1'], { style: 'dashed', label: 'key gone' }),
          kb2: link('kms', 'bak2', ['kms', 'bak2'], { style: 'dashed', label: 'key gone' }),
        },
        flows: [
          { route: ['rk'], kind: 'kill', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Classification',
      chapter: 'setup',
      title: 'Classify columns automatically at ingest',
      body: [
        'Spreadsheet classifications drift immediately. Run regex + NER scanners at schema registration to auto-tag every column (<code>PUBLIC</code>, <code>INTERNAL</code>, <code>CONFIDENTIAL</code>, <code>RESTRICTED_PII</code>) so masking, TTLs, and LLM redaction policies attach automatically on day one.',
      ],
      metrics: { piiRisk: 'masked', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          tbl: db(-14, 0, { r: 1.9, h: 40, glyph: 'database', label: 'New Table' }),
          scan: block(-2, 0, { s: 4, h: 44, color: 'blue', glyph: 'scan', label: ['PII Scanner', 'regex + NER'], cpu: 0.34, tags: [{ text: 'CI + ingest', tone: 'green' }] }),
          cat: block(12, -5, { s: 3.6, h: 36, color: 'yellow', glyph: 'bookmark', label: ['Data Catalog', 'tag: PII'], tags: [{ text: 'policy linked', tone: 'green' }] }),
          pol: block(12, 6, { s: 3.6, h: 36, color: 'green', glyph: 'shield', label: ['Auto Mask', 'enforced'] }),
        },
        links: {
          ts: link('tbl', 'scan', ['tbl', 'scan'], { label: 'sample rows' }),
          sc: link('scan', 'cat', ['scan', 'cat'], { label: 'tag cols' }),
          cp: link('cat', 'pol', ['cat', 'pol'], { style: 'dashed', label: 'apply rules' }),
        },
        flows: [
          { route: ['ts', 'sc'], kind: 'req', rate: 2.2 },
          { route: ['cp'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Hash vs enc',
      chapter: 'tradeoff',
      title: 'Hashing vs encryption vs vault tokenization',
      body: [
        'For one-way dedupe/joins, use a <b>keyed hash</b> (HMAC-SHA-256) with the key in a KMS; the result is still personal data. Use <b>format-preserving encryption (FPE)</b> for legacy fixed-width fields. Choose <b>vault tokens + per-user DEK</b> for maximum isolation and instant GDPR shredding.',
      ],
      metrics: { piiRisk: 'tokenized', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          raw: block(-14, 2, { s: 3.6, h: 38, color: 'orange', glyph: 'idCard', label: ['Raw SSN', '123-45-6789'] }),
          tok: block(0, 2, { s: 4, h: 42, color: 'green', glyph: 'fileKey', label: ['Protection', 'Strategy'], tags: [{ text: 'vault = safest', tone: 'green' }] }),
          out: db(13, 2, { r: 1.8, h: 38, glyph: 'layers', label: 'Lakehouse' }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -223, dy: -346 }, 'PII Protection Trade-offs', [
            'Choose based on join needs & breach blast radius:',
          ], {
            icon: 'shield',
            chart: 'bars',
            bars: [
              { label: 'Plain hash (no salt)', from: 0, to: 0.22, tone: 'red', note: 'crackable!' },
              { label: 'HMAC-SHA-256', from: 0, to: 0.58, tone: 'amber', note: '1-way joins' },
              { label: 'FPE (same format)', from: 0, to: 0.72, tone: 'blue', note: 'legacy slots' },
              { label: 'Vault token + DEK', from: 0, to: 0.96, tone: 'green', bold: true, note: 'best + shred' },
            ],
          }),
        },
        links: {
          rt: link('raw', 'tok', ['raw', 'tok']),
          to: link('tok', 'out', ['tok', 'out'], { label: 'safe token' }),
        },
        flows: [{ route: ['rt', 'to'], kind: 'res', rate: 2.2 }],
      },
    },
    {
      short: 'Dynamic mask',
      chapter: 'technique',
      title: 'Dynamic column masking tailors views by role',
      body: [
        'Stop duplicating 5 copies of <code>customers</code>. <span class="term">Dynamic column masking</span> evaluates RBAC roles at read time: <b>Analytics</b> gets <code>NULL</code>, <b>Support</b> sees <code>j***@acme.com</code> to verify callers, and audited <b>Billing</b> reads raw values under short-lived credentials.',
      ],
      metrics: { piiRisk: 'masked', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          tbl: db(-14, 0, { r: 2, h: 42, glyph: 'database', label: 'customers' }),
          pol: block(-2, 0, { s: 4, h: 46, color: 'green', glyph: 'eyeOff', label: ['Policy', 'Mask Engine'], tags: [{ text: 'RBAC at read', tone: 'green' }] }),
          an: device(12, -9, { label: 'BI Analyst', tags: [{ text: 'email: NULL', tone: 'green' }] }),
          sup: device(12, 0, { label: 'Support Rep', tags: [{ text: 'j***@acme.com', tone: 'amber' }] }),
          bil: device(12, 9, { label: 'Billing Job', tags: [{ text: 'unmasked · audited', tone: 'violet' }] }),
        },
        links: {
          tp: link('tbl', 'pol', ['tbl', 'pol']),
          pa: link('pol', 'an', ['pol', 'an']),
          ps: link('pol', 'sup', ['pol', 'sup']),
          pb: link('pol', 'bil', ['pol', 'bil'], { style: 'dashed' }),
        },
        flows: [
          { route: ['tp', 'pa'], kind: 'res', rate: 1.8 },
          { route: ['tp', 'ps'], kind: 'req', rate: 1.5 },
          { route: ['tp', 'pb'], kind: 'write', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Row security',
      chapter: 'technique',
      title: 'Row-level security & regional residency pinning',
      body: [
        'Enterprise contracts prohibit cross-tenant leaks and some contracts or national rules keep health or payroll data inside <code>eu-central-1</code>. Enforce <b>Row-Level Security</b> (<code>tenant_id = current_tenant()</code>) natively in the engine and pin storage + compute inside regional VPCs.',
      ],
      metrics: { piiRisk: 'masked', isolation: 'dedicated', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          euZone: zone(-18, -2, -12, 6, 'EU-CENTRAL-1 (GDPR)', { opacity: 0.7 }),
          usZone: zone(2, 18, -12, 6, 'US-EAST-1', { opacity: 0.7 }),
          euDb: db(-11, 0, { r: 1.9, h: 40, glyph: 'shield', label: 'EU Vault + BI', tags: [{ text: 'pinned EU', tone: 'green' }] }),
          euUsr: device(-11, -9, { label: 'EU Tenant' }),
          usDb: db(9, 0, { r: 1.9, h: 40, glyph: 'shield', label: 'US Vault + BI', tags: [{ text: 'RLS scoped', tone: 'green' }] }),
          usUsr: device(9, -9, { label: 'US Tenant' }),
        },
        links: {
          e: link('euUsr', 'euDb', ['euUsr', 'euDb'], { heads: 'both' }),
          u: link('usUsr', 'usDb', ['usUsr', 'usDb'], { heads: 'both' }),
          blk: link('euDb', 'usDb', ['euDb', 'usDb'], { style: 'cut', label: 'no raw transfer' }),
        },
        flows: [
          { route: ['e'], kind: 'res', rate: 2.0, bounce: true },
          { route: ['u'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'LLM redaction',
      chapter: 'problem',
      title: 'RAG & prompt logs quietly ingest unredacted secrets',
      body: [
        'AI chat flows introduce a sneaky leak vector: users paste SSNs, contracts, and API keys into prompts that get baked permanently into <b>vector embeddings</b>, third-party LLM vendor logs, and human evaluation queues where deletion is painful.',
      ],
      metrics: { piiRisk: 'high (LLM)', isolation: 'weak', errors: 0, quality: 'risky' },
      scene: {
        entities: {
          usr: device(-14, 0, { label: 'support ticket', tags: [{ text: 'SSN + card #', tone: 'red' }] }),
          llm: block(-1, 0, { s: 4, h: 44, color: 'orange', glyph: 'bot', label: ['LLM API', 'raw prompt'], heat: 0.85 }),
          vec: db(12, -6, { r: 1.7, h: 34, glyph: 'layers', label: 'Vector DB', heat: 0.8, tags: [{ text: 'PII embedded', tone: 'red' }] }),
          evals: db(12, 6, { r: 1.7, h: 34, glyph: 'flask', label: 'Eval Traces', heat: 0.8, tags: [{ text: 'leaked!', tone: 'red' }] }),
        },
        links: {
          ul: link('usr', 'llm', ['usr', 'llm'], { label: 'unscrubbed' }),
          lv: link('llm', 'vec', ['llm', 'vec']),
          le: link('llm', 'evals', ['llm', 'evals']),
        },
        flows: [
          { route: ['ul', 'lv'], kind: 'poison', rate: 2.0 },
          { route: ['ul', 'le'], kind: 'poison', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Prompt guard',
      chapter: 'technique',
      title: 'Scrub PII at the AI gateway before calling the model',
      body: [
        'Insert a deterministic <span class="term">redaction proxy</span> before every LLM call and RAG embedder. Replace detected emails, SSNs, and secrets with placeholders (<code>[EMAIL_1]</code>), send clean text to the model, and re-hydrate authorized values only at the user’s UI edge.',
      ],
      changes: ['+ AI Gateway PII scrubber', '+ Zero-retention eval logging'],
      metrics: { piiRisk: 'none', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          usr: device(-15, 0, { label: 'ticket text' }),
          scrub: block(-4, 0, { s: 4.2, h: 46, color: 'green', glyph: 'eyeOff', label: ['PII Scrub', 'Proxy'], tags: [{ text: '→ [EMAIL_1]', tone: 'green' }] }),
          llm: block(9, -6, { s: 3.6, h: 36, color: 'purple', glyph: 'bot', label: ['LLM Model', 'zero PII'] }),
          evals: db(9, 6, { r: 1.7, h: 34, glyph: 'flask', label: 'Eval Logs', tags: [{ text: 'safe to share', tone: 'green' }] }),
        },
        links: {
          us: link('usr', 'scrub', ['usr', 'scrub']),
          sl: link('scrub', 'llm', ['scrub', 'llm'], { heads: 'both', label: 'clean prompt' }),
          se: link('scrub', 'evals', ['scrub', 'evals'], { label: 'redacted' }),
        },
        flows: [
          { route: ['us'], kind: 'req', rate: 2.4 },
          { route: ['sl'], kind: 'res', rate: 2.4, bounce: true },
          { route: ['se'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Lineage graph',
      chapter: 'insight',
      title: 'Column-level lineage traces every downstream impact',
      body: [
        'When a privacy officer asks which dashboards and ML models touch <code>users.ssn</code>, grepping takes weeks. Automated <span class="term">column-level lineage</span> (OpenLineage, dbt, DataHub) parses SQL ASTs and job runs to build the live blast-radius graph automatically.',
      ],
      metrics: { piiRisk: 'none', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          src: db(-15, 0, { r: 1.7, h: 34, glyph: 'database', label: 'users.email', tags: [{ text: 'PII root', tone: 'amber' }] }),
          sil: block(-5, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'gitBranch', label: ['silver_crm', 'hashed'] }),
          g1: block(5, -6, { s: 3.4, h: 34, color: 'green', glyph: 'chart', label: ['gold_ltv', 'safe'] }),
          g2: block(5, 6, { s: 3.4, h: 34, color: 'purple', glyph: 'cpu', label: ['churn_ml', 'safe'] }),
          hub: block(15, 0, { s: 3.4, h: 36, color: 'yellow', glyph: 'network', label: ['DataHub', 'Lineage'] }),
        },
        links: {
          ss: link('src', 'sil', ['src', 'sil']),
          s1: link('sil', 'g1', ['sil', 'g1']),
          s2: link('sil', 'g2', ['sil', 'g2']),
          h1: link('g1', 'hub', ['g1', 'hub'], { style: 'dashed' }),
          h2: link('g2', 'hub', ['g2', 'hub'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ss', 's1', 'h1'], kind: 'req', rate: 1.8 },
          { route: ['ss', 's2', 'h2'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Audit & TTL',
      chapter: 'technique',
      title: 'Immutable audit logs & automated retention TTLs',
      body: [
        'SOC 2 and HIPAA audits expect a record of who unmasked customer #42, when, and why. Pipe every vault read to an append-only <b>WORM audit log</b>, and automate retention TTLs (90 d logs, 7 y ledgers) — data purged can never leak.',
      ],
      metrics: { piiRisk: 'none', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          vault: db(-13, 0, { r: 1.9, h: 40, glyph: 'lock', label: 'PII Vault' }),
          audit: db(0, -6, { r: 1.9, h: 40, glyph: 'scroll', label: 'WORM Audit', tags: [{ text: 'who · why · when', tone: 'green' }] }),
          ttl: block(0, 6, { s: 3.8, h: 36, color: 'blue', glyph: 'hourglass', label: ['Retention', 'TTL Sweeper'], tags: [{ text: 'logs 90 d', tone: 'paper' }] }),
          soc: device(13, -6, { label: 'SOC 2 Auditor', tags: [{ text: 'approved', tone: 'green' }] }),
          gone: block(13, 6, { s: 3.2, h: 30, color: 'green', glyph: 'check', label: ['Expired', 'purged'] }),
        },
        links: {
          va: link('vault', 'audit', ['vault', 'audit'], { label: 'every read' }),
          vt: link('vault', 'ttl', ['vault', 'ttl'], { style: 'dashed' }),
          as: link('audit', 'soc', ['audit', 'soc'], { heads: 'both' }),
          tg: link('ttl', 'gone', ['ttl', 'gone']),
        },
        flows: [
          { route: ['va'], kind: 'write', rate: 1.8 },
          { route: ['as'], kind: 'res', rate: 1.4, bounce: true },
          { route: ['tg'], kind: 'kill', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Gov recap',
      chapter: 'recap',
      title: 'Zero-trust data governance end to end',
      body: [
        'Bake privacy into plumbing: <b>auto-tag PII</b> → <b>tokenize + per-user DEK vault</b> → <b>dynamic masking / LLM scrub</b> → <b>column lineage + WORM audit</b>.',
      ],
      metrics: { piiRisk: 'none', isolation: 'strict', errors: 0, quality: 'verified' },
      scene: {
        entities: {
          inApp: block(-15, 0, { s: 3.5, h: 38, color: 'blue', glyph: 'user', label: ['Ingest', 'auto-tag'] }),
          proxy: block(-5, 0, { s: 4, h: 44, color: 'green', glyph: 'eyeOff', label: ['Tokenize /', 'Scrub Proxy'], tags: [{ text: 'zero raw PII', tone: 'green' }] }),
          vault: db(-5, 9, { r: 1.7, h: 32, glyph: 'key', label: 'Vault + DEK' }),
          down: crowd(4, 10, -7, 4, 6, 'BI · AI · logs'),
          lin: block(15, 0, { s: 3.6, h: 40, color: 'yellow', glyph: 'network', label: ['Lineage +', 'WORM Audit'] }),
        },
        links: {
          ip: link('inApp', 'proxy', ['inApp', 'proxy']),
          pv: link('proxy', 'vault', ['proxy', 'vault'], { style: 'dashed', heads: 'both' }),
          pd: link('proxy', 'down', ['proxy', 'down'], { label: 'tokens' }),
          dl: link('down', 'lin', ['down', 'lin'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ip', 'pd'], kind: 'res', rate: 2.8 },
          { route: ['dl'], kind: 'req', rate: 1.2 },
        ],
      },
    },
  ],
};

// ---------------------------------------------------------------------------
// Lesson 60: Real-Time Analytics (OLAP)
// Linked references: realtime-analytics/2 (step 1: Columnar OLAP ClickHouse)
// ---------------------------------------------------------------------------
const realtimeAnalytics = {
  id: 'realtime-analytics',
  title: 'Real-Time Analytics (OLAP)',
  summary: 'Columnar codecs, ClickHouse MergeTree & rollups, HyperLogLog, embedded DuckDB OLAP, and a shared Semantic Layer.',
  minutes: 6,
  level: 'intermediate',
  metrics: ['p95', 'scanCost', 'syncLag', 'dbLoad'],
  legend: [
    ['write', 'event stream'],
    ['res', 'fast OLAP query'],
    ['slow', 'row scan'],
    ['heavy', 'merge / rollup'],
    ['poison', 'high-card OOM'],
  ],
  goals: [
    { text: 'Row storage (OLTP) vs columnar storage (OLAP)', step: 0 },
    { text: 'Columnar codecs + ClickHouse MergeTree vs row OLTP', step: 1 },
    { text: 'Micro-batch inserts & sparse ORDER BY keys', step: 3 },
    { text: 'Materialized rollups & HyperLogLog approximate counts', step: 6 },
    { text: 'DuckDB embedded OLAP & Semantic Layer shared metrics', step: 10 },
  ],
  steps: [
    {
      short: 'Row DB stall',
      chapter: 'problem',
      title: 'One dashboard refresh freezes live checkout',
      body: [
        'Row-oriented Postgres packs all columns of one order onto 8 KB heap pages — great for 0.8 ms PK reads, terrible when one <code>GROUP BY</code> drags 30 unused columns across 50M rows, spiking CPU to <b>96%</b> and stalling live checkout.',
      ],
      metrics: { p95: 9200, scanCost: '400 GB full', syncLag: '0 ms', dbLoad: 96 },
      scene: {
        entities: {
          chk: device(-13, -5, { label: 'checkout API', tags: [{ text: 'stalled!', tone: 'red' }] }),
          dash: device(-13, 5, { label: 'customer chart', tags: [{ text: '9.2 s wait', tone: 'red' }] }),
          oltp: db(5, 0, { r: 2.3, h: 48, glyph: 'database', label: 'Postgres OLTP', cpu: 0.96, heat: 0.88, tags: [{ text: 'buffer thrash', tone: 'red' }] }),
        },
        links: {
          co: link('chk', 'oltp', ['chk', 'oltp'], { label: '1-row write' }),
          do: link('dash', 'oltp', ['dash', 'oltp'], { label: 'GROUP BY 50M rows' }),
        },
        flows: [
          { route: ['co'], kind: 'write', rate: 1.4 },
          { route: ['do'], kind: 'slow', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Columnar OLAP',
      chapter: 'solution',
      title: 'Stream events into columnar ClickHouse / Pinot',
      body: [
        'Stream events through Kafka into columnar <b>ClickHouse / Pinot / Druid</b>. <b>Columnar codecs</b> (Dictionary, RLE, Delta + ZSTD/LZ4) compress data <b>10× tighter</b>, and vectorized <b>SIMD</b> scans read only needed columns in <b>~110 ms</b> with near-zero Postgres load.',
      ],
      changes: ['+ Kafka → ClickHouse OLAP pipeline', '− Analytics queries on Prod OLTP'],
      metrics: { p95: 110, scanCost: '240 MB pruned', syncLag: '2 s', dbLoad: 14 },
      scene: {
        entities: {
          oltp: db(-14, 5, { r: 1.8, h: 38, glyph: 'database', label: 'Prod OLTP', cpu: 0.14, tags: [{ text: 'checkout fast', tone: 'green' }] }),
          q: queue(-5, 5, 4, [1, 0]),
          olap: db(6, 0, { r: 2.2, h: 46, glyph: 'chartLine', label: 'ClickHouse', cpu: 0.34, tags: [{ text: '100× faster sum', tone: 'green' }] }),
          dash: device(16, -6, { label: 'live chart', tags: [{ text: '110 ms', tone: 'green' }] }),
          comp: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -363 }, 'Columnar Parquet vs 1 GB Raw Row', [], {
            icon: 'layers',
            chart: 'stack',
            segments: [
              { label: 'On Disk 10% (ZSTD)', short: '10%', value: 10, tone: 'green' },
              { label: 'Saved: Dict/RLE 58%', short: 'Dict/RLE 58%', value: 58, tone: 'blue' },
              { label: 'Saved: ZSTD 32%', short: 'ZSTD 32%', value: 32, tone: 'teal' },
            ],
            note: '100 MB columnar footprint vs 1,000 MB row heap',
          }),
        },
        links: {
          oq: link('oltp', 'q', ['oltp', 'q'], { label: 'CDC' }),
          ql: link('q', 'olap', ['q', 'olap'], { label: 'batch insert' }),
          do: link('dash', 'olap', ['dash', 'olap'], { heads: 'both' }),
        },
        flows: [
          { route: ['oq', 'ql'], kind: 'write', rate: 3.0, tag: 'CDC' },
          { route: ['do'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      short: 'OLTP vs OLAP',
      chapter: 'insight',
      title: 'Two storage engines, two completely different jobs',
      body: [
        'Neither engine replaces the other: Postgres owns high-concurrency ACID point lookups and updates, while ClickHouse serves rebuildable append-heavy analytical projections over millions to trillions of rows.',
      ],
      metrics: { p95: 110, scanCost: '240 MB pruned', syncLag: '2 s', dbLoad: 14 },
      scene: {
        entities: {
          oltp: db(-13, 3, { r: 1.9, h: 40, glyph: 'database', label: 'OLTP (Row)', tags: [{ text: '0.8 ms by ID', tone: 'green' }] }),
          olap: db(10, 3, { r: 1.9, h: 40, glyph: 'chartLine', label: 'OLAP (Col)', tags: [{ text: '110 ms GROUP BY', tone: 'green' }] }),
          cmp: panel({ x: 0, y: 0, z: 0, dx: -236, dy: -310 }, '50M-Row SUM(total_price) Latency', [
            'Vectorized columnar scan skips 30 unused cols:',
          ], {
            icon: 'chartLine',
            chart: 'bars',
            bars: [
              { label: 'Postgres (row heap)', from: 0, to: 0.96, tone: 'red', note: '9.2 s · 400 GB' },
              { label: 'ClickHouse (col SIMD)', from: 0, to: 0.08, tone: 'green', bold: true, note: '110 ms · 240 MB' },
            ],
          }),
        },
        links: {
          sync: link('oltp', 'olap', ['oltp', 'olap'], { label: 'CDC stream (~2 s)' }),
        },
        flows: [{ route: ['sync'], kind: 'write', rate: 2.6 }],
      },
    },
    {
      short: 'Ingest batch',
      chapter: 'problem',
      title: 'Why inserting 1 row at a time crashes ClickHouse',
      body: [
        'Every <code>INSERT</code> into ClickHouse creates a new immutable <b>data part</b> on disk. Firing 2,000 tiny 1-row inserts/sec throws <code>Too many parts!</code> and rejects writes — <b>micro-batch 5k–50k rows</b> via Kafka or async inserts every 1–2 s.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never call ClickHouse INSERT per HTTP request; buffer through Kafka or async inserts.',
      },
      metrics: { p95: 95, scanCost: '220 MB pruned', syncLag: '2 s', dbLoad: 14 },
      scene: {
        entities: {
          apps: crowd(-18, -11, -5, 5, 8, '2k events/sec'),
          buf: block(-3, 0, { s: 4, h: 42, color: 'green', glyph: 'layers', label: ['Micro-Batch', '10k rows / 1 s'], tags: [{ text: '1 part / sec', tone: 'green' }] }),
          olap: db(11, 0, { r: 2.1, h: 44, glyph: 'chartLine', label: 'ClickHouse', cpu: 0.28, tags: [{ text: 'healthy merges', tone: 'green' }] }),
        },
        links: {
          ab: link('apps', 'buf', ['apps', 'buf'], { label: 'tiny events' }),
          bo: link('buf', 'olap', ['buf', 'olap'], { label: 'bulk INSERT' }),
        },
        flows: [
          { route: ['ab'], kind: 'write', rate: 3.4 },
          { route: ['bo'], kind: 'heavy', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Sort key',
      chapter: 'technique',
      title: 'Sparse ORDER BY keys skip 99.9% of granules',
      body: [
        'Unlike Postgres B-Trees indexing every row, ClickHouse’s sparse sorting key stores <b>1 mark per 8,192 rows</b> — fitting billions of rows into MBs of RAM. Lead <code>ORDER BY (tenant_id, toDate(ts), country)</code> with your always-filtered dashboard key.',
      ],
      metrics: { p95: 62, scanCost: '18 MB pruned', syncLag: '2 s', dbLoad: 12 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'tenant_id=42', tags: [{ text: 'last 7 days', tone: 'green' }] }),
          idx: block(-2, 0, { s: 4, h: 42, color: 'yellow', glyph: 'key', label: ['Sparse Index', '1 / 8,192 rows'], tags: [{ text: 'fits in RAM', tone: 'green' }] }),
          g1: db(12, -9, { r: 1.6, h: 30, glyph: 'layers', label: 'tenant 42', tags: [{ text: 'SCAN 18 MB', tone: 'green' }] }),
          g2: db(12, 0, { r: 1.6, h: 30, glyph: 'layers', label: 'tenant 43', opacity: 0.42, tags: [{ text: 'SKIP', tone: 'gray' }] }),
          g3: db(12, 9, { r: 1.6, h: 30, glyph: 'layers', label: 'tenant 99', opacity: 0.42, tags: [{ text: 'SKIP', tone: 'gray' }] }),
        },
        links: {
          qi: link('q', 'idx', ['q', 'idx']),
          ig1: link('idx', 'g1', ['idx', 'g1'], { label: 'binary search' }),
          ig2: link('idx', 'g2', ['idx', 'g2'], { style: 'dashed' }),
          ig3: link('idx', 'g3', ['idx', 'g3'], { style: 'dashed' }),
        },
        flows: [{ route: ['qi', 'ig1'], kind: 'res', rate: 2.8 }],
      },
    },
    {
      short: 'MergeTree',
      chapter: 'technique',
      title: 'MergeTree compaction & handling CDC updates',
      body: [
        'ClickHouse’s <span class="term">MergeTree</span> continuously merges sorted parts in the background like an LSM-tree. Pair CDC streams with <b><code>ReplacingMergeTree(version, is_deleted)</code></b>, with version = the source LSN (log position), so deletes apply too. Query with <code>FINAL</code>.',
      ],
      metrics: { p95: 62, scanCost: '18 MB pruned', syncLag: '2 s', dbLoad: 12 },
      scene: {
        entities: {
          p1: block(-13, -5, { s: 3.1, h: 30, color: 'blue', glyph: 'file', label: ['Part A', 'v1 row'] }),
          p2: block(-13, 5, { s: 3.1, h: 30, color: 'green', glyph: 'file', label: ['Part B', 'v2 update'] }),
          mrg: block(-1, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'merge', label: ['Background', 'Merge'], cpu: 0.42, tags: [{ text: 'keeps latest v2', tone: 'green' }] }),
          out: db(12, 0, { r: 2, h: 42, glyph: 'layers', label: 'Compact Part', tags: [{ text: 'sorted + deduped', tone: 'green' }] }),
        },
        links: {
          a: link('p1', 'mrg', ['p1', 'mrg']),
          b: link('p2', 'mrg', ['p2', 'mrg']),
          o: link('mrg', 'out', ['mrg', 'out']),
        },
        flows: [
          { route: ['a', 'o'], kind: 'heavy', rate: 1.4 },
          { route: ['b', 'o'], kind: 'heavy', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Rollups',
      chapter: 'solution',
      title: 'Pre-aggregate hot windows with materialized views',
      body: [
        'An <code>AggregatingMergeTree</code> materialized view updates totals at insert time, serving dashboards from 40 KB rows in <b>~22 ms</b>. It counts every inserted row, so a CDC update counts twice. Feed it append-only events; for updated rows, send sign/delta rows or use a refreshable view over <code>FINAL</code>.',
      ],
      changes: ['+ Incremental hourly/daily rollup MV'],
      metrics: { p95: 22, scanCost: '40 KB rollup', syncLag: '2 s', dbLoad: 10 },
      scene: {
        entities: {
          raw: db(-13, 0, { r: 1.9, h: 40, glyph: 'layers', label: 'Raw Events', tags: [{ text: '500M rows', tone: 'paper' }] }),
          mv: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'sigma', label: ['Materialized', 'Hourly Rollup'], cpu: 0.18, tags: [{ text: '22 ms chart', tone: 'green' }] }),
          dash: crowd(10, 17, -6, 6, 7, '1,000 dashboards'),
        },
        links: {
          rm: link('raw', 'mv', ['raw', 'mv'], { label: 'append-only INSERT' }),
          md: link('mv', 'dash', ['mv', 'dash'], { heads: 'both', label: '40 KB' }),
        },
        flows: [
          { route: ['rm'], kind: 'write', rate: 2.4 },
          { route: ['md'], kind: 'res', rate: 3.4, bounce: true },
        ],
      },
    },
    {
      short: 'Approx counts',
      chapter: 'technique',
      title: 'HyperLogLog counts unique users in kilobytes',
      body: [
        'Exact <code>COUNT(DISTINCT user_id)</code> across 10B events holds every seen ID in RAM (tens of GBs). <span class="term">HyperLogLog</span> (Redis <code>PFCOUNT</code>, ClickHouse <code>uniqCombined()</code>) estimates uniques cheaply: Redis uses about <b>12 KB (0.81% standard error)</b>, ClickHouse up to about 96 KB — and sketches merge cheaply across hours and days.',
      ],
      callout: {
        kind: 'tip',
        text: 'Use HLL for analytics; keep exact counts strictly for billing invoices.',
      },
      metrics: { p95: 18, scanCost: '≤96 KB sketch', syncLag: '2 s', dbLoad: 8 },
      scene: {
        entities: {
          ev: crowd(-18, -11, -5, 5, 8, '10B user IDs'),
          hll: block(-2, 0, { s: 4.2, h: 44, color: 'purple', glyph: 'hash', label: ['HyperLogLog', 'uniqState()'], cpu: 0.15, tags: [{ text: '≤96 KB sketch', tone: 'green' }] }),
          hr: db(12, -6, { r: 1.7, h: 34, glyph: 'sigma', label: 'Hourly HLL', tags: [{ text: 'mergeable', tone: 'violet' }] }),
          wk: device(12, 6, { label: '7-day uniques', tags: [{ text: '18 ms exact-ish', tone: 'green' }] }),
        },
        links: {
          eh: link('ev', 'hll', ['ev', 'hll']),
          hh: link('hll', 'hr', ['hll', 'hr'], { label: 'sketch' }),
          hw: link('hr', 'wk', ['hr', 'wk'], { label: 'uniqMerge()' }),
        },
        flows: [
          { route: ['eh'], kind: 'write', rate: 3.0 },
          { route: ['hh', 'hw'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'High card trap',
      chapter: 'problem',
      title: 'Unbounded GROUP BY keys blow up OLAP RAM',
      body: [
        'Letting users run <code>GROUP BY request_id, full_url</code> creates 100M hash buckets in RAM and OOMs shared nodes. Enforce per-tenant quotas (<code>max_execution_time=5s</code>, <code>max_memory_usage</code>), a 30 s <b>Redis cache</b> for hot refreshes, and a dedicated replica for heavy ad-hoc BI.',
      ],
      metrics: { p95: 4800, scanCost: 'OOM risk', syncLag: '2 s', dbLoad: 92 },
      scene: {
        entities: {
          bad: device(-13, 0, { label: 'GROUP BY req_id', tags: [{ text: '100M buckets!', tone: 'red' }] }),
          olap: block(1, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'flame', label: ['OLAP RAM', 'OVERFLOW'], cpu: 0.92, heat: 0.9, tags: [{ text: 'OOM killer', tone: 'red' }] }),
          other: crowd(10, 17, -6, 6, 5, 'noisy neighbors hit'),
        },
        links: {
          bo: link('bad', 'olap', ['bad', 'olap'], { label: 'unbounded key' }),
          oo: link('olap', 'other', ['olap', 'other'], { style: 'cut', label: '503 timeout' }),
        },
        flows: [
          { route: ['bo'], kind: 'poison', rate: 2.8 },
          { route: ['oo'], kind: 'kill', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Hot/cold tier',
      chapter: 'technique',
      title: 'NVMe SSD for hot 30 d, cheap S3 for 365 d history',
      body: [
        '95% of chart refreshes read only the last 7–30 days. Serve hot partitions from fast <b>NVMe SSDs</b> (22 ms), and auto-tier older partitions (31–365+ d) to cheap <b>S3 object storage</b> (~10× cheaper) via TTL rules with identical SQL.',
      ],
      metrics: { p95: 25, scanCost: '40 KB rollup', syncLag: '2 s', dbLoad: 12 },
      scene: {
        entities: {
          olap: block(-13, 0, { s: 4, h: 44, color: 'blue', glyph: 'chartLine', label: ['ClickHouse', 'Storage Policy'] }),
          ssd: db(2, -6, { r: 1.9, h: 38, glyph: 'zap', label: 'NVMe SSD (Hot)', tags: [{ text: '0–30 d · 22 ms', tone: 'green' }] }),
          s3: db(2, 6, { r: 1.9, h: 38, glyph: 'package', label: 'S3 Cold Tier', tags: [{ text: '10× cheaper', tone: 'paper' }] }),
          dash: device(14, -6, { label: 'live UI', tags: [{ text: '95% queries', tone: 'green' }] }),
          hist: device(14, 6, { label: 'annual audit', tags: [{ text: 'rare · 1–3 s', tone: 'amber' }] }),
        },
        links: {
          os: link('olap', 'ssd', ['olap', 'ssd'], { label: 'hot' }),
          oc: link('olap', 's3', ['olap', 's3'], { style: 'dashed', label: 'TTL > 30 d' }),
          sd: link('ssd', 'dash', ['ssd', 'dash'], { heads: 'both' }),
          ch: link('s3', 'hist', ['s3', 'hist'], { heads: 'both' }),
        },
        flows: [
          { route: ['os', 'sd'], kind: 'res', rate: 2.8 },
          { route: ['oc', 'ch'], kind: 'write', rate: 0.9 },
        ],
      },
    },
    {
      short: 'DuckDB & Metrics',
      chapter: 'technique',
      title: 'Embedded DuckDB OLAP & a shared Semantic Layer',
      body: [
        'Don’t stand up a distributed cluster for &lt;100 GB datasets: <b>DuckDB</b> runs vectorized columnar OLAP <i>in-process</i> straight over local or S3 Parquet in milliseconds (Python, CLI, serverless workers).',
        'Layer a <b>Semantic Layer</b> (dbt MetricFlow, Cube) on top: define <code>net_revenue</code> once in version-controlled code so BI charts, notebooks, and AI agents always agree on metric SQL.',
      ],
      metrics: { p95: 35, scanCost: 'Parquet direct', syncLag: '0 s (in-proc)', dbLoad: 8 },
      scene: {
        entities: {
          cust: device(-15, -6, { label: 'AI Agent / BI' }),
          bi: device(-15, 6, { label: 'Python notebook' }),
          red: block(-3, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'layers', label: ['Semantic Layer', '1 metric def'], tags: [{ text: 'MetricFlow / Cube', tone: 'violet' }] }),
          pri: db(10, -6, { r: 1.9, h: 40, glyph: 'chartLine', label: 'ClickHouse', tags: [{ text: 'TB+ multi-user', tone: 'green' }] }),
          rep: db(10, 6, { r: 1.9, h: 40, glyph: 'zap', label: 'DuckDB (in-proc)', tags: [{ text: '<100 GB Parquet', tone: 'green' }] }),
        },
        links: {
          cr: link('cust', 'red', ['cust', 'red'], { heads: 'both' }),
          br: link('bi', 'red', ['bi', 'red'], { heads: 'both' }),
          rp: link('red', 'pri', ['red', 'pri'], { heads: 'both' }),
          pr: link('red', 'rep', ['red', 'rep'], { style: 'dashed', heads: 'both', label: 'direct S3' }),
        },
        flows: [
          { route: ['cr', 'rp'], kind: 'res', rate: 2.6, bounce: true },
          { route: ['br', 'pr'], kind: 'req', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'OLAP recap',
      chapter: 'recap',
      title: 'The complete real-time analytics blueprint',
      body: [
        '<b>OLTP</b> (Postgres) → <b>CDC + Kafka batches</b> → <b>ClickHouse MergeTree</b> (columnar codecs, rollups, HLL, S3 tiering) or embedded <b>DuckDB</b> for &lt;100 GB, unified behind one <b>Semantic Layer</b>.',
      ],
      metrics: { p95: 22, scanCost: '40 KB rollup', syncLag: '2 s', dbLoad: 10 },
      scene: {
        entities: {
          oltp: db(-16, 0, { r: 1.7, h: 36, glyph: 'database', label: 'OLTP', cpu: 0.12 }),
          q: queue(-7, 0, 4, [1, 0]),
          olap: db(3, 0, { r: 2, h: 46, glyph: 'chartLine', label: 'ClickHouse', tags: [{ text: 'MV + HLL + sort', tone: 'green' }] }),
          s3: db(3, 9, { r: 1.6, h: 30, glyph: 'package', label: 'S3 Cold' }),
          dash: crowd(11, 17, -6, 3, 6, '22 ms charts'),
        },
        links: {
          oq: link('oltp', 'q', ['oltp', 'q'], { label: 'CDC' }),
          qo: link('q', 'olap', ['q', 'olap'], { label: 'batch' }),
          os: link('olap', 's3', ['olap', 's3'], { style: 'dashed', label: '>30 d' }),
          od: link('olap', 'dash', ['olap', 'dash'], { heads: 'both', label: 'Redis + rollup' }),
        },
        flows: [
          { route: ['oq', 'qo'], kind: 'write', rate: 2.6 },
          { route: ['od'], kind: 'res', rate: 3.4, bounce: true },
        ],
      },
    },
  ],
};

export const DATA_LESSONS = {
  [cdcPipelines.id]: cdcPipelines,
  [dataLakehouse.id]: dataLakehouse,
  [pipelineOrchestration.id]: pipelineOrchestration,
  [piiGovernance.id]: piiGovernance,
  [realtimeAnalytics.id]: realtimeAnalytics,
};
