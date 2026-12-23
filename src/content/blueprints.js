import { block, db, crowd, queue, zone, device, link } from './helpers.js';

export const EXTRA_BLUEPRINT_INDEX = [
  { id: 'ai-copilot' },
  { id: 'b2b-data-hub' },
  { id: 'agentic-platform' },
  { id: 'realtime-fintech' },
  { id: 'local-first-app' },
];

const copilotParts = {
  u: { name: 'Employees', icon: 'users', what: 'Authenticated users asking questions and calling approved internal tools.', since: 0, see: 'enterprise-auth/2' },
  gw: { name: 'Copilot Gateway', icon: 'shield', what: 'Checks Okta SSO/JWT, rate limits, PII redaction, and attaches user group claims.', since: 0, see: 'design-enterprise-copilot/2' },
  llm: { name: 'LLM Router / GPU', icon: 'sparkles', what: 'Routes simple tasks to small fast models and complex reasoning to frontier GPUs with continuous batching.', since: 0, see: 'ai-routing-economics/4' },
  vdb: { name: 'Vector DB (HNSW)', icon: 'layers', what: 'Stores embedded document chunks with ACL metadata filters applied before ranking.', since: 1, see: 'rag-systems/8' },
  bm25: { name: 'BM25 + Reranker', icon: 'search', what: 'Hybrid keyword search fused with HNSW and narrowed 50 → top 5 via cross-encoder.', since: 2, see: 'rag-hybrid-rerank/3' },
  cache: { name: 'Semantic Cache', icon: 'zap', what: 'Caches answers with no per-user data, and checks rights on each hit, to cut latency & cost.', since: 3, see: 'rag-hybrid-rerank/8' },
  audit: { name: 'Audit & Eval Store', icon: 'scroll', what: 'Immutable record of every prompt, citation, tool call, and user feedback for SOC 2 & weekly evals.', since: 4, see: 'enterprise-security-review/3' },
  sbx: { name: 'Tool Sandbox', icon: 'container', what: 'Ephemeral microVM sandbox executing SQL/code tools safely with zero prod-network access.', since: 5, see: 'mcp-multi-agent/10' },
};

const aiCopilot = {
  id: 'ai-copilot',
  title: 'An enterprise AI copilot',
  blurb: 'SSO-protected workplace AI: from a single RAG demo to multi-region ACL-filtered hybrid search, semantic caching, and sandboxed agents.',
  example: 'Think of Glean, Cursor Enterprise, or an internal bank knowledge assistant.',
  icon: 'sparkles',
  tone: 'violet',
  traits: ['ACL-first security', 'Latency & token budget', 'Audit & evals'],
  scale: { label: 'Queries / day', unit: 'queries/day', icon: 'activity' },
  assumes: 'Assumes average 600 input tokens, 250 output tokens, and 3× peak office-hours multiplier.',
  legend: ['req', 'res', ['mine', 'embedding'], ['write', 'audit / index']],
  gauges: [
    { key: 'qpd', label: 'Queries / day', icon: 'activity' },
    { key: 'ttft', label: 'First token', icon: 'timer' },
    { key: 'recall', label: 'Recall@5', icon: 'target' },
    { key: 'cost', label: 'Est. bill', icon: 'dollar' },
  ],
  parts: copilotParts,
  stages: [
    {
      users: '100', size: '100 queries / day', title: 'Pilot RAG behind SSO',
      values: { qpd: '100', ttft: '900 ms', recall: '72%', cost: '≈ $120 / mo' },
      story: ['A clean Day-3 vertical slice with Okta login and one managed LLM API call.', 'Focus on proving real answers on real customer documents first.'],
      adds: [
        { part: 'gw', why: 'Verify SSO identity before answering anything.', see: 'enterprise-auth/2' },
        { part: 'llm', why: 'Managed LLM endpoint gets you live in hours.', see: 'llm-inference/1' },
      ],
      skip: [{ name: 'Custom GPU cluster', why: 'Idle GPUs cost thousands while you have 100 queries/day.' }],
      next: ['Teams start asking questions about private internal docs and wikis.', 'Latency matters more once daily habits form.'],
      also: [{ text: 'Agree on one success metric and non-goals first.', see: 'fde-discovery/3' }],
      scene: {
        entities: { u: crowd(-15, -9, -4, 4, 4, 'pilot team'), gw: block(-1, 0, { s: 4, h: 42, color: 'green', glyph: 'shield', label: ['Copilot', 'Gateway'] }), llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM', 'API'] }) },
        links: { ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }), gl: link('gw', 'llm', ['gw', 'llm'], { heads: 'both' }) },
        flows: [{ route: ['ug', 'gl'], kind: 'req', rate: 1.5, bounce: true }],
      },
    },
    {
      users: '1K', size: '1K queries / day', title: 'ACL-filtered Vector DB',
      values: { qpd: '1K', ttft: '680 ms', recall: '78%', cost: '≈ $350 / mo' },
      story: ['Connect internal wiki/docs via webhooks into a vector database.', 'Filter document group permissions BEFORE chunks ever reach the prompt.'],
      adds: [{ part: 'vdb', why: 'HNSW index with pre-retrieval ACL filters.', see: 'rag-hybrid-rerank/6' }],
      skip: [{ name: 'Semantic cache', why: 'Repeat query volume is still low.' }],
      next: ['Exact ticket IDs and error codes start missing in pure vector search.'],
      also: [{ text: 'Sync ACL group revocations via SCIM.', see: 'enterprise-auth/3' }],
      scene: {
        entities: { u: crowd(-15, -9, -4, 4, 5, '1K / day'), gw: block(-2, 0, { s: 4, h: 42, color: 'green', glyph: 'shield', label: ['Gateway', 'ACL JWT'] }), vdb: db(8, 6, { r: 1.8, h: 38, glyph: 'layers', label: 'Vector DB' }), llm: block(12, -5, { s: 4, h: 44, color: 'purple', glyph: 'sparkles', label: ['LLM', '+ chunks'] }) },
        links: { ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }), gv: link('gw', 'vdb', ['gw', 'vdb'], { heads: 'both' }), gl: link('gw', 'llm', ['gw', 'llm'], { heads: 'both' }) },
        flows: [{ route: ['ug', 'gv'], kind: 'mine', rate: 1.8, bounce: true }, { route: ['gl'], kind: 'res', rate: 1.4, bounce: true }],
      },
    },
    {
      users: '10K', size: '10K queries / day', title: 'Hybrid Search & Reranker',
      values: { qpd: '10K', ttft: '520 ms', recall: '92%', cost: '≈ $1.4K / mo' },
      story: ['Users start pasting error codes and ticket numbers where pure vectors miss.', 'Add BM25 keyword search + cross-encoder reranking (50 → top 5).'],
      adds: [{ part: 'bm25', why: 'Boosts exact SKU/ID recall dramatically.', see: 'rag-hybrid-rerank/4' }],
      skip: [{ name: 'Self-hosted GPUs', why: 'Wait until API token spend passes ~$10K/mo.' }],
      next: ['Repeated HR/IT questions start dominating token spend.'],
      also: [{ text: 'Mask emails and secrets before prompt logging.', see: 'pii-governance/9' }],
      scene: {
        entities: { gw: block(-12, 0, { s: 4, h: 42, color: 'green', glyph: 'shield', label: ['Gateway', 'PII mask'] }), vdb: db(0, 6, { r: 1.7, h: 36, glyph: 'layers', label: 'HNSW' }), bm25: block(0, -6, { s: 3.4, h: 34, color: 'yellow', glyph: 'search', label: ['BM25 +', 'Rerank'] }), llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM', 'Top 5'] }) },
        links: { gv: link('gw', 'vdb', ['gw', 'vdb']), gb: link('gw', 'bm25', ['gw', 'bm25']), vl: link('vdb', 'llm', ['vdb', 'llm']), bl: link('bm25', 'llm', ['bm25', 'llm']) },
        flows: [{ route: ['gv', 'vl'], kind: 'mine', rate: 2.0 }, { route: ['gb', 'bl'], kind: 'req', rate: 2.0 }],
      },
    },
    {
      users: '100K', size: '100K queries / day', title: 'Semantic Cache cuts LLM bill 65%',
      values: { qpd: '100K', ttft: '210 ms', recall: '93%', cost: '≈ $4.8K / mo' },
      story: ['Repeated HR/IT questions hit the per-group semantic cache in 20 ms.', 'Only novel questions burn frontier LLM tokens.'],
      adds: [{ part: 'cache', why: 'High-threshold vector cache scoped per ACL group.', see: 'rag-hybrid-rerank/8' }],
      skip: [{ name: 'Global un-scoped cache', why: 'It would leak restricted answers across teams.' }],
      next: ['Compliance and InfoSec require tamper-evident answer logs.'],
      also: [{ text: 'Set hard token & rate quotas per tenant.', see: 'multi-tenancy/3' }],
      scene: {
        entities: { gw: block(-13, 0, { s: 4, h: 42, color: 'green', glyph: 'shield', label: ['Gateway', 'JWT'] }), cache: block(-2, 6, { s: 3.6, h: 36, color: 'yellow', glyph: 'zap', label: ['Sem Cache', 'per-group'] }), bm25: block(-2, -6, { s: 3.6, h: 36, color: 'blue', glyph: 'search', label: ['Hybrid +', 'Rerank'] }), llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM', 'Router'] }) },
        links: { gc: link('gw', 'cache', ['gw', 'cache'], { heads: 'both' }), gb: link('gw', 'bm25', ['gw', 'bm25']), bl: link('bm25', 'llm', ['bm25', 'llm']) },
        flows: [{ route: ['gc'], kind: 'res', rate: 3.0, bounce: true }, { route: ['gb', 'bl'], kind: 'mine', rate: 1.5 }],
      },
    },
    {
      users: '1M', size: '1M queries / day', title: 'Audit Logs & Continuous Evals',
      values: { qpd: '1M', ttft: '190 ms', recall: '94%', cost: '≈ $22K / mo' },
      story: ['Enterprise compliance demands proof of every cited answer and redaction.', 'Weekly automated eval suites catch prompt or embedding regressions before rollout.'],
      adds: [{ part: 'audit', why: 'Tamper-evident SOC 2 audit trail + eval flywheel.', see: 'design-enterprise-copilot/3' }],
      skip: [{ name: 'Skipping evals', why: 'Silent quality drift breaks customer trust immediately.' }],
      next: ['Token volume justifies self-hosted vLLM GPUs and sandboxed tool calls.'],
      also: [
        { text: 'Maintain a Day-1 InfoSec Trust Pack.', see: 'enterprise-security-review/2' },
        { text: 'Turn real production misses into golden CI eval gates.', see: 'ai-evals/3' },
      ],
      scene: {
        entities: { gw: block(-13, 0, { s: 4, h: 42, color: 'green', glyph: 'shield', label: ['Gateway', 'Rate+PII'] }), llm: block(0, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'sparkles', label: ['vLLM', 'Batching'] }), audit: db(13, 0, { r: 1.9, h: 42, glyph: 'scroll', label: 'Audit + Evals' }) },
        links: { gl: link('gw', 'llm', ['gw', 'llm'], { heads: 'both' }), la: link('llm', 'audit', ['llm', 'audit']) },
        flows: [{ route: ['gl'], kind: 'res', rate: 3.2, bounce: true }, { route: ['la'], kind: 'write', rate: 2.2 }],
      },
    },
    {
      users: '10M', size: '10M queries / day', title: 'Self-Hosted GPUs & Tool Sandboxes',
      values: { qpd: '10M', ttft: '160 ms', recall: '95%', cost: '≈ $85K / mo' },
      story: ['Dedicated vLLM clusters with PagedAttention + prefix caching slash unit cost.', 'Agent actions run inside isolated Firecracker microVM sandboxes with human approval gates.'],
      adds: [{ part: 'sbx', why: 'Isolated microVM execution for safe agent tools.', see: 'mcp-multi-agent/10' }],
      skip: [{ name: 'Unbounded agent loops', why: 'Always enforce step caps and dollar budgets.' }],
      next: ['At this scale, focus shifts to multi-region failover, air-gapped enterprise bundles, and fine-tuned small draft models.'],
      also: [
        { text: 'Use SSE for crisp 1-way token streaming.', see: 'net-ws-grpc-sse/1' },
        { text: 'Cut KV VRAM waste with PagedAttention.', see: 'llm-serving-scale/5' },
      ],
      scene: {
        entities: { gw: block(-14, 0, { s: 3.8, h: 40, color: 'green', glyph: 'shield', label: ['Edge GW', 'Anycast'] }), llm: block(-2, -5, { s: 4.4, h: 48, color: 'purple', glyph: 'cpu', label: ['vLLM GPU', 'Paged KV'] }), sbx: block(-2, 6, { s: 3.8, h: 38, color: 'blue', glyph: 'container', label: ['MicroVM', 'Sandbox'] }), audit: db(12, 0, { r: 1.9, h: 42, glyph: 'scroll', label: 'WORM Audit' }) },
        links: { gl: link('gw', 'llm', ['gw', 'llm'], { heads: 'both' }), ls: link('llm', 'sbx', ['llm', 'sbx'], { heads: 'both' }), la: link('llm', 'audit', ['llm', 'audit']) },
        flows: [{ route: ['gl'], kind: 'res', rate: 3.6, bounce: true }, { route: ['ls'], kind: 'mine', rate: 2.2, bounce: true }, { route: ['la'], kind: 'write', rate: 2.0 }],
      },
    },
  ],
};

