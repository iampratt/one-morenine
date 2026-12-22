import { FOUNDATIONS_OVERRIDES_LESSONS } from './module-foundations-overrides.js';
import { OS_LESSONS } from './module-os.js';
import { NET_LESSONS } from './module-net.js';
import { LLD_LESSONS } from './module-lld.js';
import { DB_INT_LESSONS } from './module-db-int.js';
import { SECURITY_OPS_LESSONS } from './module-security-ops.js';
import { CLIENT_LESSONS } from './module-client.js';
import { DATA_LESSONS } from './module-data.js';
import { AI_INFRA_LESSONS } from './module-ai-infra.js';
import { AI_APPS_LESSONS } from './module-ai-apps.js';
import { AI_AGENTS_LESSONS } from './module-ai-agents.js';
import { INTEGRATIONS_LESSONS } from './module-integrations.js';
import { CLOUD_LESSONS } from './module-cloud.js';
import { FDE_LESSONS } from './module-fde.js';
import { SYSTEMS_LESSONS } from './module-systems.js';
import { FAANG_LESSONS } from './module-faang.js';
import { CAPSTONES_LESSONS } from './module-capstones.js';
import { AI_ERA_LESSONS } from './module-ai-era.js';
import { EXTRA_METRICS } from './metrics.js';

export const TRACK_LABELS = {
  foundations: 'Track 1 · Systems & CS Foundations',
  'oop-design': 'Track 2 · OOP, LLD & Software Craft',
  'db-internals': 'Track 3 · Data & Distributed Systems',
  architecture: 'Track 4 · Arch, Cloud, Security & Client',
  'data-eng': 'Track 5 · Modern Data Engineering',
  'ai-infra': 'Track 6 · AI & GenAI Engineering',
  integrations: 'Track 7 · Forward Deployed Engineering',
  'cases-core': 'Track 8 · Case Studies & AI-Era Mastery',
};

export const LESSON_ID_MIGRATIONS = {
  'storage-engines': 'db-btree-lsm',
  transactions: 'db-mvcc-isolation',
  'db-partition-hotkeys': 'sharding',
  'lld-parking-elevator': 'lld-parking-lot',
  'lld-lru-splitwise': 'lld-lru-cache',
};

