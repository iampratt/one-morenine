// Two sources for each lesson: lesson | title | address | title | address. "npm run check:links" tests the addresses.
import { DESIGN_SOURCES } from './designs/index.js';

const rows = String.raw`
request-lifecycle | MDN: How browsers work | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work | High Performance Browser Networking | https://hpbn.co/
latency-throughput | Google SRE: Monitoring distributed systems | https://sre.google/sre-book/monitoring-distributed-systems/ | The Tail at Scale | https://research.google/pubs/the-tail-at-scale/
napkin-math | System Design Primer: estimates | https://github.com/donnemartin/system-design-primer | Latency numbers | https://gist.github.com/jboner/2841832
hardware-numbers | Latency numbers | https://gist.github.com/jboner/2841832 | What every programmer should know about memory | https://people.freebsd.org/~lstewart/articles/cpumemory.pdf
os-processes-threads | OSTEP: Operating Systems, three easy pieces | https://pages.cs.wisc.edu/~remzi/OSTEP/ | Linux manual: fork | https://man7.org/linux/man-pages/man2/fork.2.html
os-locks-deadlocks | OSTEP: Common concurrency problems | https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf | Linux manual: futex | https://man7.org/linux/man-pages/man2/futex.2.html
os-event-loop-async | Node.js: Do not block the event loop | https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop | Linux manual: epoll | https://man7.org/linux/man-pages/man7/epoll.7.html
os-virtual-memory | OSTEP: Paging | https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf | Linux kernel: False sharing | https://docs.kernel.org/kernel-hacking/false-sharing.html
os-filesystems-io | Linux manual: sendfile | https://man7.org/linux/man-pages/man2/sendfile.2.html | OSTEP: Journaling | https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf
net-tcp-udp | RFC 9293: TCP | https://www.rfc-editor.org/rfc/rfc9293.html | HPBN: Building blocks of TCP | https://hpbn.co/building-blocks-of-tcp/
net-dns-tls | RFC 8446: TLS 1.3 | https://www.rfc-editor.org/rfc/rfc8446.html | Cloudflare: What is DNS? | https://www.cloudflare.com/learning/dns/what-is-dns/
net-http-evolution | RFC 9114: HTTP/3 | https://www.rfc-editor.org/rfc/rfc9114.html | HPBN: HTTP/2 | https://hpbn.co/http2/
net-ws-grpc-sse | MDN: Server-sent events | https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events | gRPC: Core concepts | https://grpc.io/docs/what-is-grpc/core-concepts/
net-l4-l7-bgp | Envoy: Architecture | https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/arch_overview | Cloudflare: What is BGP? | https://www.cloudflare.com/learning/security/glossary/what-is-bgp/
hld-lld | The C4 model | https://c4model.com/ | Google: Design docs | https://www.industrialempathy.com/posts/design-docs-at-google/
deep-modules | A Philosophy of Software Design | https://web.stanford.edu/~ouster/cgi-bin/book.php | Fowler: Yagni | https://martinfowler.com/bliki/Yagni.html
lld-solid | Martin: The single responsibility principle | https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html | Cockburn: Hexagonal architecture | https://alistair.cockburn.us/hexagonal-architecture/
domain-modeling | Fowler: Anemic domain model | https://martinfowler.com/bliki/AnemicDomainModel.html | Fowler: Aggregate | https://martinfowler.com/bliki/DDD_Aggregate.html
refactoring-legacy | Fowler: Strangler fig | https://martinfowler.com/bliki/StranglerFigApplication.html | Fowler: Legacy seam | https://martinfowler.com/bliki/LegacySeam.html
lld-patterns-core | Refactoring.Guru: Design patterns | https://refactoring.guru/design-patterns/catalog | Refactoring.Guru: Adapter | https://refactoring.guru/design-patterns/adapter
lld-state-strategy | Refactoring.Guru: State | https://refactoring.guru/design-patterns/state | Refactoring.Guru: Strategy | https://refactoring.guru/design-patterns/strategy
lld-parking-lot | Refactoring.Guru: Strategy | https://refactoring.guru/design-patterns/strategy | PostgreSQL: Explicit locking | https://www.postgresql.org/docs/current/explicit-locking.html
lld-elevator | Wikipedia: Elevator algorithm | https://en.wikipedia.org/wiki/Elevator_algorithm | Refactoring.Guru: State | https://refactoring.guru/design-patterns/state
lld-lru-cache | Redis: Key eviction | https://redis.io/docs/latest/develop/reference/eviction/ | Caffeine: Efficiency | https://github.com/ben-manes/caffeine/wiki/Efficiency
lld-splitwise | Wikipedia: Subset sum problem | https://en.wikipedia.org/wiki/Subset_sum_problem | Fowler: Money | https://martinfowler.com/eaaCatalog/money.html
sql-nosql | PostgreSQL: Transactions | https://www.postgresql.org/docs/current/tutorial-transactions.html | Dynamo: Amazon’s key-value store | https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html
indexes | Use The Index, Luke | https://use-the-index-luke.com/ | PostgreSQL: Indexes | https://www.postgresql.org/docs/current/indexes.html
db-btree-lsm | RocksDB: Overview | https://github.com/facebook/rocksdb/wiki/RocksDB-Overview | PostgreSQL: Write-ahead log | https://www.postgresql.org/docs/current/wal-intro.html
db-query-planner | PostgreSQL: Using EXPLAIN | https://www.postgresql.org/docs/current/using-explain.html | PostgreSQL: Planner statistics | https://www.postgresql.org/docs/current/planner-stats.html
db-mvcc-isolation | PostgreSQL: Transaction isolation | https://www.postgresql.org/docs/current/transaction-iso.html | Jepsen: Consistency models | https://jepsen.io/consistency
db-locks-vacuum | PostgreSQL: Explicit locking | https://www.postgresql.org/docs/current/explicit-locking.html | PostgreSQL: Routine vacuuming | https://www.postgresql.org/docs/current/routine-vacuuming.html
vertical-horizontal | AWS: Reliability pillar | https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html | Kubernetes: Horizontal autoscaling | https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/
load-balancing | NGINX: HTTP load balancing | https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/ | Google SRE: Load balancing in the data centre | https://sre.google/sre-book/load-balancing-datacenter/
stateless | The Twelve-Factor App: Processes | https://12factor.net/processes | OWASP: Session management | https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
caching | AWS: Caching challenges and strategies | https://aws.amazon.com/builders-library/caching-challenges-and-strategies/ | Scaling Memcache at Facebook | https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala
cdn | MDN: HTTP caching | https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching | Cloudflare: What is a CDN? | https://www.cloudflare.com/learning/cdn/what-is-a-cdn/
replication | PostgreSQL: High availability | https://www.postgresql.org/docs/current/high-availability.html | Jepsen: Read your writes | https://jepsen.io/consistency/models/read-your-writes
sharding | Vitess: Sharding | https://vitess.io/docs/reference/features/sharding/ | PostgreSQL: Table partitioning | https://www.postgresql.org/docs/current/ddl-partitioning.html
consistent-hashing | Wikipedia: Consistent hashing | https://en.wikipedia.org/wiki/Consistent_hashing | Dynamo: Amazon’s key-value store | https://www.allthingsdistributed.com/2007/10/amazons_dynamo.html
unique-ids | RFC 9562: UUIDs | https://www.rfc-editor.org/rfc/rfc9562.html | Wikipedia: Snowflake ID | https://en.wikipedia.org/wiki/Snowflake_ID
cap | Brewer: CAP twelve years later | https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/ | Jepsen: Consistency models | https://jepsen.io/consistency
consensus | The Raft consensus algorithm | https://raft.github.io/ | Kleppmann: Distributed locking | https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
apis | Google: API design guide | https://cloud.google.com/apis/design | GraphQL: Learn | https://graphql.org/learn/
queues | RabbitMQ: Consumer acknowledgements | https://www.rabbitmq.com/docs/confirms | AWS: Avoiding queue backlogs | https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/
pubsub | Apache Kafka: Documentation | https://kafka.apache.org/documentation/ | Pattern: Transactional outbox | https://microservices.io/patterns/data/transactional-outbox.html
realtime | MDN: WebSockets | https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API | MDN: Server-sent events | https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events
files | AWS S3: Multipart upload | https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html | AWS S3: Presigned URLs | https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
microservices | Fowler: Microservices | https://martinfowler.com/articles/microservices.html | Fowler: Monolith first | https://martinfowler.com/bliki/MonolithFirst.html
service-discovery | Kubernetes: Service | https://kubernetes.io/docs/concepts/services-networking/service/ | Pattern: Service registry | https://microservices.io/patterns/service-registry.html
sagas | Pattern: Saga | https://microservices.io/patterns/data/saga.html | Temporal: Documentation | https://docs.temporal.io/
redundancy | AWS: Shuffle sharding | https://aws.amazon.com/builders-library/workload-isolation-using-shuffle-sharding/ | AWS: Static stability | https://aws.amazon.com/builders-library/static-stability-using-availability-zones/
rate-limiting | Stripe: Rate limiters | https://stripe.com/blog/rate-limiters | Cloudflare: Counting things | https://blog.cloudflare.com/counting-things-a-lot-of-different-things/
timeouts-retries | AWS: Timeouts, retries and backoff | https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/ | Google SRE: Cascading failures | https://sre.google/sre-book/addressing-cascading-failures/
testing | Fowler: Practical test pyramid | https://martinfowler.com/articles/practical-test-pyramid.html | Pact: Contract tests | https://docs.pact.io/
cicd | DORA: Continuous delivery | https://dora.dev/capabilities/continuous-delivery/ | Fowler: Feature toggles | https://martinfowler.com/articles/feature-toggles.html
containers-k8s | Kubernetes: Probes | https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/ | Docker: Build best practices | https://docs.docker.com/build/building/best-practices/
cloud-networking | AWS: VPC security | https://docs.aws.amazon.com/vpc/latest/userguide/security.html | AWS: PrivateLink | https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html
iac-environments | Terraform: State | https://developer.hashicorp.com/terraform/language/state | Terraform: State locking | https://developer.hashicorp.com/terraform/language/state/locking
observability | OpenTelemetry: Observability primer | https://opentelemetry.io/docs/concepts/observability-primer/ | Prometheus: Naming and labels | https://prometheus.io/docs/practices/naming/
slo-incidents | Google SRE: Alerting on SLOs | https://sre.google/workbook/alerting-on-slos/ | Google SRE: Managing incidents | https://sre.google/sre-book/managing-incidents/
blameless-postmortems | Google SRE: Postmortem culture | https://sre.google/sre-book/postmortem-culture/ | How complex systems fail | https://how.complexsystems.fail/
cloud-finops | FinOps Framework | https://www.finops.org/framework/ | AWS: Cost optimization pillar | https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html
authentication | OWASP: Authentication | https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html | NIST: Digital identity guidelines | https://pages.nist.gov/800-63-4/
authorization | OWASP: Authorization | https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html | Google: Zanzibar | https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/
encryption | OWASP: Cryptographic storage | https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html | OWASP: Secrets management | https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
web-api-security | OWASP: API Security Top 10 | https://owasp.org/API-Security/editions/2023/en/0x11-t10/ | OWASP: SSRF prevention | https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
supply-chain-security | SLSA | https://slsa.dev/ | Sigstore: Cosign | https://docs.sigstore.dev/cosign/signing/overview/
browser-rendering | web.dev: Web Vitals | https://web.dev/articles/vitals | MDN: Critical rendering path | https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path
frontend-architecture | React: Managing state | https://react.dev/learn/managing-state | web.dev: Rendering on the web | https://web.dev/articles/rendering-on-the-web
mobile-systems | Android: Optimize battery life | https://developer.android.com/develop/background-work/background-tasks/optimize-battery | HPBN: Mobile networks | https://hpbn.co/mobile-networks/
local-first-sync | Local-first software | https://www.inkandswitch.com/essay/local-first/ | CRDT resources | https://crdt.tech/
batch-stream | The Dataflow model | https://research.google/pubs/the-dataflow-model-a-practical-approach-to-balancing-correctness-latency-and-cost-in-massive-scale-unbounded-out-of-order-data-processing/ | Flink: Timely stream processing | https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/
cdc-pipelines | Debezium: Documentation | https://debezium.io/documentation/reference/stable/index.html | PostgreSQL: Logical decoding | https://www.postgresql.org/docs/current/logicaldecoding.html
data-lakehouse | Apache Iceberg: Table spec | https://iceberg.apache.org/spec/ | Apache Parquet: File format | https://parquet.apache.org/docs/file-format/
pipeline-orchestration | Airflow: Best practices | https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html | dbt: How we structure projects | https://docs.getdbt.com/best-practices/how-we-structure/1-guide-overview
realtime-analytics | ClickHouse: MergeTree | https://clickhouse.com/docs/engines/table-engines/mergetree-family/mergetree | DuckDB: Why DuckDB | https://duckdb.org/why_duckdb
pii-governance | GDPR Article 17: Right to erasure | https://gdpr-info.eu/art-17-gdpr/ | PostgreSQL: Row security | https://www.postgresql.org/docs/current/ddl-rowsecurity.html
llm-fundamentals | Attention is all you need | https://arxiv.org/abs/1706.03762 | The illustrated Transformer | https://jalammar.github.io/illustrated-transformer/
llm-inference | Efficiently scaling Transformer inference | https://arxiv.org/abs/2211.05102 | GQA: Grouped-query attention | https://arxiv.org/abs/2305.13245
llm-serving-scale | PagedAttention and vLLM | https://arxiv.org/abs/2309.06180 | vLLM: Documentation | https://docs.vllm.ai/en/latest/
ai-routing-economics | RouteLLM | https://arxiv.org/abs/2406.18665 | FrugalGPT | https://arxiv.org/abs/2305.05176
post-training-finetuning | LoRA | https://arxiv.org/abs/2106.09685 | Direct preference optimization | https://arxiv.org/abs/2305.18290
context-engineering | Anthropic: Context engineering for agents | https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents | Lost in the middle | https://arxiv.org/abs/2307.03172
rag-systems | Retrieval-augmented generation | https://arxiv.org/abs/2005.11401 | HNSW graphs | https://arxiv.org/abs/1603.09320
rag-hybrid-rerank | Anthropic: Contextual retrieval | https://www.anthropic.com/engineering/contextual-retrieval | Elastic: Reciprocal rank fusion | https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion
embeddings-search | Google: Recommendation systems | https://developers.google.com/machine-learning/recommendation | Unbiased learning to rank | https://arxiv.org/abs/1608.04468
multimodal-voice-ai | WebRTC: Getting started | https://webrtc.org/getting-started/overview | Whisper | https://arxiv.org/abs/2212.04356
ai-agents | Anthropic: Building effective agents | https://www.anthropic.com/engineering/building-effective-agents | ReAct | https://arxiv.org/abs/2210.03629
mcp-multi-agent | Model Context Protocol | https://modelcontextprotocol.io/ | Anthropic: Multi-agent research system | https://www.anthropic.com/engineering/multi-agent-research-system
ai-evals | Hamel: Your AI product needs evals | https://hamel.dev/blog/posts/evals/ | Judging LLM-as-a-judge | https://arxiv.org/abs/2306.05685
ai-security-guardrails | OWASP: Top 10 for LLM applications | https://genai.owasp.org/llm-top-10/ | Willison: The lethal trifecta | https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
feature-stores | Feast: Documentation | https://docs.feast.dev/ | Google: Rules of machine learning | https://developers.google.com/machine-learning/guides/rules-of-ml
api-integrations | Pattern: Anti-corruption layer | https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer | Pattern: Circuit breaker | https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker
webhooks-sync | Stripe: Webhooks | https://docs.stripe.com/webhooks | Standard Webhooks | https://www.standardwebhooks.com/
enterprise-auth | OpenID Connect Core | https://openid.net/specs/openid-connect-core-1_0.html | RFC 7644: SCIM protocol | https://www.rfc-editor.org/rfc/rfc7644.html
multi-tenancy | PostgreSQL: Row security | https://www.postgresql.org/docs/current/ddl-rowsecurity.html | AWS: SaaS lens | https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/saas-lens.html
customer-migrations | Stripe: Online migrations at scale | https://stripe.com/blog/online-migrations | Fowler: Parallel change | https://martinfowler.com/bliki/ParallelChange.html
fde-discovery | Shape Up | https://basecamp.com/shapeup | GOV.UK: Discovery phase | https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works
vertical-slice | Shape Up: Get one piece done | https://basecamp.com/shapeup/3.2-chapter-11 | GOV.UK: Alpha phase | https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works
production-hardening | Google SRE: Launch checklist | https://sre.google/sre-book/launch-checklist/ | Stripe: Idempotency | https://stripe.com/blog/idempotency
enterprise-security-review | Cloud Security Alliance: CAIQ | https://cloudsecurityalliance.org/artifacts/cloud-controls-matrix-v4 | OWASP: Threat modeling | https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
onprem-airgap | Sigstore: Verify signatures | https://docs.sigstore.dev/cosign/verifying/verify/ | K3s: Air-gap install | https://docs.k3s.io/installation/airgap
platformization | Fowler: Platform prerequisites | https://martinfowler.com/articles/platform-prerequisites.html | Semantic Versioning | https://semver.org/
design-url-shortener | MDN: Redirections in HTTP | https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections | System Design Primer | https://github.com/donnemartin/system-design-primer
design-rate-limiter | Redis: Scripting with Lua | https://redis.io/docs/latest/develop/programmability/eval-intro/ | Stripe: Rate limiters | https://stripe.com/blog/rate-limiters
design-autocomplete | Wikipedia: Trie | https://en.wikipedia.org/wiki/Trie | Elasticsearch: Suggesters | https://www.elastic.co/docs/reference/elasticsearch/rest-apis/search-suggesters
design-web-crawler | RFC 9309: Robots exclusion | https://www.rfc-editor.org/rfc/rfc9309.html | Wikipedia: Web crawler | https://en.wikipedia.org/wiki/Web_crawler
design-notifications | Firebase Cloud Messaging | https://firebase.google.com/docs/cloud-messaging | AWS SQS: Dead-letter queues | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html
design-news-feed | TAO: Facebook’s social graph store | https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson | System Design Primer | https://github.com/donnemartin/system-design-primer
design-instagram | Facebook: Haystack photo storage | https://www.usenix.org/conference/osdi10/finding-needle-haystack-facebooks-photo-storage | AWS S3: Presigned URLs | https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html
design-chat | Discord: Storing trillions of messages | https://discord.com/blog/how-discord-stores-trillions-of-messages | MDN: WebSockets | https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
design-dropbox | Dropbox: Rewriting the sync engine | https://dropbox.tech/infrastructure/rewriting-the-heart-of-our-sync-engine | FastCDC | https://www.usenix.org/conference/atc16/technical-sessions/presentation/xia
design-youtube | RFC 8216: HTTP Live Streaming | https://www.rfc-editor.org/rfc/rfc8216.html | MDN: Live streaming | https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Live_streaming_web_audio_and_video
design-uber | Uber: H3 source code | https://github.com/uber/h3 | H3: Documentation | https://h3geo.org/
design-google-maps | Wikipedia: Contraction hierarchies | https://en.wikipedia.org/wiki/Contraction_hierarchies | OpenStreetMap: Slippy map tiles | https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames
design-collab-docs | CRDT resources | https://crdt.tech/ | Figma: How multiplayer works | https://www.figma.com/blog/how-figmas-multiplayer-technology-works/
design-payments | Stripe: Idempotent requests | https://docs.stripe.com/api/idempotent_requests | Modern Treasury: Accounting for developers | https://www.moderntreasury.com/journal/accounting-for-developers-part-i
design-ticket-booking | PostgreSQL: Unique constraints | https://www.postgresql.org/docs/current/ddl-constraints.html | Cloudflare: Waiting room | https://blog.cloudflare.com/building-waiting-room-on-workers-and-durable-objects/
design-fraud-detection | Stripe: How Radar works | https://stripe.dev/blog/how-we-built-it-stripe-radar | Flink: Windows | https://nightlies.apache.org/flink/flink-docs-stable/docs/dev/datastream/operators/windows/
design-observability-platform | OpenTelemetry: Sampling | https://opentelemetry.io/docs/concepts/sampling/ | Grafana Mimir: Architecture | https://grafana.com/docs/mimir/latest/get-started/about-grafana-mimir-architecture/
design-customer-sync-hub | Airbyte: Protocol | https://docs.airbyte.com/platform/understanding-airbyte/airbyte-protocol | AWS: Fairness in multi-tenant systems | https://aws.amazon.com/builders-library/fairness-in-multi-tenant-systems/
design-enterprise-copilot | OWASP: Top 10 for LLM applications | https://genai.owasp.org/llm-top-10/ | Azure: Document-level access control | https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview
first-principles-debugging | Flame graphs | https://www.brendangregg.com/flamegraphs.html | Git: bisect | https://git-scm.com/docs/git-bisect
spec-driven-ai | Claude Code: Best practices | https://www.anthropic.com/engineering/claude-code-best-practices | GitHub: Spec Kit | https://github.com/github/spec-kit
catching-ai-slop | Google: Code review guide | https://google.github.io/eng-practices/review/reviewer/ | OWASP: Top 10 | https://owasp.org/www-project-top-ten/
avoiding-skill-decay | Bainbridge: Ironies of automation | https://en.wikipedia.org/wiki/Ironies_of_Automation | Teach yourself programming in ten years | https://norvig.com/21-days.html
technical-writing-rfcs | Google: Technical writing courses | https://developers.google.com/tech-writing | Architectural decision records | https://adr.github.io/
engineering-judgment | Choose boring technology | https://mcfunley.com/choose-boring-technology | Amazon: One-way and two-way doors | https://aws.amazon.com/executive-insights/content/how-amazon-defines-and-operationalizes-a-day-1-culture/
product-impact-leadership | StaffEng: Archetypes | https://staffeng.com/guides/staff-archetypes/ | Reilly: Being glue | https://noidea.dog/glue
net-ip-nat | RFC 1918: Private addresses | https://www.rfc-editor.org/rfc/rfc1918.html | RFC 3022: Traditional NAT | https://www.rfc-editor.org/rfc/rfc3022.html
os-cpu-scheduling | Linux kernel: EEVDF scheduler | https://docs.kernel.org/scheduler/sched-eevdf.html | Kubernetes: Resource management | https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/
data-modeling | PostgreSQL: Constraints | https://www.postgresql.org/docs/current/ddl-constraints.html | PostgreSQL: Multicolumn indexes | https://www.postgresql.org/docs/current/indexes-multicolumn.html
interview-method | Google SRE: Service level objectives | https://sre.google/sre-book/service-level-objectives/ | System Design Primer | https://github.com/donnemartin/system-design-primer
design-distributed-cache | Redis: Key eviction | https://redis.io/docs/latest/develop/reference/eviction/ | Scaling Memcache at Facebook | https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala
design-nearby-places | H3: Cell statistics by resolution | https://h3geo.org/docs/core-library/restable/ | S2: Cell hierarchy | https://s2geometry.io/devguide/s2cell_hierarchy
design-online-auction | PostgreSQL: Transaction isolation | https://www.postgresql.org/docs/current/transaction-iso.html | MDN: Server-sent events | https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events
design-job-scheduler | Google SRE: Distributed periodic scheduling | https://sre.google/sre-book/distributed-periodic-scheduling/ | Kleppmann: Distributed locking | https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
design-ad-clicks | Flink: Event time and watermarks | https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/ | Redis: Count-Min Sketch | https://redis.io/docs/latest/develop/data-types/probabilistic/count-min-sketch/
`.trim().split('\n').map((row) => row.split(' | '));

export const SOURCES = { ...Object.fromEntries(rows.map(([id, t1, u1, t2, u2]) => [id, [[t1, u1], [t2, u2]]])), ...DESIGN_SOURCES };