const hubParts = {
  crm: { name: 'Customer CRMs', icon: 'building', what: 'Salesforce, HubSpot, Workday, SAP, and messy legacy SOAP/REST APIs.', since: 0, see: 'api-integrations/1' },
  sdk: { name: 'Connector SDK', icon: 'puzzle', what: 'Uniform auth, cursor pagination, schema mapping, and HMAC webhook verifier.', since: 0, see: 'design-customer-sync-hub/2' },
  raw: { name: 'Raw Archive (S3)', icon: 'box', what: 'Immutable original payloads so mapping bugs can be replayed without re-fetching.', since: 1, see: 'data-lakehouse/3' },
  kafka: { name: 'Kafka + CDC', icon: 'activity', what: 'Decouples ingestion spikes from downstream transforms and captures every delete.', since: 2, see: 'cdc-pipelines/2' },
  dlq: { name: 'DLQ & Replay UI', icon: 'alert', what: 'Quarantines bad rows and lets customers inspect errors and replay in one click.', since: 3, see: 'api-integrations/4' },
  olap: { name: 'ClickHouse OLAP', icon: 'chartLine', what: 'Columnar analytics store serving live sync health and KPI charts in 20 ms.', since: 4, see: 'realtime-analytics/2' },
  silo: { name: 'VIP Silo + PrivateLink', icon: 'lock', what: 'Dedicated DB, BYOK KMS key, and PrivateLink networking for regulated enterprises.', since: 5, see: 'multi-tenancy/4' },
};