export const SYLLABUS_MODULES = [
  // ---- Track 1 · Systems & CS Foundations (14) ----
  {
    id: 'foundations',
    num: '01',
    title: 'First Principles & Performance',
    color: 'sand',
    lessons: [
      { id: 'request-lifecycle', title: 'How a Request Travels' },
      { id: 'latency-throughput', title: 'Latency, Throughput & Tails' },
      { id: 'napkin-math', title: 'Back-of-the-Envelope Math' },
      { id: 'hardware-numbers', title: 'Hardware Physics & Latency Numbers' },
    ],
  },
  {
    id: 'os-concurrency',
    num: '02',
    title: 'OS, Memory & Concurrency',
    color: 'sea',
    lessons: [
      { id: 'os-processes-threads', title: 'Processes, Threads & Coroutines' },
      { id: 'os-locks-deadlocks', title: 'Mutexes, Deadlocks & Atomics' },
      { id: 'os-event-loop-async', title: 'Event Loops, epoll & Async I/O' },
      { id: 'os-virtual-memory', title: 'Virtual Memory, Paging & Caches' },
      { id: 'os-filesystems-io', title: 'Page Cache, fsync & Zero-Copy I/O' },
    ],
  },
  {
    id: 'networking',
    num: '03',
    title: 'Networking & Protocols',
    color: 'navy',
    lessons: [
      { id: 'net-tcp-udp', title: 'TCP, UDP & Congestion Control' },
      { id: 'net-dns-tls', title: 'DNS Chains & TLS 1.3' },
      { id: 'net-http-evolution', title: 'HTTP/1.1, HTTP/2 & HTTP/3 QUIC' },
      { id: 'net-ws-grpc-sse', title: 'gRPC, WebSockets, SSE & WebRTC' },
      { id: 'net-l4-l7-bgp', title: 'L4/L7 Proxies, NAT & Anycast BGP' },
    ],
  },

  // ---- Track 2 · OOP, LLD & Software Craft (11) ----
  {
    id: 'oop-design',
    num: '04',
    title: 'OOP & Clean Design Principles',
    color: 'gold',
    lessons: [
      { id: 'hld-lld', title: 'HLD vs LLD: The Two Lenses' },
      { id: 'deep-modules', title: 'Complexity & Deep Modules' },
      { id: 'lld-solid', title: 'SOLID & Clean Boundaries' },
      { id: 'domain-modeling', title: 'Domain Modeling & DDD Basics' },
      { id: 'refactoring-legacy', title: 'Legacy Code & Safe Refactoring' },
    ],
  },
  {
    id: 'lld-patterns',
    num: '05',
    title: 'Design Patterns & LLD Classics',
    color: 'amber',
    lessons: [
      { id: 'lld-patterns-core', title: 'Creational & Structural Patterns' },
      { id: 'lld-state-strategy', title: 'Strategy, State & Observer' },
      { id: 'lld-parking-lot', title: 'LLD: Parking Lot' },
      { id: 'lld-elevator', title: 'LLD: Elevator Controller' },
      { id: 'lld-lru-cache', title: 'LLD: Thread-Safe LRU & LFU Cache' },
      { id: 'lld-splitwise', title: 'LLD: Splitwise & Expense Graph' },
    ],
  },

  // ---- Track 3 · Data & Distributed Systems (22) ----
  {
    id: 'db-internals',
    num: '06',
    title: 'Relational & Database Internals',
    color: 'crimson',
    lessons: [
      { id: 'sql-nosql', title: 'Data Models: SQL, Doc & KV' },
      { id: 'indexes', title: 'Indexes & Composite Key Rules' },
      { id: 'db-btree-lsm', title: 'Storage Engines: WAL, B-Tree & LSM' },
      { id: 'db-query-planner', title: 'EXPLAIN, Joins & Query Tuning' },
      { id: 'db-mvcc-isolation', title: 'Transactions, MVCC & Isolation' },
      { id: 'db-locks-vacuum', title: 'Deadlocks, Bloat & VACUUM' },
    ],
  },
  {
    id: 'scaling',
    num: '07',
    title: 'Scaling & Traffic Flow',
    color: 'green',
    lessons: [
      { id: 'vertical-horizontal', title: 'Vertical vs Horizontal Scaling' },
      { id: 'load-balancing', title: 'Load Balancing & Health Checks' },
      { id: 'stateless', title: 'Stateless Services & Sessions' },
      { id: 'caching', title: 'Caching Strategies & Failures' },
      { id: 'cdn', title: 'CDNs, Edge Caching & Shielding' },
    ],
  },
  {
    id: 'distributed-data',
    num: '08',
    title: 'Distributed Data & Coordination',
    color: 'violet',
    lessons: [
      { id: 'replication', title: 'Replication & Read-Your-Writes' },
      { id: 'sharding', title: 'Sharding, Partitioning & Hot Keys' },
      { id: 'consistent-hashing', title: 'Consistent Hashing & Rendezvous' },
      { id: 'unique-ids', title: 'Unique IDs at Scale' },
      { id: 'cap', title: 'CAP, PACELC & Consistency' },
      { id: 'consensus', title: 'Consensus, Raft & Fencing Tokens' },
    ],
  },
  {
    id: 'communication',
    num: '09',
    title: 'APIs, Events & Async Systems',
    color: 'orange',
    lessons: [
      { id: 'apis', title: 'REST, GraphQL, RPC & Pagination' },
      { id: 'queues', title: 'Message Queues & Delivery' },
      { id: 'pubsub', title: 'Pub/Sub, Kafka Logs & Outbox' },
      { id: 'realtime', title: 'Real-Time Push & Presence' },
      { id: 'files', title: 'Object Storage, Multipart & Video' },
    ],
  },

  // ---- Track 4 · Arch, Cloud, Security & Client (24) ----
  {
    id: 'architecture',
    num: '10',
    title: 'Distributed Arch & Resilience',
    color: 'teal',
    lessons: [
      { id: 'microservices', title: 'Modular Monolith vs Microservices' },
      { id: 'service-discovery', title: 'Service Discovery, Gateways & Mesh' },
      { id: 'sagas', title: 'Sagas & Durable Execution' },
      { id: 'redundancy', title: 'Redundancy, Cells & Shuffle Sharding' },
      { id: 'rate-limiting', title: 'Rate Limiting & Backpressure' },
      { id: 'timeouts-retries', title: 'Timeouts, Backoff & Bulkheads' },
    ],
  },
  {
    id: 'cloud-delivery',
    num: '11',
    title: 'Cloud & Delivery',
    color: 'sky',
    lessons: [
      { id: 'testing', title: 'Testing, Contracts & Properties' },
      { id: 'cicd', title: 'CI/CD, Canaries & Feature Flags' },
      { id: 'containers-k8s', title: 'Docker, K8s & Control Plane' },
      { id: 'cloud-networking', title: 'VPCs, Subnets & PrivateLink' },
      { id: 'iac-environments', title: 'Terraform, GitOps & Platforms' },
    ],
  },
  {
    id: 'sre-economics',
    num: '12',
    title: 'Observability, SRE & Economics',
    color: 'olive',
    lessons: [
      { id: 'observability', title: 'Logs, Metrics, Traces & OTel' },
      { id: 'slo-incidents', title: 'SLOs, Error Budgets & Incidents' },
      { id: 'blameless-postmortems', title: 'Chaos, Recovery & Postmortems' },
      { id: 'cloud-finops', title: 'Cloud FinOps & Unit Economics' },
    ],
  },
  {
    id: 'security',
    num: '13',
    title: 'Security, Privacy & Trust',
    color: 'rose',
    lessons: [
      { id: 'authentication', title: 'Auth: Sessions, OAuth 2.1 & Passkeys' },
      { id: 'authorization', title: 'Authz: RBAC, ABAC, ReBAC & BOLA' },
      { id: 'encryption', title: 'Crypto, Envelope KMS & Secrets' },
      { id: 'web-api-security', title: 'OWASP Top 10, API Threats & STRIDE' },
      { id: 'supply-chain-security', title: 'Supply Chain, SBOM & Zero Trust' },
    ],
  },
  {
    id: 'client-systems',
    num: '14',
    title: 'Web, Frontend & Mobile Systems',
    color: 'bronze',
    lessons: [
      { id: 'browser-rendering', title: 'Browser Pipeline & Web Vitals' },
      { id: 'frontend-architecture', title: 'State, Caching, RSC & Bundles' },
      { id: 'mobile-systems', title: 'Mobile Constraints & Releases' },
      { id: 'local-first-sync', title: 'Offline-First & Local-First Sync' },
    ],
  },

  // ---- Track 5 · Modern Data Engineering (6) ----
  {
    id: 'data-eng',
    num: '15',
    title: 'Data Pipelines & Analytics',
    color: 'emerald',
    lessons: [
      { id: 'batch-stream', title: 'Batch vs Stream Processing' },
      { id: 'cdc-pipelines', title: 'CDC & Schema Evolution' },
      { id: 'data-lakehouse', title: 'Apache Iceberg & Lakehouse' },
      { id: 'pipeline-orchestration', title: 'DAGs, Backfills & Data Quality' },
      { id: 'realtime-analytics', title: 'OLAP, ClickHouse & Semantic Layer' },
      { id: 'pii-governance', title: 'PII Vaults, Lineage & GDPR' },
    ],
  },

  // ---- Track 6 · AI & GenAI Engineering (15) ----
  {
    id: 'ai-infra',
    num: '16',
    title: 'LLM Internals, Serving & Economics',
    color: 'indigo',
    lessons: [
      { id: 'llm-fundamentals', title: 'How LLMs Work: Tokens & Limits' },
      { id: 'llm-inference', title: 'KV Cache & Prefill/Decode Physics' },
      { id: 'llm-serving-scale', title: 'PagedAttention & Disaggregated GPU' },
      { id: 'ai-routing-economics', title: 'Model Routing & Token FinOps' },
      { id: 'post-training-finetuning', title: 'SFT, LoRA, DPO, GRPO & Data' },
    ],
  },
  {
    id: 'ai-apps',
    num: '17',
    title: 'Context, RAG & Multimodal AI',
    color: 'plum',
    lessons: [
      { id: 'context-engineering', title: 'Context Engineering & JSON Schemas' },
      { id: 'rag-systems', title: 'RAG: Chunking & Vector Indexes' },
      { id: 'rag-hybrid-rerank', title: 'Hybrid Search, Rerank & Cache' },
      { id: 'embeddings-search', title: 'Multi-Stage Search & Ranking' },
      { id: 'multimodal-voice-ai', title: 'Multimodal & Real-Time Voice AI' },
    ],
  },
  {
    id: 'ai-agents',
    num: '18',
    title: 'Agents, Evals, Safety & ML Ops',
    color: 'magenta',
    lessons: [
      { id: 'ai-agents', title: 'Workflows vs Agents & Tool Loops' },
      { id: 'mcp-multi-agent', title: 'MCP, Multi-Agent & Memory' },
      { id: 'ai-evals', title: 'AI Evals, Error Analysis & Judges' },
      { id: 'ai-security-guardrails', title: 'OWASP LLM & Agentic Security' },
      { id: 'feature-stores', title: 'ML Pipelines, Feature Stores & Drift' },
    ],
  },

  // ---- Track 7 · Forward Deployed Engineering (11) ----
  {
    id: 'integrations',
    num: '19',
    title: 'Enterprise Integrations & Tenancy',
    color: 'cyan',
    lessons: [
      { id: 'api-integrations', title: 'Legacy APIs & Anti-Corruption' },
      { id: 'webhooks-sync', title: 'Webhooks, HMAC & Event Sync' },
      { id: 'enterprise-auth', title: 'Enterprise SSO, SAML & SCIM' },
      { id: 'multi-tenancy', title: 'Multi-Tenancy, RLS & Quotas' },
      { id: 'customer-migrations', title: 'Zero-Downtime Migrations' },
    ],
  },
  {
    id: 'fde',
    num: '20',
    title: 'FDE Field Mastery & Regulated Ops',
    color: 'coral',
    lessons: [
      { id: 'fde-discovery', title: 'Scoping Ambiguous Problems' },
      { id: 'vertical-slice', title: 'Fast Vertical-Slice Prototyping' },
      { id: 'production-hardening', title: 'Prototype to Production Checklist' },
      { id: 'enterprise-security-review', title: 'Passing InfoSec & SOC 2 Reviews' },
      { id: 'onprem-airgap', title: 'On-Prem & Air-Gapped Deploys' },
      { id: 'platformization', title: 'Rule of Three: Work to Platform' },
    ],
  },

  // ---- Track 8 · Case Studies & AI-Era Mastery (26) ----
  {
    id: 'cases-core',
    num: '21',
    title: 'Case Studies I: Core & Scale',
    color: 'slate',
    lessons: [
      { id: 'design-url-shortener', title: 'Design a URL Shortener' },
      { id: 'design-rate-limiter', title: 'Design Distributed Rate Limiter' },
      { id: 'design-autocomplete', title: 'Design Search Autocomplete' },
      { id: 'design-web-crawler', title: 'Design a Web Crawler' },
      { id: 'design-notifications', title: 'Design a Notification System' },
      { id: 'design-news-feed', title: 'Design a News Feed' },
    ],
  },
  {
    id: 'cases-media',
    num: '22',
    title: 'Case Studies II: Real-Time & Geo',
    color: 'lime',
    lessons: [
      { id: 'design-instagram', title: 'Design Instagram Media & Stories' },
      { id: 'design-chat', title: 'Design a Chat System' },
      { id: 'design-dropbox', title: 'Design Dropbox / Google Drive' },
      { id: 'design-youtube', title: 'Design Video Streaming (YouTube)' },
      { id: 'design-uber', title: 'Design Ride-Sharing (Uber)' },
      { id: 'design-google-maps', title: 'Design Google Maps & Routing' },
      { id: 'design-collab-docs', title: 'Design Collaborative Docs' },
    ],
  },
  {
    id: 'cases-enterprise',
    num: '23',
    title: 'Case Studies III: Enterprise & AI',
    color: 'blue',
    lessons: [
      { id: 'design-payments', title: 'Design a Payment System & Ledger' },
      { id: 'design-ticket-booking', title: 'Design Flash-Sale Ticketing' },
      { id: 'design-fraud-detection', title: 'Design Real-Time Fraud Detection' },
      { id: 'design-observability-platform', title: 'Design a Metrics & Log Pipeline' },
      { id: 'design-customer-sync-hub', title: 'Design a B2B Integration Hub' },
      { id: 'design-enterprise-copilot', title: 'Design an Enterprise AI Copilot' },
    ],
  },
  {
    id: 'ai-era',
    num: '24',
    title: 'Standing Out in the AI Era',
    color: 'steel',
    lessons: [
      { id: 'first-principles-debugging', title: 'First-Principles Debugging' },
      { id: 'spec-driven-ai', title: 'Spec-Driven AI & Harnesses' },
      { id: 'catching-ai-slop', title: 'Code Review & Catching AI Bugs' },
      { id: 'avoiding-skill-decay', title: 'Deliberate Practice & Edge' },
      { id: 'technical-writing-rfcs', title: 'RFCs, ADRs & Design Docs' },
      { id: 'engineering-judgment', title: 'Taste, Trade-Offs & Ambiguity' },
      { id: 'product-impact-leadership', title: 'Product Sense & Influence' },
    ],
  },
];

// Kept for backward compatibility if anything inspects flat module list
export const EXTRA_MODULES = SYLLABUS_MODULES;

export const EXTRA_LESSONS = {
  ...FOUNDATIONS_OVERRIDES_LESSONS,
  ...OS_LESSONS,
  ...NET_LESSONS,
  ...LLD_LESSONS,
  ...DB_INT_LESSONS,
  ...SECURITY_OPS_LESSONS,
  ...CLIENT_LESSONS,
  ...DATA_LESSONS,
  ...AI_INFRA_LESSONS,
  ...AI_APPS_LESSONS,
  ...AI_AGENTS_LESSONS,
  ...INTEGRATIONS_LESSONS,
  ...CLOUD_LESSONS,
  ...FDE_LESSONS,
  ...SYSTEMS_LESSONS,
  ...FAANG_LESSONS,
  ...CAPSTONES_LESSONS,
  ...AI_ERA_LESSONS,
};

export { EXTRA_METRICS };
