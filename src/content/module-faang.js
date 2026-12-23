import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 22: Flagship FAANG Designs (tightened, enriched + new design-autocomplete, 12 steps each).

export const FAANG_MODULE = {
  "id": "faang",
  "num": "22",
  "title": "Flagship FAANG Designs",
  "color": "lime",
  "lessons": [
    {
      "id": "design-dropbox",
      "title": "Design Dropbox / Google Drive"
    },
    {
      "id": "design-instagram",
      "title": "Design Instagram & Stories"
    },
    {
      "id": "design-rate-limiter",
      "title": "Design Distributed Rate Limiter"
    },
    {
      "id": "design-google-maps",
      "title": "Design Google Maps & Routing"
    },
    {
      "id": "design-web-crawler",
      "title": "Design a Web Crawler"
    },
    {
      "id": "design-autocomplete",
      "title": "Design Search Autocomplete"
    }
  ]
};

export const FAANG_LESSONS = {
  "design-dropbox": {
    id: "design-dropbox",
    title: "Design Dropbox / Google Drive",
    summary: "Sync 500M users’ files without re-uploading videos — 4 MB Content-Defined Chunking (rolling hash), dedupe, delta sync, conflict forks, and multi-region durability.",
    minutes: 6,
    level: "advanced",
    metrics: ["uploadMs","storage","syncLag","p95"],
    legend: [["heavy","changed chunk"],["req","metadata / manifest"],["ping","sync notify"],["write","replica / archive"]],
    goals: [
      {"text":"4 MB Content-Defined Chunking (rolling hash) + SHA-256 delta sync","step":0},
      {"text":"Size storage, dedupe ratio, and metadata QPS","step":1},
      {"text":"Split Control Plane (Metadata DB) from Data Plane (S3 blocks)","step":4},
      {"text":"Offline conflicts, tombstones, and dedupe side-channel safety","step":7},
      {"text":"Push sync updates globally via long-poll/WebSocket fleet","step":8},
    ],
    steps: [
      {
        short: "Scope & chunks",
        chapter: "problem",
        title: "Scope: 500M users, huge files, and the 4 MB chunk invariant",
        body: [
          "Pin requirements first: upload/download any file size, multi-device sync, offline edits, version history, and sharing. Targets: <b>99.99% avail</b>, <b>11 nines durability</b>, strong folder metadata consistency, and <b>&lt; 2 s sync</b>.",
          "Never treat a file as one blob. Split into <b>~4 MB content-addressed chunks</b> hashed by SHA-256 so editing 1 line in a 1 GB file uploads only the changed chunk — giving instant <span class=\"term\">delta sync</span> and deduplication.",
        ],
        callout: {"kind":"insight","text":"Prepending 1 byte shifts every fixed boundary. Use <b>Content-Defined Chunking (CDC)</b> with a rolling hash so insertions dirty just 1–2 chunks. (Dropbox itself uses fixed 4 MB blocks.)"},
        metrics: {"uploadMs":"bypass 0%","storage":"40% smaller","syncLag":"< 2 s","p95":90},
        scene: {
          entities: {
            "cli": device(-14, 0, {"w":6,"d":6,"label":"desktop watcher"}),
            "chk": block(-2, 0, {"color":"green","glyph":"layers","s":4.2,"h":44,"label":["Chunker","4 MB SHA-256"],"tags":[{"text":"delta + dedupe","tone":"green"}]}),
            "s3": db(12, -5, {"r":1.9,"h":42,"glyph":"box","label":"Block Store (S3)","tags":[{"text":"immutable","tone":"green"}]}),
            "meta": db(12, 6, {"r":1.9,"h":40,"glyph":"database","label":"Metadata DB"}),
          },
          links: {
            "cc": link("cli", "chk", ["cli","chk"], {"heads":"end"}),
            "cs": link("chk", "s3", ["chk","s3"], {"heads":"end"}),
            "cm": link("chk", "meta", ["chk","meta"], {"heads":"end"}),
          },
          flows: [
            {"route":["cc","cs"],"kind":"heavy","rate":1.8,"tag":"CHUNK"},
            {"route":["cm"],"kind":"req","rate":1.4},
          ],
        },
      },
      {
        short: "Napkin math",
        chapter: "technique",
        title: "Back-of-the-envelope: storage, chunk count, and metadata QPS",
        body: [
          "Assume 500M users, 100M daily active, 50 GB each, 20 syncs a day. Raw storage: 25 EB. Dedupe and compression (~40%) cut it to ~15 EB.",
          "About 6 trillion chunk hashes make an index of hundreds of TB. So shard the metadata store (~23K average, 70K peak requests/s).",
        ],
        metrics: {"uploadMs":"bypass 0%","storage":"15 EB net","syncLag":"< 2 s","p95":95},
        scene: {
          entities: {
            "cli": device(-15, 0, {"w":6,"d":6,"label":"100M DAU"}),
            "blk": block(12, -6, {"color":"green","glyph":"box","s":4,"h":40,"label":["Block Tier","15 EB deduped"]}),
            "meta": db(12, 6, {"r":1.9,"h":40,"glyph":"database","label":"Meta Tier","tags":[{"text":"40K QPS peak","tone":"amber"}]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-190,"dy":-140}, "Dropbox Capacity Math (100M DAU)", ["Raw storage: 500M × 50 GB = **25 EB**","= After dedupe + gzip (~40%): **15 EB**","Avg meta QPS: 100M × 20 / 86.4K ≈ **23K/s**","Peak meta QPS (3×): **~70K req/s**","Chunks: 25 EB ÷ 4 MB ≈ **6T** × 100 B = 600 TB","# Keep bytes in S3; hashes in sharded SQL"], {"icon":"chart"}),
          },
          links: {
            "cb": link("cli", "blk", ["cli","blk"], {"heads":"end"}),
            "cm": link("cli", "meta", ["cli","meta"], {"heads":"end"}),
          },
          flows: [
            {"route":["cb"],"kind":"heavy","rate":1.4},
            {"route":["cm"],"kind":"req","rate":1.9},
          ],
        },
      },
      {
        short: "Naive V1",
        chapter: "problem",
        title: "Naive V1: stream whole files straight through one API server",
        body: [
          "Naive V1 streams whole <code>PUT /files/video.mp4</code> bytes through web servers to local disk and S3, re-uploading 100% on every save.",
          "API workers saturate NICs/RAM, mobile users burn cellular data, and laptops hammer <code>GET /changes</code> every second.",
        ],
        metrics: {"uploadMs":"saturated 100%","storage":"42 EB bloat","syncLag":"45 s","p95":3800},
        scene: {
          entities: {
            "devs": crowd(-16, -10, -6, 6, 6, "clients"),
            "api": block(-2, 0, {"color":"orange","glyph":"server","s":4.4,"h":48,"label":["Mono API","proxies bytes"],"cpu":0.96,"heat":0.92,"tags":[{"text":"NIC saturated!","tone":"red"}]}),
            "db1": db(12, 0, {"r":2,"h":46,"glyph":"database","label":"Single DB","cpu":0.88,"heat":0.78,"tags":[{"text":"poll storm","tone":"red"}]}),
          },
          links: {
            "da": link("devs", "api", ["devs","api"], {"heads":"end"}),
            "ad": link("api", "db1", ["api","db1"], {"heads":"end"}),
          },
          flows: [
            {"route":["da"],"kind":"heavy","rate":3.4},
            {"route":["ad"],"kind":"write","rate":2.6},
          ],
        },
      },
      {
        short: "Bottlenecks",
        chapter: "problem",
        title: "Three bottlenecks that break naive file sync",
        body: [
          "Three fatal bottlenecks: <b>bandwidth amplification</b> (2 KB edit → 500 MB upload), <b>write-path contention</b> (bytes starve metadata calls), and <b>polling fan-in</b> (100M clients × 1/5 s = 20M empty QPS).",
        ],
        metrics: {"uploadMs":"saturated 100%","storage":"42 EB bloat","syncLag":"90 s","p95":5400},
        scene: {
          entities: {
            "devs": crowd(-16, -10, -6, 6, 7, "pollers"),
            "api": block(-2, -5, {"color":"orange","glyph":"flame","s":4.2,"h":44,"label":["Upload Proxy","RAM OOM"],"cpu":0.97,"heat":0.95,"tags":[{"text":"slow bytes","tone":"red"}]}),
            "poller": block(-2, 6, {"color":"yellow","glyph":"refresh","s":4,"h":42,"label":["Poll Endpoint","20M empty/s"],"cpu":0.91,"heat":0.85,"tags":[{"text":"wasted QPS","tone":"red"}]}),
            "db1": db(12, 0, {"r":2,"h":46,"glyph":"database","label":"Primary DB","cpu":0.95,"heat":0.9,"tags":[{"text":"locked","tone":"red"}]}),
          },
          links: {
            "du": link("devs", "api", ["devs","api"], {"heads":"end"}),
            "dp": link("devs", "poller", ["devs","poller"], {"heads":"end"}),
            "ud": link("api", "db1", ["api","db1"], {"heads":"end"}),
            "pd": link("poller", "db1", ["poller","db1"], {"heads":"end"}),
          },
          flows: [
            {"route":["du","ud"],"kind":"heavy","rate":3},
            {"route":["dp","pd"],"kind":"ping","rate":4},
          ],
        },
      },
      {
        short: "Core arch",
        chapter: "solution",
        title: "Split control plane (Metadata) from data plane (Block Store)",
        body: [
          "Split two planes. <b>Control Plane</b> (Sync API + sharded Metadata DB) handles tiny JSON manifests and chunk hash lists.",
          "<b>Data Plane</b> (Block Service + S3) issues <b>pre-signed URLs</b> so clients upload chunks straight to object storage — 0% byte proxying on API servers.",
        ],
        changes: ["+ Pre-signed direct S3 uploads","+ Sharded Metadata DB","+ Async Notification Fleet"],
        metrics: {"uploadMs":"bypass 0%","storage":"15 EB net","syncLag":"1.8 s","p95":140},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /chunks/check {hashes} → missing, URLs", "PUT {URL} one chunk, straight to S3", "POST /files/commit {path, parent_ver, hashes}", "GET /changes?cursor= → new entries"], {"icon":"layers"}),
            "cp": zone(-5, 17, 2, 11, "CONTROL PLANE"),
            "dp": zone(-5, 17, -11, -1, "DATA PLANE"),
            "cli": device(-15, 0, {"w":6,"d":6,"label":"desktop client"}),
            "blk": block(0, -6, {"color":"green","glyph":"layers","s":4,"h":42,"label":["Block API","presign URL"]}),
            "s3": db(12, -6, {"r":1.9,"h":42,"glyph":"box","label":"S3 Blocks","tags":[{"text":"direct PUT","tone":"green"}]}),
            "meta": block(0, 6, {"color":"blue","glyph":"workflow","s":4,"h":42,"label":["Meta API","commit tree"]}),
            "mdb": db(12, 6, {"r":1.9,"h":40,"glyph":"database","label":"Meta SQL","tags":[{"text":"sharded","tone":"paper"}]}),
          },
          links: {
            "cb": link("cli", "blk", ["cli","blk"], {"heads":"end"}),
            "cm": link("cli", "meta", ["cli","meta"], {"heads":"end"}),
            "cs": link("cli", "s3", ["cli","s3"], {"heads":"end","style":"dashed"}),
            "bs": link("blk", "s3", ["blk","s3"], {"heads":"end"}),
            "mm": link("meta", "mdb", ["meta","mdb"], {"heads":"end"}),
          },
          flows: [
            {"route":["cb"],"kind":"req","rate":1.5},
            {"route":["cs"],"kind":"heavy","rate":2.2},
            {"route":["cm","mm"],"kind":"req","rate":1.8},
          ],
        },
      },
      {
        short: "Deep dive: CDC",
        chapter: "technique",
        title: "4 MB Content-Defined Chunking (Rolling Hash) & 2-phase commit",
        body: [
          "A rolling hash cuts the file where <code>hash &amp; mask === 0</code> (average 4 MB, 1–8 MB), so an insert changes only nearby chunks.",
          "Commit in two phases: check, upload, commit. The check also <b>leases</b> the blocks it reports, so GC (cleanup) keeps them. Commit verifies each block.",
        ],
        callout: {"kind":"tip","text":"Without a lease or a grace period, GC can delete a block that an open upload skips. Then the commit points to nothing."},
        metrics: {"uploadMs":"bypass 0%","storage":"14 EB net","syncLag":"1.5 s","p95":120},
        scene: {
          entities: {
            "cli": device(-15, 0, {"w":6,"d":6,"label":"watcher + CDC"}),
            "chk": block(-4, -5, {"color":"purple","glyph":"fingerprint","s":4,"h":42,"label":["Rolling Hash","1–8 MB chunks"]}),
            "s3": db(12, -5, {"r":1.9,"h":42,"glyph":"box","label":"S3 Blocks","tags":[{"text":"AES-256","tone":"violet"}]}),
            "idx": db(4, 6, {"r":1.8,"h":38,"glyph":"hash","label":"Hash Index","tags":[{"text":"refcount","tone":"amber"}]}),
            "meta": db(13, 6, {"r":1.9,"h":40,"glyph":"database","label":"Manifest DB","tags":[{"text":"v12 → v13","tone":"green"}]}),
            "seq": panel({}, "4MB Delta Chunk Sync", [], {"corner":"tr","icon":"layers","chart":"seq","actors":["Client","Meta API","Block S3","Peer"],"messages":[{"from":0,"to":0,"label":"CDC 4MB hash","tone":"violet"},{"from":0,"to":1,"label":"check missing","tone":"blue"},{"from":0,"to":2,"label":"PUT delta blk","tone":"amber"},{"from":0,"to":1,"label":"commit rev v13","tone":"green"},{"from":1,"to":3,"label":"push sync ping","tone":"green","dashed":true}]}),
          },
          links: {
            "cc": link("cli", "chk", ["cli","chk"], {"heads":"end"}),
            "cs": link("chk", "s3", ["chk","s3"], {"heads":"end"}),
            "ci": link("chk", "idx", ["chk","idx"], {"heads":"end"}),
            "im": link("idx", "meta", ["idx","meta"], {"heads":"end"}),
          },
          flows: [
            {"route":["cc","cs"],"kind":"heavy","rate":1.9,"tag":"CHUNK"},
            {"route":["ci","im"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Deep dive: Meta",
        chapter: "technique",
        title: "Deep Dive #2: Sharded Metadata schema & namespace isolation",
        body: [
          "Shard relational metadata (Postgres/MySQL/Spanner) by <b><code>namespace_id</code></b> (user root or shared folder) so renames, moves, and ACL checks stay single-shard ACID without 2PC.",
          "Append a monotonic <b><code>journal_seq</code></b> per mutation so reconnecting laptops pull exact deltas via <code>WHERE seq &gt; cursor</code>.",
        ],
        metrics: {"uploadMs":"bypass 0%","storage":"14 EB net","syncLag":"1.2 s","p95":85},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (shard by namespace_id)", ["files PK (ns_id, file_id): path, version", "versions PK (ns_id, file_id, ver): hashes", "journal PK (ns_id, journal_seq): change", "chunks PK hash: size, refcount, lease_until"], {"icon":"layers"}),
            "meta": block(-13, 0, {"color":"blue","glyph":"signpost","s":4,"h":44,"label":["Shard Router","by ns_id"]}),
            "sA": db(1, -9, {"r":1.8,"h":38,"glyph":"database","label":"Shard A","tags":[{"text":"ns 1..N","tone":"green"}]}),
            "sB": db(1, 0, {"r":1.8,"h":38,"glyph":"database","label":"Shard B","tags":[{"text":"team Acme","tone":"violet"}]}),
            "sC": db(1, 9, {"r":1.8,"h":38,"glyph":"database","label":"Shard C","tags":[{"text":"ns M..Z","tone":"green"}]}),
            "log": queue(13, 0, 5, [0,-1], {}),
          },
          links: {
            "ma": link("meta", "sA", ["meta","sA"], {"heads":"end"}),
            "mb": link("meta", "sB", ["meta","sB"], {"heads":"end"}),
            "mc": link("meta", "sC", ["meta","sC"], {"heads":"end"}),
            "bl": link("sB", "log", ["sB","log"], {"heads":"end"}),
          },
          flows: [
            {"route":["ma"],"kind":"req","rate":1.3},
            {"route":["mb","bl"],"kind":"write","rate":2},
            {"route":["mc"],"kind":"req","rate":1.2},
          ],
        },
      },
      {
        short: "Conflicts & edges",
        chapter: "technique",
        title: "Edge cases: offline conflicts, tombstones, and dedupe GC",
        body: [
          "<b>Offline conflict:</b> A bumps <code>v4 → v5</code>; B later submits <code>parent_version=4</code>. Optimistic concurrency forks <code>budget (Bob’s conflicted copy).xlsx</code> — zero lost edits.",
          "<b>Deletes & GC:</b> write <b>tombstones</b> so offline laptops never resurrect deleted files. GC deletes a block only at <code>refcount == 0</code>, with no lease, after a grace period.",
        ],
        callout: {"kind":"warn","text":"Never dedupe across tenants without proof of ownership or per-tenant keys — attackers can probe secret file hashes."},
        metrics: {"uploadMs":"bypass 0%","storage":"14 EB net","syncLag":"1.2 s","p95":95},
        scene: {
          entities: {
            "lA": device(-15, -6, {"w":6,"d":6,"label":"laptop A (v4→v5)"}),
            "lB": device(-15, 6, {"w":6,"d":6,"label":"laptop B (v4→?)"}),
            "tx": block(-1, 0, {"color":"yellow","glyph":"gitBranch","s":4.2,"h":46,"label":["CAS Commit","parent_ver check"],"tags":[{"text":"no lost edits","tone":"green"}]}),
            "ok": db(13, -6, {"r":1.8,"h":38,"glyph":"check","label":"budget.xlsx v5","tags":[{"text":"winner","tone":"green"}]}),
            "fork": db(13, 6, {"r":1.8,"h":38,"glyph":"file","label":"conflicted copy","tags":[{"text":"preserved","tone":"amber"}]}),
          },
          links: {
            "at": link("lA", "tx", ["lA","tx"], {"heads":"end"}),
            "bt": link("lB", "tx", ["lB","tx"], {"heads":"end"}),
            "to": link("tx", "ok", ["tx","ok"], {"heads":"end"}),
            "tf": link("tx", "fork", ["tx","fork"], {"heads":"end"}),
          },
          flows: [
            {"route":["at","to"],"kind":"write","rate":1.6},
            {"route":["bt","tf"],"kind":"req","rate":1.6},
          ],
        },
      },
      {
        short: "Notify & multi-region",
        chapter: "solution",
        title: "Instant push notifications, LAN sync, and multi-region edges",
        body: [
          "Online clients hold one <b>long-poll or WebSocket</b> on EdgeSync. Commits publish tiny Kafka pings (<i>“ns X → seq 904”</i>); clients pull deltas by cursor.",
          "Serve immutable content-addressed blocks via regional S3 + CDN (<code>Cache-Control: immutable</code>), plus mDNS <b>LAN Sync</b> in offices.",
        ],
        metrics: {"uploadMs":"bypass 0%","storage":"14 EB net","syncLag":"1 s","p95":75},
        scene: {
          entities: {
            "meta": db(-15, 0, {"r":1.9,"h":42,"glyph":"database","label":"Meta Journal"}),
            "kaf": queue(-5, 0, 5, [1,0], {}),
            "notif": block(5, -6, {"color":"blue","glyph":"bell","s":4,"h":44,"label":["Sync Push","long-poll / WS"]}),
            "cdn": block(5, 6, {"color":"green","glyph":"globe","s":4,"h":42,"label":["Edge PoPs","immutable chunks"]}),
            "devs": crowd(12, 17, -6, 6, 7, "global devices"),
          },
          links: {
            "mk": link("meta", "kaf", ["meta","kaf"], {"heads":"end"}),
            "kn": link("kaf", "notif", ["kaf","notif"], {"heads":"end"}),
            "nd": link("notif", "devs", ["notif","devs"], {"heads":"end"}),
            "cd": link("cdn", "devs", ["cdn","devs"], {"heads":"end"}),
          },
          flows: [
            {"route":["mk","kn","nd"],"kind":"ping","rate":2.6},
            {"route":["cd"],"kind":"heavy","rate":2},
          ],
        },
      },
      {
        short: "Reliability",
        chapter: "technique",
        title: "Reliability: erasure coding, durability, and cursor recovery",
        body: [
          "Aim for 11 nines of durability. S3 already does this for you. With your own disks, use Reed-Solomon erasure coding (10 data + 4 parity: 1.4× disk, not 3×). Add a second region.",
          "If EdgeSync drops 50K sockets, clients reconnect with jitter and catch up from their last <code>cursor_seq</code>.",
        ],
        metrics: {"uploadMs":"bypass 0%","storage":"1.4× EC disk","syncLag":"1 s","p95":80},
        scene: {
          entities: {
            "s3a": db(-13, -5, {"r":1.9,"h":40,"glyph":"box","label":"AZ-a (shards)"}),
            "s3b": db(-13, 5, {"r":1.9,"h":40,"glyph":"box","label":"AZ-b (parity)"}),
            "dr": db(0, 0, {"r":2,"h":44,"glyph":"shield","label":"Cross-Region DR","tags":[{"text":"11 nines","tone":"green"}]}),
            "scrub": block(12, 0, {"color":"purple","glyph":"scan","s":4,"h":42,"label":["Bit-Rot Scrub","SHA-256 verify"]}),
          },
          links: {
            "ad": link("s3a", "dr", ["s3a","dr"], {"heads":"end"}),
            "bd": link("s3b", "dr", ["s3b","dr"], {"heads":"end"}),
            "ds": link("dr", "scrub", ["dr","scrub"], {"heads":"end"}),
          },
          flows: [
            {"route":["ad","ds"],"kind":"write","rate":1.5},
            {"route":["bd"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Ops & cost",
        chapter: "technique",
        title: "Monitoring, abuse prevention, and cold-storage tiering",
        body: [
          "Watch commit errors, sync lag, orphan chunk bytes, and checksum errors. Limit bandwidth per user.",
          "Many blocks go cold after 30 days. Move them to an infrequent-access or instant-retrieval class that still reads in milliseconds. Avoid classes that need an hours-long restore.",
        ],
        metrics: {"uploadMs":"bypass 0%","storage":"−65% cold tier","syncLag":"1 s","p95":78},
        scene: {
          entities: {
            "s3": db(-13, -5, {"r":1.9,"h":40,"glyph":"box","label":"Hot Blocks","tags":[{"text":"< 30 days","tone":"amber"}]}),
            "cold": db(-13, 6, {"r":1.9,"h":40,"glyph":"hourglass","label":"Archive Tier","tags":[{"text":"−70% cost","tone":"green"}]}),
            "mon": block(2, 0, {"color":"blue","glyph":"activity","s":4.2,"h":44,"label":["SLO Monitor","lag · bit-rot"]}),
            "quota": block(13, 0, {"color":"orange","glyph":"shield","s":3.8,"h":40,"label":["Abuse Guard","egress cap"]}),
          },
          links: {
            "sc": link("s3", "cold", ["s3","cold"], {"heads":"end"}),
            "sm": link("s3", "mon", ["s3","mon"], {"heads":"end"}),
            "mq": link("mon", "quota", ["mon","quota"], {"heads":"end"}),
          },
          flows: [
            {"route":["sc"],"kind":"write","rate":1.2},
            {"route":["sm","mq"],"kind":"ping","rate":1.8},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap: Dropbox / Google Drive end-to-end",
        body: [
          "<b>Control vs Data plane:</b> direct S3 uploads of encrypted 4 MB <b>CDC rolling-hash</b> chunks. <b>Metadata:</b> sharded by <code>namespace_id</code> with monotonic <code>journal_seq</code>.",
          "<b>Safety & scale:</b> optimistic conflict forks, tombstones + refcount GC, EC 10+4 durability, and EdgeSync WebSocket pings (&lt; 1 s lag).",
        ],
        callout: {"kind":"next","text":"Next: scale read-heavy photo feeds and 24-hour expiring Stories."},
        metrics: {"uploadMs":"bypass 0%","storage":"−65% cold tier","syncLag":"1 s","p95":75},
        scene: {
          entities: {
            "devs": crowd(-16, -11, -6, 6, 6, "500M users"),
            "blk": block(-2, -6, {"color":"green","glyph":"layers","s":4,"h":42,"label":["Block API","CDC + presign"]}),
            "meta": block(-2, 6, {"color":"blue","glyph":"workflow","s":4,"h":42,"label":["Meta API","CAS + cursor"]}),
            "s3": db(12, -6, {"r":1.9,"h":42,"glyph":"box","label":"S3 + CDN","tags":[{"text":"11 nines","tone":"green"}]}),
            "push": block(12, 6, {"color":"purple","glyph":"bell","s":4,"h":42,"label":["EdgeSync","1 s notify"]}),
          },
          links: {
            "db": link("devs", "blk", ["devs","blk"], {"heads":"end"}),
            "dm": link("devs", "meta", ["devs","meta"], {"heads":"end"}),
            "bs": link("blk", "s3", ["blk","s3"], {"heads":"end"}),
            "mp": link("meta", "push", ["meta","push"], {"heads":"end"}),
            "pd": link("push", "devs", ["push","devs"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["db","bs"],"kind":"heavy","rate":1.8,"tag":"CHUNK"},
            {"route":["dm","mp"],"kind":"req","rate":1.8},
            {"route":["pd"],"kind":"ping","rate":2.2},
          ],
        },
      },
    ],
  },
  "design-instagram": {
    id: "design-instagram",
    title: "Design Instagram & Stories",
    summary: "Serve 500M DAU photos, reels, and 24-hour Stories — hybrid fan-out, async WebP/HLS photo pipeline, global CDN, and TTL-partitioned Stories.",
    minutes: 6,
    level: "advanced",
    metrics: ["p95","cdnHit","dbLoad","errors"],
    legend: [["res","feed / image"],["write","fan-out"],["req","post / upload"],["ping","cache / sync"]],
    goals: [
      {"text":"Hybrid fan-out tames 300M-follower celebrity storms","step":0},
      {"text":"Napkin math: 100:1 read-heavy QPS & storage","step":1},
      {"text":"Visual photo pipeline: S3 → EXIF strip → WebP/HLS → CDN","step":5},
      {"text":"Stories on 24-hour TTL partitions + seen bitsets","step":6},
      {"text":"Feed pages, sharded likes & ranking fallback","step":7},
    ],
    steps: [
      {
        short: "Hybrid fanout",
        chapter: "problem",
        title: "Scope: 500M DAU social feed & the hybrid fan-out rule",
        body: [
          "Support photo/video uploads, follows, home feed, likes/comments, and <b>24-hour Stories</b> at <b>100:1 read-to-write</b>, <b>p95 &lt; 200 ms</b>, and <b>99.99% availability</b>.",
          "Use <span class=\"term\">hybrid fan-out</span>: push normal users on write to active followers’ Redis feeds; pull mega-celebrities dynamically on read and merge.",
        ],
        callout: {"kind":"insight","text":"Split push/pull around 10K–100K followers and push only to followers active in the last 7 days."},
        metrics: {"p95":85,"cdnHit":96,"dbLoad":24,"errors":0},
        scene: {
          entities: {
            "pub": block(-13, 0, {"color":"orange","glyph":"share","s":4.2,"h":44,"label":["Post Router","follower check"]}),
            "push": db(2, -6, {"r":1.9,"h":40,"glyph":"zap","label":"Redis Timelines","tags":[{"text":"push normal","tone":"green"}]}),
            "celeb": db(2, 6, {"r":1.9,"h":40,"glyph":"sparkles","label":"Celeb Outbox","tags":[{"text":"pull on read","tone":"violet"}]}),
            "read": block(14, 0, {"color":"blue","glyph":"merge","s":4,"h":44,"label":["Feed Mixer","top-K merge"]}),
          },
          links: {
            "pp": link("pub", "push", ["pub","push"], {"heads":"end"}),
            "pc": link("pub", "celeb", ["pub","celeb"], {"heads":"end"}),
            "pr": link("push", "read", ["push","read"], {"heads":"end"}),
            "cr": link("celeb", "read", ["celeb","read"], {"heads":"end"}),
          },
          flows: [
            {"route":["pp","pr"],"kind":"write","rate":2.5},
            {"route":["pc","cr"],"kind":"res","rate":1.3},
          ],
        },
      },
      {
        short: "Napkin math",
        chapter: "technique",
        title: "Back-of-the-envelope: feed QPS, media bytes, and fan-out load",
        body: [
          "At <b>500M DAU</b> (~10 reads/day = 5B reads, 50M posts/day at ~2 MB WebP variants), uploads average ~580/s while feed reads hit <b>60K avg / 180K peak QPS</b>.",
          "Watch fan-out amplification: pushing one regular photo to 300 followers takes ~300 tiny Redis LPUSH ops; pushing a 300M-follower celeb would take 300M ops.",
        ],
        metrics: {"p95":110,"cdnHit":96,"dbLoad":28,"errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -10, -5, 5, 7, "500M DAU"),
            "cdn": block(12, -6, {"color":"green","glyph":"globe","s":4,"h":42,"label":["Media CDN","100 TB/day"]}),
            "feed": db(12, 6, {"r":1.9,"h":40,"glyph":"zap","label":"Feed Cache","tags":[{"text":"180K QPS peak","tone":"amber"}]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-180,"dy":-140}, "Instagram Traffic & Storage", ["Uploads: 50M/day ≈ **580/s** (1.7K peak)","Media/day: 50M × 2 MB = **100 TB/day**","5-year storage: ~**182 PB** (before reels)","Feed reads: 5B/day ≈ **60K/s** (180K peak)","= Pure push (300M celeb): **300M writes/post**","! Hybrid: **≤ 10K–100K writes/post**"], {"icon":"chart"}),
          },
          links: {
            "uc": link("u", "cdn", ["u","cdn"], {"heads":"end"}),
            "uf": link("u", "feed", ["u","feed"], {"heads":"end"}),
          },
          flows: [
            {"route":["uc"],"kind":"res","rate":2.8},
            {"route":["uf"],"kind":"req","rate":2},
          ],
        },
      },
      {
        short: "Naive V1",
        chapter: "problem",
        title: "Naive V1: SQL JOIN across follows + posts on every home load",
        body: [
          "Naive SQL <code>JOIN posts + follows ORDER BY created_at</code> executes millions of random lookups per scroll at 180K QPS — pegging Postgres CPU at 98%.",
          "Even with covering indexes, sorting variable-length follow lists across shards destroys tail latency under concurrent feed scrolls.",
        ],
        metrics: {"p95":2900,"cdnHit":0,"dbLoad":98,"errors":6},
        scene: {
          entities: {
            "u": crowd(-16, -10, -5, 5, 7, "feed readers"),
            "api": block(-2, 0, {"color":"orange","glyph":"server","s":4,"h":42,"label":["Feed API","JOIN fan-in"],"cpu":0.88,"heat":0.78}),
            "sql": db(12, 0, {"r":2.1,"h":48,"glyph":"database","label":"Single Postgres","cpu":0.98,"heat":0.96,"tags":[{"text":"JOIN meltdown","tone":"red"}]}),
          },
          links: {
            "ua": link("u", "api", ["u","api"], {"heads":"end"}),
            "as": link("api", "sql", ["api","sql"], {"heads":"end"}),
          },
          flows: [
            {"route":["ua"],"kind":"req","rate":2.8},
            {"route":["as"],"kind":"write","rate":3.4},
          ],
        },
      },
      {
        short: "Hotkey storm",
        chapter: "problem",
        title: "The bottleneck: celebrity fan-out meltdown (\"Taylor Swift problem\")",
        body: [
          "Pure fan-out-on-write fixes normal feeds until a 300M-follower celebrity posts: one upload spawns <b>300M queue messages</b>, saturating Kafka/Redis for 20 min and starving regular users.",
        ],
        callout: {"kind":"warn","text":"Celebrity storms trigger head-of-line blocking: isolate or pull mega-accounts so normal users’ posts never lag."},
        metrics: {"p95":1900,"cdnHit":65,"dbLoad":94,"errors":8},
        scene: {
          entities: {
            "celeb": device(-15, 0, {"w":6,"d":6,"label":"300M-follower post"}),
            "q": queue(-5, 0, 6, [1,0], {}),
            "w": block(4, 0, {"color":"orange","glyph":"flame","s":4.2,"h":46,"label":["Fan-out Pool","300M tasks!"],"cpu":0.99,"heat":0.97,"tags":[{"text":"lag 22 min","tone":"red"}]}),
            "rds": db(14, 0, {"r":2,"h":46,"glyph":"zap","label":"Redis Inboxes","cpu":0.95,"heat":0.9,"tags":[{"text":"OOM risk","tone":"red"}]}),
          },
          links: {
            "cq": link("celeb", "q", ["celeb","q"], {"heads":"end"}),
            "qw": link("q", "w", ["q","w"], {"heads":"end"}),
            "wr": link("w", "rds", ["w","rds"], {"heads":"end"}),
          },
          flows: [
            {"route":["cq","qw","wr"],"kind":"write","rate":4.6},
          ],
        },
      },
      {
        short: "Core arch",
        chapter: "solution",
        title: "End-to-end architecture: write path, hybrid fan-out & read mixer",
        body: [
          "Write: presigned S3 upload → Snowflake <code>post_id</code> (time-ordered) → Kafka fan-out to active followers’ Redis lists (~800 IDs). Celebrity posts go only to their outbox.",
          "Read: the Feed Mixer joins the list with celebrity posts, ranks, saves this ranked list for the session, and pages through it.",
        ],
        changes: ["+ Snowflake post IDs","+ Kafka hybrid fan-out","+ Active-follower filter"],
        metrics: {"p95":135,"cdnHit":95,"dbLoad":32,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["posts PK post_id (shard by author)", "follows PK (user, followee) + reverse", "likes PK (post_id, user_id)", "Redis feed:{user} → about 800 post IDs", "stories PK (author, day), TTL 24 h"], {"icon":"layers"}),
            "wz": zone(-17, 17, -11, -1, "WRITE & FAN-OUT"),
            "rz": zone(-17, 17, 2, 11, "READ & MIX"),
            "pub": block(-12, -6, {"color":"orange","glyph":"send","s":3.8,"h":40,"label":["Post API","Snowflake ID"]}),
            "kaf": queue(-2, -6, 5, [1,0], {}),
            "rds": db(12, -6, {"r":1.9,"h":40,"glyph":"zap","label":"Redis Inboxes","tags":[{"text":"800 IDs/user","tone":"green"}]}),
            "u": crowd(-15, -10, 4, 9, 6, "readers"),
            "mix": block(-1, 6, {"color":"blue","glyph":"merge","s":4.2,"h":44,"label":["Feed Mixer","push + celeb"]}),
            "pdb": db(12, 6, {"r":1.9,"h":40,"glyph":"database","label":"Post Cache + DB"}),
          },
          links: {
            "pk": link("pub", "kaf", ["pub","kaf"], {"heads":"end"}),
            "kr": link("kaf", "rds", ["kaf","rds"], {"heads":"end"}),
            "um": link("u", "mix", ["u","mix"], {"heads":"end"}),
            "mr": link("mix", "rds", ["mix","rds"], {"heads":"both"}),
            "mp": link("mix", "pdb", ["mix","pdb"], {"heads":"both"}),
          },
          flows: [
            {"route":["pk","kr"],"kind":"write","rate":2.2},
            {"route":["um","mp"],"kind":"req","rate":2.4},
            {"route":["mr"],"kind":"ping","rate":1.6,"bounce":true},
          ],
        },
      },
      {
        short: "Deep dive: Media",
        chapter: "technique",
        title: "Visual photo pipeline: transcode → EXIF strip → CDN",
        body: [
          "Never serve raw 12 MP uploads. S3 events trigger workers that strip GPS EXIF metadata, run safety hashing, and emit <b>150 / 640 / 1080 px WebP/AVIF</b> sizes plus HLS Reels segments.",
          "Immutable content-hashed URLs sit on a global <span class=\"term\">CDN</span> with long TTLs — delivering <b>97%+ edge hit rate</b> in &lt; 40 ms.",
        ],
        callout: {"kind":"tip","text":"A 5% CDN hit-rate drop at Instagram scale spikes origin S3 egress bills overnight."},
        metrics: {"p95":75,"cdnHit":97,"dbLoad":22,"errors":0},
        scene: {
          entities: {
            "raw": db(-15, 0, {"r":1.9,"h":42,"glyph":"box","label":"Raw S3 Bucket","tags":[{"text":"12 MP / 4K","tone":"amber"}]}),
            "q": queue(-6, 0, 4, [1,0], {}),
            "enc": block(3, -6, {"color":"purple","glyph":"cpu","s":4,"h":42,"label":["Transcoder","WebP + HLS"]}),
            "mod": block(3, 6, {"color":"orange","glyph":"shield","s":3.8,"h":40,"label":["Safety ML","NSFW / hash"]}),
            "cdn": block(14, 0, {"color":"green","glyph":"globe","s":4.2,"h":46,"label":["Global CDN","97% edge hit"],"tags":[{"text":"EXIF stripped","tone":"green"}]}),
          },
          links: {
            "rq": link("raw", "q", ["raw","q"], {"heads":"end"}),
            "qe": link("q", "enc", ["q","enc"], {"heads":"end"}),
            "qm": link("q", "mod", ["q","mod"], {"heads":"end"}),
            "ec": link("enc", "cdn", ["enc","cdn"], {"heads":"end"}),
          },
          flows: [
            {"route":["rq","qe","ec"],"kind":"write","rate":2.2},
            {"route":["qm"],"kind":"ping","rate":1.4},
          ],
        },
      },
      {
        short: "Deep dive: Stories",
        chapter: "technique",
        title: "Stories: 24-hour TTL partitions & seen rings",
        body: [
          "Stories expire after 24 hours. Store them in Cassandra/DynamoDB by <code>(author_id, day)</code> with a TTL, so old files drop without delete storms.",
          "For the story bar, check the viewer’s followees against a cached set of authors with a live story. Redis keeps seen rings for 24 h.",
        ],
        metrics: {"p95":68,"cdnHit":97,"dbLoad":20,"errors":0},
        scene: {
          entities: {
            "u": crowd(-15, -10, -5, 5, 6, "story viewers"),
            "tray": block(-1, 0, {"color":"purple","glyph":"sparkles","s":4.2,"h":44,"label":["Stories API","unseen first"]}),
            "st": db(12, -6, {"r":1.9,"h":40,"glyph":"hourglass","label":"Story Store","tags":[{"text":"24h TTL","tone":"violet"}]}),
            "seen": db(12, 6, {"r":1.8,"h":38,"glyph":"eye","label":"Seen Bitset","tags":[{"text":"Redis 24h","tone":"green"}]}),
          },
          links: {
            "ut": link("u", "tray", ["u","tray"], {"heads":"end"}),
            "ts": link("tray", "st", ["tray","st"], {"heads":"end"}),
            "tv": link("tray", "seen", ["tray","seen"], {"heads":"both"}),
          },
          flows: [
            {"route":["ut","ts"],"kind":"res","rate":2.3},
            {"route":["tv"],"kind":"ping","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Edge cases",
        chapter: "technique",
        title: "Edge cases: feed pages, hot likes, and deletes",
        body: [
          "A ranked feed is not in time order, so a post ID cursor skips and repeats posts. Page through the ranked list saved for the session.",
          "Count viral likes in sharded Redis counters. <code>UNIQUE (user_id, post_id)</code> stops double likes. Hide deleted posts when you read.",
        ],
        metrics: {"p95":72,"cdnHit":97,"dbLoad":21,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /uploads → upload URL", "POST /posts {media_id, caption} → post_id", "GET /feed?session=&after=20 → 20 posts", "POST /posts/{id}/likes (safe to repeat)"], {"icon":"layers"}),
            "likes": crowd(-16, -10, -5, 5, 8, "100K likes/s"),
            "sh": block(-1, -5, {"color":"yellow","glyph":"split","s":4,"h":42,"label":["Like Shards","N=16 buckets"],"tags":[{"text":"no hot row","tone":"green"}]}),
            "ded": db(-1, 6, {"r":1.8,"h":38,"glyph":"fingerprint","label":"Like Set","tags":[{"text":"idempotent","tone":"green"}]}),
            "fl": db(13, 0, {"r":1.9,"h":42,"glyph":"database","label":"Count Rollup","tags":[{"text":"flush / 1 s","tone":"amber"}]}),
          },
          links: {
            "ls": link("likes", "sh", ["likes","sh"], {"heads":"end"}),
            "ld": link("likes", "ded", ["likes","ded"], {"heads":"end"}),
            "sf": link("sh", "fl", ["sh","fl"], {"heads":"end"}),
          },
          flows: [
            {"route":["ls","sf"],"kind":"write","rate":2.8},
            {"route":["ld"],"kind":"req","rate":2},
          ],
        },
      },
      {
        short: "Multi-region",
        chapter: "solution",
        title: "Multi-region caching, follower-graph sharding, and cold starts",
        body: [
          "Backfill cold/inactive users with top 200 posts + explore items so nobody sees a blank feed.",
          "Replicate the dual-indexed Social Graph (<code>followers:{uid}</code>, <code>following:{uid}</code>) across regions for &lt; 10 ms mixing.",
        ],
        metrics: {"p95":42,"cdnHit":97,"dbLoad":18,"errors":0},
        scene: {
          entities: {
            "us": zone(-16, -2, -9, 9, "US REGION"),
            "eu": zone(2, 16, -9, 9, "EU REGION"),
            "rUS": db(-9, -5, {"r":1.8,"h":38,"glyph":"zap","label":"Redis US"}),
            "gUS": db(-9, 5, {"r":1.8,"h":38,"glyph":"network","label":"Graph US"}),
            "rEU": db(9, -5, {"r":1.8,"h":38,"glyph":"zap","label":"Redis EU"}),
            "gEU": db(9, 5, {"r":1.8,"h":38,"glyph":"network","label":"Graph EU"}),
          },
          links: {
            "rr": link("rUS", "rEU", ["rUS","rEU"], {"heads":"both","style":"dashed"}),
            "gg": link("gUS", "gEU", ["gUS","gEU"], {"heads":"both"}),
          },
          flows: [
            {"route":["rr"],"kind":"ping","rate":1.3,"bounce":true},
            {"route":["gg"],"kind":"write","rate":1.5,"bounce":true},
          ],
        },
      },
      {
        short: "Reliability",
        chapter: "technique",
        title: "Failure modes: Redis eviction, ranking outage, and graceful degrade",
        body: [
          "Cap ML Ranking at ~80 ms; on timeout degrade cleanly to reverse-chronological Redis timelines. If a Redis shard dies, rate-limited pull-on-read covers users while timelines rebuild.",
        ],
        callout: {"kind":"tip","text":"Cache top-500 Explore posts per region so cold starts and ranking outages both return rich feeds under 50 ms."},
        metrics: {"p95":88,"cdnHit":97,"dbLoad":29,"errors":0.1},
        scene: {
          entities: {
            "mix": block(-12, 0, {"color":"blue","glyph":"merge","s":4.2,"h":44,"label":["Feed Mixer","80 ms timeout"]}),
            "ml": block(2, -6, {"color":"purple","glyph":"sparkles","s":3.8,"h":40,"label":["ML Ranker","degraded"],"cpu":0.92,"heat":0.8,"tags":[{"text":"circuit open","tone":"red"}]}),
            "fb": db(2, 6, {"r":1.9,"h":40,"glyph":"clock","label":"Chrono Fallback","tags":[{"text":"200 OK","tone":"green"}]}),
            "u": device(14, 0, {"w":6,"d":6,"label":"happy viewer"}),
          },
          links: {
            "mm": link("mix", "ml", ["mix","ml"], {"heads":"end","style":"dashed"}),
            "mf": link("mix", "fb", ["mix","fb"], {"heads":"end"}),
            "fu": link("fb", "u", ["fb","u"], {"heads":"end"}),
          },
          flows: [
            {"route":["mf","fu"],"kind":"res","rate":2.6},
          ],
        },
      },
      {
        short: "Ops & abuse",
        chapter: "technique",
        title: "Observability, spam filtering, and CDN egress cost control",
        body: [
          "Monitor feed p95 (&lt; 200 ms), fan-out lag (&lt; 5 s), CDN hit (&ge; 96%), and transcode lag (&lt; 10 s). Layer bot-velocity checks, perceptual hashing, and short-TTL signed URLs.",
        ],
        metrics: {"p95":38,"cdnHit":97,"dbLoad":18,"errors":0},
        scene: {
          entities: {
            "cdn": block(-12, 0, {"color":"green","glyph":"globe","s":4.2,"h":46,"label":["Edge CDN","97% hit"],"tags":[{"text":"cost guard","tone":"green"}]}),
            "mon": block(2, -6, {"color":"blue","glyph":"gauge","s":3.8,"h":40,"label":["SLO Dash","lag · hit%"]}),
            "ab": block(2, 6, {"color":"orange","glyph":"ban","s":3.8,"h":40,"label":["Abuse ML","spam / bot"]}),
            "ops": device(14, 0, {"w":6,"d":6,"label":"on-call SRE"}),
          },
          links: {
            "cm": link("cdn", "mon", ["cdn","mon"], {"heads":"end"}),
            "ca": link("cdn", "ab", ["cdn","ab"], {"heads":"end"}),
            "mo": link("mon", "ops", ["mon","ops"], {"heads":"end"}),
          },
          flows: [
            {"route":["cm","mo"],"kind":"ping","rate":1.8},
            {"route":["ca"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap: Instagram & Stories blueprint",
        body: [
          "<b>Hybrid fan-out</b> bounds celebrity storms; the <b>visual photo pipeline + CDN</b> hits 97%+ edge offload; <b>24 h TTL Story partitions</b> expire cleanly; saved ranked pages and sharded counters keep scrolling smooth.",
          "<b>Trade-off:</b> favor availability and speed over strict consistency (2 s feed lag and approximate likes are fine).",
        ],
        callout: {"kind":"next","text":"Next: protect every API with an atomic distributed rate limiter."},
        metrics: {"p95":38,"cdnHit":97,"dbLoad":18,"errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -11, -6, 6, 7, "500M DAU"),
            "cdn": block(-2, -6, {"color":"green","glyph":"globe","s":4.2,"h":44,"label":["Global CDN","97% WebP/HLS"]}),
            "mix": block(-2, 6, {"color":"blue","glyph":"merge","s":4.2,"h":44,"label":["Feed Mixer","hybrid + rank"]}),
            "st": db(12, -6, {"r":1.9,"h":40,"glyph":"hourglass","label":"Stories (24h)","tags":[{"text":"TTL store","tone":"violet"}]}),
            "rds": db(12, 6, {"r":1.9,"h":40,"glyph":"zap","label":"Redis + Celeb","tags":[{"text":"p95 38 ms","tone":"green"}]}),
          },
          links: {
            "uc": link("u", "cdn", ["u","cdn"], {"heads":"end"}),
            "um": link("u", "mix", ["u","mix"], {"heads":"end"}),
            "ms": link("mix", "st", ["mix","st"], {"heads":"end"}),
            "mr": link("mix", "rds", ["mix","rds"], {"heads":"both"}),
          },
          flows: [
            {"route":["uc"],"kind":"res","rate":3.4},
            {"route":["um","mr"],"kind":"req","rate":2},
            {"route":["ms"],"kind":"ping","rate":1.4},
          ],
        },
      },
    ],
  },
  "design-rate-limiter": {
    id: "design-rate-limiter",
    title: "Design Distributed Rate Limiter",
    summary: "Throttle 200K req/s across 50 gateways in < 2 ms using atomic Redis Lua Token Buckets, local L1 deny-caches, and fail-open vs fail-closed rules.",
    minutes: 6,
    level: "intermediate",
    metrics: ["p95","blocked","avail","errors"],
    legend: [["req","allowed"],["poison","429 blocked"],["ping","Redis check"],["write","rule sync"]],
    goals: [
      {"text":"Atomic Redis Lua Token Bucket across 50 gateways","step":0},
      {"text":"Token Bucket vs Leaky Bucket vs Sliding Window Counter","step":5},
      {"text":"L1 local deny-cache + token leases for hot keys","step":6},
      {"text":"Explicit fail-open vs fail-closed on Redis outage","step":9},
    ],
    steps: [
      {
        short: "Redis Lua",
        chapter: "problem",
        title: "Scope: atomic Token Bucket across 50 gateways (&lt; 2 ms overhead)",
        body: [
          "Throttle by <code>user_id</code>, <code>API_key</code>, or <code>IP</code> across stateless gateways, returning <code>429</code> + <code>Retry-After</code> in <b>&lt; 2 ms p99</b>.",
          "Run refill + check + decrement inside one atomic <span class=\"term\">Redis Lua script</span> (~1 ms) to kill burst race conditions.",
        ],
        callout: {"kind":"insight","text":"State failure mode per route upfront — checkout and search usually fail open; login and OTP SMS fail closed."},
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -10, -5, 5, 8, "clients + bots"),
            "gw": block(-1, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["API Gateway","429 guard"],"tags":[{"text":"Retry-After","tone":"green"}]}),
            "r": db(12, -5, {"r":1.9,"h":40,"glyph":"zap","label":"Redis Lua","tags":[{"text":"atomic ~1 ms","tone":"green"}]}),
            "api": block(12, 6, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["Backend","protected ✓"]}),
          },
          links: {
            "a": link("u", "gw", ["u","gw"], {"heads":"end"}),
            "b": link("gw", "r", ["gw","r"], {"heads":"both"}),
            "c": link("gw", "api", ["gw","api"], {"heads":"end"}),
          },
          flows: [
            {"route":["a","c"],"kind":"req","rate":2.6},
            {"route":["b"],"kind":"ping","rate":2.4,"bounce":true},
          ],
        },
      },
      {
        short: "Napkin math",
        chapter: "technique",
        title: "Back-of-the-envelope: QPS, Redis RAM per counter, and shard count",
        body: [
          "<b>100M active keys</b> × ~150 B (<code>{tokens, last_refill_ms}</code> + overhead) = <b>~15 GB RAM</b> — comfortably inside a 6-shard Redis Cluster at 200K peak req/s.",
          "At 200K req/s across 6 Redis shards, each shard processes ~33K simple Lua ops/s — well below a single node’s ~100K/s ceiling.",
        ],
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "gw": block(-13, 0, {"color":"blue","glyph":"balancer","s":4,"h":42,"label":["50 Gateways","200K req/s"]}),
            "r": db(12, 0, {"r":2,"h":44,"glyph":"zap","label":"Redis Cluster","tags":[{"text":"6 shards · 15 GB","tone":"green"}]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-175,"dy":-135}, "Rate Limiter Capacity Math", ["Peak: **200K req/s** in total, 50 gateways","Entry size: ~**150 B** (key + tokens + ts)","100M active keys: **~15 GB RAM**","= Redis Cluster: **6 shards** (~33K scripts/s each)","Budget: **&lt; 2 ms** added p99 per API call","# Only store active keys with auto-TTL"], {"icon":"chart"}),
          },
          links: {
            "gr": link("gw", "r", ["gw","r"], {"heads":"both"}),
          },
          flows: [
            {"route":["gr"],"kind":"ping","rate":2.8,"bounce":true},
          ],
        },
      },
      {
        short: "Naive V1",
        chapter: "problem",
        title: "Naive V1: local in-memory map inside every gateway node",
        body: [
          "Local gateway maps give 0.01 ms speed — but across 50 gateways a 10 req/min limit becomes <b>500 req/min</b>, shifting wildly whenever pods autoscale.",
          "Even sticky sessions fail to fix local maps because mobile users hop cell towers and attackers rotate proxy connections.",
        ],
        metrics: {"p95":1,"blocked":"50× bypass","avail":"99.9%","errors":0},
        scene: {
          entities: {
            "bot": device(-15, 0, {"w":6,"d":6,"label":"scraper bot"}),
            "g1": block(-2, -9, {"color":"orange","glyph":"server","s":3.6,"h":36,"label":["GW 1","10/10"],"tags":[{"text":"isolated","tone":"amber"}]}),
            "g2": block(-2, 0, {"color":"orange","glyph":"server","s":3.6,"h":36,"label":["GW 2","10/10"],"tags":[{"text":"isolated","tone":"amber"}]}),
            "g3": block(-2, 9, {"color":"orange","glyph":"server","s":3.6,"h":36,"label":["GW 50","10/10"],"tags":[{"text":"500 allowed!","tone":"red"}]}),
            "api": block(13, 0, {"color":"orange","glyph":"flame","s":4.2,"h":46,"label":["Backend DB","flooded"],"cpu":0.94,"heat":0.9,"tags":[{"text":"50× limit!","tone":"red"}]}),
          },
          links: {
            "b1": link("bot", "g1", ["bot","g1"], {"heads":"end"}),
            "b2": link("bot", "g2", ["bot","g2"], {"heads":"end"}),
            "b3": link("bot", "g3", ["bot","g3"], {"heads":"end"}),
            "a1": link("g1", "api", ["g1","api"], {"heads":"end"}),
            "a2": link("g2", "api", ["g2","api"], {"heads":"end"}),
            "a3": link("g3", "api", ["g3","api"], {"heads":"end"}),
          },
          flows: [
            {"route":["b1","a1"],"kind":"poison","rate":1.8},
            {"route":["b2","a2"],"kind":"poison","rate":1.8},
            {"route":["b3","a3"],"kind":"poison","rate":1.8},
          ],
        },
      },
      {
        short: "Race condition",
        chapter: "problem",
        title: "The bottleneck: read-modify-write race across shared Redis",
        body: [
          "Separate <code>GET</code> then <code>DECR</code> on shared Redis creates a <span class=\"term\">TOCTOU race</span>: 20 concurrent hits read <code>tokens = 1</code>, all pass, and counter drops to <code>-19</code>.",
          "Distributed locks serialize hot keys and add extra round trips, making atomic single-threaded Lua scripts far faster and simpler.",
        ],
        metrics: {"p95":18,"blocked":"20× lock race","avail":"99.5%","errors":3},
        scene: {
          entities: {
            "g1": block(-13, -5, {"color":"orange","glyph":"server","s":3.8,"h":38,"label":["GW 1","GET → 1"]}),
            "g2": block(-13, 5, {"color":"orange","glyph":"server","s":3.8,"h":38,"label":["GW 2","GET → 1"]}),
            "r": db(1, 0, {"r":2,"h":44,"glyph":"zap","label":"Redis","cpu":0.78,"heat":0.72,"tags":[{"text":"tokens = -19!","tone":"red"}]}),
            "api": block(14, 0, {"color":"orange","glyph":"alert","s":4,"h":42,"label":["Backend","burst leaked"],"cpu":0.85,"heat":0.78}),
          },
          links: {
            "g1r": link("g1", "r", ["g1","r"], {"heads":"both"}),
            "g2r": link("g2", "r", ["g2","r"], {"heads":"both"}),
            "ra": link("r", "api", ["r","api"], {"heads":"end"}),
          },
          flows: [
            {"route":["g1r"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["g2r"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["ra"],"kind":"poison","rate":2.4},
          ],
        },
      },
      {
        short: "Core arch",
        chapter: "solution",
        title: "Core architecture: Gateway middleware + Rules Store + Redis Cluster",
        body: [
          "Run rate limiting in Envoy/gateway middleware before app threads or auth DBs. Push declarative YAML policies from a Config Service and shard Redis by <code>{user_id}</code>.",
          "Hash-tag cluster keys (e.g., <code>rl:{user_42}:api</code>) when evaluating multi-tier rules atomically on one shard.",
        ],
        changes: ["+ Edge GW middleware","+ Rules Config Service","+ Sharded Redis Cluster"],
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["check(key, rule_id, cost)", "  → allowed, remaining, retry_after_ms", "PUT /rules/{id} {match, capacity, rate, on_fail}", "Block: HTTP 429 + Retry-After"], {"icon":"layers"}),
            "u": crowd(-16, -11, -5, 5, 7, "traffic"),
            "gw": block(-3, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Gateway Mesh","429 filter"]}),
            "cfg": db(-3, -9, {"r":1.7,"h":32,"glyph":"settings","label":"Rules Config","tags":[{"text":"hot reload","tone":"violet"}]}),
            "r1": db(9, -6, {"r":1.7,"h":36,"glyph":"zap","label":"Redis S1"}),
            "r2": db(9, 6, {"r":1.7,"h":36,"glyph":"zap","label":"Redis S2"}),
            "api": block(18, 0, {"color":"blue","glyph":"server","s":3.6,"h":40,"label":["Services","clean"]}),
          },
          links: {
            "ug": link("u", "gw", ["u","gw"], {"heads":"end"}),
            "cg": link("cfg", "gw", ["cfg","gw"], {"heads":"end","style":"dashed"}),
            "g1": link("gw", "r1", ["gw","r1"], {"heads":"both"}),
            "g2": link("gw", "r2", ["gw","r2"], {"heads":"both"}),
            "ga": link("gw", "api", ["gw","api"], {"heads":"end"}),
          },
          flows: [
            {"route":["ug","ga"],"kind":"req","rate":2.4},
            {"route":["cg"],"kind":"write","rate":0.9},
            {"route":["g1"],"kind":"ping","rate":2,"bounce":true},
            {"route":["g2"],"kind":"ping","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Algorithms",
        chapter: "technique",
        title: "Deep Dive #1: Choosing the right rate-limiting algorithm",
        body: [
          "<b>Token Bucket</b> (2 numbers/key) allows bursts up to capacity while capping average rate. <b>Leaky Bucket</b> smooths egress into a steady drip.",
          "<b>Fixed Window</b> allows 2× boundary spikes; <b>Sliding Window Counter</b> blends previous + current counts in O(1) RAM to reduce edge bursts (an estimate, not exact).",
        ],
        callout: {"kind":"tip","text":"Token Bucket fits 90% of SaaS APIs; add Leaky Bucket when smoothing writes into fragile legacy backends."},
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["rule: id, match, capacity, refill/s, on_fail", "key rl:{user_id}:{rule_id} (hash tag shards)", "value: tokens, last_refill_ms + TTL"], {"icon":"layers"}),
            "tb": block(-12, -5, {"color":"green","glyph":"gauge","s":3.8,"h":40,"label":["Token Bucket","allows bursts"],"tags":[{"text":"2 floats/key","tone":"green"}]}),
            "lb": block(-12, 6, {"color":"blue","glyph":"hourglass","s":3.8,"h":40,"label":["Leaky Bucket","smooth drip"]}),
            "sw": block(3, 0, {"color":"purple","glyph":"activity","s":4,"h":44,"label":["Sliding Counter","no 2× spike"],"tags":[{"text":"weighted avg","tone":"violet"}]}),
            "rds": db(14, 0, {"r":1.9,"h":42,"glyph":"zap","label":"Lua Script","tags":[{"text":"1 round-trip","tone":"green"}]}),
          },
          links: {
            "ts": link("tb", "sw", ["tb","sw"], {"heads":"end"}),
            "ls": link("lb", "sw", ["lb","sw"], {"heads":"end"}),
            "sr": link("sw", "rds", ["sw","rds"], {"heads":"end"}),
          },
          flows: [
            {"route":["ts","sr"],"kind":"req","rate":1.8},
            {"route":["ls"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Hot keys & L1",
        chapter: "technique",
        title: "Deep Dive #2: Local deny cache and token leases",
        body: [
          "One abusive key at 100K req/s can saturate a Redis shard. Each gateway caches “empty” keys for 1–2 s and rejects them locally.",
          "Batching trades accuracy for load: give each gateway a small <b>token lease</b> (tokens taken in advance). Worst overshoot = gateways × lease, e.g. 50 × 10 = 500.",
        ],
        metrics: {"p95":0.4,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "bot": crowd(-16, -10, -5, 5, 8, "100K/s DDoS"),
            "l1": block(-2, 0, {"color":"green","glyph":"layers","s":4.4,"h":46,"label":["GW L1 Cache","local deny"],"tags":[{"text":"0.1 ms drop","tone":"green"}]}),
            "drop": block(12, 6, {"color":"orange","glyph":"ban","s":3.6,"h":36,"label":["429 Edge","zero Redis"]}),
            "r": db(12, -5, {"r":1.9,"h":40,"glyph":"zap","label":"Redis Sync","tags":[{"text":"flush / 100 ms","tone":"amber"}]}),
          },
          links: {
            "bl": link("bot", "l1", ["bot","l1"], {"heads":"end"}),
            "ld": link("l1", "drop", ["l1","drop"], {"heads":"end"}),
            "lr": link("l1", "r", ["l1","r"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["bl","ld"],"kind":"poison","rate":3.6},
            {"route":["lr"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Edge cases",
        chapter: "technique",
        title: "Edge cases: clock skew, NAT office IPs, and hierarchical limits",
        body: [
          "Compute refill time with <b><code>redis.call(\"TIME\")</code></b> so pod clock skew never leaks quota.",
          "Layer rules hierarchically: prefer authenticated <code>user_id</code> over IP so shared office/university NATs aren’t collateral damage.",
          "Return crisp <code>429</code> bodies naming which rule fired so partner engineers fix loops without filing support tickets.",
        ],
        metrics: {"p95":1.8,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "nat": crowd(-16, -10, -5, 5, 7, "office NAT IP"),
            "gw": block(-1, 0, {"color":"purple","glyph":"listChecks","s":4.2,"h":46,"label":["Rule Stack","user > org > IP"],"tags":[{"text":"no false ban","tone":"green"}]}),
            "r": db(13, 0, {"r":1.9,"h":42,"glyph":"clock","label":"Redis TIME","tags":[{"text":"single clock","tone":"violet"}]}),
          },
          links: {
            "ng": link("nat", "gw", ["nat","gw"], {"heads":"end"}),
            "gr": link("gw", "r", ["gw","r"], {"heads":"both"}),
          },
          flows: [
            {"route":["ng"],"kind":"req","rate":2.2},
            {"route":["gr"],"kind":"ping","rate":2,"bounce":true},
          ],
        },
      },
      {
        short: "Multi-region",
        chapter: "solution",
        title: "Multi-region: local Redis + async CRDT/gossip quota sync",
        body: [
          "Avoid 120 ms WAN hops with <b>regional Redis Clusters</b> synced asynchronously every few seconds via Kafka/gossip additive deltas (a user can pass the limit until the next sync).",
          "For strict prepaid credit billing (not abuse throttling), route quota decrements to a single authoritative region or ledger.",
        ],
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "us": zone(-16, -3, -9, 9, "US-EAST"),
            "eu": zone(3, 16, -9, 9, "EU-WEST"),
            "rUS": db(-9, 0, {"r":1.9,"h":40,"glyph":"zap","label":"Redis US","tags":[{"text":"1.5 ms local","tone":"green"}]}),
            "rEU": db(9, 0, {"r":1.9,"h":40,"glyph":"zap","label":"Redis EU","tags":[{"text":"1.5 ms local","tone":"green"}]}),
          },
          links: {
            "sync": link("rUS", "rEU", ["rUS","rEU"], {"heads":"both","style":"dashed"}),
          },
          flows: [
            {"route":["sync"],"kind":"write","rate":1.4,"bounce":true},
          ],
        },
      },
      {
        short: "Fail open/closed",
        chapter: "technique",
        title: "Reliability: fail-open vs fail-closed when Redis crashes",
        body: [
          "Wrap Redis with a 5 ms timeout and per-route policy: <b>fail-open</b> (+ conservative L1 cap) for feeds/search; <b>fail-closed</b> for login, password reset, and costly OTP SMS.",
        ],
        callout: {"kind":"warn","text":"An attacker can send costly SMS within minutes, so fail closed on OTP endpoints."},
        metrics: {"p95":3,"blocked":"none","avail":"99.99%","errors":0.1},
        scene: {
          entities: {
            "gw": block(-13, 0, {"color":"blue","glyph":"shield","s":4.2,"h":44,"label":["Circuit Breaker","5 ms timeout"]}),
            "r": db(-1, -7, {"r":1.8,"h":36,"glyph":"skull","label":"Redis Down","cpu":0.99,"heat":0.96,"tags":[{"text":"outage","tone":"red"}]}),
            "open": block(12, -5, {"color":"green","glyph":"check","s":3.9,"h":40,"label":["Fail-Open","search / feed"],"tags":[{"text":"keep revenue","tone":"green"}]}),
            "closed": block(12, 6, {"color":"orange","glyph":"lock","s":3.9,"h":40,"label":["Fail-Closed","login / OTP"],"tags":[{"text":"stop drain","tone":"amber"}]}),
          },
          links: {
            "gr": link("gw", "r", ["gw","r"], {"heads":"end","style":"dashed"}),
            "go": link("gw", "open", ["gw","open"], {"heads":"end"}),
            "gc": link("gw", "closed", ["gw","closed"], {"heads":"end"}),
          },
          flows: [
            {"route":["go"],"kind":"req","rate":2.2},
            {"route":["gc"],"kind":"poison","rate":1.4},
          ],
        },
      },
      {
        short: "Ops & headers",
        chapter: "technique",
        title: "Observability, shadow mode, and client-friendly headers",
        body: [
          "Roll new limits in <b>shadow mode</b> for 48 h before blocking paying customers. Emit <code>X-RateLimit-*</code> and jittered <code>Retry-After</code> headers; alert on Lua p99 &gt; 3 ms and evictions.",
          "Tag metrics by rule ID and tier to catch misconfigured enterprise quotas before renewal calls.",
        ],
        metrics: {"p95":2,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "gw": block(-12, 0, {"color":"green","glyph":"shield","s":4.2,"h":44,"label":["GW Middleware","shadow / enforce"]}),
            "hdr": block(2, -6, {"color":"blue","glyph":"info","s":3.8,"h":38,"label":["429 Headers","Retry-After"]}),
            "mon": block(2, 6, {"color":"purple","glyph":"chartLine","s":3.8,"h":38,"label":["Telemetry","429 spike alert"]}),
            "cli": device(14, 0, {"w":6,"d":6,"label":"SDK backoff"}),
          },
          links: {
            "gh": link("gw", "hdr", ["gw","hdr"], {"heads":"end"}),
            "gm": link("gw", "mon", ["gw","mon"], {"heads":"end"}),
            "hc": link("hdr", "cli", ["hdr","cli"], {"heads":"end"}),
          },
          flows: [
            {"route":["gh","hc"],"kind":"res","rate":2},
            {"route":["gm"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap: Distributed Rate Limiter blueprint",
        body: [
          "Atomic <b>Redis Lua Token Bucket</b> (using Redis clock), <b>L1 deny-cache + token leases</b> for hot keys, regional Redis + async gossip, shadow rollouts, and per-route fail-open/closed.",
          "<b>Trade-off:</b> when latency matters most, accept a bounded overshoot (gateways × lease) over global locking.",
        ],
        callout: {"kind":"next","text":"Next: render the planet and route NYC → LA in milliseconds."},
        metrics: {"p95":1.5,"blocked":"none","avail":"99.99%","errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -11, -5, 5, 8, "clients + bots"),
            "gw": block(-2, 0, {"color":"green","glyph":"shield","s":4.4,"h":46,"label":["Edge GW + L1","shadow / 429"],"tags":[{"text":"1.5 ms p95","tone":"green"}]}),
            "r": db(12, -6, {"r":1.9,"h":40,"glyph":"zap","label":"Redis Lua","tags":[{"text":"atomic TIME","tone":"green"}]}),
            "api": block(12, 6, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["API Fleet","99.99% ✓"]}),
          },
          links: {
            "ug": link("u", "gw", ["u","gw"], {"heads":"end"}),
            "gr": link("gw", "r", ["gw","r"], {"heads":"both"}),
            "ga": link("gw", "api", ["gw","api"], {"heads":"end"}),
          },
          flows: [
            {"route":["ug","ga"],"kind":"req","rate":2.6},
            {"route":["gr"],"kind":"ping","rate":2,"bounce":true},
          ],
        },
      },
    ],
  },
  "design-google-maps": {
    id: "design-google-maps",
    title: "Design Google Maps & Routing",
    summary: "Serve global vector map tiles via CDN, index POI/spatial cells with Quadtrees, route NYC → LA in 18 ms using Contraction Hierarchies / CRP, and fuse live GPS traffic.",
    minutes: 6,
    level: "advanced",
    metrics: ["p95","cdnHit","complexity","errors"],
    legend: [["res","map tile"],["req","route query"],["telemetry","GPS probe"],["ping","ETA / traffic"]],
    goals: [
      {"text":"Vector tiles (4^z) on CDN + Quadtree spatial lookup","step":1},
      {"text":"Why plain Dijkstra fails across 100M+ road nodes","step":2},
      {"text":"Weighted road graph, Contraction Hierarchies & CRP","step":5},
      {"text":"Kafka/Flink GPS probes, HMM map matching & ETA ML","step":6},
      {"text":"Offline packs, historical fallback & spoofing defense","step":9},
    ],
    steps: [
      {
        short: "Scope",
        chapter: "problem",
        title: "Scope: map viewing, live GPS navigation, and millisecond routing",
        body: [
          "Three core subsystems: <b>Map Rendering</b> (smooth pan/zoom), <b>Routing & ETA</b> (fastest path with traffic), and <b>GPS Ingestion</b>. Targets: tile p95 <b>&lt; 50 ms</b>, route <b>&lt; 200 ms</b>, <b>99.99% avail</b>.",
        ],
        callout: {"kind":"insight","text":"Keep Street View, reviews, and transit schedules out of scope until the core tile + routing loop is airtight."},
        metrics: {"p95":42,"cdnHit":98,"complexity":"O(1) tile","errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -10, -5, 5, 7, "1B phones"),
            "tiles": block(0, -6, {"color":"green","glyph":"map","s":4,"h":42,"label":["Tile CDN","pan & zoom"]}),
            "route": block(0, 6, {"color":"blue","glyph":"route","s":4,"h":42,"label":["Routing API","ETA + path"]}),
            "gps": block(13, 0, {"color":"purple","glyph":"signal","s":3.9,"h":42,"label":["Location Ingest","live probes"]}),
          },
          links: {
            "ut": link("u", "tiles", ["u","tiles"], {"heads":"end"}),
            "ur": link("u", "route", ["u","route"], {"heads":"end"}),
            "ug": link("route", "gps", ["route","gps"], {"heads":"both"}),
          },
          flows: [
            {"route":["ut"],"kind":"res","rate":2.8},
            {"route":["ur"],"kind":"req","rate":1.8},
            {"route":["ug"],"kind":"telemetry","rate":1.5,"bounce":true},
          ],
        },
      },
      {
        short: "Tiles & CH math",
        chapter: "technique",
        title: "Tiles (4^z), Quadtree spatial index & CH math",
        body: [
          "Web Mercator splits earth into <b><code>4^z</code> square tiles</b>; a <span class=\"term\">Quadtree</span> subdivides dense cities recursively while leaving oceans coarse — keeping ~30 KB vector tiles hot on <b>CDN PoPs</b>.",
          "Across <b>100M+ road edges</b>, <span class=\"term\">Contraction Hierarchies (CH)</span> precompute highway shortcuts so NYC → LA finishes in ~15 ms.",
          "Over 70% of earth tiles are empty ocean or desert — Quadtree pruning and CDN caching cut storage and egress dramatically.",
        ],
        metrics: {"p95":28,"cdnHit":98,"complexity":"CH graph","errors":0},
        scene: {
          entities: {
            "cdn": block(-13, -5, {"color":"green","glyph":"map","s":4,"h":42,"label":["Tile CDN","z/x/y vector"]}),
            "ch": block(-13, 6, {"color":"blue","glyph":"route","s":4,"h":42,"label":["CH Graph","15 ms route"]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-155,"dy":-140}, "Google Maps Capacity Math (1B MAU)", ["Tiles at z=16: 4¹⁶ ≈ **4.3B** (mostly empty/sea)","Vector tile size: ~**30 KB** (vs 200 KB PNG)","Global tile set: ~**100 TB** (CDN cached)","Active GPS drivers: ~**20M** ping / 15 s","= Location writes: **~1.3M updates/s**","= CH route query: **~15 ms** across US"], {"icon":"chart"}),
          },
          links: {
            "cc": link("cdn", "ch", ["cdn","ch"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["cc"],"kind":"res","rate":1.4},
          ],
        },
      },
      {
        short: "Naive V1",
        chapter: "problem",
        title: "Naive V1: render PNGs live and run plain Dijkstra on one graph DB",
        body: [
          "Live PNG rasterization burns CPU, and plain <b>Dijkstra</b> on a weighted SQL road graph expands millions of residential alleys before hitting a freeway — taking <b>15+ seconds</b>.",
          "A* heuristics shrink Dijkstra’s search cone roughly 5×, yet still touch far too many local streets on coast-to-coast routes.",
        ],
        metrics: {"p95":14500,"cdnHit":0,"complexity":"O(V log V)","errors":9},
        scene: {
          entities: {
            "u": device(-15, 0, {"w":6,"d":6,"label":"NYC → LA phone"}),
            "gis": block(-2, -6, {"color":"orange","glyph":"layers","s":4,"h":42,"label":["Live Raster","slow PNG"],"cpu":0.93,"heat":0.88,"tags":[{"text":"no CDN","tone":"red"}]}),
            "dij": db(12, 4, {"r":2,"h":46,"glyph":"database","label":"Full Road Graph","cpu":0.98,"heat":0.95,"tags":[{"text":"14 s Dijkstra!","tone":"red"}]}),
          },
          links: {
            "ug": link("u", "gis", ["u","gis"], {"heads":"end"}),
            "ud": link("u", "dij", ["u","dij"], {"heads":"end"}),
          },
          flows: [
            {"route":["ug"],"kind":"res","rate":1.6},
            {"route":["ud"],"kind":"req","rate":2.2},
          ],
        },
      },
      {
        short: "Bottlenecks",
        chapter: "problem",
        title: "Bottlenecks: graph memory footprint & 1.3M GPS writes/sec",
        body: [
          "Planet graphs with turn rules don’t fit comfortably in naive single-node DBs, and mutating edge weights per GPS ping thrashes caches. 20M phones pinging every second = 20M writes/s unless batched.",
          "Batching GPS probes cuts cellular radio wake-ups too — saving mobile battery while shrinking ingestion QPS 15×.",
        ],
        metrics: {"p95":8200,"cdnHit":40,"complexity":"O(V log V)","errors":5},
        scene: {
          entities: {
            "cars": crowd(-16, -10, -5, 5, 8, "20M drivers"),
            "ing": block(-2, 0, {"color":"orange","glyph":"flame","s":4.2,"h":46,"label":["GPS Receiver","20M writes/s!"],"cpu":0.96,"heat":0.93,"tags":[{"text":"battery + QPS","tone":"red"}]}),
            "g": db(12, 0, {"r":2,"h":46,"glyph":"network","label":"Mono Graph","cpu":0.92,"heat":0.88,"tags":[{"text":"RAM thrash","tone":"red"}]}),
          },
          links: {
            "ci": link("cars", "ing", ["cars","ing"], {"heads":"end"}),
            "ig": link("ing", "g", ["ing","g"], {"heads":"end"}),
          },
          flows: [
            {"route":["ci"],"kind":"telemetry","rate":4.2},
            {"route":["ig"],"kind":"write","rate":3.4},
          ],
        },
      },
      {
        short: "Core arch",
        chapter: "solution",
        title: "Core architecture: Tile CDN, Routing Tiles, and Traffic Stream",
        body: [
          "Precompute offline Protobuf <b>vector tiles (<code>z/x/y</code>)</b> onto S3 + CDN and compile <b>partitioned routing tiles</b> with highway shortcuts.",
          "Online Route Planners read RAM tiles + Live Traffic speeds to return top-3 ETAs in milliseconds.",
          "Keep tile rendering and routing services decoupled so map-label refreshes never require reloading routing graphs.",
        ],
        changes: ["+ CDN vector tiles","+ Hierarchical routing tiles","+ Batched GPS → Kafka"],
        metrics: {"p95":45,"cdnHit":98,"complexity":"CH graph","errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["GET /tiles/{ver}/{z}/{x}/{y} → vector tile", "GET /route?from=&to=&mode= → path, eta", "POST /locations {[lat, lng, ts, speed]}"], {"icon":"layers"}),
            "u": crowd(-16, -11, -5, 5, 6, "phones"),
            "cdn": block(-2, -9, {"color":"green","glyph":"map","s":4,"h":40,"label":["Tile CDN","z/x/y vector"],"tags":[{"text":"98% hit","tone":"green"}]}),
            "rp": block(-2, 0, {"color":"blue","glyph":"route","s":4.2,"h":44,"label":["Route Planner","A* + CH"]}),
            "ing": block(-2, 9, {"color":"purple","glyph":"signal","s":4,"h":38,"label":["Loc Ingest","15 s batch"]}),
            "tr": db(12, 4, {"r":1.9,"h":40,"glyph":"clock","label":"Live Traffic","tags":[{"text":"seg speeds","tone":"amber"}]}),
            "gt": db(12, -5, {"r":1.9,"h":40,"glyph":"layers","label":"Routing Tiles","tags":[{"text":"super-graph","tone":"green"}]}),
          },
          links: {
            "uc": link("u", "cdn", ["u","cdn"], {"heads":"end"}),
            "ur": link("u", "rp", ["u","rp"], {"heads":"end"}),
            "ui": link("u", "ing", ["u","ing"], {"heads":"end"}),
            "rg": link("rp", "gt", ["rp","gt"], {"heads":"both"}),
            "rt": link("rp", "tr", ["rp","tr"], {"heads":"both"}),
            "it": link("ing", "tr", ["ing","tr"], {"heads":"end"}),
          },
          flows: [
            {"route":["uc"],"kind":"res","rate":2.6},
            {"route":["ur"],"kind":"req","rate":1.8},
            {"route":["rg"],"kind":"ping","rate":1.4,"bounce":true},
            {"route":["ui","it"],"kind":"telemetry","rate":2},
          ],
        },
      },
      {
        short: "Deep dive: CH",
        chapter: "technique",
        title: "Weighted Graph + Contraction Hierarchies (NYC → LA)",
        body: [
          "Model intersections as nodes and roads as <b>weighted directed edges</b> (travel time + turn penalties). Partition into <b>Local → Arterial → Highway</b> tiles with precomputed border-node shortcuts.",
          "Bidirectional search climbs from Brooklyn to I-80 and LA to I-10 — touching <b>~1,000 nodes instead of 100M</b> (~18 ms).",
        ],
        callout: {"kind":"insight","text":"Precomputed shortcuts turn O(V log V) continental scans into fast highway hops."},
        metrics: {"p95":18,"cdnHit":98,"complexity":"CH graph","errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (partition by map tile)", ["nodes PK (tile_id, node_id): lat, lng", "edges PK (tile_id, from, to): length, time", "shortcuts (from_border, to_border): time", "traffic PK edge_id: speed, updated_at"], {"icon":"layers"}),
            "nyc": device(-15, 0, {"w":6,"d":6,"label":"NYC local"}),
            "l1": block(-5, -6, {"color":"slab","glyph":"signpost","s":3.6,"h":36,"label":["NY Tile","exit → I-80"]}),
            "hwy": block(5, 0, {"color":"blue","glyph":"waypoints","s":4.4,"h":48,"label":["Highway Tier","super-edges"],"tags":[{"text":"1,000× faster","tone":"green"}]}),
            "l2": block(-5, 6, {"color":"slab","glyph":"signpost","s":3.6,"h":36,"label":["LA Tile","I-10 → exit"]}),
            "la": device(15, 0, {"w":6,"d":6,"label":"LA local"}),
          },
          links: {
            "n1": link("nyc", "l1", ["nyc","l1"], {"heads":"end"}),
            "l1h": link("l1", "hwy", ["l1","hwy"], {"heads":"end"}),
            "hl": link("hwy", "la", ["hwy","la"], {"heads":"end"}),
            "l2h": link("l2", "hwy", ["l2","hwy"], {"heads":"end"}),
          },
          flows: [
            {"route":["n1","l1h","hl"],"kind":"req","rate":2.3},
            {"route":["l2h"],"kind":"ping","rate":1.5},
          ],
        },
      },
      {
        short: "Deep dive: ETA",
        chapter: "technique",
        title: "Deep Dive #2: Live Traffic ingestion, map matching, and ETA ML",
        body: [
          "Phones batch GPS every <b>15 s</b> (15× fewer writes, lower battery). Kafka → Flink runs HMM <span class=\"term\">map matching</span> to snap noisy dots onto true road segments.",
          "Blend live 2–5 min speeds with historical rush-hour baselines and an ML ETA model (lights, turns, rain).",
          "Blend HMM map matching with confidence filters so cars parked under overpasses never drag freeway speed estimates down.",
        ],
        metrics: {"p95":22,"cdnHit":98,"complexity":"CH graph","errors":0},
        scene: {
          entities: {
            "cars": crowd(-16, -11, -5, 5, 7, "GPS 15s batch"),
            "kaf": queue(-6, 0, 5, [1,0], {}),
            "hmm": block(3, -6, {"color":"purple","glyph":"target","s":4,"h":42,"label":["Map Match","snap to road"]}),
            "ml": block(3, 6, {"color":"green","glyph":"sparkles","s":4,"h":42,"label":["ETA ML","live + hist"]}),
            "tr": db(15, 0, {"r":1.9,"h":42,"glyph":"clock","label":"Traffic DB","tags":[{"text":"2 min fresh","tone":"green"}]}),
          },
          links: {
            "ck": link("cars", "kaf", ["cars","kaf"], {"heads":"end"}),
            "kh": link("kaf", "hmm", ["kaf","hmm"], {"heads":"end"}),
            "ht": link("hmm", "tr", ["hmm","tr"], {"heads":"end"}),
            "mt": link("ml", "tr", ["ml","tr"], {"heads":"both"}),
          },
          flows: [
            {"route":["ck","kh","ht"],"kind":"telemetry","rate":2.6},
            {"route":["mt"],"kind":"ping","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Edge cases",
        chapter: "technique",
        title: "Edge cases: GPS tunnels, road closures, and dynamic rerouting",
        body: [
          "Static CH breaks when an accident closes a bridge. <span class=\"term\">Customizable Route Planning (CRP)</span> keeps the topology fixed and updates only affected cell shortcut weights in milliseconds.",
          "Dead-reckon through tunnels using gyroscope/accelerometer until GPS returns.",
          "Notify active navigators over push/WebSocket only when a detour saves meaningful time (e.g., > 3 minutes) to prevent route flapping.",
        ],
        metrics: {"p95":25,"cdnHit":98,"complexity":"CRP graph","errors":0},
        scene: {
          entities: {
            "acc": device(-15, 0, {"w":6,"d":6,"label":"bridge closed!"}),
            "crp": block(-1, 0, {"color":"yellow","glyph":"refresh","s":4.2,"h":46,"label":["CRP Updater","re-weight cell"],"tags":[{"text":"ms rebuild","tone":"green"}]}),
            "alt": block(13, -5, {"color":"green","glyph":"route","s":3.8,"h":40,"label":["Detour Route","+6 min faster"]}),
            "push": block(13, 6, {"color":"blue","glyph":"bell","s":3.8,"h":40,"label":["Nav Push","reroute now"]}),
          },
          links: {
            "ac": link("acc", "crp", ["acc","crp"], {"heads":"end"}),
            "ca": link("crp", "alt", ["crp","alt"], {"heads":"end"}),
            "cp": link("crp", "push", ["crp","push"], {"heads":"end"}),
          },
          flows: [
            {"route":["ac","ca"],"kind":"req","rate":2},
            {"route":["cp"],"kind":"ping","rate":2.2},
          ],
        },
      },
      {
        short: "Vector & offline",
        chapter: "solution",
        title: "Vector tiles, WebGL rendering, and offline map packs",
        body: [
          "Protobuf vector tiles rendered via WebGL/Metal cut bandwidth ~85%, stay razor-sharp when rotated, and restyle dark/traffic layers without re-fetching. Bundle regional offline packs (~150 MB) for dead zones.",
          "Delta-patch offline packs monthly so travelers download tiny diffs instead of re-fetching full regional graphs.",
        ],
        metrics: {"p95":24,"cdnHit":98,"complexity":"O(1) tile","errors":0},
        scene: {
          entities: {
            "s3": db(-13, 0, {"r":1.9,"h":42,"glyph":"box","label":"Vector S3","tags":[{"text":"Protobuf .mvt","tone":"violet"}]}),
            "cdn": block(0, 0, {"color":"green","glyph":"globe","s":4.4,"h":46,"label":["Global CDN","−85% bytes"],"tags":[{"text":"98% hit","tone":"green"}]}),
            "u": crowd(10, 16, -6, 6, 7, "WebGL + offline"),
          },
          links: {
            "sc": link("s3", "cdn", ["s3","cdn"], {"heads":"end"}),
            "cu": link("cdn", "u", ["cdn","u"], {"heads":"end"}),
          },
          flows: [
            {"route":["sc"],"kind":"write","rate":1.1},
            {"route":["cu"],"kind":"res","rate":3.4},
          ],
        },
      },
      {
        short: "Reliability",
        chapter: "technique",
        title: "Reliability: traffic-free fallback & atomic tile version cutover",
        body: [
          "If Flink/Traffic stalls, fall back transparently to historical speed profiles. Version tiles immutably (<code>/tiles/v2026.12/{z}/{x}/{y}</code>) for instant rollback on bad map edits.",
        ],
        metrics: {"p95":28,"cdnHit":98,"complexity":"CRP graph","errors":0},
        scene: {
          entities: {
            "rp": block(-12, 0, {"color":"blue","glyph":"route","s":4.2,"h":44,"label":["Route Planner","version pinned"]}),
            "live": db(2, -6, {"r":1.8,"h":36,"glyph":"alert","label":"Live Traffic","cpu":0.9,"heat":0.85,"tags":[{"text":"stalled","tone":"red"}]}),
            "hist": db(2, 6, {"r":1.8,"h":38,"glyph":"database","label":"Hist Baseline","tags":[{"text":"fallback ✓","tone":"green"}]}),
            "u": device(14, 0, {"w":6,"d":6,"label":"turn-by-turn"}),
          },
          links: {
            "rl": link("rp", "live", ["rp","live"], {"heads":"end","style":"dashed"}),
            "rh": link("rp", "hist", ["rp","hist"], {"heads":"end"}),
            "hu": link("hist", "u", ["hist","u"], {"heads":"end"}),
          },
          flows: [
            {"route":["rh","hu"],"kind":"res","rate":2.3},
          ],
        },
      },
      {
        short: "Ops & abuse",
        chapter: "technique",
        title: "Monitoring, GPS spoofing defense, and geocoding cost control",
        body: [
          "Monitor ETA calibration error, route p99, CDN hit %, and traffic staleness (&gt; 5 min). Filter spoofed speeds (250 km/h city teleports) via median/MAD reputation checks.",
          "Alert if any metro area lacks fresh GPS probes past 5 minutes so stale traffic speeds never mislead commuters.",
        ],
        metrics: {"p95":20,"cdnHit":98,"complexity":"CRP graph","errors":0},
        scene: {
          entities: {
            "spoof": device(-15, 0, {"w":6,"d":6,"label":"99 spoof phones"}),
            "filt": block(-2, 0, {"color":"orange","glyph":"shield","s":4.2,"h":44,"label":["Anomaly Guard","velocity + rep"],"tags":[{"text":"jam blocked","tone":"green"}]}),
            "eta": block(12, -5, {"color":"blue","glyph":"gauge","s":3.8,"h":40,"label":["ETA Calib","actual vs pred"]}),
            "tr": db(12, 6, {"r":1.8,"h":38,"glyph":"clock","label":"Clean Traffic"}),
          },
          links: {
            "sf": link("spoof", "filt", ["spoof","filt"], {"heads":"end"}),
            "fe": link("filt", "eta", ["filt","eta"], {"heads":"end"}),
            "ft": link("filt", "tr", ["filt","tr"], {"heads":"end"}),
          },
          flows: [
            {"route":["sf"],"kind":"telemetry","rate":1.8},
            {"route":["fe","ft"],"kind":"ping","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap: Google Maps & Routing blueprint",
        body: [
          "<b>Quadtree + CDN vector tiles</b> (98%+ hit rate), <b>weighted road graph + CH / CRP</b> (~18 ms continental routing), and <b>15 s GPS → Kafka/Flink HMM → ML ETA</b>.",
          "<b>Trade-off:</b> pure CH is fastest (~15 ms) but slow to rebuild; CRP (~20 ms) updates live traffic cells in milliseconds.",
        ],
        callout: {"kind":"next","text":"Next: crawl billions of web pages politely with Bloom Filters and SimHash."},
        metrics: {"p95":18,"cdnHit":98,"complexity":"CRP graph","errors":0},
        scene: {
          entities: {
            "u": crowd(-16, -11, -5, 5, 7, "1B phones"),
            "cdn": block(-2, -6, {"color":"green","glyph":"map","s":4.2,"h":44,"label":["Vector CDN","98% hit"]}),
            "crp": block(-2, 6, {"color":"blue","glyph":"route","s":4.2,"h":44,"label":["CRP Router","18 ms NYC→LA"]}),
            "tr": db(12, 0, {"r":2,"h":44,"glyph":"clock","label":"Live Traffic","tags":[{"text":"HMM + ETA ML","tone":"violet"}]}),
          },
          links: {
            "uc": link("u", "cdn", ["u","cdn"], {"heads":"end"}),
            "ur": link("u", "crp", ["u","crp"], {"heads":"end"}),
            "rt": link("crp", "tr", ["crp","tr"], {"heads":"both"}),
            "ut": link("u", "tr", ["u","tr"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["uc"],"kind":"res","rate":3},
            {"route":["ur"],"kind":"req","rate":1.8},
            {"route":["rt"],"kind":"ping","rate":1.5,"bounce":true},
            {"route":["ut"],"kind":"telemetry","rate":1.8},
          ],
        },
      },
    ],
  },
  "design-web-crawler": {
    id: "design-web-crawler",
    title: "Design a Web Crawler",
    summary: "Crawl billions of pages politely — Mercator priority vs politeness queues, Bloom Filter URL dedupe, SimHash near-duplicates, async DNS, and spider-trap guards.",
    minutes: 6,
    level: "advanced",
    metrics: ["throughput","dedupe","p95","errors"],
    legend: [["write","URL queue"],["req","polite fetch"],["ping","DNS / Bloom"],["res","stored page"]],
    goals: [
      {"text":"Politeness priority queues & robots.txt compliance","step":0},
      {"text":"Capacity math: 1B pages/mo & 12 GB Bloom Filter RAM","step":1},
      {"text":"Two-tier Mercator URL Frontier (priority + min-heap host)","step":5},
      {"text":"Bloom Filter + SimHash near-duplicate detection","step":6},
      {"text":"Spider traps, async DNS, JS pool & consistent-hash shards","step":7},
    ],
    steps: [
      {
        short: "Frontier",
        chapter: "problem",
        title: "Scope: crawl billions of pages politely & skip duplicates",
        body: [
          "Fetch billions of pages for indexing: prioritize fresh/high-value URLs, respect <code>robots.txt</code>, stay polite per host, and skip duplicates.",
          "Four pillars: <b>URL Frontier</b>, local <b>DNS cache</b>, <b>Bloom Filter</b> seen-set, and <b>SimHash</b> content dedupe.",
        ],
        callout: {"kind":"insight","text":"Canonicalize URLs early (lowercase host, strip fragments & <code>utm_*</code> params) so duplicates never enter the Frontier."},
        metrics: {"throughput":24000,"dedupe":"0","p95":180,"errors":0.4},
        scene: {
          entities: {
            "fr": queue(-14, 0, 5, [1,0], {}),
            "fetch": block(-2, 0, {"color":"green","glyph":"globe","s":4.2,"h":46,"label":["Fetchers","robots.txt ✓"],"tags":[{"text":"polite rate","tone":"green"}]}),
            "bf": db(12, -6, {"r":1.9,"h":38,"glyph":"filter","label":"Bloom Filter","tags":[{"text":"RAM dedupe","tone":"violet"}]}),
            "store": db(12, 6, {"r":1.9,"h":40,"glyph":"box","label":"Page Store","tags":[{"text":"compressed","tone":"green"}]}),
          },
          links: {
            "a": link("fr", "fetch", ["fr","fetch"], {"heads":"end"}),
            "b": link("fetch", "bf", ["fetch","bf"], {"heads":"both"}),
            "c": link("fetch", "store", ["fetch","store"], {"heads":"end"}),
          },
          flows: [
            {"route":["a","c"],"kind":"write","rate":2.6},
            {"route":["b"],"kind":"ping","rate":2.2,"bounce":true,"tag":"BLOOM"},
          ],
        },
      },
      {
        short: "Napkin math",
        chapter: "technique",
        title: "Back-of-the-envelope: pages/sec, storage, and Bloom Filter RAM",
        body: [
          "1B pages a month (~50 KB gzipped) is 50 TB, about 400 pages/s. Size for more: 24K pages/s reads 1B again in ~12 hours, so you can recrawl often.",
          "A <b>Bloom Filter</b> (a small set that can wrongly say “seen”) for 10B URLs at 1% error needs ~12 GB (about 9.6 bits per URL).",
        ],
        metrics: {"throughput":24000,"dedupe":"0","p95":190,"errors":0.4},
        scene: {
          entities: {
            "fetch": block(-13, 0, {"color":"green","glyph":"globe","s":4,"h":42,"label":["Fetcher Fleet","24K pages/s"]}),
            "store": db(12, 0, {"r":2,"h":44,"glyph":"box","label":"Object Store","tags":[{"text":"600 TB / yr","tone":"amber"}]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-175,"dy":-135}, "Web Crawler Capacity Math (1B / mo)", ["Avg rate (per cluster): **400 pages/s**","Compressed HTML (50 KB): **50 TB/month**","5-year web archive: **~3 PB** raw","URLs in RAM (raw strings): ~**1 TB**","= Bloom filter (1% FP, 10B): **~12 GB RAM**","# 80× RAM savings for URL-seen checks"], {"icon":"chart"}),
          },
          links: {
            "fs": link("fetch", "store", ["fetch","store"], {"heads":"end"}),
          },
          flows: [
            {"route":["fs"],"kind":"write","rate":2.2},
          ],
        },
      },
      {
        short: "Naive V1",
        chapter: "problem",
        title: "Naive V1: single BFS queue + synchronous HTTP workers",
        body: [
          "Single-BFS workers slam one small blog 1,000 req/s (IP ban!), stall on blocking OS DNS, and loop infinitely inside calendar URLs (<code>/events?day=2099-04-12</code>).",
          "Async event loops let one crawler node juggle thousands of slow TCP sockets concurrently without blocking OS threads.",
        ],
        metrics: {"throughput":900,"dedupe":"loops ∞","p95":2400,"errors":18},
        scene: {
          entities: {
            "q": queue(-15, 0, 6, [1,0], {}),
            "w": block(-2, 0, {"color":"orange","glyph":"bug","s":4.2,"h":46,"label":["Naive BFS","no politeness"],"cpu":0.91,"heat":0.86,"tags":[{"text":"IP banned!","tone":"red"}]}),
            "site": block(12, 0, {"color":"orange","glyph":"skull","s":4,"h":42,"label":["Small Blog","503 / DDoS’d"],"cpu":0.99,"heat":0.97}),
          },
          links: {
            "qw": link("q", "w", ["q","w"], {"heads":"end"}),
            "ws": link("w", "site", ["w","site"], {"heads":"end"}),
          },
          flows: [
            {"route":["qw","ws"],"kind":"req","rate":4.2},
          ],
        },
      },
      {
        short: "Bottlenecks",
        chapter: "problem",
        title: "Three bottlenecks: DNS stalls, duplicate pages, and bad politeness",
        body: [
          "Three bottlenecks: slow blocking <b>DNS</b> (50–300 ms), <b>URL/mirror duplicates</b> (<code>?utm=1</code>), and unbounded <b>spider traps</b> wasting crawl budget.",
          "Skip <code>rel=\"nofollow\"</code> links and user-generated spam rings so low-value link farms don’t starve important pages.",
        ],
        metrics: {"throughput":2400,"dedupe":"42% dupes","p95":1400,"errors":9},
        scene: {
          entities: {
            "fetch": block(-13, 0, {"color":"orange","glyph":"globe","s":4,"h":42,"label":["Fetchers","threads blocked"],"cpu":0.86,"heat":0.78}),
            "dns": block(1, -6, {"color":"yellow","glyph":"hourglass","s":3.8,"h":38,"label":["OS DNS","300 ms stall"],"cpu":0.94,"heat":0.85,"tags":[{"text":"bottleneck","tone":"red"}]}),
            "trap": block(1, 6, {"color":"orange","glyph":"replay","s":3.8,"h":38,"label":["Spider Trap","∞ calendar"],"tags":[{"text":"looping","tone":"red"}]}),
            "db1": db(14, 0, {"r":1.9,"h":42,"glyph":"box","label":"Page Store","tags":[{"text":"42% waste","tone":"amber"}]}),
          },
          links: {
            "fd": link("fetch", "dns", ["fetch","dns"], {"heads":"both"}),
            "ft": link("fetch", "trap", ["fetch","trap"], {"heads":"end"}),
            "fs": link("fetch", "db1", ["fetch","db1"], {"heads":"end"}),
          },
          flows: [
            {"route":["fd"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["ft"],"kind":"write","rate":2.6},
            {"route":["fs"],"kind":"res","rate":1.4},
          ],
        },
      },
      {
        short: "Core arch",
        chapter: "solution",
        title: "Core architecture: Frontier → Fetchers → Parser → Dedupe loop",
        body: [
          "Closed-loop pipeline: <b>Frontier</b> → async <b>Fetchers</b> (local DNS + <code>robots.txt</code>) → <b>Parser</b> → <b>SimHash</b> dedupe → URL normalizer + <b>Bloom Filter</b> → back to Frontier.",
          "Separate DNS resolution, HTML fetching, parsing, and index storage so slow parsers never idle network sockets.",
        ],
        changes: ["+ Priority + politeness Frontier","+ Async DNS & robots cache","+ SimHash + Bloom dedupe"],
        metrics: {"throughput":24000,"dedupe":"0","p95":175,"errors":0.4},
        scene: {
          entities: {
            "fr": block(-14, 0, {"color":"blue","glyph":"listOrdered","s":4,"h":44,"label":["URL Frontier","priority + host"]}),
            "ft": block(-3, 0, {"color":"green","glyph":"globe","s":4.2,"h":46,"label":["Async Fetcher","DNS + robots"]}),
            "pa": block(8, -6, {"color":"purple","glyph":"code","s":3.8,"h":38,"label":["HTML Parser","extract links"]}),
            "st": db(8, 6, {"r":1.8,"h":38,"glyph":"box","label":"Page Store","tags":[{"text":"SimHash ok","tone":"green"}]}),
            "bf": db(17, 0, {"r":1.7,"h":34,"glyph":"filter","label":"Bloom Seen"}),
            "pipe": panel({}, "Web Crawl Pipeline", [], {"corner":"tr","icon":"globe","chart":"pipeline","stages":[{"label":"Frontier","value":"heap","sub":"polite/host","tone":"blue"},{"label":"Dedupe","value":"Bloom","sub":"10 bits/URL","tone":"violet"},{"label":"Fetch","value":"async","sub":"DNS + ETag","tone":"green"},{"label":"Index","value":"SimHash","sub":"Hamming ≤3","tone":"amber"}]}),
          },
          links: {
            "ff": link("fr", "ft", ["fr","ft"], {"heads":"end"}),
            "fp": link("ft", "pa", ["ft","pa"], {"heads":"end"}),
            "fs": link("ft", "st", ["ft","st"], {"heads":"end"}),
            "pb": link("pa", "bf", ["pa","bf"], {"heads":"end"}),
            "bfr": link("bf", "fr", ["bf","fr"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ff","fs"],"kind":"write","rate":2.4},
            {"route":["fp","pb"],"kind":"req","rate":2.2,"tag":"BLOOM"},
            {"route":["bfr"],"kind":"ping","rate":1.5},
          ],
        },
      },
      {
        short: "Deep dive: Frontier",
        chapter: "technique",
        title: "Politeness Priority Queue: two-tier Mercator Frontier",
        body: [
          "<b>Front Queues (Priority)</b> rank URLs by PageRank, freshness, and change rate.",
          "<b>Back Queues (Politeness)</b> isolate <b>one FIFO queue per host</b> inside a <b>min-heap keyed by <code>next_allowed_fetch_time</code></b> — guaranteeing no worker ever hammers the same domain early.",
        ],
        callout: {"kind":"insight","text":"Priority chooses <i>what</i> matters; the per-host min-heap enforces <i>when</i> it is polite to fetch."},
        metrics: {"throughput":24000,"dedupe":"0","p95":165,"errors":0.3},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Internal API", ["POST /seeds {urls, priority}", "frontier.next() → url, host, not_before", "frontier.done(url, status, links)"], {"icon":"layers"}),
            "fz": zone(-17, -3, -9, 9, "FRONT (PRIORITY)"),
            "bz": zone(2, 16, -9, 9, "BACK (POLITENESS)"),
            "p1": queue(-10, -5, 4, [1,0], {}),
            "p2": queue(-10, 5, 4, [1,0], {}),
            "rt": block(0, 0, {"color":"purple","glyph":"signpost","s":3.6,"h":40,"label":["Router","by hostname"]}),
            "h1": block(10, -5, {"color":"green","glyph":"clock","s":3.8,"h":36,"label":["host A","t + 2 s"]}),
            "h2": block(10, 5, {"color":"green","glyph":"clock","s":3.8,"h":36,"label":["host B","t + 1 s"]}),
          },
          links: {
            "p1r": link("p1", "rt", ["p1","rt"], {"heads":"end"}),
            "p2r": link("p2", "rt", ["p2","rt"], {"heads":"end"}),
            "rh1": link("rt", "h1", ["rt","h1"], {"heads":"end"}),
            "rh2": link("rt", "h2", ["rt","h2"], {"heads":"end"}),
          },
          flows: [
            {"route":["p1r","rh1"],"kind":"write","rate":2},
            {"route":["p2r","rh2"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Deep dive: Dedupe",
        chapter: "technique",
        title: "Bloom Filter (URLs) + SimHash (near-duplicate HTML)",
        body: [
          "A <b>Bloom Filter</b> rejects seen URLs. At 1% false positives, about 1 new URL in 100 is skipped and never crawled.",
          "<b>SimHash</b> marks pages within 3 bits as near-duplicates. Index 4 bands of 16 bits, so you compare only a small candidate set, not every page. Large corpora need longer keys and more tables.",
        ],
        metrics: {"throughput":24000,"dedupe":"0","p95":155,"errors":0.3},
        scene: {
          entities: {
            "url": device(-15, -5, {"w":6,"d":6,"label":"canonical URL"}),
            "doc": device(-15, 5, {"w":6,"d":6,"label":"parsed HTML"}),
            "bf": block(-1, -5, {"color":"purple","glyph":"filter","s":4,"h":40,"label":["Bloom Filter","10 bits/URL"],"tags":[{"text":"12 GB RAM","tone":"green"}]}),
            "sh": block(-1, 5, {"color":"blue","glyph":"fingerprint","s":4,"h":40,"label":["SimHash 64b","Hamming ≤ 3"],"tags":[{"text":"near-dupe ✓","tone":"green"}]}),
            "st": db(13, 0, {"r":2,"h":44,"glyph":"box","label":"Unique Index","tags":[{"text":"−40% bloat","tone":"green"}]}),
          },
          links: {
            "ub": link("url", "bf", ["url","bf"], {"heads":"end"}),
            "ds": link("doc", "sh", ["doc","sh"], {"heads":"end"}),
            "bst": link("bf", "st", ["bf","st"], {"heads":"end"}),
            "sst": link("sh", "st", ["sh","st"], {"heads":"end"}),
          },
          flows: [
            {"route":["ub","bst"],"kind":"ping","rate":2,"tag":"BLOOM"},
            {"route":["ds","sst"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Traps & DNS",
        chapter: "technique",
        title: "Edge cases: spider traps, JS rendering, and async local DNS",
        body: [
          "Stop spider traps (endless URL spaces) with caps on URL length, path depth, repeated segments, and pages per domain. Send only JavaScript pages to a small browser pool.",
          "Cache DNS locally. Cache robots.txt per host for up to 24 h. If robots.txt returns a 5xx error, crawl nothing on that host for now.",
        ],
        metrics: {"throughput":24000,"dedupe":"0","p95":145,"errors":0.2},
        scene: {
          entities: {
            "ft": block(-13, 0, {"color":"green","glyph":"globe","s":4.2,"h":44,"label":["Fetch Router","trap guard"]}),
            "dns": db(1, -7, {"r":1.7,"h":34,"glyph":"zap","label":"Local DNS","tags":[{"text":"< 1 ms hit","tone":"green"}]}),
            "js": block(1, 7, {"color":"purple","glyph":"window","s":3.8,"h":38,"label":["Headless JS","5% budget"],"tags":[{"text":"100× CPU","tone":"amber"}]}),
            "drop": block(13, 0, {"color":"orange","glyph":"ban","s":3.6,"h":38,"label":["Trap Drop","depth > cap"]}),
          },
          links: {
            "fd": link("ft", "dns", ["ft","dns"], {"heads":"both"}),
            "fj": link("ft", "js", ["ft","js"], {"heads":"end"}),
            "fp": link("ft", "drop", ["ft","drop"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["fd"],"kind":"ping","rate":2.2,"bounce":true},
            {"route":["fj"],"kind":"req","rate":1.2},
          ],
        },
      },
      {
        short: "Sharding & geo",
        chapter: "solution",
        title: "Multi-region distribution: consistent-hash host ownership",
        body: [
          "Consistent-hash by <b><code>hostname</code></b> (not full URL) across regional clusters so every page for <code>bbc.co.uk</code> shares one polite host queue, warm DNS cache, and low RTT.",
          "Honor country-adjacent crawling so latency stays low and regional CDNs serve local language variants.",
        ],
        metrics: {"throughput":28000,"dedupe":"0","p95":120,"errors":0.2},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (partition by host)", ["urls PK (host, url_hash): priority, next_fetch", "hosts PK host: robots, delay, backoff_until", "pages PK url_hash: S3 path, simhash, etag"], {"icon":"layers"}),
            "rt": block(-13, 0, {"color":"blue","glyph":"hash","s":4,"h":42,"label":["Host Ring","hash(domain)"]}),
            "us": block(2, -6, {"color":"green","glyph":"globe","s":4,"h":40,"label":["US Crawler",".com / .gov"],"tags":[{"text":"warm DNS","tone":"green"}]}),
            "eu": block(2, 6, {"color":"green","glyph":"globe","s":4,"h":40,"label":["EU Crawler",".co.uk / .de"],"tags":[{"text":"warm DNS","tone":"green"}]}),
            "idx": db(14, 0, {"r":1.9,"h":42,"glyph":"box","label":"Global Store"}),
          },
          links: {
            "ru": link("rt", "us", ["rt","us"], {"heads":"end"}),
            "re": link("rt", "eu", ["rt","eu"], {"heads":"end"}),
            "ui": link("us", "idx", ["us","idx"], {"heads":"end"}),
            "ei": link("eu", "idx", ["eu","idx"], {"heads":"end"}),
          },
          flows: [
            {"route":["ru","ui"],"kind":"write","rate":2},
            {"route":["re","ei"],"kind":"write","rate":2},
          ],
        },
      },
      {
        short: "Reliability",
        chapter: "technique",
        title: "Reliability: checkpointing, timeouts, and robots.txt backoff",
        body: [
          "Guard against slow tarpits with 3 s connect / 10 s read timeouts and 10 MB body caps. Back off host heap timers on <code>429/503</code>, honor <code>Crawl-Delay</code>, and checkpoint Frontier state to S3.",
          "Log crawl termination reasons (timeout, 429, trap-cap, oversized) to tune politeness rules per domain tier.",
        ],
        metrics: {"throughput":24000,"dedupe":"0","p95":130,"errors":0.2},
        scene: {
          entities: {
            "ft": block(-12, 0, {"color":"green","glyph":"shield","s":4.2,"h":44,"label":["Safe Fetcher","10 s · 10 MB"]}),
            "bad": block(2, -6, {"color":"orange","glyph":"timer","s":3.8,"h":38,"label":["503 / Tarpit","exp backoff"],"tags":[{"text":"heap delayed","tone":"amber"}]}),
            "ckpt": db(2, 6, {"r":1.9,"h":40,"glyph":"database","label":"Frontier WAL","tags":[{"text":"crash safe","tone":"green"}]}),
            "ok": db(14, 0, {"r":1.9,"h":40,"glyph":"check","label":"Clean HTML"}),
          },
          links: {
            "fb": link("ft", "bad", ["ft","bad"], {"heads":"end","style":"dashed"}),
            "fc": link("ft", "ckpt", ["ft","ckpt"], {"heads":"end"}),
            "fo": link("ft", "ok", ["ft","ok"], {"heads":"end"}),
          },
          flows: [
            {"route":["fc"],"kind":"write","rate":1.5},
            {"route":["fo"],"kind":"res","rate":2.4},
          ],
        },
      },
      {
        short: "Ops & abuse",
        chapter: "technique",
        title: "Observability, legal compliance, and bandwidth cost control",
        body: [
          "Track pages/s, 403/429 spikes, duplicate-skip %, and DNS hit % (≥ 90%). Identify honestly via <code>User-Agent</code> and send <code>If-Modified-Since</code> / <code>ETag</code> for cheap <code>304</code> recrawls.",
          "Revisit news sites hourly and static docs monthly using adaptive change-rate scoring — slashing wasted fetches.",
        ],
        metrics: {"throughput":24000,"dedupe":"0","p95":125,"errors":0.1},
        scene: {
          entities: {
            "ft": block(-12, 0, {"color":"green","glyph":"globe","s":4.2,"h":44,"label":["Crawler Fleet","ETag / 304"]}),
            "mon": block(2, -6, {"color":"blue","glyph":"activity","s":3.8,"h":40,"label":["SLO Dash","429 · DNS hit%"]}),
            "bot": block(2, 6, {"color":"purple","glyph":"idCard","s":3.8,"h":40,"label":["User-Agent","robots + legal"]}),
            "ops": device(14, 0, {"w":6,"d":6,"label":"search ops"}),
          },
          links: {
            "fm": link("ft", "mon", ["ft","mon"], {"heads":"end"}),
            "fb": link("ft", "bot", ["ft","bot"], {"heads":"end"}),
            "mo": link("mon", "ops", ["mon","ops"], {"heads":"end"}),
          },
          flows: [
            {"route":["fm","mo"],"kind":"ping","rate":1.8},
            {"route":["fb"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Recap: Production Web Crawler blueprint",
        body: [
          "<b>Mercator Frontier</b> (priority + per-host min-heap), <b>12 GB Bloom Filter</b> + <b>SimHash</b> dedupe, async HTTP + local DNS + 304 ETags, spider-trap caps, and consistent-hash hostname sharding.",
          "<b>Trade-off:</b> 12 GB Bloom (1% FP) vs 1 TB RocksDB (exact); raw HTTP (24K/s) vs Chromium (100× CPU).",
        ],
        callout: {"kind":"next","text":"Next: Design Search Autocomplete — sub-100 ms typeahead with Weighted Tries."},
        metrics: {"throughput":28000,"dedupe":"0","p95":120,"errors":0.1},
        scene: {
          entities: {
            "fr": queue(-15, 0, 5, [1,0], {}),
            "ft": block(-3, 0, {"color":"green","glyph":"globe","s":4.4,"h":46,"label":["Regional Fetch","polite + ETag"],"tags":[{"text":"28K pages/s","tone":"green"}]}),
            "bf": db(12, -6, {"r":1.9,"h":40,"glyph":"filter","label":"Bloom + SimHash","tags":[{"text":"12 GB RAM","tone":"violet"}]}),
            "st": db(12, 6, {"r":1.9,"h":40,"glyph":"box","label":"Page Store","tags":[{"text":"50 TB / mo","tone":"green"}]}),
          },
          links: {
            "ff": link("fr", "ft", ["fr","ft"], {"heads":"end"}),
            "fb": link("ft", "bf", ["ft","bf"], {"heads":"both"}),
            "fs": link("ft", "st", ["ft","st"], {"heads":"end"}),
            "bfr": link("bf", "fr", ["bf","fr"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ff","fs"],"kind":"write","rate":2.8},
            {"route":["fb"],"kind":"ping","rate":2.2,"bounce":true,"tag":"BLOOM"},
            {"route":["bfr"],"kind":"req","rate":1.5},
          ],
        },
      },
    ],
  },
  "design-autocomplete": {
    id: "design-autocomplete",
    title: "Design Search Autocomplete",
    summary: "Return top-5 search suggestions under 100 ms across 5B daily queries — Weighted Trie, top-K caching, async aggregation, snapshot swaps, prefix sharding, and typo/PII guards.",
    minutes: 6,
    level: "intermediate",
    metrics: ["p95","cacheHit","memBytes","complexity"],
    legend: [["req","keystroke / query"],["res","top-5 list"],["write","query log / count"],["ping","snapshot swap"],["poison","blocked term"]],
    goals: [
      {"text":"Requirements & < 100 ms budget at 5B queries/day","step":0},
      {"text":"Weighted Trie (Prefix Tree) + cached top-K per node","step":2},
      {"text":"Async query logs, sampling & immutable snapshot swap","step":5},
      {"text":"Prefix sharding & hotspot splitting (a–e, hot s)","step":7},
      {"text":"Debounce, CDN edge cache, PII filtering & typo handling","step":8},
    ],
    steps: [
      {
        short: "Scope & SLA",
        chapter: "setup",
        title: "Requirements & the < 100 ms typeahead target",
        body: [
          "Return the <b>top-5 prefix completions</b> across English + Unicode, ranked by search popularity. Targets: <b>p99 &lt; 100 ms</b> from request to answer (the debounce wait is extra), <b>99.99% avail</b>, and fresh trend updates.",
          "At <b>100M DAU</b> × 50 keystrokes/day = <b>5B req/day</b> (~58K avg / 170K peak QPS).",
        ],
        callout: {"kind":"insight","text":"Past ~100–200 ms, suggestions visibly lag behind typing."},
        metrics: {"p95":42,"cacheHit":82,"memBytes":"bounded","complexity":"O(L)"},
        scene: {
          entities: {
            "u": crowd(-16, -10, -5, 5, 6, "100M DAU"),
            "cdn": block(-2, -4, {"color":"green","glyph":"globe","s":3.4,"h":36,"label":["Edge / API","< 100 ms"]}),
            "trie": block(10, -4, {"color":"blue","glyph":"gitBranch","s":3.8,"h":42,"label":["Trie Fleet","top-5 / node"],"tags":[{"text":"RAM resident","tone":"green"}]}),
            "calc": panel({"x":0,"y":0,"z":0,"dx":-175,"dy":-130}, "Autocomplete Scale Math", ["100M DAU × 5 searches × 10 chars = **5B req/day**","Avg QPS: **~58K/s** · Peak (3×): **~170K/s**","Unique hot prefixes (~50M): **~6–10 GB RAM**","Target latency: **p99 < 100 ms** (server < 10 ms)"], {"icon":"chart"}),
          },
          links: {
            "uc": link("u", "cdn", ["u","cdn"], {"heads":"end"}),
            "ct": link("cdn", "trie", ["cdn","trie"], {"heads":"end"}),
          },
          flows: [
            {"route":["uc","ct"],"kind":"req","rate":2},
            {"route":["ct","uc"],"kind":"res","rate":1.6},
          ],
        },
      },
      {
        short: "Naive SQL",
        chapter: "problem",
        title: "Why naive SQL LIKE 'ap%' collapses under keystrokes",
        body: [
          "<code>SELECT term FROM queries WHERE term LIKE 'ap%' ORDER BY freq DESC LIMIT 5</code> works in demos — at 170K QPS, sorting millions of matches for <code>\"a%\"</code> pegs DB CPU at 99%.",
        ],
        callout: {"kind":"warn","text":"Even with a B-tree index on <code>term</code>, ordering by <code>freq DESC</code> still scans and sorts every matching row."},
        metrics: {"p95":2400,"cacheHit":0,"memBytes":"exploding","complexity":"O(n log n)"},
        scene: {
          entities: {
            "u": crowd(-15, -9, -5, 5, 6, "keystrokes"),
            "api": block(-2, 0, {"color":"orange","glyph":"server","s":3.4,"h":36,"label":["Search API","LIKE \"a%\""],"cpu":0.92,"heat":0.78}),
            "sql": db(11, 0, {"r":2.2,"h":46,"glyph":"database","label":"SQL DB","tags":[{"text":"CPU 99%!","tone":"red"}]}),
          },
          links: {
            "ua": link("u", "api", ["u","api"], {"heads":"end"}),
            "as": link("api", "sql", ["api","sql"], {"heads":"end","fail":0.35,"label":"LIKE a%"}),
          },
          flows: [
            {"route":["ua","as"],"kind":"req","rate":2.6},
          ],
        },
      },
      {
        short: "Weighted Trie",
        chapter: "solution",
        title: "Weighted Trie (Prefix Tree) shares every prefix",
        body: [
          "A <span class=\"term\">Weighted Trie</span> shares prefix paths (<code>a→p→p→{le:90, s:75, ly:40}</code>) and attaches frequency weights to leaf terms.",
          "Reads walk strictly <b>L chars</b> instead of scanning rows.",
        ],
        callout: {"kind":"insight","text":"Cap indexed prefix length (e.g., 50 chars) so malicious 5 KB strings never blow up Trie depth or memory."},
        changes: ["+ In-memory Weighted Trie","+ Frequency weights at term nodes"],
        metrics: {"p95":18,"cacheHit":40,"memBytes":"bounded","complexity":"O(L + subtree)"},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["GET /suggest?q=ap&lang=en&limit=5", "  → [{term, score}] (CDN can cache it)", "POST /searches {term, lang} → 202"], {"icon":"layers"}),
            "root": block(-15, 0, {"color":"slab","glyph":"hash","s":3,"h":32,"label":["root","\"\""]}),
            "p1": block(-6, 0, {"color":"blue","glyph":"gitBranch","s":3.2,"h":36,"label":["\"ap\"","prefix"]}),
            "p2": block(3, -6, {"color":"green","glyph":"target","s":3.4,"h":40,"label":["\"apple\"","w = 90"],"tags":[{"text":"#1","tone":"green"}]}),
            "p3": block(3, 6, {"color":"green","glyph":"target","s":3.4,"h":36,"label":["\"apps\"","w = 75"],"tags":[{"text":"#2","tone":"green"}]}),
            "p4": block(13, 0, {"color":"blue","glyph":"target","s":3.2,"h":32,"label":["\"apply\"","w = 40"]}),
          },
          links: {
            "r1": link("root", "p1", ["root","p1"], {"heads":"end"}),
            "l2": link("p1", "p2", ["p1","p2"], {"heads":"end"}),
            "l3": link("p1", "p3", ["p1","p3"], {"heads":"end"}),
            "l4": link("p1", "p4", ["p1","p4"], {"heads":"end"}),
          },
          flows: [
            {"route":["r1","l2"],"kind":"req","rate":1.8},
            {"route":["r1","l3"],"kind":"res","rate":1.4},
          ],
        },
      },
      {
        short: "Top-K cache",
        chapter: "technique",
        title: "Cache top-K completions right on each prefix node",
        body: [
          "Full subtree DFS under <code>\"a\"</code> still scans millions of nodes. Store <b>top-K (5) results on each prefix node</b> during build for strict <b>O(L)</b> (&lt; 1 ms) reads.",
        ],
        callout: {"kind":"tip","text":"Storage trade-off is modest: compress repeated strings as integer IDs pointing to a shared term dictionary."},
        changes: ["+ Cached top-5 list per prefix node","+ O(L) read path (< 1 ms)"],
        metrics: {"p95":4,"cacheHit":90,"memBytes":"8 GB RAM","complexity":"O(L)"},
        scene: {
          entities: {
            "cli": device(-13, 0, {"w":6,"d":6,"label":"typed \"ap\""}),
            "node": block(-1, 0, {"color":"green","glyph":"zap","s":4.4,"h":48,"label":["Node \"ap\"","cached top-5"],"tags":[{"text":"O(L) · < 1 ms","tone":"green"}]}),
            "info": panel({"x":0,"y":0,"z":0,"dx":70,"dy":-110}, "Node \"ap\" Top-5 Cache", ["1. apple (90k)","2. apps (75k)","3. apartment (62k)","4. apply (40k)","5. api (38k)","# Zero subtree DFS at read time"], {"icon":"listOrdered"}),
          },
          links: {
            "cn": link("cli", "node", ["cli","node"], {"heads":"end","label":"ap"}),
          },
          flows: [
            {"route":["cn"],"kind":"req","rate":1.8},
            {"route":["cn"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Write locks",
        chapter: "problem",
        title: "Why live writes must never mutate the serving Trie",
        body: [
          "Mutating live Trie nodes forces RW locks on hot roots (<code>\"a\"</code>, <code>\"s\"</code>), stalling 170K/s readers and triggering GC spikes.",
        ],
        callout: {"kind":"warn","text":"Autocomplete is overwhelmingly read-heavy — fresh counts arrive every 15 min–1 h, never per keystroke."},
        metrics: {"p95":190,"cacheHit":62,"memBytes":"lock stall","complexity":"O(L)"},
        scene: {
          entities: {
            "readers": crowd(-15, -9, -5, 5, 6, "170K readers/s"),
            "trie": block(0, 0, {"color":"orange","glyph":"lock","s":4.4,"h":46,"label":["Live Trie","RW lock contention"],"cpu":0.9,"heat":0.72,"tags":[{"text":"stalled!","tone":"red"}]}),
            "writers": crowd(9, 15, -5, 5, 5, "live writes"),
          },
          links: {
            "rt": link("readers", "trie", ["readers","trie"], {"heads":"end","fail":0.3}),
            "wt": link("writers", "trie", ["writers","trie"], {"heads":"end","fail":0.35}),
          },
          flows: [
            {"route":["rt"],"kind":"req","rate":2},
            {"route":["wt"],"kind":"poison","rate":2},
          ],
        },
      },
      {
        short: "Async logs",
        chapter: "solution",
        title: "Async query logs → sampling → batch/stream aggregator",
        body: [
          "Send submitted searches to Kafka in the background. Sample 1 in 100 to cut load. The sample is accurate only for frequent terms.",
          "Count each hour or week, with more weight for recent searches.",
        ],
        changes: ["+ Async Kafka query log","+ 1-in-100 sampler","+ Decayed frequency aggregator"],
        metrics: {"p95":4,"cacheHit":90,"memBytes":"8 GB RAM","complexity":"O(L)"},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["log: ts, term, lang, anon_user", "counts PK (term, hour): searches, users", "snapshot PK (version, prefix_range): S3 file", "trie node: prefix → top-5 (term_id, score)"], {"icon":"layers"}),
            "api": block(-16, 0, {"color":"blue","glyph":"server","s":3.2,"h":36,"label":["Search API","fire & forget"]}),
            "kaf": queue(-6, 0, 5, [1,0], {"label":"query log"}),
            "samp": block(3, 0, {"color":"yellow","glyph":"filter","s":3.2,"h":36,"label":["Sampler","1 in 100"]}),
            "agg": block(12, 0, {"color":"green","glyph":"activity","s":3.8,"h":42,"label":["Aggregator","hourly + decay"]}),
          },
          links: {
            "ak": link("api", "kaf", ["api","kaf"], {"heads":"end"}),
            "ks": link("kaf", "samp", ["kaf","samp"], {"heads":"end"}),
            "sa": link("samp", "agg", ["samp","agg"], {"heads":"end"}),
          },
          flows: [
            {"route":["ak","ks","sa"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Snapshot swap",
        chapter: "technique",
        title: "Build offline & atomically swap immutable Trie snapshots",
        body: [
          "Build a read-only <span class=\"term\">immutable Trie snapshot</span> offline in S3. Pods load it into an idle RAM slot and flip an <b>atomic pointer swap</b> — zero locks, 1 s rollback.",
        ],
        callout: {"kind":"insight","text":"Immutable double-buffering needs 2× RAM during swap (~16 GB vs 8 GB) — cheap compared to a single read outage."},
        changes: ["+ Offline snapshot builder (S3)","+ Atomic dual-slot pointer swap"],
        metrics: {"p95":3,"cacheHit":92,"memBytes":"16 GB swap","complexity":"O(L)"},
        scene: {
          entities: {
            "agg": block(-14, 0, {"color":"purple","glyph":"cpu","s":3.2,"h":36,"label":["Builder","offline job"]}),
            "s3": db(-4, -6, {"r":1.8,"h":40,"glyph":"box","label":"S3 Snapshots"}),
            "oldT": block(6, -6, {"color":"slab","glyph":"layers","s":3.2,"h":34,"label":["Slot A","v41 (draining)"]}),
            "newT": block(6, 6, {"color":"green","glyph":"check","s":3.6,"h":40,"label":["Slot B","v42 (active)"],"tags":[{"text":"ptr swap","tone":"green"}]}),
            "ptr": block(15, 0, {"color":"blue","glyph":"signpost","s":2.8,"h":30,"label":["Reader","atomic ptr"]}),
          },
          links: {
            "as": link("agg", "s3", ["agg","s3"], {"heads":"end"}),
            "sn": link("s3", "newT", ["s3","newT"], {"heads":"end"}),
            "op": link("oldT", "ptr", ["oldT","ptr"], {"heads":"end","dashed":true}),
            "np": link("newT", "ptr", ["newT","ptr"], {"heads":"end"}),
          },
          flows: [
            {"route":["as","sn"],"kind":"ping","rate":1.5},
            {"route":["np"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Prefix shards",
        chapter: "technique",
        title: "Shard by prefix + split hot letters (a–e, hot s)",
        body: [
          "Naive <code>a–m</code> / <code>n–z</code> sharding skews wildly. Use a historical <b>prefix range map</b>: pack cold ranges (<code>q–r</code>, <code>x–z</code>) and split hot letters (<code>s → sa–sm, sn–sz</code>). One 6–10 GB trie fits one server with read copies; shard when it outgrows RAM or builds too slowly.",
        ],
        callout: {"kind":"tip","text":"Replicate each hot shard across multiple stateless pods — reads never coordinate across shards."},
        changes: ["+ Prefix range router","+ Hotspot split (sa–sm / sn–sz)"],
        metrics: {"p95":3,"cacheHit":92,"memBytes":"balanced","complexity":"O(L)"},
        scene: {
          entities: {
            "rt": block(-12, 0, {"color":"blue","glyph":"balancer","s":3.4,"h":38,"label":["Range Router","prefix map"]}),
            "s1": block(2, -9, {"color":"green","glyph":"database","s":3.2,"h":34,"label":["Shard 1","a–e"]}),
            "s2": block(2, 0, {"color":"orange","glyph":"database","s":3.4,"h":38,"label":["Shard 2a","sa–sm"],"tags":[{"text":"split hot s","tone":"amber"}]}),
            "s3": block(2, 9, {"color":"orange","glyph":"database","s":3.4,"h":38,"label":["Shard 2b","sn–sz"],"tags":[{"text":"split hot s","tone":"amber"}]}),
            "s4": block(12, 0, {"color":"blue","glyph":"database","s":3,"h":32,"label":["Shard 3","t–z"]}),
          },
          links: {
            "r1": link("rt", "s1", ["rt","s1"], {"heads":"end"}),
            "r2": link("rt", "s2", ["rt","s2"], {"heads":"end"}),
            "r3": link("rt", "s3", ["rt","s3"], {"heads":"end"}),
            "r4": link("rt", "s4", ["rt","s4"], {"heads":"end"}),
          },
          flows: [
            {"route":["r1"],"kind":"req","rate":1.2},
            {"route":["r2"],"kind":"req","rate":1.9},
            {"route":["r3"],"kind":"req","rate":1.8},
            {"route":["r4"],"kind":"req","rate":1},
          ],
        },
      },
      {
        short: "Edge & debounce",
        chapter: "technique",
        title: "Browser debounce, client prefix cache & CDN edge",
        body: [
          "A <b>150–250 ms debounce</b> cuts QPS ~3×, a client Map makes Backspace 0 ms, and <b>CDN TTLs</b> (10–30 m) absorb 80%+ of short prefixes at the edge.",
        ],
        changes: ["+ 200 ms browser debounce","+ Client Backspace cache","+ Edge CDN prefix TTL"],
        metrics: {"p95":12,"cacheHit":94,"memBytes":"8 GB / shard","complexity":"O(1) edge"},
        scene: {
          entities: {
            "cli": device(-14, 0, {"w":6,"d":6,"label":"200 ms debounce + L1"}),
            "cdn": block(-2, 0, {"color":"green","glyph":"globe","s":4,"h":42,"label":["CDN Edge","TTL 15 m"],"tags":[{"text":"94% hit","tone":"green"}]}),
            "trie": block(11, 0, {"color":"blue","glyph":"gitBranch","s":3.6,"h":40,"label":["Trie Shard","long tail"]}),
            "budget": panel({}, "<100ms Stage Budget", ["# p95 end-to-end keystroke"], {"corner":"tr","icon":"timer","chart":"bars","bars":[{"label":"Net + TLS","from":0,"to":0.34,"tone":"blue","note":"34 ms"},{"label":"CDN edge","from":0.34,"to":0.46,"tone":"green","note":"12 ms"},{"label":"Trie O(L)","from":0.46,"to":0.54,"tone":"violet","note":"8 ms"},{"label":"UI render","from":0.54,"to":0.6,"tone":"amber","note":"6 ms"},{"label":"Total p95","from":0,"to":0.6,"tone":"green","note":"60 ms ✓","bold":true}]}),
          },
          links: {
            "cc": link("cli", "cdn", ["cli","cdn"], {"heads":"end"}),
            "ct": link("cdn", "trie", ["cdn","trie"], {"heads":"end"}),
          },
          flows: [
            {"route":["cc"],"kind":"req","rate":1.8},
            {"route":["cc"],"kind":"res","rate":1.6},
            {"route":["ct"],"kind":"req","rate":0.6},
          ],
        },
      },
      {
        short: "Abuse & PII",
        chapter: "technique",
        title: "Block PII, profanity, spam & legal takedowns",
        body: [
          "Scrub emails, phones, and SSNs <b>before logging</b>. Enforce profanity/legal deny-lists inside the builder plus an instant edge blocklist for urgent takedowns.",
        ],
        callout: {"kind":"warn","text":"Show a term only after many different users typed it (k-anonymity, e.g. ≥ 50). Count before sampling: 50 in a 1% sample means about 5,000 users."},
        changes: ["+ Pre-log PII scrubber","+ Offline + live deny-list"],
        metrics: {"p95":14,"cacheHit":94,"memBytes":"8 GB / shard","complexity":"O(L)"},
        scene: {
          entities: {
            "in": block(-13, 0, {"color":"blue","glyph":"send","s":3.2,"h":36,"label":["Raw Terms","queries"]}),
            "pii": block(-3, 0, {"color":"orange","glyph":"shield","s":3.8,"h":42,"label":["Safety Filter","PII + k-anon"]}),
            "bad": block(-3, 9, {"color":"slab","glyph":"ban","s":2.8,"h":28,"label":["Dropped","blocklist"]}),
            "ok": block(10, 0, {"color":"green","glyph":"check","s":3.6,"h":40,"label":["Clean Trie","publishable"]}),
          },
          links: {
            "ip": link("in", "pii", ["in","pii"], {"heads":"end"}),
            "pb": link("pii", "bad", ["pii","bad"], {"heads":"end","dashed":true}),
            "po": link("pii", "ok", ["pii","ok"], {"heads":"end"}),
          },
          flows: [
            {"route":["ip","po"],"kind":"write","rate":1.5},
            {"route":["pb"],"kind":"poison","rate":0.7},
          ],
        },
      },
      {
        short: "Unicode & typos",
        chapter: "technique",
        title: "Multilingual Unicode normalization & typo fallback",
        body: [
          "Apply <b>Unicode NFC, lowercasing, and accent folding</b> (<code>\"Cafe\" = \"café\"</code>) and CJK tokenization. If exact lookup finds &lt; 5 terms, fall back to bounded <b>edit-distance-1 / phonetic aliases</b>.",
        ],
        changes: ["+ Unicode NFC normalizer","+ Bounded typo fallback"],
        metrics: {"p95":18,"cacheHit":92,"memBytes":"9 GB / shard","complexity":"O(L)"},
        scene: {
          entities: {
            "raw": device(-13, 0, {"w":6,"d":6,"label":"\"aple\" / \"café\""}),
            "norm": block(-3, 0, {"color":"purple","glyph":"settings","s":3.4,"h":38,"label":["Normalizer","NFC + lower"]}),
            "trie": block(8, -4, {"color":"green","glyph":"gitBranch","s":3.4,"h":36,"label":["Exact Trie","fast path"]}),
            "typo": block(8, 5, {"color":"yellow","glyph":"sparkles","s":3.4,"h":34,"label":["Edit-Dist 1","fallback"]}),
          },
          links: {
            "rn": link("raw", "norm", ["raw","norm"], {"heads":"end"}),
            "nt": link("norm", "trie", ["norm","trie"], {"heads":"end"}),
            "nf": link("norm", "typo", ["norm","typo"], {"heads":"end","dashed":true}),
          },
          flows: [
            {"route":["rn","nt"],"kind":"req","rate":1.7},
            {"route":["nf"],"kind":"ping","rate":0.8},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "End-to-end < 100 ms Search Autocomplete blueprint",
        body: [
          "<b>Read:</b> 200 ms debounce + client cache → CDN → prefix-range router (split hot <code>s</code>) → immutable <b>Weighted Trie</b> (cached top-5, <b>O(L)</b>).",
          "<b>Write:</b> PII scrub → Kafka log → 1-in-100 sampler → offline build (k-anon, deny-list) → <b>atomic pointer swap</b>.",
        ],
        callout: {"kind":"insight","text":"<b>Interview punchline:</b> separate hot O(L) reads from offline batch Trie builds using double-buffered snapshot swaps."},
        metrics: {"p95":12,"cacheHit":94,"memBytes":"8 GB / shard","complexity":"O(L)"},
        scene: {
          entities: {
            "cli": device(-15, -2, {"w":6,"d":6,"label":"debounce"}),
            "cdn": block(-6, -2, {"color":"green","glyph":"globe","s":3.2,"h":36,"label":["CDN Edge","94% hit"]}),
            "trie": block(4, -2, {"color":"blue","glyph":"gitBranch","s":3.8,"h":42,"label":["Sharded Trie","top-5 / node"]}),
            "agg": block(4, 7, {"color":"purple","glyph":"activity","s":3.2,"h":32,"label":["Log → Swap","hourly"]}),
            "cmp": panel({"x":0,"y":0,"z":0,"dx":70,"dy":-125}, "Prefix Read Latency (p95)", ["# 170K peak keystrokes/s"], {"icon":"scale","chart":"bars","bars":[{"label":"SQL LIKE %","to":1,"tone":"red","note":"2,400 ms"},{"label":"Trie DFS","to":0.14,"tone":"amber","note":"18 ms"},{"label":"Top-K + CDN","to":0.03,"tone":"green","note":"12 ms"}]}),
          },
          links: {
            "cc": link("cli", "cdn", ["cli","cdn"], {"heads":"end"}),
            "ct": link("cdn", "trie", ["cdn","trie"], {"heads":"end"}),
            "at": link("agg", "trie", ["agg","trie"], {"heads":"end","dashed":true,"label":"swap"}),
          },
          flows: [
            {"route":["cc","ct"],"kind":"req","rate":1.8},
            {"route":["at"],"kind":"ping","rate":0.8},
          ],
        },
      },
    ],
  },
};