const b2bDataHub = {
  id: 'b2b-data-hub',
  title: 'A B2B integration & data hub',
  blurb: 'Sync customer CRMs, ERPs, and warehouses reliably — from 10 pilot tenants to 100K isolated enterprise pipelines.',
  example: 'Think of Fivetran, Merge.dev, Segment, or an FDE-built enterprise hub.',
  icon: 'puzzle',
  tone: 'blue',
  traits: ['Messy external schemas', 'Per-tenant quotas', 'Zero lost rows'],
  scale: { label: 'Tenants', unit: 'tenants', icon: 'building' },
  assumes: 'Assumes ~50k changed records per tenant per day with bursty morning syncs.',
  legend: ['req', 'res', ['write', 'canonical row'], ['poison', 'DLQ row']],
  gauges: [
    { key: 'tenants', label: 'Tenants', icon: 'building' },
    { key: 'lag', label: 'Sync lag', icon: 'clock' },
    { key: 'drift', label: 'Schema breaks', icon: 'braces' },
    { key: 'bill', label: 'Est. bill', icon: 'dollar' },
  ],
  parts: hubParts,
  stages: [
    {
      users: '10', size: '10 tenants', title: 'One clean Connector SDK',
      values: { tenants: '10', lag: '5 min', drift: 'absorbed', bill: '≈ $180 / mo' },
      story: ['Skip one-off scripts right from day one with a tiny 4-method Connector SDK.', 'Normalize every customer schema into one canonical model.'],
      adds: [{ part: 'sdk', why: 'Auth, paging, mapping, and retries in one place.', see: 'design-customer-sync-hub/2' }],
      skip: [{ name: 'Kafka cluster', why: 'A simple worker pool handles 10 tenants easily.' }],
      next: ['Mapping bugs require replaying old data without hammering customer APIs.'],
      also: [{ text: 'Wrap messy schemas behind an ACL adapter.', see: 'api-integrations/2' }],
      scene: {
        entities: { crm: crowd(-15, -9, -4, 4, 4, '10 CRMs'), sdk: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'puzzle', label: ['Connector', 'SDK'] }), core: db(13, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Canonical DB' }) },
        links: { a: link('crm', 'sdk', ['crm', 'sdk']), b: link('sdk', 'core', ['sdk', 'core']) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 1.8 }],
      },
    },
    {
      users: '100', size: '100 tenants', title: 'Archive raw payloads in S3',
      values: { tenants: '100', lag: '30 s', drift: '0 breaks', bill: '≈ $600 / mo' },
      story: ['Mapping rules always evolve. Storing untouched Bronze JSON lets you replay history without hitting customer APIs again.'],
      adds: [{ part: 'raw', why: 'Immutable safety net for schema fixes.', see: 'data-lakehouse/3' }],
      skip: [{ name: 'Dedicated per-tenant DBs', why: 'Postgres RLS pool works efficiently here.' }],
      next: ['Morning sync spikes start creating noisy-neighbor backlogs.'],
      also: [{ text: 'Verify HMAC signatures on every webhook.', see: 'webhooks-sync/2' }],
      scene: {
        entities: { crm: crowd(-15, -9, -4, 4, 5, '100 CRMs'), sdk: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'puzzle', label: ['SDK +', 'Webhooks'] }), raw: db(12, -6, { r: 1.7, h: 36, glyph: 'box', label: 'Raw S3' }), core: db(12, 6, { r: 1.8, h: 38, glyph: 'database', label: 'Pool + RLS' }) },
        links: { a: link('crm', 'sdk', ['crm', 'sdk']), b: link('sdk', 'raw', ['sdk', 'raw']), c: link('sdk', 'core', ['sdk', 'core']) },
        flows: [{ route: ['a'], kind: 'req', rate: 2.2 }, { route: ['b'], kind: 'write', rate: 1.2 }, { route: ['c'], kind: 'res', rate: 2.0 }],
      },
    },
    {
      users: '1K', size: '1K tenants', title: 'Kafka + fair-share scheduler',
      values: { tenants: '1K', lag: '< 5 s', drift: '0 breaks', bill: '≈ $2.4K / mo' },
      story: ['One huge customer syncing 5M rows must never delay 999 smaller tenants.', 'Buffer every change in Kafka with per-tenant rate quotas.'],
      adds: [{ part: 'kafka', why: 'Absorbs bursts and enables full replay.', see: 'cdc-pipelines/2' }],
      skip: [{ name: 'Active-active multi-region', why: 'Wait until global SLAs require it.' }],
      next: ['Support tickets rise whenever one customer sends malformed payloads.'],
      also: [{ text: 'Enforce backward-compatible Schema Registry.', see: 'cdc-pipelines/4' }],
      scene: {
        entities: { sdk: block(-12, 0, { s: 4, h: 42, color: 'green', glyph: 'puzzle', label: ['SDK', 'Quotas'] }), kafka: queue(-1, 0, 5, [1, 0]), core: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Canonical DB' }) },
        links: { a: link('sdk', 'kafka', ['sdk', 'kafka']), b: link('kafka', 'core', ['kafka', 'core']) },
        flows: [{ route: ['a', 'b'], kind: 'write', rate: 3.4 }],
      },
    },
    {
      users: '10K', size: '10K tenants', title: 'DLQ & Self-Serve Replay UI',
      values: { tenants: '10K', lag: '< 5 s', drift: '0 breaks', bill: '≈ $7.5K / mo' },
      story: ['Bad customer payloads never crash a pipeline — they land in a DLQ surfaced directly inside your customer’s Sync Health UI.'],
      adds: [{ part: 'dlq', why: 'Ends “did my data sync?” support tickets.', see: 'design-customer-sync-hub/3' }],
      skip: [{ name: 'Manual SSH row patching', why: 'Self-serve replay scales 100× better.' }],
      next: ['Heavy tenant dashboards start stressing write-primary Postgres CPU.'],
      also: [{ text: 'Validate schemas strictly at ingestion.', see: 'api-integrations/4' }],
      scene: {
        entities: { sdk: block(-12, 0, { s: 4, h: 42, color: 'green', glyph: 'puzzle', label: ['Schema', 'Validator'] }), core: db(4, -6, { r: 1.8, h: 38, glyph: 'database', label: 'Clean Rows' }), dlq: queue(4, 6, 3, [1, 0], { color: '#e5534b' }), ui: block(14, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'window', label: ['Replay', 'UI'] }) },
        links: { a: link('sdk', 'core', ['sdk', 'core']), b: link('sdk', 'dlq', ['sdk', 'dlq'], { style: 'dashed' }), c: link('dlq', 'ui', ['dlq', 'ui']) },
        flows: [{ route: ['a'], kind: 'res', rate: 3.2 }, { route: ['b', 'c'], kind: 'poison', rate: 0.5 }],
      },
    },
    {
      users: '50K', size: '50K tenants', title: 'Real-Time OLAP Dashboards',
      values: { tenants: '50K', lag: '< 2 s', drift: '0 breaks', bill: '≈ $19K / mo' },
      story: ['Move customer dashboards off transactional Postgres into columnar ClickHouse with materialized rollups.'],
      adds: [{ part: 'olap', why: '20 ms tenant dashboards with zero DB contention.', see: 'realtime-analytics/2' }],
      skip: [{ name: 'Running GROUP BY on OLTP', why: 'Columnar OLAP is 100× faster for analytics.' }],
      next: ['Regulated banking & healthcare deals ask for private VPC connectivity and BYOK.'],
      also: [{ text: 'Keep PII tokenized in analytics.', see: 'pii-governance/2' }],
      scene: {
        entities: { kafka: queue(-12, 0, 4, [1, 0]), core: db(4, -6, { r: 1.8, h: 38, glyph: 'database', label: 'Postgres RLS' }), olap: db(4, 6, { r: 1.9, h: 40, glyph: 'chartLine', label: 'ClickHouse' }) },
        links: { a: link('kafka', 'core', ['kafka', 'core']), b: link('kafka', 'olap', ['kafka', 'olap']) },
        flows: [{ route: ['a'], kind: 'write', rate: 2.6 }, { route: ['b'], kind: 'res', rate: 2.6 }],
      },
    },
    {
      users: '100K', size: '100K tenants', title: 'Hybrid Pool + VIP Silos & PrivateLink',
      values: { tenants: '100K', lag: '< 2 s', drift: '0 breaks', bill: '≈ $42K / mo' },
      story: ['98% of tenants run efficiently on the RLS pool; banks and hospitals get dedicated BYOK silo DBs reachable via PrivateLink.'],
      adds: [{ part: 'silo', why: 'Unlocks regulated enterprise deals without forks.', see: 'cloud-networking/3' }],
      skip: [{ name: 'Separate code forks', why: 'One core platform + Terraform configs only.' }],
      next: ['Focus shifts to regional data residency (EU/US/APAC), automated canary connector rollouts, and zero-downtime schema evolution.'],
      also: [{ text: 'Stamp identical silos via Terraform modules.', see: 'iac-environments/3' }],
      scene: {
        entities: { sdk: block(-12, 0, { s: 4, h: 44, color: 'green', glyph: 'signpost', label: ['Tenant', 'Router'] }), pool: db(6, -6, { r: 1.9, h: 40, glyph: 'database', label: 'Shared Pool' }), silo: db(6, 6, { r: 1.9, h: 40, glyph: 'lock', label: 'VIP Silo + BYOK' }) },
        links: { a: link('sdk', 'pool', ['sdk', 'pool']), b: link('sdk', 'silo', ['sdk', 'silo']) },
        flows: [{ route: ['a'], kind: 'res', rate: 3.4 }, { route: ['b'], kind: 'mine', rate: 1.6 }],
      },
    },
  ],
};

// ───────────────────────────────────────────────────────────────────────────
// 3. Autonomous AI Agent & MCP Platform (100 → 10M runs / day)
// ───────────────────────────────────────────────────────────────────────────
const agentParts = {
  u: { name: 'Users & Workflows', icon: 'users', what: 'People and automated triggers launching multi-step agent tasks with budgets and deadlines.', since: 0, see: 'ai-agents/1' },
  gw: { name: 'Policy & Auth Gate', icon: 'shield', what: 'Deterministic allowlist rules outside the model: taint tagging, PII redaction, spend caps, and human write approvals.', since: 2, see: 'ai-security-guardrails/7' },
  router: { name: 'LLM Router', icon: 'signpost', what: 'Cascades rules → fast small model → frontier fallback while pinning shared prefixes for cache hits.', since: 0, see: 'ai-routing-economics/4' },
  mcp: { name: 'MCP Gateway', icon: 'puzzle', what: 'Centralizes OAuth, RBAC, and audits across tools while loading tool schemas lazily to keep prompts lean.', since: 1, see: 'mcp-multi-agent/4' },
  tools: { name: 'Tool Backends', icon: 'workflow', what: 'CRM, ticket, repo, and read-only SQL connectors exposed through uniform MCP contracts.', since: 0, see: 'mcp-multi-agent/2' },
  mem: { name: 'Tiered Memory', icon: 'layers', what: 'Separates working, episodic, and semantic memory with strict per-tenant isolation and write-back sanitization.', since: 3, see: 'mcp-multi-agent/8' },
  chk: { name: 'Checkpoint Store', icon: 'database', what: 'Saves durable run state at every step so approvals, timeouts, and crashed pods resume without losing progress.', since: 3, see: 'mcp-multi-agent/11' },
  sbx: { name: 'Firecracker Sandbox', icon: 'container', what: 'Boots ephemeral microVMs in milliseconds to run generated code or SQL with zero prod-network egress.', since: 4, see: 'mcp-multi-agent/10' },
  trace: { name: 'Eval & Trace Store', icon: 'scroll', what: 'Captures every tool call and span to drive golden CI gates, calibrated LLM judges, and drift alerts.', since: 5, see: 'ai-evals/2' },
  gpu: { name: 'Disaggregated vLLM', icon: 'cpu', what: 'Dedicated prefill and decode GPU pools with PagedAttention and RadixAttention prefix sharing.', since: 5, see: 'llm-serving-scale/10' },
};

