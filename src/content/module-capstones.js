import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 16: Enterprise Case Studies (tightened & enriched, 12 crisp steps per lesson).

export const CAPSTONES_MODULE = {
  "id": "capstones",
  "num": "16",
  "title": "Enterprise Case Studies",
  "color": "coral",
  "lessons": [
    {
      "id": "design-enterprise-copilot",
      "title": "Design an Enterprise AI Copilot"
    },
    {
      "id": "design-fraud-detection",
      "title": "Design Real-Time Fraud Detection"
    },
    {
      "id": "design-ticket-booking",
      "title": "Design Flash-Sale Ticketing"
    },
    {
      "id": "design-observability-platform",
      "title": "Design a Metrics & Log Pipeline"
    },
    {
      "id": "design-customer-sync-hub",
      "title": "Design a B2B Integration Hub"
    }
  ]
};

export const CAPSTONES_LESSONS = {
  "design-enterprise-copilot": {
    id: "design-enterprise-copilot",
    title: "Design an Enterprise AI Copilot",
    summary: "Architect a SOC 2-ready workplace AI copilot: Okta SSO/SCIM, ACL-first hybrid RAG, access-checked semantic cache, PII redaction, microVM tool sandboxes, WORM audit logs, and continuous evals.",
    minutes: 7,
    level: "advanced",
    metrics: ["recall","piiRisk","costPer1k","p95"],
    legend: [["req","employee query"],["mine","ACL-filtered vec"],["res","cited answer"],["write","audit / sync"],["poison","leak / injection"]],
    goals: [
      {"text":"SSO/SCIM identity & pre-retrieval ACL filtering","step":1},
      {"text":"WORM citation audit trail & continuous evals","step":2},
      {"text":"Hybrid RAG (BM25 + dense vectors + reranker)","step":5},
      {"text":"Access-checked semantic cache & small/frontier model routing","step":6},
      {"text":"MicroVM sandboxed tools, PII redaction & fail-closed recovery","step":7},
    ],
    steps: [
      {
        short: "Scope & math",
        chapter: "setup",
        title: "Scope a copilot for 50,000 employees",
        body: [
          "Staff ask questions and get cited answers from Slack, Drive, Confluence, Jira and HRIS (the HR system). Targets: first token p95 < 800 ms, 99.9% uptime, zero leaks.",
          "Set users, corpus size, freshness and compliance limits before you choose a vector database.",
        ],
        callout: {"kind":"insight","text":"Hard invariant: if an employee cannot open a doc in Drive, it may never enter their LLM prompt."},
        metrics: {"recall":86,"piiRisk":"scoped","costPer1k":"$2.40","p95":760},
        scene: {
          entities: {
            "z_users": zone(-18, -8, -9, 9, "WORKFORCE"),
            "users": crowd(-16, -10, -5, 5, 10, "50k employees"),
            "gw": block(-1, 0, {"color":"blue","glyph":"shield","s":4.2,"h":46,"label":["Copilot","Gateway"],"tags":[{"text":"TTFT < 800 ms","tone":"paper"}]}),
            "sources": db(11, -5, {"r":1.9,"h":38,"glyph":"boxes","label":"50M Docs","tags":[{"text":"Slack · Drive","tone":"amber"}]}),
            "llm": block(11, 6, {"color":"purple","glyph":"sparkles","s":4,"h":44,"label":["LLM Tier","Zero-Retain"]}),
            "math": panel({}, "Napkin Math (50k Staff)", ["Peak traffic: **400 QPS** (8% active)","Corpus: **50M docs** (~250M chunks)","Vectors: 250M × 1.5 KB ≈ **375 GB** (384 dim)","Freshness: ACL revoke **< 60 s**","= Budget: **p95 < 800 ms** TTFT"], {"corner":"tr","icon":"sigma"}),
          },
          links: {
            "ug": link("users", "gw", ["users","gw"], {"heads":"end","label":"400 QPS"}),
            "gs": link("gw", "sources", ["gw","sources"], {"heads":"end","label":"read"}),
            "gl": link("gw", "llm", ["gw","llm"], {"heads":"end","label":"prompt"}),
          },
          flows: [
            {"route":["ug"],"kind":"req","rate":2.2},
            {"route":["gs"],"kind":"mine","rate":1.6},
            {"route":["gl"],"kind":"res","rate":1.4},
          ],
        },
      },
      {
        short: "ACL & SSO GW",
        chapter: "solution",
        title: "SSO identity + pre-retrieval ACL filtering",
        body: [
          "The gateway checks the Okta SSO (single sign-on) token, redacts PII, and adds the user’s groups.",
          "Users and groups come from <b>SCIM</b> (a user-sync standard). Document ACLs (access lists) come from each source’s permission API and change events. Retrieval filters before ranking.",
        ],
        callout: {"kind":"tip","text":"Never ask the LLM to “hide secret docs.” Post-hoc prompt filtering fails on the first paraphrase."},
        changes: ["+ Okta SSO + JWT claims","+ Pre-retrieval ACL filter","+ Semantic cache"],
        metrics: {"recall":92,"piiRisk":"tokenized","costPer1k":"$1.40","p95":480},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /chat {conversation_id, question}", "  → stream: tokens + cited doc ids", "POST /feedback {answer_id, rating}", "POST /hooks/{source}: doc or ACL changed"], {"icon":"layers"}),
            "user": device(-16, 0, {"w":6,"d":6,"label":"SSO user","tags":[{"text":"Okta JWT","tone":"paper"}]}),
            "gw": block(-6, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Copilot GW","JWT + PII"],"cpu":0.42,"tags":[{"text":"groups attached","tone":"green"}]}),
            "rag": db(5, -6, {"r":1.9,"h":40,"glyph":"layers","label":"Hybrid RAG","tags":[{"text":"pre-ACL filter","tone":"green"}]}),
            "cache": block(5, 6, {"color":"yellow","glyph":"zap","s":3.6,"h":34,"label":["Sem Cache","per-group"],"tags":[{"text":"scoped key","tone":"amber"}]}),
            "llm": block(15, 0, {"color":"purple","glyph":"sparkles","s":4.2,"h":46,"label":["LLM","cited reply"],"cpu":0.48}),
          },
          links: {
            "ug": link("user", "gw", ["user","gw"], {"heads":"both","label":"HTTPS"}),
            "gr": link("gw", "rag", ["gw","rag"], {"heads":"end","label":"ACL SQL"}),
            "gc": link("gw", "cache", ["gw","cache"], {"heads":"end","style":"dashed","label":"group hit"}),
            "rl": link("rag", "llm", ["rag","llm"], {"heads":"end","label":"safe ctx"}),
            "cl": link("cache", "llm", ["cache","llm"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ug"],"kind":"req","rate":2.4,"bounce":true},
            {"route":["gr","rl"],"kind":"mine","rate":2,"tag":"ACL"},
            {"route":["gc"],"kind":"res","rate":1.1},
          ],
        },
      },
      {
        short: "Audit & evals",
        chapter: "solution",
        title: "Immutable audit trail + continuous eval harness",
        body: [
          "Log user ID, cited doc IDs, tokens, latency, and feedback into an append-only <b>WORM audit store</b> (S3 Object Lock) — answering InfoSec’s <i>“who saw what?”</i> in 2 s.",
          "Feed those logs into a weekly <b>continuous eval harness</b> checking recall, faithfulness, and zero-leak assertions on every model or prompt change.",
        ],
        callout: {"kind":"insight","text":"One pipeline serves both SOC 2 audit evidence and LLM regression evals."},
        changes: ["+ WORM citation audit log","+ Automated recall & leak evals"],
        metrics: {"recall":94,"piiRisk":"none","costPer1k":"$1.10","p95":390},
        scene: {
          entities: {
            "gw": block(-15, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Copilot GW","trace ID"]}),
            "llm": block(-5, 0, {"color":"purple","glyph":"sparkles","s":4.2,"h":46,"label":["Copilot","Citations"],"tags":[{"text":"doc IDs logged","tone":"green"}]}),
            "audit": db(6, -6, {"r":1.9,"h":40,"glyph":"scroll","label":"Audit Log","tags":[{"text":"WORM · SOC 2","tone":"green"}]}),
            "evals": block(6, 6, {"color":"green","glyph":"target","s":3.8,"h":40,"label":["Eval Suite","94% recall"],"tags":[{"text":"0 ACL leaks","tone":"green"}]}),
            "ops": device(16, 0, {"w":6,"d":6,"label":"quality dash","tags":[{"text":"CI gate","tone":"paper"}]}),
          },
          links: {
            "gl": link("gw", "llm", ["gw","llm"], {"heads":"both"}),
            "la": link("llm", "audit", ["llm","audit"], {"heads":"end","label":"immutable"}),
            "le": link("llm", "evals", ["llm","evals"], {"heads":"end","style":"dashed","label":"sample"}),
            "ae": link("audit", "evals", ["audit","evals"], {"heads":"end","style":"dashed"}),
            "eo": link("evals", "ops", ["evals","ops"], {"heads":"end","label":"score"}),
          },
          flows: [
            {"route":["gl"],"kind":"res","rate":2,"bounce":true},
            {"route":["la"],"kind":"write","rate":1.9},
            {"route":["le","eo"],"kind":"mine","rate":1.4},
          ],
        },
      },
      {
        short: "Naive V1 leak",
        chapter: "problem",
        title: "Why naive shared-index RAG blows up in week one",
        body: [
          "Dumping Slack, HR folders, and board decks into one flat vector pool lets an intern ask <i>“What is the Q4 layoff plan?”</i> and receive a summary.",
          "A shared semantic cache makes it worse — serving the CEO’s reply to the next user even after fixing RAG.",
        ],
        callout: {"kind":"warn","text":"A shared cache needs the same access checks as retrieval."},
        changes: ["~ Flat vector pool (no ACLs)","~ Unscoped cache leak"],
        metrics: {"recall":88,"piiRisk":"high leak!","costPer1k":"$6.20","p95":940},
        scene: {
          entities: {
            "user": device(-15, 0, {"w":6,"d":6,"label":"intern","tags":[{"text":"Q4 layoffs?","tone":"amber"}]}),
            "rag": db(-2, 0, {"r":2.2,"h":46,"glyph":"layers","label":"Shared Vector DB","cpu":0.78,"heat":0.85,"tags":[{"text":"no ACL filter!","tone":"red"}]}),
            "llm": block(12, -5, {"color":"orange","glyph":"sparkles","s":4.2,"h":44,"label":["LLM","leaks secret"],"cpu":0.84,"heat":0.8,"tags":[{"text":"prompt poisoned","tone":"red"}]}),
            "audit": db(12, 6, {"r":1.7,"h":32,"glyph":"eyeOff","label":"No Audit Log","tags":[{"text":"blind spot","tone":"red"}]}),
          },
          links: {
            "ur": link("user", "rag", ["user","rag"], {"heads":"end","fail":0.35,"label":"unfiltered"}),
            "rl": link("rag", "llm", ["rag","llm"], {"heads":"end","fail":0.3,"label":"board deck!"}),
            "la": link("llm", "audit", ["llm","audit"], {"heads":"end","style":"dashed","label":"dropped"}),
          },
          flows: [
            {"route":["ur","rl"],"kind":"poison","rate":2.8},
            {"route":["la"],"kind":"empty","rate":0.9},
          ],
        },
      },
      {
        short: "SCIM & sync",
        chapter: "solution",
        title: "Event-driven ingestion and permission sync",
        body: [
          "Ingest content on a slow path: chunk, embed, and upsert on each webhook. Delete removed docs.",
          "Sync permissions on a fast path, under 60 s: group changes from <b>SCIM</b>, document ACLs from each source. An ACL update takes milliseconds; re-embedding everything takes hours.",
        ],
        callout: {"kind":"insight","text":"Keep ACL updates apart from re-embedding. A permission change must not wait for a new vector."},
        changes: ["+ Webhook doc sync + tombstones","+ < 60 s permission sync worker"],
        metrics: {"recall":91,"piiRisk":"tokenized","costPer1k":"$1.30","p95":460},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (shard by tenant_id)", ["chunks PK (tenant, chunk_id): doc_id, vector,", "     text, allowed_groups, allowed_users", "docs PK (tenant, doc_id): version, acl", "audit PK (tenant, answer_id): user, doc_ids"], {"icon":"layers"}),
            "sources": db(-15, -5, {"r":1.8,"h":36,"glyph":"boxes","label":"Drive · Slack"}),
            "idp": block(-15, 6, {"color":"blue","glyph":"idCard","s":3.6,"h":38,"label":["Okta","SCIM"],"tags":[{"text":"group delta","tone":"green"}]}),
            "ingest": block(-3, -5, {"color":"purple","glyph":"workflow","s":3.8,"h":40,"label":["Chunker","Embedder"],"cpu":0.56}),
            "scim": block(-3, 6, {"color":"green","glyph":"key","s":3.8,"h":40,"label":["ACL Sync","< 60 s SLA"],"tags":[{"text":"tombstones","tone":"green"}]}),
            "q": queue(6, 0, 4, [1,0], {}),
            "rag": db(15, 0, {"r":2,"h":44,"glyph":"layers","label":"ACL Index","tags":[{"text":"live metadata","tone":"green"}]}),
          },
          links: {
            "si": link("sources", "ingest", ["sources","ingest"], {"heads":"end","label":"webhook"}),
            "is": link("idp", "scim", ["idp","scim"], {"heads":"end","label":"revoke"}),
            "iq": link("ingest", "q", ["ingest","q"], {"heads":"end"}),
            "sq": link("scim", "q", ["scim","q"], {"heads":"end","label":"priority"}),
            "qr": link("q", "rag", ["q","rag"], {"heads":"end"}),
          },
          flows: [
            {"route":["si","iq","qr"],"kind":"write","rate":2},
            {"route":["is","sq","qr"],"kind":"push","rate":1.6},
          ],
        },
      },
      {
        short: "Hybrid RAG",
        chapter: "technique",
        title: "Deep Dive #1: Hybrid RAG + RRF + reranker",
        body: [
          "Dense vectors catch concepts; BM25 nails exact IDs (<code>ERR-4091</code>). Run <b>BM25 + HNSW vectors</b> in parallel — both pre-filtered by the user’s ACL bitmap.",
          "Fuse top 50 with <b>RRF</b> and cross-encoder rerank to the sharpest 6 chunks. Fall back to metadata-partitioned scans when a user’s ACL covers &lt; 0.5% of chunks.",
        ],
        callout: {"kind":"tip","text":"Watch out for <b>over-filtering in HNSW</b>: if a user can see only 0.5% of chunks, graph traversal degrades. Keep a fallback exact/metadata-partitioned scan for tiny ACL sets."},
        changes: ["+ BM25 + HNSW parallel","+ RRF + cross-encoder rerank"],
        metrics: {"recall":95,"piiRisk":"tokenized","costPer1k":"$1.35","p95":440},
        scene: {
          entities: {
            "gw": block(-16, 0, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Copilot GW","ACL bitmap"]}),
            "bm25": db(-5, -6, {"r":1.7,"h":36,"glyph":"search","label":"BM25 Index","tags":[{"text":"exact SKUs","tone":"paper"}]}),
            "rag": db(-5, 6, {"r":1.7,"h":36,"glyph":"layers","label":"HNSW Vec","tags":[{"text":"semantics","tone":"violet"}]}),
            "rerank": block(6, 0, {"color":"purple","glyph":"listOrdered","s":4,"h":44,"label":["RRF +","Reranker"],"cpu":0.52,"tags":[{"text":"top 50 → 6","tone":"green"}]}),
            "llm": block(16, 0, {"color":"purple","glyph":"sparkles","s":3.8,"h":42,"label":["LLM","grounded"]}),
          },
          links: {
            "gb": link("gw", "bm25", ["gw","bm25"], {"heads":"end","label":"ACL"}),
            "gr": link("gw", "rag", ["gw","rag"], {"heads":"end","label":"ACL"}),
            "br": link("bm25", "rerank", ["bm25","rerank"], {"heads":"end","label":"top 25"}),
            "rr": link("rag", "rerank", ["rag","rerank"], {"heads":"end","label":"top 25"}),
            "rl": link("rerank", "llm", ["rerank","llm"], {"heads":"end","label":"top 6"}),
          },
          flows: [
            {"route":["gb","br","rl"],"kind":"mine","rate":1.8,"tag":"ACL"},
            {"route":["gr","rr","rl"],"kind":"req","rate":1.8},
          ],
        },
      },
      {
        short: "Cache & route",
        chapter: "technique",
        title: "Deep Dive #2: Safe semantic cache + model router",
        body: [
          "A <b>semantic cache</b> reuses the answer to a similar question. Cache only answers from sources with no per-user data. On a hit, check that the user can read every cited doc. Expire entries when a source or ACL changes.",
          "A small classifier sends easy questions to a cheap model.",
        ],
        callout: {"kind":"insight","text":"A similar question is not the same question, and the same group is not the same access."},
        changes: ["+ Semantic cache with access check","+ Small vs frontier router"],
        metrics: {"recall":95,"piiRisk":"tokenized","costPer1k":"$0.38","p95":320},
        scene: {
          entities: {
            "gw": block(-16, 0, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Copilot GW","group hash"]}),
            "cache": db(-5, -6, {"r":1.7,"h":34,"glyph":"zap","label":"Sem Cache","tags":[{"text":"20% hit · 20 ms","tone":"green"}]}),
            "router": block(-5, 6, {"color":"yellow","glyph":"route","s":3.8,"h":40,"label":["Model","Router"],"cpu":0.3}),
            "fast": block(8, -4, {"color":"blue","glyph":"cpu","s":3.6,"h":36,"label":["Mini LLM","70% traffic"],"tags":[{"text":"$0.15 / 1M tok","tone":"green"}]}),
            "llm": block(8, 7, {"color":"purple","glyph":"sparkles","s":4.2,"h":46,"label":["Frontier","10% complex"],"tags":[{"text":"deep synth","tone":"violet"}]}),
          },
          links: {
            "gc": link("gw", "cache", ["gw","cache"], {"heads":"both","label":"hit"}),
            "gr": link("gw", "router", ["gw","router"], {"heads":"end","label":"miss"}),
            "rf": link("router", "fast", ["router","fast"], {"heads":"end","label":"simple"}),
            "rl": link("router", "llm", ["router","llm"], {"heads":"end","label":"complex"}),
          },
          flows: [
            {"route":["gc"],"kind":"res","rate":1.5,"bounce":true},
            {"route":["gr","rf"],"kind":"req","rate":2.3},
            {"route":["gr","rl"],"kind":"heavy","rate":0.9},
          ],
        },
      },
      {
        short: "Tool sandbox",
        chapter: "technique",
        title: "MicroVM tool sandbox & human write approval",
        body: [
          "Execute generated code or untrusted connectors inside ephemeral <b>sandboxes</b> (Firecracker microVM or gVisor) with no ambient creds and strict egress.",
          "Bind tool calls to the user’s <b>delegated OAuth token</b>, validate JSON schemas, and gate state-changing writes (Jira, email) behind a human confirm card.",
        ],
        callout: {"kind":"warn","text":"Never let one autonomous step read untrusted input, access private data, <b>and</b> send externally without confirmation."},
        changes: ["+ MicroVM sandbox + OAuth broker","+ Human approval on writes"],
        metrics: {"recall":95,"piiRisk":"tokenized","costPer1k":"$0.39","p95":340},
        scene: {
          entities: {
            "llm": block(-15, 0, {"color":"purple","glyph":"sparkles","s":4,"h":44,"label":["Copilot","tool call"]}),
            "broker": block(-3, 0, {"color":"green","glyph":"lock","s":4.2,"h":46,"label":["Tool Broker","JSON schema"],"tags":[{"text":"max 5 steps","tone":"green"}]}),
            "ro": block(10, -6, {"color":"blue","glyph":"search","s":3.6,"h":36,"label":["Read Tools","Jira · CRM"],"tags":[{"text":"user OAuth","tone":"paper"}]}),
            "wr": block(10, 6, {"color":"yellow","glyph":"userCheck","s":3.6,"h":36,"label":["Write Gate","Approve?"],"tags":[{"text":"human confirm","tone":"amber"}]}),
          },
          links: {
            "lb": link("llm", "broker", ["llm","broker"], {"heads":"both","label":"typed call"}),
            "br": link("broker", "ro", ["broker","ro"], {"heads":"end","label":"auto read"}),
            "bw": link("broker", "wr", ["broker","wr"], {"heads":"end","style":"dashed","label":"pause"}),
          },
          flows: [
            {"route":["lb"],"kind":"req","rate":1.8,"bounce":true},
            {"route":["br"],"kind":"res","rate":1.6},
            {"route":["bw"],"kind":"slow","rate":0.7},
          ],
        },
      },
      {
        short: "PII & DLP",
        chapter: "solution",
        title: "PII tokenization, DLP & prompt-injection guard",
        body: [
          "Before prompts leave your VPC, an inline <b>DLP / PII redactor</b> swaps SSNs, cards, emails, and keys for reversible tokens (<code>&lt;EMAIL_1&gt;</code>) in a KMS vault.",
          "Scan retrieved chunks for indirect prompt injections and require contractual <b>ZDR</b> + regional pinning.",
        ],
        callout: {"kind":"tip","text":"Pair tokenization with contractual <b>zero data retention (ZDR)</b> endpoints and regional residency (EU vs US) so sensitive payloads never train vendor models."},
        changes: ["+ Inline PII redactor + KMS vault","+ Injection classifier"],
        metrics: {"recall":95,"piiRisk":"none","costPer1k":"$0.41","p95":360},
        scene: {
          entities: {
            "user": device(-16, 0, {"w":6,"d":6,"label":"employee","tags":[{"text":"raw SSN","tone":"amber"}]}),
            "pii": block(-5, 0, {"color":"green","glyph":"eyeOff","s":4.2,"h":46,"label":["DLP + Guard","tokenize"],"cpu":0.44,"tags":[{"text":"no raw PII out","tone":"green"}]}),
            "vault": db(-5, 9, {"r":1.6,"h":32,"glyph":"fileKey","label":"KMS Map","tags":[{"text":"TTL 60 s","tone":"paper"}]}),
            "llm": block(8, -5, {"color":"purple","glyph":"sparkles","s":4,"h":44,"label":["ZDR LLM","tokenized"]}),
            "inj": block(8, 5, {"color":"orange","glyph":"ban","s":3.6,"h":36,"label":["Blocked","Injection"],"tags":[{"text":"quarantined","tone":"red"}]}),
          },
          links: {
            "up": link("user", "pii", ["user","pii"], {"heads":"both"}),
            "pv": link("pii", "vault", ["pii","vault"], {"heads":"both","label":"map"}),
            "pl": link("pii", "llm", ["pii","llm"], {"heads":"end","label":"<SSN_1>"}),
            "pi": link("pii", "inj", ["pii","inj"], {"heads":"end","style":"dashed","label":"drop"}),
          },
          flows: [
            {"route":["up"],"kind":"req","rate":2,"bounce":true},
            {"route":["pl"],"kind":"res","rate":1.8},
            {"route":["pi"],"kind":"poison","rate":0.6},
          ],
        },
      },
      {
        short: "Fail-closed",
        chapter: "technique",
        title: "Failure recovery: fail closed on ACL, fail over on LLM",
        body: [
          "If the <b>ACL service</b> fails, <b>fail closed</b> (zero private chunks). If the primary <b>LLM</b> hits 429s or &gt; 2 s TTFT, fail over to a backup provider — or ranked keyword search links.",
        ],
        callout: {"kind":"insight","text":"Security fails <b>closed</b>; availability fails <b>gracefully</b>."},
        changes: ["+ Fail-closed ACL breaker","+ LLM failover + search mode"],
        metrics: {"recall":94,"piiRisk":"none","costPer1k":"$0.42","p95":370},
        scene: {
          entities: {
            "gw": block(-15, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Copilot GW","breaker"]}),
            "acl": block(-3, -7, {"color":"orange","glyph":"alert","s":3.6,"h":36,"label":["ACL Svc","timeout!"],"heat":0.75,"tags":[{"text":"fail CLOSED","tone":"red"}]}),
            "llm1": block(8, -4, {"color":"orange","glyph":"power","s":3.6,"h":36,"label":["LLM East","429 open"],"heat":0.8,"tags":[{"text":"tripped","tone":"red"}]}),
            "llm2": block(8, 7, {"color":"purple","glyph":"refresh","s":4,"h":42,"label":["LLM West","backup OK"],"cpu":0.62,"tags":[{"text":"auto-failover","tone":"green"}]}),
            "bm25": db(18, 1, {"r":1.6,"h":34,"glyph":"search","label":"Links Only","tags":[{"text":"degraded UX","tone":"amber"}]}),
          },
          links: {
            "ga": link("gw", "acl", ["gw","acl"], {"heads":"end","fail":0.6,"label":"0 private"}),
            "g1": link("gw", "llm1", ["gw","llm1"], {"heads":"end","fail":0.8,"style":"dashed"}),
            "g2": link("gw", "llm2", ["gw","llm2"], {"heads":"end","label":"reroute"}),
            "gb": link("gw", "bm25", ["gw","bm25"], {"heads":"end","style":"dashed","label":"fallback"}),
          },
          flows: [
            {"route":["ga"],"kind":"kill","rate":0.8},
            {"route":["g1"],"kind":"slow","rate":0.5},
            {"route":["g2"],"kind":"res","rate":2.2},
            {"route":["gb"],"kind":"ping","rate":0.9},
          ],
        },
      },
      {
        short: "Obs & cost",
        chapter: "technique",
        title: "Token budgets, tracing & drift alerts",
        body: [
          "Instrument OTel spans across gateway, ACL, hybrid search, rerank, and TTFT. Alert on dept token budgets, citation click-through drops, and weekly eval recall dips below 92%.",
        ],
        callout: {"kind":"tip","text":"Watch <b>cache hit ratio</b> and <b>citation click rate</b> together. If users stop clicking citations, your snippets are either perfect — or quietly wrong."},
        changes: ["+ Per-stage OTel spans","+ Token quotas + eval alerts"],
        metrics: {"recall":95,"piiRisk":"none","costPer1k":"$0.36","p95":340},
        scene: {
          entities: {
            "gw": block(-15, 0, {"color":"green","glyph":"activity","s":4,"h":44,"label":["OTel Spans","per stage"]}),
            "cost": block(-3, -6, {"color":"yellow","glyph":"dollar","s":3.8,"h":38,"label":["Budgeter","dept caps"],"tags":[{"text":"$0.36 / 1k","tone":"green"}]}),
            "audit": db(-3, 6, {"r":1.8,"h":36,"glyph":"scroll","label":"Feedback DB"}),
            "evals": block(8, 0, {"color":"purple","glyph":"chartLine","s":4,"h":42,"label":["Eval Monitor","faithfulness"],"tags":[{"text":"95% grounded","tone":"green"}]}),
            "ops": device(17, 0, {"w":6,"d":6,"label":"eng + CISO"}),
          },
          links: {
            "gc": link("gw", "cost", ["gw","cost"], {"heads":"end"}),
            "ga": link("gw", "audit", ["gw","audit"], {"heads":"end"}),
            "ce": link("cost", "evals", ["cost","evals"], {"heads":"end"}),
            "ae": link("audit", "evals", ["audit","evals"], {"heads":"end"}),
            "eo": link("evals", "ops", ["evals","ops"], {"heads":"end","label":"alert"}),
          },
          flows: [
            {"route":["gc","ce","eo"],"kind":"write","rate":1.6},
            {"route":["ga","ae","eo"],"kind":"res","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Production enterprise copilot blueprint",
        body: [
          "<b>Edge:</b> Okta SSO/SCIM + PII redaction. <b>Core:</b> ACL-first hybrid RAG, access-checked semantic cache, model router, microVM sandbox. <b>Trust:</b> WORM audit log, ZDR contracts, continuous evals.",
          "<b>Interview punchline:</b> permissions enforced at retrieval, PII tokenized at the gateway, tools sandboxed, every citation audited.",
        ],
        callout: {"kind":"tip","text":"Interview punchline: <b>“Permissions are enforced at retrieval, PII is tokenized at the gateway, tools run with user OAuth, and every citation is audited.”</b>"},
        metrics: {"recall":95,"piiRisk":"none","costPer1k":"$0.36","p95":340},
        scene: {
          entities: {
            "z_edge": zone(-19, -11, -9, 9, "EDGE & TRUST"),
            "z_core": zone(-9.5, 7.5, -9, 9, "ACL RAG & ROUTER"),
            "z_data": zone(10, 18.5, -9, 9, "AUDIT & SYNC"),
            "user": device(-15, -5, {"w":6,"d":6,"label":"SSO user"}),
            "gw": block(-15, 5, {"color":"green","glyph":"shield","s":3.6,"h":40,"label":["GW + DLP","JWT + PII"],"cpu":0.38}),
            "rag": db(-6, -5, {"r":1.7,"h":36,"glyph":"layers","label":"Hybrid RAG","tags":[{"text":"pre-ACL","tone":"green"}]}),
            "cache": block(-6, 5, {"color":"yellow","glyph":"zap","s":3.2,"h":30,"label":["Sem Cache","scoped"]}),
            "llm": block(4, 0, {"color":"purple","glyph":"sparkles","s":3.6,"h":42,"label":["Router","+ LLM"],"cpu":0.45}),
            "audit": db(14, -5, {"r":1.6,"h":34,"glyph":"scroll","label":"WORM Audit"}),
            "evals": block(14, 5, {"color":"purple","glyph":"target","s":3.2,"h":32,"label":["Evals","95% recall"]}),
          },
          links: {
            "ug": link("user", "gw", ["user","gw"], {"heads":"both"}),
            "gr": link("gw", "rag", ["gw","rag"], {"heads":"end"}),
            "gc": link("gw", "cache", ["gw","cache"], {"heads":"end","style":"dashed"}),
            "rl": link("rag", "llm", ["rag","llm"], {"heads":"end"}),
            "cl": link("cache", "llm", ["cache","llm"], {"heads":"end","style":"dashed"}),
            "la": link("llm", "audit", ["llm","audit"], {"heads":"end"}),
            "le": link("llm", "evals", ["llm","evals"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ug"],"kind":"req","rate":2,"bounce":true},
            {"route":["gr","rl"],"kind":"mine","rate":1.8,"tag":"ACL"},
            {"route":["gc","cl"],"kind":"res","rate":1},
            {"route":["la"],"kind":"write","rate":1.5},
            {"route":["le"],"kind":"mine","rate":0.8},
          ],
        },
      },
    ],
  },
  "design-fraud-detection": {
    id: "design-fraud-detection",
    title: "Design Real-Time Fraud Detection",
    summary: "Score card swipes in 32 ms using Kafka/Flink sliding velocity windows in Redis, hard rules + GBDT/graph ML ensembles, PCI tokenization, and chargeback loops.",
    minutes: 6,
    level: "advanced",
    metrics: ["fraudMs","errors","recall","skew"],
    legend: [["req","card swipe"],["write","velocity event"],["res","approve / block"],["mine","ML score"],["poison","fraud burst"]],
    goals: [
      {"text":"50 ms checkout budget & class-imbalance math","step":0},
      {"text":"Kafka + Flink sliding velocity windows in Redis (2 ms)","step":1},
      {"text":"Hard rules + GBDT + graph ensemble & 3-tier routing","step":6},
      {"text":"PCI tokenization & zero train/serve skew","step":8},
      {"text":"28 ms fallback, shadow mode & chargeback loop","step":9},
    ],
    steps: [
      {
        short: "50 ms budget",
        chapter: "problem",
        title: "Stop thieves without delaying real buyers",
        body: [
          "Score each card payment: approve, challenge or decline. Our budget is <b>50 ms p99</b> under spiky peaks. Only 0.2% of payments are fraud.",
          "Plan: 4 ms network + 2 ms Redis + 1 ms rules + 18 ms ML + 7 ms headroom = <b>32 ms</b>.",
        ],
        callout: {"kind":"insight","text":"Latency budget split: <b>4 ms</b> network/API + <b>2 ms</b> Redis features + <b>1 ms</b> hard rules + <b>18 ms</b> ML inference + <b>7 ms</b> log/headroom = <b>32 ms</b>."},
        metrics: {"fraudMs":420,"errors":4,"recall":61,"skew":"high drift"},
        scene: {
          entities: {
            "pos": device(-14, 0, {"w":6,"d":6,"label":"card swipe","tags":[{"text":"25k TPS peak","tone":"paper"}]}),
            "api": block(-2, 0, {"color":"blue","glyph":"shield","s":4,"h":44,"label":["Risk API","50 ms SLA"],"cpu":0.5}),
            "sql": db(10, 0, {"r":2,"h":42,"glyph":"database","label":"Order DB","cpu":0.9,"heat":0.8,"tags":[{"text":"420 ms scan","tone":"red"}]}),
            "math": panel({}, "Napkin Math (Payments)", ["Peak swipe rate: **25,000 TPS**","Hard p99 budget: **< 50 ms**","Fraud base rate: **0.2%** (1 in 500)","False-positive target: **< 0.05%**","! SQL scan (420 ms) blows SLA **8×**"], {"corner":"tr","icon":"timer"}),
          },
          links: {
            "pa": link("pos", "api", ["pos","api"], {"heads":"both","label":"auth"}),
            "as": link("api", "sql", ["api","sql"], {"heads":"both","label":"2yr history"}),
          },
          flows: [
            {"route":["pa"],"kind":"req","rate":2.4,"bounce":true},
            {"route":["as"],"kind":"slow","rate":2,"bounce":true},
          ],
        },
      },
      {
        short: "Velocity & ML",
        chapter: "solution",
        title: "Pre-compute sliding windows in Redis via Flink",
        body: [
          "Stream every swipe through <b>Kafka → Flink</b>, pushing rolling velocity counters (card, device, IP) into <b>Redis</b>.",
          "At checkout, fetch features in 2 ms and run the rules (1 ms), then ML (18 ms).",
        ],
        callout: {"kind":"tip","text":"Decouple <b>feature computation</b> (continuous background stream) from <b>decision serving</b> (tiny O(1) Redis read + in-memory scoring)."},
        changes: ["+ Kafka + Flink velocity windows","+ 2 ms Redis feature store","+ Parallel rules + ML"],
        metrics: {"fraudMs":32,"errors":0.1,"recall":88,"skew":"none"},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /risk/score {txn_id, card_token, amount,", "     merchant, device, ip}", "  → {decision, score, reasons}", "POST /risk/labels {txn_id, fraud, source}"], {"icon":"layers"}),
            "pos": device(-16, -4, {"w":6,"d":6,"label":"card swipe"}),
            "api": block(-5, -4, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Risk Scorer","32 ms p95"],"cpu":0.44,"tags":[{"text":"32 ms total","tone":"green"}]}),
            "redis": db(-5, 6, {"r":1.9,"h":36,"glyph":"zap","label":"Redis Features","cpu":0.36,"tags":[{"text":"2 ms lookup","tone":"green"}]}),
            "rules": block(8, -7, {"color":"yellow","glyph":"filter","s":3.6,"h":36,"label":["Hard Rules","1 ms"]}),
            "ml": block(8, 3, {"color":"purple","glyph":"cpu","s":3.8,"h":40,"label":["ML Model","18 ms"],"cpu":0.55}),
          },
          links: {
            "pa": link("pos", "api", ["pos","api"], {"heads":"both","label":"swipe"}),
            "ar": link("api", "redis", ["api","redis"], {"heads":"both","label":"2 ms"}),
            "au": link("api", "rules", ["api","rules"], {"heads":"end","label":"1 ms"}),
            "am": link("api", "ml", ["api","ml"], {"heads":"end","label":"18 ms"}),
          },
          flows: [
            {"route":["pa"],"kind":"req","rate":2.8,"bounce":true},
            {"route":["ar"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["au"],"kind":"res","rate":2.2},
            {"route":["am"],"kind":"mine","rate":2.2},
          ],
        },
      },
      {
        short: "Naive SQL",
        chapter: "problem",
        title: "Why synchronous SQL aggregations melt on spike day",
        body: [
          "Running <code>SELECT COUNT(*), COUNT(DISTINCT merchant_id)</code> synchronously against OLTP locks hot stolen-card pages and lets card-testing bots DoS honest revenue.",
        ],
        callout: {"kind":"warn","text":"Worst ironies in payments: a fraudster’s botnet hammering 1,000 stolen cards can DoS your OLTP database and block 100% of honest revenue."},
        changes: ["~ Heavy OLTP COUNT(*) per swipe"],
        metrics: {"fraudMs":680,"errors":18,"recall":61,"skew":"high drift"},
        scene: {
          entities: {
            "pos": crowd(-16, -9, -5, 5, 8, "buyers + bots"),
            "api": block(-2, 0, {"color":"orange","glyph":"shield","s":4,"h":44,"label":["Risk API","stalled"],"cpu":0.92,"heat":0.85,"tags":[{"text":"pool full","tone":"red"}]}),
            "sql": db(12, 0, {"r":2.2,"h":48,"glyph":"database","label":"OLTP Orders","cpu":0.99,"heat":0.95,"tags":[{"text":"LOCKED · 680 ms","tone":"red"}]}),
          },
          links: {
            "pa": link("pos", "api", ["pos","api"], {"heads":"end","fail":0.35}),
            "as": link("api", "sql", ["api","sql"], {"heads":"end","fail":0.5,"label":"scan 2yr"}),
          },
          flows: [
            {"route":["pa"],"kind":"poison","rate":4},
            {"route":["as"],"kind":"slow","rate":3.4},
          ],
        },
      },
      {
        short: "Kafka ingest",
        chapter: "solution",
        title: "Partitioned event log keyed by card_token",
        body: [
          "Publish slim immutable events to Kafka partitioned by <b><code>card_token</code></b> (never raw PAN) so rapid swipes hit one Flink task in order — edge rate-limit bots to stop hot partitions.",
        ],
        callout: {"kind":"insight","text":"Beware hot partitions: a single card testing bot firing 5,000 req/s can saturate one broker partition — add rate-limiting at the edge before Kafka."},
        changes: ["+ Kafka keyed by card_token"],
        metrics: {"fraudMs":42,"errors":0.4,"recall":82,"skew":"low"},
        scene: {
          entities: {
            "pos": device(-16, 0, {"w":6,"d":6,"label":"checkout"}),
            "api": block(-6, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Risk API","emit async"],"cpu":0.4}),
            "kafka": queue(4, 0, 5, [1,0], {"color":"#3b82f6"}),
            "flink": block(15, 0, {"color":"purple","glyph":"waves","s":4,"h":44,"label":["Flink","by card_token"],"cpu":0.48,"tags":[{"text":"in-order shard","tone":"green"}]}),
          },
          links: {
            "pa": link("pos", "api", ["pos","api"], {"heads":"both"}),
            "ak": link("api", "kafka", ["api","kafka"], {"heads":"end","label":"async pub"}),
            "kf": link("kafka", "flink", ["kafka","flink"], {"heads":"end","label":"partitioned"}),
          },
          flows: [
            {"route":["pa"],"kind":"req","rate":2.4,"bounce":true},
            {"route":["ak","kf"],"kind":"write","rate":2.8},
          ],
        },
      },
      {
        short: "Sliding win",
        chapter: "technique",
        title: "Deep Dive #1: Multi-horizon sliding velocity windows",
        body: [
          "Compute rolling <code>10 s / 60 s / 1 h / 24 h</code> counters plus geo-velocity (London → Tokyo in 20 m) using <b>event time</b> and bounded watermarks so lag never fakes bursts.",
        ],
        callout: {"kind":"tip","text":"Use <b>event time</b> (swipe timestamp), not server arrival time, so a brief network lag never compresses 10 minutes of normal shopping into one fake 10-second burst."},
        changes: ["+ Multi-horizon Flink windows","+ Impossible geo-jump check"],
        metrics: {"fraudMs":36,"errors":0.2,"recall":89,"skew":"none"},
        scene: {
          entities: {
            "kafka": queue(-15, 0, 4, [1,0], {}),
            "flink": block(-4, 0, {"color":"purple","glyph":"waves","s":4.4,"h":48,"label":["Flink Job","event-time"],"cpu":0.58,"tags":[{"text":"watermark 2s","tone":"paper"}]}),
            "w1": block(8, -9, {"color":"blue","glyph":"timer","s":3.4,"h":32,"label":["10 s / 60 s","bot burst"]}),
            "w2": block(8, 0, {"color":"yellow","glyph":"globe","s":3.4,"h":32,"label":["1 h Geo","km/h jump"]}),
            "w3": block(8, 9, {"color":"purple","glyph":"clock","s":3.4,"h":32,"label":["24 h Sum","spend ratio"]}),
            "redis": db(17, 0, {"r":1.7,"h":38,"glyph":"zap","label":"Redis"}),
          },
          links: {
            "kf": link("kafka", "flink", ["kafka","flink"], {"heads":"end"}),
            "f1": link("flink", "w1", ["flink","w1"], {"heads":"end"}),
            "f2": link("flink", "w2", ["flink","w2"], {"heads":"end"}),
            "f3": link("flink", "w3", ["flink","w3"], {"heads":"end"}),
            "r1": link("w1", "redis", ["w1","redis"], {"heads":"end"}),
            "r2": link("w2", "redis", ["w2","redis"], {"heads":"end"}),
            "r3": link("w3", "redis", ["w3","redis"], {"heads":"end"}),
          },
          flows: [
            {"route":["kf"],"kind":"write","rate":2.6},
            {"route":["f1","r1"],"kind":"write","rate":1.5},
            {"route":["f2","r2"],"kind":"mine","rate":1.5},
            {"route":["f3","r3"],"kind":"write","rate":1.5},
          ],
        },
      },
      {
        short: "Online store",
        chapter: "technique",
        title: "Compact Redis online features + TTL bounds",
        body: [
          "Pack Redis features into small 128 B records with a 24 h TTL. Flink can lag 150 ms, so the app also does an atomic <code>INCR</code> on hot counters.",
          "Use separate keys: the app key counts only swipes newer than Flink’s last update. Add the two at read time.",
        ],
        callout: {"kind":"insight","text":"Watch the subtle <b>read-after-write race</b>: if a bot swipes twice 30 ms apart, Flink may lag 150 ms. Do an atomic <code>INCR</code> directly in Redis on hot counters for instant visibility."},
        changes: ["+ Compact 128 B Redis + 24 h TTL","+ Atomic hot-counter INCR"],
        metrics: {"fraudMs":30,"errors":0.1,"recall":90,"skew":"none"},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["Redis card:{token} → counts 10s/1m/1h/24h", "Redis card:{token}:new → app INCR, TTL", "decisions PK txn_id: features, score, action", "labels PK txn_id: fraud, source, date"], {"icon":"layers"}),
            "flink": block(-15, -5, {"color":"purple","glyph":"waves","s":3.8,"h":40,"label":["Flink","writer"]}),
            "api": block(-15, 5, {"color":"green","glyph":"shield","s":3.8,"h":40,"label":["Risk API","L1 BIN cache"]}),
            "redis": db(-1, 0, {"r":2.2,"h":46,"glyph":"zap","label":"Redis Cluster","cpu":0.42,"tags":[{"text":"128 B · 24h TTL","tone":"green"}]}),
            "l1": block(12, -5, {"color":"blue","glyph":"layers","s":3.6,"h":36,"label":["Static Meta","BIN · MCC"]}),
            "lake": db(12, 6, {"r":1.8,"h":36,"glyph":"database","label":"Offline Store","tags":[{"text":"same schema","tone":"green"}]}),
          },
          links: {
            "fr": link("flink", "redis", ["flink","redis"], {"heads":"end","label":"upsert"}),
            "ar": link("api", "redis", ["api","redis"], {"heads":"both","label":"2 ms + INCR"}),
            "rl": link("redis", "l1", ["redis","l1"], {"heads":"end","style":"dashed","label":"miss"}),
            "rk": link("redis", "lake", ["redis","lake"], {"heads":"end","style":"dashed","label":"snapshot"}),
          },
          flows: [
            {"route":["fr"],"kind":"write","rate":2.2},
            {"route":["ar"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["rk"],"kind":"write","rate":1},
          ],
        },
      },
      {
        short: "Rules + ML",
        chapter: "technique",
        title: "Deep Dive #2: Fast rules + GBDT + graph ensemble",
        body: [
          "Combine <b>hard rules</b> (1 ms instant block for stolen BINs/sanctions) with an ensemble: calibrated <b>XGBoost/LightGBM</b> (~8 ms) + <b>device/card graph embedding</b> (~10 ms) catching fraud rings.",
          "Emit structured <b>reason codes</b> for disputes.",
        ],
        callout: {"kind":"tip","text":"Emit <b>reason codes</b> (e.g., <code>HIGH_GEO_VELOCITY</code>, <code>SHARED_DEVICE_RING</code>) alongside the score so support agents and chargeback disputes have crystal-clear evidence."},
        changes: ["+ 1 ms hard-rule switch","+ GBDT + graph ensemble"],
        metrics: {"fraudMs":31,"errors":0.1,"recall":92,"skew":"none"},
        scene: {
          entities: {
            "api": block(-15, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Risk Scorer","feature vec"]}),
            "rules": block(-3, -9, {"color":"yellow","glyph":"filter","s":3.6,"h":36,"label":["Rule Engine","1 ms · dynamic"],"tags":[{"text":"stolen BIN","tone":"amber"}]}),
            "gbdt": block(-3, 0, {"color":"purple","glyph":"cpu","s":3.6,"h":38,"label":["XGBoost","8 ms tabular"]}),
            "graph": block(-3, 9, {"color":"purple","glyph":"waypoints","s":3.6,"h":36,"label":["Graph Emb","10 ms rings"]}),
            "combo": block(12, 0, {"color":"green","glyph":"gauge","s":4.2,"h":46,"label":["Score Fusion","0.00 – 1.00"],"tags":[{"text":"reason codes","tone":"green"}]}),
            "pipe": panel({}, "50 ms Scoring Pipeline", [], {"corner":"tr","icon":"gauge","chart":"pipeline","stages":[{"label":"Enrich","value":"8 ms","sub":"Redis O(1)","tone":"blue"},{"label":"Rules","value":"1 ms","sub":"hard block","tone":"amber"},{"label":"GBDT","value":"8 ms","sub":"tabular","tone":"violet"},{"label":"Graph","value":"10 ms","sub":"fraud rings","tone":"orange"},{"label":"Action","value":"5 ms","sub":"3-tier EV","tone":"green"}],"note":"32 ms total p99 — 18 ms headroom inside 50 ms budget"}),
          },
          links: {
            "ar": link("api", "rules", ["api","rules"], {"heads":"end"}),
            "ag": link("api", "gbdt", ["api","gbdt"], {"heads":"end"}),
            "ap": link("api", "graph", ["api","graph"], {"heads":"end"}),
            "rc": link("rules", "combo", ["rules","combo"], {"heads":"end"}),
            "gc": link("gbdt", "combo", ["gbdt","combo"], {"heads":"end"}),
            "pc": link("graph", "combo", ["graph","combo"], {"heads":"end"}),
          },
          flows: [
            {"route":["ar","rc"],"kind":"req","rate":2},
            {"route":["ag","gc"],"kind":"mine","rate":2},
            {"route":["ap","pc"],"kind":"mine","rate":1.6},
          ],
        },
      },
      {
        short: "3-tier action",
        chapter: "solution",
        title: "Approve, challenge, or decline by expected loss",
        body: [
          "Compare <b>expected loss</b> (score × amount) with a limit, for example $50. Below it, approve. Above it, ask for a second check (3DS or a one-time code). Decline very high scores.",
          "0.2 × $5 = $1: approve. 0.2 × $4,000 = $800: challenge.",
        ],
        callout: {"kind":"insight","text":"A score alone is not enough. Weigh it by the money at risk."},
        changes: ["+ 3-tier expected-loss router"],
        metrics: {"fraudMs":32,"errors":0.1,"recall":93,"skew":"none"},
        scene: {
          entities: {
            "combo": block(-13, 0, {"color":"green","glyph":"gauge","s":4.2,"h":46,"label":["Score Fusion","EV threshold"]}),
            "ok": block(2, -9, {"color":"green","glyph":"check","s":3.6,"h":34,"label":["Approve","score < 0.30"],"tags":[{"text":"96.5% traffic","tone":"green"}]}),
            "mfa": block(2, 0, {"color":"yellow","glyph":"smartphone","s":3.6,"h":36,"label":["3DS / MFA","0.30 – 0.80"],"tags":[{"text":"2.8% step-up","tone":"amber"}]}),
            "deny": block(2, 9, {"color":"orange","glyph":"ban","s":3.6,"h":34,"label":["Decline","score > 0.80"],"tags":[{"text":"0.7% blocked","tone":"red"}]}),
            "pos": device(15, 0, {"w":6,"d":6,"label":"POS / web"}),
          },
          links: {
            "co": link("combo", "ok", ["combo","ok"], {"heads":"end"}),
            "cm": link("combo", "mfa", ["combo","mfa"], {"heads":"end"}),
            "cd": link("combo", "deny", ["combo","deny"], {"heads":"end"}),
            "op": link("ok", "pos", ["ok","pos"], {"heads":"end"}),
            "mp": link("mfa", "pos", ["mfa","pos"], {"heads":"end"}),
            "dp": link("deny", "pos", ["deny","pos"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["co","op"],"kind":"res","rate":2.8},
            {"route":["cm","mp"],"kind":"slow","rate":0.9},
            {"route":["cd","dp"],"kind":"poison","rate":0.45},
          ],
        },
      },
      {
        short: "PCI & skew",
        chapter: "solution",
        title: "Zero train/serve skew + PCI-DSS tokenization",
        body: [
          "An isolated PCI vault swaps the raw card number (PAN) for a <b>card_token</b> before Kafka, Redis or logs. Never use a plain hash: card numbers are easy to guess. Use a keyed hash (HMAC) at least.",
          "Define features once and log them as they were at swipe time.",
        ],
        callout: {"kind":"warn","text":"Never join “current” features back onto historical swipes during training."},
        changes: ["+ PCI PAN tokenizer vault","+ Shared feature defs + point-in-time logs"],
        metrics: {"fraudMs":32,"errors":0.1,"recall":93,"skew":"zero"},
        scene: {
          entities: {
            "pos": device(-16, 0, {"w":6,"d":6,"label":"raw PAN"}),
            "vault": block(-6, 0, {"color":"green","glyph":"fileKey","s":4,"h":44,"label":["PCI Vault","tokenize PAN"],"tags":[{"text":"card_token only","tone":"green"}]}),
            "defs": block(5, -6, {"color":"purple","glyph":"code","s":3.8,"h":38,"label":["Feature Spec","single source"],"tags":[{"text":"zero skew","tone":"green"}]}),
            "redis": db(5, 6, {"r":1.7,"h":34,"glyph":"zap","label":"Online Redis"}),
            "lake": db(15, 0, {"r":1.9,"h":40,"glyph":"database","label":"Point-in-Time","tags":[{"text":"exact snapshot","tone":"green"}]}),
          },
          links: {
            "pv": link("pos", "vault", ["pos","vault"], {"heads":"end","label":"TLS"}),
            "vr": link("vault", "redis", ["vault","redis"], {"heads":"end","label":"token"}),
            "dr": link("defs", "redis", ["defs","redis"], {"heads":"end","style":"dashed","label":"Flink"}),
            "dl": link("defs", "lake", ["defs","lake"], {"heads":"end","style":"dashed","label":"Spark"}),
            "rl": link("redis", "lake", ["redis","lake"], {"heads":"end","label":"log vec"}),
          },
          flows: [
            {"route":["pv","vr","rl"],"kind":"write","rate":2},
            {"route":["dr"],"kind":"mine","rate":1},
            {"route":["dl"],"kind":"mine","rate":1},
          ],
        },
      },
      {
        short: "Fallback",
        chapter: "technique",
        title: "Graceful degradation & shadow-mode deploys",
        body: [
          "Enforce a <b>28 ms ML timeout</b> falling back to local hard rules + cached velocity caps. Roll out new models in <b>shadow mode</b> against 100% live traffic before blocking real buyers.",
        ],
        callout: {"kind":"tip","text":"Choose <b>fail-open vs fail-closed</b> per merchant risk tier: fail-open (with hard $ caps) for trusted grocery chains; fail-closed/3DS for crypto or gift cards."},
        changes: ["+ 28 ms ML timeout fallback","+ Shadow-mode deploys"],
        metrics: {"fraudMs":29,"errors":0.05,"recall":93,"skew":"zero"},
        scene: {
          entities: {
            "api": block(-14, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Risk Scorer","28 ms cap"]}),
            "ml": block(-1, -6, {"color":"orange","glyph":"cpu","s":3.6,"h":36,"label":["ML v3","timeout!"],"heat":0.75,"tags":[{"text":"timeout","tone":"red"}]}),
            "rules": block(-1, 5, {"color":"yellow","glyph":"filter","s":3.8,"h":38,"label":["Local Rules","always up"],"tags":[{"text":"1 ms fallback","tone":"green"}]}),
            "shadow": block(12, -5, {"color":"purple","glyph":"flask","s":3.6,"h":36,"label":["Shadow v4","0% blast"],"tags":[{"text":"async eval","tone":"violet"}]}),
            "pos": device(12, 6, {"w":6,"d":6,"label":"checkout OK"}),
          },
          links: {
            "am": link("api", "ml", ["api","ml"], {"heads":"end","fail":0.65,"style":"dashed"}),
            "ar": link("api", "rules", ["api","rules"], {"heads":"end","label":"fallback"}),
            "rp": link("rules", "pos", ["rules","pos"], {"heads":"end","label":"fast OK"}),
            "as": link("api", "shadow", ["api","shadow"], {"heads":"end","style":"dashed","label":"mirror"}),
          },
          flows: [
            {"route":["am"],"kind":"slow","rate":0.7},
            {"route":["ar","rp"],"kind":"res","rate":2.6},
            {"route":["as"],"kind":"mine","rate":1.1},
          ],
        },
      },
      {
        short: "Feedback loop",
        chapter: "technique",
        title: "Chargebacks & analysts train tomorrow’s model",
        body: [
          "Bank chargebacks arrive <b>30–90 days late</b>. Join delayed labels onto Training Lake snapshots, route borderline swipes (0.45–0.65) to analysts, and keep a 0.1% control sample to curb selection bias.",
        ],
        callout: {"kind":"insight","text":"Watch out for <b>selection bias</b>: you never observe whether a declined swipe was truly fraudulent! Hold back a tiny 0.1% random control or review sample to keep models honest."},
        changes: ["+ Chargeback backfill join","+ Analyst review queue"],
        metrics: {"fraudMs":32,"errors":0.1,"recall":94,"skew":"zero"},
        scene: {
          entities: {
            "api": block(-15, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Risk Decision","logged"]}),
            "q": queue(-5, 0, 4, [1,0], {}),
            "lake": db(5, -6, {"r":1.9,"h":40,"glyph":"database","label":"Training Lake","tags":[{"text":"chargebacks","tone":"paper"}]}),
            "ops": device(5, 6, {"w":6,"d":6,"label":"fraud analyst","tags":[{"text":"fast labels","tone":"amber"}]}),
            "retrain": block(15, 0, {"color":"purple","glyph":"refresh","s":3.8,"h":40,"label":["Weekly Train","94% recall"],"tags":[{"text":"PSI monitor","tone":"green"}]}),
          },
          links: {
            "aq": link("api", "q", ["api","q"], {"heads":"end"}),
            "ql": link("q", "lake", ["q","lake"], {"heads":"end","label":"all decisions"}),
            "qo": link("q", "ops", ["q","ops"], {"heads":"end","style":"dashed","label":"borderline"}),
            "ol": link("ops", "lake", ["ops","lake"], {"heads":"end","style":"dashed","label":"label"}),
            "lr": link("lake", "retrain", ["lake","retrain"], {"heads":"end","label":"train"}),
          },
          flows: [
            {"route":["aq","ql","lr"],"kind":"write","rate":2.2},
            {"route":["qo","ol"],"kind":"req","rate":0.9},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "End-to-end 32 ms fraud detection platform",
        body: [
          "<b>Hot path (32 ms):</b> PCI vault → 2 ms Redis velocity → hard rules + GBDT/graph → 3-tier action. <b>Warm/cold:</b> Kafka/Flink updates Redis; chargebacks train shadow-tested retrains.",
          "Track feature drift (PSI, how far inputs moved) and false-positive 3DS rates — <b>rules stop today’s fire; ML handles next month’s variants.</b>",
        ],
        callout: {"kind":"insight","text":"Interview punchline: <b>“Compute velocity continuously in the background with Flink, read O(1) from Redis at checkout, degrade to local rules, and close the loop with chargebacks.”</b>"},
        metrics: {"fraudMs":32,"errors":0.1,"recall":94,"skew":"zero"},
        scene: {
          entities: {
            "z_hot": zone(-20, 8, -9, 9, "32 MS HOT PATH"),
            "z_async": zone(10, 19, -9, 9, "STREAM & LEARN"),
            "pos": device(-16, -5, {"w":6,"d":6,"label":"swipe"}),
            "vault": block(-16, 5, {"color":"green","glyph":"fileKey","s":3.3,"h":34,"label":["PCI Vault","hash"]}),
            "api": block(-6, -5, {"color":"green","glyph":"shield","s":3.6,"h":40,"label":["Risk Scorer","32 ms"],"cpu":0.42}),
            "redis": db(-6, 5, {"r":1.6,"h":34,"glyph":"zap","label":"Redis 2 ms"}),
            "ml": block(4, 0, {"color":"purple","glyph":"cpu","s":3.5,"h":38,"label":["Rules + ML","3-tier"],"cpu":0.5}),
            "flink": block(14, -5, {"color":"purple","glyph":"waves","s":3.5,"h":38,"label":["Kafka+Flink","windows"]}),
            "lake": db(14, 5, {"r":1.6,"h":34,"glyph":"database","label":"Lake+Ops"}),
          },
          links: {
            "pv": link("pos", "vault", ["pos","vault"], {"heads":"end"}),
            "va": link("vault", "api", ["vault","api"], {"heads":"end"}),
            "ar": link("api", "redis", ["api","redis"], {"heads":"both"}),
            "am": link("api", "ml", ["api","ml"], {"heads":"end"}),
            "af": link("api", "flink", ["api","flink"], {"heads":"end","label":"async"}),
            "fr": link("flink", "redis", ["flink","redis"], {"heads":"end","style":"dashed"}),
            "fl": link("flink", "lake", ["flink","lake"], {"heads":"end"}),
          },
          flows: [
            {"route":["pv","va","am"],"kind":"req","rate":2.2},
            {"route":["ar"],"kind":"ping","rate":2.2,"bounce":true},
            {"route":["af","fl"],"kind":"write","rate":1.6},
            {"route":["fr"],"kind":"push","rate":1.2},
          ],
        },
      },
    ],
  },
  "design-ticket-booking": {
    id: "design-ticket-booking",
    title: "Design Flash-Sale Ticketing",
    summary: "Handle 500k fans fighting 10k stadium seats at 10:00 AM — CDN waiting room, lottery HMAC passes, atomic Redis Lua holds, bot defense, and zero oversells.",
    minutes: 6,
    level: "intermediate",
    metrics: ["doubleBook","p95","dbLoad","errors"],
    legend: [["req","fan request"],["slow","waiting room"],["write","seat hold"],["res","QR ticket"],["poison","stampede / bot"]],
    goals: [
      {"text":"Virtual waiting room smooths 500k → 2k/min","step":1},
      {"text":"Postgres UNIQUE(event_id, seat_id) guarantees zero oversells","step":2},
      {"text":"Atomic Redis Lua seat holds + 10-min TTL","step":5},
      {"text":"Idempotent checkout & late-payment reconciliation","step":8},
      {"text":"Bot defense & adaptive admission throttling","step":7},
    ],
    steps: [
      {
        short: "Stampede",
        chapter: "problem",
        title: "500k fans hit Seat #A12 at the exact same second",
        body: [
          "Stadium drops leap <b>0 → 500k fans</b> at 10:00:00 AM — a <b>50:1 contention spike</b>. Fans browse, hold up to 4 seats for 10 min, and pay. Targets: hold answer < 200 ms, <b>zero oversold seats</b>, bots blocked.",
        ],
        callout: {"kind":"insight","text":"Ratio of pain: <b>500k browsers fighting 10k seats = 50:1 contention</b>. Your system must shed 99% of pressure at the edge."},
        metrics: {"doubleBook":"oversold!","p95":9800,"dbLoad":100,"errors":74},
        scene: {
          entities: {
            "fans": crowd(-16, -9, -6, 6, 12, "500k fans"),
            "db": db(6, 0, {"r":2.2,"h":48,"glyph":"database","label":"Seat DB","cpu":1,"heat":0.95,"tags":[{"text":"LOCKED UP","tone":"red"}]}),
            "math": panel({}, "Flash-Sale Napkin Math", ["Concurrent fans: **500,000**","Stadium capacity: **10,000 seats**","10:00 AM burst: **200,000 req/s**","Seat hold window: **10 min TTL**","! Oversell tolerance: **STRICTLY 0**"], {"corner":"tr","icon":"ticket"}),
          },
          links: {
            "fd": link("fans", "db", ["fans","db"], {"heads":"end","fail":0.5,"label":"200k req/s"}),
          },
          flows: [
            {"route":["fd"],"kind":"poison","rate":5.5},
          ],
        },
      },
      {
        short: "Waiting room",
        chapter: "solution",
        title: "Hold the crowd at the edge, admit a steady stream",
        body: [
          "Park 500k tabs on a static CDN <b>virtual waiting room</b>, admitting <b>2,000 shoppers/min</b> via signed tokens.",
          "Seat clicks grab a <b>10-min Redis hold</b>, keeping Postgres calm at 42% CPU.",
        ],
        callout: {"kind":"tip","text":"Decouple <b>arrival rate</b> (500k at once) from <b>checkout concurrency</b> (2k/min). A waiting room is literally a human-friendly shock absorber."},
        changes: ["+ CDN virtual waiting room","+ 10-min Redis hold TTL"],
        metrics: {"doubleBook":"0","p95":140,"dbLoad":42,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Queue Math", ["500,000 waiting ÷ 2,000/min = **250 min**", "10,000 seats ÷ 2,000/min ≥ 5 min to sell", "500k tabs ÷ 10 s polls = **50,000 req/s** (CDN)", "# Stop admission when sold out"], {"icon":"sigma"}),
            "fans": crowd(-17, -11, -5, 5, 10, "500k waiting"),
            "room": block(-4, 0, {"color":"yellow","glyph":"hourglass","s":4.2,"h":46,"label":["Waiting","Room"],"cpu":0.35,"tags":[{"text":"admit 2k/min","tone":"green"}]}),
            "hold": db(6, -6, {"r":1.8,"h":38,"glyph":"lock","label":"Redis Hold","tags":[{"text":"10 min TTL","tone":"green"}]}),
            "pay": block(15, 4, {"color":"green","glyph":"creditCard","s":3.8,"h":40,"label":["Idempotent","Checkout"],"cpu":0.4}),
          },
          links: {
            "fr": link("fans", "room", ["fans","room"], {"heads":"end","label":"static CDN"}),
            "rh": link("room", "hold", ["room","hold"], {"heads":"end","label":"signed pass"}),
            "hp": link("hold", "pay", ["hold","pay"], {"heads":"end","label":"held seat"}),
          },
          flows: [
            {"route":["fr"],"kind":"slow","rate":3.2},
            {"route":["rh","hp"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Unique seat",
        chapter: "solution",
        title: "Postgres UNIQUE constraint seals the deal",
        body: [
          "Redis holds optimize speed and expiry — never financial truth. Enforce <code>UNIQUE(event_id, seat_id)</code> inside the Postgres commit so double-selling is impossible even during cache failover.",
        ],
        callout: {"kind":"insight","text":"Two layers of defense: <b>Redis gives speed & fairness; Postgres UNIQUE gives unbreakable correctness.</b>"},
        changes: ["+ UNIQUE(event_id, seat_id)"],
        metrics: {"doubleBook":"0","p95":120,"dbLoad":38,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["tickets PK ticket_id: event, seat, user", "  UNIQUE (event_id, seat_id)", "orders PK hold_id: user, amount, state", "Redis HOLD:{event:section}:seat, TTL 600 s"], {"icon":"layers"}),
            "pay": block(-13, 0, {"color":"green","glyph":"creditCard","s":4,"h":44,"label":["Checkout","Paid"]}),
            "db": db(0, 0, {"r":2.1,"h":46,"glyph":"ticket","label":"Tickets DB","cpu":0.38,"tags":[{"text":"UNIQUE seat","tone":"green"}]}),
            "fan": device(13, 0, {"w":6,"d":6,"label":"QR ticket","tags":[{"text":"0 oversells","tone":"green"}]}),
          },
          links: {
            "pd": link("pay", "db", ["pay","db"], {"heads":"end","label":"INSERT txn"}),
            "df": link("db", "fan", ["db","fan"], {"heads":"end","label":"confirmed"}),
          },
          flows: [
            {"route":["pd","df"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Naive lockup",
        chapter: "problem",
        title: "Why naive FOR UPDATE checkouts implode",
        body: [
          "Naive <code>SELECT ... FOR UPDATE</code> locks rows across human card-entry think time — exhausting DB pools in 2 s and triggering 504 retry storms.",
        ],
        callout: {"kind":"warn","text":"Never hold a <b>database row lock</b> across human think-time (entering a card). Locks last milliseconds, never 10 minutes."},
        changes: ["~ Row lock pile-up + retries"],
        metrics: {"doubleBook":"race risk","p95":8900,"dbLoad":99,"errors":68},
        scene: {
          entities: {
            "fans": crowd(-16, -10, -5, 5, 10, "50k clicking"),
            "api": block(-3, 0, {"color":"orange","glyph":"server","s":4,"h":44,"label":["Booking API","pool full"],"cpu":0.94,"heat":0.85}),
            "db": db(11, 0, {"r":2.2,"h":46,"glyph":"database","label":"Seat DB","cpu":0.99,"heat":0.92,"tags":[{"text":"FOR UPDATE jam","tone":"red"}]}),
          },
          links: {
            "fa": link("fans", "api", ["fans","api"], {"heads":"end","fail":0.4}),
            "ad": link("api", "db", ["api","db"], {"heads":"end","fail":0.5,"label":"lock wait"}),
          },
          flows: [
            {"route":["fa"],"kind":"poison","rate":4.5},
            {"route":["ad"],"kind":"slow","rate":3.5},
          ],
        },
      },
      {
        short: "Edge tokens",
        chapter: "technique",
        title: "Deep Dive #1: Lottery queue + HMAC admission passes",
        body: [
          "Shuffle pre-drop arrivals into a fair <b>randomized lottery</b> (latecomers join FIFO), minting stateless <b>HMAC admission cookies</b> verified in microseconds. Serve queue polling from CDN JSON/jittered SSE.",
        ],
        callout: {"kind":"tip","text":"Serve queue position polling from <b>CDN-cached JSON</b> or jittered SSE so 500k waiting tabs never hammer your origin."},
        changes: ["+ Pre-drop lottery shuffle","+ Stateless HMAC cookies"],
        metrics: {"doubleBook":"0","p95":160,"dbLoad":40,"errors":0.1},
        scene: {
          entities: {
            "fans": crowd(-17, -11, -5, 5, 10, "waiting lobby"),
            "room": block(-4, -5, {"color":"yellow","glyph":"listOrdered","s":4,"h":42,"label":["Lottery Queue","random #"],"tags":[{"text":"fair drop","tone":"green"}]}),
            "cdn": block(-4, 6, {"color":"blue","glyph":"globe","s":3.6,"h":34,"label":["Edge CDN","status JSON"]}),
            "gw": block(9, 0, {"color":"green","glyph":"key","s":4,"h":44,"label":["API Gateway","verify HMAC"],"cpu":0.34,"tags":[{"text":"2k/min pass","tone":"green"}]}),
          },
          links: {
            "fr": link("fans", "room", ["fans","room"], {"heads":"end","label":"join"}),
            "fc": link("fans", "cdn", ["fans","cdn"], {"heads":"end","style":"dashed","label":"poll #pos"}),
            "rg": link("room", "gw", ["room","gw"], {"heads":"end","label":"signed token"}),
          },
          flows: [
            {"route":["fr"],"kind":"slow","rate":2.5},
            {"route":["fc"],"kind":"ping","rate":2.2},
            {"route":["rg"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Lua seat hold",
        chapter: "technique",
        title: "Deep Dive #2: Atomic Redis Lua seat hold + TTL",
        body: [
          "A short Redis Lua script checks that the seat is free and sets <code>HOLD:{event:section}:seat</code> with <code>EX 600</code>, in one atomic step. The {braces} keep a section on one shard.",
          "A conditional database update also works. Redis keeps this burst off Postgres.",
        ],
        callout: {"kind":"insight","text":"Hash-tag keys by event or section (e.g., <code>{sec_A}:seat_12</code>) in Redis Cluster so multi-seat group holds stay on one shard and remain atomic."},
        changes: ["+ Atomic Lua seat hold","+ Self-expiring 600 s TTL"],
        metrics: {"doubleBook":"0","p95":130,"dbLoad":39,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["GET /queue/{token} → position", "GET /events/{id}/seats → seat map (CDN)", "POST /events/{id}/holds {seats} → hold_id", "POST /holds/{id}/pay + Idempotency-Key"], {"icon":"layers"}),
            "gw": block(-15, 0, {"color":"green","glyph":"server","s":3.8,"h":42,"label":["Booking API","click #A12"]}),
            "hold": db(-1, 0, {"r":2.1,"h":46,"glyph":"lock","label":"Redis Lua","cpu":0.41,"tags":[{"text":"atomic SET NX EX","tone":"green"}]}),
            "win": block(12, -5, {"color":"green","glyph":"check","s":3.6,"h":36,"label":["User A Wins","held 10 min"]}),
            "lose": block(12, 6, {"color":"yellow","glyph":"undo","s":3.6,"h":34,"label":["User B","pick another"]}),
          },
          links: {
            "gh": link("gw", "hold", ["gw","hold"], {"heads":"end","label":"hold req"}),
            "hw": link("hold", "win", ["hold","win"], {"heads":"end","label":"OK"}),
            "hl": link("hold", "lose", ["hold","lose"], {"heads":"end","style":"dashed","label":"taken"}),
          },
          flows: [
            {"route":["gh"],"kind":"write","rate":2.6,"tag":"HOLD"},
            {"route":["hw"],"kind":"res","rate":1.5},
            {"route":["hl"],"kind":"empty","rate":1.2},
          ],
        },
      },
      {
        short: "Hot seat map",
        chapter: "technique",
        title: "Split hot reads (CDN map) from writes (Redis)",
        body: [
          "Browsing outnumbers clicks <b>50:1</b>. Snapshot held/sold seat bitmasks every <b>1 s</b> to CDN JSON so map panning never touches Postgres or Redis.",
        ],
        callout: {"kind":"tip","text":"Eventual consistency of 1 second on the visual seat map is totally fine — the <b>atomic Lua hold</b> resolves the rare clash cleanly."},
        changes: ["+ 1 s CDN seat-map snapshot"],
        metrics: {"doubleBook":"0","p95":115,"dbLoad":34,"errors":0.05},
        scene: {
          entities: {
            "fans": crowd(-16, -10, -5, 5, 8, "admitted fans"),
            "cdn": block(-2, -6, {"color":"blue","glyph":"map","s":3.8,"h":38,"label":["CDN Seat Map","1 s snapshot"],"tags":[{"text":"98% read hit","tone":"green"}]}),
            "hold": db(-2, 6, {"r":1.9,"h":40,"glyph":"lock","label":"Redis Hold","cpu":0.35}),
            "snap": block(12, 0, {"color":"purple","glyph":"refresh","s":3.6,"h":36,"label":["Map Builder","bitmask"],"tags":[{"text":"every 1 s","tone":"paper"}]}),
          },
          links: {
            "fc": link("fans", "cdn", ["fans","cdn"], {"heads":"both","label":"50× browse"}),
            "fh": link("fans", "hold", ["fans","hold"], {"heads":"end","label":"1× click"}),
            "hs": link("hold", "snap", ["hold","snap"], {"heads":"end","style":"dashed"}),
            "sc": link("snap", "cdn", ["snap","cdn"], {"heads":"end","label":"push"}),
          },
          flows: [
            {"route":["fc"],"kind":"res","rate":3,"bounce":true},
            {"route":["fh"],"kind":"write","rate":0.9},
            {"route":["hs","sc"],"kind":"push","rate":1.2},
          ],
        },
      },
      {
        short: "Bot defense",
        chapter: "solution",
        title: "Edge bot defense stops scalper fleets",
        body: [
          "Block scalper bots <b>before</b> lottery assignment: verified accounts/phones, invisible edge challenges, ASN velocity limits, and a cap of <b>4 tickets per card/account</b>.",
        ],
        callout: {"kind":"warn","text":"Block bots <b>before</b> assigning lottery tokens — once a bot holds a valid queue pass, it behaves just like a paying fan."},
        changes: ["+ Edge bot challenge","+ 4-seat purchase cap"],
        metrics: {"doubleBook":"0","p95":120,"dbLoad":35,"errors":0.05},
        scene: {
          entities: {
            "bots": crowd(-16, -10, -7, -1, 6, "scalper bots"),
            "fans": crowd(-16, -10, 2, 8, 6, "real fans"),
            "waf": block(-2, 0, {"color":"green","glyph":"fingerprint","s":4.2,"h":46,"label":["Edge WAF","bot shield"],"cpu":0.36,"tags":[{"text":"max 4 / card","tone":"green"}]}),
            "ban": block(11, -6, {"color":"orange","glyph":"ban","s":3.5,"h":34,"label":["Tarpit / Drop","403 blocked"],"tags":[{"text":"bots halted","tone":"red"}]}),
            "room": block(11, 5, {"color":"yellow","glyph":"hourglass","s":3.8,"h":40,"label":["Waiting","Room"],"tags":[{"text":"verified humans","tone":"green"}]}),
          },
          links: {
            "bw": link("bots", "waf", ["bots","waf"], {"heads":"end"}),
            "fw": link("fans", "waf", ["fans","waf"], {"heads":"end"}),
            "wb": link("waf", "ban", ["waf","ban"], {"heads":"end","style":"dashed","label":"bad score"}),
            "wr": link("waf", "room", ["waf","room"], {"heads":"end","label":"pass"}),
          },
          flows: [
            {"route":["bw","wb"],"kind":"poison","rate":1.8},
            {"route":["fw","wr"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Idem pay",
        chapter: "solution",
        title: "Idempotent checkout & atomic order commit",
        body: [
          "Charge outside the DB transaction with an <code>Idempotency-Key</code> tied to <code>hold_id</code>. On success, one fast Postgres txn verifies hold ownership, inserts <code>UNIQUE(event_id, seat_id)</code>, writes QR email to outbox, and frees the hold.",
        ],
        callout: {"kind":"insight","text":"Never call Stripe inside an open Postgres transaction. Charge outside the txn with an idempotency key, then record the receipt in a fast 10 ms commit."},
        changes: ["+ Idempotency-Key on PSP","+ Outbox for QR delivery"],
        metrics: {"doubleBook":"0","p95":125,"dbLoad":36,"errors":0},
        scene: {
          entities: {
            "pay": block(-15, 0, {"color":"green","glyph":"creditCard","s":4,"h":44,"label":["Checkout","idem key"]}),
            "psp": block(-3, -6, {"color":"purple","glyph":"dollar","s":3.6,"h":36,"label":["Stripe / PSP","auth once"]}),
            "db": db(-3, 6, {"r":1.9,"h":42,"glyph":"ticket","label":"Tickets DB","tags":[{"text":"UNIQUE + outbox","tone":"green"}]}),
            "mail": block(12, 0, {"color":"blue","glyph":"mail","s":3.8,"h":38,"label":["QR Issuer","async email"],"tags":[{"text":"signed JWT QR","tone":"paper"}]}),
            "seq": panel({}, "Hold → Pay → Confirm", [], {"corner":"tr","icon":"ticket","chart":"seq","actors":["Fan","Redis Lua","Pay API","Tickets DB"],"messages":[{"from":0,"to":1,"label":"SET NX EX 600","tone":"amber"},{"from":1,"to":0,"label":"hold_id OK","tone":"green","dashed":true},{"from":0,"to":2,"label":"pay + idem_key","tone":"blue"},{"from":2,"to":3,"label":"UNIQUE commit","tone":"green"},{"from":3,"to":0,"label":"QR ticket","tone":"violet","dashed":true}]}),
          },
          links: {
            "pp": link("pay", "psp", ["pay","psp"], {"heads":"both","label":"idem_key"}),
            "pd": link("pay", "db", ["pay","db"], {"heads":"end","label":"10 ms txn"}),
            "dm": link("db", "mail", ["db","mail"], {"heads":"end","label":"outbox"}),
          },
          flows: [
            {"route":["pp"],"kind":"req","rate":1.8,"bounce":true,"tag":"HOLD"},
            {"route":["pd","dm"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Late pay",
        chapter: "technique",
        title: "Failure recovery: late payments after TTL expiry",
        body: [
          "If payment succeeds just after the hold expired, allow a 60 s grace time. If another buyer has the seat, refund.",
          "Better: authorize (reserve the money), commit the seat, then capture (take it). A lost seat then needs no refund.",
        ],
        callout: {"kind":"tip","text":"Automatic refund + honest apology beats double-selling a seat two strangers fight over at the stadium gate."},
        changes: ["+ 60 s grace buffer","+ Auto-refund on conflict"],
        metrics: {"doubleBook":"0","p95":125,"dbLoad":36,"errors":0},
        scene: {
          entities: {
            "psp": block(-15, 0, {"color":"purple","glyph":"clock","s":3.8,"h":40,"label":["Late Webhook","10:15 paid"],"tags":[{"text":"after TTL","tone":"amber"}]}),
            "db": db(-2, 0, {"r":2,"h":44,"glyph":"ticket","label":"Tickets DB","tags":[{"text":"UNIQUE clash!","tone":"red"}]}),
            "q": queue(8, -5, 3, [1,0], {"color":"#e5534b"}),
            "refund": block(15, 5, {"color":"green","glyph":"undo","s":3.8,"h":38,"label":["Auto-Refund","instant email"],"tags":[{"text":"0 ghost charges","tone":"green"}]}),
          },
          links: {
            "pd": link("psp", "db", ["psp","db"], {"heads":"end","label":"try commit"}),
            "dq": link("db", "q", ["db","q"], {"heads":"end","style":"dashed","label":"conflict"}),
            "qr": link("q", "refund", ["q","refund"], {"heads":"end","label":"compensate"}),
          },
          flows: [
            {"route":["pd"],"kind":"slow","rate":1},
            {"route":["dq","qr"],"kind":"write","rate":1},
          ],
        },
      },
      {
        short: "Auto-throttle",
        chapter: "technique",
        title: "Observability & adaptive admission control",
        body: [
          "Feed live DB lock waits, Redis p95, hold-to-paid conversion %, and PSP lag into an <b>adaptive admission controller</b> that dials entry 2,000/min ↔ 800/min dynamically.",
        ],
        callout: {"kind":"insight","text":"Watch the <b>hold-to-paid conversion %</b>: a sudden drop signals either a broken payment page or a bot wave squatting on seats without buying."},
        changes: ["+ Adaptive admission throttle"],
        metrics: {"doubleBook":"0","p95":118,"dbLoad":38,"errors":0},
        scene: {
          entities: {
            "room": block(-15, 0, {"color":"yellow","glyph":"hourglass","s":4,"h":44,"label":["Waiting Room","adaptive rate"],"tags":[{"text":"dynamic cap","tone":"green"}]}),
            "db": db(-2, -5, {"r":1.8,"h":38,"glyph":"database","label":"Tickets DB","cpu":0.38}),
            "ctrl": block(10, 0, {"color":"purple","glyph":"gauge","s":4,"h":42,"label":["Ops Control","auto-throttle"],"tags":[{"text":"p95 < 150 ms","tone":"green"}]}),
            "ui": device(10, 9, {"w":6,"d":6,"label":"live war-room"}),
          },
          links: {
            "rd": link("room", "db", ["room","db"], {"heads":"end","label":"steady flow"}),
            "dc": link("db", "ctrl", ["db","ctrl"], {"heads":"end","label":"lock ms"}),
            "cr": link("ctrl", "room", ["ctrl","room"], {"heads":"end","style":"dashed","label":"tune rate"}),
            "cu": link("ctrl", "ui", ["ctrl","ui"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["rd"],"kind":"res","rate":2},
            {"route":["dc","cr"],"kind":"ping","rate":1.4},
            {"route":["cu"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Flash-sale ticketing blueprint: zero oversells",
        body: [
          "Absorb at the edge WAF + <b>CDN waiting room</b>, browse from 1 s CDN maps, hold via <b>atomic Redis Lua</b>, commit idempotently with <b>Postgres UNIQUE</b>, and <b>shard by <code>event_id</code></b> (no 2PC!).",
        ],
        callout: {"kind":"insight","text":"Interview punchline: <b>“Absorb at the edge, browse from CDN, hold in Redis Lua, seal with Postgres UNIQUE, and shard per event.”</b>"},
        metrics: {"doubleBook":"0","p95":118,"dbLoad":38,"errors":0},
        scene: {
          entities: {
            "z_edge": zone(-18, -8, -8, 8, "EDGE ABSORB"),
            "z_book": zone(-6, 20, -9, 9, "HOLD & COMMIT"),
            "fans": crowd(-16, -10, -5, 1, 8, "500k fans"),
            "room": block(-13, 5, {"color":"yellow","glyph":"hourglass","s":3.4,"h":36,"label":["WAF + Room","HMAC pass"]}),
            "cdn": block(-2, -5, {"color":"blue","glyph":"map","s":3.4,"h":34,"label":["CDN Map","1 s cache"]}),
            "hold": db(-2, 5, {"r":1.6,"h":34,"glyph":"lock","label":"Redis Lua","tags":[{"text":"10 m TTL","tone":"green"}]}),
            "pay": block(8, 0, {"color":"green","glyph":"creditCard","s":3.6,"h":38,"label":["Idem Pay","+ outbox"]}),
            "db": db(17, 0, {"r":1.8,"h":42,"glyph":"ticket","label":"Tickets DB","cpu":0.38,"tags":[{"text":"UNIQUE ✓","tone":"green"}]}),
          },
          links: {
            "fr": link("fans", "room", ["fans","room"], {"heads":"end"}),
            "rc": link("room", "cdn", ["room","cdn"], {"heads":"end","style":"dashed"}),
            "rh": link("room", "hold", ["room","hold"], {"heads":"end"}),
            "hp": link("hold", "pay", ["hold","pay"], {"heads":"end"}),
            "pd": link("pay", "db", ["pay","db"], {"heads":"end"}),
          },
          flows: [
            {"route":["fr"],"kind":"slow","rate":2.6},
            {"route":["rc"],"kind":"res","rate":2},
            {"route":["rh","hp","pd"],"kind":"write","rate":1.8,"tag":"HOLD"},
          ],
        },
      },
    ],
  },
  "design-observability-platform": {
    id: "design-observability-platform",
    title: "Design a Metrics & Log Pipeline",
    summary: "Ingest 40 TB/day of metrics, logs, and traces — tame cardinality with HyperLogLog & Count-Min Sketch, tail-sample errors, and tier hot SSD to cold S3 Parquet.",
    minutes: 6,
    level: "advanced",
    metrics: ["cardinality","p95","cost","errors"],
    legend: [["telemetry","OTel signal"],["write","tiered batch"],["res","query / alert"],["poison","cardinality bomb"],["slow","backpressure"]],
    goals: [
      {"text":"Cardinality bombs (user_id) OOM Prometheus","step":0},
      {"text":"OTel Collectors, Kafka topics & tail-based sampling","step":4},
      {"text":"HyperLogLog (cardinality) & Count-Min Sketch (heavy hitters)","step":5},
      {"text":"TSDB vs ClickHouse + S3 Parquet tiering","step":7},
      {"text":"PII scrubbing, dead-man switch & SLO burn alerts","step":9},
    ],
    steps: [
      {
        short: "Label bomb",
        chapter: "problem",
        title: "Putting user_id in a metric tag OOMs Prometheus",
        body: [
          "Every unique metric-label tuple allocates memory. Tagging <code>user_id</code> or <code>request_id</code> explodes 100 series into <b>100M series</b> — OOMing Prometheus right during an outage.",
        ],
        callout: {"kind":"warn","text":"Keep <b>bounded labels</b> (<code>route</code>, <code>status</code>, <code>region</code>) in metrics; IDs belong in logs and traces."},
        metrics: {"cardinality":"100M (OOM!)","p95":4200,"cost":84000,"errors":32},
        scene: {
          entities: {
            "svc": crowd(-15, -9, -5, 5, 8, "500 microservices"),
            "tsdb": db(6, 0, {"r":2.2,"h":48,"glyph":"activity","label":"Metrics DB","cpu":0.99,"heat":0.92,"tags":[{"text":"100M series OOM","tone":"red"}]}),
          },
          links: {
            "st": link("svc", "tsdb", ["svc","tsdb"], {"heads":"end","fail":0.4,"label":"user_id tag!"}),
          },
          flows: [
            {"route":["st"],"kind":"poison","rate":5},
          ],
        },
      },
      {
        short: "Sample & tier",
        chapter: "solution",
        title: "Keep metrics low-cardinality, tail-sample traces",
        body: [
          "OTel (OpenTelemetry) Collectors limit metric labels and <b>tail-sample</b> traces: keep all errors and slow ones, and 2% of the rest.",
          "Late spans, a full buffer or a crashed sampler can still lose a trace.",
        ],
        callout: {"kind":"tip","text":"Tail sampling cuts trace cost a lot, because you decide after you see the whole request."},
        changes: ["+ OTel Collector","+ Tail sampling (100% errors)","+ 7 d SSD → 1 yr S3 Parquet"],
        metrics: {"cardinality":"bounded 100k","p95":180,"cost":16000,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Storage Math", ["Logs 18 TB + kept traces ~1 TB = 19 TB/day", "Hot: 19 TB × 7 days ≈ **133 TB**", "Cold: 19 TB × 365 ÷ 15 ≈ **460 TB/year**"], {"icon":"sigma"}),
            "svc": crowd(-16, -10, -5, 5, 8, "500 services"),
            "otel": block(-2, 0, {"color":"green","glyph":"filter","s":4.2,"h":46,"label":["OTel","Collector"],"cpu":0.45,"tags":[{"text":"drop 98% ok","tone":"green"}]}),
            "hot": db(12, -6, {"r":1.8,"h":38,"glyph":"zap","label":"Hot SSD (7d)","tags":[{"text":"p95 180 ms","tone":"green"}]}),
            "cold": db(12, 6, {"r":1.8,"h":38,"glyph":"box","label":"Cold S3 (1yr)","tags":[{"text":"15× Parquet","tone":"paper"}]}),
          },
          links: {
            "so": link("svc", "otel", ["svc","otel"], {"heads":"end","label":"OTLP gRPC"}),
            "oh": link("otel", "hot", ["otel","hot"], {"heads":"end","label":"100% err"}),
            "oc": link("otel", "cold", ["otel","cold"], {"heads":"end","style":"dashed","label":"tier down"}),
          },
          flows: [
            {"route":["so"],"kind":"req","rate":3.6},
            {"route":["oh"],"kind":"res","rate":1.8},
            {"route":["oc"],"kind":"write","rate":1},
          ],
        },
      },
      {
        short: "Requirements",
        chapter: "setup",
        title: "Napkin math for 40 TB/day of telemetry",
        body: [
          "Accept metrics, logs and traces from 500 services, then query and alert. Targets: alert in < 30 s, and never drop ERROR logs.",
          "About 40 TB a day. Metrics detect, traces locate, logs explain.",
        ],
        callout: {"kind":"insight","text":"Three signals, three jobs: <b>metrics detect</b> something is broken, <b>traces localize</b> which service slowed down, and <b>logs explain</b> why."},
        metrics: {"cardinality":"bounded 100k","p95":190,"cost":18000,"errors":0.2},
        scene: {
          entities: {
            "svc": crowd(-16, -10, -5, 5, 8, "500 services"),
            "otel": block(-2, 0, {"color":"blue","glyph":"flow","s":4,"h":44,"label":["OTel Edge","40 TB/day"]}),
            "math": panel({}, "Telemetry Napkin Math", ["Spans: **2M spans/s** (~20 TB/day)","Logs: **1M lines/s** (~18 TB/day)","Metrics: **100k active series**","Alert SLO: **< 30 s** fire latency","= Storage goal: **10× cheaper** via S3"], {"corner":"tr","icon":"activity"}),
          },
          links: {
            "so": link("svc", "otel", ["svc","otel"], {"heads":"end","label":"3M events/s"}),
          },
          flows: [
            {"route":["so"],"kind":"write","rate":3.2},
          ],
        },
      },
      {
        short: "Naive spike",
        chapter: "problem",
        title: "Deploy storms drop alerts right during outages",
        body: [
          "Without buffering, bad-deploy log storms spike 10× and crush TSDB/Elasticsearch — blinding on-call dashboards precisely when incidents start.",
        ],
        callout: {"kind":"warn","text":"Observability must be <b>more resilient than the apps it watches</b>. Never let telemetry backpressure slow down customer checkout."},
        changes: ["~ Direct unbuffered writes"],
        metrics: {"cardinality":"spike OOM","p95":5100,"cost":84000,"errors":41},
        scene: {
          entities: {
            "svc": crowd(-16, -10, -5, 5, 8, "error storm"),
            "tsdb": db(6, -5, {"r":2,"h":42,"glyph":"activity","label":"TSDB","cpu":0.98,"heat":0.9,"tags":[{"text":"dropped 41%","tone":"red"}]}),
            "logs": db(6, 6, {"r":2,"h":42,"glyph":"scroll","label":"Log Index","cpu":0.96,"heat":0.88,"tags":[{"text":"GC pause","tone":"red"}]}),
          },
          links: {
            "st": link("svc", "tsdb", ["svc","tsdb"], {"heads":"end","fail":0.4}),
            "sl": link("svc", "logs", ["svc","logs"], {"heads":"end","fail":0.45}),
          },
          flows: [
            {"route":["st"],"kind":"poison","rate":3.4},
            {"route":["sl"],"kind":"slow","rate":3.4},
          ],
        },
      },
      {
        short: "Kafka buffer",
        chapter: "solution",
        title: "OTel Collector + partitioned Kafka shock absorber",
        body: [
          "Stateless <b>OTel Collectors</b> validate, batch, zstd-compress, and write to three isolated Kafka topics (<code>metrics</code>, <code>logs</code>, <code>traces</code>) so noisy debug logs never starve P0 alerts.",
        ],
        callout: {"kind":"tip","text":"Always isolate <b>critical metrics</b> onto their own queue and consumer pool — noisy logs should never starve paging alerts."},
        changes: ["+ Zstd OTel batching","+ Isolated Kafka topics"],
        metrics: {"cardinality":"bounded 100k","p95":220,"cost":22000,"errors":0.2},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /v1/metrics, /v1/traces, /v1/logs (OTLP)", "GET /query?expr=&from=&to=", "PUT /alerts/{id} {expr, for, route}"], {"icon":"layers"}),
            "svc": crowd(-17, -11, -5, 5, 8, "500 services"),
            "otel": block(-5, 0, {"color":"green","glyph":"boxes","s":4,"h":44,"label":["OTel Pool","batch + zstd"],"cpu":0.46}),
            "qm": queue(6, -9, 4, [1,0], {"color":"#22c55e"}),
            "qt": queue(6, 0, 4, [1,0], {"color":"#6366f1"}),
            "ql": queue(6, 9, 4, [1,0], {"color":"#f59e0b"}),
            "hot": db(16, 0, {"r":1.9,"h":42,"glyph":"database","label":"Ingest Fleet","tags":[{"text":"no drops","tone":"green"}]}),
          },
          links: {
            "so": link("svc", "otel", ["svc","otel"], {"heads":"end","label":"OTLP"}),
            "om": link("otel", "qm", ["otel","qm"], {"heads":"end","label":"metrics"}),
            "ot": link("otel", "qt", ["otel","qt"], {"heads":"end","label":"traces"}),
            "ol": link("otel", "ql", ["otel","ql"], {"heads":"end","label":"logs"}),
            "mh": link("qm", "hot", ["qm","hot"], {"heads":"end"}),
            "th": link("qt", "hot", ["qt","hot"], {"heads":"end"}),
            "lh": link("ql", "hot", ["ql","hot"], {"heads":"end"}),
          },
          flows: [
            {"route":["so"],"kind":"req","rate":3},
            {"route":["om","mh"],"kind":"res","rate":1.6},
            {"route":["ot","th"],"kind":"mine","rate":1.6},
            {"route":["ol","lh"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Label quotas",
        chapter: "technique",
        title: "Cardinality guards: HyperLogLog & Count-Min Sketch",
        body: [
          "Track distinct counts (unique users/series) in tiny fixed RAM with <span class=\"term\">HyperLogLog (HLL)</span> (~12 KB for ~1% error across billions!). Catch runaway heavy-hitter label values or top noisy tenants in O(1) space using a <span class=\"term\">Count-Min Sketch (CMS)</span>.",
          "Enforce per-service label allowlists/quotas, folding over-quota values into <code>other</code> — and attach <b>trace exemplars</b> to jump from a p99 spike straight to one sample trace.",
        ],
        callout: {"kind":"insight","text":"<b>HLL</b> answers “how many distinct?”; <b>CMS</b> answers “which keys dominate?” — both in kilobytes of RAM."},
        changes: ["+ HLL cardinality + CMS heavy hitters","+ Label allowlist + exemplars"],
        metrics: {"cardinality":"bounded 100k","p95":190,"cost":18000,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["metric PK (series_id, ts): value", "span PK (trace_id, span_id): parent, time", "log partition (team_id, day): ts, trace_id, text"], {"icon":"layers"}),
            "otel": block(-15, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Cardinality","Enforcer"],"tags":[{"text":"allowlist","tone":"green"}]}),
            "drop": block(-2, -7, {"color":"orange","glyph":"ban","s":3.5,"h":34,"label":["Strip Tag","user_id!"],"tags":[{"text":"team notified","tone":"red"}]}),
            "tsdb": db(-2, 5, {"r":1.9,"h":40,"glyph":"activity","label":"TSDB","cpu":0.36,"tags":[{"text":"100k safe","tone":"green"}]}),
            "ex": block(12, 0, {"color":"purple","glyph":"waypoints","s":3.8,"h":40,"label":["Exemplars","→ trace_id"],"tags":[{"text":"1-click jump","tone":"violet"}]}),
          },
          links: {
            "od": link("otel", "drop", ["otel","drop"], {"heads":"end","style":"dashed","label":"over quota"}),
            "ot": link("otel", "tsdb", ["otel","tsdb"], {"heads":"end","label":"clean tags"}),
            "te": link("tsdb", "ex", ["tsdb","ex"], {"heads":"end","label":"bucket link"}),
          },
          flows: [
            {"route":["od"],"kind":"poison","rate":0.8},
            {"route":["ot","te"],"kind":"res","rate":2.2,"tag":"HLL"},
          ],
        },
      },
      {
        short: "Tail sampling",
        chapter: "technique",
        title: "Deep Dive #2: Trace-ID routed tail-based sampling",
        body: [
          "Head sampling discards 98% of downstream DB errors blindly. Consistent-hash spans by <code>trace_id</code> to one tail sampler buffering 30 s, keeping <b>100% of 5xx and p99 traces</b> + 2% baseline.",
        ],
        callout: {"kind":"tip","text":"Watch the RAM math: 2M spans/s × 30 s buffer = 60M spans in flight. Shard across a horizontal ring of stateless-disk tail samplers keyed by <code>hash(trace_id)</code>."},
        changes: ["+ trace_id consistent hash","+ 30 s tail-sampling buffer"],
        metrics: {"cardinality":"bounded 100k","p95":170,"cost":13500,"errors":0.1},
        scene: {
          entities: {
            "qt": queue(-16, 0, 4, [1,0], {}),
            "lb": block(-6, 0, {"color":"purple","glyph":"balancer","s":4,"h":44,"label":["Hash LB","by trace_id"],"tags":[{"text":"sticky trace","tone":"green"}]}),
            "s1": block(5, -6, {"color":"purple","glyph":"filter","s":3.6,"h":36,"label":["Sampler #1","30 s buf"],"cpu":0.54}),
            "s2": block(5, 6, {"color":"purple","glyph":"filter","s":3.6,"h":36,"label":["Sampler #2","30 s buf"],"cpu":0.5}),
            "hot": db(15, 0, {"r":1.9,"h":42,"glyph":"zap","label":"Trace Store","tags":[{"text":"100% err kept","tone":"green"}]}),
          },
          links: {
            "ql": link("qt", "lb", ["qt","lb"], {"heads":"end"}),
            "l1": link("lb", "s1", ["lb","s1"], {"heads":"end"}),
            "l2": link("lb", "s2", ["lb","s2"], {"heads":"end"}),
            "h1": link("s1", "hot", ["s1","hot"], {"heads":"end","label":"err + 2% ok"}),
            "h2": link("s2", "hot", ["s2","hot"], {"heads":"end"}),
          },
          flows: [
            {"route":["ql"],"kind":"mine","rate":2.8},
            {"route":["l1","h1"],"kind":"res","rate":1.3},
            {"route":["l2","h2"],"kind":"write","rate":1.3},
          ],
        },
      },
      {
        short: "Storage tiers",
        chapter: "technique",
        title: "Right storage engine per signal + S3 Parquet",
        body: [
          "Match engine to pillar: <b>TSDB / Mimir</b> (Gorilla compression) for metrics, <b>ClickHouse / S3 Parquet</b> for logs & traces. Lifecycle rules tier 7 d SSD → 1 yr zstd Parquet queried via Trino/Athena.",
        ],
        callout: {"kind":"insight","text":"Biggest cost unlock in modern observability: <b>columnar compression + object storage (S3)</b> replaces RAM-hungry full-text indexes for 90% of log searches."},
        changes: ["+ Purpose-built TSDB + columnar store","+ 7 d SSD → S3 Parquet"],
        metrics: {"cardinality":"bounded 100k","p95":140,"cost":9800,"errors":0.05},
        scene: {
          entities: {
            "otel": block(-15, 0, {"color":"green","glyph":"split","s":4,"h":44,"label":["Ingest","Router"]}),
            "tsdb": db(-1, -7, {"r":1.8,"h":36,"glyph":"activity","label":"TSDB (Mimir)","tags":[{"text":"Gorilla 1.3 B/pt","tone":"green"}]}),
            "hot": db(-1, 5, {"r":1.8,"h":38,"glyph":"zap","label":"Hot SSD (7d)","tags":[{"text":"ClickHouse","tone":"amber"}]}),
            "cold": db(13, 0, {"r":2.1,"h":44,"glyph":"box","label":"S3 Parquet","tags":[{"text":"15× smaller · 1yr","tone":"green"}]}),
            "pipe": panel({}, "Hot → Warm → Cold Tiers", [], {"corner":"tr","icon":"layers","chart":"pipeline","stages":[{"label":"Ingest","value":"OTel","sub":"zstd batch","tone":"blue"},{"label":"Hot","value":"7 d","sub":"SSD / fast","tone":"amber"},{"label":"Warm","value":"30 d","sub":"columnar","tone":"violet"},{"label":"Cold","value":"1 yr","sub":"S3 Parquet","tone":"green"}]}),
          },
          links: {
            "ot": link("otel", "tsdb", ["otel","tsdb"], {"heads":"end"}),
            "oh": link("otel", "hot", ["otel","hot"], {"heads":"end"}),
            "hc": link("hot", "cold", ["hot","cold"], {"heads":"end","style":"dashed","label":"age > 7d"}),
            "tc": link("tsdb", "cold", ["tsdb","cold"], {"heads":"end","style":"dashed","label":"blocks"}),
          },
          flows: [
            {"route":["ot"],"kind":"res","rate":2,"tag":"HLL"},
            {"route":["oh","hc"],"kind":"write","rate":1.8},
            {"route":["tc"],"kind":"write","rate":0.8},
          ],
        },
      },
      {
        short: "PII & tenants",
        chapter: "solution",
        title: "Scrub PII at ingest + per-team chargeback",
        body: [
          "Scrub <code>Authorization</code> headers, cookies, and emails inline inside OTel Collectors before Kafka or disk. Tag <code>team_id</code> for RBAC isolation, quotas, and cost chargeback.",
        ],
        callout: {"kind":"warn","text":"One leaked bearer token in a searchable log platform is equivalent to posting it in a company-wide Slack channel — scrub before writing!"},
        changes: ["+ Inline PII/secret scrubber","+ Per-team RBAC & chargeback"],
        metrics: {"cardinality":"bounded 100k","p95":140,"cost":9500,"errors":0.05},
        scene: {
          entities: {
            "svc": crowd(-16, -10, -5, 5, 6, "multi-team"),
            "otel": block(-3, 0, {"color":"green","glyph":"eyeOff","s":4.2,"h":46,"label":["OTel Scrub","redact + tag"],"tags":[{"text":"no secrets stored","tone":"green"}]}),
            "rbac": block(10, -6, {"color":"purple","glyph":"lock","s":3.6,"h":36,"label":["Tenant RBAC","team isolation"]}),
            "cost": block(10, 6, {"color":"yellow","glyph":"dollar","s":3.6,"h":36,"label":["Chargeback","$/GB per team"],"tags":[{"text":"stops bloat","tone":"green"}]}),
          },
          links: {
            "so": link("svc", "otel", ["svc","otel"], {"heads":"end"}),
            "or": link("otel", "rbac", ["otel","rbac"], {"heads":"end"}),
            "oc": link("otel", "cost", ["otel","cost"], {"heads":"end"}),
          },
          flows: [
            {"route":["so"],"kind":"req","rate":2.2},
            {"route":["or"],"kind":"res","rate":1.5},
            {"route":["oc"],"kind":"write","rate":1.5},
          ],
        },
      },
      {
        short: "Meta-alerts",
        chapter: "technique",
        title: "Failure recovery: dead-man switch & load shedding",
        body: [
          "Watch the monitor with an out-of-band <b>dead-man switch</b> (pages if heartbeat stops 3 m). Under outage disk pressure, shed <code>DEBUG/INFO</code> logs first while keeping 100% of <code>ERROR</code> and P0 metrics.",
        ],
        callout: {"kind":"tip","text":"Never deploy your alerting engine in the same Kubernetes cluster or cloud region as the apps it pages about."},
        changes: ["+ Out-of-band dead-man switch","+ Priority load shedding"],
        metrics: {"cardinality":"bounded 100k","p95":135,"cost":9200,"errors":0},
        scene: {
          entities: {
            "otel": block(-14, 0, {"color":"green","glyph":"siren","s":4.2,"h":46,"label":["Load Shedder","P0 priority"],"tags":[{"text":"drop DEBUG first","tone":"amber"}]}),
            "dbg": block(-1, -7, {"color":"slab","glyph":"ban","s":3.4,"h":32,"label":["DEBUG Logs","shed safely"]}),
            "p0": db(-1, 5, {"r":1.9,"h":40,"glyph":"heartPulse","label":"P0 Alerts","tags":[{"text":"100% kept","tone":"green"}]}),
            "dms": block(13, 0, {"color":"orange","glyph":"radio","s":3.8,"h":40,"label":["Dead-Man","out-of-band"],"tags":[{"text":"separate region","tone":"green"}]}),
          },
          links: {
            "od": link("otel", "dbg", ["otel","dbg"], {"heads":"end","style":"dashed","label":"shed"}),
            "op": link("otel", "p0", ["otel","p0"], {"heads":"end","label":"guaranteed"}),
            "pd": link("p0", "dms", ["p0","dms"], {"heads":"end","label":"ping 30 s"}),
          },
          flows: [
            {"route":["od"],"kind":"empty","rate":0.7},
            {"route":["op","pd"],"kind":"ping","rate":2},
          ],
        },
      },
      {
        short: "SLO alerts",
        chapter: "technique",
        title: "Recording rules & multi-window SLO burn alerts",
        body: [
          "Pre-compute heavy 30-day rollups with <b>recording rules</b> (&lt; 120 ms dashboards). Alert on multi-window <b>SLO burn rates</b> (14× fast page vs 2× slow ticket).",
        ],
        callout: {"kind":"insight","text":"Fast burn (14×) pages immediately at 3 AM; slow burn (2×) creates a daytime ticket. Sleep improves and incidents close faster."},
        changes: ["+ Recording rules","+ Multi-window burn alerts"],
        metrics: {"cardinality":"bounded 100k","p95":120,"cost":9200,"errors":0},
        scene: {
          entities: {
            "hot": db(-13, -5, {"r":1.8,"h":38,"glyph":"zap","label":"Hot TSDB/Trace"}),
            "cold": db(-13, 6, {"r":1.8,"h":38,"glyph":"box","label":"S3 Parquet"}),
            "rules": block(0, -5, {"color":"purple","glyph":"timer","s":3.8,"h":38,"label":["Recording","SLO burn"],"tags":[{"text":"14× fast page","tone":"green"}]}),
            "ui": device(13, 0, {"w":6,"d":6,"label":"Grafana + alerts","tags":[{"text":"120 ms load","tone":"green"}]}),
          },
          links: {
            "hr": link("hot", "rules", ["hot","rules"], {"heads":"end"}),
            "ru": link("rules", "ui", ["rules","ui"], {"heads":"end","label":"alert + dash"}),
            "cu": link("cold", "ui", ["cold","ui"], {"heads":"both","style":"dashed","label":"audit query"}),
          },
          flows: [
            {"route":["hr","ru"],"kind":"res","rate":2.2},
            {"route":["cu"],"kind":"write","rate":0.7},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Production observability pipeline recap",
        body: [
          "OTel Collectors scrub PII, bound cardinality with <b>HLL & Count-Min Sketch</b>, and isolate Kafka topics. <b>Tail-sample</b> errors, tier 7 d SSD to 1 yr <b>S3 Parquet</b>, and guard alerts with a dead-man switch.",
          "OTel keeps storage swappable without touching 500 services.",
        ],
        callout: {"kind":"insight","text":"Interview punchline: <b>“Bound metric cardinality, buffer in Kafka, tail-sample errors, tier hot SSD to cold S3 Parquet, and monitor the monitor.”</b>"},
        metrics: {"cardinality":"bounded 100k","p95":120,"cost":9200,"errors":0},
        scene: {
          entities: {
            "z_ing": zone(-18, -5, -8, 8, "INGEST & GUARD"),
            "z_sto": zone(-3, 22, -8, 8, "TIER & ALERT"),
            "svc": crowd(-16, -10, -5, 1, 6, "500 svcs"),
            "otel": block(-12, 5, {"color":"green","glyph":"filter","s":3.5,"h":38,"label":["OTel Scrub","quotas"],"cpu":0.42}),
            "kafka": queue(-1, -4, 4, [1,0], {"color":"#3b82f6"}),
            "samp": block(-1, 5, {"color":"purple","glyph":"waypoints","s":3.4,"h":36,"label":["Tail Sample","100% err"]}),
            "hot": db(9, -4, {"r":1.6,"h":34,"glyph":"zap","label":"Hot SSD 7d"}),
            "cold": db(9, 5, {"r":1.6,"h":34,"glyph":"box","label":"S3 Parquet"}),
            "ui": device(19, 0, {"w":6,"d":6,"label":"Grafana/SLO"}),
          },
          links: {
            "so": link("svc", "otel", ["svc","otel"], {"heads":"end"}),
            "ok": link("otel", "kafka", ["otel","kafka"], {"heads":"end"}),
            "os": link("otel", "samp", ["otel","samp"], {"heads":"end"}),
            "kh": link("kafka", "hot", ["kafka","hot"], {"heads":"end"}),
            "sh": link("samp", "hot", ["samp","hot"], {"heads":"end"}),
            "hc": link("hot", "cold", ["hot","cold"], {"heads":"end","style":"dashed"}),
            "hu": link("hot", "ui", ["hot","ui"], {"heads":"both"}),
          },
          flows: [
            {"route":["so","ok","kh"],"kind":"write","rate":2.2,"tag":"HLL"},
            {"route":["os","sh","hu"],"kind":"res","rate":1.8},
            {"route":["hc"],"kind":"write","rate":0.8},
          ],
        },
      },
    ],
  },
  "design-customer-sync-hub": {
    id: "design-customer-sync-hub",
    title: "Design a B2B Integration Hub",
    summary: "Connect 100 customer CRMs/ERPs via one 4-method Connector SDK, fair-share queues, raw S3 archive, schema-drift quarantine, KMS OAuth vault, and 1-click DLQ replay.",
    minutes: 6,
    level: "advanced",
    metrics: ["forkCount","schemaDrift","syncLag","deliveryRate"],
    legend: [["req","external CRM"],["write","canonical row"],["res","synced / UI"],["poison","DLQ / 429"],["msg","webhook event"]],
    goals: [
      {"text":"Unified 4-method Connector SDK replaces 100 scripts","step":1},
      {"text":"Customer Sync Health UI & 1-click DLQ replay","step":2},
      {"text":"Fair-share scheduler & webhook priority lanes","step":4},
      {"text":"Immutable raw archive absorbs schema drift","step":5},
      {"text":"KMS OAuth vault, HMAC webhooks & idempotent replay","step":8},
    ],
    steps: [
      {
        short: "100 scripts",
        chapter: "problem",
        title: "A hundred fragile point-to-point cron scripts",
        body: [
          "Sync each customer’s CRM and ERP records into your app: live changes in under 5 s, backfills, and self-serve retries.",
          "One script per customer becomes 100 different copies that fail at 2 AM. The hard part is variety, not request rate.",
        ],
        callout: {"kind":"warn","text":"Hidden scaling killer isn’t raw QPS — it’s <b>tenant entropy</b>: 100 custom fields, 100 OAuth expiries, and 100 upstream rate limits."},
        metrics: {"forkCount":"100 scripts","schemaDrift":"breaks weekly","syncLag":"hours","deliveryRate":86},
        scene: {
          entities: {
            "crm": crowd(-16, -10, -5, 5, 8, "100 CRMs/ERPs"),
            "hub": block(-1, 0, {"color":"orange","glyph":"unplug","s":4.4,"h":48,"label":["Spaghetti","Cron Scripts"],"cpu":0.82,"heat":0.85,"tags":[{"text":"100 forks!","tone":"red"}]}),
            "app": db(12, 0, {"r":1.9,"h":40,"glyph":"database","label":"App DB"}),
            "math": panel({}, "Integration Hub Scope", ["Tenants: **100+ enterprise orgs**","Sources: Salesforce · HubSpot · SAP","Burst: **5,000 rows/s** on backfill","Webhook freshness: **< 5 s** lag","! Target: **99.9%** on time, no lost records"], {"corner":"tr","icon":"puzzle"}),
          },
          links: {
            "ch": link("crm", "hub", ["crm","hub"], {"heads":"end","fail":0.3,"label":"no retries"}),
            "ha": link("hub", "app", ["hub","app"], {"heads":"end","label":"breaks"}),
          },
          flows: [
            {"route":["ch","ha"],"kind":"poison","rate":3},
          ],
        },
      },
      {
        short: "Connector SDK",
        chapter: "solution",
        title: "One SDK, canonical schema, fair-share queue",
        body: [
          "Collapse 100 scripts into <b>one Connector SDK</b> with 4 methods: <code>auth</code>, <code>fetch_page</code>, <code>map_to_canonical</code>, <code>handle_webhook</code>. Shared runtime owns cursors, retries, rate limits, and logs.",
          "Persist unmodified payloads in a <b>Raw S3 Archive</b> first for refetch-free replays.",
        ],
        callout: {"kind":"tip","text":"Rule of thumb: <b>make the weird customer-specific logic a small pure mapping function, never a forked worker repo.</b>"},
        changes: ["+ 4-method Connector SDK","+ Fair-share scheduler","+ Raw S3 archive"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.7},
        scene: {
          entities: {
            "crm": crowd(-16, -10, -5, 5, 8, "100 connectors"),
            "sdk": block(-2, 0, {"color":"green","glyph":"puzzle","s":4.4,"h":48,"label":["Connector","SDK + ACL"],"cpu":0.42,"tags":[{"text":"rate + cursor","tone":"green"}]}),
            "raw": db(11, -6, {"r":1.8,"h":38,"glyph":"box","label":"Raw Archive","tags":[{"text":"immutable JSON","tone":"paper"}]}),
            "core": db(11, 6, {"r":1.9,"h":40,"glyph":"database","label":"Canonical DB","tags":[{"text":"versioned","tone":"green"}]}),
          },
          links: {
            "cs": link("crm", "sdk", ["crm","sdk"], {"heads":"end","label":"OAuth + HMAC"}),
            "sr": link("sdk", "raw", ["sdk","raw"], {"heads":"end","label":"raw first"}),
            "sc": link("sdk", "core", ["sdk","core"], {"heads":"end","label":"mapped"}),
          },
          flows: [
            {"route":["cs"],"kind":"req","rate":3},
            {"route":["sr"],"kind":"write","rate":1.7},
            {"route":["sc"],"kind":"res","rate":2.5},
          ],
        },
      },
      {
        short: "Self-serve UI",
        chapter: "solution",
        title: "Sync Health Dashboard & 1-click DLQ replay",
        body: [
          "A Sync Health page shows the last sync, rows processed, schema warnings, and errors in the dead-letter queue (DLQ).",
          "A <b>Retry Failed Rows</b> button lets the customer fix and resend without a support ticket.",
        ],
        callout: {"kind":"insight","text":"A dead-letter queue that nobody can see is just a slow trash can."},
        changes: ["+ Sync Health UI","+ 1-click DLQ replay"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /webhooks/{tenant}/{source} → 200", "GET /tenants/{id}/sync → last run, errors", "POST /tenants/{id}/dlq/{row}/replay"], {"icon":"layers"}),
            "sdk": block(-14, 0, {"color":"green","glyph":"puzzle","s":4,"h":44,"label":["Sync Engine","1 core"]}),
            "core": db(-1, -6, {"r":1.8,"h":38,"glyph":"database","label":"Canonical DB"}),
            "dlq": queue(-1, 6, 3, [1,0], {"color":"#e5534b"}),
            "ui": device(13, 0, {"w":6,"d":6,"label":"customer sync UI","tags":[{"text":"1-click replay","tone":"green"}]}),
          },
          links: {
            "sc": link("sdk", "core", ["sdk","core"], {"heads":"end","label":"99.9% OK"}),
            "sd": link("sdk", "dlq", ["sdk","dlq"], {"heads":"end","style":"dashed","label":"bad row"}),
            "cu": link("core", "ui", ["core","ui"], {"heads":"end","label":"health"}),
            "du": link("dlq", "ui", ["dlq","ui"], {"heads":"both","label":"replay"}),
          },
          flows: [
            {"route":["sc","cu"],"kind":"res","rate":2.5},
            {"route":["sd","du"],"kind":"poison","rate":0.6},
          ],
        },
      },
      {
        short: "Noisy tenant",
        chapter: "problem",
        title: "One 500k-row backfill starves 99 other tenants",
        body: [
          "One enterprise’s 500k-row backfill inside a shared FIFO queue starves 99 tenants for 6 h — and blasts their Salesforce API into <b>429</b> lockouts.",
        ],
        callout: {"kind":"warn","text":"One shared FIFO queue treats a 2-row live update identically to a 500,000-row historical import — guaranteeing head-of-line blocking."},
        changes: ["~ Shared FIFO starvation"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"6 hours","deliveryRate":91},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Volume", ["100 tenants × 200k changes/day = 20M/day", "≈ **230 rows/s** average; 5,000/s burst", "20M × 2 KB = **40 GB/day** raw", "× 90 days = 3.6 TB in S3"], {"icon":"sigma"}),
            "big": crowd(-16, -10, -7, -1, 6, "Tenant A: 500k"),
            "small": crowd(-16, -10, 2, 8, 4, "99 tenants"),
            "q": queue(-2, 0, 6, [1,0], {"color":"#e5534b"}),
            "worker": block(11, 0, {"color":"orange","glyph":"siren","s":4,"h":44,"label":["Worker Pool","429 storm"],"cpu":0.94,"heat":0.85,"tags":[{"text":"head-of-line jam","tone":"red"}]}),
          },
          links: {
            "bq": link("big", "q", ["big","q"], {"heads":"end","label":"flood"}),
            "sq": link("small", "q", ["small","q"], {"heads":"end","fail":0.5,"label":"starved!"}),
            "qw": link("q", "worker", ["q","worker"], {"heads":"end","fail":0.35}),
          },
          flows: [
            {"route":["bq","qw"],"kind":"heavy","rate":3.4},
            {"route":["sq"],"kind":"slow","rate":0.6},
          ],
        },
      },
      {
        short: "Fair queue",
        chapter: "technique",
        title: "Deep Dive #1: Fair-share scheduler & priority lanes",
        body: [
          "Split <b>live webhooks</b> vs <b>bulk backfills</b> across per-tenant Deficit Round Robin queues. Pair with adaptive <code>(tenant, provider)</code> token buckets honoring <code>Retry-After</code> headers.",
        ],
        callout: {"kind":"tip","text":"Webhooks jump ahead of backfills automatically: Tenant A’s 500k historical import finishes steadily while all 100 tenants keep <b>&lt; 5 s</b> live sync."},
        changes: ["+ Priority lanes + DRR scheduler","+ Adaptive token bucket"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.6},
        scene: {
          entities: {
            "sched": block(-14, 0, {"color":"green","glyph":"scale","s":4.2,"h":46,"label":["Fair Scheduler","round-robin"],"tags":[{"text":"no starvation","tone":"green"}]}),
            "live": queue(-2, -6, 3, [1,0], {"color":"#22c55e"}),
            "bulk": queue(-2, 6, 4, [1,0], {"color":"#f59e0b"}),
            "bucket": block(9, 0, {"color":"yellow","glyph":"gauge","s":3.8,"h":40,"label":["Rate Limiter","Retry-After"],"tags":[{"text":"per tenant","tone":"green"}]}),
            "crm": device(18, 0, {"w":6,"d":6,"label":"upstream API"}),
          },
          links: {
            "sl": link("sched", "live", ["sched","live"], {"heads":"end","label":"P0 hooks"}),
            "sb": link("sched", "bulk", ["sched","bulk"], {"heads":"end","label":"P2 backfill"}),
            "lb": link("live", "bucket", ["live","bucket"], {"heads":"end"}),
            "bb": link("bulk", "bucket", ["bulk","bucket"], {"heads":"end","style":"dashed"}),
            "bc": link("bucket", "crm", ["bucket","crm"], {"heads":"both"}),
          },
          flows: [
            {"route":["sl","lb","bc"],"kind":"msg","rate":2.2},
            {"route":["sb","bb","bc"],"kind":"write","rate":1},
          ],
        },
      },
      {
        short: "Canonical raw",
        chapter: "technique",
        title: "Deep Dive #2: Raw archive + versioned canonical model",
        body: [
          "Stage raw payloads verbatim in S3 (<code>tenant/source/date</code>) with cursor checkpoints before mapping into a versioned <b>Canonical DB + <code>custom_fields JSONB</code></b> bag.",
        ],
        callout: {"kind":"insight","text":"Raw archive turns scary production bugs into calm 5-minute fixes: patch the mapper, replay from S3, and zero customer API quota is burned."},
        changes: ["+ S3 raw landing zone","+ Canonical core + JSONB extras"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.8},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (partition by tenant_id)", ["records PK (tenant, source, external_id):", "     version_ts, core, custom_fields", "cursors PK (tenant, source, object)", "dlq PK (tenant, row_id): error, raw_key"], {"icon":"layers"}),
            "sdk": block(-15, 0, {"color":"green","glyph":"puzzle","s":4,"h":44,"label":["Connector","fetch_page"]}),
            "raw": db(-3, -6, {"r":1.9,"h":40,"glyph":"box","label":"Raw S3 Lake","tags":[{"text":"replayable","tone":"green"}]}),
            "map": block(-3, 6, {"color":"purple","glyph":"workflow","s":3.8,"h":38,"label":["Mapper v2","pure fn"]}),
            "core": db(12, 0, {"r":2.1,"h":44,"glyph":"database","label":"Canonical DB","tags":[{"text":"core + JSONB","tone":"green"}]}),
          },
          links: {
            "sr": link("sdk", "raw", ["sdk","raw"], {"heads":"end","label":"land raw"}),
            "rm": link("raw", "map", ["raw","map"], {"heads":"end","label":"transform"}),
            "mc": link("map", "core", ["map","core"], {"heads":"end","label":"upsert"}),
          },
          flows: [
            {"route":["sr"],"kind":"write","rate":2.2},
            {"route":["rm","mc"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Schema drift",
        chapter: "technique",
        title: "Quarantine breaking drift without halting sync",
        body: [
          "Validate rows via JSON Schema: optional new fields land safely in <code>custom_fields</code>; breaking rows quarantine individually to the DLQ so 9,998 valid rows keep syncing.",
        ],
        callout: {"kind":"tip","text":"Partial progress beats total outage: <b>9,998 valid accounts stay fresh</b> while the 2 malformed rows wait cleanly for review."},
        changes: ["+ JSON Schema drift check","+ Row-level DLQ quarantine"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.8},
        scene: {
          entities: {
            "raw": db(-15, 0, {"r":1.8,"h":38,"glyph":"box","label":"Raw JSON"}),
            "val": block(-3, 0, {"color":"purple","glyph":"braces","s":4.2,"h":46,"label":["Schema Gate","drift detect"],"tags":[{"text":"contract v2","tone":"green"}]}),
            "core": db(11, -6, {"r":1.8,"h":38,"glyph":"database","label":"Canonical DB","tags":[{"text":"9,998 synced","tone":"green"}]}),
            "dlq": queue(11, 6, 3, [1,0], {"color":"#e5534b"}),
          },
          links: {
            "rv": link("raw", "val", ["raw","val"], {"heads":"end"}),
            "vc": link("val", "core", ["val","core"], {"heads":"end","label":"valid / JSONB"}),
            "vd": link("val", "dlq", ["val","dlq"], {"heads":"end","style":"dashed","label":"type clash"}),
          },
          flows: [
            {"route":["rv"],"kind":"write","rate":2.2},
            {"route":["vc"],"kind":"res","rate":2},
            {"route":["vd"],"kind":"poison","rate":0.5},
          ],
        },
      },
      {
        short: "Webhooks",
        chapter: "solution",
        title: "Fast HMAC webhooks + reconciliation poll",
        body: [
          "Check the HMAC signature (proof of the sender), queue the event, and return 200 fast. Upsert by <code>(tenant_id, external_id)</code> only if the version is newer.",
          "Each hour, sweep updates <b>and deletes</b>: a changed-since cursor misses hard deletes, so read the deleted-records API or compare all IDs.",
        ],
        callout: {"kind":"insight","text":"Webhooks give speed. Sweeps give completeness, including deletes."},
        changes: ["+ HMAC webhook ingress","+ Hourly update and delete sweep"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "crm": device(-16, 0, {"w":6,"d":6,"label":"CRM webhook"}),
            "hook": block(-5, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Hook Ingress","HMAC + 200 OK"],"tags":[{"text":"< 200 ms ack","tone":"green"}]}),
            "q": queue(5, -5, 4, [1,0], {"color":"#22c55e"}),
            "poll": block(5, 6, {"color":"blue","glyph":"clock","s":3.6,"h":34,"label":["Reconciler","hourly cursor"]}),
            "core": db(15, 0, {"r":1.9,"h":42,"glyph":"database","label":"Canonical DB","tags":[{"text":"version_ts dedupe","tone":"green"}]}),
          },
          links: {
            "ch": link("crm", "hook", ["crm","hook"], {"heads":"both","label":"sig check"}),
            "hq": link("hook", "q", ["hook","q"], {"heads":"end"}),
            "qc": link("q", "core", ["q","core"], {"heads":"end"}),
            "pc": link("poll", "core", ["poll","core"], {"heads":"end","style":"dashed","label":"gap fill"}),
          },
          flows: [
            {"route":["ch"],"kind":"msg","rate":2.4,"bounce":true},
            {"route":["hq","qc"],"kind":"write","rate":2},
            {"route":["pc"],"kind":"ping","rate":0.9},
          ],
        },
      },
      {
        short: "OAuth vault",
        chapter: "solution",
        title: "KMS OAuth token vault & strict tenant isolation",
        body: [
          "Encrypt OAuth tokens with per-tenant <b>KMS envelope keys</b> behind a <b>refresh mutex</b> (preventing concurrent rolling-token invalidation!). Enforce mandatory RLS <code>tenant_id</code> scoping everywhere.",
        ],
        callout: {"kind":"warn","text":"Enforce <code>tenant_id</code> at the ORM/RLS layer on every read and write, plus ephemeral scoped tokens per worker invocation."},
        changes: ["+ KMS OAuth vault + mutex","+ Mandatory RLS scoping"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "sdk": block(-14, 0, {"color":"green","glyph":"puzzle","s":4,"h":44,"label":["Worker","tenant scoped"]}),
            "vault": db(-2, -6, {"r":1.9,"h":40,"glyph":"fileKey","label":"KMS Vault","tags":[{"text":"refresh mutex","tone":"green"}]}),
            "rls": block(-2, 6, {"color":"purple","glyph":"lock","s":3.8,"h":38,"label":["RLS Policy","tenant_id = ?"],"tags":[{"text":"0 cross-leak","tone":"green"}]}),
            "core": db(12, 0, {"r":1.9,"h":42,"glyph":"database","label":"Canonical DB"}),
          },
          links: {
            "sv": link("sdk", "vault", ["sdk","vault"], {"heads":"both","label":"short token"}),
            "sr": link("sdk", "rls", ["sdk","rls"], {"heads":"end","label":"scoped txn"}),
            "rc": link("rls", "core", ["rls","core"], {"heads":"end"}),
          },
          flows: [
            {"route":["sv"],"kind":"ping","rate":1.6,"bounce":true},
            {"route":["sr","rc"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Retry & DLQ",
        chapter: "technique",
        title: "Exponential backoff, poison isolation & replay",
        body: [
          "Backoff transient <code>429/503</code> errors with jitter; send permanent <code>400</code>s straight to DLQ. Save pagination cursors per batch so crashes resume cleanly with idempotent upserts.",
        ],
        callout: {"kind":"tip","text":"Never retry a <code>400 Bad Request</code> 5 times — retrying invalid payloads burns API quota and delays real recovery."},
        changes: ["+ Transient vs permanent classifier","+ Cursor checkpoints"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "sdk": block(-15, 0, {"color":"green","glyph":"replay","s":4,"h":44,"label":["Error Router","cursor saved"]}),
            "retry": block(-2, -6, {"color":"yellow","glyph":"refresh","s":3.6,"h":36,"label":["Backoff+Jitter","429 / 503"],"tags":[{"text":"max 5 tries","tone":"amber"}]}),
            "dlq": queue(-2, 6, 3, [1,0], {"color":"#e5534b"}),
            "ui": device(13, 0, {"w":6,"d":6,"label":"1-click replay","tags":[{"text":"idempotent","tone":"green"}]}),
          },
          links: {
            "sr": link("sdk", "retry", ["sdk","retry"], {"heads":"end","label":"transient"}),
            "rs": link("retry", "sdk", ["retry","sdk"], {"heads":"end","style":"dashed","label":"retry"}),
            "sd": link("sdk", "dlq", ["sdk","dlq"], {"heads":"end","style":"dashed","label":"permanent"}),
            "du": link("dlq", "ui", ["dlq","ui"], {"heads":"both","label":"inspect + fix"}),
          },
          flows: [
            {"route":["sr","rs"],"kind":"slow","rate":1.4},
            {"route":["sd","du"],"kind":"poison","rate":0.7},
          ],
        },
      },
      {
        short: "Ops & scale",
        chapter: "technique",
        title: "Queue-depth autoscaling & per-tenant SLOs",
        body: [
          "I/O-bound workers look idle at 15% CPU — autoscale on <b>queue depth & oldest message age</b>. Alert per tenant on sync lag, OAuth failures, DLQ growth, and 80% API quota burn.",
        ],
        callout: {"kind":"insight","text":"Watch <b>quota remaining %</b>: warning a customer at 80% Salesforce API usage beats surprising them with a dead integration at noon."},
        changes: ["+ Queue-depth autoscaling","+ Per-tenant quota alerts"],
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "q": queue(-15, 0, 5, [1,0], {"color":"#3b82f6"}),
            "scale": block(-2, -6, {"color":"purple","glyph":"trendingUp","s":3.8,"h":38,"label":["Autoscaler","by queue age"],"tags":[{"text":"I/O bound","tone":"paper"}]}),
            "workers": block(-2, 6, {"color":"green","glyph":"boxes","s":3.8,"h":38,"label":["Worker Fleet","10 → 120 pods"],"cpu":0.34}),
            "ops": device(13, 0, {"w":6,"d":6,"label":"tenant SLOs","tags":[{"text":"99.9% green","tone":"green"}]}),
          },
          links: {
            "qs": link("q", "scale", ["q","scale"], {"heads":"end","label":"depth + age"}),
            "sw": link("scale", "workers", ["scale","workers"], {"heads":"end","label":"scale out"}),
            "qw": link("q", "workers", ["q","workers"], {"heads":"end"}),
            "wo": link("workers", "ops", ["workers","ops"], {"heads":"end","style":"dashed","label":"metrics"}),
          },
          flows: [
            {"route":["qw","wo"],"kind":"write","rate":2},
            {"route":["qs","sw"],"kind":"ping","rate":1.4},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "B2B integration hub blueprint",
        body: [
          "One <b>4-method SDK</b>, HMAC webhooks + hourly sweeps, fair DRR queues + KMS refresh mutex, <b>Raw S3 Archive</b> → Canonical DB (+ JSONB), schema quarantine, and self-serve <b>DLQ replay</b> (99.9% on time).",
          "Buy thin managed OAuth proxies when helpful; own the archive, canonical model, and customer UI.",
        ],
        callout: {"kind":"insight","text":"Interview punchline: <b>“One SDK, fair per-tenant queues, raw-first storage, schema quarantine, and self-serve DLQ replay.”</b>"},
        metrics: {"forkCount":"1 core","schemaDrift":"absorbed","syncLag":"< 5 s","deliveryRate":99.9},
        scene: {
          entities: {
            "z_in": zone(-18, -5, -8, 8, "INGEST & AUTH"),
            "z_out": zone(-3, 22, -8, 8, "STORAGE & SELF-SERVE"),
            "crm": crowd(-16, -10, -5, 1, 6, "100 CRMs"),
            "hook": block(-12, 5, {"color":"green","glyph":"shield","s":3.4,"h":36,"label":["HMAC + KMS","OAuth mutex"]}),
            "sched": block(-1, -4, {"color":"yellow","glyph":"scale","s":3.5,"h":38,"label":["Fair Queue","Retry-After"]}),
            "sdk": block(-1, 5, {"color":"green","glyph":"puzzle","s":3.5,"h":38,"label":["SDK + Schema","1 core"],"cpu":0.4}),
            "raw": db(9, -4, {"r":1.6,"h":34,"glyph":"box","label":"Raw S3"}),
            "core": db(9, 5, {"r":1.6,"h":36,"glyph":"database","label":"Canonical DB"}),
            "ui": device(19, 0, {"w":6,"d":6,"label":"Sync UI/DLQ","tags":[{"text":"99.9% OK","tone":"green"}]}),
          },
          links: {
            "ch": link("crm", "hook", ["crm","hook"], {"heads":"end"}),
            "hs": link("hook", "sched", ["hook","sched"], {"heads":"end"}),
            "sk": link("sched", "sdk", ["sched","sdk"], {"heads":"end"}),
            "sr": link("sdk", "raw", ["sdk","raw"], {"heads":"end"}),
            "sc": link("sdk", "core", ["sdk","core"], {"heads":"end"}),
            "cu": link("core", "ui", ["core","ui"], {"heads":"end"}),
            "ru": link("raw", "ui", ["raw","ui"], {"heads":"both","style":"dashed"}),
          },
          flows: [
            {"route":["ch","hs","sk"],"kind":"msg","rate":2.2},
            {"route":["sr","ru"],"kind":"write","rate":1.3},
            {"route":["sc","cu"],"kind":"res","rate":2},
          ],
        },
      },
    ],
  },
};
