// Single source of truth for all 24 module cheatsheets + 9 cross-course sheets.

const card = (title, blocks, see, span) => ({
  title,
  blocks,
  ...(see ? { see } : {}),
  ...(span ? { span } : {}),
});

const moduleSheet = (id, title, summary, sections) => ({
  id,
  module: id,
  title,
  summary,
  sections,
});

const crossSheet = (id, title, icon, summary, sections) => ({
  id,
  title,
  icon,
  summary,
  sections,
});

export const EXTRA_CHEATSHEET_INDEX = [
  // 24 Module Cheatsheets (exact SYLLABUS_MODULES order & IDs)
  { id: 'foundations', module: 'foundations', about: 'Request hops, p99 tails, Little’s Law, napkin math and hardware latency.' },
  { id: 'os-concurrency', module: 'os-concurrency', about: 'Processes/coroutines, locks & CAS, epoll/io_uring, virtual memory and zero-copy I/O.' },
  { id: 'networking', module: 'networking', about: 'TCP/UDP, BBR, DNS/TLS 1.3, HTTP/2 & QUIC, gRPC/SSE/WS and Anycast BGP.' },
  { id: 'oop-design', module: 'oop-design', about: 'HLD vs LLD, deep modules, SOLID, DDD aggregates and safe legacy refactoring.' },
  { id: 'lld-patterns', module: 'lld-patterns', about: 'Core GoF patterns, Strategy/State, Parking Lot, Elevator, LRU/LFU and Splitwise.' },
  { id: 'db-internals', module: 'db-internals', about: 'SQL/NoSQL, B+Tree vs LSM, Skip List, Bloom/Cuckoo, EXPLAIN, MVCC and VACUUM.' },
  { id: 'scaling', module: 'scaling', about: 'Scale up/out, load balancing, statelessness, caching failures and CDNs.' },
  { id: 'distributed-data', module: 'distributed-data', about: 'Replication, sharding, hot keys, consistent hashing, IDs, CAP and Raft.' },
  { id: 'communication', module: 'communication', about: 'REST/GraphQL/gRPC, queues, pub/sub & outbox, real-time push and object storage.' },
  { id: 'architecture', module: 'architecture', about: 'Monolith vs services, discovery/mesh, sagas, cells, rate limits and resilience.' },
  { id: 'cloud-delivery', module: 'cloud-delivery', about: 'Test pyramid, CI/CD, canaries, Docker/K8s, VPC/PrivateLink and Terraform IaC.' },
  { id: 'sre-economics', module: 'sre-economics', about: 'OTel pillars, label cardinality, SLO burn rates, postmortems and cloud FinOps.' },
  { id: 'security', module: 'security', about: 'Auth/passkeys, RBAC/ReBAC/BOLA, envelope KMS, OWASP Web/API and supply chain.' },
  { id: 'client-systems', module: 'client-systems', about: 'Browser pipeline, Web Vitals, RSC/state, mobile radio and CRDT local-first sync.' },
  { id: 'data-eng', module: 'data-eng', about: 'Batch/stream, WAL CDC, Iceberg lakehouse, DAGs, ClickHouse OLAP and PII vaults.' },
  { id: 'ai-infra', module: 'ai-infra', about: 'Tokens, KV cache, PagedAttention, RadixAttention, routing FinOps and LoRA/DPO/GRPO.' },
  { id: 'ai-apps', module: 'ai-apps', about: 'Context engineering, structured JSON, HNSW RAG, BM25+RRF, rerank and voice AI.' },
  { id: 'ai-agents', module: 'ai-agents', about: 'Workflows vs agents, MCP, evals (pass@k/pass^k), LLM guardrails and feature stores.' },
  { id: 'integrations', module: 'integrations', about: 'ACL adapters, HMAC webhooks, SSO/SAML/SCIM, RLS multi-tenancy and migrations.' },
  { id: 'fde', module: 'fde', about: 'Discovery, Day-3 slice, hardening, SOC 2 trust packs, air-gap and platformizing.' },
  { id: 'cases-core', module: 'cases-core', about: 'URL shortener, rate limiter, autocomplete, web crawler, notifications and feed.' },
  { id: 'cases-media', module: 'cases-media', about: 'Instagram, chat, Dropbox CDC, YouTube ABR, collab docs and a team wiki.' },
  { id: 'cases-enterprise', module: 'cases-enterprise', about: 'Payments ledger, flash-sale ticketing, fraud, observability, sync hub and AI copilot.' },
  { id: 'cases-operate', module: 'cases-operate', about: 'Friends and cars on a map, surge prices, trip tracking, metrics and machine health.' },
  { id: 'ai-era', module: 'ai-era', about: '5-step debugging, spec-driven AI, AI-PR red flags, RFCs/ADRs and judgment.' },

  // 9 Cross-Course Cheatsheets
  { id: 'numbers', title: 'Numbers to know', icon: 'sigma', about: 'CPU/RAM/NVMe, GPU HBM/PCIe, network RTT, token speeds, sizing math and nines.' },
  { id: 'pick', title: 'Which one do I pick?', icon: 'split', about: 'Deciding questions for stores, messaging, protocols, RAG vs FT, workflows vs agents and CRDTs.' },
  { id: 'failures', title: 'Failure modes', icon: 'siren', about: 'Symptom, cause and fix: stampede, retry storm, split brain, KV OOM, context rot and injection.' },
  { id: 'interview', title: 'Design interview', icon: 'clipboard', about: '45-minute System Design rubric, pacing, brief clues and trade-offs worth naming.' },
  { id: 'sde-roadmap', title: 'SDE 1–3, Staff & FDE Guide', icon: 'rocket', about: 'Level bars across OOP/LLD, HLD, AI/GenAI, evals, FDE execution and debugging.' },
  { id: 'ai-eng-playbook', title: 'AI & GenAI Playbook', icon: 'sparkles', about: 'Serving physics, context engineering, hybrid RAG, MCP agents, evals, tuning and voice.' },
  { id: 'data-structures-in-systems', title: 'Data Structures in Systems', icon: 'layers', about: 'System problem → data structure → exact lesson & step across all modules.' },
  { id: 'security-owasp-checklist', title: 'Security & OWASP Matrix', icon: 'shield', about: 'Web, API, LLM, agentic and supply-chain threats with concrete controls.' },
  { id: 'ai-era-engineer-checklist', title: 'AI-Era Engineer Checklist', icon: 'target', about: 'First-principles debugging, spec-driven AI, PR red flags, RFC/ADR template and doors.' },
];

