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
  summary: "Copy each database change to other systems within moments, without loading the database.",
  minutes: 6,
  level: "intermediate",
  metrics: ['dataLoss', 'syncLag', 'dbLoad', 'errors'],
  legend: [
    ['write', 'WAL change'],
    ['res', 'stream event'],
    ['slow', 'SELECT * batch'],
    ['poison', 'schema break'],
    ['kill', 'tombstone / DLQ'],
  ],
  goals: [
    { text: "Why asking the database again and again misses deletes", step: 0 },
    { text: "How Debezium reads the database's own change diary", step: 1 },
    { text: "How to stop a column change from breaking readers", step: 3 },
    { text: "How to copy old rows safely and protect the disk", step: 5 },
    { text: "Order of events, safe publishing and recovery from errors", step: 9 },
  ],
  steps: [
    {
      short: 'Batch dump',
      chapter: 'problem',
      title: "Asking every hour misses deleted rows",
      body: ["A shop wants new orders in its reports. Each hour, a job runs <code>SELECT * FROM orders WHERE updated_at &gt; last_run</code>.", "This reads many rows and pushes database CPU to <b>88%</b>. Reports can be 60 minutes old. A deleted order never appears in the query, because the row is gone. Different server clocks can also make the job skip rows."],
      callout: {
        kind: 'warn',
        text: "Marking rows as deleted also fails when manual clean-ups or privacy purges remove them.",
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
      title: "Read the database's own diary of changes",
      body: ["Postgres already writes every saved change into a file, the <span class=\"term\">Write-Ahead Log</span> or WAL. So do not ask the tables. Read the diary.", "The tool <b>Debezium</b> does this, with the setting <code>wal_level=logical</code>. It sends changes to <b>Kafka</b>. Database load drops to about <b>12%</b>. Every delete is captured in under a second."],
      callout: {
        kind: 'insight',
        text: "Kafka keeps messages for 7–30 days, so readers can go back and read again.",
      },
      changes: ["+ Debezium logical WAL reader","+ Durable Kafka change topic","− Hourly SELECT * polling"],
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
      title: "Each message shows what changed",
      body: ["An order is paid, then removed. The reader needs the story. So each message holds the row <code>before</code> and <code>after</code>, the action <code>op</code>, the time and a log position, called <b>LSN</b>.", "The action is create, update, delete or a first copy. After a delete, Debezium also sends an empty message for that key. It is a <span class=\"term\">tombstone</span>. It lets Kafka later remove the key fully."],
      callout: {
        kind: 'tip',
        text: "Set <code>REPLICA IDENTITY FULL</code> if readers need the old values.",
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
      title: "Check column changes before they break readers",
      body: ["A developer renames the column <code>amount</code> to <code>total_cents</code>. Reports break, and nobody notices for days.", "Keep every message format in one place with a version number. This is a <span class=\"term\">Schema Registry</span>. It checks in CI, the automatic test server, that old readers still work. A change that breaks them is rejected."],
      callout: {
        kind: 'tip',
        text: "Change in steps: add the new column, write both, move readers, then remove the old one.",
      },
      changes: ["+ Schema Registry (Avro/Protobuf)","+ CI compatibility gate"],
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
      title: "One stream feeds many systems",
      body: ["The app could write to Postgres, then the cache, then the search index. If step 2 fails, they disagree and nobody knows. This is the <b>dual write</b> problem.", "With CDC, only Postgres takes the write. Search, the cache cleaner and the data lake each read the same topic. Each reads at its own speed, as a separate <span class=\"term\">consumer group</span>."],
      changes: ["+ Independent consumer groups","− Fragile app dual-writes"],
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
      title: "Copy old rows without locking the table",
      body: ["The diary holds only new changes. The shop also has 500 million old rows. Locking the table to copy them would stop checkout.", "So copy them in chunks of 10,000 rows, in key order, while new changes keep flowing. This is an <span class=\"term\">incremental snapshot</span>. Markers in a signal table show where each chunk starts and ends."],
      callout: {
        kind: 'insight',
        text: "After a restart, copying continues at the last chunk, not at row 1.",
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
      title: "A stopped reader can fill the disk",
      body: ["Debezium stops on Friday. Postgres keeps every diary file that Debezium has not read. The pointer that holds them is a <span class=\"term\">replication slot</span>.", "At 4 GB per hour, the files grow to about <b>400 GB</b> over a long weekend. When the disk is full, the production database stops."],
      callout: {
        kind: 'warn',
        text: "Even changes in other tables pile up, unless a regular signal moves your pointer forward.",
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
      title: "Set a limit, send signals and alert early",
      body: ["The team needs three guards. First, <code>max_slot_wal_keep_size = 50GB</code> limits the kept diary. Past that limit, the slot breaks and you must copy everything again.", "Second, send a small signal every <b>60 seconds</b>, so quiet tables still move the pointer. Third, alert a person when the delay passes 5 GB or 5 minutes."],
      changes: ["+ max_slot_wal_keep_size=50GB","+ 60 s heartbeat table","+ Prometheus lag alert"],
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
      title: "Keep the changes of one order in order",
      body: ["An order is created, paid and cancelled. A reader must not see the cancel first.", "Kafka keeps order only <b>inside one partition</b>, which is one part of a topic. So use the order id as the message key. All changes of one order then go to the same partition. Joining several tables needs extra logic that tracks event time."],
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
      title: "Publish business events with the same save",
      body: ["The app must save the payment and announce <code>OrderPaid</code>. If it does them separately, one can fail.", "Write the order and an event row in an <code>outbox</code> table inside <b>one transaction</b>. Debezium reads the outbox and publishes the event. No event is lost, and none appears without its payment. This is the <span class=\"term\">transactional outbox</span>."],
      changes: ["+ outbox table in same TX","+ Debezium Outbox Router SMT"],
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
      title: "Expect repeated messages and bad rows",
      body: ["A message can arrive more than once. Before writing, check that its log position is newer: <code>WHERE EXCLUDED.lsn &gt; target.lsn</code>. Then a repeat does no harm.", "One broken row must not stop everything. Move it aside to a <span class=\"term\">dead letter queue</span>, a place for failed messages. A person looks at it later."],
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
      title: "Remember this",
      body: ["<ul><li><b>Read the diary.</b> CDC catches every change, deletes too, without heavy queries.</li><li><b>Protect the source and the readers.</b> Limit kept files, send heartbeats, and check message formats.</li><li><b>Expect repeats.</b> Check the log position, and set bad rows aside.</li></ul>", "Use this to feed search, caches and data lakes quickly. An hourly job is enough when old data and missed deletes are acceptable."],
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
  summary: "How to keep all company data in cheap file storage, and still get fast and correct answers from it.",
  minutes: 6,
  level: "advanced",
  metrics: ['scanCost', 'quality', 'syncLag', 'errors'],
  legend: [
    ['write', 'raw ingest'],
    ['req', 'transform'],
    ['res', 'BI / ML query'],
    ['slow', 'full CSV scan'],
    ['heavy', 'compaction'],
  ],
  goals: [
    { text: "Why a folder of raw files gives slow and wrong answers", step: 0 },
    { text: "How data moves through three levels of trust: Bronze, Silver, Gold", step: 1 },
    { text: "Why a query reads much less when columns are stored together", step: 3 },
    { text: "How Iceberg gives safe changes and a way back to old versions", step: 5 },
    { text: "Why many small files are slow, and how to merge them", step: 9 },
  ],
  steps: [
    {
      short: 'Data swamp',
      chapter: 'problem',
      title: "A folder of raw files becomes a swamp",
      body: ["A shop copies all its data into one cheap storage folder: orders, clicks and payments. Nobody checks the files. One file says <code>\"$12.50\"</code> and the next says <code>1250</code>.", "An analyst asks for the total revenue. The query must read <b>2 TB of text</b>, costs $10–$80, and the answer is still wrong."],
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
      title: "The idea: clean the data in three levels",
      body: ["Do not clean everything at once. Move the data through three levels. <b>Bronze</b> keeps the raw copy. <b>Silver</b> holds the cleaned rows. <b>Gold</b> holds small tables that are ready for reports, such as <code>daily_revenue</code>.", "This pattern has a name: the <span class=\"term\">Medallion Architecture</span>. Each level is more trusted than the one before it."],
      callout: {
        kind: 'tip',
        text: "A report reads only Gold, so a bad raw file does not reach it directly.",
      },
      changes: ["+ Bronze: the raw copy","+ Silver: cleaned rows","+ Gold: tables for reports"],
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
      title: "Bronze: keep the original and never change it",
      body: ["Save each input exactly as it arrives. Add only a few notes: when it came (<code>_ingested_at</code>), from where (<code>_source</code>), in which batch and with which version of the format.", "Why? Months later, you find a mistake in your cleaning code. You correct the code and <b>run it again on Bronze</b>. You do not ask the supplier for the data a second time."],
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
      title: "Store columns together, and read much less",
      body: ["A CSV file stores row after row. To add up one column, the query must read all 80 columns.", "<span class=\"term\">Apache Parquet</span> stores each column together and compresses it. It also notes the smallest and largest value of each block, so a query can <b>skip blocks</b> that cannot match. The same question now reads 180 MB and not 2 TB."],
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
      title: "Silver: one correct row for each event",
      body: ["The cleaning job makes the data uniform. It removes repeated events by <code>event_id</code>, writes every time in <b>UTC</b>, and stores money as whole cents.", "What about a row that is broken? Do not delete it silently. Put it in a <code>_quarantine</code> table with the reason, so that a person can look at it."],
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
      title: "A crashed job must not show half its work",
      body: ["A folder has no protection. If a job stops in the middle, analysts see half of the new files.", "<span class=\"term\">Apache Iceberg</span> adds a list of the files that belong to the table. A job writes its new files first, and nobody sees them. Then it <b>changes one pointer</b> to the new list. Readers see the old table or the new table, and never a mix."],
      changes: ["+ Iceberg: the list of files in the table","+ One pointer that changes in one step"],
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
      title: "Go back to an earlier version",
      body: ["Each change makes a new <span class=\"term\">snapshot</span>, and the old ones stay for some time. So you can ask what the table looked like last week, with <code>FOR SYSTEM_TIME AS OF</code>.", "This also repairs mistakes. A bad job made version 42? Point the table back to <code>v41</code>. It takes <b>less than 1 second</b>, because no file moves. Tag the snapshots that you must keep."],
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
      title: "Split the table by day, without extra work for the reader",
      body: ["Most questions are about a few days. So the files are split into groups, for example one group for each day. This is a <span class=\"term\">partition</span>. The query opens only the days that it needs.", "In older systems, the analyst had to name the partition in each query, or the query read everything. Iceberg finds it from the normal time column: this is <b>hidden partitioning</b>. You can also change from months to days later, and old files stay as they are."],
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
      title: "Rename a column without damage",
      body: ["Many older tools find a column by its name or its position. After a rename, old files show empty values.", "Iceberg gives each column a <b>fixed number</b>. The name can change, but the number stays. So you can add, rename or move columns, and no old file must be written again."],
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
      title: "Too many small files make queries slow",
      body: ["A live job saves a file every 10 seconds. That is <b>8,640 small files a day</b>. Each file is only 200 KB.", "To answer a question, the engine must first find and open each file. It uses 90% of its time for that. A query of 200 ms now takes 18 seconds."],
      callout: {
        kind: 'warn',
        text: "Good files have 128–512 MB. Files below 5 MB make queries slow and costly.",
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
      title: "Merge the small files at night",
      body: ["Run a job at a quiet hour that joins the small files into sorted files of <b>256 MB</b>. This is <span class=\"term\">compaction</span>. Sort by the column that people filter most, for example <code>tenant_id</code>.", "Clean up too: remove snapshots after 7 days, but keep the tagged ones. Move data older than 90 days to <b>cold storage</b>, which costs about 80% less."],
      changes: ["+ Compaction: small files become large files","+ Old snapshots removed","+ Data older than 90 days moves to cold storage"],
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
      title: "Remember this",
      body: ["<ul><li><b>Three levels.</b> Bronze keeps the original, Silver is clean, Gold is ready for reports.</li><li><b>Files that act like a table.</b> Parquet reads less, and Iceberg makes changes safe.</li><li><b>Care each day.</b> Merge small files and remove old snapshots, or queries become slow.</li></ul>", "Use this when many teams and tools need the same large data. For a few gigabytes, one normal database is simpler."],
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
  summary: "Run data jobs in the right order, repeat them safely, and publish only checked results.",
  minutes: 6,
  level: "intermediate",
  metrics: ['quality', 'dataLoss', 'errors', 'mttr'],
  legend: [
    ['write', 'partition run'],
    ['poison', 'bad upstream'],
    ['res', 'verified table'],
    ['req', 'retry / trigger'],
    ['kill', 'halted publish'],
  ],
  goals: [
    { text: "Why starting jobs by the clock can publish wrong data", step: 0 },
    { text: "Running tasks in the order that they depend on", step: 1 },
    { text: "Repeating a day safely and refilling past days", step: 3 },
    { text: "Data checks, and publishing only after they pass", step: 6 },
    { text: "Retries, bad rows and useful alerts", step: 9 },
  ],
  steps: [
    {
      short: 'Cron guess',
      chapter: 'problem',
      title: "Job B starts before job A ends",
      body: ["A shop builds its daily sales chart with two jobs. Job B starts at 2:15 and hopes that job A has finished.", "On Black Friday, job A takes 25 minutes, not 10. Job B reads <b>half-written tables</b> and reports success. The boss sees sales drop by 40%, and nobody gets an alert."],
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
      title: "Start each job when its inputs are ready",
      body: ["Do not guess times. Write down which job needs which. This drawing of jobs and arrows is a <span class=\"term\">DAG</span>: it has no loops.", "A method called <b>topological sort</b> finds a valid order and catches loops before the start. Jobs that do not need each other run together. When one job fails, the jobs after it do not run."],
      changes: ["+ DAG + Topological Sort scheduler","+ Cycle check &amp; parallel branches","− Clock-time guessing"],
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
      title: "Write data steps as small tested files",
      body: ["The shop's logic hides in one stored program of 1,000 lines. Nobody dares to change it.", "Split it into small SQL files with the tool <span class=\"term\">dbt</span>. Each file names its inputs with <code>ref()</code>. Staging files clean names and types. Middle files join and remove repeats. Final tables give business numbers. Every code change is tested before merge."],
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
      title: "Running a job twice must give the same result",
      body: ["A job adds today's rows with <code>INSERT INTO daily_kpis</code> and crashes at 60%. It runs again and adds the same rows. Revenue looks too high.", "Make the job <span class=\"term\">idempotent</span>: a repeat gives the same result. Each run replaces exactly one day, <code>{{ ds }}</code>, in one step, with <b>INSERT OVERWRITE</b> or delete and insert in one transaction."],
      callout: {
        kind: 'insight',
        text: "Pass the date in. Never use <code>NOW()</code> inside the job's SQL.",
      },
      changes: ["+ Logical date partition overwrite","− Blind append INSERT"],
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
      title: "Refill old days slowly",
      body: ["The team fixes a bug and must redo 365 days. If all days run at once, they use all the capacity. Today's chart is then late.", "Run the old days in a small separate group, for example at most 4 at a time. This is a <span class=\"term\">backfill</span>. Start with the newest days, so recent numbers are right first."],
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
      title: "Some data arrives a day late",
      body: ["A delivery driver has no network. The phone uploads 400 package scans 14 hours late. If you process yesterday only once, these scans are missing.", "So each run also redoes the last <b>3 days</b>. Late events then appear. This is a <span class=\"term\">lookback window</span>."],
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
      title: "Test the data, not only the code",
      body: ["A job can finish and still produce nonsense. So check the data before it moves to the final tables.", "Is each key filled and unique? Is each status an allowed value? Does each order point to a real customer? Is the newest data less than 30 minutes old? Tools run these checks automatically."],
      changes: ["+ Automated dbt / Great Expectations checks"],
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
      title: "Also compare with normal days",
      body: ["A source returns zero rows. Every check on columns passes, because there are no bad rows.", "So compare today with the past. Count rows, empty values and total revenue. Compare each with the last <b>14 days</b>. Alert when a value is more than 20% away. This is an <span class=\"term\">anomaly check</span>."],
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
      title: "Check in private, then publish",
      body: ["If a job writes straight into the final table, users see bad numbers before you can undo them.", "Write the new data to a hidden copy first. Run all checks on it. Only when every check passes, switch the live table to it. This is <span class=\"term\">Write-Audit-Publish</span>."],
      callout: {
        kind: 'tip',
        text: "When a check fails, users still see yesterday's clean data.",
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
      title: "Retry brief errors and set bad rows aside",
      body: ["A supplier answers with error 429 or 503 for a moment. Waiting helps. Retry after 1, 4 and 16 minutes, with a little random delay.", "A broken row fails every time, so retrying is useless. Move it to a <span class=\"term\">dead letter queue</span>, a place for failed rows. Then 3 bad rows do not block 10 million good ones."],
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
      title: "Wake people only when a promise is at risk",
      body: ["An alert for every retry wakes people all night, and soon they ignore alerts.", "Write retries to a chat channel. Call a person only when a promise to users is at risk, such as revenue data more than 45 minutes late. This promise is an <span class=\"term\">SLA</span>. Add a link to the repair guide and name the owner."],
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
      title: "Remember this",
      body: ["<ul><li><b>Order by inputs.</b> A job starts when the jobs that it needs have finished.</li><li><b>Make repeats safe.</b> Each run replaces one day, so reruns and backfills cause no duplicates.</li><li><b>Check before you publish.</b> Test the data and compare it with normal days.</li></ul>", "Use a scheduler like this when jobs depend on each other. For one small independent job, a simple timer is enough."],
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
  summary: "Keep personal data in one safe place, hide it elsewhere, and be able to erase it fully.",
  minutes: 6,
  level: "advanced",
  metrics: ['piiRisk', 'isolation', 'errors', 'quality'],
  legend: [
    ['poison', 'raw PII'],
    ['res', 'masked / token'],
    ['write', 'vault write'],
    ['kill', 'GDPR shred'],
    ['req', 'policy check'],
  ],
  goals: [
    { text: "Where personal data spreads without anyone noticing", step: 0 },
    { text: "Replacing real values with stand-ins from a vault", step: 1 },
    { text: "Erasing a person from all backups by destroying a key", step: 2 },
    { text: "Showing each role only what it needs, and regional rules", step: 5 },
    { text: "Cleaning data sent to AI models, tracing columns and records", step: 8 },
  ],
  steps: [
    {
      short: 'PII sprawl',
      chapter: 'problem',
      title: "One signup copies data into many places",
      body: ["A customer types their email, phone number and social security number (SSN) once. Minutes later, the raw values appear in logs, crash reports, test databases, report tables and <b>AI prompt logs</b>.", "One leaked log key or forgotten backup can then expose this person. This kind of data is called <span class=\"term\">PII</span>."],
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
      title: "Keep real values in one place only",
      body: ["Store the real values in one encrypted <span class=\"term\">PII Vault</span> inside a closed network. Everywhere else, use a random stand-in such as <code>usr_tok_81f2</code>.", "Reports can still join records by this stand-in. But they never see a real email or number. Replace the values as data enters."],
      changes: ["+ Encrypted PII Vault (isolated VPC)","+ Redact / tokenize ingest proxy"],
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
      title: "Erase a person by destroying their key",
      body: ["A customer asks you to delete their data. Copies sit in 400 backups that cannot be changed.", "Encrypt each person's record with their own key, and protect that key with a key service. Keep these locked keys outside long-lived backups. Destroy the key, and the data is unreadable. This is <span class=\"term\">crypto-shredding</span>. It is complete only when every key copy is gone."],
      callout: {
        kind: 'insight',
        text: "Delete plain copies too. Tax totals can stay under stand-ins.",
      },
      changes: ["+ Per-user DEK in KMS","+ One-call GDPR key shred"],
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
      title: "Label each column automatically",
      body: ["Someone keeps a spreadsheet of sensitive columns. It is wrong within weeks.", "Instead, scan each new table when it is registered. Pattern rules and name detection tag every column: public, internal, confidential or restricted personal data. Hiding rules, expiry times and AI cleaning then apply from the first day."],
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
      title: "Pick the protection that fits the need",
      body: ["To match records without showing values, use a <b>keyed hash</b>, a fingerprint made with a secret key. The result is still personal data.", "For old systems that need a fixed format, use <b>format-preserving encryption</b>: the output looks like the input. For the strongest separation and easy erasure, use vault stand-ins with one key per person."],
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
      title: "Show each role only what it needs",
      body: ["The team keeps five copies of the customer table, one per team. Keep one table, and hide values when someone reads it. This is <span class=\"term\">dynamic column masking</span>.", "Analysts see nothing in the column. Support staff see <code>j***@acme.com</code> to check a caller. Billing staff see the real value, with short-lived access that is recorded."],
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
      title: "Limit rows by customer and by region",
      body: ["A business customer requires that no other customer sees their rows. Some contracts or national laws also keep health or payroll data in one region, such as <code>eu-central-1</code>.", "Let the database filter rows by customer, with <b>row-level security</b>. Keep storage and processing inside the required region."],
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
      title: "AI chats can collect secrets",
      body: ["A user pastes an SSN, a contract and an API key into an AI chat.", "The text can be turned into stored search data, called <span class=\"term\">embeddings</span>. It can also stay in the AI supplier's logs and in review queues. Deleting it there is hard."],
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
      title: "Clean text before it reaches the model",
      body: ["Put a filter in front of every AI model call and search indexer. It finds emails, SSNs and secrets and replaces them with marks such as <code>[EMAIL_1]</code>. This is a <span class=\"term\">redaction proxy</span>.", "The model sees only clean text. Put real values back only on the screen of a user who may see them."],
      changes: ["+ AI Gateway PII scrubber","+ Zero-retention eval logging"],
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
      title: "Know where each column travels",
      body: ["A privacy officer asks which dashboards and AI models use <code>users.ssn</code>. Searching the code takes weeks.", "Tools can read every query and job and draw the path of each column. This map is called <span class=\"term\">column-level lineage</span>. It shows at once what a change will affect."],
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
      title: "Record access and delete old data",
      body: ["Auditors, for rules such as SOC 2 and HIPAA, ask who saw customer #42, when and why.", "Write every vault read to a log that nobody can change. It is an <span class=\"term\">audit log</span>. Also delete data automatically when its time ends: logs after 90 days, money records after 7 years. Deleted data cannot leak."],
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
      title: "Remember this",
      body: ["<ul><li><b>One home for real data.</b> Keep it in a vault, and use stand-ins everywhere else.</li><li><b>Show less.</b> Hide columns by role and clean text before AI models see it.</li><li><b>Prove and erase.</b> Record access, trace columns, and destroy keys to delete.</li></ul>", "Use this when you store personal data, and design it early. A full vault can be too much for data that identifies nobody."],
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
  summary: "Answer large report questions in moments, without slowing the database that takes orders.",
  minutes: 6,
  level: "intermediate",
  metrics: ['p95', 'scanCost', 'syncLag', 'dbLoad'],
  legend: [
    ['write', 'event stream'],
    ['res', 'fast OLAP query'],
    ['slow', 'row scan'],
    ['heavy', 'merge / rollup'],
    ['poison', 'high-card OOM'],
  ],
  goals: [
    { text: "Storing by row compared with storing by column", step: 0 },
    { text: "Why column storage with ClickHouse reads far less", step: 1 },
    { text: "Inserting in groups and choosing the sort key", step: 3 },
    { text: "Ready-made totals and estimated counts of users", step: 6 },
    { text: "A small in-program database and shared metric names", step: 10 },
  ],
  steps: [
    {
      short: 'Row DB stall',
      chapter: 'problem',
      title: "One report slows down checkout",
      body: ["A shop uses Postgres for orders. Someone opens a sales chart, and buying becomes slow.", "Postgres stores each row together on a page of 8 KB. That is fast to find one order. But a sum over 50 million rows also reads 30 columns that it does not need. CPU reaches <b>96%</b>."],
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
      title: "Copy events into a column database",
      body: ["Send each change through Kafka into a database that stores <b>columns</b> together, such as <span class=\"term\">ClickHouse</span>. Reports go there, not to Postgres.", "A query reads only the needed columns. Similar values sit together, so they compress about <b>10 times</b> smaller. The chart now takes about <b>110 ms</b>, with almost no load on Postgres."],
      changes: ["+ Kafka → ClickHouse OLAP pipeline","− Analytics queries on Prod OLTP"],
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
      title: "Two databases for two different jobs",
      body: ["Should ClickHouse replace Postgres? No.", "Postgres handles many small reads and updates at once, with safe transactions. It remains the true record. ClickHouse keeps a copy for large questions, over millions to trillions of rows. It mostly adds rows, and you can rebuild it from the source."],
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
      title: "Send rows in groups, not one by one",
      body: ["The shop sends 2,000 single-row inserts each second. ClickHouse answers <code>Too many parts!</code> and rejects writes.", "Each insert creates a new file set on disk, called a <span class=\"term\">data part</span>. So collect <b>5,000 to 50,000 rows</b> per insert, through Kafka. Or let ClickHouse collect them for 1 or 2 seconds."],
      callout: {
        kind: 'warn',
        text: "Never insert once for each web request.",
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
      title: "Sort by the field that you always filter",
      body: ["Each shop owner sees only their own data. How does the database skip the rest?", "ClickHouse sorts rows by a key. It notes one mark per <b>8,192 rows</b>, so the index stays very small. This is a <span class=\"term\">sparse index</span>. Put the field that you always filter first: <code>ORDER BY (tenant_id, toDate(ts), country)</code>."],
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
      title: "Apply updates by merging files",
      body: ["ClickHouse merges its sorted files in the background. Its table type is called <span class=\"term\">MergeTree</span>. But what if an order changes?", "Use <code>ReplacingMergeTree(version, is_deleted)</code>. Set the version to the log position from the source. A newer row replaces the older one, and deletes work too. Add <code>FINAL</code> to queries to see the correct result."],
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
      title: "Prepare the totals in advance",
      body: ["A chart that adds up raw rows at each view repeats the same work.", "A <span class=\"term\">materialized view</span> updates totals when rows arrive. The chart reads small ready rows in about <b>22 ms</b>. But it counts every inserted row, so an updated order counts twice. Feed it rows that are only added. For changing rows, send correction rows instead."],
      changes: ["+ Incremental hourly/daily rollup MV"],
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
      title: "Estimate unique users with little memory",
      body: ["How many different users visited? An exact count over 10 billion events keeps every id in memory, tens of GB.", "<span class=\"term\">HyperLogLog</span> estimates the count. In Redis it uses about <b>12 KB</b>, with an error of about 0.81%. ClickHouse uses up to about 96 KB. You can merge results from hours into days."],
      callout: {
        kind: 'tip',
        text: "Use exact counts for bills.",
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
      title: "Limit what one query may use",
      body: ["A user groups results by request id. That makes 100 million groups in memory, and the server runs out.", "Give each customer limits, such as <code>max_execution_time=5s</code> and <code>max_memory_usage</code>. Keep popular results for 30 seconds in a Redis cache. Send large one-off questions to a separate copy of the database."],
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
      title: "Keep new data fast and old data cheap",
      body: ["Most chart views, 95%, read only the last 7 to 30 days.", "So keep recent data on fast <b>SSD</b> disks. Move older data automatically to <b>object storage</b>, cheap file storage such as S3, which costs about 10 times less. The queries stay the same."],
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
      title: "Use a small tool for small data",
      body: ["For data under 100 GB, a server cluster is too much. <span class=\"term\">DuckDB</span> runs inside your own program and reads column files in milliseconds.", "Another problem: two charts calculate revenue differently. Define each number, such as <code>net_revenue</code>, once in code. This shared list is a <b>semantic layer</b>. Charts and notebooks then agree."],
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
      title: "Remember this",
      body: ["<ul><li><b>Split the work.</b> Postgres takes orders, and a column database answers large questions.</li><li><b>Prepare for speed.</b> Insert in groups, sort by your filter, and keep ready totals.</li><li><b>Agree on numbers.</b> Define each metric once and use it everywhere.</li></ul>", "Use this when reports scan millions of rows. For small data, DuckDB or your normal database is enough."],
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
