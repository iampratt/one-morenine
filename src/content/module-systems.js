import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 11: Real-World Systems (tightened & enriched, 12 crisp steps per lesson).

export const SYSTEMS_MODULE = {
  "id": "systems",
  "num": "11",
  "title": "Real-World Systems",
  "color": "amber",
  "lessons": [
    {
      "id": "design-uber",
      "title": "Design a Ride-Sharing App"
    },
    {
      "id": "design-youtube",
      "title": "Design Video Streaming"
    },
    {
      "id": "design-payments",
      "title": "Design a Payment System"
    },
    {
      "id": "design-collab-docs",
      "title": "Design Collaborative Docs"
    },
    {
      "id": "design-notifications",
      "title": "Design a Notification System"
    }
  ]
};

export const SYSTEMS_LESSONS = {
  "design-uber": {
    id: "design-uber",
    title: "Design a Ride-Sharing App",
    summary: "Track 1M moving cars via H3 hex / Geohash cells, prevent double-booking with leases + fencing tokens, route ETAs with live traffic, and persist trips in SQL.",
    minutes: 7,
    level: "advanced",
    metrics: ["matchMs","doubleBook","dbLoad","p95"],
    legend: [["req","ride request"],["ping","GPS ping"],["res","driver match"],["write","trip ledger"],["poison","race / fail"],["queue","stream event"]],
    goals: [
      {"text":"Why 250k/s GPS writes shatter a relational SQL table","step":0},
      {"text":"Geohash vs H3 hex grids: near-equal neighbors in RAM","step":1},
      {"text":"Atomic dispatch leases & fencing tokens stop double-booking","step":3},
      {"text":"City sharding, road-graph ETA & streaming surge pricing","step":5},
      {"text":"Separate ephemeral GPS memory from the durable SQL trip ledger","step":9},
    ],
    steps: [
      {
        short: "GPS flood",
        chapter: "problem",
        title: "A million moving cars shatter a normal SQL database",
        body: [
          "One million drivers pinging every 4 s equals <b>250k writes/s</b> plus nonstop 2D radius reads. Rebalancing SQL B-trees thrashes disk and pushes match latency past 3 s.",
        ],
        callout: {"kind":"warn","text":"SQL stores trip history — never 250k/s ephemeral GPS pings."},
        metrics: {"matchMs":3400,"doubleBook":"0","dbLoad":99,"p95":3800},
        scene: {
          entities: {
            "drivers": crowd(-17, -9, -7, 7, 12, "1M moving drivers"),
            "sql": db(7, 0, {"r":2.3,"h":48,"glyph":"database","label":"SQL DB","cpu":0.99,"heat":0.92,"pills":"above","tags":[{"text":"250k writes/s","tone":"red"},{"text":"I/O stalled","tone":"amber"}]}),
            "math": panel({"x":-12,"y":2,"z":0,"dx":-150,"dy":-150}, "BACK-OF-THE-ENVELOPE", ["1M cars ÷ 4 s = **250k pings/s**","= ~20 MB/s write stream","! 1.7 TB/day if logged raw","# Only latest ping matters for match"], {"icon":"sigma","w":235}),
          },
          links: {
            "ds": link("drivers", "sql", ["drivers","sql"], {"heads":"end","label":"lat/lng UPDATE","fail":0.35}),
          },
          flows: [
            {"route":["ds"],"kind":"ping","rate":6.5},
          ],
        },
      },
      {
        short: "Geo cells",
        chapter: "solution",
        title: "Geohash vs H3 Hex Grid: near-equal neighbor distance",
        body: [
          "Turn <code>(lat, lng)</code> into a <span class=\"term\">cell ID</span>. <b>Geohash</b> cells are rectangles: corner neighbors are farther than edge neighbors. <b>H3</b> (Uber’s hex grid) has 6 neighbors at nearly equal distance.",
          "At resolution 7 (edge about 1.4 km), “within 2 km” reads <b>7 Redis sets</b>. Set members have no TTL, so store last-ping times and drop old ones.",
        ],
        callout: {"kind":"insight","text":"Ephemeral GPS beats backups: if a shard dies, live pings refill it in 4 s."},
        changes: ["+ Location service + H3 encoder","+ Redis geo grid (15 s freshness)","+ 7-cell neighbor match"],
        metrics: {"matchMs":140,"doubleBook":"0","dbLoad":18,"p95":160},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Ride App: Requirements", ["Do: request, match, track a trip, pay", "Match < 1 s · never double-book", "Dispatch available 99.99%", "Scale: 1M drivers, one ping each 4 s", "# Out of scope: pooling, ratings"], {"icon":"chart"}),
            "hotZone": zone(-4, 16, 2, 11, "HOT LOCATION RAM", {"color":"blue"}),
            "drivers": crowd(-17, -10, 2, 10, 10, "drivers (4 s ping)"),
            "riders": crowd(-17, -10, -10, -2, 6, "riders"),
            "loc": block(-1, 6, {"color":"blue","glyph":"map","s":4,"h":44,"label":["Location","Service"],"cpu":0.32}),
            "geo": db(11, 6, {"r":2.1,"h":44,"glyph":"boxes","label":"Redis H3","cpu":0.28,"tags":[{"text":"cell → [drivers]","tone":"green"},{"text":"TTL 15 s","tone":"paper"}]}),
            "match": block(5, -6, {"color":"green","glyph":"car","s":4.2,"h":46,"label":["Match","Service"],"cpu":0.24,"tags":[{"text":"check 7 hexes","tone":"green"}]}),
          },
          links: {
            "dl": link("drivers", "loc", ["drivers","loc"], {"heads":"end"}),
            "lg": link("loc", "geo", ["loc","geo"], {"heads":"end","label":"SETEX 15 s"}),
            "rm": link("riders", "match", ["riders","match"], {"heads":"both"}),
            "mg": link("match", "geo", ["match","geo"], {"heads":"both","label":"7-cell read"}),
          },
          flows: [
            {"route":["dl","lg"],"kind":"ping","rate":5,"tag":"H3"},
            {"route":["rm","mg"],"kind":"req","rate":2.2,"bounce":true},
          ],
        },
      },
      {
        short: "Race bug",
        chapter: "problem",
        title: "Two riders offered the exact same car",
        body: [
          "Two stateless Match workers read <code>Driver #42</code> as FREE at the same millisecond and offer the same Prius to Alice and Bob — a classic <b>check-then-act race</b>.",
        ],
        callout: {"kind":"warn","text":"Never rely on client apps to prevent double-booking — enforce mutual exclusion on the backend before emitting any offer."},
        metrics: {"matchMs":140,"doubleBook":"24 / hr","dbLoad":22,"p95":180},
        scene: {
          entities: {
            "riders": crowd(-16, -9, -6, 6, 4, "Alice & Bob"),
            "m1": block(-2, -6, {"color":"orange","glyph":"car","s":3.8,"h":40,"label":["Match #1","Alice"],"cpu":0.45,"tags":[{"text":"reads FREE","tone":"amber"}]}),
            "m2": block(-2, 6, {"color":"orange","glyph":"car","s":3.8,"h":40,"label":["Match #2","Bob"],"cpu":0.45,"tags":[{"text":"reads FREE","tone":"amber"}]}),
            "geo": db(-11, 0, {"r":1.7,"h":36,"glyph":"boxes","label":"Redis H3","dim":0.35}),
            "car": block(12, 0, {"color":"yellow","glyph":"alert","s":4.5,"h":48,"label":["Driver #42","FREE?"],"heat":0.88,"cpu":0.82,"tags":[{"text":"double offered!","tone":"red"}]}),
          },
          links: {
            "rm1": link("riders", "m1", ["riders","m1"], {"heads":"end"}),
            "rm2": link("riders", "m2", ["riders","m2"], {"heads":"end"}),
            "gm1": link("geo", "m1", ["geo","m1"], {"heads":"end","style":"dashed"}),
            "gm2": link("geo", "m2", ["geo","m2"], {"heads":"end","style":"dashed"}),
            "c1": link("m1", "car", ["m1","car"], {"heads":"end","label":"offer A"}),
            "c2": link("m2", "car", ["m2","car"], {"heads":"end","label":"offer B","fail":0.3}),
          },
          flows: [
            {"route":["rm1","c1"],"kind":"req","rate":1.9},
            {"route":["rm2","c2"],"kind":"poison","rate":1.9},
          ],
        },
      },
      {
        short: "Atomic lock",
        chapter: "solution",
        title: "Reserve each driver with an atomic 15-second lease",
        body: [
          "Claim the driver atomically in single-threaded Redis: <code>SET driver:42 trip_id NX PX 15000</code>. Only one worker wins.",
          "A decline deletes the lease at once. A timeout expires it in 15 s. An accept marks the driver busy.",
        ],
        changes: ["+ Atomic SET NX PX 15000 lease","+ Auto-release on timeout"],
        metrics: {"matchMs":185,"doubleBook":"0","dbLoad":22,"p95":220},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /rides {pickup, dropoff} → ride_id", "POST /drivers/me/location {lat, lng, ts}", "POST /offers/{id}/accept → 200 or 409", "GET /rides/{id} → state, driver, eta"], {"icon":"layers"}),
            "m1": block(-11, -6, {"color":"green","glyph":"check","s":3.8,"h":40,"label":["Match #1","WINNER"],"tags":[{"text":"lease OK","tone":"green"}]}),
            "m2": block(-11, 6, {"color":"slab","glyph":"ban","s":3.8,"h":40,"label":["Match #2","try next"],"dim":0.25,"tags":[{"text":"NX rejected","tone":"gray"}]}),
            "lock": db(2, 0, {"r":2.1,"h":44,"glyph":"lock","label":"Dispatch Lock","cpu":0.22,"tags":[{"text":"SET NX 15 s","tone":"green"}]}),
            "car": block(13, -5, {"color":"blue","glyph":"car","s":4,"h":42,"label":["Driver #42","OFFERED"]}),
            "next": block(13, 6, {"color":"blue","glyph":"car","s":3.6,"h":36,"label":["Driver #57","NEXT"],"tags":[{"text":"fallback","tone":"paper"}]}),
          },
          links: {
            "l1": link("m1", "lock", ["m1","lock"], {"heads":"end","label":"trip_A"}),
            "l2": link("m2", "lock", ["m2","lock"], {"heads":"end","style":"dashed","label":"busy","fail":0.9}),
            "lc": link("lock", "car", ["lock","car"], {"heads":"end","label":"offer A"}),
            "mn": link("m2", "next", ["m2","next"], {"heads":"end","style":"dashed","label":"retry next"}),
          },
          flows: [
            {"route":["l1","lc"],"kind":"res","rate":1.7},
            {"route":["l2"],"kind":"poison","rate":1},
            {"route":["mn"],"kind":"req","rate":1.1},
          ],
        },
      },
      {
        short: "Lock limits",
        chapter: "tradeoff",
        title: "When a lock holder pauses, add fencing tokens",
        body: [
          "If Match #1 pauses (a memory cleanup stop) past 15 s, its lease expires and Match #2 books Bob. Then Match #1 wakes and overwrites the trip.",
          "Give each lease a <b>fencing token</b>: a number from <code>INCR</code> on a per-driver counter. The trip DB rejects a lower number.",
        ],
        callout: {"kind":"tip","text":"Locks cut duplicate work; fencing tokens + DB constraints guarantee safety."},
        changes: ["+ Monotonic fencing epoch","+ DB rejects stale writes"],
        metrics: {"matchMs":195,"doubleBook":"0","dbLoad":23,"p95":235},
        scene: {
          entities: {
            "m1": block(-12, -6, {"color":"orange","glyph":"hourglass","s":3.8,"h":40,"label":["Match #1","GC paused"],"heat":0.55,"tags":[{"text":"token #103","tone":"red"}]}),
            "m2": block(-12, 6, {"color":"green","glyph":"zap","s":3.8,"h":40,"label":["Match #2","active"],"tags":[{"text":"token #104","tone":"green"}]}),
            "lock": db(0, 0, {"r":2,"h":42,"glyph":"key","label":"Lease + Epoch","tags":[{"text":"epoch = 104","tone":"amber"}]}),
            "trip": db(12, 0, {"r":2.1,"h":44,"glyph":"shield","label":"Trip DB","cpu":0.25,"tags":[{"text":"accept >= 104","tone":"green"}]}),
          },
          links: {
            "l1": link("m1", "lock", ["m1","lock"], {"heads":"end","style":"dashed","label":"stale #103"}),
            "l2": link("m2", "lock", ["m2","lock"], {"heads":"end","label":"wins #104"}),
            "t1": link("m1", "trip", ["m1","trip"], {"heads":"end","style":"cut","label":"rejected","fail":0.95}),
            "t2": link("m2", "trip", ["m2","trip"], {"heads":"end","label":"commit #104"}),
          },
          flows: [
            {"route":["t1"],"kind":"poison","rate":0.9},
            {"route":["l2","t2"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Shard cities",
        chapter: "technique",
        title: "Shard location state by city to stay local",
        body: [
          "SF riders never need Tokyo cars. Partition the H3 grid by <b>metro / region</b> behind a geo-router — so requests stay near the rider and an outage stays in one city.",
        ],
        changes: ["+ Metro geo-router","+ Independent city H3 shards"],
        metrics: {"matchMs":165,"doubleBook":"0","dbLoad":16,"p95":195},
        scene: {
          entities: {
            "shardZone": zone(3, 17, -12, 12, "REGIONAL H3 SHARDS", {"color":"purple"}),
            "drivers": crowd(-17, -10, -6, 6, 9, "global fleet"),
            "router": block(-5, 0, {"color":"purple","glyph":"route","s":4,"h":44,"label":["Geo","Router"],"cpu":0.22}),
            "sf": db(10, -9, {"r":1.8,"h":38,"glyph":"boxes","label":"SF Shard","cpu":0.28,"tags":[{"text":"us-west","tone":"green"}]}),
            "nyc": db(10, 0, {"r":1.8,"h":38,"glyph":"boxes","label":"NYC Shard","cpu":0.34,"tags":[{"text":"us-east","tone":"green"}]}),
            "ldn": db(10, 9, {"r":1.8,"h":38,"glyph":"boxes","label":"LDN Shard","cpu":0.26,"tags":[{"text":"eu-west","tone":"green"}]}),
          },
          links: {
            "dr": link("drivers", "router", ["drivers","router"], {"heads":"end"}),
            "rs": link("router", "sf", ["router","sf"], {"heads":"end","label":"SFO"}),
            "rn": link("router", "nyc", ["router","nyc"], {"heads":"end","label":"NYC"}),
            "rl": link("router", "ldn", ["router","ldn"], {"heads":"end","label":"LDN"}),
          },
          flows: [
            {"route":["dr"],"kind":"ping","rate":5,"tag":"H3"},
            {"fanout":true,"routes":[{"path":["rs"]},{"path":["rn"]},{"path":["rl"]}],"kind":"ping","rate":1.8},
          ],
        },
      },
      {
        short: "ETA routing",
        chapter: "technique",
        title: "Rank by real drive time, not straight-line distance",
        body: [
          "A car 300 m away across a river may be 12 min away. Run a <b>two-stage funnel</b>: H3 grabs 20 nearby candidates in 2 ms, then the <span class=\"term\">ETA service</span> scores road-graph drive time via Contraction Hierarchies + live traffic.",
          "Weight road edges with live speed segments so accidents or bridge closures reroute matches away from trapped drivers automatically.",
        ],
        changes: ["+ H3 → road-graph ETA funnel","+ Traffic-aware graph"],
        metrics: {"matchMs":225,"doubleBook":"0","dbLoad":18,"p95":270},
        scene: {
          entities: {
            "geo": db(-13, 0, {"r":1.9,"h":40,"glyph":"boxes","label":"H3 Shard","tags":[{"text":"top 20 cars","tone":"paper"}]}),
            "match": block(-1, 0, {"color":"green","glyph":"car","s":4.2,"h":46,"label":["Match","Ranker"],"cpu":0.3}),
            "eta": block(12, -6, {"color":"blue","glyph":"route","s":4.1,"h":44,"label":["ETA","Road Graph"],"cpu":0.42,"tags":[{"text":"3 min vs 12 min","tone":"green"}]}),
            "traffic": db(12, 6, {"r":1.9,"h":40,"glyph":"activity","label":"Traffic Tiles","tags":[{"text":"live speeds","tone":"amber"}]}),
          },
          links: {
            "gm": link("geo", "match", ["geo","match"], {"heads":"end","label":"20 candidates"}),
            "me": link("match", "eta", ["match","eta"], {"heads":"both","label":"batch ETA"}),
            "te": link("traffic", "eta", ["traffic","eta"], {"heads":"end","style":"dashed","label":"edge weights"}),
          },
          flows: [
            {"route":["gm"],"kind":"req","rate":2.2},
            {"route":["me"],"kind":"res","rate":2.2,"bounce":true},
            {"route":["te"],"kind":"ping","rate":1.6},
          ],
        },
      },
      {
        short: "Surge pricing",
        chapter: "technique",
        title: "Compute surge multipliers on a decoupled stream",
        body: [
          "Tee pings and rider opens onto Kafka. A stream job computes <b>demand ÷ idle supply</b> per H3 cell in 1-min sliding windows and caches smoothed multipliers (<code>1.4×</code>) for < 1 ms quotes.",
        ],
        changes: ["+ Kafka demand/supply stream","+ 1-min surge cache"],
        metrics: {"matchMs":235,"doubleBook":"0","dbLoad":20,"p95":280},
        scene: {
          entities: {
            "drivers": crowd(-17, -10, 3, 10, 6, "idle supply"),
            "riders": crowd(-17, -10, -10, -3, 6, "rider opens"),
            "stream": queue(-4, 0, 4, [1,0], {}),
            "flink": block(6, 0, {"color":"orange","glyph":"trendingUp","s":4.1,"h":44,"label":["Surge","Stream"],"cpu":0.38,"tags":[{"text":"1 min window","tone":"amber"}]}),
            "price": db(16, -6, {"r":1.8,"h":38,"glyph":"dollar","label":"Surge KV","tags":[{"text":"1.4× hex","tone":"amber"}]}),
            "match": block(16, 6, {"color":"green","glyph":"car","s":3.6,"h":38,"label":["Quote","API"]}),
          },
          links: {
            "ds": link("drivers", "stream", ["drivers","stream"], {"heads":"end"}),
            "rs": link("riders", "stream", ["riders","stream"], {"heads":"end"}),
            "sf": link("stream", "flink", ["stream","flink"], {"heads":"end"}),
            "fp": link("flink", "price", ["flink","price"], {"heads":"end","label":"write ratio"}),
            "mp": link("match", "price", ["match","price"], {"heads":"both","style":"dashed","label":"read 1 ms"}),
          },
          flows: [
            {"route":["ds","sf"],"kind":"ping","rate":2.6},
            {"route":["rs","sf"],"kind":"req","rate":2.8},
            {"route":["fp"],"kind":"queue","rate":1.5},
            {"route":["mp"],"kind":"res","rate":2,"bounce":true},
          ],
        },
      },
      {
        short: "Driver socket",
        chapter: "technique",
        title: "Push offers instantly over persistent WebSockets",
        body: [
          "Hold persistent <b>WebSockets</b> on regional gateways indexed by <code>driver_id → gateway_pod</code>. Offers push in ~40 ms; 3 missed heartbeats mark the driver offline.",
        ],
        changes: ["+ Stateful WSS gateways","+ Session registry"],
        metrics: {"matchMs":220,"doubleBook":"0","dbLoad":20,"p95":265},
        scene: {
          entities: {
            "match": block(-13, 0, {"color":"green","glyph":"car","s":4,"h":44,"label":["Dispatch","Engine"]}),
            "reg": db(-1, 8, {"r":1.8,"h":38,"glyph":"listOrdered","label":"Session KV","tags":[{"text":"id → pod","tone":"paper"}]}),
            "gw1": block(-2, -5, {"color":"purple","glyph":"wifi","s":3.8,"h":40,"label":["WSS GW","Pod A"],"cpu":0.36}),
            "gw2": block(7, -5, {"color":"purple","glyph":"wifi","s":3.8,"h":40,"label":["WSS GW","Pod B"],"cpu":0.33}),
            "fleet": crowd(13, 18, -9, 3, 9, "live phones"),
          },
          links: {
            "mr": link("match", "reg", ["match","reg"], {"heads":"both","label":"lookup pod"}),
            "mg1": link("match", "gw1", ["match","gw1"], {"heads":"end","label":"push offer"}),
            "mg2": link("match", "gw2", ["match","gw2"], {"heads":"end","style":"dashed"}),
            "g1f": link("gw1", "fleet", ["gw1","fleet"], {"heads":"both"}),
            "g2f": link("gw2", "fleet", ["gw2","fleet"], {"heads":"both"}),
          },
          flows: [
            {"route":["mr"],"kind":"ping","rate":1.8,"bounce":true},
            {"route":["mg1","g1f"],"kind":"res","rate":2.6,"bounce":true},
            {"route":["mg2","g2f"],"kind":"ping","rate":1.6,"bounce":true},
          ],
        },
      },
      {
        short: "Trip ledger",
        chapter: "solution",
        title: "Separate hot maps from the durable SQL trip ledger",
        body: [
          "Once accepted, persist the trip state machine (<code>REQUESTED → MATCHED → EN_ROUTE → COMPLETED → PAID</code>) in ACID <b>Postgres</b>.",
          "A transactional outbox triggers receipts, payouts, and analytics safely.",
        ],
        changes: ["+ Durable SQL trip ledger","+ Outbox → billing"],
        metrics: {"matchMs":240,"doubleBook":"0","dbLoad":24,"p95":290},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model (partition by city)", ["trips(trip_id PK, rider, driver, state, epoch)", "UNIQUE(driver) while the trip is active", "drivers(driver_id PK, city, vehicle)", "Redis cell:{h3} → driver + last ping", "Redis lease:driver:{id} → trip (15 s)"], {"icon":"layers"}),
            "hotZone": zone(-16, -5, -8, 8, "EPHEMERAL RAM", {"color":"blue"}),
            "durZone": zone(0, 17, -9, 9, "DURABLE LEDGER", {"color":"green"}),
            "geo": db(-11, -5, {"r":1.8,"h":38,"glyph":"boxes","label":"Redis H3","tags":[{"text":"disposable","tone":"paper"}]}),
            "lock": db(-11, 5, {"r":1.6,"h":32,"glyph":"lock","label":"Leases"}),
            "trip": db(4, 0, {"r":2.2,"h":46,"glyph":"database","label":"Trip SQL","cpu":0.24,"tags":[{"text":"ACID state","tone":"green"}]}),
            "pay": block(14, -6, {"color":"green","glyph":"creditCard","s":3.4,"h":36,"label":["Billing","Payout"]}),
            "hist": db(14, 6, {"r":1.7,"h":36,"glyph":"scroll","label":"Analytics"}),
          },
          links: {
            "gt": link("geo", "trip", ["geo","trip"], {"heads":"end","style":"dashed","label":"accepted"}),
            "lt": link("lock", "trip", ["lock","trip"], {"heads":"end","label":"token #104"}),
            "tp": link("trip", "pay", ["trip","pay"], {"heads":"end","label":"outbox"}),
            "th": link("trip", "hist", ["trip","hist"], {"heads":"end","style":"dashed","label":"breadcrumbs"}),
          },
          flows: [
            {"route":["lt"],"kind":"write","rate":1.6},
            {"route":["tp"],"kind":"res","rate":1.4},
            {"route":["th"],"kind":"ping","rate":1.8},
          ],
        },
      },
      {
        short: "Cold & replay",
        chapter: "insight",
        title: "Outage drill: what if the Redis H3 cluster dies?",
        body: [
          "If a city’s Redis shard dies, boot an empty shard. Live pings refill the locations in 4–8 s.",
          "The driver leases are lost too. The trip DB allows one active trip per driver (a unique index), so a double offer cannot become a double booking.",
        ],
        callout: {"kind":"warn","text":"Rebuild locations from live traffic. Never keep your only safety check in a cache."},
        metrics: {"matchMs":680,"doubleBook":"0","dbLoad":26,"p95":820},
        scene: {
          entities: {
            "drivers": crowd(-17, -10, -5, 5, 10, "drivers (4 s ping)"),
            "deadGeo": db(-2, -6, {"r":1.9,"h":40,"glyph":"skull","label":"H3 Old (Dead)","dead":0.9,"heat":0.7,"tags":[{"text":"node crashed","tone":"red"}]}),
            "newGeo": db(-2, 6, {"r":2,"h":42,"glyph":"refresh","label":"H3 Fresh","cpu":0.45,"tags":[{"text":"warm in ~4 s","tone":"green"}]}),
            "trip": db(12, 0, {"r":2.2,"h":46,"glyph":"shield","label":"Trip SQL","cpu":0.26,"tags":[{"text":"0 lost trips","tone":"green"}]}),
          },
          links: {
            "dgDead": link("drivers", "deadGeo", ["drivers","deadGeo"], {"heads":"end","style":"cut","fail":1}),
            "dgNew": link("drivers", "newGeo", ["drivers","newGeo"], {"heads":"end","label":"repopulate"}),
            "nt": link("newGeo", "trip", ["newGeo","trip"], {"heads":"end","style":"dashed","label":"healthy"}),
          },
          flows: [
            {"route":["dgDead"],"kind":"poison","rate":0.8},
            {"route":["dgNew"],"kind":"ping","rate":5.5},
            {"route":["nt"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "End-to-end ride-sharing architecture",
        body: [
          "Keep 250k/s GPS pings in city-sharded <b>H3 hex RAM</b> (6 near-equal neighbors). Guard dispatch with <b>atomic leases + fencing tokens</b>, rank via road-graph ETA, stream surge pricing, and commit trips in SQL.",
          "<b>Trade-offs:</b> H3 beats square Geohash for uniform radius search; one offer at a time avoids accept races, but the rider can wait longer than with a broadcast.",
        ],
        metrics: {"matchMs":240,"doubleBook":"0","dbLoad":24,"p95":290},
        scene: {
          entities: {
            "edgeZone": zone(-18, -9, -11, 11, "FLEET & RIDERS", {"color":"slate"}),
            "hotZone": zone(-6, 5, -11, 11, "HOT DISPATCH", {"color":"blue"}),
            "durZone": zone(8, 18, -11, 11, "ROUTE & LEDGER", {"color":"green"}),
            "drivers": crowd(-17, -10, 2, 10, 8, "drivers"),
            "riders": crowd(-17, -10, -10, -2, 6, "riders"),
            "geo": db(-1, 6, {"r":1.9,"h":40,"glyph":"boxes","label":"H3 Shards"}),
            "match": block(-1, -5, {"color":"green","glyph":"car","s":4.1,"h":44,"label":["Match","+ Lease"]}),
            "eta": block(13, -6, {"color":"blue","glyph":"route","s":3.6,"h":38,"label":["ETA +","Surge"]}),
            "trip": db(13, 6, {"r":1.9,"h":40,"glyph":"database","label":"Trip SQL"}),
          },
          links: {
            "dg": link("drivers", "geo", ["drivers","geo"], {"heads":"end"}),
            "rm": link("riders", "match", ["riders","match"], {"heads":"both"}),
            "mg": link("match", "geo", ["match","geo"], {"heads":"both"}),
            "me": link("match", "eta", ["match","eta"], {"heads":"both"}),
            "mt": link("match", "trip", ["match","trip"], {"heads":"end"}),
          },
          flows: [
            {"route":["dg"],"kind":"ping","rate":4.2,"tag":"H3"},
            {"route":["rm","mg"],"kind":"req","rate":1.9,"bounce":true},
            {"route":["me"],"kind":"res","rate":1.7,"bounce":true},
            {"route":["mt"],"kind":"write","rate":1.4},
          ],
        },
      },
    ],
  },
  "design-youtube": {
    id: "design-youtube",
    title: "Design Video Streaming",
    summary: "How to accept large video uploads, convert them to several qualities and play them smoothly around the world.",
    minutes: 6,
    level: "intermediate",
    metrics: ["uploadMs","cdnHit","p95","cost"],
    legend: [["heavy","4K video"],["req","metadata / URL"],["res","HLS chunk"],["write","transcode job"],["ping","view event"],["poison","hot row / miss"]],
    goals: [
      {"text":"How large uploads go to storage without passing your servers","step":1},
      {"text":"How one video becomes several qualities at the same time","step":2},
      {"text":"How caches near users protect your own servers","step":4},
      {"text":"How to store old videos cheaply and protect paid ones","step":6},
      {"text":"How to count views in groups and ignore bots","step":8},
    ],
    steps: [
      {
        short: "Gigabytes",
        chapter: "problem",
        title: "Large uploads through your servers stop the site",
        body: ["A creator uploads a 4 GB video file. It passes through your web servers, which also handle logins and search.", "A few such uploads take all the memory and network speed. Nobody else can sign in. So video data must not pass through these servers."],
        callout: {"kind":"warn","text":"Keep small requests, such as login and comments, apart from large video files."},
        metrics: {"uploadMs":"saturated 100%","cdnHit":0,"p95":3200,"cost":24000},
        scene: {
          entities: {
            "creator": device(-14, 0, {"w":6,"d":6,"label":"creator","tags":[{"text":"4 GB raw .mov","tone":"amber"}]}),
            "api": block(0, 0, {"color":"orange","glyph":"server","s":4.3,"h":48,"label":["API","Server"],"cpu":0.98,"heat":0.92,"tags":[{"text":"NIC saturated","tone":"red"}]}),
            "obj": db(13, 0, {"r":2,"h":42,"glyph":"box","label":"Object Store"}),
            "math": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Requirements & Upload Math", ["Do: upload, watch, count views", "Start < 2 s · playback available 99.99%", "500k h/day × 3 GB/h (all sizes) = **1.5 PB/day**", "! 100× more reads than writes", "# Video bytes never cross the API"], {"icon":"chart"}),
          },
          links: {
            "ca": link("creator", "api", ["creator","api"], {"heads":"end","label":"4 GB stream"}),
            "ao": link("api", "obj", ["api","obj"], {"heads":"end","fail":0.25}),
          },
          flows: [
            {"route":["ca","ao"],"kind":"heavy","rate":3.6},
          ],
        },
      },
      {
        short: "Presigned",
        chapter: "solution",
        title: "Upload straight to object storage with presigned URLs",
        body: [
          "APIs return a short-lived <span class=\"term\">presigned URL</span> so clients stream multipart bytes straight to S3/GCS. APIs touch kilobytes; object storage absorbs terabytes.",
        ],
        callout: {"kind":"tip","text":"Use 10 MB resumable chunks so dropped Wi-Fi resumes at chunk 42."},
        changes: ["~ API signs URL only","+ Direct S3 multipart upload"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":0,"p95":140,"cost":14500},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /videos {title, size} → id, part URLs", "PUT {part URL} one 10 MB part → ETag", "POST /videos/{id}/complete {ETags}", "GET /videos/{id} → state, manifest URL"], {"icon":"layers"}),
            "creator": device(-14, 0, {"w":6,"d":6,"label":"creator","tags":[{"text":"10 MB chunks","tone":"green"}]}),
            "api": block(0, -8, {"color":"blue","glyph":"key","s":3.8,"h":40,"label":["Upload","API"],"cpu":0.08,"tags":[{"text":"sign URL only","tone":"green"}]}),
            "obj": db(12, 2, {"r":2.2,"h":46,"glyph":"box","label":"Raw Bucket","cpu":0.22,"tags":[{"text":"4 GB direct","tone":"green"}]}),
          },
          links: {
            "ca": link("creator", "api", ["creator","api"], {"heads":"both","style":"dashed","label":"1. get URL"}),
            "co": link("creator", "obj", ["creator","obj"], {"heads":"end","label":"2. direct upload"}),
          },
          flows: [
            {"route":["ca"],"kind":"req","rate":0.9,"bounce":true},
            {"route":["co"],"kind":"heavy","rate":3},
          ],
        },
      },
      {
        short: "Transcode",
        chapter: "technique",
        title: "Split and encode in parallel across GOP workers",
        body: [
          "S3 completion triggers a DAG splitting video into 4-second GOP chunks encoded in parallel across CPU/GPU workers (<b>360p / 720p / 1080p / 4K AV1</b>) — hours down to minutes.",
          "Verify checksums on upload completion and extract audio tracks, thumbnails, and auto-captions in parallel branches of the same DAG.",
        ],
        changes: ["+ Event queue + GOP split","+ Parallel multi-bitrate workers"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":0,"p95":140,"cost":16200},
        scene: {
          entities: {
            "encZone": zone(0, 12, -12, 12, "TRANSCODE DAG", {"color":"orange"}),
            "raw": db(-15, 0, {"r":1.9,"h":40,"glyph":"box","label":"Raw Bucket"}),
            "q": queue(-6, 0, 4, [1,0], {}),
            "w1": block(5, -9, {"color":"orange","glyph":"video","s":3.2,"h":34,"label":["360p","H.264"],"cpu":0.65}),
            "w2": block(5, 0, {"color":"orange","glyph":"video","s":3.2,"h":34,"label":["1080p","H.264"],"cpu":0.78}),
            "w3": block(5, 9, {"color":"orange","glyph":"video","s":3.2,"h":34,"label":["4K","AV1 GPU"],"cpu":0.85}),
            "out": db(16, 0, {"r":2,"h":44,"glyph":"layers","label":"HLS Store","tags":[{"text":"4s chunks","tone":"green"}]}),
            "pipe": panel({}, "ABR Transcode Ladder", [], {"corner":"tr","icon":"video","chart":"pipeline","stages":[{"label":"Raw","value":"4K","sub":"source","tone":"orange"},{"label":"1080p","value":"5 Mbps","sub":"H.264","tone":"blue"},{"label":"720p","value":"2.5 Mbps","sub":"H.264","tone":"violet"},{"label":"360p","value":"0.8 Mbps","sub":"mobile","tone":"amber"},{"label":"HLS","value":"4 s","sub":".m3u8","tone":"green"}]}),
          },
          links: {
            "rq": link("raw", "q", ["raw","q"], {"heads":"end"}),
            "q1": link("q", "w1", ["q","w1"], {"heads":"end"}),
            "q2": link("q", "w2", ["q","w2"], {"heads":"end"}),
            "q3": link("q", "w3", ["q","w3"], {"heads":"end"}),
            "o1": link("w1", "out", ["w1","out"], {"heads":"end"}),
            "o2": link("w2", "out", ["w2","out"], {"heads":"end"}),
            "o3": link("w3", "out", ["w3","out"], {"heads":"end"}),
          },
          flows: [
            {"route":["rq"],"kind":"write","rate":2.2},
            {"route":["q1","o1"],"kind":"heavy","rate":0.9},
            {"route":["q2","o2"],"kind":"heavy","rate":1},
            {"route":["q3","o3"],"kind":"heavy","rate":0.8},
          ],
        },
      },
      {
        short: "ABR",
        chapter: "technique",
        title: "Adaptive bitrate keeps playback buffer-free",
        body: [
          "Generate a <span class=\"term\">manifest</span> (HLS <code>.m3u8</code> or DASH <code>.mpd</code>) listing every resolution’s 4-s chunks. Players measure throughput and switch 360p ↔ 1080p seamlessly.",
          "Short 2 s chunks switch quality faster on spotty mobile; 6 s chunks cache more efficiently on CDNs — 4 s is the common sweet spot.",
        ],
        changes: ["+ .m3u8 manifest generator","+ Client ABR controller"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":62,"p95":280,"cost":18900},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["videos PK video_id: owner, title, state", "uploads PK upload_id: video, parts done", "renditions PK (video_id, height): path", "view_counts PK (video_id, shard): count"], {"icon":"layers"}),
            "out": db(-13, 0, {"r":2.1,"h":44,"glyph":"layers","label":"Origin HLS","tags":[{"text":"4s chunks","tone":"paper"}]}),
            "manifest": block(-1, -7, {"color":"blue","glyph":"file","s":3.8,"h":38,"label":["Manifest",".m3u8"],"tags":[{"text":"bitrate index","tone":"green"}]}),
            "player": device(12, 1, {"w":6,"d":6,"label":"smart player","tags":[{"text":"1080p → 360p → 1080p","tone":"green"}]}),
          },
          links: {
            "om": link("out", "manifest", ["out","manifest"], {"heads":"end","style":"dashed"}),
            "pm": link("player", "manifest", ["player","manifest"], {"heads":"both","style":"dashed","label":"1. read index"}),
            "op": link("out", "player", ["out","player"], {"heads":"both","label":"2. next 4 s chunk"}),
          },
          flows: [
            {"route":["pm"],"kind":"req","rate":0.9,"bounce":true},
            {"route":["op"],"kind":"res","rate":3.4,"tag":"HLS"},
          ],
        },
      },
      {
        short: "CDN edge",
        chapter: "solution",
        title: "Serve 96% of views from the nearest city",
        body: [
          "Global <span class=\"term\">CDN edge PoPs</span> cache hot NVMe segments beside users’ ISPs — absorbing 96% of 10M concurrent viewers so origin sees just 4%.",
          "Pre-warm top regional PoPs when huge creators schedule a premiere so the opening minute avoids origin spikes.",
        ],
        changes: ["+ Global CDN edge PoPs"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":96,"p95":42,"cost":7200},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Watch Traffic", ["10M viewers × 5 Mbps = **50 Tbps**", "CDN serves 96% of it", "= Origin: 4% × 50 Tbps = **2 Tbps**"], {"icon":"sigma"}),
            "edgeZone": zone(-6, 5, -11, 11, "GLOBAL CDN EDGES", {"color":"green"}),
            "origin": db(-14, 0, {"r":2,"h":42,"glyph":"layers","label":"Origin HLS","cpu":0.14,"tags":[{"text":"4% traffic","tone":"green"}]}),
            "e1": block(-1, -7, {"color":"green","glyph":"globe","s":3.8,"h":40,"label":["CDN Edge","London"],"cpu":0.44,"tags":[{"text":"96% hit","tone":"green"}]}),
            "e2": block(-1, 7, {"color":"green","glyph":"globe","s":3.8,"h":40,"label":["CDN Edge","Tokyo"],"cpu":0.41,"tags":[{"text":"96% hit","tone":"green"}]}),
            "v1": crowd(9, 17, -10, -3, 6, "EU viewers"),
            "v2": crowd(9, 17, 3, 10, 6, "APAC viewers"),
          },
          links: {
            "oe1": link("origin", "e1", ["origin","e1"], {"heads":"end","style":"dashed","label":"miss"}),
            "oe2": link("origin", "e2", ["origin","e2"], {"heads":"end","style":"dashed","label":"miss"}),
            "ev1": link("e1", "v1", ["e1","v1"], {"heads":"end"}),
            "ev2": link("e2", "v2", ["e2","v2"], {"heads":"end"}),
          },
          flows: [
            {"route":["oe1"],"kind":"heavy","rate":0.4,"tag":"HLS"},
            {"route":["oe2"],"kind":"heavy","rate":0.4},
            {"route":["ev1"],"kind":"res","rate":4.5},
            {"route":["ev2"],"kind":"res","rate":4.5},
          ],
        },
      },
      {
        short: "Origin shield",
        chapter: "tradeoff",
        title: "Stop 200 edge PoPs from stampeding origin",
        body: [
          "A cold viral drop causes 200 edge PoPs to miss simultaneously. Insert a regional <span class=\"term\">Origin Shield</span> with request coalescing to collapse 200 pulls into <b>one</b>.",
        ],
        callout: {"kind":"insight","text":"Request coalescing guarantees that 1,000 simultaneous viewers requesting segment 001 wait on one single origin fetch."},
        changes: ["+ Regional Origin Shield","+ Request coalescing"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":97,"p95":40,"cost":6400},
        scene: {
          entities: {
            "origin": db(-15, 0, {"r":2,"h":42,"glyph":"layers","label":"Origin S3","cpu":0.08,"tags":[{"text":"1 pull / chunk","tone":"green"}]}),
            "shield": block(-4, 0, {"color":"purple","glyph":"shield","s":4.2,"h":46,"label":["Origin","Shield"],"cpu":0.35,"tags":[{"text":"coalesce misses","tone":"green"}]}),
            "e1": block(8, -9, {"color":"green","glyph":"globe","s":3.4,"h":36,"label":["PoP","London"]}),
            "e2": block(8, 0, {"color":"green","glyph":"globe","s":3.4,"h":36,"label":["PoP","Paris"]}),
            "e3": block(8, 9, {"color":"green","glyph":"globe","s":3.4,"h":36,"label":["PoP","Berlin"]}),
            "viewers": crowd(14, 18, -8, 8, 7, "EU"),
          },
          links: {
            "os": link("origin", "shield", ["origin","shield"], {"heads":"end","label":"single fill"}),
            "se1": link("shield", "e1", ["shield","e1"], {"heads":"end","style":"dashed"}),
            "se2": link("shield", "e2", ["shield","e2"], {"heads":"end","style":"dashed"}),
            "se3": link("shield", "e3", ["shield","e3"], {"heads":"end","style":"dashed"}),
            "e1v": link("e1", "viewers", ["e1","viewers"], {"heads":"end"}),
            "e2v": link("e2", "viewers", ["e2","viewers"], {"heads":"end"}),
            "e3v": link("e3", "viewers", ["e3","viewers"], {"heads":"end"}),
          },
          flows: [
            {"route":["os"],"kind":"heavy","rate":0.7},
            {"fanout":true,"routes":[{"path":["se1","e1v"]},{"path":["se2","e2v"]},{"path":["se3","e3v"]}],"kind":"res","rate":3.4},
          ],
        },
      },
      {
        short: "Storage tier",
        chapter: "technique",
        title: "Match storage cost to video popularity",
        body: [
          "A small share of videos gets most views. Keep hot segments on edge disks and warm videos in standard storage.",
          "For a cold video, keep <b>one playable size</b> online. Keep the master in a cheaper class with fast reads, so you can encode other sizes again on demand.",
        ],
        changes: ["+ Popularity-driven tiering","+ Cold tier with fast reads"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":97,"p95":40,"cost":4800},
        scene: {
          entities: {
            "hot": block(-12, -5, {"color":"green","glyph":"flame","s":4,"h":42,"label":["Edge NVMe","Top 1%"],"tags":[{"text":"80% views","tone":"green"}]}),
            "warm": db(0, 0, {"r":2,"h":42,"glyph":"box","label":"Warm S3","tags":[{"text":"standard","tone":"paper"}]}),
            "cold": db(12, 5, {"r":2.1,"h":40,"glyph":"hourglass","label":"Glacier Cold","dim":0.25,"tags":[{"text":"1/10th cost","tone":"violet"}]}),
            "tier": block(0, -9, {"color":"blue","glyph":"chart","s":3.6,"h":36,"label":["Lifecycle","Policy"]}),
          },
          links: {
            "tw": link("tier", "warm", ["tier","warm"], {"heads":"end","style":"dashed","label":"heat score"}),
            "wh": link("warm", "hot", ["warm","hot"], {"heads":"end","label":"promote"}),
            "wc": link("warm", "cold", ["warm","cold"], {"heads":"end","label":"age > 90 d"}),
          },
          flows: [
            {"route":["wh"],"kind":"res","rate":2.2},
            {"route":["wc"],"kind":"heavy","rate":0.6},
          ],
        },
      },
      {
        short: "DRM & auth",
        chapter: "technique",
        title: "Signed CDN cookies protect paid and private videos",
        body: [
          "Authorize once at play start and issue a scoped <span class=\"term\">signed CDN cookie</span> (<code>/video/123/*</code>) to keep 96%+ offload. Pair paid content with separate AES/DRM license keys.",
          "Scope signed cookies tightly with short TTLs so leaked links expire quickly without hitting the auth DB on every 4-second chunk.",
        ],
        changes: ["+ Scoped signed CDN cookies","+ DRM license server"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":96,"p95":44,"cost":4900},
        scene: {
          entities: {
            "player": device(-14, 0, {"w":6,"d":6,"label":"viewer app","tags":[{"text":"signed cookie","tone":"green"}]}),
            "auth": block(-1, -8, {"color":"blue","glyph":"key","s":3.8,"h":38,"label":["Auth + DRM","License"],"tags":[{"text":"check once","tone":"green"}]}),
            "cdn": block(1, 3, {"color":"green","glyph":"lock","s":4.1,"h":44,"label":["CDN Edge","Verify Sig"]}),
            "store": db(14, 3, {"r":1.9,"h":40,"glyph":"layers","label":"Encrypted","tags":[{"text":"AES-128","tone":"violet"}]}),
          },
          links: {
            "pa": link("player", "auth", ["player","auth"], {"heads":"both","style":"dashed","label":"1. token + key"}),
            "pc": link("player", "cdn", ["player","cdn"], {"heads":"both","label":"2. chunks + cookie"}),
            "sc": link("store", "cdn", ["store","cdn"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["pa"],"kind":"req","rate":0.9,"bounce":true},
            {"route":["pc"],"kind":"res","rate":3.2},
            {"route":["sc"],"kind":"heavy","rate":0.4},
          ],
        },
      },
      {
        short: "View counts",
        chapter: "technique",
        title: "Never lock one SQL row per viral view",
        body: [
          "Running <code>UPDATE videos SET views = views + 1</code> at 50k views/s locks one SQL row. Buffer pings in Kafka, aggregate every 10 s, and flush one batched write.",
          "Pair batched SQL writes with a Redis hot cache for smooth live counter reads during viral premieres.",
        ],
        changes: ["+ Kafka view buffer","+ 10 s batch aggregator"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":96,"p95":44,"cost":4900},
        scene: {
          entities: {
            "viewers": crowd(-17, -10, -5, 5, 8, "50k views/s"),
            "q": queue(-4, 0, 4, [1,0], {}),
            "agg": block(6, 0, {"color":"blue","glyph":"sigma","s":4,"h":44,"label":["Batch","Counter"],"cpu":0.28,"tags":[{"text":"flush / 10 s","tone":"green"}]}),
            "meta": db(16, 0, {"r":1.9,"h":40,"glyph":"database","label":"Metadata DB","cpu":0.14,"tags":[{"text":"no hot row","tone":"green"}]}),
          },
          links: {
            "vq": link("viewers", "q", ["viewers","q"], {"heads":"end"}),
            "qa": link("q", "agg", ["q","agg"], {"heads":"end"}),
            "am": link("agg", "meta", ["agg","meta"], {"heads":"end","label":"+500,000"}),
          },
          flows: [
            {"route":["vq","qa"],"kind":"ping","rate":5.5},
            {"route":["am"],"kind":"write","rate":0.7},
          ],
        },
      },
      {
        short: "Dedupe & spam",
        chapter: "problem",
        title: "Filter bot farms before numbers go public",
        body: [
          "Filter F5 refreshes and bots via session keys, IP velocity, and playback heartbeats before updating payouts or trending charts.",
        ],
        callout: {"kind":"insight","text":"Show approximate view counts from sharded or batched counters. Use HyperLogLog (a small sketch that counts distinct items) only for unique viewers. Check paid views later."},
        changes: ["+ Session dedupe + bot filter","+ Authoritative audit count"],
        metrics: {"uploadMs":"bypass 0%","cdnHit":96,"p95":44,"cost":4950},
        scene: {
          entities: {
            "q": queue(-13, 0, 4, [1,0], {}),
            "filter": block(-2, 0, {"color":"purple","glyph":"filter","s":4.2,"h":46,"label":["Bot &","Dedupe"],"cpu":0.36,"tags":[{"text":"drop fake views","tone":"amber"}]}),
            "trash": block(-2, 9, {"color":"slab","glyph":"ban","s":3.2,"h":32,"label":["Dropped","Spam"],"dim":0.3,"tags":[{"text":"bot hits","tone":"red"}]}),
            "agg": block(9, -4, {"color":"blue","glyph":"sigma","s":3.8,"h":40,"label":["Live","Counter"]}),
            "audit": db(15, 5, {"r":1.8,"h":38,"glyph":"scroll","label":"Payout Log","tags":[{"text":"verified","tone":"green"}]}),
          },
          links: {
            "qf": link("q", "filter", ["q","filter"], {"heads":"end"}),
            "ft": link("filter", "trash", ["filter","trash"], {"heads":"end","style":"dashed","label":"spam"}),
            "fa": link("filter", "agg", ["filter","agg"], {"heads":"end","label":"real views"}),
            "fau": link("filter", "audit", ["filter","audit"], {"heads":"end","style":"dashed","label":"monetized"}),
          },
          flows: [
            {"route":["qf"],"kind":"ping","rate":4},
            {"route":["ft"],"kind":"poison","rate":1.2},
            {"route":["fa"],"kind":"res","rate":2.6},
            {"route":["fau"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Origin fail",
        chapter: "insight",
        title: "Resilience: PoP failover and transcode lanes",
        body: [
          "Anycast/DNS shifts viewers off dead PoPs automatically. Separate urgent short-clip transcode queues from 4-hour 4K jobs, parking corrupt codecs in a DLQ.",
          "Isolate live-stream transcoding onto dedicated low-latency workers so 4K VOD backlogs never add lag to live broadcasts.",
        ],
        metrics: {"uploadMs":"bypass 0%","cdnHit":94,"p95":58,"cost":5100},
        scene: {
          entities: {
            "eDead": block(-12, -5, {"color":"slab","glyph":"skull","s":3.6,"h":38,"label":["PoP","London"],"dead":0.9,"heat":0.65,"tags":[{"text":"offline","tone":"red"}]}),
            "eLive": block(-12, 5, {"color":"green","glyph":"globe","s":3.8,"h":40,"label":["PoP","Paris"],"tags":[{"text":"Anycast failover","tone":"green"}]}),
            "viewers": crowd(0, 8, -4, 4, 6, "EU viewers"),
            "dlq": queue(12, 5, 3, [1,0], {"color":"#e5534b"}),
            "enc": block(12, -5, {"color":"orange","glyph":"video","s":3.6,"h":38,"label":["Urgent","Encode"],"tags":[{"text":"corrupt → DLQ","tone":"amber"}]}),
          },
          links: {
            "deadV": link("eDead", "viewers", ["eDead","viewers"], {"heads":"end","style":"cut","fail":1}),
            "liveV": link("eLive", "viewers", ["eLive","viewers"], {"heads":"end","label":"auto reroute"}),
            "ed": link("enc", "dlq", ["enc","dlq"], {"heads":"end","style":"dashed","label":"bad codec"}),
          },
          flows: [
            {"route":["deadV"],"kind":"poison","rate":0.5},
            {"route":["liveV"],"kind":"res","rate":4},
            {"route":["ed"],"kind":"poison","rate":0.4},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Keep video off your servers.</b> Upload straight to storage, and play from caches near users.</li><li><b>Work in the background.</b> Convert videos and count views with queues.</li><li><b>Balance the cost.</b> Smaller files save network cost but need more computing.</li></ul>", "Use this design for video at large scale. For a few videos, a video hosting service is simpler."],
        metrics: {"uploadMs":"bypass 0%","cdnHit":96,"p95":42,"cost":4800},
        scene: {
          entities: {
            "inZone": zone(-21, 3, -10, -2, "INGEST & ENCODE", {"color":"orange"}),
            "outZone": zone(5, 20, -10, 12, "EDGE DELIVERY", {"color":"green"}),
            "creator": device(-18, -6, {"w":6,"d":6,"label":"creator"}),
            "raw": db(-9, -6, {"r":1.7,"h":36,"glyph":"box","label":"Raw S3"}),
            "tc": block(0, -6, {"color":"orange","glyph":"video","s":3.4,"h":36,"label":["DAG","Encode"]}),
            "shield": block(9, -1, {"color":"purple","glyph":"shield","s":3.6,"h":38,"label":["Origin","Shield"]}),
            "cdn": block(9, 8, {"color":"green","glyph":"globe","s":3.8,"h":40,"label":["CDN","Edges"]}),
            "viewers": crowd(15, 20, -2, 10, 8, "millions"),
            "views": db(-7, 6, {"r":1.7,"h":36,"glyph":"sigma","label":"Batch Views"}),
          },
          links: {
            "cr": link("creator", "raw", ["creator","raw"], {"heads":"end"}),
            "rt": link("raw", "tc", ["raw","tc"], {"heads":"end"}),
            "ts": link("tc", "shield", ["tc","shield"], {"heads":"end"}),
            "sc": link("shield", "cdn", ["shield","cdn"], {"heads":"end"}),
            "cv": link("cdn", "viewers", ["cdn","viewers"], {"heads":"end"}),
            "vv": link("viewers", "views", ["viewers","views"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["cr","rt"],"kind":"heavy","rate":1.4},
            {"route":["ts","sc"],"kind":"write","rate":1.1},
            {"route":["cv"],"kind":"res","rate":5,"tag":"HLS"},
            {"route":["vv"],"kind":"ping","rate":2},
          ],
        },
      },
    ],
  },
  "design-payments": {
    id: "design-payments",
    title: "Design a Payment System",
    summary: "How to move money so that no customer pays twice and every cent can be checked.",
    minutes: 7,
    level: "advanced",
    metrics: ["doubleCharge","reconciled","p95","errors"],
    legend: [["req","pay request"],["write","ledger entry"],["res","confirmed / webhook"],["poison","timeout / dup"],["queue","outbox event"],["ping","audit check"]],
    goals: [
      {"text":"Why a lost reply can cause a double charge","step":0},
      {"text":"How a unique key makes payment retries safe","step":1},
      {"text":"How two entries per movement keep totals correct","step":2},
      {"text":"How to publish events, track states and switch providers safely","step":3},
      {"text":"How to handle busy accounts, card data and daily checks","step":8},
    ],
    steps: [
      {
        short: "Timeout bug",
        chapter: "problem",
        title: "A lost reply can charge the buyer twice",
        body: ["A buyer pays $100. The payment company charges the card, but the Wi-Fi drops before the reply arrives.", "The buyer sees an error and presses Pay again. Now the card is charged twice. Your app did not know that the first try had worked."],
        callout: {"kind":"warn","text":"A network timeout does not mean \"failed\". It means \"result unknown\"."},
        metrics: {"doubleCharge":"12 / day","reconciled":"mismatch","p95":1400,"errors":4},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Requirements", ["Do: authorize, capture, refund", "Never charge twice · 99.99% · p99 < 2 s", "Each cent is in an append-only ledger", "# Out of scope: fraud scoring, currency exchange"], {"icon":"layers"}),
            "user": device(-14, 0, {"w":6,"d":6,"label":"buyer","tags":[{"text":"clicks Pay ×2","tone":"red"}]}),
            "pay": block(0, 0, {"color":"orange","glyph":"creditCard","s":4.1,"h":44,"label":["Payment","Service"],"cpu":0.42}),
            "psp": block(13, 0, {"color":"purple","glyph":"building","s":4.3,"h":46,"label":["Card","Processor"],"heat":0.78,"tags":[{"text":"charged $200!","tone":"red"}]}),
          },
          links: {
            "up": link("user", "pay", ["user","pay"], {"heads":"end","label":"retry $100"}),
            "pp": link("pay", "psp", ["pay","psp"], {"heads":"end","fail":0.35}),
          },
          flows: [
            {"route":["up","pp"],"kind":"poison","rate":2.3},
          ],
        },
      },
      {
        short: "Idempotency",
        chapter: "solution",
        title: "Idempotency keys make every retry safe",
        body: [
          "Clients send an <code>Idempotency-Key</code> (a unique request ID). Save it with <code>UNIQUE(key)</code> before you call the PSP (payment service provider), and pass it on. Retries get the saved result.",
          "Reject the same key with a different body. A retry during the first call gets <b>409 in progress</b>. PSPs can delete old keys after about a day.",
        ],
        changes: ["+ Client Idempotency-Key","+ UNIQUE constraint + cached reply"],
        metrics: {"doubleCharge":"0","reconciled":"pending","p95":420,"errors":0.5},
        scene: {
          entities: {
            "user": device(-14, 0, {"w":6,"d":6,"label":"buyer","tags":[{"text":"key: 9f3a…","tone":"green"}]}),
            "pay": block(-1, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Payment","API"],"cpu":0.22,"tags":[{"text":"dedupe key","tone":"green"}]}),
            "idem": db(-1, 9, {"r":1.8,"h":36,"glyph":"key","label":"Key Store","tags":[{"text":"UNIQUE key","tone":"green"}]}),
            "psp": block(13, 0, {"color":"purple","glyph":"building","s":4.2,"h":46,"label":["Card","Processor"],"tags":[{"text":"charged $100","tone":"green"}]}),
            "seq": panel({}, "Idempotent Double-Entry TX", [], {"corner":"tr","icon":"creditCard","chart":"seq","actors":["Client","Pay API","Ledger","PSP"],"messages":[{"from":0,"to":1,"label":"POST + Idem-Key","tone":"blue"},{"from":1,"to":2,"label":"reserve key","tone":"amber"},{"from":1,"to":3,"label":"charge $100","tone":"violet"},{"from":1,"to":2,"label":"DR/CR sum=$0","tone":"green"},{"from":1,"to":0,"label":"200 cached OK","tone":"green","dashed":true}]}),
          },
          links: {
            "up": link("user", "pay", ["user","pay"], {"heads":"both"}),
            "pi": link("pay", "idem", ["pay","idem"], {"heads":"both","label":"check / lock"}),
            "pp": link("pay", "psp", ["pay","psp"], {"heads":"both","label":"same key"}),
          },
          flows: [
            {"route":["up"],"kind":"req","rate":2.2,"bounce":true},
            {"route":["pi"],"kind":"write","rate":2.2,"bounce":true,"tag":"TX"},
            {"route":["pp"],"kind":"res","rate":1.1,"bounce":true},
          ],
        },
      },
      {
        short: "Ledger",
        chapter: "technique",
        title: "Never UPDATE a balance column — append double entries",
        body: [
          "Never run <code>UPDATE balance = balance - 100</code>. Append immutable <span class=\"term\">double-entry ledger</span> rows (<code>DEBIT buyer -$100</code>, <code>CREDIT merchant +$97</code>, <code>CREDIT fee +$3</code>) summing to <b>$0.00</b>.",
        ],
        callout: {"kind":"insight","text":"Never delete ledger entries to fix mistakes — append a reversing adjustment entry so auditors see the exact full history."},
        changes: ["+ Append-only double-entry ledger","+ Zero-sum invariant"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":430,"errors":0.2},
        scene: {
          entities: {
            "pay": block(-11, 0, {"color":"green","glyph":"creditCard","s":4.2,"h":46,"label":["Payment","Service"]}),
            "ledger": db(3, 0, {"r":2.3,"h":48,"glyph":"scroll","label":"Ledger DB","cpu":0.26,"tags":[{"text":"sum = $0.00","tone":"green"},{"text":"append only","tone":"paper"}]}),
            "audit": block(15, 0, {"color":"blue","glyph":"eye","s":3.4,"h":38,"label":["Audit","Trail"]}),
            "entry": panel({"x":-12,"y":2,"z":0,"dx":-150,"dy":-150}, "JOURNAL ENTRY #8841", ["DEBIT  buyer     **-$100.00**","CREDIT merchant  **+$97.00**","CREDIT fee       **+$3.00**","= Net sum: **$0.00 exact**"], {"icon":"scroll","w":235}),
          },
          links: {
            "pl": link("pay", "ledger", ["pay","ledger"], {"heads":"end","label":"3 balanced rows"}),
            "la": link("ledger", "audit", ["ledger","audit"], {"heads":"end","style":"dashed","label":"immutable"}),
          },
          flows: [
            {"route":["pl"],"kind":"write","rate":2.8,"tag":"TX"},
            {"route":["la"],"kind":"ping","rate":1.2},
          ],
        },
      },
      {
        short: "Outbox",
        chapter: "technique",
        title: "Commit the payment and its event atomically",
        body: [
          "Write the payment and an <span class=\"term\">outbox event</span> in one ACID SQL transaction. A relay publishes to Kafka at-least-once — eliminating lost shipments on pod crash.",
          "Consumers remain idempotent too: at-least-once outbox relays will occasionally resend an already-processed payment event.",
        ],
        changes: ["+ Transactional outbox","+ At-least-once relay"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":430,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["payments PK id: order, state, amount", "idempotency PK (merchant, key): hash, reply", "entries PK id: txn, account, ±cents", "outbox PK id: event, sent_at"], {"icon":"layers"}),
            "pay": block(-13, 0, {"color":"green","glyph":"creditCard","s":4,"h":44,"label":["Payment","Tx"]}),
            "db": db(-1, 0, {"r":2.1,"h":44,"glyph":"database","label":"Ledger + Outbox","tags":[{"text":"1 ACID tx","tone":"green"}]}),
            "q": queue(8, 0, 4, [1,0], {}),
            "ship": block(17, 0, {"color":"blue","glyph":"package","s":3.6,"h":38,"label":["Fulfill","Order"]}),
          },
          links: {
            "pd": link("pay", "db", ["pay","db"], {"heads":"end","label":"BEGIN..COMMIT"}),
            "dq": link("db", "q", ["db","q"], {"heads":"end","label":"relay"}),
            "qs": link("q", "ship", ["q","ship"], {"heads":"end"}),
          },
          flows: [
            {"route":["pd"],"kind":"write","rate":2.2,"tag":"TX"},
            {"route":["dq"],"kind":"queue","rate":2},
            {"route":["qs"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "State machine",
        chapter: "technique",
        title: "Enforce strict payment state transitions",
        body: [
          "Replace <code>is_paid</code> booleans with a DB-enforced <span class=\"term\">state machine</span> rejecting illegal transitions like <code>REFUNDED → CAPTURED</code> or double-capture.",
          "Record actor, timestamp, and reason on every state transition so chargeback disputes assemble evidence automatically.",
        ],
        changes: ["+ Payment state enum","+ Transition DB guard"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":430,"errors":0.1},
        scene: {
          entities: {
            "init": block(-14, 0, {"color":"slab","glyph":"flag","s":3.4,"h":36,"label":["INIT","created"]}),
            "auth": block(-5, 0, {"color":"blue","glyph":"lock","s":3.4,"h":36,"label":["AUTH","held"]}),
            "cap": block(4, 0, {"color":"green","glyph":"check","s":3.6,"h":40,"label":["CAPTURED","settled"]}),
            "ref": block(14, -6, {"color":"purple","glyph":"undo","s":3.4,"h":36,"label":["REFUNDED","reversed"]}),
            "voided": block(14, 6, {"color":"slab","glyph":"ban","s":3.2,"h":34,"label":["VOID /","FAILED"],"dim":0.25}),
          },
          links: {
            "ia": link("init", "auth", ["init","auth"], {"heads":"end"}),
            "ac": link("auth", "cap", ["auth","cap"], {"heads":"end"}),
            "cr": link("cap", "ref", ["cap","ref"], {"heads":"end","style":"dashed","label":"refund"}),
            "av": link("auth", "voided", ["auth","voided"], {"heads":"end","style":"dashed","label":"cancel"}),
            "rc": link("ref", "cap", ["ref","cap"], {"heads":"end","style":"cut","label":"forbidden"}),
          },
          flows: [
            {"route":["ia","ac"],"kind":"write","rate":2.2},
            {"route":["cr"],"kind":"ping","rate":0.8},
            {"route":["av"],"kind":"poison","rate":0.4},
          ],
        },
      },
      {
        short: "Two-phase pay",
        chapter: "technique",
        title: "Authorize at checkout, capture when it ships",
        body: [
          "Use <b>two-phase payments</b> for physical goods: <i>authorize</i> funds at checkout, confirm stock, then <i>capture</i> when printing the shipping label.",
          "Track auth expiry windows (typically 7 days on card networks) and alert ops before open holds silently release.",
        ],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":410,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /payments {order, amount} + Idempotency-Key", "POST /payments/{id}/capture {amount}", "POST /payments/{id}/refunds {amount}", "GET /payments/{id} → state"], {"icon":"layers"}),
            "buyer": device(-14, 0, {"w":6,"d":6,"label":"checkout","tags":[{"text":"hold $100","tone":"amber"}]}),
            "auth": block(-2, -6, {"color":"blue","glyph":"lock","s":3.8,"h":40,"label":["1. Auth","Reserve"]}),
            "inv": block(-2, 6, {"color":"green","glyph":"packageCheck","s":3.8,"h":40,"label":["2. Stock","Confirmed"]}),
            "cap": block(12, 0, {"color":"green","glyph":"dollar","s":4.1,"h":44,"label":["3. Capture","Settle Funds"],"tags":[{"text":"no wasted fee","tone":"green"}]}),
          },
          links: {
            "ba": link("buyer", "auth", ["buyer","auth"], {"heads":"end","label":"reserve"}),
            "ai": link("auth", "inv", ["auth","inv"], {"heads":"end","style":"dashed","label":"ship check"}),
            "ic": link("inv", "cap", ["inv","cap"], {"heads":"end","label":"capture $100"}),
          },
          flows: [
            {"route":["ba"],"kind":"req","rate":1.8},
            {"route":["ai","ic"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Webhooks",
        chapter: "problem",
        title: "Webhooks arrive late, duplicated, or out of order",
        body: [
          "3DS (bank check) webhooks arrive late, twice, or out of order. Verify the signature, save <code>event_id</code> in an inbox table, return 200 fast, and apply later.",
          "Do not order events by timestamp. Accept only legal state moves. When the order is unclear, read the payment from the PSP API.",
        ],
        changes: ["+ HMAC verification","+ Webhook inbox dedupe"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":410,"errors":0.1},
        scene: {
          entities: {
            "psp": block(-14, 0, {"color":"purple","glyph":"building","s":4,"h":44,"label":["PSP","Webhooks"],"tags":[{"text":"dup / out-of-order","tone":"amber"}]}),
            "hook": block(-2, 0, {"color":"blue","glyph":"shield","s":4.2,"h":46,"label":["Webhook","Gateway"],"tags":[{"text":"HMAC + 200 OK","tone":"green"}]}),
            "inbox": db(-2, 9, {"r":1.7,"h":36,"glyph":"inbox","label":"Inbox Dedupe"}),
            "q": queue(7, 0, 3, [1,0], {}),
            "ledger": db(16, 0, {"r":1.9,"h":42,"glyph":"scroll","label":"Ledger DB"}),
          },
          links: {
            "ph": link("psp", "hook", ["psp","hook"], {"heads":"end","label":"POST event"}),
            "hi": link("hook", "inbox", ["hook","inbox"], {"heads":"both","label":"UNIQUE id"}),
            "hq": link("hook", "q", ["hook","q"], {"heads":"end"}),
            "ql": link("q", "ledger", ["q","ledger"], {"heads":"end"}),
          },
          flows: [
            {"route":["ph"],"kind":"res","rate":2.8},
            {"route":["hi"],"kind":"ping","rate":2.2,"bounce":true},
            {"route":["hq","ql"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "PSP failover",
        chapter: "solution",
        title: "Route around PSP outages — never retry in-flight charges blindly",
        body: [
          "When Stripe returns 503s, a circuit breaker sends <b>new</b> checkouts to Adyen. Never blindly resend an unknown charge to PSP B.",
          "A card token works only at its own PSP. Failover needs a PSP-neutral vault, network tokens (from the card network), or a new card entry.",
        ],
        callout: {"kind":"warn","text":"Fail over new attempts; poll/reconcile unknown in-flight charges on the original PSP."},
        changes: ["+ Multi-PSP router","+ Breaker for new checkouts"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":440,"errors":0.2},
        scene: {
          entities: {
            "router": block(-12, 0, {"color":"green","glyph":"split","s":4.1,"h":44,"label":["PSP","Router"],"tags":[{"text":"circuit open","tone":"amber"}]}),
            "pspA": block(3, -6, {"color":"slab","glyph":"skull","s":3.9,"h":40,"label":["PSP A","503 Down"],"dead":0.85,"heat":0.72,"tags":[{"text":"degraded","tone":"red"}]}),
            "pspB": block(3, 6, {"color":"purple","glyph":"building","s":4,"h":42,"label":["PSP B","Healthy"],"tags":[{"text":"new traffic","tone":"green"}]}),
            "nets": crowd(13, 18, -5, 5, 6, "card networks"),
          },
          links: {
            "ra": link("router", "pspA", ["router","pspA"], {"heads":"end","style":"cut","fail":0.9}),
            "rb": link("router", "pspB", ["router","pspB"], {"heads":"end","label":"failover"}),
            "bn": link("pspB", "nets", ["pspB","nets"], {"heads":"end"}),
          },
          flows: [
            {"route":["ra"],"kind":"poison","rate":0.6},
            {"route":["rb","bn"],"kind":"res","rate":2.8},
          ],
        },
      },
      {
        short: "Hot account",
        chapter: "problem",
        title: "Split the hot balance row of a platform account",
        body: [
          "Appending ledger entries locks no balance row. But if you also keep a balance row for fast reads, the <code>fee_account</code> row is hot at 5k payments/s.",
          "Split it into 16 rows and read the <code>SUM</code>, or compute the balance later.",
        ],
        changes: ["+ 16 fee balance rows","~ Total = SUM(buckets)"],
        metrics: {"doubleCharge":"0","reconciled":"0.00 exact","p95":380,"errors":0.1},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Payment Volume", ["10M payments/day ≈ **116/s** average", "Peak (flash sale): 5,000/s", "× 3 ledger rows = 15,000 rows/s at peak", "= 30M rows/day × 200 B = **6 GB/day**"], {"icon":"sigma"}),
            "txs": crowd(-17, -10, -6, 6, 9, "5k checkouts/s"),
            "router": block(-4, 0, {"color":"blue","glyph":"hash","s":3.8,"h":40,"label":["Bucket","Splitter"]}),
            "b0": db(9, -9, {"r":1.6,"h":34,"glyph":"database","label":"fee_0..3","cpu":0.24,"tags":[{"text":"low lock","tone":"green"}]}),
            "b1": db(9, 0, {"r":1.6,"h":34,"glyph":"database","label":"fee_4..11","cpu":0.26}),
            "b2": db(9, 9, {"r":1.6,"h":34,"glyph":"database","label":"fee_12..15","cpu":0.22}),
            "sum": block(18, 0, {"color":"green","glyph":"sigma","s":3,"h":34,"label":["SUM","Report"]}),
          },
          links: {
            "tr": link("txs", "router", ["txs","router"], {"heads":"end"}),
            "r0": link("router", "b0", ["router","b0"], {"heads":"end"}),
            "r1": link("router", "b1", ["router","b1"], {"heads":"end"}),
            "r2": link("router", "b2", ["router","b2"], {"heads":"end"}),
            "s0": link("b0", "sum", ["b0","sum"], {"heads":"end","style":"dashed"}),
            "s1": link("b1", "sum", ["b1","sum"], {"heads":"end","style":"dashed"}),
            "s2": link("b2", "sum", ["b2","sum"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["tr"],"kind":"write","rate":4.5},
            {"fanout":true,"routes":[{"path":["r0","s0"]},{"path":["r1","s1"]},{"path":["r2","s2"]}],"kind":"write","rate":1.9},
          ],
        },
      },
      {
        short: "Reconcile",
        chapter: "solution",
        title: "Trust, then reconcile daily against bank files",
        body: [
          "Every night, run a <span class=\"term\">3-way reconciliation</span> diffing ledger vs PSP settlement file vs bank statement — paging finance on any <b>$0.01</b> mismatch.",
          "Categorize discrepancies automatically into timing-in-flight (pending settlement) vs true mismatches (missing refund, FX drift).",
        ],
        changes: ["+ Nightly 3-way reconciliation","+ Alert on $0.01 diff"],
        metrics: {"doubleCharge":"0","reconciled":"balanced","p95":380,"errors":0.1},
        scene: {
          entities: {
            "ledger": db(-11, -9, {"r":1.9,"h":40,"glyph":"scroll","label":"Our Ledger"}),
            "pspFile": block(-11, 0, {"color":"purple","glyph":"file","s":3.6,"h":36,"label":["PSP","Settlement"]}),
            "bank": block(-11, 9, {"color":"blue","glyph":"building","s":3.6,"h":36,"label":["Bank","Statement"]}),
            "rec": block(3, 0, {"color":"green","glyph":"check","s":4.5,"h":48,"label":["Reconcile","Engine"],"tags":[{"text":"diff = $0.00","tone":"green"}]}),
            "ops": device(15, 0, {"w":6,"d":6,"label":"finance alert"}),
          },
          links: {
            "lr": link("ledger", "rec", ["ledger","rec"], {"heads":"end"}),
            "pr": link("pspFile", "rec", ["pspFile","rec"], {"heads":"end"}),
            "br": link("bank", "rec", ["bank","rec"], {"heads":"end"}),
            "ro": link("rec", "ops", ["rec","ops"], {"heads":"end","style":"dashed","label":"only on diff"}),
          },
          flows: [
            {"route":["lr"],"kind":"write","rate":1.5},
            {"route":["pr"],"kind":"req","rate":1.5},
            {"route":["br"],"kind":"ping","rate":1.2},
          ],
        },
      },
      {
        short: "PCI & security",
        chapter: "technique",
        title: "Tokenize cards so raw PANs never touch your servers",
        body: [
          "Post raw 16-digit PANs directly from browser to PSP vault for an opaque token (<code>tok_1N8a…</code>) — keeping raw cards off your servers and shrinking PCI-DSS scope.",
          "Restrict vault access to isolated minimal-scope services so 99% of your engineering team never handles sensitive cardholder data.",
        ],
        changes: ["+ Browser-to-PSP card vault","+ Opaque tokens only"],
        metrics: {"doubleCharge":"0","reconciled":"balanced","p95":380,"errors":0.1},
        scene: {
          entities: {
            "zonePci": zone(2, 16, -10, -1, "PSP PCI VAULT", {"color":"purple"}),
            "browser": device(-13, 0, {"w":6,"d":6,"label":"checkout UI","tags":[{"text":"raw card → vault","tone":"amber"}]}),
            "vault": block(9, -5, {"color":"purple","glyph":"lock","s":4,"h":42,"label":["Card","Vault"],"tags":[{"text":"returns tok_9f","tone":"green"}]}),
            "api": block(9, 6, {"color":"green","glyph":"shield","s":4,"h":42,"label":["Your","Backend"],"tags":[{"text":"no raw PAN","tone":"green"}]}),
          },
          links: {
            "bv": link("browser", "vault", ["browser","vault"], {"heads":"both","label":"1. PAN (TLS)"}),
            "ba": link("browser", "api", ["browser","api"], {"heads":"end","label":"2. tok_9f only"}),
          },
          flows: [
            {"route":["bv"],"kind":"req","rate":1.6,"bounce":true},
            {"route":["ba"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Retry safely.</b> A unique key makes a repeated request return the first result.</li><li><b>Only add records.</b> Two balanced ledger entries show every movement, and corrections are new entries.</li><li><b>Check daily.</b> Compare your records with the payment company and the bank.</li></ul>", "Use this when your system records money itself. A small shop can leave most of this to a payment company."],
        metrics: {"doubleCharge":"0","reconciled":"balanced","p95":380,"errors":0.1},
        scene: {
          entities: {
            "edge": zone(-18, -10, -8, 8, "CHECKOUT", {"color":"slate"}),
            "core": zone(-7, 7, -10, 12, "IDEMPOTENT CORE", {"color":"green"}),
            "ext": zone(9, 18, -10, 10, "PSP & AUDIT", {"color":"purple"}),
            "user": device(-14, 0, {"w":6,"d":6,"label":"buyer"}),
            "pay": block(-2, 0, {"color":"green","glyph":"shield","s":3.9,"h":42,"label":["API +","Idempotent"]}),
            "ledger": db(-2, 9, {"r":1.7,"h":36,"glyph":"scroll","label":"Ledger + Outbox"}),
            "psp": block(13, -5, {"color":"purple","glyph":"building","s":3.6,"h":38,"label":["Multi","PSP"]}),
            "rec": block(13, 6, {"color":"blue","glyph":"check","s":3.6,"h":38,"label":["3-Way","Reconcile"]}),
          },
          links: {
            "up": link("user", "pay", ["user","pay"], {"heads":"both"}),
            "pp": link("pay", "psp", ["pay","psp"], {"heads":"both"}),
            "pl": link("pay", "ledger", ["pay","ledger"], {"heads":"end"}),
            "lr": link("ledger", "rec", ["ledger","rec"], {"heads":"end"}),
          },
          flows: [
            {"route":["up"],"kind":"req","rate":2,"bounce":true},
            {"route":["pp"],"kind":"res","rate":1.6,"bounce":true},
            {"route":["pl","lr"],"kind":"write","rate":1.8,"tag":"TX"},
          ],
        },
      },
    ],
  },
  "design-collab-docs": {
    id: "design-collab-docs",
    title: "Design Collaborative Docs",
    summary: "How several people can edit one document at the same time without erasing each other's changes.",
    minutes: 6,
    level: "advanced",
    metrics: ["mergeConflicts","syncMs","conns","errors"],
    legend: [["mine","Alice edit"],["req","Bob edit"],["push","merged sync"],["write","durable op"],["ping","cursor / presence"],["poison","lost / conflict"]],
    goals: [
      {"text":"Why saving the whole document erases others' changes","step":0},
      {"text":"Two ways to merge edits made at the same time","step":2},
      {"text":"How one server holds each document and live cursors","step":3},
      {"text":"How saved copies, offline edits and cleanup work","step":5},
      {"text":"How to remove access at once and recover after crashes","step":8},
    ],
    steps: [
      {
        short: "Lost edit",
        chapter: "problem",
        title: "Saving the whole document erases a teammate's edit",
        body: ["Alice fixes a spelling error while Bob adds a paragraph in the same document. Alice saves, then Bob saves the whole text. Alice's fix is gone.", "This rule is called <span class=\"term\">last write wins</span>. Refusing the second save prevents the loss, but Bob must then merge by hand. So the system must send and merge small changes."],
        metrics: {"mergeConflicts":"lost edits","syncMs":900,"conns":2,"errors":12},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Requirements", ["Do: edit together, see cursors, work offline", "Others see an edit in < 200 ms · 99.99%", "No confirmed edit is lost", "Scale: 1M editors online, 100 per doc"], {"icon":"layers"}),
            "alice": device(-13, -6, {"w":6,"d":6,"label":"Alice","tags":[{"text":"fix typo","tone":"amber"}]}),
            "bob": device(-13, 6, {"w":6,"d":6,"label":"Bob","tags":[{"text":"add \"at 5pm\"","tone":"amber"}]}),
            "db": db(8, 0, {"r":2.2,"h":46,"glyph":"database","label":"Doc Blob","heat":0.72,"tags":[{"text":"Alice’s edit lost!","tone":"red"}]}),
          },
          links: {
            "ad": link("alice", "db", ["alice","db"], {"heads":"end","label":"PUT full doc"}),
            "bd": link("bob", "db", ["bob","db"], {"heads":"end","label":"overwrites!","fail":0.35}),
          },
          flows: [
            {"route":["ad"],"kind":"mine","rate":1.2},
            {"route":["bd"],"kind":"poison","rate":1.3},
          ],
        },
      },
      {
        short: "OT",
        chapter: "technique",
        title: "Send tiny ops and transform offsets (OT)",
        body: [
          "<b>OT (Operational Transformation)</b> streams tiny ops like <code>insert(pos=5, \"X\")</code>. One central server transforms shifting offsets so concurrent edits land cleanly — ideal for online docs (Google Docs), harder offline.",
          "Because OT transforms offsets pairwise against server history, subtle edge cases demand thorough randomized fuzz testing.",
        ],
        changes: ["+ WebSocket OT server","+ Character op stream"],
        metrics: {"mergeConflicts":"0","syncMs":65,"conns":10000,"errors":0.1},
        scene: {
          entities: {
            "alice": device(-13, -6, {"w":6,"d":6,"label":"Alice","tags":[{"text":"ins(0, \"S\")","tone":"paper"}]}),
            "bob": device(-13, 6, {"w":6,"d":6,"label":"Bob","tags":[{"text":"ins(11, \" 5pm\")","tone":"paper"}]}),
            "ot": block(1, 0, {"color":"blue","glyph":"merge","s":4.5,"h":48,"label":["OT Sync","Server"],"cpu":0.34,"tags":[{"text":"shift index +1","tone":"green"}]}),
            "log": db(14, 0, {"r":1.8,"h":40,"glyph":"scroll","label":"Op Log"}),
          },
          links: {
            "ao": link("alice", "ot", ["alice","ot"], {"heads":"both"}),
            "bo": link("bob", "ot", ["bob","ot"], {"heads":"both"}),
            "ol": link("ot", "log", ["ot","log"], {"heads":"end","label":"ordered ops"}),
          },
          flows: [
            {"route":["ao"],"kind":"mine","rate":2.2,"bounce":true},
            {"route":["bo"],"kind":"req","rate":2.2,"bounce":true},
            {"route":["ol"],"kind":"write","rate":2},
          ],
        },
      },
      {
        short: "CRDTs",
        chapter: "solution",
        title: "CRDTs vs OT: immutable IDs merge in any order",
        body: [
          "<b>CRDTs</b> (Yjs, Automerge) assign every character an immutable ID <code>(clock, client_id)</code> instead of a mutable array index. Ops merge commutatively — even out-of-order after a 4-hour flight.",
          "<b>OT</b> uses less metadata with one authoritative server; <b>CRDTs</b> enable peer-to-peer and local-first offline editing cleanly.",
          "Memory trade-off: CRDT metadata adds overhead per character, so modern engines pack runs of typed chars (RGA / Yjs blocks) to shrink RAM dramatically.",
        ],
        callout: {"kind":"insight","text":"OT centralizes ordering; CRDTs bake convergence straight into the data structure."},
        changes: ["~ Position index → immutable CRDT IDs"],
        metrics: {"mergeConflicts":"0","syncMs":38,"conns":50000,"errors":0},
        scene: {
          entities: {
            "alice": device(-13, -6, {"w":6,"d":6,"label":"Alice (offline)","tags":[{"text":"ID (4, A)","tone":"amber"}]}),
            "bob": device(-13, 6, {"w":6,"d":6,"label":"Bob (online)","tags":[{"text":"ID (4, B)","tone":"green"}]}),
            "sync": block(1, 0, {"color":"green","glyph":"gitCommit","s":4.4,"h":48,"label":["CRDT","Relay"],"cpu":0.22,"tags":[{"text":"order-free merge","tone":"green"}]}),
            "log": db(14, 0, {"r":1.8,"h":40,"glyph":"scroll","label":"Synced Log"}),
          },
          links: {
            "as": link("alice", "sync", ["alice","sync"], {"heads":"both","style":"dashed","label":"reconnect"}),
            "bs": link("bob", "sync", ["bob","sync"], {"heads":"both"}),
            "sl": link("sync", "log", ["sync","log"], {"heads":"end"}),
          },
          flows: [
            {"route":["as"],"kind":"mine","rate":1.5,"bounce":true},
            {"route":["bs"],"kind":"push","rate":2.8,"bounce":true},
            {"route":["sl"],"kind":"write","rate":2},
          ],
        },
      },
      {
        short: "Sticky rooms",
        chapter: "technique",
        title: "Route all editors of Doc #42 to one room pod",
        body: [
          "Consistent-hash <code>doc_id</code> so all editors of Doc #42 reach one WebSocket <b>room pod</b>. Redis pub/sub carries messages between pods.",
          "OT needs exactly one orderer. So a room holds a <b>lease</b> with a rising epoch number, and the log rejects an old epoch.",
        ],
        changes: ["+ Consistent-hash room router","+ Redis pub/sub bridge"],
        metrics: {"mergeConflicts":"0","syncMs":30,"conns":120000,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["GET /docs/{id} → snapshot, seq", "WS /docs/{id}: send op {op_id, base_seq}", "     receive ack {op_id, seq}", "POST /docs/{id}/shares {user, role}"], {"icon":"layers"}),
            "roomZone": zone(3, 21, -10, 10, "STATEFUL WS ROOMS", {"color":"purple"}),
            "users": crowd(-17, -10, -5, 5, 8, "editors"),
            "lb": block(-5, 0, {"color":"purple","glyph":"balancer","s":4,"h":44,"label":["Hash LB","doc_id"],"cpu":0.24}),
            "podA": block(9, -6, {"color":"green","glyph":"server","s":3.8,"h":40,"label":["Room Pod A","Doc #42"],"cpu":0.38,"tags":[{"text":"Alice + Bob","tone":"green"}]}),
            "podB": block(9, 6, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["Room Pod B","Doc #99"],"cpu":0.31}),
            "bus": db(18, 0, {"r":1.6,"h":34,"glyph":"radio","label":"Pub/Sub"}),
          },
          links: {
            "ul": link("users", "lb", ["users","lb"], {"heads":"both"}),
            "la": link("lb", "podA", ["lb","podA"], {"heads":"both","label":"doc:42"}),
            "lpb": link("lb", "podB", ["lb","podB"], {"heads":"both","label":"doc:99"}),
            "ab": link("podA", "bus", ["podA","bus"], {"heads":"both","style":"dashed"}),
            "bb": link("podB", "bus", ["podB","bus"], {"heads":"both","style":"dashed"}),
          },
          flows: [
            {"route":["ul","la"],"kind":"push","rate":3.4,"bounce":true},
            {"route":["ul","lpb"],"kind":"req","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Presence",
        chapter: "technique",
        title: "Keep blinking cursors completely off the database",
        body: [
          "Fifty moving cursors fire 1,000+ packets/s. Isolate ephemeral presence in a <b>RAM-only pub/sub lane</b>; keep the durable log strictly for text ops.",
          "Drop stale cursor updates under overload — users tolerate a skipped mouse frame far better than a dropped typed character.",
        ],
        changes: ["+ Ephemeral cursor lane","+ Durable text-op lane"],
        metrics: {"mergeConflicts":"0","syncMs":28,"conns":200000,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Edit Load", ["1M editors × 2 ops/s = **2M ops/s**", "× 100 B = 200 MB/s to the log", "1M sockets ÷ 50k per pod = **20 pods**", "Cursors: 50 people × 20/s = 1,000/s per doc"], {"icon":"sigma"}),
            "users": crowd(-16, -9, -5, 5, 8, "editors in doc"),
            "gw": block(-1, 0, {"color":"orange","glyph":"wifi","s":4.2,"h":46,"label":["WS Room","Doc #42"],"cpu":0.36}),
            "pub": block(12, -7, {"color":"yellow","glyph":"radio","s":3.9,"h":40,"label":["Presence","RAM only"],"tags":[{"text":"cursors · 20/s","tone":"amber"}]}),
            "log": db(12, 7, {"r":1.9,"h":40,"glyph":"scroll","label":"Durable Ops","tags":[{"text":"text edits","tone":"green"}]}),
          },
          links: {
            "ug": link("users", "gw", ["users","gw"], {"heads":"both"}),
            "gp": link("gw", "pub", ["gw","pub"], {"heads":"both","label":"ephemeral"}),
            "gl": link("gw", "log", ["gw","log"], {"heads":"end","label":"batch 200 ms"}),
          },
          flows: [
            {"route":["ug"],"kind":"push","rate":4.2,"bounce":true},
            {"route":["gp"],"kind":"ping","rate":3.8,"bounce":true},
            {"route":["gl"],"kind":"write","rate":1.5},
          ],
        },
      },
      {
        short: "Snapshots",
        chapter: "technique",
        title: "Compact 500k keystrokes into a fast snapshot",
        body: [
          "Background workers compact old ops into a snapshot in S3, one each 1,000 edits. Opening a doc loads the snapshot plus at most about 1,000 newer ops.",
          "Give snapshots a schema version so old documents still load after you add new block types.",
        ],
        changes: ["+ Snapshot compaction","+ S3 snapshots"],
        metrics: {"mergeConflicts":"0","syncMs":28,"conns":200000,"errors":0},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["docs PK doc_id: owner, latest snapshot", "ops PK (doc_id, seq): op_id, author, change", "snapshots PK (doc_id, seq): S3 file", "acl PK (doc_id, user_id): role"], {"icon":"layers"}),
            "log": db(-12, 0, {"r":1.9,"h":42,"glyph":"scroll","label":"Op Log","tags":[{"text":"tail: ≤ 1k ops","tone":"green"}]}),
            "comp": block(1, 0, {"color":"blue","glyph":"layers","s":4.1,"h":44,"label":["Snapshot","Worker"],"cpu":0.34,"tags":[{"text":"every 1k ops","tone":"amber"}]}),
            "s3": db(14, 0, {"r":2.1,"h":44,"glyph":"box","label":"Snapshots","tags":[{"text":"< 80 ms open","tone":"green"}]}),
          },
          links: {
            "lc": link("log", "comp", ["log","comp"], {"heads":"end","label":"replay 1k"}),
            "cs": link("comp", "s3", ["comp","s3"], {"heads":"end","label":"compact blob"}),
          },
          flows: [
            {"route":["lc"],"kind":"write","rate":2.4},
            {"route":["cs"],"kind":"heavy","rate":0.7},
          ],
        },
      },
      {
        short: "Offline sync",
        chapter: "solution",
        title: "Airplane-mode edits sync via tiny state vectors",
        body: [
          "Persist keystrokes locally in <b>IndexedDB</b> for 0 ms typing. On reconnect, send a tiny <span class=\"term\">state vector</span> (<code>A:140, B:92</code>) to fetch only missing delta ops.",
          "Persist offline edits atomically before updating UI sync badges so closing a browser tab mid-flight never loses paragraphs.",
        ],
        changes: ["+ IndexedDB op store","+ State-vector delta sync"],
        metrics: {"mergeConflicts":"0","syncMs":28,"conns":200000,"errors":0},
        scene: {
          entities: {
            "alice": device(-13, 0, {"w":6,"d":6,"label":"laptop (flight)","tags":[{"text":"IndexedDB local","tone":"amber"}]}),
            "vec": block(-1, -7, {"color":"blue","glyph":"braces","s":3.6,"h":36,"label":["State","Vector"],"tags":[{"text":"{A:140, B:92}","tone":"paper"}]}),
            "sync": block(1, 3, {"color":"green","glyph":"gitBranch","s":4.1,"h":44,"label":["Delta","Sync"]}),
            "s3": db(14, 3, {"r":1.9,"h":40,"glyph":"box","label":"Snap + Tail"}),
          },
          links: {
            "av": link("alice", "vec", ["alice","vec"], {"heads":"end","style":"dashed","label":"send vector"}),
            "vs": link("vec", "sync", ["vec","sync"], {"heads":"end","style":"dashed"}),
            "sa": link("sync", "alice", ["sync","alice"], {"heads":"end","label":"only missing ops"}),
            "ss": link("s3", "sync", ["s3","sync"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["av","vs"],"kind":"req","rate":1.3},
            {"route":["sa"],"kind":"push","rate":2.4},
          ],
        },
      },
      {
        short: "Tombstones",
        chapter: "problem",
        title: "The silent CRDT memory leak: tombstones",
        body: [
          "CRDT Backspace keeps invisible <span class=\"term\">tombstones</span> so offline inserts still find neighbor IDs — bloating 50 KB docs to 50 MB. GC tombstones only after every peer passes the version floor.",
        ],
        callout: {"kind":"warn","text":"Premature tombstone GC corrupts re-sync ordering for offline peers."},
        metrics: {"mergeConflicts":"0","syncMs":32,"conns":200000,"errors":0},
        scene: {
          entities: {
            "doc": db(-11, 0, {"r":2.2,"h":46,"glyph":"database","label":"CRDT State","heat":0.7,"tags":[{"text":"50 MB ghosts!","tone":"red"}]}),
            "gc": block(2, 0, {"color":"purple","glyph":"scan","s":4.1,"h":44,"label":["Tombstone","GC"],"tags":[{"text":"check peer floor","tone":"amber"}]}),
            "slim": db(14, 0, {"r":1.9,"h":40,"glyph":"box","label":"Compacted","tags":[{"text":"50 KB clean","tone":"green"}]}),
          },
          links: {
            "dg": link("doc", "gc", ["doc","gc"], {"heads":"end","label":"prune safe"}),
            "gs": link("gc", "slim", ["gc","slim"], {"heads":"end","label":"99% smaller"}),
          },
          flows: [
            {"route":["dg"],"kind":"poison","rate":1.8},
            {"route":["gs"],"kind":"heavy","rate":0.9},
          ],
        },
      },
      {
        short: "Permissions",
        chapter: "technique",
        title: "Revoke access on live 8-hour WebSockets",
        body: [
          "WebSockets auth once and stay open all day. Emit <code>acl.revoked</code> over pub/sub on permission removal to drop sockets immediately and reject queued offline ops.",
          "Re-check write permissions on server commit before accepting offline batches queued prior to revocation.",
        ],
        changes: ["+ Live acl.revoked pub/sub","+ Write ACL check on commit"],
        metrics: {"mergeConflicts":"0","syncMs":30,"conns":200000,"errors":0},
        scene: {
          entities: {
            "auth": block(-12, -5, {"color":"purple","glyph":"keyhole","s":3.9,"h":40,"label":["ACL","Service"],"tags":[{"text":"remove Alice","tone":"red"}]}),
            "room": block(1, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["WS Room","Doc #42"]}),
            "alice": device(14, -6, {"w":6,"d":6,"label":"Alice","dead":0.7,"tags":[{"text":"socket closed","tone":"red"}]}),
            "bob": device(14, 6, {"w":6,"d":6,"label":"Bob","tags":[{"text":"keeps editing","tone":"green"}]}),
          },
          links: {
            "ar": link("auth", "room", ["auth","room"], {"heads":"end","label":"acl.revoked"}),
            "ra": link("room", "alice", ["room","alice"], {"heads":"end","style":"cut","fail":1}),
            "rb": link("room", "bob", ["room","bob"], {"heads":"both"}),
          },
          flows: [
            {"route":["ar"],"kind":"poison","rate":1},
            {"route":["rb"],"kind":"push","rate":2.6,"bounce":true},
          ],
        },
      },
      {
        short: "Pod crash",
        chapter: "insight",
        title: "Outage drill: room pod dies mid-meeting",
        body: [
          "Write ops to a durable log (WAL) in batches every 100–250 ms. The server confirms an op only after it is in the log.",
          "Clients keep each op until then, and send it again after they reconnect. The <code>op_id</code> drops duplicates.",
        ],
        metrics: {"mergeConflicts":"0","syncMs":85,"conns":200000,"errors":0.2},
        scene: {
          entities: {
            "users": crowd(-16, -9, -5, 5, 8, "reconnecting"),
            "deadPod": block(-1, -6, {"color":"slab","glyph":"skull","s":3.6,"h":38,"label":["Room Pod A","Crashed"],"dead":0.9,"heat":0.68,"tags":[{"text":"OOM kill","tone":"red"}]}),
            "newPod": block(-1, 6, {"color":"green","glyph":"refresh","s":3.9,"h":42,"label":["Room Pod C","Rehydrated"],"tags":[{"text":"backoff + jitter","tone":"green"}]}),
            "wal": db(13, 0, {"r":2.1,"h":44,"glyph":"scroll","label":"WAL + Snap","tags":[{"text":"0 lost ops","tone":"green"}]}),
          },
          links: {
            "ud": link("users", "deadPod", ["users","deadPod"], {"heads":"end","style":"cut","fail":1}),
            "un": link("users", "newPod", ["users","newPod"], {"heads":"both","label":"reconnect"}),
            "wn": link("wal", "newPod", ["wal","newPod"], {"heads":"end","label":"rehydrate"}),
          },
          flows: [
            {"route":["ud"],"kind":"poison","rate":0.6},
            {"route":["wn"],"kind":"write","rate":1.8},
            {"route":["un"],"kind":"push","rate":2.6,"bounce":true},
          ],
        },
      },
      {
        short: "Trade-offs",
        chapter: "tradeoff",
        title: "OT vs CRDT — and per-user Undo",
        body: [
          "Tag ops with <code>author_id</code> so <code>Cmd+Z</code> reverts only <i>your</i> edits — never erasing a teammate’s paragraph three lines away.",
          "Store undo/redo stacks strictly per client session so collaborative brainstorming stays predictable and stress-free.",
        ],
        metrics: {"mergeConflicts":"0","syncMs":28,"conns":200000,"errors":0},
        scene: {
          entities: {
            "ot": block(-9, -4, {"color":"blue","glyph":"merge","s":3.9,"h":40,"label":["OT","Server"],"tags":[{"text":"low RAM overhead","tone":"paper"}]}),
            "crdt": block(7, -4, {"color":"green","glyph":"gitCommit","s":3.9,"h":40,"label":["CRDT","Peer"],"tags":[{"text":"native offline","tone":"green"}]}),
            "panelCompare": panel({}, "OT vs CRDT Matrix", [], {"corner":"tr","icon":"scale","chart":"matrix","cols":["OT","CRDT"],"rows":[{"label":"Offline","cells":[{"text":"Needs server","tone":"bad"},{"text":"Native peer","tone":"good"}]},{"label":"Memory","cells":[{"text":"Compact","tone":"good"},{"text":"Tombstones","tone":"warn"}]},{"label":"Order","cells":[{"text":"Transform","tone":"info"},{"text":"Commutative","tone":"good"}]},{"label":"Undo","cells":[{"text":"Per-author","tone":"info"},{"text":"Per-author","tone":"info"}]}]}),
          },
          links: {
            "oc": link("ot", "crdt", ["ot","crdt"], {"heads":"both","style":"dashed"}),
          },
          flows: [
            {"route":["oc"],"kind":"push","rate":1.5,"bounce":true},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Send changes, not files.</b> OT or CRDT merges edits so that all copies agree.</li><li><b>One room per document.</b> Cursors stay in memory, and edits go to a durable log.</li><li><b>Plan for trouble.</b> Saved copies help recovery, offline users catch up and removed access applies at once.</li></ul>", "Use this for live editing by several people. If only one person edits at a time, a version check is enough."],
        metrics: {"mergeConflicts":"0","syncMs":28,"conns":200000,"errors":0},
        scene: {
          entities: {
            "uZone": zone(-18, -10, -8, 8, "EDITORS", {"color":"slate"}),
            "sZone": zone(-6, 5, -12, 12, "SYNC & PRESENCE", {"color":"green"}),
            "dZone": zone(8, 18, -10, 10, "DURABLE STORE", {"color":"blue"}),
            "users": crowd(-17, -11, -5, 5, 8, "editors"),
            "gw": block(-1, 0, {"color":"green","glyph":"gitCommit","s":4.1,"h":44,"label":["Sticky WS","CRDT Room"]}),
            "pub": block(-1, -9, {"color":"yellow","glyph":"radio","s":3.3,"h":32,"label":["Cursors","RAM"]}),
            "acl": block(-1, 9, {"color":"purple","glyph":"keyhole","s":3.3,"h":32,"label":["ACL","Live"]}),
            "snap": db(13, 0, {"r":2,"h":42,"glyph":"box","label":"Log + Snap"}),
          },
          links: {
            "ug": link("users", "gw", ["users","gw"], {"heads":"both"}),
            "gp": link("gw", "pub", ["gw","pub"], {"heads":"both"}),
            "ga": link("acl", "gw", ["acl","gw"], {"heads":"end","style":"dashed"}),
            "gs": link("gw", "snap", ["gw","snap"], {"heads":"end"}),
          },
          flows: [
            {"route":["ug"],"kind":"push","rate":3.8,"bounce":true},
            {"route":["gp"],"kind":"ping","rate":2.8,"bounce":true},
            {"route":["gs"],"kind":"write","rate":1.5},
          ],
        },
      },
    ],
  },
  "design-notifications": {
    id: "design-notifications",
    title: "Design a Notification System",
    summary: "How to send email, text and phone messages reliably, so urgent codes arrive fast even during large campaigns.",
    minutes: 6,
    level: "intermediate",
    metrics: ["deliveryRate","dedupe","p95","errors"],
    legend: [["req","app event"],["msg","bulk alert"],["res","delivered / OTP"],["poison","vendor fail / DLQ"],["ping","pref / dedupe"],["write","delivery log"]],
    goals: [
      {"text":"How to keep your app fast when a message company is slow","step":0},
      {"text":"How user choices, quiet hours, templates and limits work","step":1},
      {"text":"How separate queues keep sign-in codes fast","step":2},
      {"text":"How backups, failed-message lists and keys improve delivery","step":5},
      {"text":"How to reach 50M followers and stop sending to bad addresses","step":8},
    ],
    steps: [
      {
        short: "Blocked API",
        chapter: "problem",
        title: "A slow email company stops new signups",
        body: ["A shop sends a welcome email during signup. It waits for the email company, which is slow today. New customers wait and give up.", "On the same day, a large sale campaign fills the same path. A user who forgot a password waits behind millions of offers."],
        callout: {"kind":"warn","text":"Do not send messages inside the request that the user waits for."},
        metrics: {"deliveryRate":84,"dedupe":"dups possible","p95":3900,"errors":16},
        scene: {
          entities: {
            "signup": block(-12, 0, {"color":"blue","glyph":"user","s":4.1,"h":44,"label":["Signup","API"],"cpu":0.72,"heat":0.75,"tags":[{"text":"blocked 4 s","tone":"red"}]}),
            "vendor": block(5, 0, {"color":"orange","glyph":"mail","s":4.4,"h":48,"label":["Email / SMS","Vendor"],"heat":0.88,"tags":[{"text":"slow / 503","tone":"red"}]}),
            "math": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Requirements", ["Do: push, email, SMS; user preferences", "**OTP**: < 2 s p99 · receipts: < 15 s", "! **Marketing**: minutes OK, opt-out strict", "Never lose an OTP · accept API 99.99%"], {"icon":"layers"}),
          },
          links: {
            "sv": link("signup", "vendor", ["signup","vendor"], {"heads":"end","label":"sync call","fail":0.35}),
          },
          flows: [
            {"route":["sv"],"kind":"poison","rate":2.6},
          ],
        },
      },
      {
        short: "Router & gate",
        chapter: "solution",
        title: "Answer first and send in the background",
        body: ["The app should not wait. It records an event, such as \"order shipped\", and answers in about 18 ms. Another part sends the message later.", "That part checks the user's choices, quiet hours and message limits, and then queues it. This part is the <span class=\"term\">router</span>. Security alerts and password resets ignore marketing choices and quiet hours."],
        changes: ["+ Async notification API","+ Preferences & quiet hours"],
        metrics: {"deliveryRate":96,"dedupe":"0","p95":18,"errors":2},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "API", ["POST /notifications {event_id, user, template,", "     vars, priority} → 202 Accepted", "PUT /users/{id}/preferences {channel, on}", "GET /notifications/{id} → status per channel"], {"icon":"layers"}),
            "apps": crowd(-17, -10, -5, 5, 6, "app services"),
            "router": block(-2, 0, {"color":"green","glyph":"bell","s":4.4,"h":48,"label":["Notify","Router"],"cpu":0.28,"tags":[{"text":"prefs + quiet hrs","tone":"green"}]}),
            "prefs": db(-2, 9, {"r":1.8,"h":36,"glyph":"settings","label":"User Prefs","tags":[{"text":"opt-in / TZ","tone":"paper"}]}),
            "out": block(12, 0, {"color":"blue","glyph":"send","s":4,"h":42,"label":["Dispatch","Workers"]}),
          },
          links: {
            "ar": link("apps", "router", ["apps","router"], {"heads":"end","label":"5 ms emit"}),
            "rp": link("router", "prefs", ["router","prefs"], {"heads":"both","label":"allowed?"}),
            "ro": link("router", "out", ["router","out"], {"heads":"end"}),
          },
          flows: [
            {"route":["ar","ro"],"kind":"req","rate":3},
            {"route":["rp"],"kind":"ping","rate":2.4,"bounce":true},
          ],
        },
      },
      {
        short: "Priority lanes",
        chapter: "technique",
        title: "Give sign-in codes their own queue",
        body: ["A campaign sends 10M offers. A sign-in code must not stand at the end of that line.", "Use separate queues with separate workers for urgent and bulk messages. This is a <span class=\"term\">priority lane</span>. Codes arrive within 2 seconds. Keep sending capacity reserved for them, and separate email, text and phone alerts."],
        changes: ["+ Critical lane (OTP < 2 s)","+ Throttled Bulk lane"],
        metrics: {"deliveryRate":98,"dedupe":"0","p95":18,"errors":1},
        scene: {
          entities: {
            "laneZone": zone(-6, 14, -10, 10, "ISOLATED PRIORITY LANES", {"color":"green"}),
            "router": block(-14, 0, {"color":"green","glyph":"bell","s":4,"h":44,"label":["Notify","Router"]}),
            "qCrit": queue(-3, -6, 3, [1,0], {}),
            "qBulk": queue(-3, 6, 5, [1,0], {}),
            "wCrit": block(9, -6, {"color":"yellow","glyph":"zap","s":3.9,"h":40,"label":["Critical","OTP < 2 s"],"cpu":0.25,"tags":[{"text":"isolated pool","tone":"green"}]}),
            "wBulk": block(9, 6, {"color":"blue","glyph":"mail","s":3.9,"h":40,"label":["Bulk","Marketing"],"cpu":0.58,"tags":[{"text":"throttled","tone":"paper"}]}),
          },
          links: {
            "rc": link("router", "qCrit", ["router","qCrit"], {"heads":"end","label":"P0"}),
            "rb": link("router", "qBulk", ["router","qBulk"], {"heads":"end","label":"P2"}),
            "cw": link("qCrit", "wCrit", ["qCrit","wCrit"], {"heads":"end"}),
            "bw": link("qBulk", "wBulk", ["qBulk","wBulk"], {"heads":"end"}),
          },
          flows: [
            {"route":["rc","cw"],"kind":"res","rate":2},
            {"route":["rb","bw"],"kind":"msg","rate":3.4},
          ],
        },
      },
      {
        short: "Templates",
        chapter: "technique",
        title: "Keep message texts in one place",
        body: ["If each service writes its own message text, a change needs a new release, and languages differ.", "Services send only facts, such as the order and language. One service fills a stored text, a <span class=\"term\">template</span>, and adds the brand and legal lines. Check each template before release, so no field is left empty."],
        changes: ["+ Versioned template store"],
        metrics: {"deliveryRate":98.4,"dedupe":"0","p95":18,"errors":0.9},
        scene: {
          entities: {
            "q": queue(-13, 0, 4, [1,0], {}),
            "tpl": db(-2, -8, {"r":1.8,"h":36,"glyph":"book","label":"Templates","tags":[{"text":"i18n + v4","tone":"violet"}]}),
            "render": block(-2, 2, {"color":"purple","glyph":"sparkles","s":4.1,"h":44,"label":["Render","Engine"],"cpu":0.28,"tags":[{"text":"merge vars","tone":"green"}]}),
            "worker": block(12, 2, {"color":"blue","glyph":"send","s":3.9,"h":40,"label":["Channel","Sender"]}),
          },
          links: {
            "qr": link("q", "render", ["q","render"], {"heads":"end","label":"JSON payload"}),
            "tr": link("tpl", "render", ["tpl","render"], {"heads":"both","style":"dashed","label":"cached"}),
            "rw": link("render", "worker", ["render","worker"], {"heads":"end","label":"final text"}),
          },
          flows: [
            {"route":["qr","rw"],"kind":"msg","rate":2.6},
            {"route":["tr"],"kind":"ping","rate":1.2,"bounce":true},
          ],
        },
      },
      {
        short: "Rate limits",
        chapter: "technique",
        title: "Limit messages per user and per vendor",
        body: ["Ten messages in an hour make a user turn alerts off. Too many calls make a vendor refuse you with <code>429</code>.", "Set both limits. A limit per user is a <span class=\"term\">frequency cap</span>. Slow the bulk queue when vendor errors rise. Send campaigns at a sensible local time, not at 3 AM."],
        changes: ["+ Per-user frequency cap","+ Per-vendor token bucket"],
        metrics: {"deliveryRate":99,"dedupe":"0","p95":18,"errors":0.7},
        scene: {
          entities: {
            "q": queue(-13, 0, 5, [1,0], {}),
            "lim": block(-1, 0, {"color":"purple","glyph":"gauge","s":4.2,"h":46,"label":["Token","Bucket"],"cpu":0.26,"tags":[{"text":"3/wk user","tone":"amber"},{"text":"200/s vendor","tone":"green"}]}),
            "kv": db(-1, 9, {"r":1.7,"h":36,"glyph":"timer","label":"Counters"}),
            "send": block(12, 0, {"color":"green","glyph":"send","s":4,"h":42,"label":["Smooth","Dispatch"]}),
          },
          links: {
            "ql": link("q", "lim", ["q","lim"], {"heads":"end","label":"spiky burst"}),
            "lk": link("lim", "kv", ["lim","kv"], {"heads":"both"}),
            "ls": link("lim", "send", ["lim","send"], {"heads":"end","label":"paced"}),
          },
          flows: [
            {"route":["ql"],"kind":"msg","rate":4.2},
            {"route":["lk"],"kind":"ping","rate":2,"bounce":true},
            {"route":["ls"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Failover",
        chapter: "solution",
        title: "Keep a backup vendor for each channel",
        body: ["Your text message company has an outage. Users cannot sign in.", "Retry a short error with longer and random waits. If errors continue, send through a second company. This switch is a <span class=\"term\">failover</span>. Test the backup each month, because unused passwords can expire."],
        changes: ["+ Backup provider adapters","+ Circuit-breaker failover"],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.4},
        scene: {
          entities: {
            "worker": block(-12, 0, {"color":"blue","glyph":"send","s":4,"h":44,"label":["SMS","Worker"]}),
            "p1": block(2, -6, {"color":"slab","glyph":"skull","s":3.9,"h":40,"label":["Vendor A","503 Down"],"dead":0.85,"heat":0.78,"tags":[{"text":"tripped","tone":"red"}]}),
            "p2": block(2, 6, {"color":"green","glyph":"smartphone","s":4,"h":42,"label":["Vendor B","Backup"],"tags":[{"text":"auto failover","tone":"green"}]}),
            "phones": crowd(12, 18, -4, 4, 6, "users"),
          },
          links: {
            "w1": link("worker", "p1", ["worker","p1"], {"heads":"end","style":"cut","fail":0.9}),
            "w2": link("worker", "p2", ["worker","p2"], {"heads":"end","label":"failover"}),
            "pu": link("p2", "phones", ["p2","phones"], {"heads":"end"}),
          },
          flows: [
            {"route":["w1"],"kind":"poison","rate":0.8},
            {"route":["w2","pu"],"kind":"res","rate":2.9},
          ],
        },
      },
      {
        short: "DLQ & replay",
        chapter: "technique",
        title: "Set aside messages that keep failing",
        body: ["A phone number is wrong. Trying it forever wastes work.", "Remove dead addresses at once. Retry only temporary errors. After 3 tries, move the message to a separate list, the <span class=\"term\">dead-letter queue</span>. After a fix, send it again. Watch how long messages wait there."],
        changes: ["+ DLQ after 3 retries","+ Ops replay tool"],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.3},
        scene: {
          entities: {
            "worker": block(-12, 0, {"color":"blue","glyph":"send","s":4,"h":44,"label":["Retry","Worker"],"tags":[{"text":"max 3 tries","tone":"paper"}]}),
            "ok": block(2, -6, {"color":"green","glyph":"check","s":3.8,"h":40,"label":["Delivered","OK"]}),
            "dlq": queue(1, 5, 4, [1,0], {"color":"#e5534b"}),
            "ops": block(13, 5, {"color":"orange","glyph":"replay","s":3.6,"h":38,"label":["Ops","Replay"],"tags":[{"text":"fix & drain","tone":"amber"}]}),
          },
          links: {
            "wo": link("worker", "ok", ["worker","ok"], {"heads":"end","label":"success"}),
            "wd": link("worker", "dlq", ["worker","dlq"], {"heads":"end","style":"dashed","label":"poison"}),
            "do": link("dlq", "ops", ["dlq","ops"], {"heads":"end"}),
            "ow": link("ops", "worker", ["ops","worker"], {"heads":"end","style":"dashed","label":"replay"}),
          },
          flows: [
            {"route":["wo"],"kind":"res","rate":2.8},
            {"route":["wd","do"],"kind":"poison","rate":0.6},
          ],
        },
      },
      {
        short: "Dedupe",
        chapter: "technique",
        title: "Mark each send to avoid doubles",
        body: ["A worker crashes and takes the same task again. The user gets two codes.", "Before sending, record the event, user and channel as \"sending\", with a short life. Mark it \"sent\" after the vendor accepts. Remove it on failure. This mark is a <span class=\"term\">deduplication key</span>."], callout: { kind: 'tip', text: "A timeout can still cause a double. Give the vendor your key if it accepts one." },
        changes: ["+ Dedupe key: sending → sent"],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.2},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Data Model", ["preferences PK (user_id, channel)", "devices PK (user_id, token)", "notifications PK event_id: user, template", "deliveries PK (event_id, user, channel): status"], {"icon":"layers"}),
            "worker": block(-11, 0, {"color":"green","glyph":"send","s":4,"h":44,"label":["Channel","Worker"]}),
            "dedupe": db(-11, 9, {"r":1.8,"h":36,"glyph":"key","label":"Dedupe KV","tags":[{"text":"claim → sent","tone":"green"}]}),
            "vendor": block(3, 0, {"color":"blue","glyph":"bell","s":4,"h":42,"label":["APNs / FCM","/ SES"]}),
            "phones": crowd(12, 18, -4, 4, 6, "users"),
          },
          links: {
            "wd": link("worker", "dedupe", ["worker","dedupe"], {"heads":"both","label":"seen?"}),
            "wv": link("worker", "vendor", ["worker","vendor"], {"heads":"end","label":"unique only"}),
            "vp": link("vendor", "phones", ["vendor","phones"], {"heads":"end"}),
          },
          flows: [
            {"route":["wd"],"kind":"ping","rate":2.4,"bounce":true},
            {"route":["wv","vp"],"kind":"res","rate":2.9},
          ],
        },
      },
      {
        short: "Fanout storm",
        chapter: "problem",
        title: "Split a huge push into small jobs",
        body: ["A news story must reach 50M phones. Loading every phone address at once would exhaust memory.", "Read 1,000 addresses at a time and make one job for each group. Many workers send them in parallel. This is called <span class=\"term\">fanout</span>. Delete an address when Apple or Google says that it is no longer registered."],
        changes: ["+ 1k-token sharded fanout","+ Async bulk push workers"],
        metrics: {"deliveryRate":99.5,"dedupe":"0","p95":22,"errors":0.2},
        scene: {
          entities: {
            "card": panel({"x":0,"y":0,"z":0,"dx":-170,"dy":-140}, "Fanout Math", ["50M tokens ÷ 1,000 = **50,000 jobs**", "50M sends in 5 min ≈ **167,000/s**", "× 1 KB each ≈ 170 MB/s"], {"icon":"sigma"}),
            "trigger": block(-14, 0, {"color":"orange","glyph":"radio","s":3.8,"h":40,"label":["News","Trigger"],"tags":[{"text":"50M followers","tone":"amber"}]}),
            "fanout": block(-3, 0, {"color":"purple","glyph":"split","s":4.1,"h":44,"label":["Fanout","Sharder"],"cpu":0.42,"tags":[{"text":"1k / batch","tone":"green"}]}),
            "subs": db(-3, 9, {"r":1.8,"h":36,"glyph":"users","label":"Device Tokens"}),
            "q": queue(7, 0, 5, [1,0], {}),
            "push": block(16, 0, {"color":"green","glyph":"send","s":3.8,"h":40,"label":["APNs /","FCM Pool"]}),
          },
          links: {
            "tf": link("trigger", "fanout", ["trigger","fanout"], {"heads":"end"}),
            "sf": link("subs", "fanout", ["subs","fanout"], {"heads":"both","style":"dashed","label":"range scan"}),
            "fq": link("fanout", "q", ["fanout","q"], {"heads":"end"}),
            "qp": link("q", "push", ["q","push"], {"heads":"end"}),
          },
          flows: [
            {"route":["tf"],"kind":"req","rate":0.8},
            {"route":["sf"],"kind":"ping","rate":2.2,"bounce":true},
            {"route":["fq","qp"],"kind":"msg","rate":4.5},
          ],
        },
      },
      {
        short: "Tracking",
        chapter: "technique",
        title: "Listen for bounces and spam reports",
        body: ["An email to a dead address comes back. This is a <span class=\"term\">bounce</span>. Many bounces make mail companies distrust your domain.", "Vendors call you with results: delivered, bounced or marked as spam. Add bad addresses to a block list automatically. Compare delivery rates per vendor and region, and move traffic to the healthier one."],
        changes: ["+ Bounce webhook consumer","+ Auto suppression list"],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.2},
        scene: {
          entities: {
            "vendor": block(-12, 0, {"color":"blue","glyph":"mail","s":4,"h":42,"label":["SES / Twilio","Webhooks"]}),
            "hook": block(0, 0, {"color":"green","glyph":"activity","s":4.1,"h":44,"label":["Status","Consumer"]}),
            "supp": db(13, -6, {"r":1.8,"h":38,"glyph":"ban","label":"Suppress List","tags":[{"text":"stop bounces","tone":"red"}]}),
            "log": db(13, 6, {"r":1.8,"h":38,"glyph":"scroll","label":"Audit Log","tags":[{"text":"delivery KPI","tone":"green"}]}),
          },
          links: {
            "vh": link("vendor", "hook", ["vendor","hook"], {"heads":"end","label":"status event"}),
            "hs": link("hook", "supp", ["hook","supp"], {"heads":"end","label":"hard bounce"}),
            "hl": link("hook", "log", ["hook","log"], {"heads":"end","style":"dashed","label":"delivered"}),
          },
          flows: [
            {"route":["vh"],"kind":"res","rate":2.4},
            {"route":["hs"],"kind":"poison","rate":0.6},
            {"route":["hl"],"kind":"write","rate":1.9},
          ],
        },
      },
      {
        short: "Trade-offs",
        chapter: "tradeoff",
        title: "Spend more care on urgent messages",
        body: ["Not all messages deserve the same cost. A sign-in code or a fraud alert needs fast delivery and a backup vendor. A sale offer can wait and go in large batches.", "Offer a one-click way to unsubscribe and clear choices by category. Then fewer users report you as spam."],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.2},
        scene: {
          entities: {
            "otp": block(-9, -4, {"color":"yellow","glyph":"zap","s":3.9,"h":40,"label":["Critical","OTP / Fraud"],"tags":[{"text":"< 2 s · multi-vendor","tone":"green"}]}),
            "bulk": block(7, -4, {"color":"blue","glyph":"mail","s":3.9,"h":40,"label":["Bulk","Digests"],"tags":[{"text":"cheap · opt-out","tone":"paper"}]}),
            "trade": panel({"x":-12,"y":2,"z":0,"dx":-150,"dy":-150}, "DELIVERY TRADE-OFFS", ["**OTP** — at-least-once + dedupe + backup SMS","**Marketing** — best-effort + digest batching","= **Suppress bounces** to save domain rep","! **One queue per channel** stops blast radius"], {"icon":"scale","w":255}),
          },
          links: {
            "ob": link("otp", "bulk", ["otp","bulk"], {"heads":"both","style":"dashed"}),
          },
          flows: [
            {"route":["ob"],"kind":"ping","rate":1.2,"bounce":true},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Queue, do not wait.</b> Record the event, check the user's choices and send in the background.</li><li><b>Separate urgent from bulk.</b> Codes get their own lane and a backup vendor.</li><li><b>Plan for repeats.</b> Deduplication keys, failed-message lists and block lists control errors.</li></ul>", "Use this when many services send many messages. A small app can send email from one background job."],
        metrics: {"deliveryRate":99.6,"dedupe":"0","p95":18,"errors":0.2},
        scene: {
          entities: {
            "inZone": zone(-18, -2, -10, 10, "INGEST & GATE", {"color":"green"}),
            "qZone": zone(0, 8, -10, 10, "PRIORITY LANES", {"color":"yellow"}),
            "outZone": zone(10, 18, -10, 10, "DELIVERY", {"color":"blue"}),
            "apps": crowd(-17, -11, -5, 5, 5, "services"),
            "router": block(-7, 0, {"color":"green","glyph":"bell","s":4,"h":44,"label":["Router +","Prefs + Tpl"]}),
            "q1": queue(3, -6, 2, [1,0], {}),
            "q2": queue(3, 6, 4, [1,0], {}),
            "out": block(14, -2, {"color":"blue","glyph":"send","s":4,"h":42,"label":["Failover","+ Dedupe"]}),
            "dlq": queue(14, 7, 3, [1,0], {"color":"#e5534b"}),
          },
          links: {
            "ar": link("apps", "router", ["apps","router"], {"heads":"end"}),
            "r1": link("router", "q1", ["router","q1"], {"heads":"end"}),
            "r2": link("router", "q2", ["router","q2"], {"heads":"end"}),
            "o1": link("q1", "out", ["q1","out"], {"heads":"end"}),
            "o2": link("q2", "out", ["q2","out"], {"heads":"end"}),
            "od": link("out", "dlq", ["out","dlq"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["ar"],"kind":"req","rate":3},
            {"route":["r1","o1"],"kind":"res","rate":1.9},
            {"route":["r2","o2"],"kind":"msg","rate":2.3},
            {"route":["od"],"kind":"poison","rate":0.3},
          ],
        },
      },
    ],
  },
};