const agenticPlatform = {
  id: 'agentic-platform',
  title: 'An autonomous AI agent & MCP platform',
  blurb: 'Multi-step agents that act safely across tools: from one ReAct loop to MCP gateways, deterministic policy gates, Firecracker sandboxes, and disaggregated vLLM GPUs.',
  example: 'Think of a coding agent fleet, support automation platform, or internal research orchestrator.',
  icon: 'bot',
  tone: 'amber',
  traits: ['Tool-use safety', 'Multi-hop state', 'Token & GPU FinOps'],
  scale: { label: 'Agent runs / day', unit: 'runs/day', icon: 'bot' },
  assumes: 'Assumes ~6 tool calls per run, 3.5K average context tokens, and 4× peak burst traffic.',
  legend: ['req', 'res', ['mine', 'tool / MCP'], ['write', 'trace / state'], ['poison', 'blocked action']],
  gauges: [
    { key: 'runs', label: 'Runs / day', icon: 'activity' },
    { key: 'p95', label: 'Run p95', icon: 'timer' },
    { key: 'pass', label: 'pass^3', icon: 'target' },
    { key: 'cost', label: 'Cost / 1K runs', icon: 'dollar' },
  ],
  parts: agentParts,
  stages: [
    {
      users: '100', size: '100 runs / day', title: 'One ReAct loop & typed tools',
      values: { runs: '100', p95: '18 s', pass: '64%', cost: '≈ $42' },
      story: ['Start with a single bounded ReAct loop and 3–5 well-documented tools backed by a managed LLM.', 'Constrain every tool call with JSON Schema token masks instead of fragile string parsing.'],
      adds: [
        { part: 'router', name: 'Managed LLM loop', why: 'Ship fast with structured outputs and step caps.', see: 'ai-agents/8' },
        { part: 'tools', why: 'Keep tool interfaces minimal, typed, and idempotent.', see: 'context-engineering/9' },
      ],
      skip: [
        { name: 'Multi-agent swarms', why: 'One loop with clear tools beats five chatting agents at this size.' },
        { name: 'Dedicated GPU fleet', why: 'API tokens cost far less than idle GPUs.' },
      ],
      next: ['Teams ask to connect dozens of internal APIs and MCP servers.', 'Huge tool lists start bloating prompt context and raising errors.'],
      also: [
        { text: 'Guard every loop with max steps and retry caps.', see: 'ai-agents/10' },
        { text: 'Design crisp tool schemas like public APIs.', see: 'context-engineering/10' },
      ],
      scene: {
        entities: {
          u: crowd(-15, -9, -4, 4, 4, '100 runs/d'),
          router: block(-1, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['ReAct', 'LLM Loop'] }),
          tools: block(12, 0, { s: 4, h: 40, color: 'blue', glyph: 'workflow', label: ['3–5 Typed', 'Tools'] }),
        },
        links: {
          ur: link('u', 'router', ['u', 'router'], { heads: 'both' }),
          rt: link('router', 'tools', ['router', 'tools'], { heads: 'both' }),
        },
        flows: [{ route: ['ur'], kind: 'req', rate: 1.4, bounce: true }, { route: ['rt'], kind: 'mine', rate: 1.8, bounce: true }],
      },
    },
    {
      users: '1K', size: '1K runs / day', title: 'MCP Gateway & lazy tool loading',
      values: { runs: '1K', p95: '14 s', pass: '74%', cost: '≈ $29' },
      story: ['Tool sprawl breaks N×M custom wrappers fast. Standardize behind one MCP Gateway that enforces OAuth and audits every call.', 'Expose only a search-and-fetch catalog up front so agents load full tool schemas lazily on demand.'],
      adds: [
        { part: 'mcp', why: 'Collapses M×N wrappers into one gated catalog with lazy loading.', see: 'mcp-multi-agent/5' },
      ],
      skip: [
        { name: 'Dumping 80 schemas per prompt', why: 'Tool bloat confuses selection and burns input tokens.' },
      ],
      next: ['Prompt injections inside tickets or emails can trick agents into unsafe writes.'],
      also: [
        { text: 'Separate Tools, Resources, and Prompts cleanly.', see: 'mcp-multi-agent/3' },
        { text: 'Polish the Agent-Computer Interface before swapping models.', see: 'ai-agents/9' },
      ],
      scene: {
        entities: {
          u: crowd(-15, -9, -4, 4, 5, '1K runs/d'),
          router: block(-3, 0, { s: 4, h: 44, color: 'purple', glyph: 'signpost', label: ['LLM', 'Router'] }),
          mcp: block(6, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'puzzle', label: ['MCP GW', 'Lazy Tools'] }),
          tools: block(15, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'workflow', label: ['MCP', 'Servers'] }),
        },
        links: {
          ur: link('u', 'router', ['u', 'router'], { heads: 'both' }),
          rm: link('router', 'mcp', ['router', 'mcp'], { heads: 'both' }),
          mt: link('mcp', 'tools', ['mcp', 'tools'], { heads: 'both' }),
        },
        flows: [
          { route: ['ur'], kind: 'req', rate: 1.8, bounce: true },
          { route: ['rm', 'mt'], kind: 'mine', rate: 2.2, bounce: true },
        ],
      },
    },
    {
      users: '10K', size: '10K runs / day', title: 'Policy gates & OWASP Agentic defenses',
      values: { runs: '10K', p95: '11 s', pass: '82%', cost: '≈ $19' },
      story: ['Never ask an LLM to police itself. Place a deterministic policy gate outside the model to verify permissions, taint tags, and parameter bounds.', 'Pause irreversible writes for explicit human approval before forwarding through the MCP Gateway.'],
      adds: [
        { part: 'gw', why: 'Deterministic policy checks block confused-deputy calls.', see: 'ai-security-guardrails/7' },
      ],
      skip: [
        { name: 'Prompt-only guardrails', why: 'Indirect injections bypass "never do X" instructions.' },
      ],
      next: ['Long-running sessions forget context, crash mid-task, or leak memories across tenants.'],
      also: [
        { text: 'Tag untrusted web/doc text with dual-context isolation.', see: 'ai-security-guardrails/8' },
        { text: 'Pause for human approval on destructive writes.', see: 'ai-agents/11' },
      ],
      scene: {
        entities: {
          u: crowd(-16, -10, -4, 4, 6, '10K runs/d'),
          gw: block(-5, 0, { s: 3.8, h: 44, color: 'green', glyph: 'shield', label: ['Policy', 'Gate'] }),
          router: block(4, -5, { s: 3.8, h: 44, color: 'purple', glyph: 'signpost', label: ['LLM', 'Cascade'] }),
          mcp: block(5, 6, { s: 3.6, h: 40, color: 'orange', glyph: 'puzzle', label: ['MCP GW', 'OAuth'] }),
          tools: block(15, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'workflow', label: ['Tools', 'Allowlist'] }),
        },
        links: {
          ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }),
          gr: link('gw', 'router', ['gw', 'router'], { heads: 'both' }),
          gm: link('gw', 'mcp', ['gw', 'mcp'], { heads: 'both' }),
          mt: link('mcp', 'tools', ['mcp', 'tools'], { heads: 'both' }),
        },
        flows: [
          { route: ['ug', 'gr'], kind: 'req', rate: 2.4, bounce: true },
          { route: ['gm', 'mt'], kind: 'mine', rate: 2.0, bounce: true },
          { route: ['gm'], kind: 'poison', rate: 0.45 },
        ],
      },
    },
    {
      users: '100K', size: '100K runs / day', title: 'Tiered memory & tenant isolation',
      values: { runs: '100K', p95: '9.5 s', pass: '87%', cost: '≈ $12' },
      story: ['Split memory into short working state, episodic run logs, and sanitized semantic memory scoped strictly by tenant ID.', 'Checkpoint every graph hop into durable storage so human approvals and pod restarts resume identically.'],
      adds: [
        { part: 'mem', why: 'Working, episodic, and semantic memory with tenant fences.', see: 'mcp-multi-agent/9' },
        { part: 'chk', why: 'Durable checkpoints + trace_id propagation across hops.', see: 'mcp-multi-agent/11' },
      ],
      skip: [
        { name: 'Unfiltered auto-memory writes', why: 'One poisoned page persists across future sessions.' },
      ],
      next: ['Customers want agents to execute generated Python, SQL, and shell commands safely.'],
      also: [
        { text: 'Pin static system & tool prefixes to cut input cost.', see: 'ai-routing-economics/5' },
        { text: 'Namespace vector stores, caches, and queues by tenant.', see: 'multi-tenancy/7' },
      ],
      scene: {
        entities: {
          gw: block(-14, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Policy', 'Gate'] }),
          router: block(-4, 0, { s: 4, h: 46, color: 'purple', glyph: 'signpost', label: ['LLM', 'Cascade'] }),
          mem: db(7, -7, { r: 1.7, h: 36, glyph: 'layers', color: 'store', label: 'Tiered Mem' }),
          chk: db(7, 7, { r: 1.7, h: 36, glyph: 'database', label: 'Checkpoints' }),
          mcp: block(15, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'puzzle', label: ['MCP GW', 'RBAC'] }),
        },
        links: {
          gr: link('gw', 'router', ['gw', 'router'], { heads: 'both' }),
          rm: link('router', 'mem', ['router', 'mem'], { heads: 'both' }),
          rc: link('router', 'chk', ['router', 'chk']),
          rx: link('router', 'mcp', ['router', 'mcp'], { heads: 'both' }),
        },
        flows: [
          { route: ['gr'], kind: 'req', rate: 2.8, bounce: true },
          { route: ['rm'], kind: 'mine', rate: 1.8, bounce: true },
          { route: ['rc'], kind: 'write', rate: 2.0 },
          { route: ['rx'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      users: '1M', size: '1M runs / day', title: 'Firecracker microVM sandbox',
      values: { runs: '1M', p95: '7.2 s', pass: '91%', cost: '≈ $7.80' },
      story: ['Running agent-generated code inside shared containers risks host breakout and secret theft.', 'Isolate execution inside ephemeral Firecracker microVMs with strict egress allowlists, read-only mounts, and automatic teardown.'],
      adds: [
        { part: 'sbx', why: 'Hardware-virtualized microVMs with zero prod network access.', see: 'mcp-multi-agent/10' },
      ],
      skip: [
        { name: 'Shared Docker-in-Docker', why: 'Containers share a host kernel — not a hard tenant boundary.' },
      ],
      next: ['Frontier API bills dominate unit economics and prompt tweaks need automated regression proof.'],
      also: [
        { text: 'Enforce Least Agency and lock down outbound egress.', see: 'ai-security-guardrails/6' },
        { text: 'Cap per-tenant tokens with spend circuit breakers.', see: 'ai-routing-economics/10' },
      ],
      scene: {
        entities: {
          sbxZone: zone(3, 15, -1, 12, 'SANDBOX'),
          gw: block(-14, 0, { s: 3.6, h: 42, color: 'green', glyph: 'shield', label: ['Policy', 'Gate'] }),
          router: block(-4, 0, { s: 4, h: 46, color: 'purple', glyph: 'signpost', label: ['LLM', 'Cascade'] }),
          mem: db(8, -8, { r: 1.7, h: 36, glyph: 'layers', color: 'store', label: 'Tiered Mem' }),
          sbx: block(9, 5, { s: 4, h: 38, color: 'slab', glyph: 'container', label: ['Firecracker', 'MicroVM'] }),
          chk: queue(-4, 9, 4, [1, 0]),
        },
        links: {
          gr: link('gw', 'router', ['gw', 'router'], { heads: 'both' }),
          rm: link('router', 'mem', ['router', 'mem'], { heads: 'both' }),
          rs: link('router', 'sbx', ['router', 'sbx'], { heads: 'both' }),
          rc: link('router', 'chk', ['router', 'chk']),
        },
        flows: [
          { route: ['gr'], kind: 'req', rate: 3.2, bounce: true },
          { route: ['rm'], kind: 'mine', rate: 1.8, bounce: true },
          { route: ['rs'], kind: 'mine', rate: 2.4, bounce: true },
          { route: ['rc'], kind: 'write', rate: 2.0 },
        ],
      },
    },
    {
      users: '10M', size: '10M runs / day', title: 'Eval flywheel & disaggregated vLLM GPUs',
      values: { runs: '10M', p95: '4.8 s', pass: '94%', cost: '≈ $3.10' },
      story: ['At 10M runs/day, prefill spikes must not stall streaming decode tokens. Split GPU pools with PagedAttention and RadixAttention prefix trees.', 'Feed every production trace into calibrated LLM judges and golden CI evals tracking pass^k reliability.'],
      adds: [
        { part: 'trace', why: 'Trace sampling + human-calibrated judges catch silent drift.', see: 'ai-evals/3' },
        { part: 'gpu', why: 'Disaggregated prefill/decode pools cut tail TTFT & cost.', see: 'llm-serving-scale/10' },
      ],
      skip: [
        { name: 'Chasing pass@k alone', why: 'Enterprise workflows care about consistent pass^k.' },
      ],
      next: ['At this scale, work centers on fine-tuned small specialist models, multi-region GPU failover, and continuous red-teaming in CI.'],
      also: [
        { text: 'Share KV prefixes across agent hops via RadixAttention.', see: 'llm-serving-scale/6' },
        { text: 'Calibrate judges via TPR/TNR against human labels.', see: 'ai-evals/9' },
        { text: 'Track KV pressure instead of raw GPU use.', see: 'llm-serving-scale/11' },
      ],
      scene: {
        entities: {
          gpuZone: zone(-9, 1, -11, 2, 'GPU POOL'),
          sbxZone: zone(3, 15, 1, 12, 'SANDBOX'),
          gw: block(-15, 0, { s: 3.4, h: 40, color: 'green', glyph: 'shield', label: ['Policy', 'Edge GW'] }),
          gpu: block(-4, -5, { s: 4.2, h: 48, color: 'purple', glyph: 'cpu', label: ['vLLM', 'P / D'] }),
          mcp: block(-4, 7, { s: 3.6, h: 38, color: 'orange', glyph: 'puzzle', label: ['MCP GW', 'Lazy'] }),
          mem: db(10, -7, { r: 1.7, h: 36, glyph: 'layers', color: 'store', label: 'Memory' }),
          sbx: block(9, 6, { s: 3.8, h: 38, color: 'slab', glyph: 'container', label: ['MicroVM', 'Pool'] }),
          trace: db(2, 17, { r: 1.7, h: 40, glyph: 'scroll', label: 'Traces/Evals' }),
        },
        links: {
          gg: link('gw', 'gpu', ['gw', 'gpu'], { heads: 'both' }),
          gm: link('gw', 'mcp', ['gw', 'mcp'], { heads: 'both' }),
          gr: link('gpu', 'mem', ['gpu', 'mem'], { heads: 'both' }),
          ms: link('mcp', 'sbx', ['mcp', 'sbx'], { heads: 'both' }),
          gt: link('gpu', 'trace', ['gpu', 'trace']),
          mt: link('mcp', 'trace', ['mcp', 'trace']),
        },
        flows: [
          { route: ['gg'], kind: 'res', rate: 3.8, bounce: true },
          { route: ['gm', 'ms'], kind: 'mine', rate: 2.6, bounce: true },
          { route: ['gr'], kind: 'mine', rate: 1.6, bounce: true },
          { route: ['gt'], kind: 'write', rate: 2.2 },
          { route: ['mt'], kind: 'write', rate: 1.5 },
        ],
      },
    },
  ],
};

// ───────────────────────────────────────────────────────────────────────────
// 4. High-Trust Payments & Fraud Ledger (1K → 100M tx / day)
// ───────────────────────────────────────────────────────────────────────────
const fintechParts = {
  u: { name: 'Checkout & Cards', icon: 'users', what: 'Tokenized payment intents arriving from browsers, apps, and recurring billing.', since: 0, see: 'design-payments/11' },
  gw: { name: 'Idempotent Pay API', icon: 'shield', what: 'Requires Idempotency-Key on every write and enforces strict forward-only payment states.', since: 0, see: 'design-payments/2' },
  psp: { name: 'PSP Routers', icon: 'creditCard', what: 'Primary and backup card processors with circuit breakers; never retries ambiguous charges blindly.', since: 0, see: 'design-payments/8' },
  ledger: { name: 'Double-Entry Ledger', icon: 'database', what: 'Append-only journal of balanced debits and credits under strict isolation; balances are never overwritten.', since: 1, see: 'design-payments/3' },
  outbox: { name: 'Outbox Relay', icon: 'inbox', what: 'Stores ledger rows and outbound events in one DB transaction to eliminate dual-write gaps.', since: 2, see: 'design-payments/4' },
  kafka: { name: 'Kafka Event Log', icon: 'waves', what: 'Durable stream partitioned by card_token so per-card fraud velocity preserves exact order.', since: 3, see: 'design-fraud-detection/4' },
  flink: { name: 'Flink Velocity Job', icon: 'activity', what: 'Continuously updates 1-minute, 1-hour, and 24-hour rolling counters across millions of cards.', since: 3, see: 'design-fraud-detection/5' },
  redis: { name: 'Redis Features', icon: 'zap', what: 'Compact TTL-bounded online feature store serving fraud counters in ~2 ms.', since: 3, see: 'design-fraud-detection/6' },
  scorer: { name: 'Fraud Scorer', icon: 'gauge', what: 'Rules + GBDT + graph ensemble under 50 ms deciding approve, 3DS challenge, or decline.', since: 4, see: 'design-fraud-detection/7' },
  recon: { name: 'Settlement Recon', icon: 'listChecks', what: 'Nightly matcher reconciling internal double-entry ledgers against bank and PSP settlement files.', since: 5, see: 'design-payments/10' },
  cell: { name: 'Regional Cell', icon: 'globe', what: 'Isolated regional stack limiting blast radius with shuffle sharding and static stability.', since: 5, see: 'redundancy/5' },
};

const realtimeFintech = {
  id: 'realtime-fintech',
  title: 'A high-trust payments & fraud ledger',
  blurb: 'Zero lost cents at speed: from an idempotent payment API to a double-entry ledger, transactional outbox, <50 ms Flink+Redis fraud scoring, and isolated regional cells.',
  example: 'Think of Stripe, Adyen, or a high-volume digital wallet and card issuing platform.',
  icon: 'creditCard',
  tone: 'red',
  traits: ['Zero lost cents', '<50 ms fraud gate', 'Cell isolation'],
  scale: { label: 'Transactions / day', unit: 'tx/day', icon: 'creditCard' },
  assumes: 'Assumes 8× peak spikes during retail launches, 30-day hot window, and strict zero-PAN tokenization.',
  legend: ['req', 'res', ['write', 'ledger / outbox'], ['msg', 'Kafka / Flink'], ['attack', 'blocked fraud']],
  gauges: [
    { key: 'txd', label: 'Tx / day', icon: 'activity' },
    { key: 'fraud', label: 'Fraud gate', icon: 'timer' },
    { key: 'drift', label: 'Ledger drift', icon: 'target' },
    { key: 'cost', label: 'Infra / 1K tx', icon: 'dollar' },
  ],
  parts: fintechParts,
  stages: [
    {
      users: '1K', size: '1K tx / day', title: 'Idempotency keys & tokenized cards',
      values: { txd: '1K', fraud: 'PSP rules', drift: '$0.00', cost: '≈ $0.45' },
      story: ['The most expensive bug in payments is a retried POST that charges a buyer twice. Require an Idempotency-Key on every charge from day one.', 'Keep raw card PANs off your servers by vaulting tokens directly with your payment processor.'],
      adds: [
        { part: 'gw', why: 'Safe retries + strict CREATED → AUTH → CAPTURED state machine.', see: 'design-payments/2' },
        { part: 'psp', why: 'One tokenized PSP handles card collection & compliance scope.', see: 'design-payments/11' },
      ],
      skip: [
        { name: 'Custom ML fraud stack', why: 'PSP built-in rules cover low-volume chargebacks.' },
      ],
      next: ['Refunds, disputes, and fees turn mutable balance columns into silent accounting drift.'],
      also: [
        { text: 'Enforce forward-only state transitions.', see: 'design-payments/5' },
        { text: 'Authorize at checkout, capture on shipment.', see: 'design-payments/6' },
      ],
      scene: {
        entities: {
          u: crowd(-15, -9, -4, 4, 4, '1K tx/day'),
          gw: block(-1, 0, { s: 4.2, h: 44, color: 'green', glyph: 'shield', label: ['Pay API', 'Idempotent'] }),
          psp: block(12, 0, { s: 4, h: 42, color: 'purple', glyph: 'creditCard', label: ['PSP', 'Tokenized'] }),
        },
        links: {
          ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }),
          gp: link('gw', 'psp', ['gw', 'psp'], { heads: 'both' }),
        },
        flows: [{ route: ['ug', 'gp'], kind: 'req', rate: 1.4, bounce: true }],
      },
    },
    {
      users: '10K', size: '10K tx / day', title: 'Double-entry ledger & strict isolation',
      values: { txd: '10K', fraud: 'PSP rules', drift: '$0.00', cost: '≈ $0.28' },
      story: ['Replace mutable balance fields with an immutable append-only ledger where every transfer writes matching debit and credit legs summing to zero.', 'Guard concurrency with atomic constraints and Serializable/repeatable isolation — never holding DB locks over a network call to a PSP.'],
      adds: [
        { part: 'ledger', why: 'Immutable journal proves where every single cent went.', see: 'design-payments/3' },
      ],
      skip: [
        { name: 'Streaming velocity cluster', why: 'Simple database checks still cover 10K tx/day.' },
      ],
      next: ['Dual-writing the ledger and webhook queue causes lost payout notifications during crashes.'],
      also: [
        { text: 'Catch lost updates with optimistic versions or atomic SQL.', see: 'db-mvcc-isolation/6' },
        { text: 'Never make external HTTP calls inside DB locks.', see: 'db-mvcc-isolation/7' },
      ],
      scene: {
        entities: {
          u: crowd(-15, -9, -4, 4, 5, '10K tx/day'),
          gw: block(-2, 0, { s: 4.2, h: 44, color: 'green', glyph: 'shield', label: ['Pay API', 'State Mach'] }),
          ledger: db(9, 6, { r: 1.9, h: 42, glyph: 'database', label: 'Ledger DB' }),
          psp: block(12, -5, { s: 3.8, h: 40, color: 'purple', glyph: 'creditCard', label: ['PSP', 'Primary'] }),
        },
        links: {
          ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }),
          gl: link('gw', 'ledger', ['gw', 'ledger'], { heads: 'both' }),
          gp: link('gw', 'psp', ['gw', 'psp'], { heads: 'both' }),
        },
        flows: [
          { route: ['ug', 'gp'], kind: 'req', rate: 1.8, bounce: true },
          { route: ['gl'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      users: '100K', size: '100K tx / day', title: 'Transactional outbox & multi-PSP routing',
      values: { txd: '100K', fraud: 'PSP rules', drift: '$0.00', cost: '≈ $0.16' },
      story: ['Commit each payment row and its outbox event atomically inside one Postgres transaction so a relay publishes reliably even after a pod crash.', 'Add a second PSP behind a circuit breaker — routing new authorizations around outages while reconciling ambiguous in-flight calls carefully.'],
      adds: [
        { part: 'outbox', why: 'Eliminates lost webhooks and dual-write mismatches.', see: 'cdc-pipelines/10' },
        { part: 'psp', name: 'Multi-PSP router', why: 'Automatic failover without double-charging.', see: 'design-payments/8' },
      ],
      skip: [
        { name: 'Blaming live SQL for fraud spikes', why: 'Synchronous GROUP BY velocity queries will soon stall checkout.' },
      ],
      next: ['Organized card testing hits checkout; running live SQL velocity counts melts the primary ledger.'],
      also: [
        { text: 'Handle late, duplicated, and reordered PSP webhooks.', see: 'design-payments/7' },
        { text: 'Shard hot platform merchant accounts to kill row locks.', see: 'design-payments/9' },
      ],
      scene: {
        entities: {
          gw: block(-12, 0, { s: 4, h: 44, color: 'green', glyph: 'shield', label: ['Pay API', 'Idempotent'] }),
          ledger: db(-1, 5, { r: 1.9, h: 40, glyph: 'database', label: 'Ledger DB' }),
          outbox: queue(-1, -4, 4, [1, 0]),
          psp: block(12, 0, { s: 4, h: 42, color: 'purple', glyph: 'creditCard', label: ['PSP A / B', 'Failover'] }),
        },
        links: {
          gl: link('gw', 'ledger', ['gw', 'ledger'], { heads: 'both' }),
          lo: link('ledger', 'outbox', ['ledger', 'outbox']),
          gp: link('gw', 'psp', ['gw', 'psp'], { heads: 'both' }),
        },
        flows: [
          { route: ['gp'], kind: 'req', rate: 2.2, bounce: true },
          { route: ['gl', 'lo'], kind: 'write', rate: 2.0 },
        ],
      },
    },
    {
      users: '1M', size: '1M tx / day', title: 'Kafka + Flink sliding velocity stats',
      values: { txd: '1M', fraud: '18 ms', drift: '$0.00', cost: '≈ $0.09' },
      story: ['Stop running COUNT(*) scans on the payments DB during checkout. Stream every attempt into Kafka partitioned by card_token.', 'Flink maintains exact 1 min, 1 hr, and 24 hr sliding windows continuously and materializes compact counters into Redis with strict TTLs.'],
      adds: [
        { part: 'kafka', why: 'Ordered stream partitioned by card_token.', see: 'design-fraud-detection/4' },
        { part: 'flink', why: 'Pre-computes multi-horizon sliding velocity windows.', see: 'design-fraud-detection/5' },
        { part: 'redis', why: 'Sub-2 ms online feature reads during checkout.', see: 'design-fraud-detection/6' },
      ],
      skip: [
        { name: 'Running SQL aggregations at pay time', why: 'Tail latency explodes under flash-sale traffic.' },
      ],
      next: ['Static rules generate too many false declines — good buyers get blocked while novel rings slip through.'],
      also: [
        { text: 'Compare synchronous SQL vs pre-computed Redis features.', see: 'design-fraud-detection/2' },
        { text: 'Verify HMAC webhook signatures before queuing.', see: 'webhooks-sync/2' },
      ],
      scene: {
        entities: {
          gw: block(-14, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['Pay API', 'Hot Path'] }),
          kafka: block(-3, -6, { s: 3.8, h: 36, color: 'slab', glyph: 'waves', label: ['Kafka', 'card_token'] }),
          flink: block(8, -6, { s: 3.6, h: 38, color: 'orange', glyph: 'activity', label: ['Flink', 'Windows'] }),
          redis: db(14, 4, { r: 1.7, h: 38, glyph: 'zap', color: 'store', label: 'Redis Feats' }),
          ledger: db(-3, 7, { r: 1.9, h: 40, glyph: 'database', label: 'Ledger DB' }),
        },
        links: {
          gl: link('gw', 'ledger', ['gw', 'ledger'], { heads: 'both' }),
          gk: link('gw', 'kafka', ['gw', 'kafka']),
          kf: link('kafka', 'flink', ['kafka', 'flink']),
          fr: link('flink', 'redis', ['flink', 'redis']),
        },
        flows: [
          { route: ['gl'], kind: 'write', rate: 2.2 },
          { route: ['gk', 'kf', 'fr'], kind: 'msg', rate: 2.8 },
        ],
      },
    },
    {
      users: '10M', size: '10M tx / day', title: '<50 ms rules + ML fraud scorer',
      values: { txd: '10M', fraud: '32 ms p99', drift: '$0.00', cost: '≈ $0.05' },
      story: ['Place a dedicated scorer in the checkout path that fuses Redis velocity features with hard block rules, a GBDT model, and graph ring signals.', 'Return three crisp decisions — approve, step-up 3DS/MFA challenge, or decline — while shadow-testing new models safely.'],
      adds: [
        { part: 'scorer', why: 'Rules + GBDT + graph ensemble with shadow rollout.', see: 'design-fraud-detection/7' },
      ],
      skip: [
        { name: 'Slow LLM in the auth path', why: 'Card networks time out while tokens stream.' },
      ],
      next: ['Regional outages and quiet processor rounding bugs become your top existential risks.'],
      also: [
        { text: 'Use point-in-time joins to kill training/serving skew.', see: 'feature-stores/4' },
        { text: 'Route borderline scores to 3DS challenge, not blind decline.', see: 'design-fraud-detection/8' },
        { text: 'Feed chargebacks and analyst reviews back into retraining.', see: 'design-fraud-detection/11' },
      ],
      scene: {
        entities: {
          gw: block(-14, 0, { s: 3.6, h: 42, color: 'green', glyph: 'shield', label: ['Pay API', 'Tokenized'] }),
          scorer: block(-3, -5, { s: 4, h: 44, color: 'yellow', glyph: 'gauge', label: ['Scorer', '<50 ms'] }),
          redis: db(9, -5, { r: 1.7, h: 36, glyph: 'zap', color: 'store', label: 'Redis Feats' }),
          ledger: db(-3, 7, { r: 1.9, h: 40, glyph: 'database', label: 'Ledger DB' }),
          psp: block(12, 6, { s: 3.8, h: 40, color: 'purple', glyph: 'creditCard', label: ['Multi-PSP', 'Circuit'] }),
        },
        links: {
          gs: link('gw', 'scorer', ['gw', 'scorer'], { heads: 'both' }),
          sr: link('scorer', 'redis', ['scorer', 'redis'], { heads: 'both' }),
          gl: link('gw', 'ledger', ['gw', 'ledger'], { heads: 'both' }),
          gp: link('gw', 'psp', ['gw', 'psp'], { heads: 'both' }),
        },
        flows: [
          { route: ['gs', 'sr'], kind: 'req', rate: 3.4, bounce: true },
          { route: ['gs'], kind: 'attack', rate: 0.5 },
          { route: ['gl'], kind: 'write', rate: 2.8 },
          { route: ['gp'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      users: '100M', size: '100M tx / day', title: 'Daily reconciliation & cell isolation',
      values: { txd: '100M', fraud: '28 ms p99', drift: '$0.00', cost: '≈ $0.02' },
      story: ['Every night, automated reconciliation jobs compare every internal ledger entry against bank and PSP settlement files to flag even a single penny mismatch.', 'Shard the entire stack into isolated regional cells with shuffle sharding so one poison merchant or region failure never touches the global fleet.'],
      adds: [
        { part: 'recon', why: 'Three-way ledger vs PSP vs bank settlement matcher.', see: 'design-payments/10' },
        { part: 'cell', why: 'Contained blast radius with static stability across regions.', see: 'redundancy/5' },
      ],
      skip: [
        { name: 'Global shared fleet', why: 'One bad retry storm takes down 100% of merchants.' },
      ],
      next: ['From here, focus on game-day failover drills, regulatory data residency per country, and sub-second anomaly burn-rate paging.'],
      also: [
        { text: 'Use shuffle sharding to isolate noisy enterprise merchants.', see: 'redundancy/6' },
        { text: 'Keep data planes running even if control planes fail.', see: 'redundancy/7' },
        { text: 'Page on SLO error-budget burn rate, never raw CPU.', see: 'observability/10' },
      ],
      scene: {
        entities: {
          usZone: zone(-15, 2, -10, 10, 'US-EAST CELL'),
          euZone: zone(5, 16, -10, 10, 'EU-WEST CELL'),
          gw: block(-11, -3, { s: 3.4, h: 40, color: 'green', glyph: 'shield', label: ['Cell GW', 'Scorer'] }),
          ledger: db(-2, -3, { r: 1.7, h: 38, glyph: 'database', label: 'Ledger Shard' }),
          recon: block(-6, 5, { s: 3.8, h: 36, color: 'blue', glyph: 'listChecks', label: ['Daily', 'Recon'] }),
          cell: block(10.5, -2, { s: 4, h: 44, color: 'purple', glyph: 'globe', label: ['EU Cell', 'Isolated'] }),
          psp: db(10.5, 6, { r: 1.7, h: 34, glyph: 'creditCard', label: 'EU Ledger' }),
        },
        links: {
          gl: link('gw', 'ledger', ['gw', 'ledger'], { heads: 'both' }),
          lr: link('ledger', 'recon', ['ledger', 'recon']),
          gc: link('gw', 'cell', ['gw', 'cell'], { style: 'dashed', heads: 'both', label: 'failover' }),
          cp: link('cell', 'psp', ['cell', 'psp'], { heads: 'both' }),
        },
        flows: [
          { route: ['gl'], kind: 'write', rate: 3.4 },
          { route: ['lr'], kind: 'msg', rate: 1.5 },
          { route: ['cp'], kind: 'res', rate: 2.8, bounce: true },
          { route: ['gc'], kind: 'ping', rate: 0.9 },
        ],
      },
    },
  ],
};

// ───────────────────────────────────────────────────────────────────────────
// 5. Collaborative Local-First Workspace (100 → 10M active editors)
// ───────────────────────────────────────────────────────────────────────────
const localParts = {
  dev: { name: 'Editor Devices', icon: 'window', what: 'Local SQLite / OPFS engine + CRDT document state giving 0 ms optimistic edits offline or online.', since: 0, see: 'local-first-sync/3' },
  outbox: { name: 'Local Outbox', icon: 'inbox', what: 'Durable on-device mutation log storing pending deltas through tab closes, crashes, and flights.', since: 0, see: 'local-first-sync/4' },
  sync: { name: 'Delta Sync API', icon: 'refresh', what: 'Cursor-based delta pulls and idempotent delta pushes ordered with Hybrid Logical Clocks.', since: 1, see: 'local-first-sync/5' },
  ws: { name: 'WS Room Gateways', icon: 'radio', what: 'Sticky room pods fanning out tiny CRDT ops and ephemeral cursor positions off the database.', since: 2, see: 'design-collab-docs/4' },
  store: { name: 'Snapshot & Op Log', icon: 'database', what: 'Stores compacted CRDT snapshots, state vectors, and recent ops for fast cold document loads.', since: 1, see: 'design-collab-docs/6' },
  compact: { name: 'Compaction Workers', icon: 'merge', what: 'Squashes hundreds of thousands of edits into snapshots and safely prunes expired tombstones.', since: 3, see: 'local-first-sync/9' },
  blob: { name: 'S3 Blob Store', icon: 'package', what: 'Content-addressed attachment storage keeping large images and PDFs completely off the sync log.', since: 4, see: 'design-dropbox/5' },
  kms: { name: 'E2EE Key Vault', icon: 'keyhole', what: 'Wraps per-workspace encryption keys so sync relays store opaque ciphertext without reading docs.', since: 5, see: 'local-first-sync/10' },
  edge: { name: 'Regional Sync Edge', icon: 'globe', what: 'Geo-local WebSocket clusters terminating sockets near editors with instant live-session revocation.', since: 5, see: 'redundancy/3' },
};

const localFirstApp = {
  id: 'local-first-app',
  title: 'A collaborative local-first workspace',
  blurb: 'Instant offline editing that syncs cleanly across devices: from on-device SQLite/OPFS + CRDTs to cursor delta sync, WebSocket room pods, compaction, S3 blobs, and E2EE.',
  example: 'Think of Linear, Figma, Notion offline mode, or a private collaborative notes app.',
  icon: 'layers',
  tone: 'green',
  traits: ['0 ms optimistic UI', 'Offline CRDT merge', 'Optional E2EE'],
  scale: { label: 'Active editors', unit: 'editors', icon: 'users' },
  assumes: 'Assumes ~400 small edits per editor/day, 15% offline sessions, and 10× morning open bursts.',
  legend: ['req', 'res', ['write', 'op / snapshot'], ['push', 'live WS op'], ['kill', 'tombstone GC']],
  gauges: [
    { key: 'editors', label: 'Active editors', icon: 'users' },
    { key: 'edit', label: 'Local edit', icon: 'zap' },
    { key: 'sync', label: 'Merge lag', icon: 'timer' },
    { key: 'bill', label: 'Est. bill', icon: 'dollar' },
  ],
  parts: localParts,
  stages: [
    {
      users: '100', size: '100 editors', title: 'On-device SQLite/OPFS & optimistic UI',
      values: { editors: '100', edit: '< 2 ms', sync: 'on reconnect', bill: '≈ $40 / mo' },
      story: ['Every keystroke writes straight to on-device SQLite/OPFS backed by a CRDT engine — zero loading spinners even in a tunnel.', 'Queue every mutation in a durable local outbox so refreshing the tab never drops offline work.'],
      adds: [
        { part: 'dev', why: 'Local SQLite / OPFS keeps UI edits instantaneous.', see: 'local-first-sync/3' },
        { part: 'outbox', why: 'Durable outbox survives reloads and airplane mode.', see: 'local-first-sync/4' },
      ],
      skip: [
        { name: 'Last-Write-Wins timestamps', why: 'Device clock skew silently erases offline edits.' },
      ],
      next: ['Teammates open the same workspace on two laptops and need conflict-free multi-device sync.'],
      also: [
        { text: 'Check the seven ideals of local-first architecture.', see: 'local-first-sync/2' },
        { text: 'Choose CRDTs over naive whole-document saves.', see: 'local-first-sync/7' },
      ],
      scene: {
        entities: {
          localZone: zone(-15, 2, -8, 8, 'ON-DEVICE'),
          dev: device(-10, 0, { w: 6, d: 6, label: 'SQLite / OPFS' }),
          outbox: queue(-2, 0, 4, [1, 0]),
          store: db(12, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Tiny Sync DB' }),
        },
        links: {
          do: link('dev', 'outbox', ['dev', 'outbox']),
          os: link('outbox', 'store', ['outbox', 'store'], { style: 'dashed', heads: 'both', label: 'CRDT push' }),
        },
        flows: [
          { route: ['do'], kind: 'write', rate: 1.8 },
          { route: ['os'], kind: 'req', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      users: '1K', size: '1K editors', title: 'Cursor delta sync & Hybrid Logical Clocks',
      values: { editors: '1K', edit: '< 2 ms', sync: '1.5 s', bill: '≈ $190 / mo' },
      story: ['Stop re-downloading entire workspaces on reconnect. Clients send their last seen cursor and pull only missing deltas idempotently.', 'Order concurrent edits causally with Hybrid Logical Clocks instead of untrusted wall clocks.'],
      adds: [
        { part: 'sync', why: 'Idempotent delta pushes + tiny cursor pulls.', see: 'local-first-sync/5' },
        { part: 'store', name: 'Append-only op log', why: 'Stores ordered deltas and state vectors cleanly.', see: 'design-collab-docs/7' },
      ],
      skip: [
        { name: 'Stateful WS room fleet', why: 'Short HTTP delta sync works great for 1K editors.' },
      ],
      next: ['Simultaneous editing feels sluggish without live sub-100 ms presence and typing updates.'],
      also: [
        { text: 'Use Hybrid Logical Clocks to avoid wall-clock skew.', see: 'local-first-sync/8' },
      ],
      scene: {
        entities: {
          dev: device(-12, 0, { w: 6, d: 6, label: 'Client + CRDT' }),
          sync: block(1, 0, { s: 4, h: 44, color: 'green', glyph: 'refresh', label: ['Delta', 'Sync API'] }),
          store: db(13, 0, { r: 1.9, h: 42, glyph: 'database', label: 'Op Log DB' }),
        },
        links: {
          ds: link('dev', 'sync', ['dev', 'sync'], { heads: 'both', label: 'cursor' }),
          ss: link('sync', 'store', ['sync', 'store'], { heads: 'both' }),
        },
        flows: [
          { route: ['ds', 'ss'], kind: 'req', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      users: '10K', size: '10K editors', title: 'WebSocket room gateways & live cursors',
      values: { editors: '10K', edit: '< 2 ms', sync: '45 ms', bill: '≈ $1.2K / mo' },
      story: ['Route everyone editing Doc #42 to one sticky room pod so tiny CRDT diffs broadcast in memory with 45 ms latency.', 'Keep ephemeral mouse cursors and typing indicators strictly in RAM — never hitting the database.'],
      adds: [
        { part: 'ws', why: 'Sticky WS rooms fan out live ops & ephemeral cursors.', see: 'design-collab-docs/4' },
      ],
      skip: [
        { name: 'Writing cursors to Postgres', why: 'Blinking pointers would drown real document writes.' },
      ],
      next: ['Active docs accumulate 500K+ keystrokes and tombstones, slowing cold loads and eating RAM.'],
      also: [
        { text: 'Keep cursors strictly off the persistent database.', see: 'design-collab-docs/5' },
        { text: 'Add PING/PONG and jitter to stop reconnect storms.', see: 'net-ws-grpc-sse/6' },
      ],
      scene: {
        entities: {
          dev: device(-13, 0, { w: 6, d: 6, label: 'Editors' }),
          ws: block(-1, -4, { s: 4, h: 44, color: 'blue', glyph: 'radio', label: ['WS Room', 'Doc #42'] }),
          sync: block(-1, 6, { s: 3.8, h: 38, color: 'green', glyph: 'refresh', label: ['Delta', 'Sync API'] }),
          store: db(12, 1, { r: 1.9, h: 42, glyph: 'database', label: 'Op Log DB' }),
        },
        links: {
          dw: link('dev', 'ws', ['dev', 'ws'], { heads: 'both' }),
          ds: link('dev', 'sync', ['dev', 'sync'], { heads: 'both' }),
          ws: link('ws', 'store', ['ws', 'store']),
          ss: link('sync', 'store', ['sync', 'store'], { heads: 'both' }),
        },
        flows: [
          { route: ['dw'], kind: 'push', rate: 3.0, bounce: true },
          { route: ['ds', 'ss'], kind: 'req', rate: 1.2, bounce: true },
          { route: ['ws'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      users: '100K', size: '100K editors', title: 'Snapshot compaction & tombstone GC',
      values: { editors: '100K', edit: '< 2 ms', sync: '40 ms', bill: '≈ $4.6K / mo' },
      story: ['Deleted characters leave CRDT tombstones so offline devices merge safely, yet unpruned logs balloon memory by 10×.', 'Background workers squash old ops into compacted binary snapshots and prune tombstones once every replica passes the safe version horizon.'],
      adds: [
        { part: 'compact', why: 'Squashes 500K ops into fast snapshots + prunes tombstones.', see: 'local-first-sync/9' },
      ],
      skip: [
        { name: 'Deleting tombstones immediately', why: 'Reconnecting laptops will resurrect deleted paragraphs.' },
      ],
      next: ['Users drag large videos, Figma files, and PDFs straight into documents.'],
      also: [
        { text: 'Understand the silent CRDT tombstone memory leak.', see: 'design-collab-docs/8' },
        { text: 'Compact 500k keystrokes into instant cold-load snapshots.', see: 'design-collab-docs/6' },
      ],
      scene: {
        entities: {
          ws: block(-13, 0, { s: 4, h: 44, color: 'blue', glyph: 'radio', label: ['WS Rooms', 'Sticky'] }),
          store: db(0, -5, { r: 1.9, h: 42, glyph: 'database', label: 'Op Log + Snap' }),
          compact: block(0, 6, { s: 3.8, h: 38, color: 'yellow', glyph: 'merge', label: ['Compact', 'Tomb GC'] }),
          snap: db(13, 0, { r: 1.8, h: 38, glyph: 'package', color: 'store', label: 'Snapshots' }),
        },
        links: {
          ws: link('ws', 'store', ['ws', 'store']),
          sc: link('store', 'compact', ['store', 'compact']),
          cs: link('compact', 'snap', ['compact', 'snap']),
        },
        flows: [
          { route: ['ws'], kind: 'push', rate: 2.8 },
          { route: ['sc'], kind: 'kill', rate: 1.1 },
          { route: ['cs'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      users: '1M', size: '1M editors', title: 'S3 blob attachments off the sync log',
      values: { editors: '1M', edit: '< 2 ms', sync: '35 ms', bill: '≈ $16K / mo' },
      story: ['Keep binary payloads completely out of the CRDT journal. Upload images and PDFs straight to content-addressed S3 blobs with presigned URLs.', 'Documents only sync lightweight immutable content hashes so offline replay stays blazing fast.'],
      adds: [
        { part: 'blob', why: 'Splits data plane blobs from small CRDT metadata.', see: 'design-dropbox/5' },
      ],
      skip: [
        { name: 'Base64 images inside CRDT ops', why: 'One 5 MB paste permanently bloats every device.' },
      ],
      next: ['Privacy-sensitive teams demand end-to-end encryption and low-latency global rooms.'],
      also: [
        { text: 'Use content-defined chunking for large shared files.', see: 'design-dropbox/6' },
        { text: 'Fuzz partitions and concurrent device edits in CI.', see: 'local-first-sync/11' },
      ],
      scene: {
        entities: {
          dev: device(-14, 0, { w: 6, d: 6, label: 'Editors' }),
          ws: block(-2, -6, { s: 3.8, h: 42, color: 'blue', glyph: 'radio', label: ['WS Rooms', 'Ops Only'] }),
          store: db(11, -6, { r: 1.9, h: 40, glyph: 'database', label: 'Snapshots' }),
          blob: db(11, 6, { r: 1.9, h: 40, glyph: 'package', color: 'store', label: 'S3 Blobs' }),
        },
        links: {
          dw: link('dev', 'ws', ['dev', 'ws'], { heads: 'both' }),
          ws: link('ws', 'store', ['ws', 'store'], { heads: 'both' }),
          db: link('dev', 'blob', ['dev', 'blob'], { heads: 'both', label: 'presigned' }),
        },
        flows: [
          { route: ['dw'], kind: 'push', rate: 3.2, bounce: true },
          { route: ['ws'], kind: 'write', rate: 2.0 },
          { route: ['db'], kind: 'res', rate: 1.4, bounce: true },
        ],
      },
    },
    {
      users: '10M', size: '10M editors', title: 'E2EE key vault & regional sync edge',
      values: { editors: '10M', edit: '< 2 ms', sync: '28 ms', bill: '≈ $68K / mo' },
      story: ['Clients encrypt CRDT deltas and blobs locally with per-workspace keys wrapped by the key vault, turning cloud relays into zero-knowledge ciphertext stores.', 'Deploy regional WebSocket and snapshot edges near users with instant revocation on live 8-hour sockets when access changes.'],
      adds: [
        { part: 'kms', why: 'Per-workspace wrapped keys enable true E2EE sync.', see: 'local-first-sync/10' },
        { part: 'edge', why: 'Multi-region WS edges cut cross-ocean sync lag.', see: 'redundancy/3' },
      ],
      skip: [
        { name: 'Server-side plaintext indexing with E2EE', why: 'Run full-text search locally on the decrypted SQLite copy.' },
      ],
      next: ['At this scale, work moves to room-pod crash recovery drills, versioned local schema migrations, and zero-downtime key rotation.'],
      also: [
        { text: 'Revoke access immediately on live 8-hour WebSockets.', see: 'design-collab-docs/9' },
        { text: 'Survive a room pod dying mid-meeting cleanly.', see: 'design-collab-docs/10' },
      ],
      scene: {
        entities: {
          localZone: zone(-16, -8, -8, 8, 'ENCRYPTED CLIENT'),
          dev: device(-12, 0, { w: 5.5, d: 5.5, label: 'E2EE Device' }),
          kms: block(-1, -7, { s: 3.6, h: 38, color: 'purple', glyph: 'keyhole', label: ['Key', 'Vault'] }),
          edge: block(-1, 3, { s: 4, h: 44, color: 'blue', glyph: 'globe', label: ['WS Edge', 'US / EU'] }),
          store: db(12, -4, { r: 1.8, h: 38, glyph: 'lock', label: 'Cipher Snaps' }),
          blob: db(12, 7, { r: 1.8, h: 38, glyph: 'package', color: 'store', label: 'Cipher Blobs' }),
        },
        links: {
          dk: link('dev', 'kms', ['dev', 'kms'], { heads: 'both' }),
          de: link('dev', 'edge', ['dev', 'edge'], { heads: 'both' }),
          es: link('edge', 'store', ['edge', 'store'], { heads: 'both' }),
          eb: link('edge', 'blob', ['edge', 'blob'], { heads: 'both' }),
        },
        flows: [
          { route: ['dk'], kind: 'req', rate: 0.9, bounce: true },
          { route: ['de'], kind: 'push', rate: 3.6, bounce: true },
          { route: ['es'], kind: 'write', rate: 2.2 },
          { route: ['eb'], kind: 'res', rate: 1.5, bounce: true },
        ],
      },
    },
  ],
};

export const EXTRA_BLUEPRINTS = {
  'ai-copilot': aiCopilot,
  'b2b-data-hub': b2bDataHub,
  'agentic-platform': agenticPlatform,
  'realtime-fintech': realtimeFintech,
  'local-first-app': localFirstApp,
};