export const EXTRA_CHEATSHEETS = {
  // ==================== 24 MODULE CHEATSHEETS ====================

  foundations: moduleSheet(
    'foundations', 'First Principles & Performance',
    'Where request time goes, how queues bend latency at high utilization, hardware latency cliffs, and fast napkin math.',
    [
      {
        kind: 'path', title: 'Six-step estimate', note: 'Aim for order of magnitude, not digits.',
        steps: [
          { title: 'Daily volume', text: 'DAU × actions per user.', see: 'napkin-math/3' },
          { title: 'Avg QPS', text: 'Divide by 86,400 (≈ 100,000 s).', see: 'napkin-math/2' },
          { title: 'Peak QPS', text: 'Multiply avg by 2–3×.', see: 'napkin-math/4' },
          { title: 'In-flight', text: 'Throughput × latency (Little’s Law).', see: 'napkin-math/5' },
          { title: 'Storage', text: 'Items/day × size × 365 × 3 copies.', see: 'napkin-math/6' },
          { title: 'Egress & RAM', text: 'Views × bytes; hot set in memory.', see: 'napkin-math/7' },
        ],
      },
      {
        title: 'Requests, tails & hardware', lesson: 'request-lifecycle', icon: 'route', tone: 'blue',
        cards: [
          card('155 ms Page Load', [{ kv: [['DNS lookup', '20 ms (TTL cached)'], ['TCP + TLS handshake', '60 ms (2 RTT)'], ['Req + server + DB', '55 ms (15 ms DB)'], ['HTML download', '20 ms'], ['Network wait share', '~130 of 155 ms']] }, { tip: 'Measure every hop first: one 400 ms query beats shaving 10 ms off TLS.' }], ['request-lifecycle/8', 'request-lifecycle/10']),
          card('Tail Latency & Fan-Out', [{ kv: [['70% → 96% busy', 'p99 jumps 7×'], ['30 reqs/page', '1 in 4 hits p99'], ['100 parallel calls', '63% wait on p99'], ['Mitigation', 'hedged reqs at p95']] }, { p: 'Size peak capacity at <b>60–70% busy</b>. Batching boosts throughput (100 rows → 25×) at the cost of wait delay.' }], ['latency-throughput/3', 'latency-throughput/8', 'latency-throughput/9']),
          card('Hardware Physics', [{ kv: [['L1 / L2 / L3 cache', '1 / 4 / 12 ns'], ['DRAM / NVMe SSD', '100 ns / 100 µs'], ['HDD seek', '10 ms (150 IOPS)'], ['10GbE / 100GbE', '1.1 / 11 GB/s'], ['PCIe Gen5 x16', '~64 GB/s'], ['GPU HBM3e', '3–8 TB/s']] }], ['hardware-numbers/2', 'hardware-numbers/4', 'hardware-numbers/6', 'hardware-numbers/8']),
        ],
      },
      {
        kind: 'numbers', title: 'Numbers to keep handy',
        items: [
          { n: '1 ns → 100 ns', text: 'L1 cache vs DRAM stall' },
          { n: '100 µs', text: 'NVMe SSD random read' },
          { n: '5 ms / 1,000 km', text: 'Light in fiber (one way)' },
          { n: '3–8 TB/s', text: 'GPU HBM3e vs 64 GB/s PCIe' },
          { n: '≈ 100,000 s', text: 'In one day (86,400)' },
          { n: '1M / day ≈ 12/s', text: 'Fast QPS rule of thumb' },
          { n: '2–3×', text: 'Peak over daily average' },
          { n: '60–70%', text: 'Safe peak utilization' },
        ],
      },
      {
        kind: 'lookup', title: 'Symptom → fix',
        table: {
          head: ['You see', 'Likely cause', 'Reach for'],
          rows: [
            ['Slow page, idle server', 'RTTs or one slow query', 'Trace hops, fix biggest first', { see: 'request-lifecycle/8' }],
            ['Latency spikes, flat throughput', 'Utilization near 100%', 'Add capacity or cut per-req work', { see: 'latency-throughput/3' }],
            ['Pool runs dry during slowdown', 'In-flight = QPS × latency', 'Cap timeouts; apply Little’s Law', { see: 'napkin-math/5' }],
            ['GPU starves on weights/KV', 'PCIe 50–100× slower than HBM', 'Keep hot tensors resident in HBM', { see: 'hardware-numbers/8' }],
          ],
        },
      },
    ],
  ),

  'os-concurrency': moduleSheet(
    'os-concurrency', 'OS, Memory & Concurrency',
    'How processes, locks, event loops, virtual memory and kernel I/O paths govern backend throughput and tail latency.',
    [
      {
        title: 'Execution, locks & async I/O', lesson: 'os-processes-threads', icon: 'cpu', tone: 'blue',
        cards: [
          card("CPU scheduling & limits", [{"list":["Linux load counts runnable and uninterruptible threads.","CPU limit = quota per 100 ms period (default).","Low CPU with slow p99: check <b>nr_throttled</b>.","I/O pool start: cores × (1 + wait ÷ compute)."]}], ["os-cpu-scheduling/6","os-cpu-scheduling/9","os-cpu-scheduling/11"]),
          card('Process vs Thread vs Green', [{ table: { head: ['', 'Process', 'OS Thread', 'Goroutine'], rows: [['Memory', 'Isolated', 'Shared heap', 'Shared heap'], ['Stack', 'MBs', '~1–8 MB', '~2 KB'], ['Switch', 'Expensive (TLB)', 'Kernel trap', 'User-space']] } }], ['os-processes-threads/3', 'os-processes-threads/8']),
          card('Locks, Deadlocks & CAS', [{ list: ['<b>4 Coffman rules:</b> mutual excl., hold-and-wait, no preempt, circular wait.', 'Break cycles with <b>strict global lock order</b>.', 'Never do network or disk I/O while holding a mutex.', 'Use <b>CAS atomics</b> for hot counters; watch the ABA problem.'] }], ['os-locks-deadlocks/2', 'os-locks-deadlocks/4', 'os-locks-deadlocks/9']),
          card('epoll & io_uring', [{ list: ['<code>select/poll</code> scan O(n) FDs; <code>epoll</code> returns only ready ones.', '<b>Edge-triggered</b> drains until <code>EAGAIN</code>.', 'Never block the loop with CPU work — offload to worker pool.', '<b>io_uring</b> uses submission/completion ring buffers to skip syscalls.'] }], ['os-event-loop-async/4', 'os-event-loop-async/7', 'os-event-loop-async/9']),
        ],
      },
      {
        title: 'Memory & disk I/O', lesson: 'os-virtual-memory', icon: 'layers', tone: 'orange',
        cards: [
          card('Virtual Memory & CoW', [{ list: ['<b>Cache lines (64 B):</b> adjacent core writes cause <b>false sharing</b>.', '<b>TLB</b> caches page-table translations (use hugepages for big heaps).', '<b>Redis fork()</b> relies on copy-on-write; watch peak 2× RAM.', '<b>OOM killer</b> terminates processes when RSS spikes without limits.'] }], ['os-virtual-memory/4', 'os-virtual-memory/7', 'os-virtual-memory/9', 'os-virtual-memory/11']),
          card('Page Cache & Zero-Copy', [{ list: ['Standard read→send makes <b>4 copies</b> across kernel/user space.', '<code>sendfile()</code> / <code>splice()</code> + kTLS bypass user buffers.', '<b>O_DIRECT</b> skips double-caching (databases manage own buffer pool).', '<b>Ring buffers</b> power io_uring queues and low-latency logs.'] }], ['os-filesystems-io/3', 'os-filesystems-io/4', 'os-filesystems-io/9', 'os-filesystems-io/10'], 2),
        ],
      },
    ],
  ),

  networking: moduleSheet(
    'networking', 'Networking & Protocols',
    'Transport reliability, DNS/TLS chains, HTTP evolution, streaming RPCs, and edge routing with L4/L7 and Anycast BGP.',
    [
      {
        title: 'Transport, TLS & HTTP', lesson: 'net-tcp-udp', icon: 'globe', tone: 'blue',
        cards: [
          card("IP, CIDR & NAT", [{"list":["IPv4 block size: <b>2^(32 − prefix)</b>.","Private: 10/8, 172.16/12, 192.168/16.","The longest matching route wins.","NAT ports to one destination can run out."]}], ["net-ip-nat/4","net-ip-nat/6","net-ip-nat/8"]),
          card('TCP vs UDP & Congestion', [{ list: ['<b>TCP:</b> 3-way handshake, ordered retries, sliding window (BDP).', '<b>CUBIC</b> reacts to packet loss; <b>BBR</b> tracks bottleneck bandwidth/RTT.', '<b>Bufferbloat:</b> oversized queues inflate latency without drops.', '<b>SYN cookies</b> blunt SYN floods without allocating state.'] }], ['net-tcp-udp/1', 'net-tcp-udp/6', 'net-tcp-udp/8', 'net-tcp-udp/11']),
          card('DNS & TLS 1.3', [{ list: ['DNS caches respect <b>TTL</b> (and negative TTLs for NXDOMAIN).', '<b>TLS 1.3:</b> 1-RTT full handshake (vs 2-RTT in 1.2) + forward secrecy.', '<b>0-RTT resume</b> cuts latency but is replayable (idempotent reads only).', '<b>mTLS</b> verifies both client and server certificates inside clusters.'] }], ['net-dns-tls/4', 'net-dns-tls/9', 'net-dns-tls/11']),
          card('HTTP/1.1 → H2 → H3', [{ list: ['<b>H1.1:</b> text headers, ~6 conns/host, HoL blocking.', '<b>H2:</b> binary multiplexed streams + HPACK, still blocked by TCP loss.', '<b>H3 (QUIC/UDP):</b> per-stream recovery, 0-RTT, connection migration (Wi-Fi↔5G).'] }], ['net-http-evolution/6', 'net-http-evolution/8', 'net-http-evolution/9', 'net-http-evolution/11']),
        ],
      },
      {
        title: 'Streaming & edge proxies', lesson: 'net-ws-grpc-sse', icon: 'network', tone: 'green',
        cards: [
          card('REST vs gRPC vs SSE vs WS', [{ table: { head: ['Protocol', 'Direction', 'Best for'], rows: [['<b>REST</b>', 'Req/Res', 'Public APIs, CDN caching'], ['<b>gRPC</b>', '4 modes', 'Internal services (Protobuf)'], ['<b>SSE</b>', 'Server → Client', 'LLM tokens, live feeds'], ['<b>WebSocket</b>', 'Full duplex', 'Chat, multiplayer, docs'], ['<b>WebRTC</b>', 'P2P UDP', 'Voice/video real-time']] } }], ['net-ws-grpc-sse/3', 'net-ws-grpc-sse/8', 'net-ws-grpc-sse/11']),
          card('L4/L7, Radix Trie & Anycast', [{ list: ['<b>Two-tier LB:</b> L4 (DSR/Maglev) spreads raw packets → L7 (Envoy) routes by path/header/JWT.', '<b>Radix / Patricia Trie</b> does longest-prefix IP and HTTP route matching.', '<b>Anycast BGP:</b> 1 IP announced globally pulls traffic to nearest PoP & absorbs DDoS.'] }], ['net-l4-l7-bgp/4', 'net-l4-l7-bgp/6', 'net-l4-l7-bgp/7', 'net-l4-l7-bgp/9'], 2),
        ],
      },
    ],
  ),

  'oop-design': moduleSheet(
    'oop-design', 'OOP & Clean Design Principles',
    'Zoom cleanly between HLD and LLD, hide complexity inside deep modules, model real invariants, and refactor legacy safely.',
    [
      {
        title: 'Architecture & modularity', lesson: 'deep-modules', icon: 'component', tone: 'amber',
        cards: [
          card('HLD vs LLD Zoom', [{ table: { head: ['', 'HLD', 'LLD'], rows: [['Scope', 'Whole system', 'One component'], ['Units', 'Services, DBs, queues', 'Classes, schemas, state'], ['Contract', 'APIs & event schemas', 'Method signatures & invariants']] } }, { tip: 'Define API contracts at the seam so teams can refactor internals independently.' }], ['hld-lld/1', 'hld-lld/5', 'hld-lld/9']),
          card('Deep Modules', [{ list: ['<b>Deep module:</b> tiny interface hiding huge implementation.', '<b>Shallow trap:</b> pass-through wrappers adding zero leverage.', '<b>Pull complexity down</b> into libraries, not callers.', '<b>Define errors out</b> of existence where semantics allow.'] }], ['deep-modules/3', 'deep-modules/5', 'deep-modules/6']),
          card('SOLID Quick Card', [{ list: ['<b>S</b>RP: one actor/reason to change.', '<b>O</b>CP: extend via new impls, not edits.', '<b>L</b>SP: subtypes honor base contracts.', '<b>I</b>SP: lean, role-specific interfaces.', '<b>D</b>IP: depend on abstractions (hexagonal ports).'] }], ['lld-solid/2', 'lld-solid/9']),
        ],
      },
      {
        title: 'Domain modeling & legacy code', lesson: 'domain-modeling', icon: 'boxes', tone: 'violet',
        cards: [
          card('DDD Essentials', [{ list: ['Avoid <b>anemic models</b> — put invariant checks inside the object.', '<b>Entity</b> has identity; <b>Value Object</b> is immutable equality.', '<b>Aggregate:</b> small consistency boundary; reference others <b>by ID</b>.', '<b>Bounded Contexts</b> protect meanings with an ACL translator.'] }], ['domain-modeling/3', 'domain-modeling/6', 'domain-modeling/7', 'domain-modeling/11']),
          card('Safe Legacy Refactoring', [{ steps: ['Write <b>characterization tests</b> to lock current behavior.', 'Find <b>seams</b> to isolate dependencies without rewriting.', 'Prefer <b>Sprout / Wrap</b> methods over editing gnarly code.', 'Migrate big subsystems via <b>Strangler Fig</b> + small commits.'] }], ['refactoring-legacy/4', 'refactoring-legacy/5', 'refactoring-legacy/6', 'refactoring-legacy/9'], 2),
        ],
      },
    ],
  ),

  'lld-patterns': moduleSheet(
    'lld-patterns', 'Design Patterns & LLD Classics',
    'Compose objects cleanly, kill brittle if/else chains, and ace machine-coding designs with thread safety and clear invariants.',
    [
      {
        title: 'Core patterns', lesson: 'lld-patterns-core', icon: 'puzzle', tone: 'blue',
        cards: [
          card('Creational & Structural', [{ kv: [['Factory', 'hide concrete class choice'], ['Builder', 'readable optional config'], ['Adapter', 'translate 3rd-party SDK'], ['Decorator', 'stack behavior dynamically'], ['Facade / Proxy', 'simplify API / guard access']] }, { warn: 'Skip patterns until repetition hurts (Rule of Three).' }], ['lld-patterns-core/2', 'lld-patterns-core/5', 'lld-patterns-core/10', 'lld-patterns-core/11']),
          card('Strategy vs State vs Observer', [{ kv: [['Strategy', 'caller picks swappable algo'], ['State', 'object changes own transitions'], ['Observer', '1→N event subscribers (mind leaks)'], ['Command', 'queue/undo actions as objects'], ['Chain of Resp.', 'ordered middleware pipeline']] }], ['lld-state-strategy/2', 'lld-state-strategy/3', 'lld-state-strategy/8', 'lld-state-strategy/10']),
        ],
      },
      {
        title: 'Classic machine-coding blueprints', lesson: 'lld-parking-lot', icon: 'code', tone: 'green',
        cards: [
          card('Parking Lot', [{ list: ['<code>Lot → Floor → Spot</code> + typed <code>Vehicle</code>/<code>SpotSize</code> enums.', 'Pluggable <code>AllocationStrategy</code> (nearest via min-heap) & <code>PricingStrategy</code>.', 'Lock per spot/floor to avoid double-assign at parallel gates.'] }], ['lld-parking-lot/2', 'lld-parking-lot/5', 'lld-parking-lot/8']),
          card('Elevator Controller', [{ list: ['Explicit car states: <code>IDLE / MOVING_UP / MOVING_DOWN / DOOR_OPEN</code>.', '<b>Dual heaps</b> (min-heap up, max-heap down) run LOOK sweep in O(log n).', 'Prevent starvation with aging / direction bounds + emergency bypass.'] }], ['lld-elevator/3', 'lld-elevator/5', 'lld-elevator/10']),
          card('LRU & LFU Cache', [{ list: ['<b>LRU:</b> HashMap + Doubly Linked List w/ sentinels = O(1) get/put.', '<b>LFU / TinyLFU:</b> freq-bucket lists + Count-Min Sketch admission filter.', 'Guard with sharded locks or RWLock; support lazy + sweep TTL expiry.'] }], ['lld-lru-cache/3', 'lld-lru-cache/6', 'lld-lru-cache/8']),
          card('Splitwise Expense Graph', [{ list: ['<code>SplitStrategy</code> handles equal, exact, percentage splits.', 'Maintain net balance per user; settle via <b>min/max heaps</b> (≤ n−1 transfers).', 'Fewest possible transfers is NP-hard — greedy heap matches practical needs.'] }], ['lld-splitwise/3', 'lld-splitwise/6', 'lld-splitwise/8']),
        ],
      },
    ],
  ),

  'db-internals': moduleSheet(
    'db-internals', 'Relational & Database Internals',
    'Storage structures on disk, query planner choices, MVCC concurrency anomalies, and vacuuming bloat before production stalls.',
    [
      {
        title: 'Models, indexes & engines', lesson: 'db-btree-lsm', icon: 'database', tone: 'blue',
        cards: [
          card("Data modeling", [{"list":["Many-to-many needs a join table.","3NF: each fact in one place.","Index for the frequent queries.","Schema change: expand, backfill, contract."]}], ["data-modeling/5","data-modeling/7","data-modeling/11"]),
          card('SQL vs Doc vs KV', [{ table: { head: ['Store', 'Strength', 'Fit'], rows: [['<b>Relational</b>', 'Joins + ACID TX', 'Orders, ledgers, default'], ['<b>Document</b>', 'Flexible whole blob', 'Catalogs, CMS'], ['<b>Key-Value</b>', '1 ms point lookup', 'Sessions, flags, carts']] } }, { warn: 'Picking NoSQL without real write-scale need rebuilds joins & TX by hand.' }], ['sql-nosql/6', 'sql-nosql/7']),
          card('B+Tree vs LSM-Tree', [{ table: { head: ['', 'B+Tree', 'LSM-Tree'], rows: [['Write', 'In-place page + WAL', 'Seq WAL + Skip List Mem'], ['Read', '3–4 page hops (8–16 KB)', 'SSTables + Bloom/Cuckoo'], ['Keys', 'Use UUID v7 (no random splits)', 'High write ingest'], ['Engines', 'Postgres, MySQL', 'RocksDB, Cassandra']] } }], ['db-btree-lsm/2', 'db-btree-lsm/4', 'db-btree-lsm/6', 'db-btree-lsm/8']),
          card('Indexes & EXPLAIN Rules', [{ list: ['Composite order: <b>Equality → Sort → Range (E-S-R)</b>.', 'Add <code>INCLUDE(...)</code> for Index-Only covering scans.', '<code>LIKE \'%x\'</code>, column funcs, stale stats kill seeks.', 'Joins: <b>Nested Loop</b> (small), <b>Hash Join</b> (unsorted), <b>Merge Join</b> (pre-sorted).'] }], ['indexes/6', 'db-query-planner/2', 'db-query-planner/10', 'db-query-planner/11']),
        ],
      },
      {
        title: 'MVCC, locks & vacuum', lesson: 'db-mvcc-isolation', icon: 'lock', tone: 'orange',
        cards: [
          card('Isolation & Anomalies', [{ table: { head: ['Level', 'Stops', 'Still risks'], rows: [['Read Committed', 'Dirty reads', 'Lost update, phantom'], ['Repeatable Read / Snapshot', 'Non-repeatable read', 'Write skew (PG ok w/ SSI)'], ['Serializable (SSI)', 'All anomalies', 'Serialization aborts → retry']] } }, { tip: 'Fixes: <code>SELECT FOR UPDATE</code>, atomic <code>UPDATE … WHERE qty &gt; 0</code>, or <code>version</code> check + UNIQUE constraint.' }], ['db-mvcc-isolation/4', 'db-mvcc-isolation/6', 'db-mvcc-isolation/10', 'db-mvcc-isolation/11'], 2),
          card('Locks, Bloat & VACUUM', [{ list: ['Much Postgres DDL takes <code>ACCESS EXCLUSIVE</code>: use <code>CONCURRENTLY</code> & <code>NOT VALID</code>.', 'Long <b>idle-in-tx</b> blocks autovacuum → dead tuple bloat & <b>tx ID wraparound</b>.', 'Keep transactions short; never hold locks over HTTP calls.'] }], ['db-locks-vacuum/2', 'db-locks-vacuum/3', 'db-locks-vacuum/9', 'db-locks-vacuum/11']),
        ],
      },
    ],
  ),

  scaling: moduleSheet(
    'scaling', 'Scaling & Traffic Flow',
    'Scale cheaply in order: vertical, horizontal, stateless, autoscale, cache, then CDN edge shielding.',
    [
      {
        kind: 'path', title: 'Usual scaling order', note: 'Cheapest leverage first.',
        steps: [
          { title: 'Scale up', text: 'Bigger box, zero code change.', see: 'vertical-horizontal/3' },
          { title: 'Scale out', text: 'Fleet behind a load balancer.', see: 'load-balancing/2' },
          { title: 'Go stateless', text: 'Sessions & files out of RAM/disk.', see: 'stateless/5' },
          { title: 'Autoscale', text: 'Schedule known spikes; keep headroom.', see: 'vertical-horizontal/9' },
          { title: 'Cache', text: 'Hot reads in RAM (~1 ms).', see: 'caching/3' },
          { title: 'CDN edge', text: 'Static/media near users (~10 ms).', see: 'cdn/3' },
        ],
      },
      {
        title: 'Load balancing, state & caching', lesson: 'caching', icon: 'zap', tone: 'green',
        cards: [
          card('LB Algorithms & Stateless', [{ list: ['<b>Least connections / EWMA</b> beats round robin for uneven cost.', '<b>Power of 2 choices</b> scales huge pools without global state.', 'Store auth in short-lived signed JWT or Redis; uploads in S3.', 'Skip <b>sticky sessions</b> — they break autoscaling and failover.'] }], ['load-balancing/5', 'stateless/3', 'stateless/5', 'stateless/7']),
          card('Caching & Failure Fixes', [{ table: { head: ['Failure', 'Fix'], rows: [['<b>Stampede</b> (hot expire)', 'Single-flight lock + TTL jitter'], ['<b>Penetration</b> (missing)', 'Negative cache + Bloom filter'], ['<b>Stale value</b>', 'Invalidate on write (delete, don’t set) + TTL'], ['<b>Private leak</b>', '<code>Cache-Control: private / no-store</code>']] } }], ['caching/6', 'caching/8', 'caching/10', 'cdn/8']),
          card('CDN & Origin Shield', [{ list: ['Use <b>content-hashed filenames</b> (<code>app.3f9a.js</code>) + 1 yr TTL.', 'Keep HTML uncached/short so it points to latest hashes.', 'Add an <b>origin shield</b> so 200 cold edges collapse to 1 origin fetch.'] }], ['cdn/6', 'cdn/9']),
        ],
      },
    ],
  ),

  'distributed-data': moduleSheet(
    'distributed-data', 'Distributed Data & Coordination',
    'Replicate for reads and durability, shard for write scale, distribute IDs cleanly, and respect CAP, quorums and fencing.',
    [
      {
        title: 'Replication, sharding & IDs', lesson: 'sharding', icon: 'component', tone: 'violet',
        cards: [
          card('Replication Rules', [{ kv: [['Async replica', 'fast writes, lag & data-loss window'], ['1 Sync + Async', 'zero confirmed loss, fast tail'], ['Read-your-writes', 'pin writer to leader briefly'], ['Replicas ≠ backup', 'need snapshots + WAL PITR']] }], ['replication/4', 'replication/5', 'replication/9']),
          card('Sharding & Hot Keys', [{ list: ['<b>Range shard:</b> good scans, hot right tail.', '<b>Hash shard:</b> even spread, scatter-gather for non-key queries.', '<b>Read-hot:</b> cache in front. <b>Write-hot:</b> salt key <code>id#{0..7}</code>.', '<b>Consistent hashing</b> + vnodes moves only <b>1/N</b> keys on resize.'] }], ['sharding/3', 'sharding/5', 'sharding/8', 'consistent-hashing/4', 'consistent-hashing/7']),
          card('Unique ID Picker', [{ table: { head: ['ID', 'Bits / Sort', 'Notes'], rows: [['DB Serial', '64 · yes', 'Breaks when sharded'], ['UUID v4', '128 · no', 'Random ids; fragments B-Tree'], ['UUID v7', '128 · yes', 'Zero coord; right-edge insert'], ['Snowflake', '64 · yes', '41t+10m+12s; guard clock drift']] } }], ['unique-ids/6', 'unique-ids/7', 'unique-ids/8', 'unique-ids/11']),
        ],
      },
      {
        title: 'CAP, quorums & consensus', lesson: 'consensus', icon: 'flag', tone: 'blue',
        cards: [
          card('CAP & Quorum Math', [{ kv: [['CP (refuse)', 'payments, stock, locks'], ['AP (answer stale)', 'likes, views, feeds'], ['Quorum overlap', 'W + R &gt; N (e.g., 2+2 &gt; 3)'], ['Clocks lie', 'use logical/HLC, not wall time']] }], ['cap/3', 'cap/6', 'cap/8', 'cap/9']),
          card('Raft & Fencing Tokens', [{ list: ['Timeout ≠ dead. Only a <b>majority</b> (2/3, 3/5) elects or commits.', '<b>Odd node counts:</b> 4 nodes buy zero fault tolerance over 3.', 'GC-paused old leaders become <b>zombies</b> — reject stale writes using monotonic <b>fencing tokens</b> checked by storage.'] }], ['consensus/3', 'consensus/7', 'consensus/8', 'consensus/9'], 2),
        ],
      },
    ],
  ),

  communication: moduleSheet(
    'communication', 'APIs, Events & Async Systems',
    'Pick the lightest communication primitive: sync API, work queue, pub/sub log, server push, or direct-to-object-store upload.',
    [
      {
        title: 'APIs, queues & pub/sub', lesson: 'apis', icon: 'inbox', tone: 'orange',
        cards: [
          card('API Style & Pagination', [{ list: ['<b>REST:</b> public CRUD + HTTP caching. <b>GraphQL:</b> flexible screens (cap depth!). <b>gRPC:</b> typed internal RPC.', 'Prefer <b>cursor paging</b> over <code>OFFSET 40000</code> to avoid deep scans.', 'Keep API changes additive; version breaking ones (<code>/v2</code>).'] }], ['apis/5', 'apis/7', 'apis/8', 'apis/9']),
          card('Work Queues', [{ list: ['Hide job until <b>ack</b> → at-least-once delivery → <b>idempotent workers</b>.', 'Send repeated failures (≈3 tries) to a <b>DLQ</b> and alert on depth.', 'Partition by entity key for per-key order; alert on <b>oldest job age</b>.'] }], ['queues/6', 'queues/7', 'queues/8', 'queues/10']),
          card('Pub/Sub & Outbox', [{ list: ['<b>Queue</b> = 1 worker does work. <b>Topic/Log</b> = every subscriber reacts.', 'Kafka retains history for rewind & replay.', '<b>Transactional outbox:</b> write row + event in 1 DB TX, relay async — kills dual-write loss.'] }], ['pubsub/4', 'pubsub/8', 'pubsub/9']),
        ],
      },
      {
        title: 'Real-time & object storage', lesson: 'files', icon: 'radio', tone: 'green',
        cards: [
          card('Real-Time Delivery', [{ kv: [['Polling', 'simple, wastes QPS at scale'], ['SSE', '1-way HTTP stream, auto-reconnect'], ['WebSocket', '2-way stateful + pub/sub relay'], ['Offline rule', 'store first → sync from cursor']] }], ['realtime/3', 'realtime/5', 'realtime/7', 'realtime/8']),
          card('Files & Presigned Media', [{ steps: ['DB row marked <code>pending</code>; return short-lived <b>presigned S3 URL</b>.', 'Client uploads <b>multipart</b> straight to private bucket.', 'Storage event triggers malware scan, EXIF strip & transcode.', 'Serve via CDN + versioned keys (signed URLs for private files).'] }], ['files/5', 'files/6', 'files/8', 'files/12'], 2),
        ],
      },
    ],
  ),

  architecture: moduleSheet(
    'architecture', 'Distributed Arch & Resilience',
    'Start modular, isolate faults with cells and bulkheads, orchestrate long flows with sagas, and bound traffic before collapse.',
    [
      {
        title: 'Boundaries & sagas', lesson: 'microservices', icon: 'puzzle', tone: 'blue',
        cards: [
          card('Monolith → Services', [{ list: ['Default to a <b>modular monolith</b>; split for team independence.', 'Avoid the <b>distributed monolith</b> (shared DB, lockstep deploys).', 'Use local read copies fed by events to kill cross-service N+1.', 'Migrate incrementally with <b>Strangler Fig</b> + contract tests.'] }], ['microservices/6', 'microservices/8', 'microservices/10', 'microservices/11']),
          card('Discovery, Mesh & Gateway', [{ list: ['Registry heartbeats drop dead nodes; keep DNS TTLs short.', 'Separate <b>liveness</b> vs <b>readiness</b> + slow start + graceful drain.', '<b>Gateway</b> handles edge auth/TLS/limits; <b>sidecar mesh</b> adds mTLS/retries at +2 hops.'] }], ['service-discovery/3', 'service-discovery/8', 'service-discovery/11', 'service-discovery/12']),
          card('Sagas > 2PC', [{ list: ['2PC holds locks across services and blocks on coordinator crash.', '<b>Saga:</b> commit each step locally; run <b>compensations</b> in reverse on failure.', 'Put highest-fail step first, hardest-to-undo (charge) last.', 'Timeout = <b>unknown</b>, not failed. Every step must be idempotent.'] }], ['sagas/3', 'sagas/5', 'sagas/7', 'sagas/8', 'sagas/10']),
        ],
      },
      {
        title: 'Resilience & traffic control', lesson: 'timeouts-retries', icon: 'heartPulse', tone: 'green',
        cards: [
          card('Redundancy, Cells & RTO/RPO', [{ list: ['Spread across AZs; one bad config can still kill all replicas.', '<b>Cell architecture</b> + <b>shuffle sharding</b> shrinks blast radius exponentially.', '<b>Static stability:</b> data plane keeps serving even if control plane dies.', 'Know <b>RTO</b> (downtime) vs <b>RPO</b> (max lost data); rehearse game days.'] }], ['redundancy/5', 'redundancy/6', 'redundancy/7', 'redundancy/10', 'redundancy/11']),
          card('Rate Limits & Backpressure', [{ list: ['<b>Token bucket</b> allows bursts; <b>leaky bucket</b> smooths outflow.', 'Use shared <b>Redis Lua</b> (or L1 sync) so N gateways share 1 budget.', 'Adaptive AIMD + <b>load shedding</b> protects checkout/login over recs.', 'Decide <b>fail-open vs fail-closed</b> upfront.'] }], ['rate-limiting/4', 'rate-limiting/6', 'rate-limiting/8', 'rate-limiting/11']),
          card('Timeouts, Retries & Bulkheads', [{ list: ['Every outbound call needs a timeout & propagated <b>deadline</b>.', '3 retries × 3 layers = <b>64× storm</b> → use backoff + jitter + 10% retry budget.', '<b>Circuit breaker</b> stops hammering dead deps; probe every ~30 s.', '<b>Bulkheads</b> isolate slow deps into separate thread/conn pools.'] }], ['timeouts-retries/4', 'timeouts-retries/6', 'timeouts-retries/9', 'timeouts-retries/10']),
        ],
      },
    ],
  ),

  'cloud-delivery': moduleSheet(
    'cloud-delivery', 'Cloud & Delivery',
    'Prove safety low on the test pyramid, promote one immutable image, isolate VPC networks, and manage cloud state as code.',
    [
      {
        title: 'Testing, CI/CD & K8s', lesson: 'containers-k8s', icon: 'container', tone: 'blue',
        cards: [
          card('Test Pyramid & CI/CD', [{ kv: [['Unit / Integ / E2E', '2,000 / 200 / 20'], ['Artifact rule', 'build 1 immutable image'], ['Rollout', 'canary 1→5→25→100%'], ['Schema rename', 'expand → backfill → contract'], ['Flags', 'decouple deploy vs release']] }], ['testing/8', 'cicd/4', 'cicd/7', 'cicd/8', 'cicd/9']),
          card('Docker & Kubernetes', [{ list: ['Multi-stage layers + non-root user + pinned image digests.', '<b>Readiness probe</b> gates Service traffic; sloppy <b>liveness</b> probe causes restart storms.', 'Set requests/limits, <b>PDB</b> for drains, and <b>HPA</b> on queue lag/RPS.'] }], ['containers-k8s/4', 'containers-k8s/9', 'containers-k8s/10', 'containers-k8s/11']),
          card('VPC, PrivateLink & Terraform', [{ list: ['Public IP on LB only; apps/DBs in <b>private subnets</b>.', 'Use <b>VPC Endpoints / PrivateLink</b> to dodge NAT costs & public hops.', 'Terraform: remote encrypted state + locking + PR <code>plan</code> + policy gates.'] }], ['cloud-networking/2', 'cloud-networking/3', 'cloud-networking/8', 'iac-environments/5', 'iac-environments/9']),
        ],
      },
    ],
  ),

  'sre-economics': moduleSheet(
    'sre-economics', 'Observability, SRE & Economics',
    'Debug unknowns with structured telemetry, page strictly on user-facing SLO burn, learn without blame, and cut cloud waste.',
    [
      {
        title: 'Telemetry, SLOs & FinOps', lesson: 'observability', icon: 'chartLine', tone: 'blue',
        cards: [
          card('Three Pillars & Cardinality', [{ list: ['<b>RED</b> (Rate, Errors, Duration) for requests; <b>USE</b> for resources.', '<b>Traces</b> tie hops by <code>trace_id</code>; <b>tail-sample</b> 100% errors, 1–5% OK.', '<b>Never</b> put <code>user_id</code> or raw URLs in metric labels — cardinality explodes RAM.', 'Keep high-cardinality fields in structured logs/traces via OTel.'] }], ['observability/4', 'observability/6', 'observability/8', 'observability/9']),
          card('SLOs & Blameless Postmortems', [{ list: ['SLI = user pain; <b>SLO</b> = target; <b>error budget</b> = allowed failures.', 'Page on <b>fast multi-window burn rate</b>, never raw CPU%.', 'Mitigate first (rollback/flag); write blameless timeline + action hierarchy.', 'Test backup restores on a schedule — untested backups rot.'] }], ['slo-incidents/4', 'slo-incidents/5', 'slo-incidents/9', 'blameless-postmortems/7', 'blameless-postmortems/9']),
          card('Cloud FinOps Levers', [{ kv: [['Unit metric', 'cost per 1k reqs / tenant'], ['Hidden taxes', 'cross-AZ egress, NAT, idle LBs'], ['Compute mix', 'commit baseline + Spot bursts'], ['Storage', 'lifecycle cold tiers & dedupe'], ['Shift left', 'estimate PR cost before ship']] }], ['cloud-finops/2', 'cloud-finops/4', 'cloud-finops/6', 'cloud-finops/7', 'cloud-finops/11']),
        ],
      },
    ],
  ),

  security: moduleSheet(
    'security', 'Security, Privacy & Trust',
    'Verify identity strongly, authorize every object by default, wrap keys in KMS, eliminate OWASP holes, and harden the supply chain.',
    [
      {
        title: 'Auth, authz & crypto', lesson: 'authentication', icon: 'shield', tone: 'blue',
        cards: [
          card('Authentication & Sessions', [{ list: ['Hash passwords with salted <b>argon2id</b> (~100 ms/guess, never SHA-256).', 'Cookies: <code>HttpOnly</code>, <code>Secure</code>, <code>SameSite</code>. Short-lived access + revocable refresh.', '<b>Passkeys (WebAuthn)</b> bind signatures to the real domain — stop live phishing.'] }], ['authentication/2', 'authentication/3', 'authentication/9', 'authentication/11']),
          card('Authorization & BOLA', [{ list: ['Check ownership on <b>every</b> query: <code>WHERE id = :id AND org_id = :org</code>.', 'Return <b>404</b> (not 403) to avoid leaking object existence; deny by default.', 'Allow-list writable fields (stops mass assignment). Enforce RLS as second layer.', 'Forward scoped user identity to kill <b>confused deputy</b> leaks.'] }], ['authorization/2', 'authorization/3', 'authorization/4', 'authorization/10']),
          card('Envelope KMS & Secrets', [{ list: ['TLS 1.3 externally, <b>mTLS</b> inside. Automate cert renewal (&lt;90 d).', '<b>Envelope encryption:</b> DEK encrypts data; KMS wraps DEK (cheap rotation).', 'Never commit secrets — revoke immediately on leak, scan in CI.'] }], ['encryption/3', 'encryption/6', 'encryption/7', 'encryption/8']),
        ],
      },
      {
        title: 'OWASP & supply chain', lesson: 'web-api-security', icon: 'keyhole', tone: 'orange',
        cards: [
          card('Web & API Essentials', [{ list: ['Parameterized SQL; strict output encoding + CSP for XSS.', 'Block <b>SSRF</b> to private CIDRs & cloud metadata (<code>169.254.169.254</code> IMDSv2).', 'Cap pagination, body size, GraphQL depth & upload rate (resource limits).'] }], ['web-api-security/3', 'web-api-security/4', 'web-api-security/6', 'web-api-security/9']),
          card('Supply Chain & Zero Trust', [{ list: ['Pin digests + lockfiles; defeat <b>dependency confusion</b> w/ private scopes.', 'Generate <b>SBOM</b>, verify SLSA provenance & Cosign signatures at admission.', 'Use short-lived <b>OIDC workload tokens</b> instead of static CI cloud keys.'] }], ['supply-chain-security/2', 'supply-chain-security/5', 'supply-chain-security/7', 'supply-chain-security/8'], 2),
        ],
      },
    ],
  ),

  'client-systems': moduleSheet(
    'client-systems', 'Web, Frontend & Mobile Systems',
    'Stay inside 16 ms frames, ship minimal JS, respect mobile radio/battery physics, and sync offline state safely with CRDTs.',
    [
      {
        title: 'Web, mobile & local-first', lesson: 'browser-rendering', icon: 'smartphone', tone: 'amber',
        cards: [
          card('Browser Pipeline & Web Vitals', [{ kv: [['Frame budget', '16.6 ms (60 fps)'], ['LCP', 'largest paint (&lt; 2.5 s)'], ['INP', 'interaction delay (&lt; 200 ms)'], ['CLS', 'layout shift (&lt; 0.1)'], ['Trap', 'read+write DOM = layout thrash']] }], ['browser-rendering/3', 'browser-rendering/5', 'browser-rendering/6', 'browser-rendering/8']),
          card('Frontend State & Bundles', [{ list: ['Separate <b>URL state</b>, <b>server cache (SWR/RQ)</b>, and local <b>UI state</b>.', 'Pick SSR / SSG / RSC by freshness & interactivity; watch hydration cost.', 'Route code-split, tree-shake, optimistic UI with rollback on error.'] }], ['frontend-architecture/2', 'frontend-architecture/4', 'frontend-architecture/6', 'frontend-architecture/8']),
          card('Mobile & Local-First Sync', [{ list: ['Coalesce requests to avoid cellular <b>radio tail</b> battery drain.', 'Use a mobile BFF, backward-compat APIs, kill flags & staged rollouts.', '<b>Local-first:</b> local SQLite + write outbox + delta sync.', 'Replace brittle LWW with <b>CRDTs</b> + <b>HLC timestamps</b>; compact logs.'] }], ['mobile-systems/2', 'mobile-systems/7', 'local-first-sync/4', 'local-first-sync/7', 'local-first-sync/8']),
        ],
      },
    ],
  ),

  'data-eng': moduleSheet(
    'data-eng', 'Data Pipelines & Analytics',
    'Stream OLTP changes cleanly via WAL CDC, land ACID Iceberg tables, orchestrate idempotent DAGs, and protect PII from lakes & LLMs.',
    [
      {
        title: 'Streaming, lakehouse & OLAP', lesson: 'cdc-pipelines', icon: 'waves', tone: 'green',
        cards: [
          card('Batch vs Stream & Windows', [{ list: ['<b>Batch</b> = “what happened?” (hours). <b>Stream</b> = “right now” (seconds).', 'Use <b>event time + watermarks</b> for late mobile uploads.', 'Alert on <b>consumer lag</b>; pre-combine & salt skewed keys.'] }], ['batch-stream/4', 'batch-stream/8', 'batch-stream/9', 'batch-stream/10']),
          card('CDC & Medallion Lakehouse', [{ list: ['<b>Debezium WAL tailing</b> captures inserts, updates & deletes w/ low SQL load.', 'Watch Postgres <b>replication slot bloat</b> on stalled consumers.', '<b>Bronze</b> (raw) → <b>Silver</b> (typed Parquet) → <b>Gold</b> (KPIs) on <b>Iceberg/Delta</b>.', 'Compact small files regularly; time-travel for audits & backfills.'] }], ['cdc-pipelines/2', 'cdc-pipelines/7', 'data-lakehouse/2', 'data-lakehouse/6', 'data-lakehouse/11']),
          card('DAGs, Quality & OLAP', [{ list: ['Schedule DAGs via <b>Topological Sort</b>; idempotent partition overwrites.', '<b>Write-Audit-Publish (WAP)</b> gates bad rows before dashboards see them.', '<b>OLAP (ClickHouse):</b> columnar MergeTree, batch inserts, HLL for uniques in kilobytes.'] }], ['pipeline-orchestration/2', 'pipeline-orchestration/9', 'realtime-analytics/6', 'realtime-analytics/8']),
        ],
      },
      {
        title: 'PII & governance', lesson: 'pii-governance', icon: 'eyeOff', tone: 'violet',
        cards: [
          card('PII Vaults, Redaction & GDPR', [{ list: ['Replace raw PII with opaque tokens (<code>usr_tok_</code>) in lakes, logs & BI.', '<b>Crypto-shredding:</b> destroy per-user KMS key to honor right-to-erase across immutable backups.', 'Redact PII <b>before</b> prompts hit third-party LLM APIs; track column lineage.'] }], ['pii-governance/2', 'pii-governance/3', 'pii-governance/8', 'pii-governance/10'], 2),
        ],
      },
    ],
  ),

  'ai-infra': moduleSheet(
    'ai-infra', 'LLM Internals, Serving & Economics',
    'Understand prefill/decode physics, size KV cache VRAM, scale GPUs with PagedAttention & prefix trees, and slash cost per task.',
    [
      {
        title: 'Inference physics & scaling', lesson: 'llm-inference', icon: 'cpu', tone: 'blue',
        cards: [
          card('Prefill vs Decode & KV Formula', [{ kv: [['Prefill (TTFT)', 'compute-bound (parallel)'], ['Decode (ITL/TPOT)', 'HBM memory-BW bound'], ['KV per token', '2 × L × kv_heads × d × B'], ['70B FP16 32k ctx', '320 KB/tok → 10 GB VRAM'], ['GQA / MQA', 'GQA: 8× fewer KV heads; MQA: one']] }], ['llm-inference/2', 'llm-inference/5', 'llm-inference/6', 'llm-inference/7']),
          card('vLLM / SGLang Serving Stack', [{ list: ['<b>Continuous batching</b> swaps slots per token (+ chunked prefill).', '<b>PagedAttention:</b> 16-tok KV blocks drop waste from 60% → &lt;4%.', '<b>RadixAttention:</b> LRU radix tree reuses shared system/RAG prefixes.', '<b>Quantization</b> (FP8/INT4), <b>speculative decoding</b>, <b>prefill/decode disagg</b>.'] }], ['llm-serving-scale/2', 'llm-serving-scale/5', 'llm-serving-scale/6', 'llm-serving-scale/8', 'llm-serving-scale/10']),
          card('Routing FinOps & Tuning', [{ list: ['Output tokens often cost <b>5–6×</b> input; optimize <b>cost per solved task</b>.', 'Route easy prompts → small model, hard → frontier; cache shared prefixes.', '<b>SFT</b> teaches style/format; <b>LoRA/QLoRA</b> cuts VRAM; <b>DPO/GRPO</b> aligns prefs.', 'Prefer RAG for fresh facts; fine-tune only when evals plateau.'] }], ['ai-routing-economics/2', 'ai-routing-economics/4', 'post-training-finetuning/1', 'post-training-finetuning/3', 'post-training-finetuning/7']),
        ],
      },
    ],
  ),

  'ai-apps': moduleSheet(
    'ai-apps', 'Context, RAG & Multimodal AI',
    'Curate high-signal context windows, ship ACL-safe hybrid RAG with reranking, run multi-stage search, and hit real-time voice latency.',
    [
      {
        title: 'Context & RAG stack', lesson: 'rag-hybrid-rerank', icon: 'search', tone: 'green',
        cards: [
          card('Context Engineering', [{ list: ['<b>Context rot:</b> accuracy degrades as distractors fill the window.', 'Keep static system/tools <b>first</b> (prompt cache hit!), dynamic data last.', 'Retrieve <b>JIT</b>, compact old turns, wrap untrusted text in XML delimiters.', 'Enforce JSON schemas via <b>constrained FSM decoding</b>, not prayer.'] }], ['context-engineering/3', 'context-engineering/5', 'context-engineering/7', 'context-engineering/9', 'context-engineering/11']),
          card('Hybrid RAG Pipeline', [{ steps: ['Parse layouts/tables cleanly; chunk 300–500 tok + metadata.', '<b>Pre-retrieval ACL filter</b> (org/group) — never filter after prompt!', '<b>HNSW vectors + BM25</b> inverted index fused via <b>RRF</b>.', '<b>Cross-encoder rerank</b> (top 50 → 5) + strict source citations.'] }, { tip: 'Semantic cache: check the reader’s rights to each cited document on every hit.' }], ['rag-systems/4', 'rag-systems/8', 'rag-hybrid-rerank/2', 'rag-hybrid-rerank/3', 'rag-hybrid-rerank/6', 'rag-hybrid-rerank/8']),
          card('Multi-Stage Search & Voice AI', [{ list: ['<b>Search funnel:</b> retrieve 1,000 → GBDT L1 (100) → neural rerank (20).', '<b>Voice AI:</b> cascaded STT→LLM→TTS vs native speech-to-speech.', 'Use <b>WebRTC</b> (not TCP WS) + VAD + barge-in cancel + echo cancellation.'] }], ['embeddings-search/1', 'embeddings-search/3', 'multimodal-voice-ai/4', 'multimodal-voice-ai/6', 'multimodal-voice-ai/7']),
        ],
      },
    ],
  ),

  'ai-agents': moduleSheet(
    'ai-agents', 'Agents, Evals, Safety & ML Ops',
    'Start with deterministic workflows, standardize tools via MCP, measure pass^k with calibrated graders, and sandbox every action.',
    [
      {
        title: 'Agents, MCP & evals', lesson: 'ai-agents', icon: 'bot', tone: 'violet',
        cards: [
          card('Workflows vs Agents', [{ list: ['<b>Workflows</b> (chain, route, parallel, orchestrator-worker) = predictable & cheap.', '<b>ReAct agent</b> = dynamic loop when step count is unknown.', 'Always enforce <b>max steps (≤8)</b>, token/$ budget & human approval for writes.', 'Design <b>ACI</b> (tool docs/errors) as carefully as a human API.'] }], ['ai-agents/2', 'ai-agents/8', 'ai-agents/9', 'ai-agents/10', 'ai-agents/11']),
          card('MCP & Multi-Agent Memory', [{ list: ['<b>MCP</b> kills M×N glue with 3 primitives: Tools, Resources, Prompts.', 'Put an <b>MCP gateway</b> for auth, tool pruning (stop bloat) & audit.', 'Add hop breakers across sub-agents; run untrusted code in <b>microVMs</b>.', 'Separate working, episodic & semantic memory; sanitize writes.'] }], ['mcp-multi-agent/2', 'mcp-multi-agent/4', 'mcp-multi-agent/7', 'mcp-multi-agent/10']),
          card('AI Evals & ML Feature Stores', [{ list: ['Skip vibe checks: inspect real failure traces → build golden CI set.', '<b>pass@k</b> = capability ceiling; <b>pass^k</b> = production reliability.', 'Use <b>binary pass/fail</b> judges calibrated vs human labels (avoid 1–5 bias).', 'Classic ML: online (Redis) + offline (Parquet) + <b>as-of joins</b> stop leakage.'] }], ['ai-evals/2', 'ai-evals/6', 'ai-evals/8', 'feature-stores/3', 'feature-stores/4']),
        ],
      },
      {
        title: 'Guardrails', lesson: 'ai-security-guardrails', icon: 'alert', tone: 'orange',
        cards: [
          card('Defending Autonomous Systems', [{ warn: 'LLMs cannot separate instructions from data. Assume every RAG chunk, email, webpage and tool output may carry <b>indirect prompt injection</b>.' }, { list: ['Enforce <b>least agency</b>, taint tags, deterministic policy gates & outbound DLP.', 'Continuously red-team tool poisoning, memory poisoning & confused deputy paths.'] }], ['ai-security-guardrails/2', 'ai-security-guardrails/3', 'ai-security-guardrails/6', 'ai-security-guardrails/7'], 2),
        ],
      },
    ],
  ),

  integrations: moduleSheet(
    'integrations', 'Enterprise Integrations & Tenancy',
    'Isolate flaky legacy ERPs behind adapters, verify webhooks rigorously, sync SSO/SCIM, enforce RLS, and migrate with zero downtime.',
    [
      {
        title: 'Connectors, auth & migrations', lesson: 'api-integrations', icon: 'building', tone: 'blue',
        cards: [
          card('Legacy APIs & ACL Adapters', [{ list: ['Wrap messy APIs in an <b>Anti-Corruption Layer</b> → 1 canonical schema.', 'Save <code>raw_payload</code> for replay; detect <code>HTTP 200</code> error bodies.', 'Cursor checkpoints, per-vendor token bucket, breaker & DLQ.'] }], ['api-integrations/2', 'api-integrations/3', 'api-integrations/7']),
          card('Webhooks & Reconciliation', [{ steps: ['Verify <code>HMAC-SHA256</code> + timestamp (replay guard).', 'Push to queue (or claim check) & return <b>200 in &lt; 50 ms</b>.', 'Dedupe by <code>event_id</code> + version guard.', 'Run hourly <b>reconciliation sweep</b> to catch missed deletes/drift.'] }], ['webhooks-sync/2', 'webhooks-sync/4', 'webhooks-sync/9']),
          card('SSO, SCIM & Multi-Tenancy', [{ list: ['<b>SAML/OIDC</b> (+ PKCE) for login; <b>SCIM 2.0</b> for instant offboarding.', '<b>Pool + Postgres RLS</b> saves cost (mind PgBouncer session state!).', '<b>Silo + BYOK KMS</b> for regulated VIPs; quota every non-DB surface too.'] }], ['enterprise-auth/2', 'enterprise-auth/3', 'multi-tenancy/2', 'multi-tenancy/6']),
          card('Zero-Downtime Migrations', [{ steps: ['<b>Expand</b> additive DDL + <b>dual-write</b> (or CDC) old → new.', 'Throttled backfill + tombstone deletes + <b>XXHash range checks</b>.', '<b>Shadow-read diff</b> to 0.00%; canary ramp with reverse sync ready.', '<b>Contract</b> old schema only after rollback window expires.'] }], ['customer-migrations/2', 'customer-migrations/4', 'customer-migrations/7', 'customer-migrations/10'], 2),
        ],
      },
    ],
  ),

  fde: moduleSheet(
    'fde', 'FDE Field Mastery & Regulated Ops',
    'Scope ambiguity in a day, ship a Day-3 vertical slice on messy real data, clear InfoSec/SOC 2 fast, and extract reusable platform.',
    [
      {
        kind: 'path', title: 'Field execution loop', note: 'Value first, platform on customer #3.',
        steps: [
          { title: 'Shadow (Day 1)', text: 'Watch real operators; find 1 bottleneck.', see: 'fde-discovery/2' },
          { title: '1-page memo', text: '1 metric, data traps, hard non-goals.', see: 'fde-discovery/11' },
          { title: 'Day-3 slice', text: 'Messy input → riskiest logic → thin UI.', see: 'vertical-slice/2' },
          { title: 'Eval & shadow', text: 'Scorecard + shadow run before cutover.', see: 'vertical-slice/9' },
          { title: 'Harden', text: '6 rails + OTel + 3× load test.', see: 'production-hardening/2' },
          { title: 'Platformize', text: 'Extract adapter SDK on Rule of Three.', see: 'platformization/2' },
        ],
      },
      {
        title: 'Enterprise readiness', lesson: 'enterprise-security-review', icon: 'packageCheck', tone: 'green',
        cards: [
          card('Prototype → Prod Rails', [{ list: ['Timeouts + jittered retry + idempotency + circuit breaker.', 'Auth + tenant limits + input caps + DLQ.', 'OTel traces + SLO alert + tested backup + rollback flag + 3× load test.'] }], ['production-hardening/3', 'production-hardening/9', 'production-hardening/12']),
          card('SOC 2 Trust Pack & Air-Gap', [{ list: ['Ship Day-1 Trust Pack: DFD, TLS/KMS, SOC 2 matrix, SBOM, ZDR policy, WORM audit log.', '<b>Air-gap:</b> signed offline bundle, mirror images, kill hidden telemetry, verify Cosign, internal PKI & redacted diagnostic zip.'] }], ['enterprise-security-review/2', 'enterprise-security-review/3', 'onprem-airgap/2', 'onprem-airgap/6', 'onprem-airgap/11']),
          card('Rule of Three (Platform)', [{ tip: 'Bespoke for #1, notice overlap on #2, extract config/adapter SDK hooks on #3. Maintain versioned contracts — never 12 forked repos.' }], ['platformization/2', 'platformization/5', 'platformization/7'], 2),
        ],
      },
    ],
  ),

  'cases-core': moduleSheet(
    'cases-core', 'Case Studies I: Core & Scale',
    'Crisp blueprints for the six foundational high-scale systems: shortener, limiter, autocomplete, crawler, notifications and feed.',
    [
      {
        title: 'Six core blueprints', lesson: 'design-url-shortener', icon: 'waypoints', tone: 'blue',
        cards: [
          card("Interview method (45 min)", [{"list":["0–5 requirements, 5–8 estimates, 8–13 entities and API.","13–25 data flow and design, 25–40 deep dives, 40–45 wrap-up.","State gain, cost and what would change your choice."]}], ["interview-method/2","interview-method/11"]),
          card('URL Shortener', [{ list: ['<b>62⁷ = 3.5T codes</b> (scrambled counter; avoid raw seq IDs).', '100:1 read/write → cache + <b>302</b> (keeps analytics) + neg cache.', 'Async click stream; hash-shard KV store; abuse checks.'] }], ['design-url-shortener/5', 'design-url-shortener/8', 'design-url-shortener/12']),
          card('Rate Limiter', [{ list: ['Atomic <b>Redis Lua</b> token/sliding bucket (kills race!).', 'L1 local sync for hot keys; multi-region eventual allowance.', 'Return <code>429</code> + <code>Retry-After</code>; set fail-open vs fail-closed.'] }], ['design-rate-limiter/1', 'design-rate-limiter/7', 'design-rate-limiter/10']),
          card('Search Autocomplete', [{ list: ['<b>Weighted Trie</b> + <b>top-K cached at every node</b> = O(L) &lt;1 ms.', 'Async log aggregation → atomic <b>snapshot swap</b> (zero write locks).', 'Shard by prefix; client debounce + CDN edge + PII/abuse filter.'] }], ['design-autocomplete/3', 'design-autocomplete/4', 'design-autocomplete/7', 'design-autocomplete/10']),
          card('Web Crawler', [{ list: ['Politeness frontier: per-domain queues + min-heap + <code>robots.txt</code>.', '<b>Bloom filter</b> URL dedupe + <b>SimHash</b> (Hamming ≤ 3) near-dupe HTML.', 'Local DNS cache, spider-trap depth cap, shard by host hash.'] }], ['design-web-crawler/6', 'design-web-crawler/7', 'design-web-crawler/8']),
          card('Notification System', [{ list: ['Split <b>Critical (OTP)</b> vs Bulk priority lanes.', 'Check prefs, quiet hours, rate caps & <b>dedupe key</b>.', 'Multi-vendor failover + DLQ replay + delivery tracking.'] }], ['design-notifications/3', 'design-notifications/6', 'design-notifications/8']),
          card('News Feed', [{ list: ['40:1 read/write → <b>hybrid fan-out</b>: push normal, pull &gt;100k celebs.', 'Store <b>post IDs only</b> (newest 800 ≈ 1.3 TB RAM); skip idle users.', 'Cursor pagination; lazy rebuild on cache wipe.'] }], ['design-news-feed/6', 'design-news-feed/8', 'design-news-feed/10']),
        ],
      },
    ],
  ),

  'cases-media': moduleSheet(
    'cases-media', 'Case Studies II: Media & Real-Time',
    'Architectures for heavy media, stateful sockets, delta file sync, shared pages and conflict-free editing.',
    [
      {
        title: 'Media & real-time blueprints', lesson: 'design-chat', icon: 'message', tone: 'green',
        cards: [
          card('Instagram & Stories', [{ list: ['Hybrid fan-out + async WebP resize + global CDN (97% hit).', '24-hour Stories in TTL partitions; hot-key cache mitigation.'] }], ['design-instagram/1', 'design-instagram/6', 'design-instagram/7']),
          card('Chat (20M Sockets)', [{ list: ['Dumb WebSocket gateways (~200k/box) + user→gw registry.', '<b>Store first</b> w/ monotonic seq ID + client dedupe ID.', 'Offline push + cursor catch-up; jittered reconnect storm guard.'] }], ['design-chat/5', 'design-chat/6', 'design-chat/11']),
          card('Dropbox / Drive', [{ list: ['<b>Content-Defined Chunking</b> (rolling Rabin/Gear hash, ~4 MB avg).', '2-phase commit: <code>/chunks/check</code> dedupes before upload.', 'Sharded metadata DB + namespace isolation + conflict copies.'] }], ['design-dropbox/6', 'design-dropbox/7', 'design-dropbox/8']),
          card('YouTube Streaming', [{ list: ['Direct presigned multipart → parallel GOP transcode.', '<b>HLS/DASH ABR</b> 4 s chunks on CDN + origin shield + cold storage tier.', 'Batch viral view counters via Kafka; spam dedupe + DRM.'] }], ['design-youtube/2', 'design-youtube/4', 'design-youtube/6', 'design-youtube/9']),
          card('Collaborative Docs', [{ list: ['<b>OT</b> (central server order) vs <b>CRDT</b> (offline peer merge).', 'Sticky room servers, periodic snapshots + tombstone compaction.', 'Enforce permissions at sync layer + recover from pod crash.'] }], ['design-collab-docs/2', 'design-collab-docs/3', 'design-collab-docs/6', 'design-collab-docs/8'], 2),
          card('Team Wiki', [{ list: ['A page has an <b>id</b> and a parent id: a move changes one row.', 'A save names the version that it changes. An old one is refused.', 'One permission rule for the page, the cache and the search.'] }], ['design-team-wiki/2', 'design-team-wiki/6', 'design-team-wiki/11'], 2),
        ],
      },
    ],
  ),

  'cases-enterprise': moduleSheet(
    'cases-enterprise', 'Case Studies III: Enterprise & AI',
    'High-stakes systems where money, seats, fraud latency, telemetry costs, B2B sync and enterprise ACL security cannot fail.',
    [
      {
        title: 'Enterprise & AI capstones', lesson: 'design-payments', icon: 'creditCard', tone: 'orange',
        cards: [
          card('Payments & Ledger', [{ list: ['<b>Idempotency-Key</b> kills double charges on retry.', 'Immutable <b>double-entry ledger</b> (debits + credits = 0).', 'Outbox + PSP failover + hot-account sharding + daily bank reconciliation.'] }], ['design-payments/2', 'design-payments/3', 'design-payments/8', 'design-payments/10']),
          card('Flash-Sale Ticketing', [{ list: ['CDN-backed <b>virtual waiting room</b> + signed edge admission tokens.', 'Atomic Redis <b>Lua seat hold</b> (10 min TTL) + bot defense.', 'Postgres <code>UNIQUE(event_id, seat_id)</code> as final guarantee.'] }], ['design-ticket-booking/2', 'design-ticket-booking/3', 'design-ticket-booking/6']),
          card('Real-Time Fraud (50 ms)', [{ list: ['Kafka → Flink <b>sliding velocity windows</b> → Redis online store (2 ms).', '1 ms hard rules + 18 ms ML score → 3-tier allow/challenge/block.', 'Log delayed chargebacks offline to retrain (no skew!).'] }], ['design-fraud-detection/1', 'design-fraud-detection/5', 'design-fraud-detection/7', 'design-fraud-detection/11']),
          card('Observability Platform', [{ list: ['Kafka ingest buffer + <b>label quotas</b> (HLL & Count-Min guards!).', '<b>Tail-sample</b> 100% errors, low % OK traces.', 'Hot SSD (7 d) → cold S3 Parquet (1 yr) + meta-alerts on pipeline itself.'] }], ['design-observability-platform/6', 'design-observability-platform/7', 'design-observability-platform/8']),
          card('B2B Integration Hub', [{ list: ['Thin Connector SDK + canonical + raw payload store.', '<b>Fair-share tenant queues</b> stop noisy syncs starving everyone.', 'OAuth vault, schema-drift guards, DLQ + self-serve replay UI.'] }], ['design-customer-sync-hub/2', 'design-customer-sync-hub/5', 'design-customer-sync-hub/6', 'design-customer-sync-hub/9']),
          card('Enterprise AI Copilot', [{ list: ['Okta SSO + SCIM sync → <b>pre-retrieval ACL filter</b> in hybrid RAG.', 'Semantic cache with a rights check on each hit + model routing + sandboxed tool runner.', 'PII/DLP redaction, fail-closed policy, audit log & weekly evals.'] }], ['design-enterprise-copilot/2', 'design-enterprise-copilot/6', 'design-enterprise-copilot/8', 'design-enterprise-copilot/10']),
        ],
      },
    ],
  ),

  'cases-operate': moduleSheet(
    'cases-operate', 'Case Studies IV: Maps, Rides & Operations',
    'Things that move on a map, prices that follow demand, and machines that must be watched.',
    [
      {
        title: 'Maps, rides & operations blueprints', lesson: 'design-uber', icon: 'car', tone: 'green',
        cards: [
          card('Uber Dispatch', [{ list: ['Ephemeral GPS pings (15 s TTL) in <b>H3 hex cells</b>.', 'Atomic <code>SET NX PX</code> driver claim (no double-assign).', 'Shard by city; rank by road-graph ETA + surge cells.'] }], ['design-uber/2', 'design-uber/4', 'design-uber/6', 'design-uber/7']),
          card('Google Maps', [{ list: ['<b>4^z tiles</b> + Quadtree spatial index on CDN + vector offline.', '<b>Contraction Hierarchies</b> cut NYC→LA search from 100M → ~1,000 nodes.', 'Overlay live traffic speed segments for real-time ETA.'] }], ['design-google-maps/2', 'design-google-maps/6', 'design-google-maps/7']),
          card('Nearby Friends', [{ list: ['One <b>channel</b> for each person. Only open maps listen.', 'Send after 100 m or 5 minutes. Show the age of a place.', 'Check consent on the server before each push.'] }], ['design-nearby-friends/3', 'design-nearby-friends/5', 'design-nearby-friends/10']),
          card('Surge Pricing', [{ list: ['Count requests and free cars for each cell, last 2 minutes.', 'Calm the factor: neighbours, small steps, a highest value.', 'Save a <b>quote</b> and charge that price.'] }], ['design-surge-pricing/4', 'design-surge-pricing/7', 'design-surge-pricing/9']),
          card('Trip Tracking', [{ list: ['One point each 4 s; draw the car smoothly between two points.', '<b>Map matching</b> judges several points, not one.', 'After a gap: the screen takes the newest, the record takes all.'] }], ['design-trip-tracking/5', 'design-trip-tracking/7', 'design-trip-tracking/10']),
          card('Server Metrics', [{ list: ['An agent shows the numbers, a collector visits each 15 s.', 'Labels multiply: never use a user ID as a label.', 'Save if each server answered, and alert on silence.'] }], ['design-server-metrics/4', 'design-server-metrics/8', 'design-server-metrics/10']),
          card('Cluster Health', [{ list: ['Silent is not dead: ask others, then wait in two stages.', 'A higher number for each new owner; the store checks it.', 'An outside watch hears when the monitor stops.'] }], ['design-cluster-health/6', 'design-cluster-health/9', 'design-cluster-health/11']),
        ],
      },
    ],
  ),

  'ai-era': moduleSheet(
    'ai-era', 'Standing Out in the AI Era',
    'AI makes typing cheap; judgment, debugging, spec rigor, reviewing generated code, writing RFCs and owning outcomes are the moat.',
    [
      {
        title: 'Craft, review & judgment', lesson: 'first-principles-debugging', icon: 'target', tone: 'violet',
        cards: [
          card('First-Principles Debugging', [{ steps: ['Reproduce minimally (stop prompt thrashing!).', 'Binary-search the diff, pipeline, or layer.', 'Read stack traces, flamegraphs, <code>strace</code>/<code>EXPLAIN</code>.', 'Write hypotheses down; flip <b>one variable</b> at a time.', 'Lock fix with regression test + root note.'] }], ['first-principles-debugging/2', 'first-principles-debugging/4', 'first-principles-debugging/6', 'first-principles-debugging/10']),
          card('Spec-Driven AI Workflow', [{ list: ['Write a crisp <b>spec + constraints + non-goals</b> before prompting.', 'Feed a focused <b>context pack</b>; demand a thin vertical slice.', 'Give the agent a fast test/typecheck feedback loop + repo harness.', 'Use git worktrees for parallel attempts; keep ownership of architecture.'] }], ['spec-driven-ai/3', 'spec-driven-ai/4', 'spec-driven-ai/6', 'spec-driven-ai/10']),
          card('Catching AI-Generated Bugs', [{ list: ['Fake/hallucinated APIs, silent <code>catch {}</code>, hollow mocked tests.', 'Missing <b>BOLA/auth</b> checks, lock/async races, N+1 queries & OOM.', 'Speculative bloat layers & hallucinated package names (slopsquatting).'] }], ['catching-ai-slop/3', 'catching-ai-slop/4', 'catching-ai-slop/7', 'catching-ai-slop/8', 'catching-ai-slop/10']),
          card('RFCs, Doors & Impact', [{ list: ['<b>1-page RFC:</b> problem, numbers, 2 alternatives, risk, rollback + ADRs.', '<b>2-way doors:</b> ship fast & iterate. <b>1-way doors:</b> write RFC & slow down.', 'Default to boring tech, cut global complexity, tie work to P&L metrics.'] }], ['technical-writing-rfcs/3', 'technical-writing-rfcs/6', 'engineering-judgment/2', 'engineering-judgment/3', 'product-impact-leadership/2']),
        ],
      },
    ],
  ),

  // ==================== 9 CROSS-COURSE CHEATSHEETS ====================

  numbers: crossSheet(
    'numbers', 'Numbers to know', 'sigma',
    'Orders of magnitude for CPU, RAM, NVMe, GPU HBM/PCIe, fiber RTT, LLM token speeds, napkin sizing and availability nines.',
    [
      {
        kind: 'numbers', title: 'Eight to carry in your head',
        items: [
          { n: '1 ns / 100 ns', text: 'L1 cache vs DRAM read' },
          { n: '100 µs', text: 'NVMe SSD random read' },
          { n: '3–8 TB/s', text: 'GPU HBM3e (vs 64 GB/s PCIe5)' },
          { n: '5 ms / 1,000 km', text: 'Light in fiber (one way)' },
          { n: '≈ 100,000 s', text: 'In a day (86,400)' },
          { n: '60–70%', text: 'Safe peak utilization' },
          { n: '43 min / mo', text: 'Downtime budget at 99.9%' },
          { n: '320 KB / tok', text: '70B FP16 KV cache (10 GB @ 32k)' },
        ],
      },
      {
        title: 'Hardware, network & LLM speeds', icon: 'cpu', tone: 'blue',
        cards: [
          card('Silicon → Ocean Latency', [{ kv: [['L1 / L2 / L3 cache', '1 / 4 / 12 ns'], ['DRAM read (40–60 GB/s)', '~100 ns'], ['NVMe SSD (~7 GB/s)', '~100 µs'], ['HDD seek (150 IOPS)', '~10 ms'], ['Same-AZ RTT', '&lt; 0.5 ms'], ['Redis cache hit', '≈ 1 ms'], ['Indexed DB read', '≈ 2 ms'], ['NYC ↔ London / SF ↔ Tokyo', '~70 / ~110 ms'], ['Virginia ↔ Sydney', '≈ 200 ms']] }], ['hardware-numbers/2', 'hardware-numbers/4', 'hardware-numbers/7']),
          card('Bandwidth & Interconnects', [{ kv: [['10GbE NIC', '~1.1 GB/s'], ['100GbE NIC', '~11 GB/s'], ['PCIe Gen4 x16', '~32 GB/s'], ['PCIe Gen5 x16', '~64 GB/s'], ['GPU HBM3e', '3–8 TB/s (50–100× PCIe)'], ['70B decode (~140 GB wts)', 'HBM BW caps tok/s/stream'], ['FP8 / INT4 quant', '≈ 2–4× less weight BW'], ['Output vs input cost', 'often 5–6× per token']] }], ['hardware-numbers/6', 'hardware-numbers/8', 'llm-inference/5', 'llm-serving-scale/7', 'ai-routing-economics/2']),
          card('Availability Nines', [{ table: { head: ['SLO', 'Per year', 'Per 30 days'], rows: [['99%', '3.7 days', '7.2 hours'], ['99.9%', '8.8 hours', '43 minutes'], ['99.95%', '4.4 hours', '22 minutes'], ['99.99%', '53 minutes', '4.3 minutes'], ['99.999%', '5.3 minutes', '26 seconds']] } }, { p: 'In series, multiply: three 99.9% hops ≈ <b>99.7%</b>.' }], ['redundancy/3', 'slo-incidents/4']),
        ],
      },
      {
        title: 'Sizing rules & multipliers', icon: 'database', tone: 'orange',
        cards: [
          card('Quick Conversions', [{ kv: [['1M reqs / day', '≈ 12 reqs / s'], ['Peak vs avg', '2–3× (day swing 3–10×)'], ['1 KB × 1M / 1 MB × 1M', '1 GB / 1 TB'], ['Snowflake 64-bit', '4,096 IDs / ms / node'], ['Base-62 (7 chars)', '3.5 trillion codes'], ['Bloom (1% FP)', '10 bits / key'], ['HyperLogLog (≈1% err)', '12 KB for 50M uniques']] }], ['napkin-math/2', 'unique-ids/8', 'design-url-shortener/5', 'db-btree-lsm/8', 'realtime-analytics/8']),
          card('Multipliers That Bite', [{ kv: [['70% → 96% busy', 'latency × 7'], ['30 reqs / 100 fan-out', '26% / 63% hit p99'], ['3 retries × 3 layers', 'up to 64× load storm'], ['hash % 4 → % 5', '≈ 80% keys move'], ['Consistent hash ring', '≈ 1/N keys move'], ['100 rows / INSERT', '25× write throughput'], ['PagedAttention blocks', '60% → &lt;4% KV waste']] }], ['latency-throughput/3', 'latency-throughput/8', 'timeouts-retries/4', 'consistent-hashing/4', 'llm-serving-scale/5']),
          card('Waits You Configure', [{ kv: [['argon2id hash', '≈ 100 ms'], ['Retry backoff + jitter', '100, 200, 400 ms'], ['Circuit breaker probe', 'every ~30 s'], ['Queue ack timeout', '60 s'], ['Typical failover RTO', '~1 min (10+20+30 s)'], ['New VM boot + warm', '≈ 3 min']] }], ['authentication/2', 'timeouts-retries/5', 'queues/6', 'redundancy/7', 'vertical-horizontal/9']),
        ],
      },
    ],
  ),

  pick: crossSheet(
    'pick', 'Which one do I pick?', 'split',
    'The deciding question behind every recurring architectural choice across storage, messaging, protocols, AI, sync and tenancy.',
    [
      {
        title: 'Storage & messaging', icon: 'database', tone: 'blue',
        cards: [
          card('SQL vs NoSQL vs Specialist', [{ table: { head: ['Pick', 'When'], rows: [['<b>Relational (PG)</b>', 'Joins, ACID TX, ledgers, or unsure'], ['<b>Document</b>', 'Varying shapes read whole'], ['<b>Key-Value</b>', '1 ms single-key lookups'], ['<b>LSM / Wide-col</b>', 'Extreme write ingest + time range'], ['<b>OLAP (ClickHouse)</b>', 'Billions-row GROUP BY analytics']] } }], ['sql-nosql/6', 'db-btree-lsm/2', 'realtime-analytics/3']),
          card('Queue vs Pub/Sub vs Log', [{ table: { head: ['Pick', 'When'], rows: [['<b>Direct call</b>', 'Caller needs answer right now'], ['<b>Work queue</b>', '1 worker runs slow job later'], ['<b>Topic / Pub/Sub</b>', 'Many services react to 1 event'], ['<b>Kafka log</b>', 'Replay history & multiple groups']] } }], ['queues/2', 'pubsub/4', 'pubsub/9']),
          card('REST vs gRPC vs SSE vs WS', [{ table: { head: ['Pick', 'When'], rows: [['<b>REST</b>', 'Public CRUD + CDN cacheable'], ['<b>GraphQL</b>', 'Many UI shapes (cap depth!)'], ['<b>gRPC</b>', 'Typed internal service RPC'], ['<b>SSE</b>', '1-way stream (LLM tokens, feeds)'], ['<b>WebSocket</b>', '2-way low-latency (chat, games)'], ['<b>WebRTC</b>', 'Real-time voice / video UDP']] } }], ['apis/9', 'net-ws-grpc-sse/1', 'net-ws-grpc-sse/11', 'multimodal-voice-ai/7']),
        ],
      },
      {
        title: 'AI, sync & multi-tenancy', icon: 'sparkles', tone: 'violet',
        cards: [
          card('Prompt vs RAG vs Fine-Tune', [{ table: { head: ['Pick', 'When'], rows: [['<b>Prompt / Context</b>', 'Always first — rules, format, few-shot'], ['<b>Hybrid RAG</b>', 'Fresh, private, ACL-gated cited facts'], ['<b>Fine-tune (LoRA)</b>', 'Behavior, tone, latency/cost after evals plateau'], ['<b>DPO / GRPO</b>', 'Align preferences / verifiable reasoning']] } }], ['context-engineering/1', 'rag-hybrid-rerank/6', 'post-training-finetuning/1', 'post-training-finetuning/7']),
          card('Workflow vs Autonomous Agent', [{ table: { head: ['Pick', 'When'], rows: [['<b>Workflow</b>', 'Known steps (chain, route, parallel) — cheaper & safer'], ['<b>ReAct Agent</b>', 'Open-ended step count needing tool feedback loops'], ['<b>Multi-agent</b>', 'Strictly isolated context / tool permissions']] } }], ['ai-agents/2', 'ai-agents/8', 'mcp-multi-agent/6']),
          card('OT vs CRDT · Pool vs Silo', [{ table: { head: ['Pick', 'When'], rows: [['<b>OT</b>', 'Central server authority (Google Docs)'], ['<b>CRDT</b>', 'True offline/peer merge (local-first apps)'], ['<b>Pool + RLS</b>', 'High tenant density, low infra cost'], ['<b>Silo + BYOK</b>', 'Bank/health compliance & blast isolation']] } }], ['design-collab-docs/2', 'design-collab-docs/3', 'local-first-sync/7', 'multi-tenancy/5']),
        ],
      },
    ],
  ),

  failures: crossSheet(
    'failures', 'Failure modes', 'siren',
    'Classic distributed, database, observability and AI/LLM failure modes: symptom, root cause and immediate fix.',
    [
      {
        kind: 'path', title: 'Incident order', note: 'Restore users before chasing elegance.',
        steps: [
          { title: 'Mitigate', text: 'Rollback, flip flag, shed load.', see: 'slo-incidents/9' },
          { title: 'What changed?', text: 'Deploy, config, schema, or prompt.', see: 'slo-incidents/8' },
          { title: 'Metrics', text: 'RED + SLO burn windows.', see: 'observability/4' },
          { title: 'Trace', text: 'Find slow hop via trace_id.', see: 'observability/7' },
          { title: 'Logs', text: 'Filter structured JSON errors.', see: 'observability/3' },
          { title: 'Postmortem', text: 'Blameless timeline + action items.', see: 'blameless-postmortems/5' },
        ],
      },
      {
        kind: 'lookup', title: 'Traffic, distributed & DB failures', icon: 'flame', tone: 'orange',
        table: {
          head: ['Failure mode', 'Symptom', 'Root cause', 'Fix'],
          rows: [
            ['<b>Cache stampede</b>', 'DB spikes flat on expiry', 'Hot key TTL expires; wall of misses', 'Single-flight lock + TTL jitter', { see: 'caching/8' }],
            ['<b>Cache penetration</b>', 'Misses hammer DB constantly', 'Requests for non-existent IDs', 'Negative cache + Bloom filter', { see: 'caching/10' }],
            ['<b>Retry storm</b>', 'Service never recovers', 'Immediate stacked retries (4–64×)', 'Exp backoff + jitter + 10% budget + breaker', { see: 'timeouts-retries/4' }],
            ['<b>Reconnect storm</b>', 'Next gateway falls over', '200k sockets reconnect at once', 'Client jittered backoff + gentle drain', { see: 'design-chat/11' }],
            ['<b>Hot shard / key</b>', '1 shard at 100%, rest idle', 'Celebrity key or monotonic range', 'Cache reads; salt write key <code>#0..7</code>', { see: 'sharding/8' }],
            ['<b>Split brain</b>', 'Two leaders, forked writes', 'Failover decided by timeout alone', 'Majority quorum + fencing tokens', { see: 'consensus/2' }],
            ['<b>Lost update / phantom</b>', '1 seat, 2 tickets sold', 'Read-modify-write under default RC', 'Atomic UPDATE, lock, or UNIQUE constraint', { see: 'db-mvcc-isolation/5' }],
            ['<b>Dual write loss</b>', 'Order saved, no event fired', 'Crash between DB commit & publish', 'Transactional outbox + idempotent consumer', { see: 'pubsub/8' }],
            ['<b>TX wraparound / bloat</b>', 'DB stalls / autovacuum frozen', 'Long idle-in-tx blocks cleanup', 'Short TXs, monitor tx age, tune vacuum', { see: 'db-locks-vacuum/9' }],
            ['<b>Cardinality OOM</b>', 'Prometheus / TSDB crashes', '<code>user_id</code> or raw URL in metric label', 'Strict label quotas; high-card in logs/traces', { see: 'observability/6' }],
          ],
        },
      },
      {
        kind: 'lookup', title: 'AI, LLM & security failures', icon: 'bot', tone: 'violet',
        table: {
          head: ['Failure mode', 'Symptom', 'Root cause', 'Fix'],
          rows: [
            ['<b>KV cache OOM</b>', 'vLLM preempts requests', 'Long prompts/concurrency exceed VRAM', 'PagedAttention, max-len caps, GQA, FP8, offload', { see: 'llm-inference/5' }],
            ['<b>Context rot</b>', 'Model ignores middle rules', 'Bloated context / distractors drown signal', 'JIT retrieval, compaction, prune tools', { see: 'context-engineering/3' }],
            ['<b>Indirect injection</b>', 'Agent leaks data / calls bad tool', 'Malicious text inside RAG/web/email', 'Taint tags, least agency, policy gates, approvals', { see: 'ai-security-guardrails/2' }],
            ['<b>ACL RAG leak</b>', 'User sees exec-only doc answer', 'Auth checked post-LLM or shared sem cache', 'Pre-retrieval ACL filter + rights check on each cache hit', { see: 'rag-hybrid-rerank/6' }],
            ['<b>Agent infinite loop</b>', 'Runaway $$$ bill on stuck task', 'No step/dollar cap on tool errors', 'Max steps (≤8), cost ceiling, loop detector', { see: 'ai-agents/10' }],
            ['<b>BOLA / confused deputy</b>', 'Cross-tenant data exposed', 'Missing <code>org_id</code> scope or wide svc role', 'Scope every query, RLS, forward user token', { see: 'authorization/2' }],
            ['<b>False-positive Liveness</b>', 'Rolling restart cascade', 'Liveness probe checks slow DB dep', 'Liveness = process alive; Readiness = dep ok', { see: 'containers-k8s/9' }],
          ],
        },
      },
    ],
  ),

  interview: crossSheet(
    'interview', 'Design interview', 'clipboard',
    '45-minute System Design pacing, exact artifacts expected at each checkpoint, brief clues and high-signal trade-offs.',
    [
      {
        kind: 'path', title: '45-minute rubric', note: 'Drive the clock; never jump straight to boxes.',
        steps: [
          { title: 'Scope · 0–5 m', text: '3–4 functional + NFRs + non-goals.', see: 'design-url-shortener/1' },
          { title: 'Math · 5–10 m', text: 'QPS, 3× peak, storage, bandwidth, RAM.', see: 'napkin-math/3' },
          { title: 'API & Data · 10–15 m', text: 'Core endpoints, PKs, shard/index keys.', see: 'design-url-shortener/3' },
          { title: 'HLD · 15–23 m', text: 'Simplest working path end-to-end.', see: 'hld-lld/3' },
          { title: 'Deep Dives · 23–38 m', text: 'Attack 2 hardest bottlenecks / skew.', see: 'design-uber/4' },
          { title: 'Ops & Failures · 38–45 m', text: 'SPOFs, retries, SLOs, cost, security.', see: 'production-hardening/2' },
        ],
      },
      {
        title: 'Brief clues & strong signals', icon: 'bulb', tone: 'amber',
        cards: [
          card('What the Brief Implies', [{ table: { head: ['Clue', 'Reach for'], rows: [['100:1 read/write', 'Cache + precompute on write'], ['Money / seats / stock', 'PG TX + idempotency + UNIQUE'], ['“Eventual OK”', 'Queue / Kafka + derived view'], ['50M-follower celeb', 'Hybrid push/pull or hot-key salt'], ['Uploads / video', 'Presigned S3 multipart + CDN'], ['Private enterprise AI', 'SSO/SCIM + pre-retrieval ACL RAG'], ['Sub-50 ms scoring', 'Redis online store + rules + small ML']] } }], ['design-news-feed/8', 'design-payments/2', 'design-enterprise-copilot/2', 'design-fraud-detection/1']),
          card('Do vs Avoid', [{ list: ['<b>Do:</b> quantify every box, name the rejected alternative, walk failure + retry path.', '<b>Do:</b> call out the single awkward constraint (20M sockets, 50 ms SLA, PCI).', '<b>Avoid:</b> Kafka/microservices before numbers require them.', '<b>Avoid:</b> leaving 0 minutes for failure modes, security & observability.'] }], ['hld-lld/9', 'engineering-judgment/3']),
          card('Trade-Offs Worth Saying Out Loud', [{ kv: [['Cache', 'speed vs staleness'], ['Replicas', 'read scale vs lag'], ['Sharding', 'write scale vs joins'], ['Queue / Outbox', 'fast ack vs dupes'], ['Consensus', 'correctness vs RTT'], ['Fine-tune vs RAG', 'behavior vs fresh ACL facts']] }], ['cap/9', 'microservices/5', 'post-training-finetuning/1']),
        ],
      },
    ],
  ),

  'sde-roadmap': crossSheet(
    'sde-roadmap', 'SDE 1–3, Staff & FDE Guide', 'rocket',
    'What top teams actually evaluate from SDE-1 through Staff and FDE — centering OOP/LLD, HLD, AI/GenAI, evals, debugging and judgment.',
    [
      {
        kind: 'lookup', title: 'Level-by-level bar (no filler)',
        table: {
          head: ['Level', 'OOP / LLD & Coding Craft', 'System Design / AI / Prod', 'Core Modules'],
          rows: [
            ['<b>SDE-1</b>', 'Clean classes, SOLID, Parking Lot / LRU, tests & edge cases', 'Request flow, HTTP/SQL indexes, basic caching & debugging', '01–06, 11, 24'],
            ['<b>SDE-2</b>', 'Extensible patterns, thread-safety, concurrency & safe refactors', 'Classic HLD, queues/outbox, sharding, rate limits, API security', '01–14, 21–22, 24'],
            ['<b>SDE-3 / Senior</b>', 'Deep modules, DDD boundaries, diagnosing AI-PR bugs & perf profiles', 'Resilience, MVCC/consensus, OTel/SLOs, FinOps, RAG & evals', '01–18, 21–24'],
            ['<b>Staff / Lead</b>', 'Pragmatic deletion, RFC/ADR clarity, migrating legacy safely', 'Multi-region cells, AI serving economics, supply chain, P&L trade-offs', 'All modules'],
            ['<b>FDE</b>', 'Fast vertical slices, messy ERP adapters, practical glue code', 'SSO/SAML/SCIM, RLS, ACL RAG, evals, SOC 2 trust packs, air-gap', '01–03, 06, 10–13, 15–20, 23–24'],
          ],
        },
      },
      {
        title: 'Where leverage moved in the AI era', icon: 'target', tone: 'green',
        cards: [
          card('Six Differentiating Muscles', [{ list: ['<b>1. OOP & LLD taste:</b> clean deep boundaries beat giant generated files.', '<b>2. HLD & data physics:</b> hardware, MVCC, caches, queues & tail latency.', '<b>3. AI/GenAI systems:</b> KV cache, hybrid ACL RAG, MCP & bounded agents.', '<b>4. Evals over vibes:</b> error analysis, golden CI sets, <code>pass^k</code>.', '<b>5. Debugging under pressure:</b> flamegraphs, <code>EXPLAIN</code>, 1-variable isolation.', '<b>6. Engineering judgment:</b> 1-way vs 2-way doors, specs, crisp RFCs.'] }], ['deep-modules/3', 'ai-evals/6', 'first-principles-debugging/2', 'engineering-judgment/2']),
          card('How to Prep Each Week', [{ steps: ['Pick 1 HLD/LLD prompt; draw contracts, math & failure modes before peeking.', 'Trace 1 real failure end-to-end (DB lock, cache stampede, prompt injection).', 'Ship 1 AI workflow with a golden eval set + <code>pass^k</code> regression gate.', 'Write a 1-page RFC for your last big change with 2 rejected alternatives.'] }], ['avoiding-skill-decay/8', 'spec-driven-ai/5', 'technical-writing-rfcs/3'], 2),
        ],
      },
    ],
  ),

  'ai-eng-playbook': crossSheet(
    'ai-eng-playbook', 'AI & GenAI Playbook', 'sparkles',
    'End-to-end production sheet for modern AI engineering: serving, context, hybrid RAG, MCP agents, evals, tuning and voice.',
    [
      {
        kind: 'path', title: 'Build order (don’t skip steps)', note: 'Climb complexity only when evals demand it.',
        steps: [
          { title: '1. Prompt + Eval', text: 'Golden set + binary grader first.', see: 'ai-evals/3' },
          { title: '2. Context Pack', text: 'Static prefix, JIT data, FSM JSON.', see: 'context-engineering/7' },
          { title: '3. Hybrid RAG', text: 'ACL filter + HNSW/BM25 + rerank.', see: 'rag-hybrid-rerank/6' },
          { title: '4. Workflow', text: 'Chain/route/parallel before agents.', see: 'ai-agents/2' },
          { title: '5. Agents + MCP', text: 'Bounded loop, microVM, approvals.', see: 'mcp-multi-agent/4' },
          { title: '6. Tune & Route', text: 'Small router, LoRA/DPO, serving scale.', see: 'ai-routing-economics/4' },
        ],
      },
      {
        title: 'Production reference cards', icon: 'cpu', tone: 'blue',
        cards: [
          card('Serving & FinOps', [{ kv: [['TTFT / ITL', 'prefill compute / decode HBM'], ['KV / tok', '2 × L × kv_heads × d × B'], ['Memory fix', 'PagedAttention (&lt;4% waste)'], ['Prefix reuse', 'RadixAttention LRU tree'], ['Cost levers', 'routing, prompt cache, batch API, FP8']] }], ['llm-inference/5', 'llm-serving-scale/5', 'llm-serving-scale/6', 'ai-routing-economics/5']),
          card('Context & Hybrid RAG', [{ list: ['Order: System → Tools → Cached Docs → User turn (prefix cache hits!).', 'Chunk 300–500 tok + metadata; parse PDF tables faithfully.', '<b>Pre-retrieval ACL filter</b> → BM25 + HNSW → RRF → cross-encoder.', 'Scope semantic cache per ACL group; include inline citations.'] }], ['context-engineering/7', 'rag-systems/3', 'rag-hybrid-rerank/3', 'rag-hybrid-rerank/6']),
          card('Agents, MCP & Voice', [{ list: ['MCP gateway enforces auth, hides bloated tools & logs every call.', 'Cap steps (≤8), cost, & sub-agent hops; require approval on writes.', 'Voice: <b>WebRTC</b> + VAD + barge-in cancel + echo cancel (&lt;500 ms target).'] }], ['mcp-multi-agent/4', 'ai-agents/10', 'multimodal-voice-ai/6', 'multimodal-voice-ai/7']),
          card('Evals & Post-Training', [{ list: ['Run <i>k</i> trials: <b>pass@k</b> (ceiling) vs <b>pass^k</b> (reliability). At 75%, <code>pass^3 = 42%</code>.', 'Prefer binary pass/fail calibrated against humans (fix position/length bias).', '<b>SFT</b> = format/domain, <b>LoRA/QLoRA</b> = cheap VRAM, <b>DPO/GRPO</b> = prefs/math.'] }], ['ai-evals/6', 'ai-evals/8', 'post-training-finetuning/3', 'post-training-finetuning/7']),
        ],
      },
    ],
  ),

  'data-structures-in-systems': crossSheet(
    'data-structures-in-systems', 'Data Structures in Systems', 'layers',
    'Every core data structure tied directly to the real production system problem it solves — with exact lesson & step links.',
    [
      {
        kind: 'lookup', title: 'System problem → data structure → exact step',
        table: {
          head: ['System Problem', 'Data Structure', 'Why it wins in production'],
          rows: [
            ['OLTP indexes & range scans', '<b>B+Tree</b>', '3–4 page hops (8–16 KB); linked leaves for range scans; UUID v7 avoids random splits', { see: 'db-btree-lsm/4' }],
            ['High-ingest write engines (RocksDB)', '<b>LSM + Skip List + Bloom / Cuckoo</b>', 'Seq WAL + lock-free Skip List MemTable; Bloom/Cuckoo skip missing SSTables', { see: ['db-btree-lsm/6', 'db-btree-lsm/8'] }],
            ['Dense semantic vector search', '<b>HNSW Graph</b>', 'Hierarchical proximity graph gives sub-linear ANN recall (~ms)', { see: 'rag-systems/8' }],
            ['Exact keyword / code search', '<b>Inverted Index + BM25</b>', 'Maps rare exact tokens → posting lists scored by TF-IDF saturation', { see: 'rag-hybrid-rerank/2' }],
            ['IP routing, HTTP paths & KV prefixes', '<b>Radix / Patricia Trie</b>', 'Compressed prefix tree for longest-prefix routes & KV prefix sharing', { see: ['net-l4-l7-bgp/7', 'llm-serving-scale/6'] }],
            ['Search autocomplete (typeahead)', '<b>Weighted Trie + Top-K</b>', 'Prefix nodes cache top-K terms for strict O(L) &lt;1 ms reads', { see: ['design-autocomplete/3', 'design-autocomplete/4'] }],
            ['Kernel async I/O & low-lat logs', '<b>Ring Buffer</b>', 'Lock-free fixed circular queue powering <code>io_uring</code> SQ/CQ', { see: 'os-filesystems-io/10' }],
            ['Elevator sweep, Splitwise, crawl order', '<b>Min / Max Heaps</b>', 'O(log n) LOOK dispatch, net-balance settlement & politeness queue', { see: ['lld-elevator/5', 'lld-splitwise/6', 'design-web-crawler/6'] }],
            ['Road navigation (NYC → LA)', '<b>Weighted Directed Graph + CH</b>', 'Contraction Hierarchies cut search from 100M → ~1,000 nodes', { see: 'design-google-maps/6' }],
            ['Maps tiles & nearby Uber drivers', '<b>Quadtree / Geohash / H3</b>', 'Hierarchical tiles & hex cells w/ constant neighbor distance', { see: ['design-google-maps/2', 'design-uber/2'] }],
            ['Unique viewers / cardinality', '<b>HyperLogLog</b>', 'Counts 50M distinct IDs in 12 KB RAM (~1% error); mergeable', { see: ['realtime-analytics/8', 'design-observability-platform/6'] }],
            ['Heavy hitters & admission filter', '<b>Count-Min Sketch</b>', 'Sub-linear frequency estimates for TinyLFU & label quotas', { see: ['lld-lru-cache/8', 'design-observability-platform/6'] }],
            ['Data drift / anti-entropy / replica sync', '<b>Range Hash / Merkle Tree</b>', 'Bucketed checksum trees localize differing rows without full scans', { see: ['customer-migrations/7', 'replication/10'] }],
            ['Causal order across drifting nodes', '<b>Vector / Hybrid Logical Clock</b>', '<code>(physical_ms, counter, node_id)</code> orders events safely past NTP skew', { see: ['cap/6', 'local-first-sync/8'] }],
            ['Delta file sync (Dropbox)', '<b>Rolling Hash (CDC)</b>', 'Rabin/Gear window keeps downstream ~4 MB chunks stable on inserts', { see: 'design-dropbox/6' }],
            ['Pipeline scheduling & dep graphs', '<b>DAG + Topological Sort</b>', 'Kahn’s ordering runs tasks strictly when upstream data lands', { see: 'pipeline-orchestration/2' }],
            ['Offline-first collab edits', '<b>CRDT (RGA / LWW-Set / Counter)</b>', 'Commutative merges converge with zero central coordinator', { see: ['local-first-sync/7', 'design-collab-docs/3'] }],
            ['O(1) bounded LRU cache', '<b>HashMap + Doubly Linked List</b>', 'Map + list give O(1) lookup, promote & tail eviction', { see: 'lld-lru-cache/3' }],
          ],
        },
      },
      {
        title: 'Bonus production filters & hashes', icon: 'filter', tone: 'green',
        cards: [
          card('Three More Quiet Workhorses', [{ list: ['<b>SimHash</b> (Hamming ≤ 3): catches near-duplicate crawled HTML ignoring ads/timestamps.', '<b>Consistent Hash Ring + vnodes</b>: binary search locates shard owner; moves 1/N on resize.', '<b>t-digest</b>: streaming percentile sketch (p95/p99) without storing all raw latencies.'] }], ['design-web-crawler/7', 'consistent-hashing/7', 'batch-stream/12'], 2),
        ],
      },
    ],
  ),

  'security-owasp-checklist': crossSheet(
    'security-owasp-checklist', 'Security & OWASP Matrix', 'shield',
    'Actionable defense matrix across Web, API, LLM, Agentic and Software Supply Chain attack surfaces.',
    [
      {
        kind: 'lookup', title: 'Attack surface → threat → concrete control',
        table: {
          head: ['Surface', 'Top Threats', 'Must-Have Controls'],
          rows: [
            ['<b>Auth & Sessions</b>', 'Stuffing, live phishing, token theft', 'argon2id, rate limits, Passkeys, <code>HttpOnly/Secure/SameSite</code>, short JWT + revocable refresh', { see: ['authentication/2', 'authentication/9'] }],
            ['<b>Web (OWASP)</b>', 'SQLi, XSS, CSRF, SSRF', 'Parameterized queries, output encoding + CSP, SameSite/tokens, block RFC1918, require IMDSv2', { see: ['web-api-security/3', 'web-api-security/6'] }],
            ['<b>APIs</b>', 'BOLA/IDOR, mass assignment, DoS', 'Query-scoped <code>org_id</code> (404), write allow-lists, RLS, payload/depth caps & quotas', { see: ['authorization/2', 'web-api-security/9'] }],
            ['<b>Multi-Tenant</b>', 'Missing WHERE, noisy neighbor', 'Postgres RLS (watch PgBouncer), per-tenant quotas, BYOK KMS for VIP silos', { see: ['multi-tenancy/2', 'multi-tenancy/6'] }],
            ['<b>LLM Apps</b>', 'Direct/indirect injection, PII & ACL leak', 'XML untrusted tags, pre-retrieval ACL filter, PII redaction/ZDR, scoped sem cache', { see: ['context-engineering/11', 'rag-hybrid-rerank/6'] }],
            ['<b>Agentic / MCP</b>', 'Tool poison, mem poison, confused deputy', 'Least agency, taint tags, deterministic policy gates, microVM sandbox, human approvals', { see: ['ai-security-guardrails/3', 'ai-security-guardrails/6', 'mcp-multi-agent/10'] }],
            ['<b>Supply Chain</b>', 'Dep confusion, slopsquatting, leaked CI keys', 'Pinned digests/lockfiles, private scopes, SBOM, SLSA + Cosign admission, OIDC workload IDs', { see: ['supply-chain-security/2', 'supply-chain-security/7', 'catching-ai-slop/10'] }],
            ['<b>Crypto & Secrets</b>', 'Plain backups, static keys, expired TLS', 'Envelope KMS rotation, secrets manager, CI leak scanners, ACME auto-renew (&lt;90 d)', { see: ['encryption/6', 'encryption/8'] }],
          ],
        },
      },
      {
        title: 'Day-1 InfoSec quick pass', icon: 'lock', tone: 'orange',
        cards: [
          card('Trust Pack Artifacts', [{ list: ['Architecture data-flow diagram marking trust boundaries (STRIDE).', 'SOC 2 control matrix, pen-test summary & signed SBOM.', 'Append-only <b>WORM audit log</b> (who, what, tenant, timestamp, diff).', 'Confirmed <b>zero data retention (ZDR)</b> clause with LLM vendors.'] }], ['web-api-security/2', 'enterprise-security-review/2', 'enterprise-security-review/3', 'enterprise-security-review/9'], 2),
        ],
      },
    ],
  ),

  'ai-era-engineer-checklist': crossSheet(
    'ai-era-engineer-checklist', 'AI-Era Engineer Checklist', 'target',
    'Operational checklists for debugging without thrashing, driving AI from specs, reviewing AI PRs, writing RFCs and sizing decisions.',
    [
      {
        kind: 'path', title: '5-step first-principles debug loop', note: 'Never guess-prompt before isolating.',
        steps: [
          { title: 'Reproduce', text: 'Smallest deterministic failing case.', see: 'first-principles-debugging/3' },
          { title: 'Observe', text: 'Stack trace, flamegraph, EXPLAIN, strace.', see: 'first-principles-debugging/6' },
          { title: 'Bisect', text: 'Halve commits, inputs, or hops.', see: 'first-principles-debugging/4' },
          { title: 'Hypothesize', text: 'Write it down; flip 1 variable.', see: 'first-principles-debugging/10' },
          { title: 'Verify', text: 'Regression test + note the mechanism.', see: 'first-principles-debugging/11' },
        ],
      },
      {
        title: 'Specs, PR review & judgment', icon: 'listChecks', tone: 'blue',
        cards: [
          card('Spec-Driven AI Workflow', [{ steps: ['Write 1-paragraph spec: goal, invariants, edge cases & <b>non-goals</b>.', 'Assemble minimal <b>context pack</b> (relevant types, API contracts, tests).', 'Request a thin vertical slice — run tests/lints in the loop automatically.', 'Review shape & deletion opportunities before accepting next slice.'] }], ['spec-driven-ai/3', 'spec-driven-ai/4', 'spec-driven-ai/5', 'spec-driven-ai/11']),
          card('AI-PR Red Flags (Stop & Read)', [{ list: ['Plausible-looking <b>hallucinated APIs</b> or slopsquatted packages.', 'Missing <b>auth/BOLA</b> scope on new DB queries or tool calls.', 'Unbounded concurrency, <b>races</b>, N+1 loops, or unpaged RAM reads.', 'Swallowed errors (<code>catch {}</code>) & hollow tests asserting mocks.', 'Speculative helper abstractions nobody asked for.'] }], ['catching-ai-slop/3', 'catching-ai-slop/4', 'catching-ai-slop/6', 'catching-ai-slop/8', 'catching-ai-slop/10']),
          card('1-Page RFC & ADR Template', [{ kv: [['Problem', 'who hurts & measured baseline'], ['Goals / Non-goals', 'crisp boundary walls'], ['Design + Numbers', 'data model, QPS, cost, diagram'], ['Alternatives', '≥ 2 rejected + why'], ['Risks & Rollback', 'flags, blast radius, alerts'], ['ADR log', 'immutable Context → Decision → Conseq.']] }], ['technical-writing-rfcs/3', 'technical-writing-rfcs/4', 'technical-writing-rfcs/5', 'technical-writing-rfcs/6']),
          card('1-Way vs 2-Way Doors', [{ table: { head: ['', '2-Way (Reversible)', '1-Way (Irreversible)'], rows: [['Examples', 'UI tweak, flag, internal refactor', 'Public API, schema drop, vendor lock, crypto'], ['Process', 'Decide fast, ship, observe', 'Write RFC, review alternatives, sequence risk'], ['Bias', 'Speed + learning', 'Rigor + reversibility']] } }], ['engineering-judgment/2', 'engineering-judgment/3', 'engineering-judgment/5']),
        ],
      },
    ],
  ),
};
