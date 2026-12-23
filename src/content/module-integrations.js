import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 12: Enterprise Integrations (tightened, 12 crisp steps per lesson).

export const INTEGRATIONS_MODULE = {
  "id": "integrations",
  "num": "12",
  "title": "Enterprise Integrations",
  "color": "cyan",
  "lessons": [
    {
      "id": "api-integrations",
      "title": "Integrating Messy Legacy APIs"
    },
    {
      "id": "webhooks-sync",
      "title": "Webhooks & Event-Driven Sync"
    },
    {
      "id": "enterprise-auth",
      "title": "Enterprise SSO, SAML & SCIM"
    },
    {
      "id": "multi-tenancy",
      "title": "Multi-Tenancy & Data Isolation"
    },
    {
      "id": "customer-migrations",
      "title": "Zero-Downtime Data Migrations"
    }
  ]
};

export const INTEGRATIONS_LESSONS = {
  "api-integrations": {
    id: "api-integrations",
    title: "Integrating Messy Legacy APIs",
    summary: "Customer ERPs emit XML, throttle wildly, and return HTTP 200 errors. Isolate their quirks behind an Anti-Corruption Layer.",
    minutes: 6,
    level: "beginner",
    metrics: ["schemaDrift","syncLag","errors","p95"],
    legend: [["req","API call"],["write","normalized row"],["poison","bad payload"],["res","clean event"],["slow","429 / slow call"],["ping","cache / probe"]],
    goals: [
      {"text":"Why calling legacy APIs directly spreads fragility everywhere","step":0},
      {"text":"Anti-Corruption Layer (ACL) + canonical data model","step":1},
      {"text":"Store raw payloads for instant zero-refetch replay","step":2},
      {"text":"Schema validation & replayable dead-letter queue (DLQ)","step":3},
      {"text":"Cursor pagination, rate-limit backoff & decorrelated jitter","step":5},
      {"text":"Circuit breakers, stale cache fallbacks & idempotent upserts","step":8},
    ],
    steps: [
      {
        short: "Direct glue",
        chapter: "problem",
        title: "Coupling your core app to a 2008 ERP API",
        body: [
          "Real deployments meet SOAP XML, ambiguous dates (<code>04/07/24</code>), sudden <code>429</code> bursts, and fields like <code>CUST_NM_02</code>.",
          "When Billing, Support, and Copilot parse ERP responses directly, one rename breaks ten features.",
        ],
        callout: {"kind":"warn","text":"Assume every external API lies about its schema, stalls mid-page, and hides errors inside HTTP 200 bodies."},
        metrics: {"schemaDrift":"breaks app","syncLag":"4 h","errors":19,"p95":2900},
        scene: {
          entities: {
            "ext": zone(-18, -7, -8, 8, "CUSTOMER NETWORK"),
            "erp": block(-12, 0, {"color":"orange","glyph":"building","s":4.4,"h":46,"label":["Legacy ERP","SOAP / XML 2008"],"cpu":0.88,"heat":0.78,"tags":[{"text":"flaky · 5 req/s","tone":"red"}]}),
            "core": zone(2, 16, -13, 13, "YOUR PRODUCT CORE"),
            "app1": block(9, -9, {"color":"blue","glyph":"server","s":3.4,"h":36,"label":["Billing","CUST_NM_02"],"cpu":0.62,"heat":0.45}),
            "app2": block(9, 0, {"color":"blue","glyph":"server","s":3.4,"h":36,"label":["Support","SOAP parser"],"cpu":0.66,"heat":0.48}),
            "app3": block(9, 9, {"color":"blue","glyph":"bot","s":3.4,"h":36,"label":["AI Copilot","raw XML"],"cpu":0.58,"heat":0.45}),
          },
          links: {
            "e1": link("erp", "app1", ["erp","app1"], {"heads":"end","fail":0.28,"label":"XML"}),
            "e2": link("erp", "app2", ["erp","app2"], {"heads":"end","fail":0.25}),
            "e3": link("erp", "app3", ["erp","app3"], {"heads":"end","fail":0.3}),
          },
          flows: [
            {"route":["e1"],"kind":"poison","rate":1.5},
            {"route":["e2"],"kind":"slow","rate":1.4},
            {"route":["e3"],"kind":"poison","rate":1.3},
          ],
        },
      },
      {
        short: "ACL adapter",
        chapter: "solution",
        title: "Put an Anti-Corruption Layer at the border",
        body: [
          "Place an <span class=\"term\">Anti-Corruption Layer (ACL)</span> at the border. Outside, it handles SOAP, OAuth quirks, and SAP codes. Inside, every service reads one typed <b>canonical model</b> (<code>Customer</code>, <code>Invoice</code>, <code>Order</code>).",
          "Adding NetSuite or Dynamics means writing one new adapter — core services never change.",
        ],
        callout: {"kind":"insight","text":"Never use vendor IDs as primary keys in core tables. Keep internal UUIDs and isolate translation inside the adapter."},
        changes: ["+ ACL adapter","+ Canonical schema","− Direct ERP coupling"],
        metrics: {"schemaDrift":"absorbed","syncLag":"2 min","errors":2.2,"p95":340},
        scene: {
          entities: {
            "ext": zone(-18, -8, -9, 9, "VENDOR DIALECTS"),
            "erp": block(-13, -5, {"color":"orange","glyph":"building","s":3.6,"h":40,"label":["SAP ERP","CUST_NM_02"],"cpu":0.45}),
            "ns": block(-13, 5, {"color":"purple","glyph":"building","s":3.6,"h":40,"label":["NetSuite","entityId"],"cpu":0.38}),
            "acl": block(-1, 0, {"color":"green","glyph":"puzzle","s":4.4,"h":48,"label":["ACL","Adapter"],"cpu":0.42,"tags":[{"text":"translate + normalize","tone":"green"}]}),
            "core": zone(6, 17, -10, 10, "CANONICAL MODEL"),
            "cdb": db(12, -5, {"r":2,"h":44,"glyph":"database","label":"Canonical DB","tags":[{"text":"clean schema","tone":"green"}]}),
            "app1": block(12, 5, {"color":"blue","glyph":"server","s":3.2,"h":32,"label":["Core Apps","typed JSON"],"cpu":0.25}),
          },
          links: {
            "ea": link("erp", "acl", ["erp","acl"], {"heads":"end","label":"XML"}),
            "na": link("ns", "acl", ["ns","acl"], {"heads":"end","label":"REST"}),
            "ac": link("acl", "cdb", ["acl","cdb"], {"heads":"end","label":"typed JSON"}),
            "ca": link("cdb", "app1", ["cdb","app1"], {"heads":"end"}),
          },
          flows: [
            {"route":["ea"],"kind":"req","rate":1.8},
            {"route":["na"],"kind":"req","rate":1.4},
            {"route":["ac"],"kind":"res","rate":2.6},
            {"route":["ca"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Raw vault",
        chapter: "technique",
        title: "Store raw_payload alongside every mapped row",
        body: [
          "Later you learn discounts hide in <code>ATTR_99</code> for <code>REGION = EU</code>. Without originals, you must re-pull millions of slow rows.",
          "Store an immutable <span class=\"term\">raw payload vault</span> keyed by <code>(tenant_id, source, external_id, fetched_at)</code> for instant replay.",
        ],
        callout: {"kind":"tip","text":"Compress raw payloads past 30 days into Zstd/Parquet in object storage with DPA-aligned retention TTLs."},
        changes: ["+ Immutable raw_payload vault","+ mapping_version column"],
        metrics: {"schemaDrift":"absorbed","syncLag":"2 min","errors":1.6,"p95":320},
        scene: {
          entities: {
            "erp": block(-14, 0, {"color":"orange","glyph":"building","s":3.8,"h":42,"label":["Legacy ERP","source"]}),
            "acl": block(-3, 0, {"color":"green","glyph":"puzzle","s":4.4,"h":48,"label":["ACL","v2 Mapper"],"tags":[{"text":"keep raw + map","tone":"green"}]}),
            "raw": db(10, -6, {"r":1.9,"h":42,"glyph":"layers","label":"Raw Vault","tags":[{"text":"JSONB / S3","tone":"violet"}]}),
            "cdb": db(10, 6, {"r":2,"h":44,"glyph":"database","label":"Canonical DB","tags":[{"text":"mapping_v2","tone":"green"}]}),
            "info": panel({}, "Schema Replay SQL", ["SELECT raw_payload FROM records","WHERE mapping_ver < 2;","# re-run mapper, then update","= 0 upstream ERP calls"], {"corner":"tr","icon":"code"}),
          },
          links: {
            "ea": link("erp", "acl", ["erp","acl"], {"heads":"end","label":"raw XML/JSON"}),
            "ar": link("acl", "raw", ["acl","raw"], {"heads":"end","label":"persist raw"}),
            "ra": link("raw", "acl", ["raw","acl"], {"heads":"end","style":"dashed","label":"replay"}),
            "ac": link("acl", "cdb", ["acl","cdb"], {"heads":"end","label":"mapped v2"}),
          },
          flows: [
            {"route":["ea"],"kind":"req","rate":2},
            {"route":["ar"],"kind":"write","rate":2},
            {"route":["ac"],"kind":"res","rate":2},
            {"route":["ra"],"kind":"ping","rate":0.7},
          ],
        },
      },
      {
        short: "Validate & DLQ",
        chapter: "technique",
        title: "Quarantine bad rows instead of crashing the batch",
        body: [
          "One <code>\"price\": \"TBD\"</code> must never abort a 100k-row sync. Validate every row with Zod/Pydantic immediately.",
          "Valid rows commit; bad rows enter a <span class=\"term\">DLQ</span> with raw payload and error path for 1-click replay.",
        ],
        callout: {"kind":"insight","text":"Log structured codes (<code>MISSING_CURRENCY</code>) instead of free text so 14k bad rows collapse into three fixable buckets."},
        changes: ["+ Strict validator","+ Quarantine DLQ + replay"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"90 s","errors":0.2,"p95":250},
        scene: {
          entities: {
            "acl": block(-12, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Schema","Validator"],"tags":[{"text":"Zod strict","tone":"green"}]}),
            "cdb": db(4, -6, {"r":1.9,"h":42,"glyph":"database","label":"Canonical DB","tags":[{"text":"99.8% valid","tone":"green"}]}),
            "dlq": queue(3, 6, 4, [1,0], {"color":"#e5534b"}),
            "fix": device(15, 6, {"w":6,"d":6,"label":"DLQ Replay UI"}),
            "replay": block(15, -6, {"color":"purple","glyph":"replay","s":3.2,"h":32,"label":["Patch Rule","v3"]}),
          },
          links: {
            "ac": link("acl", "cdb", ["acl","cdb"], {"heads":"end","label":"valid"}),
            "ad": link("acl", "dlq", ["acl","dlq"], {"heads":"end","style":"dashed","label":"bad row"}),
            "df": link("dlq", "fix", ["dlq","fix"], {"heads":"end","label":"inspect"}),
            "fr": link("fix", "replay", ["fix","replay"], {"heads":"end"}),
            "rc": link("replay", "cdb", ["replay","cdb"], {"heads":"end","style":"dashed","label":"replayed"}),
          },
          flows: [
            {"route":["ac"],"kind":"res","rate":3.2},
            {"route":["ad","df"],"kind":"poison","rate":0.8},
            {"route":["fr","rc"],"kind":"write","rate":0.5},
          ],
        },
      },
      {
        short: "Cursor paging",
        chapter: "technique",
        title: "Use keyset cursors, never OFFSET 400000",
        body: [
          "<code>?page=4000&amp;limit=100</code> forces the legacy DB to scan and discard 400k rows — and skips or duplicates rows during concurrent inserts.",
          "Use <span class=\"term\">keyset cursor pagination</span> ordered by <code>(updated_at, id)</code>, checkpointing after every commit so crashes resume at page 42.",
        ],
        callout: {"kind":"warn","text":"Always add a unique <code>id</code> tiebreaker — batch jobs stamp thousands of rows with the same second."},
        changes: ["+ Keyset cursor (updated_at, id)","+ Durable checkpoint"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"45 s","errors":0.2,"p95":210},
        scene: {
          entities: {
            "sync": block(-12, 0, {"color":"blue","glyph":"layers","s":4.2,"h":46,"label":["Sync","Worker"],"tags":[{"text":"page size 250","tone":"paper"}]}),
            "erp": block(3, -6, {"color":"orange","glyph":"building","s":4,"h":42,"label":["Legacy ERP","O(log n) seek"],"cpu":0.36}),
            "ckpt": db(3, 6, {"r":1.8,"h":38,"glyph":"bookmark","label":"Cursor Store","tags":[{"text":"ts + last_id","tone":"green"}]}),
            "cdb": db(14, -6, {"r":1.8,"h":38,"glyph":"database","label":"Canonical DB"}),
          },
          links: {
            "se": link("sync", "erp", ["sync","erp"], {"heads":"both","label":"after=(ts,id)"}),
            "sc": link("sync", "ckpt", ["sync","ckpt"], {"heads":"both","label":"commit cursor"}),
            "ec": link("erp", "cdb", ["erp","cdb"], {"heads":"end","label":"batch upsert"}),
          },
          flows: [
            {"route":["se"],"kind":"req","rate":2.2,"bounce":true},
            {"route":["sc"],"kind":"write","rate":1.1,"bounce":true},
            {"route":["ec"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Rate limits",
        chapter: "technique",
        title: "Token-bucket throttling, Retry-After & jitter",
        body: [
          "Customer ERPs share one DB with warehouse scanners. Fifty parallel workers trigger <code>429</code> throttling — or lock out live operations.",
          "Put a shared <span class=\"term\">Redis token-bucket</span> per tenant + connector ahead of calls. Honor <code>Retry-After</code> and add full jitter (<code>rand(0, base * 2^attempt)</code>) so workers never retry in lockstep.",
        ],
        callout: {"kind":"tip","text":"Cap retries (e.g., 5 attempts) and never retry <code>400/401/403/404</code>."},
        changes: ["+ Per-tenant token bucket","+ Retry-After + full jitter"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"30 s","errors":0.1,"p95":195},
        scene: {
          entities: {
            "workers": crowd(-17, -10, -6, 6, 6, "sync workers"),
            "lim": block(-1, 0, {"color":"yellow","glyph":"gauge","s":4.4,"h":48,"label":["Token Bucket","4 req/s · tenant"],"tags":[{"text":"Retry-After + jitter","tone":"amber"}]}),
            "redis": db(-1, 9, {"r":1.5,"h":32,"glyph":"key","label":"Rate State"}),
            "erp": block(12, 0, {"color":"orange","glyph":"building","s":4.2,"h":44,"label":["Legacy ERP","happy · 42%"],"cpu":0.42,"tags":[{"text":"0 × 429s","tone":"green"}]}),
          },
          links: {
            "wl": link("workers", "lim", ["workers","lim"], {"heads":"end","label":"burst 40/s"}),
            "lr": link("lim", "redis", ["lim","redis"], {"heads":"both","style":"dashed"}),
            "le": link("lim", "erp", ["lim","erp"], {"heads":"both","label":"steady 4/s"}),
          },
          flows: [
            {"route":["wl"],"kind":"heavy","rate":3},
            {"route":["lr"],"kind":"ping","rate":1.4,"bounce":true},
            {"route":["le"],"kind":"res","rate":1.6,"bounce":true},
          ],
        },
      },
      {
        short: "HTTP 200 lies",
        chapter: "problem",
        title: "When HTTP 200 actually means “database crashed”",
        body: [
          "SOAP gateways happily return <code>HTTP 200 OK</code> wrapping <code>&lt;faultstring&gt;ORA-00942&lt;/faultstring&gt;</code>, truncated XML, or an HTML SSO login page.",
          "Check <b>Content-Type</b>, validate the root envelope, normalize encodings (<code>ISO-8859-1 → UTF-8</code>), and parse local dates using the tenant’s explicit IANA timezone.",
        ],
        callout: {"kind":"warn","text":"If a 50k-product catalog suddenly returns <code>0</code> rows with HTTP 200, trip a guard before wiping live data."},
        metrics: {"schemaDrift":"0 breaks","syncLag":"30 s","errors":0.4,"p95":220},
        scene: {
          entities: {
            "erp": block(-13, 0, {"color":"orange","glyph":"bug","s":4,"h":42,"label":["SOAP Proxy","HTTP 200 lie"],"heat":0.65,"tags":[{"text":"<Fault> inside 200","tone":"red"}]}),
            "guard": block(-1, 0, {"color":"green","glyph":"scan","s":4.4,"h":48,"label":["Body Guard","MIME + Envelope"],"tags":[{"text":"TZ + UTF-8 fix","tone":"green"}]}),
            "ok": db(12, -6, {"r":1.8,"h":38,"glyph":"database","label":"Canonical DB","tags":[{"text":"safe upsert","tone":"green"}]}),
            "alert": block(12, 6, {"color":"yellow","glyph":"siren","s":3.4,"h":36,"label":["Tripwire","0-row guard"]}),
          },
          links: {
            "eg": link("erp", "guard", ["erp","guard"], {"heads":"end","label":"200 text/html"}),
            "go": link("guard", "ok", ["guard","ok"], {"heads":"end","label":"verified JSON"}),
            "ga": link("guard", "alert", ["guard","alert"], {"heads":"end","style":"dashed","label":"fault / 0 rows"}),
          },
          flows: [
            {"route":["eg"],"kind":"poison","rate":1.8},
            {"route":["go"],"kind":"res","rate":2},
            {"route":["ga"],"kind":"slow","rate":0.8},
          ],
        },
      },
      {
        short: "Circuit breaker",
        chapter: "solution",
        title: "Stop piling traffic onto a dying ERP",
        body: [
          "When an ERP hangs for 30 s per call, sync sockets pile up and block healthy tenants behind dead ones.",
          "Wrap each connector in a <span class=\"term\">per-tenant circuit breaker</span>: <code>CLOSED</code> → 50% errors over 1 min flips <code>OPEN</code> (fail fast for 60 s) → one <code>HALF-OPEN</code> probe before restoring traffic.",
        ],
        callout: {"kind":"insight","text":"Scope breakers <b>per tenant</b> — Acme’s dead SAP firewall must never trip Globex."},
        changes: ["+ Per-tenant circuit breaker","+ Half-open probe"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"30 s","errors":0.1,"p95":165},
        scene: {
          entities: {
            "req": crowd(-17, -10, -5, 5, 5, "requests"),
            "cb": block(-2, 0, {"color":"yellow","glyph":"power","s":4.4,"h":48,"label":["Breaker","HALF-OPEN"],"tags":[{"text":"1 probe / 60s","tone":"amber"}]}),
            "erp": block(12, -5, {"color":"orange","glyph":"unplug","s":4,"h":42,"label":["Acme ERP","recovering"],"cpu":0.92,"heat":0.85,"dead":0.55}),
            "fb": block(12, 6, {"color":"green","glyph":"shield","s":3.6,"h":36,"label":["Fast Fail","1 ms pause"],"tags":[{"text":"tenants isolated","tone":"green"}]}),
          },
          links: {
            "rc": link("req", "cb", ["req","cb"], {"heads":"end"}),
            "ce": link("cb", "erp", ["cb","erp"], {"heads":"end","style":"cut","label":"1 probe"}),
            "cf": link("cb", "fb", ["cb","fb"], {"heads":"end","label":"skip wait"}),
          },
          flows: [
            {"route":["rc"],"kind":"req","rate":2.4},
            {"route":["ce"],"kind":"ping","rate":0.4},
            {"route":["cf"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Stale cache",
        chapter: "tradeoff",
        title: "Serve stale reads while upstream heals",
        body: [
          "Waiting 8 s for a live credit-limit lookup ruins support UIs, while hard errors block agents.",
          "Add a read-through cache with <span class=\"term\">stale-while-revalidate</span> and <code>stale-if-error</code>. When the breaker is OPEN, serve the last good value tagged <code>synced_at: \"14m ago\"</code>.",
        ],
        callout: {"kind":"warn","text":"Never serve stale cache for irreversible writes like charging cards or releasing shipments."},
        changes: ["+ Read-through cache","+ Freshness badge fallback"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"20 s","errors":0.1,"p95":92},
        scene: {
          entities: {
            "ui": device(-14, 0, {"w":6,"d":6,"label":"Support UI"}),
            "api": block(-3, 0, {"color":"green","glyph":"zap","s":4.2,"h":46,"label":["Read API","stale-if-error"],"tags":[{"text":"badge: 14m ago","tone":"amber"}]}),
            "cache": db(9, -6, {"r":1.9,"h":40,"glyph":"layers","label":"Redis Cache","tags":[{"text":"p95: 5 ms","tone":"green"}]}),
            "erp": block(9, 6, {"color":"orange","glyph":"building","s":3.8,"h":40,"label":["Legacy ERP","timeout"],"heat":0.72,"dead":0.35}),
          },
          links: {
            "ua": link("ui", "api", ["ui","api"], {"heads":"both"}),
            "ac": link("api", "cache", ["api","cache"], {"heads":"both","label":"hit"}),
            "ae": link("api", "erp", ["api","erp"], {"heads":"end","style":"dashed","label":"async refresh"}),
          },
          flows: [
            {"route":["ua","ac"],"kind":"res","rate":3,"bounce":true},
            {"route":["ae"],"kind":"slow","rate":0.6},
          ],
        },
      },
      {
        short: "Idempotency",
        chapter: "technique",
        title: "Make every sync write safely repeatable",
        body: [
          "Dropped ACKs mean workers inevitably send the same order twice. Blind <code>INSERT</code>s create duplicate invoices.",
          "Index <code>(tenant_id, source, external_id)</code> as unique and run version-guarded <span class=\"term\">upserts</span> (<code>WHERE excluded.source_updated_at &gt; target.source_updated_at</code>). Outbound, send an idempotency key; if the ERP ignores it, store your reference there and check before a retry.",
        ],
        callout: {"kind":"insight","text":"Separate <b>omitted field</b> (leave alone) from <b>explicit null</b> (clear value) so partial updates never erase phone numbers."},
        changes: ["+ Unique (tenant, source, ext_id)","+ Version-guarded upsert"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"20 s","errors":0.05,"p95":88},
        scene: {
          entities: {
            "w1": block(-12, -5, {"color":"blue","glyph":"server","s":3.4,"h":36,"label":["Worker A","retry #2"]}),
            "w2": block(-12, 5, {"color":"blue","glyph":"server","s":3.4,"h":36,"label":["Worker B","order #881"]}),
            "cdb": db(4, 0, {"r":2.2,"h":46,"glyph":"key","label":"Canonical DB","tags":[{"text":"UPSERT unique key","tone":"green"}]}),
            "sql": panel({}, "Safe Upsert Guard", ["INSERT INTO orders (...)","ON CONFLICT (tenant_id, src, ext_id)","= DO UPDATE SET ...","# WHERE new.ver > old.ver"], {"corner":"tr","icon":"database"}),
          },
          links: {
            "w1d": link("w1", "cdb", ["w1","cdb"], {"heads":"end","label":"ext_id=881"}),
            "w2d": link("w2", "cdb", ["w2","cdb"], {"heads":"end","label":"dup ignored"}),
          },
          flows: [
            {"route":["w1d"],"kind":"write","rate":2},
            {"route":["w2d"],"kind":"ping","rate":1.6},
          ],
        },
      },
      {
        short: "Observability",
        chapter: "insight",
        title: "Catch Friday-night schema drift in 5 minutes",
        body: [
          "Emit per-connector SLIs tagged by <code>tenant_id</code> and <code>source</code>: <b>sync lag</b>, <b>rows/min</b>, <b>429 rate</b>, <b>DLQ depth</b>, and <b>schema drift</b>.",
          "Run a daily <b>contract canary</b> against a sandbox record to catch renamed fields or expired OAuth tokens before nightly jobs fail.",
        ],
        callout: {"kind":"tip","text":"Alert on <b>zero-volume drops</b>: expired auth often emits 0 errors and 0 ingested rows."},
        changes: ["+ Per-connector SLIs","+ Contract canary + DLQ alert"],
        metrics: {"schemaDrift":"0 breaks","syncLag":"15 s","errors":0.05,"p95":85},
        scene: {
          entities: {
            "acl": block(-12, 0, {"color":"green","glyph":"puzzle","s":4,"h":44,"label":["ACL","Connectors"]}),
            "prom": block(0, -6, {"color":"purple","glyph":"chartLine","s":3.8,"h":40,"label":["Metrics","lag · 429 · DLQ"]}),
            "canary": block(0, 6, {"color":"blue","glyph":"flask","s":3.8,"h":40,"label":["Canary","contract test"]}),
            "ops": block(13, 0, {"color":"yellow","glyph":"bell","s":4,"h":44,"label":["FDE Alert","Slack / PD"],"tags":[{"text":"drift in < 5m","tone":"green"}]}),
          },
          links: {
            "ap": link("acl", "prom", ["acl","prom"], {"heads":"end","label":"OTel"}),
            "ac": link("acl", "canary", ["acl","canary"], {"heads":"both","style":"dashed"}),
            "po": link("prom", "ops", ["prom","ops"], {"heads":"end","label":"lag > 10m"}),
            "co": link("canary", "ops", ["canary","ops"], {"heads":"end","label":"field missing"}),
          },
          flows: [
            {"route":["ap","po"],"kind":"res","rate":2.2},
            {"route":["ac"],"kind":"ping","rate":1,"bounce":true},
            {"route":["co"],"kind":"slow","rate":0.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "The bulletproof enterprise integration blueprint",
        body: [
          "Seven layers harden any legacy connector: <b>token bucket + cursors</b>, <b>body guards</b>, <b>circuit breaker</b>, <b>ACL → canonical model</b>, <b>raw vault</b>, <b>validator + DLQ replay</b>, and <b>per-tenant observability</b>.",
          "<b>Interview pitch:</b> isolate at the border, bound failures per tenant, and make every row replayable.",
        ],
        metrics: {"schemaDrift":"0 breaks","syncLag":"15 s","errors":0.05,"p95":80},
        scene: {
          entities: {
            "erp": block(-16, 0, {"color":"orange","glyph":"building","s":3.4,"h":38,"label":["Legacy","ERP"]}),
            "lim": block(-7, 0, {"color":"yellow","glyph":"gauge","s":3.4,"h":38,"label":["Limiter","Breaker"]}),
            "acl": block(2, 0, {"color":"green","glyph":"puzzle","s":4,"h":44,"label":["ACL +","Validate"]}),
            "raw": db(12, -9, {"r":1.6,"h":34,"glyph":"layers","label":"Raw Vault"}),
            "cdb": db(12, 0, {"r":1.9,"h":40,"glyph":"database","label":"Canonical DB","tags":[{"text":"99.95% clean","tone":"green"}]}),
            "dlq": queue(12, 9, 3, [1,0], {"color":"#e5534b"}),
          },
          links: {
            "el": link("erp", "lim", ["erp","lim"], {"heads":"end"}),
            "la": link("lim", "acl", ["lim","acl"], {"heads":"end"}),
            "ar": link("acl", "raw", ["acl","raw"], {"heads":"end"}),
            "ac": link("acl", "cdb", ["acl","cdb"], {"heads":"end"}),
            "ad": link("acl", "dlq", ["acl","dlq"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["el","la","ac"],"kind":"res","rate":2.6},
            {"route":["ar"],"kind":"write","rate":1.4},
            {"route":["ad"],"kind":"poison","rate":0.45},
          ],
        },
      },
    ],
  },
  "webhooks-sync": {
    id: "webhooks-sync",
    title: "Webhooks & Event-Driven Sync",
    summary: "Replace wasteful polling with signed webhooks — verify HMAC fast, defeat replays and duplicates, add transactional outboxes, and reconcile gaps.",
    minutes: 6,
    level: "beginner",
    metrics: ["syncLag","dedupe","errors","rps"],
    legend: [["req","webhook / poll"],["write","verified row"],["poison","fake / dup"],["res","clean event"],["empty","empty poll"],["ping","dedupe / check"]],
    goals: [
      {"text":"Why naive polling wastes 99% of API quota","step":0},
      {"text":"Verify HMAC signatures and return 200 OK fast","step":1},
      {"text":"Replay defense & zero-downtime secret rotation","step":2},
      {"text":"Handle duplicate & out-of-order webhook delivery","step":3},
      {"text":"Transactional outbox & reliable outbound delivery","step":7},
      {"text":"Hourly reconciliation sweeps for 100% completeness","step":8},
    ],
    steps: [
      {
        short: "Polling waste",
        chapter: "problem",
        title: "Asking “anything new?” 10,000 times a minute",
        body: [
          "Polling <code>GET /deals?since=...</code> every 5 s returns <code>[]</code> 99% of the time — burning both vendor quota and your workers.",
          "Slowing to hourly saves quota but forces reps to wait 59 minutes after closing a deal.",
        ],
        callout: {"kind":"insight","text":"Polling trades <b>latency</b> against <b>cost</b>. Webhooks stay silent when idle and push in under a second when data changes."},
        metrics: {"syncLag":"15 min","dedupe":"0","errors":3.2,"rps":240},
        scene: {
          entities: {
            "us": block(-11, 0, {"color":"blue","glyph":"refresh","s":4,"h":42,"label":["Poller","every 5 s"],"cpu":0.58}),
            "crm": block(9, 0, {"color":"orange","glyph":"building","s":4.4,"h":48,"label":["Customer CRM","rate limited"],"cpu":0.82,"heat":0.72,"tags":[{"text":"99% empty []","tone":"red"}]}),
            "panel": panel({}, "Polling Math", ["100 tenants × 1 req / 5s","= 1.7M calls / day","! ~1.69M return [] empty"], {"corner":"tr","icon":"chartLine"}),
          },
          links: {
            "uc": link("us", "crm", ["us","crm"], {"heads":"both","label":"GET /changes"}),
          },
          flows: [
            {"route":["uc"],"kind":"empty","rate":4.2,"bounce":true},
          ],
        },
      },
      {
        short: "Sign & ACK",
        chapter: "solution",
        title: "Verify HMAC signature, enqueue, return 200 fast",
        body: [
          "Your <span class=\"term\">webhook</span> endpoint does <b>three things</b> synchronously: read raw body bytes, verify <code>HMAC-SHA256</code> signature, and enqueue the payload.",
          "Return <code>200 OK</code> in under <b>50 ms</b>. Parsing, DB joins, and LLM work belong in async workers.",
        ],
        callout: {"kind":"warn","text":"Hash the <b>exact raw bytes</b> before JSON parsing — re-serialization breaks whitespace/key order and fails HMAC checks."},
        changes: ["+ Raw-body HMAC verifier","+ Durable queue + < 50 ms ACK"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0.2,"rps":18},
        scene: {
          entities: {
            "crm": block(-15, 0, {"color":"orange","glyph":"building","s":3.6,"h":40,"label":["Customer","CRM"]}),
            "hook": block(-4, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Webhook Gate","HMAC-SHA256"],"tags":[{"text":"200 in 18 ms","tone":"green"}]}),
            "q": queue(7, 0, 4, [1,0], {"color":"#3b82f6"}),
            "w": block(16, 0, {"color":"blue","glyph":"server","s":3.4,"h":38,"label":["Async","Worker"]}),
            "seq": panel({}, "HMAC Verify & Async ACK", [], {"corner":"tr","icon":"lock","chart":"seq","actors":["CRM","Edge","Queue","Worker"],"messages":[{"from":0,"to":1,"label":"POST + sig","tone":"blue"},{"from":1,"to":1,"label":"HMAC raw bytes","tone":"green"},{"from":1,"to":2,"label":"enqueue","tone":"amber"},{"from":1,"to":0,"label":"200 OK <50ms","tone":"green","dashed":true},{"from":2,"to":3,"label":"process async","tone":"violet"}]}),
          },
          links: {
            "ch": link("crm", "hook", ["crm","hook"], {"heads":"both","label":"signed POST"}),
            "hq": link("hook", "q", ["hook","q"], {"heads":"end","label":"enqueue"}),
            "qw": link("q", "w", ["q","w"], {"heads":"end"}),
          },
          flows: [
            {"route":["ch"],"kind":"req","rate":2.4,"bounce":true,"tag":"HMAC"},
            {"route":["hq","qw"],"kind":"write","rate":2.4},
          ],
        },
      },
      {
        short: "Replay defense",
        chapter: "technique",
        title: "Stop replay attacks & rotate secrets with zero downtime",
        body: [
          "Captured webhooks replay forever unless the sender signs a timestamp: <code>HMAC(secret, ts + \".\" + raw_body)</code>.",
          "Reject timestamps outside <b>±5 min</b>, compare with constant-time <code>timingSafeEqual</code>, and accept <b>current + previous</b> secrets during 24 h rotations.",
        ],
        callout: {"kind":"insight","text":"Assign a unique signing secret per endpoint — never one global secret across 500 tenants."},
        changes: ["+ ±5 min timestamp check","+ timingSafeEqual + dual secrets"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0.1,"rps":18},
        scene: {
          entities: {
            "ok": device(-14, -5, {"w":6,"d":6,"label":"Valid CRM"}),
            "atk": device(-14, 5, {"w":6,"d":6,"label":"Replay Bot"}),
            "gate": block(-1, 0, {"color":"green","glyph":"key","s":4.4,"h":48,"label":["Sig Verifier","dual secret"],"tags":[{"text":"|Δt| ≤ 300s","tone":"green"}]}),
            "drop": block(12, 6, {"color":"orange","glyph":"ban","s":3.4,"h":36,"label":["401 Drop","expired / fake"]}),
            "q": queue(12, -5, 3, [1,0], {"color":"#3b82f6"}),
          },
          links: {
            "og": link("ok", "gate", ["ok","gate"], {"heads":"end","label":"fresh sig"}),
            "ag": link("atk", "gate", ["atk","gate"], {"heads":"end","label":"old replay"}),
            "gq": link("gate", "q", ["gate","q"], {"heads":"end","label":"verified"}),
            "gd": link("gate", "drop", ["gate","drop"], {"heads":"end","style":"dashed","label":"401"}),
          },
          flows: [
            {"route":["og","gq"],"kind":"res","rate":2,"tag":"HMAC"},
            {"route":["ag","gd"],"kind":"poison","rate":1.4},
          ],
        },
      },
      {
        short: "Order & dedupe",
        chapter: "technique",
        title: "Assume duplicates and reversed delivery order",
        body: [
          "Webhooks are <i>at-least-once</i> and unordered: retries create duplicates, and <code>deal.closed (v4)</code> can arrive before <code>deal.updated (v3)</code>.",
          "Insert <code>event_id</code> into a unique dedupe table (<code>ON CONFLICT DO NOTHING</code>) and guard writes with <code>WHERE incoming.version &gt; stored.version</code>.",
        ],
        callout: {"kind":"tip","text":"Write <code>event_id</code> inside the <b>same SQL transaction</b> as the domain update so mid-crash rollbacks retry cleanly."},
        changes: ["+ event_id dedupe table","+ Monotonic version guard"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0.1,"rps":18},
        scene: {
          entities: {
            "q": queue(-13, 0, 4, [1,0], {"color":"#3b82f6"}),
            "w": block(-2, 0, {"color":"blue","glyph":"filter","s":4.4,"h":48,"label":["Worker","Dedupe + Ver"],"tags":[{"text":"single SQL txn","tone":"green"}]}),
            "seen": db(11, -6, {"r":1.8,"h":36,"glyph":"fingerprint","label":"Seen Events","tags":[{"text":"UNIQUE event_id","tone":"green"}]}),
            "app": db(11, 6, {"r":1.9,"h":38,"glyph":"database","label":"App DB","tags":[{"text":"keep newest v","tone":"green"}]}),
          },
          links: {
            "qw": link("q", "w", ["q","w"], {"heads":"end","label":"v4, v3, v4"}),
            "ws": link("w", "seen", ["w","seen"], {"heads":"both","label":"claim id"}),
            "wa": link("w", "app", ["w","app"], {"heads":"end","label":"v > stored"}),
          },
          flows: [
            {"route":["qw"],"kind":"req","rate":2.2},
            {"route":["ws"],"kind":"ping","rate":2,"bounce":true},
            {"route":["wa"],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Claim check",
        chapter: "technique",
        title: "Thin notifications vs fat payloads",
        body: [
          "<b>Fat webhooks</b> ship full payloads (no extra read, stale-overwrite risk). <span class=\"term\">Thin claim-check events</span> send only <code>{\"type\":\"invoice.updated\",\"id\":\"inv_42\"}</code>.",
          "Workers fetch <code>GET /invoices/inv_42</code> for the latest state — coalescing bursts into one read.",
        ],
        callout: {"kind":"tip","text":"Debounce thin events for 3 s so 12 rapid ticket edits trigger <b>one</b> authoritative API call."},
        changes: ["+ 3 s debounce window","+ Fetch latest state"],
        metrics: {"syncLag":"3 s","dedupe":"0","errors":0.1,"rps":14},
        scene: {
          entities: {
            "q": queue(-13, 0, 4, [1,0], {"color":"#3b82f6"}),
            "w": block(-2, 0, {"color":"purple","glyph":"merge","s":4.2,"h":46,"label":["Coalescer","dedupe by id"],"tags":[{"text":"12 pings → 1 GET","tone":"violet"}]}),
            "crm": block(12, -5, {"color":"orange","glyph":"building","s":3.8,"h":40,"label":["Customer CRM","source of truth"]}),
            "app": db(12, 6, {"r":1.9,"h":38,"glyph":"database","label":"App DB","tags":[{"text":"always latest","tone":"green"}]}),
          },
          links: {
            "qw": link("q", "w", ["q","w"], {"heads":"end","label":"id=inv_42"}),
            "wc": link("w", "crm", ["w","crm"], {"heads":"both","label":"GET latest"}),
            "wa": link("w", "app", ["w","app"], {"heads":"end","label":"upsert"}),
          },
          flows: [
            {"route":["qw"],"kind":"req","rate":2.8},
            {"route":["wc"],"kind":"ping","rate":0.9,"bounce":true},
            {"route":["wa"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Retry storms",
        chapter: "problem",
        title: "Isolate poison events before they stall the queue",
        body: [
          "One unknown enum (<code>ON_HOLD_LEGAL</code>) throws and NACKs immediately. Poison events loop hot at 100% CPU while 50k valid events starve behind them.",
          "Retry <b>transient</b> failures with exponential backoff (<code>30s → 2m → 10m → 1h</code>); route <b>permanent</b> schema errors straight to the <span class=\"term\">DLQ</span>.",
        ],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0.1,"rps":18},
        scene: {
          entities: {
            "q": queue(-13, 0, 4, [1,0], {"color":"#3b82f6"}),
            "w": block(-2, 0, {"color":"blue","glyph":"server","s":4.2,"h":46,"label":["Worker Pool","max 5 retries"]}),
            "app": db(12, -6, {"r":1.9,"h":38,"glyph":"database","label":"App DB","tags":[{"text":"unblocked","tone":"green"}]}),
            "dlq": queue(12, 6, 3, [1,0], {"color":"#e5534b"}),
          },
          links: {
            "qw": link("q", "w", ["q","w"], {"heads":"end"}),
            "wa": link("w", "app", ["w","app"], {"heads":"end","label":"valid"}),
            "wd": link("w", "dlq", ["w","dlq"], {"heads":"end","style":"dashed","label":"poison / 5x"}),
          },
          flows: [
            {"route":["qw"],"kind":"req","rate":2.6},
            {"route":["wa"],"kind":"write","rate":2.2},
            {"route":["wd"],"kind":"poison","rate":0.65},
          ],
        },
      },
      {
        short: "Outbound safety",
        chapter: "technique",
        title: "When YOU are the webhook sender",
        body: [
          "When <i>you</i> send webhooks, arbitrary callback URLs invite <span class=\"term\">SSRF</span> — attackers point you at <code>http://169.254.169.254/latest/meta-data/</code> to steal cloud IAM keys.",
          "Enforce HTTPS, allow only public IPs (block private, loopback and link-local, IPv4 and IPv6), do not follow redirects, sign each delivery, set 5 s timeouts, isolate slow endpoints per partition, and auto-disable after 72 h of failures.",
        ],
        callout: {"kind":"warn","text":"Pin the resolved IP at socket connect to defeat <b>DNS rebinding</b> to <code>127.0.0.1</code>."},
        changes: ["+ SSRF egress proxy","+ Per-endpoint queue + auto-disable"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0.05,"rps":24},
        scene: {
          entities: {
            "disp": block(-13, 0, {"color":"blue","glyph":"send","s":4,"h":44,"label":["Dispatcher","per-tenant Q"]}),
            "egress": block(-1, 0, {"color":"green","glyph":"shield","s":4.4,"h":48,"label":["SSRF Proxy","public IP only"],"tags":[{"text":"5s timeout · TLS","tone":"green"}]}),
            "good": block(13, -6, {"color":"green","glyph":"building","s":3.6,"h":38,"label":["Acme URL","200 OK"]}),
            "evil": block(13, 6, {"color":"orange","glyph":"skull","s":3.6,"h":38,"label":["169.254.x.x","blocked!"],"tags":[{"text":"SSRF denied","tone":"red"}]}),
          },
          links: {
            "de": link("disp", "egress", ["disp","egress"], {"heads":"end","label":"signed POST"}),
            "eg": link("egress", "good", ["egress","good"], {"heads":"end"}),
            "ee": link("egress", "evil", ["egress","evil"], {"heads":"end","style":"cut","label":"denied"}),
          },
          flows: [
            {"route":["de","eg"],"kind":"res","rate":2.2},
            {"route":["ee"],"kind":"poison","rate":0.7},
          ],
        },
      },
      {
        short: "Outbox pattern",
        chapter: "solution",
        title: "Never emit a webhook before the DB commits",
        body: [
          "Committing Postgres and then publishing to Kafka risks lost events if the pod crashes between steps; flipping the order emits phantom events on rollback.",
          "The <span class=\"term\">Transactional Outbox</span> writes business data and <code>outbox_events</code> in <b>one ACID transaction</b>. A relay or Debezium CDC publishes committed rows reliably.",
        ],
        callout: {"kind":"insight","text":"Outbox (at-least-once emit) + consumer <code>event_id</code> dedupe = effectively exact delivery."},
        changes: ["+ outbox_events in same txn","+ Relay / Debezium CDC"],
        metrics: {"syncLag":"1 s","dedupe":"0","errors":0,"rps":24},
        scene: {
          entities: {
            "api": block(-13, 0, {"color":"blue","glyph":"server","s":4,"h":42,"label":["Order API","1 ACID txn"]}),
            "dbz": db(-1, 0, {"r":2.2,"h":46,"glyph":"database","label":"App DB + Outbox","tags":[{"text":"orders + events","tone":"green"}]}),
            "relay": block(10, -5, {"color":"green","glyph":"workflow","s":3.6,"h":38,"label":["CDC Relay","Debezium"]}),
            "bus": queue(10, 6, 3, [1,0], {"color":"#3b82f6"}),
          },
          links: {
            "ad": link("api", "dbz", ["api","dbz"], {"heads":"end","label":"atomic commit"}),
            "dr": link("dbz", "relay", ["dbz","relay"], {"heads":"end","label":"WAL / poll"}),
            "rb": link("relay", "bus", ["relay","bus"], {"heads":"end","label":"publish"}),
          },
          flows: [
            {"route":["ad"],"kind":"write","rate":2.2},
            {"route":["dr","rb"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Reconcile sweep",
        chapter: "solution",
        title: "Webhooks + hourly sweep = zero missed data",
        body: [
          "Expired TLS certs, rotated secrets, or capped vendor retries still silently drop webhooks.",
          "Pair real-time pushes with an <span class=\"term\">hourly reconciliation sweep</span> querying <code>updated_at &gt; last_run - 5m</code>. Webhooks give <b>speed</b>; sweeps give <b>completeness</b>.",
        ],
        callout: {"kind":"insight","text":"Overlap cursors by 5 minutes to catch long-running transactions that commit after your previous read."},
        changes: ["+ Hourly sweep","+ 5-min cursor overlap"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0,"rps":22},
        scene: {
          entities: {
            "crm": block(-14, 0, {"color":"orange","glyph":"building","s":3.8,"h":40,"label":["Customer","CRM"]}),
            "hook": block(-1, -6, {"color":"green","glyph":"zap","s":3.8,"h":40,"label":["Webhooks","real-time · 2s"]}),
            "sweep": block(-1, 6, {"color":"yellow","glyph":"clock","s":3.8,"h":40,"label":["Hourly Sweep","last_run - 5m"]}),
            "app": db(12, 0, {"r":2,"h":44,"glyph":"database","label":"App DB","tags":[{"text":"100% complete","tone":"green"}]}),
          },
          links: {
            "ch": link("crm", "hook", ["crm","hook"], {"heads":"end","label":"push"}),
            "cs": link("crm", "sweep", ["crm","sweep"], {"heads":"end","style":"dashed","label":"catch gaps"}),
            "ha": link("hook", "app", ["hook","app"], {"heads":"end"}),
            "sa": link("sweep", "app", ["sweep","app"], {"heads":"end"}),
          },
          flows: [
            {"route":["ch","ha"],"kind":"res","rate":2.8},
            {"route":["cs","sa"],"kind":"write","rate":0.75},
          ],
        },
      },
      {
        short: "Deletes & drift",
        chapter: "technique",
        title: "Catch silent hard deletes & compute drift hashes",
        body: [
          "<code>updated_at</code> sweeps miss <b>hard deletes</b> — deleted rows vanish silently, leaving ghosts in your DB.",
          "Use vendor delete endpoints or tombstones; otherwise run a nightly <b>ID-set / checksum diff</b> and soft-delete missing records via <code>deleted_at</code>.",
        ],
        callout: {"kind":"warn","text":"Trip a human-approval guard if one delete sweep flags more than <b>5%</b> of a tenant’s records."},
        changes: ["+ Nightly ID-set diff","+ 5% soft-delete safety cap"],
        metrics: {"syncLag":"2 s","dedupe":"0","errors":0,"rps":22},
        scene: {
          entities: {
            "crm": db(-13, 0, {"r":1.8,"h":38,"glyph":"building","label":"CRM IDs","tags":[{"text":"14,200 rows","tone":"paper"}]}),
            "diff": block(0, 0, {"color":"purple","glyph":"split","s":4.4,"h":48,"label":["Drift Checker","ID + checksum"],"tags":[{"text":"cap ≤ 5% del","tone":"amber"}]}),
            "app": db(13, -5, {"r":1.9,"h":40,"glyph":"database","label":"App DB","tags":[{"text":"soft delete","tone":"green"}]}),
            "guard": block(13, 6, {"color":"yellow","glyph":"alert","s":3.4,"h":36,"label":["Approval","if > 5%"]}),
          },
          links: {
            "cd": link("crm", "diff", ["crm","diff"], {"heads":"end","label":"IDs + hash"}),
            "ad": link("app", "diff", ["app","diff"], {"heads":"end","label":"local IDs"}),
            "dg": link("diff", "guard", ["diff","guard"], {"heads":"end","style":"dashed","label":"anomaly"}),
          },
          flows: [
            {"route":["cd"],"kind":"ping","rate":1.6},
            {"route":["ad"],"kind":"ping","rate":1.6},
            {"route":["dg"],"kind":"slow","rate":0.4},
          ],
        },
      },
      {
        short: "Observability",
        chapter: "insight",
        title: "Give customers a delivery log & self-serve replay",
        body: [
          "Ship a customer-facing <b>delivery log</b> (timestamp, HTTP status, redacted payload, latency, 1-click <b>Resend</b>) to eliminate 80% of integration tickets.",
          "Alert internally on HMAC error spikes, p99 ingest lag, DLQ growth, and <b>sweep repairs &gt; 0</b> (meaning webhooks dropped events).",
        ],
        metrics: {"syncLag":"1 s","dedupe":"0","errors":0,"rps":22},
        scene: {
          entities: {
            "hook": block(-12, 0, {"color":"green","glyph":"activity","s":4,"h":44,"label":["Webhook","Pipeline"]}),
            "log": db(1, -6, {"r":1.8,"h":38,"glyph":"scroll","label":"Delivery Log","tags":[{"text":"status + body","tone":"violet"}]}),
            "alert": block(1, 6, {"color":"yellow","glyph":"bell","s":3.8,"h":40,"label":["Alerts","HMAC · DLQ · gap"]}),
            "ui": device(14, -6, {"w":6,"d":6,"label":"Replay Portal"}),
          },
          links: {
            "hl": link("hook", "log", ["hook","log"], {"heads":"end","label":"audit"}),
            "ha": link("hook", "alert", ["hook","alert"], {"heads":"end","label":"OTel"}),
            "lu": link("log", "ui", ["log","ui"], {"heads":"both","label":"1-click resend"}),
          },
          flows: [
            {"route":["hl"],"kind":"write","rate":2},
            {"route":["ha"],"kind":"ping","rate":1.2},
            {"route":["lu"],"kind":"res","rate":1.4,"bounce":true},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "The complete event-driven sync checklist",
        body: [
          "<b>Inbound:</b> raw-body HMAC + ±5 min timestamp, <code>200</code> in &lt; 50 ms, transactional <code>event_id</code> dedupe, version guards, hourly sweep + delete diff.",
          "<b>Outbound:</b> transactional outbox, SSRF-safe proxy, per-endpoint backoff, auto-disable, and self-serve replay UI.",
        ],
        metrics: {"syncLag":"1 s","dedupe":"0","errors":0,"rps":22},
        scene: {
          entities: {
            "crm": block(-16, 0, {"color":"orange","glyph":"building","s":3.4,"h":38,"label":["Customer","CRM"]}),
            "hook": block(-5, -6, {"color":"green","glyph":"shield","s":3.6,"h":40,"label":["HMAC","200 < 50ms"]}),
            "sweep": block(-5, 6, {"color":"yellow","glyph":"clock","s":3.6,"h":40,"label":["Hourly","Sweep"]}),
            "q": queue(4, -6, 3, [1,0], {"color":"#3b82f6"}),
            "app": db(14, 0, {"r":2,"h":44,"glyph":"database","label":"App DB","tags":[{"text":"speed + complete","tone":"green"}]}),
            "dlq": queue(14, 9, 2, [1,0], {"color":"#e5534b"}),
          },
          links: {
            "ch": link("crm", "hook", ["crm","hook"], {"heads":"end"}),
            "cs": link("crm", "sweep", ["crm","sweep"], {"heads":"end","style":"dashed"}),
            "hq": link("hook", "q", ["hook","q"], {"heads":"end"}),
            "qa": link("q", "app", ["q","app"], {"heads":"end"}),
            "sa": link("sweep", "app", ["sweep","app"], {"heads":"end"}),
            "ad": link("app", "dlq", ["app","dlq"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ch","hq","qa"],"kind":"res","rate":2.6},
            {"route":["cs","sa"],"kind":"write","rate":0.7},
            {"route":["ad"],"kind":"poison","rate":0.35},
          ],
        },
      },
    ],
  },
  "enterprise-auth": {
    id: "enterprise-auth",
    title: "Enterprise SSO, SAML & SCIM",
    summary: "Replace passwords with Okta/Entra SSO (SAML/OIDC), revoke access in seconds with SCIM 2.0, map IdP groups to RBAC, and stream SIEM audit logs.",
    minutes: 6,
    level: "intermediate",
    metrics: ["offboard","isolation","errors","p95"],
    legend: [["req","login / redirect"],["ping","signed token"],["write","SCIM sync"],["kill","revoke session"],["poison","rogue login"]],
    goals: [
      {"text":"Why local passwords fail enterprise security & compliance","step":0},
      {"text":"SAML / OIDC flow: trust signed assertions from Okta / Entra","step":1},
      {"text":"SCIM 2.0 auto-provisioning & instant offboarding","step":2},
      {"text":"SAML security pitfalls & OIDC + PKCE best practices","step":4},
      {"text":"Home Realm Discovery, JIT traps & group-based RBAC","step":7},
      {"text":"Instant token revocation, cert rotation & audit logs","step":9},
    ],
    steps: [
      {
        short: "Password mess",
        chapter: "problem",
        title: "An employee quits — their account stays open for weeks",
        body: [
          "Enterprises manage 200+ SaaS apps. Separate vendor passwords block phishing-resistant MFA (WebAuthn), risk checks, and immediate offboarding.",
          "That is why <i>“Do you support SAML/OIDC SSO and SCIM?”</i> is question #1 in Fortune 500 security reviews.",
        ],
        callout: {"kind":"warn","text":"One lingering ex-employee account fails SOC 2 CC6.2 revocation checks and creates breach exposure."},
        metrics: {"offboard":"manual (days)","isolation":"weak","errors":4.5,"p95":220},
        scene: {
          entities: {
            "emp": crowd(-16, -8, -6, 6, 8, "employees + ex-staff"),
            "app": block(6, 0, {"color":"orange","glyph":"lock","s":4.6,"h":48,"label":["Your App","local passwords"],"cpu":0.55,"heat":0.72,"tags":[{"text":"ex-staff still in!","tone":"red"}]}),
            "pwd": db(15, 0, {"r":1.6,"h":34,"glyph":"skull","label":"Pwd Table","heat":0.6}),
          },
          links: {
            "ea": link("emp", "app", ["emp","app"], {"heads":"end","label":"weak pwds"}),
            "ap": link("app", "pwd", ["app","pwd"], {"heads":"end"}),
          },
          flows: [
            {"route":["ea"],"kind":"poison","rate":2.2},
          ],
        },
      },
      {
        short: "SAML / OIDC",
        chapter: "solution",
        title: "Trust signed assertions from Okta / Entra ID",
        body: [
          "With <span class=\"term\">SSO (SAML 2.0 or OIDC)</span>, your app redirects users to their Identity Provider (Okta, Entra ID, Google Workspace) for MFA and device-posture checks.",
          "The IdP returns a signed assertion proving <i>“this is alice@acme.com.”</i> You verify the signature against its public key — zero stored passwords.",
        ],
        callout: {"kind":"insight","text":"SSO cleanly splits <b>Authentication</b> (IdP) from <b>Authorization</b> (your app)."},
        changes: ["+ IdP redirect","+ Signed SAML/OIDC verify","− Password requirement"],
        metrics: {"offboard":"at next login","isolation":"strict","errors":0.2,"p95":380},
        scene: {
          entities: {
            "user": device(-14, 0, {"w":6,"d":6,"label":"employee"}),
            "app": block(0, -6, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Your App","SP / RP"],"tags":[{"text":"verify sig","tone":"green"}]}),
            "idp": block(0, 6, {"color":"purple","glyph":"idCard","s":4.4,"h":48,"label":["Okta / Entra","IdP"],"tags":[{"text":"MFA + cert","tone":"green"}]}),
            "sess": db(13, -6, {"r":1.8,"h":38,"glyph":"key","label":"Sessions"}),
            "seq": panel({}, "SAML 2.0 SSO Flow", [], {"corner":"tr","icon":"idCard","chart":"seq","actors":["User","App (SP)","Okta (IdP)","Sessions"],"messages":[{"from":0,"to":1,"label":"GET /app","tone":"blue"},{"from":1,"to":2,"label":"SAML AuthnReq","tone":"amber"},{"from":2,"to":0,"label":"MFA + posture","tone":"violet"},{"from":2,"to":1,"label":"signed assert","tone":"green"},{"from":1,"to":3,"label":"issue cookie","tone":"green"}]}),
          },
          links: {
            "ua": link("user", "app", ["user","app"], {"heads":"both","label":"1. visit / 4. cookie"}),
            "ui": link("user", "idp", ["user","idp"], {"heads":"both","label":"2. MFA login"}),
            "ai": link("app", "idp", ["app","idp"], {"heads":"end","style":"dashed","label":"3. public key"}),
            "as": link("app", "sess", ["app","sess"], {"heads":"end","label":"issue session"}),
          },
          flows: [
            {"route":["ui"],"kind":"req","rate":1.6,"bounce":true},
            {"route":["ua","as"],"kind":"ping","rate":1.6,"bounce":true},
          ],
        },
      },
      {
        short: "SCIM sync",
        chapter: "technique",
        title: "SCIM removes users even before they log in again",
        body: [
          "SSO only fires <i>at login</i>. Terminating Alice in Okta still leaves a 7-day session cookie active inside your app.",
          "<span class=\"term\">SCIM 2.0</span> pushes lifecycle changes directly to <code>/scim/v2/Users</code>. <code>PATCH {\"active\": false}</code> disables the user. Your app cuts sessions within seconds of the call, but the IdP can send it minutes later (Entra: about 40 min).",
        ],
        callout: {"kind":"tip","text":"Soft-delete deactivated users to preserve document ownership and audit history."},
        changes: ["+ SCIM 2.0 endpoints","+ Session revocation in seconds"],
        metrics: {"offboard":"seconds after SCIM call","isolation":"strict","errors":0.1,"p95":190},
        scene: {
          entities: {
            "idp": block(-13, 0, {"color":"purple","glyph":"idCard","s":4.2,"h":46,"label":["Okta / HR","source of truth"]}),
            "scim": block(0, 0, {"color":"green","glyph":"userCheck","s":4.2,"h":46,"label":["SCIM 2.0","PATCH active:false"],"tags":[{"text":"seconds after call","tone":"green"}]}),
            "dir": db(13, -6, {"r":1.8,"h":38,"glyph":"users","label":"Users DB","tags":[{"text":"soft disable","tone":"green"}]}),
            "sess": db(13, 6, {"r":1.8,"h":38,"glyph":"lock","label":"Sessions / Tokens","tags":[{"text":"kill instantly","tone":"red"}]}),
            "seq": panel({}, "SCIM 2.0 Offboard", [], {"corner":"tr","icon":"userCheck","chart":"seq","actors":["Okta / HR","SCIM API","Users DB","Sessions"],"messages":[{"from":0,"to":1,"label":"PATCH active:false","tone":"red"},{"from":1,"to":2,"label":"soft disable","tone":"amber"},{"from":1,"to":3,"label":"revoke tokens","tone":"red"},{"from":1,"to":0,"label":"200 OK","tone":"green","dashed":true}]}),
          },
          links: {
            "is": link("idp", "scim", ["idp","scim"], {"heads":"end","label":"deprovision"}),
            "sd": link("scim", "dir", ["scim","dir"], {"heads":"end","label":"active=false"}),
            "ss": link("scim", "sess", ["scim","sess"], {"heads":"end","label":"revoke all"}),
          },
          flows: [
            {"route":["is","sd"],"kind":"write","rate":1.6,"tag":"SCIM"},
            {"route":["ss"],"kind":"kill","rate":1.4},
          ],
        },
      },
      {
        short: "SAML pitfalls",
        chapter: "problem",
        title: "How naive SAML parsers get hacked (XML wrapping)",
        body: [
          "Custom SAML XML parsers suffer <b>XML Signature Wrapping (XSW)</b>: attackers keep a valid signature block while injecting an unsigned <code>admin@acme.com</code> element.",
          "Use a vetted library, require the <code>&lt;Assertion&gt;</code> itself to be signed, and validate <code>Audience</code>, <code>Recipient</code>, <code>NotOnOrAfter</code>, and <code>InResponseTo</code>.",
        ],
        callout: {"kind":"warn","text":"Disable <b>IdP-initiated SSO</b> unless required — it skips <code>InResponseTo</code> replay/CSRF binding."},
        metrics: {"offboard":"instant (< 5 s)","isolation":"strict","errors":0.1,"p95":195},
        scene: {
          entities: {
            "atk": device(-14, 0, {"w":6,"d":6,"label":"Forged XML"}),
            "acs": block(-1, 0, {"color":"green","glyph":"shield","s":4.4,"h":48,"label":["ACS Endpoint","vetted SAML lib"],"tags":[{"text":"strict checks","tone":"green"}]}),
            "panel": panel({}, "SAML Mandatory Checks", ["= Verify signed Assertion","= Match Audience & ACS URL","= Check NotOnOrAfter clock","! Reject missing InResponseTo"], {"corner":"tr","icon":"lock"}),
            "bad": block(12, 6, {"color":"orange","glyph":"ban","s":3.4,"h":36,"label":["Reject 403","XSW blocked"]}),
            "ok": db(12, -6, {"r":1.7,"h":36,"glyph":"key","label":"Session OK"}),
          },
          links: {
            "aa": link("atk", "acs", ["atk","acs"], {"heads":"end","label":"POST /acs"}),
            "ao": link("acs", "ok", ["acs","ok"], {"heads":"end","label":"valid"}),
            "ab": link("acs", "bad", ["acs","bad"], {"heads":"end","style":"dashed","label":"bad sig"}),
          },
          flows: [
            {"route":["aa"],"kind":"poison","rate":1.6},
            {"route":["ab"],"kind":"kill","rate":1.2},
            {"route":["ao"],"kind":"ping","rate":0.8},
          ],
        },
      },
      {
        short: "OIDC & PKCE",
        chapter: "technique",
        title: "Prefer OIDC + Authorization Code + PKCE for new apps",
        body: [
          "For modern apps, <span class=\"term\">OIDC</span> replaces XML with JWTs over HTTPS. Always use <b>Authorization Code + PKCE (<code>S256</code>)</b> — never Implicit flow.",
          "Generate fresh <code>state</code> (CSRF) and <code>nonce</code> (replay) values per login, load keys from the IdP JWKS URI, and verify <code>iss</code>, <code>aud</code>, <code>exp</code>. Key the account on <code>iss</code> + <code>sub</code> (user ID); do not rely on the email claim.",
        ],
        callout: {"kind":"insight","text":"Allowlist signing algorithms (<code>RS256</code> / <code>ES256</code>) — never accept <code>alg: \"none\"</code> or RS256→HS256 confusion."},
        changes: ["+ Auth Code + PKCE (S256)","+ JWKS cache + alg allowlist"],
        metrics: {"offboard":"seconds after SCIM call","isolation":"strict","errors":0.1,"p95":170},
        scene: {
          entities: {
            "user": device(-14, 0, {"w":6,"d":6,"label":"browser"}),
            "app": block(-1, -6, {"color":"green","glyph":"key","s":4.2,"h":46,"label":["OIDC Client","PKCE + state"]}),
            "idp": block(-1, 6, {"color":"purple","glyph":"idCard","s":4.2,"h":46,"label":["IdP /oauth","JWKS endpoint"]}),
            "api": block(13, -6, {"color":"blue","glyph":"server","s":3.6,"h":38,"label":["App Session","RS256 verified"]}),
          },
          links: {
            "ua": link("user", "app", ["user","app"], {"heads":"both","label":"code"}),
            "ui": link("user", "idp", ["user","idp"], {"heads":"both","label":"login + challenge"}),
            "ai": link("app", "idp", ["app","idp"], {"heads":"both","label":"code + verifier"}),
            "aa": link("app", "api", ["app","api"], {"heads":"end","label":"verified JWT"}),
          },
          flows: [
            {"route":["ui"],"kind":"req","rate":1.5,"bounce":true},
            {"route":["ai"],"kind":"ping","rate":1.8,"bounce":true},
            {"route":["ua","aa"],"kind":"ping","rate":1.5},
          ],
        },
      },
      {
        short: "Domain routing",
        chapter: "technique",
        title: "Home Realm Discovery & DNS domain verification",
        body: [
          "<span class=\"term\">Home Realm Discovery (HRD)</span> inspects <code>bob@acme.com</code> and redirects straight to Acme’s IdP — hiding passwords once <b>Enforce SSO</b> is on.",
          "Require a <b>DNS TXT record</b> proving domain ownership before binding <code>@acme.com</code>, or a trial attacker can hijack real logins.",
        ],
        callout: {"kind":"warn","text":"Reject a login whose email domain is not verified for that tenant’s connection. Never auto-link accounts by email alone."},
        changes: ["+ DNS TXT verification","+ HRD routing + SSO enforce"],
        metrics: {"offboard":"seconds after SCIM call","isolation":"strict","errors":0.05,"p95":165},
        scene: {
          entities: {
            "u": device(-14, 0, {"w":6,"d":6,"label":"bob@acme.com"}),
            "hrd": block(-2, 0, {"color":"blue","glyph":"signpost","s":4.2,"h":46,"label":["HRD Router","domain lookup"],"tags":[{"text":"DNS verified","tone":"green"}]}),
            "dns": db(-2, -9, {"r":1.5,"h":30,"glyph":"globe","label":"TXT Proof"}),
            "acme": block(12, -5, {"color":"purple","glyph":"idCard","s":3.8,"h":40,"label":["Acme Okta","SSO enforced"]}),
            "other": block(12, 6, {"color":"orange","glyph":"lock","s":3.8,"h":40,"label":["SMB Login","magic link / pwd"]}),
          },
          links: {
            "uh": link("u", "hrd", ["u","hrd"], {"heads":"end","label":"email"}),
            "hd": link("hrd", "dns", ["hrd","dns"], {"heads":"both","style":"dashed"}),
            "ha": link("hrd", "acme", ["hrd","acme"], {"heads":"end","label":"acme.com"}),
            "ho": link("hrd", "other", ["hrd","other"], {"heads":"end","style":"dashed","label":"other"}),
          },
          flows: [
            {"route":["uh","ha"],"kind":"req","rate":2},
            {"route":["hd"],"kind":"ping","rate":0.7,"bounce":true},
            {"route":["ho"],"kind":"req","rate":0.8},
          ],
        },
      },
      {
        short: "JIT vs SCIM",
        chapter: "tradeoff",
        title: "Why Just-In-Time provisioning isn’t enough",
        body: [
          "<span class=\"term\">JIT provisioning</span> creates accounts on first SSO login — simple for mid-market, but you can’t pre-assign teams or detect departures.",
          "Enterprises make <b>SCIM the source of truth</b> and disable JIT creation when SCIM is active.",
        ],
        callout: {"kind":"insight","text":"Key logins on <code>iss</code> + <code>sub</code> and SCIM records on <code>externalId</code>, never email — name changes shouldn’t duplicate accounts."},
        metrics: {"offboard":"seconds after SCIM call","isolation":"strict","errors":0.05,"p95":165},
        scene: {
          entities: {
            "jit": block(-11, -5, {"color":"yellow","glyph":"user","s":4,"h":42,"label":["JIT Only","no offboard"]}),
            "scim": block(-11, 5, {"color":"green","glyph":"userCheck","s":4,"h":42,"label":["SCIM 2.0","sync externalId"],"tags":[{"text":"recommended","tone":"green"}]}),
            "dir": db(7, 0, {"r":2.1,"h":44,"glyph":"users","label":"Tenant Directory","tags":[{"text":"stable UUID key","tone":"green"}]}),
          },
          links: {
            "jd": link("jit", "dir", ["jit","dir"], {"heads":"end","style":"dashed","label":"create only"}),
            "sd": link("scim", "dir", ["scim","dir"], {"heads":"end","label":"CRUD + rename"}),
          },
          flows: [
            {"route":["jd"],"kind":"req","rate":0.8},
            {"route":["sd"],"kind":"write","rate":2.4},
          ],
        },
      },
      {
        short: "Group RBAC",
        chapter: "solution",
        title: "Map IdP groups straight to app roles & workspaces",
        body: [
          "Enterprise IT won’t toggle checkboxes for 4,000 users in your UI. Map Okta/Entra groups (<code>Acme-Finance-Admins</code>) directly to your internal <span class=\"term\">RBAC</span> roles.",
          "SCIM group updates grant or strip workspace privileges automatically on the next request.",
        ],
        callout: {"kind":"tip","text":"Entra ID drops group lists past <b>150 groups</b> (SAML) or <b>200</b> (JWT) in tokens — always sync group memberships via SCIM."},
        changes: ["+ Group → Role mapping","+ SCIM group sync"],
        metrics: {"offboard":"instant (< 5 s)","isolation":"strict","errors":0.05,"p95":165},
        scene: {
          entities: {
            "idp": block(-13, 0, {"color":"purple","glyph":"idCard","s":4,"h":44,"label":["IdP Groups","Fin-Admins · Eng"]}),
            "map": block(-1, 0, {"color":"green","glyph":"shield","s":4.4,"h":48,"label":["Role Mapper","RBAC Policy"],"tags":[{"text":"SCIM groups","tone":"green"}]}),
            "adm": block(12, -6, {"color":"blue","glyph":"settings","s":3.6,"h":38,"label":["Admin API","role=admin"]}),
            "ro": block(12, 6, {"color":"slab","glyph":"eye","s":3.6,"h":38,"label":["Viewer UI","role=readonly"]}),
          },
          links: {
            "im": link("idp", "map", ["idp","map"], {"heads":"end","label":"SCIM + OIDC"}),
            "ma": link("map", "adm", ["map","adm"], {"heads":"end","label":"Fin-Admins"}),
            "mr": link("map", "ro", ["map","ro"], {"heads":"end","label":"All-Staff"}),
          },
          flows: [
            {"route":["im"],"kind":"write","rate":2},
            {"route":["ma"],"kind":"ping","rate":1},
            {"route":["mr"],"kind":"ping","rate":1.6},
          ],
        },
      },
      {
        short: "Revocation",
        chapter: "technique",
        title: "Kill active JWTs globally within seconds",
        body: [
          "Long-lived 24 h stateless JWTs survive SCIM deactivation because APIs skip DB lookups.",
          "Use <b>5–15 min access tokens</b> plus a Redis <code>auth_version</code> / <code>revoked_before</code> check bumped on deactivation — rejecting older JWTs instantly.",
        ],
        callout: {"kind":"insight","text":"Revoke <b>API keys, OAuth grants, and open WebSockets</b> during SCIM offboarding too."},
        changes: ["+ 10-min access JWTs","+ Redis auth_version kill"],
        metrics: {"offboard":"seconds after SCIM call","isolation":"strict","errors":0.05,"p95":145},
        scene: {
          entities: {
            "scim": block(-13, 0, {"color":"green","glyph":"userCheck","s":4,"h":42,"label":["SCIM Kill","user_id=42"]}),
            "redis": db(-1, 0, {"r":2,"h":44,"glyph":"zap","label":"Revoke Set","tags":[{"text":"auth_ver: 2 → 3","tone":"red"}]}),
            "api": block(12, -5, {"color":"blue","glyph":"server","s":3.6,"h":38,"label":["API Fleet","401 if ver < 3"]}),
            "ws": block(12, 6, {"color":"purple","glyph":"wifi","s":3.6,"h":38,"label":["WebSockets","force close"]}),
          },
          links: {
            "sr": link("scim", "redis", ["scim","redis"], {"heads":"end","label":"bump ver"}),
            "ra": link("redis", "api", ["redis","api"], {"heads":"end","label":"sync"}),
            "rw": link("redis", "ws", ["redis","ws"], {"heads":"end","label":"disconnect"}),
          },
          flows: [
            {"route":["sr","ra"],"kind":"kill","rate":1.8,"tag":"SCIM"},
            {"route":["rw"],"kind":"kill","rate":1.4},
          ],
        },
      },
      {
        short: "Cert rotation",
        chapter: "technique",
        title: "Zero-downtime X.509 cert rotation & break-glass admin",
        body: [
          "Hardcoding one X.509 signing cert locks out the whole company on rollover day.",
          "Accept an <b>array of active certs</b> (auto-refreshed from HTTPS metadata), warn 30/7/1 days before expiry, and keep one MFA-guarded <b>break-glass admin</b> outside SSO.",
        ],
        metrics: {"offboard":"instant (< 2 s)","isolation":"strict","errors":0.05,"p95":145},
        scene: {
          entities: {
            "idp": block(-12, 0, {"color":"purple","glyph":"idCard","s":4.2,"h":46,"label":["IdP Metadata","Cert A + Cert B"]}),
            "store": db(1, -5, {"r":1.9,"h":40,"glyph":"fileKey","label":"Cert Ring","tags":[{"text":"dual cert OK","tone":"green"}]}),
            "bg": block(1, 6, {"color":"yellow","glyph":"keyhole","s":3.6,"h":36,"label":["Break-Glass","FIDO2 + alert"],"tags":[{"text":"audited","tone":"amber"}]}),
            "app": block(13, 0, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Your App","0 lockouts"]}),
          },
          links: {
            "is": link("idp", "store", ["idp","store"], {"heads":"end","label":"auto-refresh"}),
            "sa": link("store", "app", ["store","app"], {"heads":"end","label":"try A, then B"}),
            "ba": link("bg", "app", ["bg","app"], {"heads":"end","style":"dashed","label":"emergency only"}),
          },
          flows: [
            {"route":["is","sa"],"kind":"ping","rate":1.8},
            {"route":["ba"],"kind":"req","rate":0.3},
          ],
        },
      },
      {
        short: "Audit logs",
        chapter: "insight",
        title: "Immutable identity audit trails sell enterprise deals",
        body: [
          "CISOs expect every identity event streamed to their SIEM (Splunk, Datadog, CrowdStrike): logins, failed assertions, SCIM mutations, role changes, and break-glass access.",
          "Store <code>actor_id, target_id, tenant_id, action, ip, diff</code> in an <b>append-only</b> table exported via webhook or S3.",
        ],
        metrics: {"offboard":"instant (< 2 s)","isolation":"strict","errors":0.05,"p95":140},
        scene: {
          entities: {
            "auth": block(-12, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Auth + SCIM","emit events"]}),
            "log": db(1, 0, {"r":2,"h":44,"glyph":"scroll","label":"Append-Only Log","tags":[{"text":"SOC 2 CC6.2","tone":"green"}]}),
            "siem": block(14, -5, {"color":"purple","glyph":"eye","s":3.6,"h":38,"label":["Customer SIEM","Splunk / DD"]}),
            "exp": block(14, 6, {"color":"blue","glyph":"share","s":3.6,"h":38,"label":["Audit Export","JSONL / S3"]}),
          },
          links: {
            "al": link("auth", "log", ["auth","log"], {"heads":"end","label":"immutable write"}),
            "ls": link("log", "siem", ["log","siem"], {"heads":"end","label":"stream"}),
            "le": link("log", "exp", ["log","exp"], {"heads":"end","label":"archive"}),
          },
          flows: [
            {"route":["al"],"kind":"write","rate":2.2},
            {"route":["ls"],"kind":"res","rate":1.4},
            {"route":["le"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Enterprise identity architecture at a glance",
        body: [
          "Full stack: <b>DNS-verified HRD</b> → <b>SAML/OIDC + PKCE</b> (dual-cert rollover) → <b>SCIM 2.0</b> (immutable <code>externalId</code>) → <b>Group RBAC</b> → <b>Redis token revocation</b> → <b>append-only SIEM audit logs</b>.",
          "<b>Interview takeaway:</b> SSO handles login; SCIM + short JWTs handle continuous lifecycle security.",
        ],
        metrics: {"offboard":"instant (< 2 s)","isolation":"strict","errors":0.05,"p95":140},
        scene: {
          entities: {
            "u": device(-15, -5, {"w":6,"d":6,"label":"employee"}),
            "idp": block(-15, 5, {"color":"purple","glyph":"idCard","s":3.6,"h":40,"label":["Okta / Entra","IdP + Groups"]}),
            "sso": block(-3, -5, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["SSO + HRD","OIDC / SAML"]}),
            "scim": block(-3, 5, {"color":"green","glyph":"userCheck","s":3.8,"h":42,"label":["SCIM 2.0","RBAC + Kill"]}),
            "sess": db(10, -5, {"r":1.8,"h":38,"glyph":"key","label":"Sessions / Ver","tags":[{"text":"< 2 s revoke","tone":"green"}]}),
            "log": db(10, 5, {"r":1.8,"h":38,"glyph":"scroll","label":"SIEM Audit","tags":[{"text":"append-only","tone":"violet"}]}),
          },
          links: {
            "us": link("u", "sso", ["u","sso"], {"heads":"both"}),
            "is": link("idp", "sso", ["idp","sso"], {"heads":"both","style":"dashed"}),
            "ic": link("idp", "scim", ["idp","scim"], {"heads":"end"}),
            "sr": link("sso", "sess", ["sso","sess"], {"heads":"end"}),
            "cr": link("scim", "sess", ["scim","sess"], {"heads":"end"}),
            "cl": link("scim", "log", ["scim","log"], {"heads":"end"}),
          },
          flows: [
            {"route":["us","sr"],"kind":"ping","rate":2,"bounce":true},
            {"route":["ic","cl"],"kind":"write","rate":1.4},
            {"route":["cr"],"kind":"kill","rate":0.7},
          ],
        },
      },
    ],
  },
  "multi-tenancy": {
    id: "multi-tenancy",
    title: "Multi-Tenancy & Data Isolation",
    summary: "Host 500 enterprises safely on one platform using Postgres RLS, SET LOCAL, per-tenant quotas, VIP silos, namespaced caches, and crypto-shredding.",
    minutes: 6,
    level: "intermediate",
    metrics: ["isolation","cost","errors","p95"],
    legend: [["mine","Tenant A"],["req","Tenant B"],["poison","noisy neighbor"],["res","scoped query"],["write","silo write"],["kill","429 shed"]],
    goals: [
      {"text":"Why a single missing WHERE tenant_id = ? causes a breach","step":0},
      {"text":"Enforce isolation inside Postgres with Row-Level Security (RLS)","step":1},
      {"text":"Stop noisy neighbors with per-tenant quotas & fair queues","step":2},
      {"text":"Dedicated silo DBs & BYOK KMS keys for regulated VIPs","step":3},
      {"text":"Avoid the PgBouncer transaction-mode SET leak bug","step":5},
      {"text":"Isolate caches, S3, vector DBs, jobs & GDPR crypto-shredding","step":6},
    ],
    steps: [
      {
        short: "Missing WHERE",
        chapter: "problem",
        title: "One forgotten WHERE tenant_id = ? leaks everything",
        body: [
          "In a <span class=\"term\">pooled</span> DB, Acme and Globex share tables separated only by <code>tenant_id</code>.",
          "Counting on developers to remember <code>WHERE tenant_id = $1</code> in every join, export, and RAG query guarantees an eventual cross-tenant breach.",
        ],
        callout: {"kind":"warn","text":"Never trust <code>tenant_id</code> from a request body or URL — derive it strictly from the verified server session/JWT."},
        metrics: {"isolation":"leaked","cost":2200,"errors":5.4,"p95":90},
        scene: {
          entities: {
            "a": device(-14, -6, {"w":6,"d":6,"label":"Tenant A (Acme)"}),
            "b": device(-14, 6, {"w":6,"d":6,"label":"Tenant B (Globex)"}),
            "api": block(-1, 0, {"color":"orange","glyph":"server","s":4.2,"h":46,"label":["Shared API","forgot WHERE!"],"cpu":0.65,"heat":0.72}),
            "db": db(12, 0, {"r":2.2,"h":46,"glyph":"database","label":"Shared DB","cpu":0.72,"heat":0.85,"tags":[{"text":"cross-tenant leak!","tone":"red"}]}),
          },
          links: {
            "aa": link("a", "api", ["a","api"], {"heads":"end"}),
            "ba": link("b", "api", ["b","api"], {"heads":"end"}),
            "ad": link("api", "db", ["api","db"], {"heads":"end","fail":0.3,"label":"SELECT *"}),
          },
          flows: [
            {"route":["aa","ad"],"kind":"mine","rate":1.8,"tag":"RLS"},
            {"route":["ba","ad"],"kind":"poison","rate":1.8},
          ],
        },
      },
      {
        short: "RLS guard",
        chapter: "solution",
        title: "Enforce isolation inside the database itself (RLS)",
        body: [
          "Postgres <span class=\"term\">Row-Level Security (RLS)</span> injects the tenant filter inside the DB engine automatically — even on raw <code>SELECT * FROM invoices</code>.",
          "Set both <code>ENABLE</code> and <code>FORCE ROW LEVEL SECURITY</code> under a non-superuser role (superusers and <code>BYPASSRLS</code> skip policies).",
        ],
        callout: {"kind":"insight","text":"Defense in depth: keep explicit <code>WHERE tenant_id = ?</code> for query plans <b>and</b> RLS as the unbypassable net."},
        changes: ["+ Non-superuser DB role","+ FORCE ROW LEVEL SECURITY"],
        metrics: {"isolation":"strict (RLS)","cost":2200,"errors":0,"p95":95},
        scene: {
          entities: {
            "a": device(-14, -5, {"w":6,"d":6,"label":"Tenant A"}),
            "b": device(-14, 5, {"w":6,"d":6,"label":"Tenant B"}),
            "api": block(-2, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Middleware","SET LOCAL tenant"],"tags":[{"text":"from JWT claim","tone":"green"}]}),
            "db": db(12, 0, {"r":2.2,"h":46,"glyph":"lock","label":"Postgres RLS","tags":[{"text":"FORCE policy ON","tone":"green"}]}),
            "sql": panel({}, "RLS Policy SQL", ["ALTER TABLE docs ENABLE ROW LEVEL SECURITY;","ALTER TABLE docs FORCE ROW LEVEL SECURITY;","CREATE POLICY iso ON docs USING","= (tenant_id = current_setting('app.tenant_id')::uuid)"], {"corner":"tr","icon":"database"}),
          },
          links: {
            "aa": link("a", "api", ["a","api"], {"heads":"end"}),
            "ba": link("b", "api", ["b","api"], {"heads":"end"}),
            "ad": link("api", "db", ["api","db"], {"heads":"both","label":"scoped txn"}),
          },
          flows: [
            {"route":["aa","ad"],"kind":"mine","rate":1.8,"tag":"RLS"},
            {"route":["ba","ad"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Noisy neighbor",
        chapter: "problem",
        title: "One huge customer slows down everyone else",
        body: [
          "Isolation is also <b>performance</b>. One tenant launching a 10M-row export or 5,000 LLM calls can starve shared DB pools and time out everyone else.",
          "Enforce per-tenant token-bucket quotas, separate bulk queues, fair-share scheduling, and <code>statement_timeout = 5s</code>.",
        ],
        callout: {"kind":"tip","text":"Use shuffle sharding or weighted round-robin so one tenant’s spike sheds cleanly without hurting neighbors."},
        changes: ["+ Per-tenant quotas","+ Isolated bulk queue"],
        metrics: {"isolation":"strict (RLS)","cost":2800,"errors":0.2,"p95":112},
        scene: {
          entities: {
            "a": block(-14, -6, {"color":"orange","glyph":"flame","s":3.6,"h":38,"label":["Tenant A","bulk spike"],"cpu":0.92,"heat":0.8}),
            "b": block(-14, 6, {"color":"blue","glyph":"user","s":3.6,"h":38,"label":["Tenant B","normal load"]}),
            "gate": block(-1, 0, {"color":"green","glyph":"gauge","s":4.4,"h":48,"label":["Quota Gate","fair-share"],"tags":[{"text":"cap A @ 500 rps","tone":"green"}]}),
            "db": db(13, -5, {"r":2,"h":44,"glyph":"database","label":"Shared DB","cpu":0.44,"tags":[{"text":"B fast: 112 ms","tone":"green"}]}),
            "drop": block(13, 6, {"color":"yellow","glyph":"ban","s":3.2,"h":34,"label":["429 Shed","excess A"]}),
          },
          links: {
            "ag": link("a", "gate", ["a","gate"], {"heads":"end","label":"5k rps"}),
            "bg": link("b", "gate", ["b","gate"], {"heads":"end","label":"120 rps"}),
            "gd": link("gate", "db", ["gate","db"], {"heads":"end","label":"fair share"}),
            "g4": link("gate", "drop", ["gate","drop"], {"heads":"end","style":"dashed","label":"shed"}),
          },
          flows: [
            {"route":["ag"],"kind":"poison","rate":3.4},
            {"route":["bg","gd"],"kind":"res","rate":2.2},
            {"route":["g4"],"kind":"kill","rate":1.4},
          ],
        },
      },
      {
        short: "Silo VIPs",
        chapter: "technique",
        title: "Mix Pool for SMBs, Silo for regulated banks",
        body: [
          "Run a <b>hybrid model</b>: 95% of tenants share a cheap RLS pool; regulated banks and hospitals pay extra for a <span class=\"term\">dedicated silo DB</span>, VPC/PrivateLink, and customer-managed KMS keys (<b>BYOK</b>).",
          "One thin <b>Tenant Router</b> routes each verified <code>tenant_id</code> to pool or silo with zero codebase forks.",
        ],
        callout: {"kind":"insight","text":"Dedicated silos double as a pricing lever — monetize compliance without hurting core SaaS margins."},
        changes: ["+ Tenant placement router","+ VIP silos + BYOK KMS"],
        metrics: {"isolation":"dedicated","cost":4100,"errors":0,"p95":80},
        scene: {
          entities: {
            "router": block(-12, 0, {"color":"blue","glyph":"signpost","s":4.4,"h":48,"label":["Tenant Router","placement map"]}),
            "pool": db(7, -9, {"r":2,"h":42,"glyph":"database","label":"Shared Pool (RLS)","tags":[{"text":"480 SMBs","tone":"green"}]}),
            "silo1": db(7, 0, {"r":1.7,"h":38,"glyph":"lock","label":"Bank A Silo + BYOK","tags":[{"text":"own KMS key","tone":"violet"}]}),
            "silo2": db(7, 9, {"r":1.7,"h":38,"glyph":"lock","label":"Hospital B Silo","tags":[{"text":"HIPAA VPC","tone":"violet"}]}),
          },
          links: {
            "rp": link("router", "pool", ["router","pool"], {"heads":"end","label":"tier=pool"}),
            "r1": link("router", "silo1", ["router","silo1"], {"heads":"end","label":"BYOK"}),
            "r2": link("router", "silo2", ["router","silo2"], {"heads":"end","label":"VPC"}),
          },
          flows: [
            {"route":["rp"],"kind":"req","rate":3,"tag":"RLS"},
            {"route":["r1"],"kind":"mine","rate":1.2},
            {"route":["r2"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Pool vs Silo",
        chapter: "tradeoff",
        title: "Comparing Pool, Bridge, and Silo models",
        body: [
          "Three models trade cost vs blast radius: <b>Pool</b> (shared tables + RLS), <b>Bridge</b> (schema per tenant), and <b>Silo</b> (dedicated DB per tenant).",
          "Avoid Bridge at scale: 2,000 Postgres schemas bloat catalogs and turn <code>ALTER TABLE</code> into a 40-minute outage. Most teams pair <b>Pool + RLS</b> with <b>VIP Silos</b>.",
        ],
        metrics: {"isolation":"dedicated","cost":3400,"errors":0,"p95":82},
        scene: {
          entities: {
            "pool": block(-13, 0, {"color":"green","glyph":"layers","s":4,"h":42,"label":["Pool + RLS","$$ · 1 schema"],"tags":[{"text":"best default","tone":"green"}]}),
            "bridge": block(0, 0, {"color":"yellow","glyph":"boxes","s":4,"h":42,"label":["Bridge","N schemas"],"tags":[{"text":"migration pain","tone":"amber"}]}),
            "silo": block(13, 0, {"color":"purple","glyph":"lock","s":4,"h":42,"label":["Silo + BYOK","$$$$ · VIPs"],"tags":[{"text":"max isolation","tone":"violet"}]}),
            "cmp": panel({}, "Pool vs Bridge vs BYOK Silo", [], {"corner":"tr","icon":"scale","chart":"matrix","cols":["Pool + RLS","Bridge","BYOK Silo"],"rows":[{"label":"Cost","cells":[{"text":"Lowest ($)","tone":"good"},{"text":"Medium ($$)","tone":"warn"},{"text":"Highest ($$$$)","tone":"bad"}]},{"label":"Blast","cells":[{"text":"Policy-gated","tone":"warn"},{"text":"Schema-gated","tone":"warn"},{"text":"Isolated DB","tone":"good"}]},{"label":"DDL Ops","cells":[{"text":"1 migration","tone":"good"},{"text":"Bloat >500","tone":"bad"},{"text":"N rollouts","tone":"warn"}]},{"label":"Keys","cells":[{"text":"Shared KMS","tone":"neutral"},{"text":"Shared KMS","tone":"neutral"},{"text":"BYOK / HIPAA","tone":"violet"}]}]}),
          },
          links: {
          },
          flows: [
          ],
        },
      },
      {
        short: "PgBouncer trap",
        chapter: "problem",
        title: "The connection-pooler leak (SET vs SET LOCAL)",
        body: [
          "In <b>PgBouncer transaction mode</b>, running session-scoped <code>SET app.tenant_id = \"acme\"</code> leaks Acme’s identity onto the pooled socket for Globex’s next request.",
          "Always wrap context in <code>BEGIN; SET LOCAL app.tenant_id = ...; COMMIT;</code> so Postgres clears it at transaction end.",
        ],
        callout: {"kind":"warn","text":"Make RLS <b>fail closed</b>: missing or empty <code>current_setting('app.tenant_id', true)</code> returns 0 rows."},
        metrics: {"isolation":"strict (RLS)","cost":3400,"errors":0,"p95":84},
        scene: {
          entities: {
            "a": device(-14, -5, {"w":6,"d":6,"label":"Req 1: Acme"}),
            "b": device(-14, 5, {"w":6,"d":6,"label":"Req 2: Globex"}),
            "pgb": block(-1, 0, {"color":"orange","glyph":"network","s":4.4,"h":48,"label":["PgBouncer","txn mode"],"heat":0.65,"tags":[{"text":"use SET LOCAL!","tone":"red"}]}),
            "db": db(13, 0, {"r":2.1,"h":44,"glyph":"lock","label":"Postgres","tags":[{"text":"reset on COMMIT","tone":"green"}]}),
          },
          links: {
            "ap": link("a", "pgb", ["a","pgb"], {"heads":"end","label":"SET LOCAL acme"}),
            "bp": link("b", "pgb", ["b","pgb"], {"heads":"end","label":"fresh socket"}),
            "pd": link("pgb", "db", ["pgb","db"], {"heads":"both","label":"auto-cleared"}),
          },
          flows: [
            {"route":["ap","pd"],"kind":"mine","rate":1.8},
            {"route":["bp","pd"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Non-DB surfaces",
        chapter: "technique",
        title: "Don’t leak across Redis, S3, Vector DBs, or AI caches",
        body: [
          "Cross-tenant leaks hide outside SQL: unprefixed Redis keys (<code>user:42</code>), S3 presigned URLs, missing vector metadata filters, or shared <b>semantic LLM caches</b>.",
          "Enforce tenant prefixes inside SDK wrappers: Redis <code>t:{tid}:...</code>, S3 <code>/{tid}/...</code>, vector namespace <code>{tid}</code>.",
        ],
        callout: {"kind":"warn","text":"Partition AI prompt/semantic caches strictly by <code>(tenant_id, user_role)</code> — never globally."},
        changes: ["+ Tenant-prefixed SDKs","+ Isolated vector & AI caches"],
        metrics: {"isolation":"strict (all)","cost":3500,"errors":0,"p95":84},
        scene: {
          entities: {
            "api": block(-12, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Scoped SDK","inject tenant_id"]}),
            "red": db(7, -9, {"r":1.6,"h":34,"glyph":"layers","label":"Redis t:{tid}:*","tags":[{"text":"keyspace","tone":"green"}]}),
            "s3": db(7, 0, {"r":1.6,"h":34,"glyph":"box","label":"S3 /{tid}/*","tags":[{"text":"IAM prefix","tone":"green"}]}),
            "vec": db(7, 9, {"r":1.6,"h":34,"glyph":"sparkles","label":"Vector DB","tags":[{"text":"ns={tid}","tone":"violet"}]}),
          },
          links: {
            "ar": link("api", "red", ["api","red"], {"heads":"end"}),
            "as": link("api", "s3", ["api","s3"], {"heads":"end"}),
            "av": link("api", "vec", ["api","vec"], {"heads":"end"}),
          },
          flows: [
            {"route":["ar"],"kind":"mine","rate":1.8},
            {"route":["as"],"kind":"write","rate":1.4},
            {"route":["av"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Async context",
        chapter: "technique",
        title: "Carry tenant_id cleanly across queues & cron jobs",
        body: [
          "Background workers and cron jobs lack an HTTP JWT — teams often run them as a privileged DB role, silently bypassing RLS during bulk jobs.",
          "Mandate a non-null <code>tenant_id</code> in every message envelope and enter that tenant’s RLS scope before running SQL.",
        ],
        metrics: {"isolation":"strict (all)","cost":3500,"errors":0,"p95":84},
        scene: {
          entities: {
            "api": block(-14, 0, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["API","JWT verified"]}),
            "q": queue(-3, 0, 4, [1,0], {"color":"#3b82f6"}),
            "w": block(7, 0, {"color":"green","glyph":"workflow","s":4,"h":44,"label":["Worker","enter tenant ctx"],"tags":[{"text":"no BYPASSRLS","tone":"green"}]}),
            "db": db(16, 0, {"r":1.7,"h":38,"glyph":"lock","label":"RLS DB"}),
          },
          links: {
            "aq": link("api", "q", ["api","q"], {"heads":"end","label":"envelope{tid}"}),
            "qw": link("q", "w", ["q","w"], {"heads":"end"}),
            "wd": link("w", "db", ["w","db"], {"heads":"end","label":"SET LOCAL"}),
          },
          flows: [
            {"route":["aq","qw"],"kind":"msg","rate":2.2},
            {"route":["wd"],"kind":"write","rate":2},
          ],
        },
      },
      {
        short: "Region pinning",
        chapter: "technique",
        title: "Data residency: EU stays in Frankfurt, US stays in Virginia",
        body: [
          "GDPR limits transfers out of the EU. Some contracts and national or sector rules demand <b>data residency</b> (data stays in one region). A global control plane checks <code>region: \"eu-central-1\"</code> and routes traffic to the regional data plane.",
          "Keep logs, backups, DLQs, and LLM inference inside the same region — forming blast-radius-isolated <b>Cells</b>.",
        ],
        callout: {"kind":"insight","text":"Regional Cells double as fault isolation: a US-East outage never touches EU tenants."},
        metrics: {"isolation":"dedicated","cost":4300,"errors":0,"p95":78},
        scene: {
          entities: {
            "cp": block(-12, 0, {"color":"blue","glyph":"globe","s":4.2,"h":46,"label":["Control Plane","tenant → region"]}),
            "us": zone(-2, 16, -10, -1, "US CELL (us-east-1)"),
            "usdb": db(7, -5, {"r":1.8,"h":38,"glyph":"database","label":"US Data Plane","tags":[{"text":"SOC 2","tone":"green"}]}),
            "eu": zone(-2, 16, 1, 10, "EU CELL (eu-central-1)"),
            "eudb": db(7, 5, {"r":1.8,"h":38,"glyph":"lock","label":"EU Data Plane","tags":[{"text":"GDPR pinned","tone":"violet"}]}),
          },
          links: {
            "cu": link("cp", "usdb", ["cp","usdb"], {"heads":"end","label":"US tenants"}),
            "ce": link("cp", "eudb", ["cp","eudb"], {"heads":"end","label":"EU tenants"}),
          },
          flows: [
            {"route":["cu"],"kind":"req","rate":2.2},
            {"route":["ce"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Offboarding",
        chapter: "technique",
        title: "Tenant deletion via crypto-shredding",
        body: [
          "Under GDPR Article 17, deleting live Postgres rows is easy — scrubbing 90 days of immutable snapshots is brutal.",
          "Encrypt each tenant’s sensitive data with its own KMS-wrapped <span class=\"term\">DEK</span>. Keep wrapped keys in a separate store, outside long-lived backups. Erasure (<span class=\"term\">crypto-shredding</span>) is complete when every key copy is gone; delete plaintext copies too.",
        ],
        callout: {"kind":"tip","text":"Emit a signed deletion certificate when crypto-shredding — auditors love verifiable erasure."},
        metrics: {"isolation":"dedicated","cost":4300,"errors":0,"p95":78},
        scene: {
          entities: {
            "req": device(-14, 0, {"w":6,"d":6,"label":"GDPR Erasure"}),
            "kms": block(-1, -5, {"color":"orange","glyph":"key","s":4.2,"h":46,"label":["KMS Key","Acme DEK"],"tags":[{"text":"destroy key","tone":"red"}]}),
            "bak": db(12, -5, {"r":1.9,"h":40,"glyph":"layers","label":"90d Backups","tags":[{"text":"no key, no read","tone":"green"}]}),
            "cert": block(12, 6, {"color":"green","glyph":"check","s":3.6,"h":36,"label":["Proof Cert","signed receipt"]}),
          },
          links: {
            "rk": link("req", "kms", ["req","kms"], {"heads":"end","label":"shred DEK"}),
            "kb": link("kms", "bak", ["kms","bak"], {"heads":"end","style":"cut","label":"unwrapped=fail"}),
            "rc": link("req", "cert", ["req","cert"], {"heads":"end","label":"audit proof"}),
          },
          flows: [
            {"route":["rk"],"kind":"kill","rate":1.4},
            {"route":["rc"],"kind":"res","rate":1.2},
          ],
        },
      },
      {
        short: "Tests & cost",
        chapter: "insight",
        title: "Automated cross-tenant tests & unit economics",
        body: [
          "On every PR, run automated tests creating Tenant A and Tenant B, probing IDs, exports, S3, and RAG across boundaries — failing CI if 1 byte leaks.",
          "Tag DB load, S3 bytes, and LLM tokens with <code>tenant_id</code> to expose unprofitable whale accounts.",
        ],
        metrics: {"isolation":"dedicated","cost":3900,"errors":0,"p95":78},
        scene: {
          entities: {
            "ci": block(-12, 0, {"color":"blue","glyph":"flask","s":4,"h":44,"label":["CI Canary","A tries read B"]}),
            "api": block(1, -5, {"color":"green","glyph":"shield","s":4,"h":42,"label":["App + RLS","0 bytes leaked"],"tags":[{"text":"PASS","tone":"green"}]}),
            "fin": block(1, 6, {"color":"purple","glyph":"dollar","s":4,"h":42,"label":["Cost Meter","$/tenant · tokens"]}),
            "dash": device(14, 0, {"w":6,"d":6,"label":"Margin + Sec"}),
          },
          links: {
            "ca": link("ci", "api", ["ci","api"], {"heads":"end","label":"probe"}),
            "af": link("api", "fin", ["api","fin"], {"heads":"end","label":"usage tags"}),
            "ad": link("api", "dash", ["api","dash"], {"heads":"end"}),
            "fd": link("fin", "dash", ["fin","dash"], {"heads":"end"}),
          },
          flows: [
            {"route":["ca"],"kind":"poison","rate":1.2},
            {"route":["af","fd"],"kind":"ping","rate":1.6},
            {"route":["ad"],"kind":"res","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "The complete multi-tenant isolation blueprint",
        body: [
          "Layer every boundary: <b>JWT tenant claims</b> → <b>quotas</b> → <b>Router</b> (Pool+RLS / VIP Silo+BYOK) → <b><code>SET LOCAL</code></b> → <b>prefixed Redis/S3/Vector SDKs</b> → <b>DEK crypto-shredding</b> → <b>CI leak tests</b>.",
          "<b>Interview takeaway:</b> cover <b>Security</b>, <b>Performance</b>, and <b>Compliance</b> together.",
        ],
        metrics: {"isolation":"dedicated","cost":3900,"errors":0,"p95":76},
        scene: {
          entities: {
            "a": device(-15, -5, {"w":6,"d":6,"label":"SMBs"}),
            "vip": device(-15, 5, {"w":6,"d":6,"label":"VIP Bank"}),
            "gate": block(-5, 0, {"color":"green","glyph":"gauge","s":4,"h":44,"label":["Quota +","Router"]}),
            "pool": db(8, -9, {"r":1.9,"h":40,"glyph":"lock","label":"Pool + RLS","tags":[{"text":"SET LOCAL","tone":"green"}]}),
            "silo": db(8, 0, {"r":1.6,"h":36,"glyph":"lock","label":"Silo + BYOK"}),
            "ns": db(8, 9, {"r":1.6,"h":36,"glyph":"sparkles","label":"Redis/S3/Vec","tags":[{"text":"prefixed","tone":"violet"}]}),
          },
          links: {
            "ag": link("a", "gate", ["a","gate"], {"heads":"end"}),
            "vg": link("vip", "gate", ["vip","gate"], {"heads":"end"}),
            "gp": link("gate", "pool", ["gate","pool"], {"heads":"end"}),
            "gs": link("gate", "silo", ["gate","silo"], {"heads":"end"}),
            "gn": link("gate", "ns", ["gate","ns"], {"heads":"end"}),
          },
          flows: [
            {"route":["ag","gp"],"kind":"res","rate":2.6,"tag":"RLS"},
            {"route":["vg","gs"],"kind":"mine","rate":1.4},
            {"route":["gn"],"kind":"write","rate":1.2},
          ],
        },
      },
    ],
  },
  "customer-migrations": {
    id: "customer-migrations",
    title: "Zero-Downtime Data Migrations",
    summary: "Migrate live production tables and databases with zero downtime using Expand-and-Contract, CDC/dual-writes, shadow reads, canary ramps, and reverse sync.",
    minutes: 6,
    level: "intermediate",
    metrics: ["cutover","dataLoss","errors","p95"],
    legend: [["write","dual write"],["req","read"],["res","verified match"],["slow","stalled copy"],["poison","mismatch / fail"],["ping","canary probe"]],
    goals: [
      {"text":"Why weekend \"big bang\" cutovers ruin Mondays","step":0},
      {"text":"Phase 1: Expand schema with lock-safe additive DDL","step":1},
      {"text":"Phase 2: Dual-write + CDC ordering guarantees","step":2},
      {"text":"Shadow-read diffing while users stay on Old","step":3},
      {"text":"Throttled backfill with version guards & delete tombstones","step":5},
      {"text":"Canary ramp, reverse sync & final contract cleanup","step":8},
    ],
    steps: [
      {
        short: "Big bang",
        chapter: "problem",
        title: "Stop the world, pray it comes back by 6 AM",
        body: [
          "Taking the app offline 4 hours to migrate 500 GB breaks at 3:14 AM with half-transformed rows and an untested rollback.",
          "Enterprise SLAs forbid maintenance windows — migrate live under full traffic with <span class=\"term\">Expand-and-Contract</span>.",
        ],
        callout: {"kind":"warn","text":"Never combine a schema change, DB engine upgrade, and logic rewrite into one irreversible cutover."},
        metrics: {"cutover":"4 hours","dataLoss":"risk","errors":100,"p95":0},
        scene: {
          entities: {
            "users": crowd(-16, -8, -6, 6, 8, "blocked users"),
            "old": db(1, 0, {"r":2.1,"h":44,"glyph":"database","label":"Old DB","cpu":0.9,"heat":0.85,"dead":0.5,"tags":[{"text":"OFFLINE 4h","tone":"red"}]}),
            "newd": db(13, 0, {"r":2.1,"h":44,"glyph":"database","label":"New DB","tags":[{"text":"half copied","tone":"amber"}]}),
          },
          links: {
            "on": link("old", "newd", ["old","newd"], {"heads":"end","style":"dashed","fail":0.35,"label":"pg_dump"}),
          },
          flows: [
            {"route":["on"],"kind":"slow","rate":1.5},
          ],
        },
      },
      {
        short: "Expand DDL",
        chapter: "solution",
        title: "Phase 1: Expand schema with additive, lock-safe DDL",
        body: [
          "Add new columns, tables, or the target DB alongside the old — never rename or drop live columns.",
          "Use <code>CREATE INDEX CONCURRENTLY</code> and <code>SET lock_timeout = '2s'</code> so DDL waiting on locks aborts instead of queuing every write behind it.",
        ],
        callout: {"kind":"warn","text":"One waiting <code>ALTER TABLE</code> can block 10k fast queries behind its lock queue. Always set <code>lock_timeout</code>."},
        changes: ["+ Additive schema only","+ CONCURRENTLY + lock_timeout"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":52},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"blue","glyph":"server","s":4.2,"h":46,"label":["Live App","reads/writes old"]}),
            "old": db(5, -5, {"r":1.9,"h":40,"glyph":"database","label":"Old Schema","tags":[{"text":"untouched","tone":"green"}]}),
            "newd": db(5, 6, {"r":1.9,"h":40,"glyph":"database","label":"New Schema","tags":[{"text":"nullable / empty","tone":"paper"}]}),
            "targetGhost": ghost(14, 6, 4.2, 44, "DUAL-WRITE TARGET"),
            "sql": panel({}, "Lock-Safe DDL", ["SET lock_timeout = '2s';","CREATE INDEX CONCURRENTLY","= 0 blocked live queries"], {"corner":"tr","icon":"database"}),
          },
          links: {
            "ao": link("app", "old", ["app","old"], {"heads":"both","label":"100% live"}),
            "an": link("app", "newd", ["app","newd"], {"heads":"end","style":"off","label":"idle"}),
          },
          flows: [
            {"route":["ao"],"kind":"res","rate":2.8,"bounce":true},
          ],
        },
      },
      {
        short: "Dual write",
        chapter: "solution",
        title: "Phase 2: Write to both DBs, still read from old",
        body: [
          "Behind a feature flag, write creates, updates, and deletes to <b>both</b> Old and New DB while keeping 100% of reads on Old DB.",
          "Old stays authoritative: queue failed secondary writes for retry instead of failing user requests.",
        ],
        callout: {"kind":"insight","text":"Dual-write keeps rollback trivial: flip one flag off to revert in a second."},
        changes: ["+ Dual-write flag","+ Secondary retry log"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":55},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"green","glyph":"server","s":4.2,"h":46,"label":["App","Dual Write ON"]}),
            "old": db(5, -6, {"r":2,"h":42,"glyph":"database","label":"Old DB","tags":[{"text":"authoritative","tone":"green"}]}),
            "newd": db(5, 6, {"r":2,"h":42,"glyph":"database","label":"New DB","tags":[{"text":"shadow writes","tone":"amber"}]}),
            "q": queue(15, 6, 2, [1,0], {"color":"#eab308"}),
          },
          links: {
            "ao": link("app", "old", ["app","old"], {"heads":"both","label":"R + W"}),
            "an": link("app", "newd", ["app","newd"], {"heads":"end","label":"W only"}),
            "nq": link("newd", "q", ["newd","q"], {"heads":"end","style":"dashed","label":"retry fail"}),
          },
          flows: [
            {"route":["ao"],"kind":"res","rate":2.8,"bounce":true},
            {"route":["an"],"kind":"write","rate":2.2},
            {"route":["nq"],"kind":"slow","rate":0.4},
          ],
        },
      },
      {
        short: "Shadow read",
        chapter: "solution",
        title: "Compare reads live while users stay on Old",
        body: [
          "Enable <span class=\"term\">shadow reads</span>: read both DBs, return <b>Old</b> to users, and diff payloads asynchronously. No read cutover yet.",
          "Expect gaps until backfill (step 6) and checksums (step 7) finish. Then require <b>0.00%</b> drift for 48 h before any read ramp.",
        ],
        callout: {"kind":"tip","text":"Log only mismatched IDs and field names — never full PII payloads."},
        changes: ["+ Async shadow comparator","+ Mismatch dashboard"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":48},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"green","glyph":"server","s":4.2,"h":46,"label":["App","Shadow Read"]}),
            "old": db(4, -6, {"r":1.9,"h":40,"glyph":"database","label":"Old DB","tags":[{"text":"serves users","tone":"paper"}]}),
            "newd": db(4, 6, {"r":1.9,"h":40,"glyph":"database","label":"New DB","tags":[{"text":"shadow reads only","tone":"green"}]}),
            "diff": block(15, 0, {"color":"blue","glyph":"check","s":3.6,"h":38,"label":["Diff Check","goal 0.00%"],"tags":[{"text":"then 48h clean","tone":"green"}]}),
          },
          links: {
            "ao": link("app", "old", ["app","old"], {"heads":"end","style":"dashed","label":"shadow"}),
            "an": link("app", "newd", ["app","newd"], {"heads":"both","label":"live reads"}),
            "od": link("old", "diff", ["old","diff"], {"heads":"end","style":"dashed"}),
            "nd": link("newd", "diff", ["newd","diff"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["an"],"kind":"res","rate":3,"bounce":true},
            {"route":["ao","od"],"kind":"req","rate":1.2},
            {"route":["nd"],"kind":"req","rate":1.2},
          ],
        },
      },
      {
        short: "CDC vs dual",
        chapter: "tradeoff",
        title: "App dual-write vs Debezium CDC streaming",
        body: [
          "App dual-writes risk <b>partial failures</b> (Old commits, pod dies) and concurrent race reordering.",
          "For huge DBs, use <span class=\"term\">CDC</span> (Debezium / logical replication) to tail Old DB’s WAL in exact commit order with zero app latency penalty.",
        ],
        callout: {"kind":"insight","text":"Use <b>dual-write</b> for small column moves; use <b>CDC</b> for multi-TB cross-DB migrations."},
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":46},
        scene: {
          entities: {
            "app": block(-14, 0, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["App","single write!"]}),
            "old": db(-3, 0, {"r":2,"h":42,"glyph":"database","label":"Old DB (WAL)","tags":[{"text":"exact order","tone":"green"}]}),
            "cdc": block(7, 0, {"color":"purple","glyph":"workflow","s":3.8,"h":42,"label":["Debezium","CDC stream"]}),
            "newd": db(16, 0, {"r":1.8,"h":38,"glyph":"database","label":"New DB","tags":[{"text":"in sync","tone":"green"}]}),
          },
          links: {
            "ao": link("app", "old", ["app","old"], {"heads":"both"}),
            "oc": link("old", "cdc", ["old","cdc"], {"heads":"end","label":"WAL stream"}),
            "cn": link("cdc", "newd", ["cdc","newd"], {"heads":"end","label":"ordered apply"}),
          },
          flows: [
            {"route":["ao"],"kind":"res","rate":2.4,"bounce":true},
            {"route":["oc","cn"],"kind":"write","rate":2.4},
          ],
        },
      },
      {
        short: "Backfill",
        chapter: "technique",
        title: "Backfill history gently with version guards",
        body: [
          "Stream historical rows (<code>id &gt; last_id LIMIT 1000</code>) from a <b>read replica</b>, sleeping automatically if lag exceeds 5 s.",
          "Guard writes with <code>WHERE excluded.updated_at &gt; target.updated_at</code> (or <code>DO NOTHING</code>) so slow backfills never overwrite live edits.",
        ],
        callout: {"kind":"warn","text":"An unthrottled 200M-row <code>UPDATE</code> triggers WAL bloat, vacuum storms, and hours of IOPS starvation."},
        changes: ["+ Chunked replica backfill","+ Lag breaker + version guard"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":50},
        scene: {
          entities: {
            "old": db(-13, 0, {"r":1.9,"h":40,"glyph":"database","label":"Read Replica","cpu":0.35}),
            "bf": block(-1, 0, {"color":"yellow","glyph":"layers","s":4.2,"h":46,"label":["Backfill Worker","1k rows/s"],"tags":[{"text":"pause if lag > 5s","tone":"amber"}]}),
            "ckpt": db(-1, 9, {"r":1.5,"h":30,"glyph":"bookmark","label":"last_id"}),
            "newd": db(13, 0, {"r":2,"h":42,"glyph":"database","label":"New DB","tags":[{"text":"DO NOTHING if newer","tone":"green"}]}),
          },
          links: {
            "ob": link("old", "bf", ["old","bf"], {"heads":"end","label":"PK chunk"}),
            "bc": link("bf", "ckpt", ["bf","ckpt"], {"heads":"both","style":"dashed"}),
            "bn": link("bf", "newd", ["bf","newd"], {"heads":"end","label":"guarded upsert"}),
          },
          flows: [
            {"route":["ob","bn"],"kind":"write","rate":2.6},
            {"route":["bc"],"kind":"ping","rate":0.9,"bounce":true},
          ],
        },
      },
      {
        short: "Deletes & hash",
        chapter: "technique",
        title: "Handle tombstones & run checksum reconciliation",
        body: [
          "Backfills copy existing rows, missing deletes that fired mid-migration. Propagate <b>delete tombstones</b> to prevent ghost rows in New DB.",
          "Run range-bucketed <b>count + XXHash/MD5 checksums</b> (10k ID chunks) and auto-repair mismatched buckets before any read ramp.",
        ],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":49},
        scene: {
          entities: {
            "old": db(-12, -5, {"r":1.8,"h":38,"glyph":"database","label":"Old DB"}),
            "newd": db(-12, 5, {"r":1.8,"h":38,"glyph":"database","label":"New DB"}),
            "chk": block(2, 0, {"color":"purple","glyph":"hash","s":4.4,"h":48,"label":["Checksum Job","10k ID buckets"],"tags":[{"text":"auto-repair","tone":"green"}]}),
            "fix": block(14, 0, {"color":"green","glyph":"replay","s":3.4,"h":36,"label":["Repair","missing / del"]}),
          },
          links: {
            "oc": link("old", "chk", ["old","chk"], {"heads":"end","label":"hash A"}),
            "nc": link("newd", "chk", ["newd","chk"], {"heads":"end","label":"hash B"}),
            "cf": link("chk", "fix", ["chk","fix"], {"heads":"end","style":"dashed","label":"mismatch"}),
          },
          flows: [
            {"route":["oc"],"kind":"ping","rate":1.6},
            {"route":["nc"],"kind":"ping","rate":1.6},
            {"route":["cf"],"kind":"poison","rate":0.45},
          ],
        },
      },
      {
        short: "Canary ramp",
        chapter: "technique",
        title: "Ramp reads 1% → 10% → 50% → 100% safely",
        body: [
          "Jumping 0% → 100% hits cold buffer caches and unindexed plans simultaneously.",
          "Pre-warm New DB with shadow reads, then ramp live traffic by <b>tenant hash</b> (<code>1% → 10% → 50% → 100%</code>), gating each step on p95, errors, and CPU. Writes still hit Old first until step 9.",
        ],
        callout: {"kind":"tip","text":"Move internal tenants and low-risk SMBs first — enterprise VIPs go last."},
        changes: ["+ Tenant-hash canary ramp","+ Automated SLO gates"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":46},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"blue","glyph":"split","s":4.2,"h":46,"label":["Read Flag","10% → 50% → 100%"]}),
            "old": db(5, -6, {"r":1.8,"h":38,"glyph":"database","label":"Old DB","tags":[{"text":"50% traffic","tone":"paper"}]}),
            "newd": db(5, 6, {"r":2,"h":42,"glyph":"database","label":"New DB","tags":[{"text":"50% · p95 46ms","tone":"green"}]}),
            "panel": panel({}, "Canary Ramp Plan", ["= 1%   internal tenants (2h)","= 10%  SMB tier (24h)","= 50%  general pool (24h)","= 100% all reads on New"], {"corner":"tr","icon":"trendingUp"}),
          },
          links: {
            "ao": link("app", "old", ["app","old"], {"heads":"both","label":"50%"}),
            "an": link("app", "newd", ["app","newd"], {"heads":"both","label":"50%"}),
          },
          flows: [
            {"route":["ao"],"kind":"req","rate":1.8,"bounce":true},
            {"route":["an"],"kind":"res","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Reverse sync",
        chapter: "solution",
        title: "Move writes to New, keep a reverse-sync net",
        body: [
          "Now move writes: New becomes primary. Without sync back to Old, a billing bug 6 h later means rollback loses 6 h of writes.",
          "Start <b>reverse sync (New → Old)</b> at the same moment, for a 1–2 week soak window so rollback stays genuinely lossless.",
        ],
        callout: {"kind":"insight","text":"Tag rows with an origin marker so bidirectional CDC never ping-pongs infinitely."},
        changes: ["+ New DB authoritative","+ Reverse sync (New → Old)"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":44},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"green","glyph":"server","s":4.2,"h":46,"label":["App","writes New DB"]}),
            "newd": db(2, 0, {"r":2.1,"h":44,"glyph":"database","label":"New DB","tags":[{"text":"primary 100%","tone":"green"}]}),
            "rev": block(12, -5, {"color":"purple","glyph":"undo","s":3.4,"h":36,"label":["Reverse","CDC"]}),
            "old": db(12, 6, {"r":1.7,"h":36,"glyph":"database","label":"Old DB","tags":[{"text":"lossless rollback","tone":"amber"}]}),
          },
          links: {
            "an": link("app", "newd", ["app","newd"], {"heads":"both","label":"100% R+W"}),
            "nr": link("newd", "rev", ["newd","rev"], {"heads":"end","label":"origin=new"}),
            "ro": link("rev", "old", ["rev","old"], {"heads":"end","label":"mirror"}),
          },
          flows: [
            {"route":["an"],"kind":"res","rate":2.8,"bounce":true},
            {"route":["nr","ro"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Contract phase",
        chapter: "technique",
        title: "Clean up old columns & DB only after the soak window",
        body: [
          "After 1–2 clean billing cycles, run <b>Contract</b> in separate deploys: stop reverse sync, remove dual-write code, archive a final snapshot of Old DB, and drop legacy tables/columns.",
        ],
        changes: ["− Dual-write & shadow code","− Archived & retired Old DB"],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":42},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"green","glyph":"server","s":4.2,"h":46,"label":["Clean App","no flags left"]}),
            "newd": db(2, 0, {"r":2.2,"h":46,"glyph":"database","label":"New DB","tags":[{"text":"sole source","tone":"green"}]}),
            "arch": db(14, -5, {"r":1.6,"h":34,"glyph":"layers","label":"Cold Archive","tags":[{"text":"90d S3 snapshot","tone":"paper"}]}),
            "old": db(14, 6, {"r":1.6,"h":34,"glyph":"database","label":"Old DB","dead":0.7,"tags":[{"text":"retired","tone":"gray"}]}),
          },
          links: {
            "an": link("app", "newd", ["app","newd"], {"heads":"both","label":"100% clean"}),
            "oa": link("old", "arch", ["old","arch"], {"heads":"end","style":"dashed","label":"final dump"}),
          },
          flows: [
            {"route":["an"],"kind":"res","rate":3,"bounce":true},
          ],
        },
      },
      {
        short: "Migration ops",
        chapter: "insight",
        title: "Rehearse on prod snapshots & define abort triggers",
        body: [
          "Rehearse the full sequence on a <b>prod-sized anonymized clone</b> to measure ETA, WAL growth, and lock waits.",
          "Pre-write explicit <b>abort triggers</b>: p95 &gt; 2× baseline, drift &gt; 0.01%, lag &gt; 10 s, or any 5xx bump.",
        ],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":42},
        scene: {
          entities: {
            "stage": block(-12, 0, {"color":"purple","glyph":"flask","s":4,"h":42,"label":["Prod Clone","full rehearsal"]}),
            "dash": block(1, -5, {"color":"blue","glyph":"chartLine","s":4,"h":42,"label":["Live Tracker","ETA · lag · diff"]}),
            "abort": block(1, 6, {"color":"yellow","glyph":"siren","s":4,"h":42,"label":["Abort Rules","p95 > 2x → flip"]}),
            "ops": device(14, 0, {"w":6,"d":6,"label":"On-Call Runbook"}),
          },
          links: {
            "sd": link("stage", "dash", ["stage","dash"], {"heads":"end","label":"benchmark"}),
            "sa": link("stage", "abort", ["stage","abort"], {"heads":"end","label":"test rollback"}),
            "do": link("dash", "ops", ["dash","ops"], {"heads":"end"}),
            "ao": link("abort", "ops", ["abort","ops"], {"heads":"end"}),
          },
          flows: [
            {"route":["sd","do"],"kind":"ping","rate":1.8},
            {"route":["sa","ao"],"kind":"req","rate":1},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "The zero-downtime Expand-and-Contract playbook",
        body: [
          "Five phases: <b>1. Expand</b> (lock-safe DDL), <b>2. Dual-write / CDC</b>, <b>3. Backfill + Checksum</b> (guards + tombstones), <b>4. Shadow reads → read ramp → move writes</b> (with reverse sync), <b>5. Contract</b>.",
          "<b>Interview takeaway:</b> zero downtime matters less than making every step <i>provably correct and instantly reversible</i>.",
        ],
        metrics: {"cutover":"zero","dataLoss":"0","errors":0,"p95":42},
        scene: {
          entities: {
            "p1": block(-18, 0, {"color":"blue","glyph":"layers","s":3.1,"h":34,"label":["1. Expand","additive"]}),
            "p2": block(-9, 0, {"color":"yellow","glyph":"workflow","s":3.1,"h":36,"label":["2. CDC /","Dual W"]}),
            "p3": block(0, 0, {"color":"purple","glyph":"hash","s":3.1,"h":38,"label":["3. Backfill","Checksum"]}),
            "p4": block(9, 0, {"color":"green","glyph":"check","s":3.1,"h":42,"label":["4. Ramp +","Writes"]}),
            "p5": block(18, 0, {"color":"slab","glyph":"packageCheck","s":3.1,"h":44,"label":["5. Contract","Archive"]}),
          },
          links: {
            "l1": link("p1", "p2", ["p1","p2"], {"heads":"end"}),
            "l2": link("p2", "p3", ["p2","p3"], {"heads":"end"}),
            "l3": link("p3", "p4", ["p3","p4"], {"heads":"end"}),
            "l4": link("p4", "p5", ["p4","p5"], {"heads":"end"}),
          },
          flows: [
            {"route":["l1","l2","l3","l4"],"kind":"res","rate":2.2},
          ],
        },
      },
    ],
  },
};
