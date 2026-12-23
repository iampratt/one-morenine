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
    summary: "How to connect your app to an old, unreliable customer system without spreading its problems through your code.",
    minutes: 6,
    level: "intermediate",
    metrics: ["schemaDrift","syncLag","errors","p95"],
    legend: [["req","API call"],["write","normalized row"],["poison","bad payload"],["res","clean event"],["slow","429 / slow call"],["ping","cache / probe"]],
    goals: [
      {"text":"Why direct calls to an old system make your whole app fragile","step":0},
      {"text":"How one translation layer protects the rest of your code","step":1},
      {"text":"Why you keep the original data, so you can process it again","step":2},
      {"text":"How to set bad rows aside and fix them later","step":3},
      {"text":"How to read in pages and retry without overloading the system","step":5},
      {"text":"How to survive outages and write the same data twice safely","step":8},
    ],
    steps: [
      {
        short: "Direct glue",
        chapter: "problem",
        title: "An old customer system breaks your features",
        body: ["A customer's company runs an ERP, its central business system, from 2008. It sends names as <code>CUST_NM_02</code> and dates like <code>04/07/24</code>. Nobody can say which number is the month.", "Your billing, support and assistant features each read these replies directly. The ERP renames one field, and ten features break."],
        callout: {"kind":"warn","text":"Do not trust any external system. It can change its fields, stop halfway, or report success for an error."},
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
        title: "Translate the old data in one place",
        body: ["Why should ten features learn the same strange field names? Let one piece of code learn them and translate.", "It takes the ERP's format and returns your own simple <code>Customer</code>, <code>Invoice</code> and <code>Order</code>. This border code is an <span class=\"term\">Anti-Corruption Layer</span>. To add another ERP, you write one new translator. The other features do not change."],
        callout: {"kind":"insight","text":"Do not use the ERP's ID numbers as the main keys of your tables. Keep your own IDs."},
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
        title: "Keep the original data next to your copy",
        body: ["Months later, you learn that European discounts are in a field called <code>ATTR_99</code>. You did not copy it. Must you download millions of rows from the slow ERP again?", "No, not if you saved each original reply and never changed it. This is the <span class=\"term\">raw payload</span> store. Note the customer, the source, the record ID and the fetch time."],
        callout: {"kind":"tip","text":"After 30 days, compress the originals. Delete them when your data agreement says so."},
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
        title: "Set bad rows aside and load the rest",
        body: ["One product has the price <code>\"TBD\"</code>. Should this stop a load of 100k rows? No.", "Check every row when it arrives. Save the good rows. Put each bad row in a separate list, with the original data and the reason. This list is a <span class=\"term\">dead-letter queue</span>. After a fix, you can run these rows again with one click."],
        callout: {"kind":"insight","text":"Record a short error code, such as <code>MISSING_CURRENCY</code>. Then many bad rows form a few groups."},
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
        title: "Remember the last row, not the page number",
        body: ["You ask for <code>?page=4000&amp;limit=100</code>. The old database reads 400k rows and throws most of them away. New rows also move the page borders, so you miss some rows or read them twice.", "Instead, ask for the rows after the last one that you saved. This is <span class=\"term\">keyset pagination</span>. After a crash, you continue from that position."],
        callout: {"kind":"warn","text":"Sort by <code>updated_at</code> and then <code>id</code>. Many rows can have the same time."},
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
        title: "Limit your request speed and wait before retries",
        body: ["The warehouse scanners use the same ERP database. You run fifty workers, and the ERP answers <code>429</code>, too many requests. The scanners can stop too.", "Give all workers for one customer one shared speed limit. When the ERP refuses, wait as long as its <code>Retry-After</code> header says. Add a random delay, called <span class=\"term\">jitter</span>, so the workers do not retry together."],
        callout: {"kind":"tip","text":"Set a maximum, such as 5 attempts. Never retry <code>400</code>, <code>401</code>, <code>403</code> or <code>404</code>."},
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
        title: "A success code can still carry an error",
        body: ["The ERP answers <code>200 OK</code>, the code for success. But the reply holds a database error, a cut file or a login page.", "So check the reply itself. Is it the expected type and structure? Then convert the text to <code>UTF-8</code>, a standard text format. Read local dates with the customer's own time zone."],
        callout: {"kind":"warn","text":"A catalog of 50k products suddenly returns <code>0</code> rows. Stop, and do not delete your live data."},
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
        title: "Stop calling a system that is down",
        body: ["The ERP hangs, and each call waits 30 seconds. Your workers all wait, and healthy customers wait behind the dead one.", "Count the errors. When half of the calls fail within a minute, stop calling for 60 seconds. Then try one call. If it works, start again. This switch is a <span class=\"term\">circuit breaker</span>."],
        callout: {"kind":"insight","text":"Give each customer a separate breaker. One customer's outage must not stop another customer."},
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
        title: "Show old data when the system is down",
        body: ["A support worker opens a customer page. The ERP is down, so the credit limit cannot load. An error message stops their work.", "Keep the last good answer in a <span class=\"term\">cache</span>, a fast temporary copy. Show it with its age, such as <code>synced_at: \"14m ago\"</code>. The worker can continue and knows that the value is old."],
        callout: {"kind":"warn","text":"Never use old data for actions that you cannot undo, such as a card charge or a shipment."},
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
        title: "Make a repeated write do no harm",
        body: ["A reply gets lost, so a worker sends the same order again. A simple <code>INSERT</code> creates a second invoice.", "Give each record one unique key: customer, source and outside ID. Then insert the row, or update it when it exists. This is an <span class=\"term\">upsert</span>. Update only when the new data is newer. When you send to the ERP, include a key that marks repeats."],
        callout: {"kind":"insight","text":"A missing field means \"keep the value\". An explicit null means \"clear it\"."},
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
        title: "Watch each connection for silent failures",
        body: ["On Friday night, a login expires. The nightly job gets no rows and shows no error. Who notices?", "Measure each customer connection: how late it is, rows per minute, refused calls and rows set aside. Each day, read one known test record. This check is a <span class=\"term\">canary</span>. It finds a renamed field before the big job runs."],
        callout: {"kind":"tip","text":"Raise an alert when the row count drops to zero."},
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
        title: "Remember this",
        body: ["<ul><li><b>Translate at the border.</b> One adapter knows the old system, and your app uses its own format.</li><li><b>Limit the damage.</b> Set speed limits and breakers for each customer, and set bad rows aside.</li><li><b>Make replay safe.</b> Keep the original data and write rows so that repeats do no harm.</li></ul>", "Use this for important connections to systems that you do not control. A one-time small import needs much less."],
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
    summary: "How to receive and send change messages between systems safely, without losing data or doing the same work twice.",
    minutes: 6,
    level: "intermediate",
    metrics: ["syncLag","dedupe","errors","rps"],
    legend: [["req","webhook / poll"],["write","verified row"],["poison","fake / dup"],["res","clean event"],["empty","empty poll"],["ping","dedupe / check"]],
    goals: [
      {"text":"Why asking for changes again and again wastes your request limit","step":0},
      {"text":"How to check a message's sender and answer quickly","step":1},
      {"text":"How to reject old copies and change secrets without downtime","step":2},
      {"text":"How to handle messages that repeat or arrive in the wrong order","step":3},
      {"text":"How to send your own messages without losing any","step":7},
      {"text":"How a regular comparison finds the changes that you missed","step":8},
    ],
    steps: [
      {
        short: "Polling waste",
        chapter: "problem",
        title: "Asking \"anything new?\" wastes most requests",
        body: ["A sales app needs to know when a sales worker closes a deal. It asks the customer's system every 5 seconds. Almost every answer is empty.", "This is <span class=\"term\">polling</span>, and it uses up your allowed requests. If you ask only once an hour, the worker can wait 59 minutes to see the deal."],
        callout: {"kind":"insight","text":"With polling you choose between fast news and low cost. A message sent on each change gives both."},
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
        title: "Check the sender, save the message, answer fast",
        body: ["Let the other system call you when a deal changes. This call is a <span class=\"term\">webhook</span>.", "Your address is public, so first check the signature: a code made from the message and a shared secret. Then put the message in a queue and answer <code>200 OK</code> within 50 ms. Workers do the slow work later."],
        callout: {"kind":"warn","text":"Check the signature on the exact bytes that arrived. If you parse and rewrite them, the check fails."},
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
        title: "Reject old copies of real messages",
        body: ["An attacker records one real message and sends it again tomorrow. The signature is still correct.", "So the sender also signs the time of sending. Reject a message that is more than 5 minutes old or early. This blocks a <span class=\"term\">replay attack</span>. When you change the secret, accept the old one and the new one for 24 hours."],
        callout: {"kind":"insight","text":"Give each address its own secret. Never share one secret across all customers."},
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
        title: "Expect repeated messages in the wrong order",
        body: ["The sender did not get your answer, so it sends the message again. Also, \"deal closed\" can arrive before \"deal updated\".", "Save each message ID, and skip an ID that you already have. Each deal also has a version number. Write new data only when its version is higher than the stored one."],
        callout: {"kind":"tip","text":"Save the ID and the deal change in the <b>same transaction</b>, so both happen or neither does."},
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
        title: "Send a short notice, then read the latest",
        body: ["A message can carry the whole record. You need no extra request, but old data can overwrite new data.", "The other choice is a <span class=\"term\">thin event</span>: it says only that invoice <code>inv_42</code> changed. Your worker then reads the current invoice from the sender."],
        callout: {"kind":"tip","text":"Wait 3 seconds before you read. Then 12 quick edits cause only <b>one</b> request."},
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
        title: "Move broken messages out of the way",
        body: ["A deal arrives with a new status that your code does not know. The worker fails, retries at once and fails again. Thousands of good messages wait behind it.", "For a short problem, such as a network error, retry after longer and longer waits. Move a message that can never succeed to a separate list, the <span class=\"term\">dead-letter queue</span>."],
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
        title: "Check the address before you send to it",
        body: ["Now your app sends webhooks, and customers give you the address. An attacker can give an internal address that holds your cloud passwords. This attack is called <span class=\"term\">SSRF</span>.", "Accept only HTTPS and public addresses. Do not follow redirects. Sign each message and stop waiting after 5 seconds. Keep slow addresses apart, and turn one off after 72 hours of failures."],
        callout: {"kind":"warn","text":"Connect to the exact IP address that you checked, because a name can change its address."},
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
        title: "Save the data and the message together",
        body: ["Your app saves an order and then sends the message. It crashes between the two, so the message is lost. Send first, and a failed save leaves a false message.", "Instead, write the order and the message to the database in one transaction. A separate process sends the saved messages. This is the <span class=\"term\">transactional outbox</span>."],
        callout: {"kind":"insight","text":"A message can be sent twice. The receiver skips IDs that it already has."},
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
        title: "Compare each hour to find missed changes",
        body: ["An expired certificate or a changed secret can stop messages without any sign. The sender stops its retries, and a deal is missing.", "So each hour, also ask for all records that changed since the last run. This check is a <span class=\"term\">reconciliation sweep</span>. Webhooks give speed, and the sweep finds what they missed."],
        callout: {"kind":"insight","text":"Start each check 5 minutes before the last one. Some slow writes appear late."},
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
        title: "Find the records that the source deleted",
        body: ["A customer deletes a contact. The hourly check asks only for changed records, and a deleted record is gone. Your copy keeps it forever.", "Use the sender's list of deletions if it has one. If not, compare all IDs each night. Mark the missing records as deleted, but keep the rows. This is a <span class=\"term\">soft delete</span>."],
        callout: {"kind":"warn","text":"If one run wants to delete more than <b>5%</b> of a customer's records, ask a person first."},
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
        title: "Show customers each delivery and let them resend",
        body: ["A customer asks, \"Did you send our message?\" Without a record, an engineer must search the logs.", "Give the customer a <span class=\"term\">delivery log</span> with the time, the result, the duration and a safe copy of the content. Add a resend button. Your own team gets an alert when signature errors, delays or failed messages grow."], callout: { kind: 'tip', text: "If the hourly check repairs anything, some messages did not arrive." },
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
        title: "Remember this",
        body: ["<ul><li><b>Check, save, answer.</b> Verify the signature and time, queue the message, and reply fast.</li><li><b>Expect trouble.</b> Skip repeats, check versions, and compare the data each hour.</li><li><b>Send with care.</b> Use an outbox, allow only public addresses, and let customers resend.</li></ul>", "Use webhooks when another system must tell you quickly about changes. If hourly news is enough, simple polling is easier."],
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
    summary: "How large companies let workers sign in to your app with their company account, and how you remove access fast.",
    minutes: 6,
    level: "intermediate",
    metrics: ["offboard","isolation","errors","p95"],
    legend: [["req","login / redirect"],["ping","signed token"],["write","SCIM sync"],["kill","revoke session"],["poison","rogue login"]],
    goals: [
      {"text":"Why separate passwords are a risk for a large company","step":0},
      {"text":"How your app can trust the company's sign-in system","step":1},
      {"text":"How the company adds and removes accounts automatically","step":2},
      {"text":"Which checks stop false or repeated sign-ins","step":4},
      {"text":"How to send users to the right sign-in and give roles","step":7},
      {"text":"How to end sessions, change certificates and record events","step":9},
    ],
    steps: [
      {
        short: "Password mess",
        chapter: "problem",
        title: "A former worker can still sign in",
        body: ["Your app is sold to a large company that uses more than 200 online services. Each worker has a separate password for your app.", "Alice leaves the company. IT closes her email, but nobody remembers your app. Her account stays open for weeks. Large buyers ask about this first."],
        callout: {"kind":"warn","text":"One open account of a former worker can fail a security audit and can let data leak."},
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
        title: "Let the company's own system sign people in",
        body: ["Why should your app keep passwords at all? The company already has a system that knows each worker, such as Okta or Entra ID.", "Your app sends Alice there to sign in. It returns a signed message: \"this is alice@acme.com\". You check the signature with its public key. This is <span class=\"term\">single sign-on</span> (SSO)."],
        callout: {"kind":"insight","text":"That system proves who the person is. Your app still decides what they may do."},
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
        title: "Tell the app at once when someone leaves",
        body: ["Single sign-on runs only at sign-in. Alice is removed today, but her browser session in your app can live 7 days.", "So the company system must call your app when accounts change. <span class=\"term\">SCIM</span> is a standard for these calls. It sends <code>{\"active\": false}</code>, and you end her sessions within seconds. The call itself can come minutes later: about 40 with Entra."],
        callout: {"kind":"tip","text":"Do not delete the account fully. Keep it for document ownership and history."},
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
        title: "Use a tested library to check signed messages",
        body: ["The signed message in SAML, an older sign-in standard, is XML. An attacker keeps the real signature and adds a false part that says <code>admin@acme.com</code>. Weak code checks one part and reads the other.", "This is called <span class=\"term\">signature wrapping</span>. Use a well-tested library. Require a signature on the identity part itself. Check that the message is for your app and still valid."],
        callout: {"kind":"warn","text":"Turn off sign-in that starts at the company system, unless you need it. You cannot match it to a request."},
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
        title: "Use OIDC for new apps",
        body: ["<span class=\"term\">OpenID Connect</span> (OIDC) is a newer standard with small signed tokens instead of XML. Use its code flow with <b>PKCE</b>, so a stolen code alone is useless.", "Create new random <code>state</code> and <code>nonce</code> values for each sign-in. Check the signature, the sender, the receiver and the end time. Identify the account by sender and user ID, not by email."],
        callout: {"kind":"insight","text":"Accept only the signing methods that you list. Never accept <code>alg: \"none\"</code>."},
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
        title: "Send each user to their own company sign-in",
        body: ["Bob types <code>bob@acme.com</code>. Your app sees the domain and sends Bob to Acme's sign-in. This step is called <span class=\"term\">home realm discovery</span>.", "But a stranger could claim <code>acme.com</code> in a trial account and capture real sign-ins. So the company must first add a special DNS record, which only the domain owner can do."],
        callout: {"kind":"warn","text":"Reject a sign-in whose domain is not verified for that customer. Never join accounts by email alone."},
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
        title: "Creating accounts at first sign-in is not enough",
        body: ["Your app can create Bob's account when he first signs in. This is <span class=\"term\">just-in-time provisioning</span>. It is simple, and smaller companies often accept it.", "But you cannot give Bob a team before that day. You also never learn that he left. Large companies make SCIM the source of accounts and turn this off."],
        callout: {"kind":"insight","text":"Match people by their fixed IDs, never by email. A new name must not create a second account."},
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
        title: "Give rights from the company's groups",
        body: ["The company has 4,000 users. Its IT team will not set rights for each person in your app.", "They already have groups, such as <code>Acme-Finance-Admins</code>. Connect each group to a <span class=\"term\">role</span> in your app. When SCIM changes a group, the person's rights change with the next request."],
        callout: {"kind":"tip","text":"Entra ID leaves groups out of tokens above <b>150</b> (SAML) or <b>200</b> (JWT). Get groups through SCIM."},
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
        title: "Make old access tokens stop working",
        body: ["Your app gave Alice a token that stays valid for a full day. The servers check only its signature, so it still works after she is removed.", "Make tokens live 5 to 15 minutes. Also keep a fast list of the time when each user's access ended. Reject older tokens. This is <span class=\"term\">token revocation</span>."],
        callout: {"kind":"insight","text":"Also remove API keys, app grants and open live connections."},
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
        title: "Change certificates without locking everyone out",
        body: ["Your app checks sign-ins with one <span class=\"term\">certificate</span> from the company, which holds its public key. It expires, and the new one does not match. Now nobody can sign in.", "Accept a list of active certificates and refresh it automatically. Warn 30, 7 and 1 days before expiry. Keep one emergency admin account, protected by MFA, outside single sign-on."],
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
        title: "Keep a record of every identity event",
        body: ["A security manager asks, \"Who gave this person admin rights, and when?\" You need an answer that nobody could have changed.", "Save each sign-in, failed check, account change and role change. Note who did it, to whom, when and from where. Only add rows, and never edit them. This is an <span class=\"term\">audit log</span>. Send it to the company's security tools."],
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
        title: "Remember this",
        body: ["<ul><li><b>Trust their sign-in.</b> Use SAML or OIDC, check every signed message, and verify the domain.</li><li><b>Remove access fast.</b> SCIM disables accounts, and short tokens end old sessions.</li><li><b>Manage by group.</b> Groups give roles, and an audit log records each change.</li></ul>", "Use this when you sell to large companies. For personal users, normal sign-in with MFA is enough."],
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
    summary: "How to serve many customer companies on one system, so that none can see or slow down another's data.",
    minutes: 6,
    level: "intermediate",
    metrics: ["isolation","cost","errors","p95"],
    legend: [["mine","Tenant A"],["req","Tenant B"],["poison","noisy neighbor"],["res","scoped query"],["write","silo write"],["kill","429 shed"]],
    goals: [
      {"text":"Why one forgotten filter can show data to the wrong customer","step":0},
      {"text":"How the database itself can separate customers","step":1},
      {"text":"How to stop one customer from slowing down the others","step":2},
      {"text":"When a customer gets its own database and keys","step":3},
      {"text":"Why a shared database connection can keep the wrong customer","step":5},
      {"text":"How to separate caches, files and jobs, and delete data fully","step":6},
    ],
    steps: [
      {
        short: "Missing WHERE",
        chapter: "problem",
        title: "One forgotten filter shows another company's data",
        body: ["Your invoice app serves Acme and Globex from the same tables. Only a <code>tenant_id</code> column says who owns each row. A <span class=\"term\">tenant</span> is one customer company.", "A developer forgets <code>WHERE tenant_id = $1</code> in an export. Now Acme's file holds Globex's invoices. Sooner or later, somebody forgets."],
        callout: {"kind":"warn","text":"Never take the tenant ID from the request body or address. Take it from the verified session."},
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
        title: "Let the database filter the rows",
        body: ["Do not depend on each developer's memory. Give the database the rule once, and it adds the filter to every query.", "Then even <code>SELECT * FROM invoices</code> returns only one tenant's rows. This is <span class=\"term\">Row-Level Security</span> (RLS). Turn it on, force it, and connect with a normal user. A superuser skips the rules."],
        callout: {"kind":"insight","text":"Keep the filter in your queries too. It helps speed, and RLS is the safety net."},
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
        title: "Set limits so one customer cannot block others",
        body: ["Acme starts an export of 10M rows. It takes the database connections, and Globex's pages stop loading.", "Give each tenant a <span class=\"term\">quota</span>, a limit on how much work it may use. Put large jobs in a separate queue. Let tenants take turns, and stop queries that run longer than 5 seconds."],
        callout: {"kind":"tip","text":"When one tenant sends too much, refuse its extra work and protect the others."},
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
        title: "Give strict customers their own database",
        body: ["Most tenants are small and share one database. A bank says that its data must not share tables with anyone.", "Sell it a separate database and its own encryption keys. This setup is a <span class=\"term\">silo</span>. A small router looks up each tenant and sends it to the right place. The code stays the same for all."],
        callout: {"kind":"insight","text":"Strict customers pay extra for this, so it can pay for its cost."},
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
        title: "Choose between three ways to separate data",
        body: ["<b>Pool</b> puts all tenants in shared tables with RLS. It costs the least. <b>Silo</b> gives each tenant a database. It separates best and costs the most.", "<b>Bridge</b> is in the middle: each tenant gets its own <span class=\"term\">schema</span>, a separate set of tables. With 2,000 schemas, one table change can stop the system for 40 minutes. Most teams use Pool, plus Silo for a few."],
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
        title: "Set the tenant again in every transaction",
        body: ["To save connections, many requests share them through a <span class=\"term\">connection pooler</span>, such as PgBouncer. It can give your connection to another request after each transaction.", "If you use <code>SET</code>, Acme's ID stays on the connection, and Globex's request gets it. Use <code>SET LOCAL</code> inside <code>BEGIN</code> and <code>COMMIT</code>. Then the database clears the ID at the end."],
        callout: {"kind":"warn","text":"When no tenant is set, the rules must return 0 rows."},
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
        title: "Separate tenants in caches, files and AI too",
        body: ["RLS protects only the database. Your app also keeps data in a cache, file storage and search indexes. A cache key like <code>user:42</code> does not say which company it belongs to.", "Put the tenant ID in front of every key and file path, such as <code>t:{tid}:...</code>. Do this inside one shared library, so developers cannot forget it. This is a <span class=\"term\">tenant prefix</span>."],
        callout: {"kind":"warn","text":"Keep saved AI answers separate for each tenant and user role."},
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
        title: "Send the tenant ID with every background job",
        body: ["A nightly job sends invoices. No user is signed in, so there is no session to name the tenant.", "A team often runs such jobs as a powerful database user, which skips the security rules. Instead, put <code>tenant_id</code> in every queue message and never allow it to be empty. The worker sets that tenant before it runs any query."],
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
        title: "Keep each region's data in that region",
        body: ["A German customer's contract says that its data stays in the EU. Some laws demand this too. It is called <span class=\"term\">data residency</span>.", "Run a full copy of the system in each region. A small global map sends each tenant to its own region. Logs, backups, failed messages and AI processing stay there too."],
        callout: {"kind":"insight","text":"This also limits failures: an outage in the US does not reach EU tenants."},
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
        title: "Delete data by destroying its key",
        body: ["A customer leaves and asks you to erase its data. You delete the live rows, but 90 days of unchangeable backups still hold them.", "So encrypt each tenant's sensitive data with its own key. Keep the keys apart from long-lived backups. Destroy every copy of the key, and the backups become unreadable. This is <span class=\"term\">crypto-shredding</span>."],
        callout: {"kind":"tip","text":"Delete readable copies too. Then give the customer a signed deletion record."},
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
        title: "Test the separation and measure each tenant's cost",
        body: ["How do you know that a new change did not open a gap? On every code change, create tenants A and B in a test. Let A try to read B's data through IDs, exports, files and AI search. Stop the release if anything leaks.", "Also tag database work, storage and AI use with the tenant ID. This <span class=\"term\">cost tagging</span> shows which customers cost more than they pay."],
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
        title: "Remember this",
        body: ["<ul><li><b>Filter in one trusted place.</b> Take the tenant from the session, and let RLS enforce it.</li><li><b>Separate everything.</b> Caches, files, jobs and keys need the tenant too.</li><li><b>Limit and test.</b> Quotas protect speed, and automatic tests catch leaks before release.</li></ul>", "Use shared tables when many customers must share costs. Give a customer a silo when its rules demand it."],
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
    summary: "How to move live data to a new database while the app stays online, with a safe way back at each step.",
    minutes: 6,
    level: "advanced",
    metrics: ["cutover","dataLoss","errors","p95"],
    legend: [["write","dual write"],["req","read"],["res","verified match"],["slow","stalled copy"],["poison","mismatch / fail"],["ping","canary probe"]],
    goals: [
      {"text":"Why one large overnight switch is dangerous","step":0},
      {"text":"How to add new structures without blocking live traffic","step":1},
      {"text":"How to send every new change to both databases","step":2},
      {"text":"How to compare results while users still read the old one","step":3},
      {"text":"How to copy old rows without overwriting newer data or deletions","step":5},
      {"text":"How to move traffic in stages and remove the old parts","step":8},
    ],
    steps: [
      {
        short: "Big bang",
        chapter: "problem",
        title: "One big overnight switch can fail badly",
        body: ["Your team must move 500 GB of customer data to a new database. The plan: turn the app off for 4 hours and copy everything.", "At 3:14 AM the job fails. Some rows are changed and some are not. Nobody has tested the way back. Large customers also do not accept planned downtime."],
        callout: {"kind":"warn","text":"Do not change the schema, the database type and the program logic in one step."},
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
        title: "Add new structures and leave the old ones",
        body: ["Move in small steps. First add new things next to the old ones, and do not rename or remove anything. This is the <span class=\"term\">expand</span> step.", "A schema change can wait for a lock, and all new queries wait behind it. So set <code>SET lock_timeout = '2s'</code>. Build indexes with <code>CREATE INDEX CONCURRENTLY</code>, which lets writes continue."],
        callout: {"kind":"warn","text":"One waiting <code>ALTER TABLE</code> can block 10k fast queries. Always set the time limit."},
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
        title: "Remember this",
        body: ["<ul><li><b>Add, copy, switch, remove.</b> Keep the old system working until the new one has proved itself.</li><li><b>Check before you trust.</b> Backfill, compare checksums and shadow reads, then move reads in stages.</li><li><b>Keep a way back.</b> Copy new writes to the old database until the trial period ends.</li></ul>", "Use this for live data that cannot stop. If a short stop is acceptable for small data, a simple copy is easier."],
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
