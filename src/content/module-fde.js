import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 15: FDE Field Mastery (tightened, 12 crisp steps per lesson).

export const FDE_MODULE = {
  "id": "fde",
  "num": "15",
  "title": "FDE Field Mastery",
  "color": "magenta",
  "lessons": [
    {
      "id": "fde-discovery",
      "title": "Scoping Ambiguous Problems"
    },
    {
      "id": "vertical-slice",
      "title": "Fast Vertical-Slice Prototyping"
    },
    {
      "id": "production-hardening",
      "title": "Prototype → Production Checklist"
    },
    {
      "id": "enterprise-security-review",
      "title": "Passing Security & SOC 2 Reviews"
    },
    {
      "id": "platformization",
      "title": "Turning Custom Work into Platform"
    }
  ]
};

export const FDE_LESSONS = {
  "fde-discovery": {
    id: "fde-discovery",
    title: "Scoping Ambiguous Problems",
    summary: "Uncover the real bottleneck in 60 minutes, dodge the wishlist trap, catch Day-1 data traps, and lock a crisp 1-page Day-1 memo.",
    minutes: 5,
    level: "beginner",
    metrics: ["timeToDemo","rework","quality","errors"],
    legend: [["req","workflow"],["res","high-leverage fix"],["slow","bottleneck"],["poison","scope creep"],["ping","validation"]],
    goals: [
      {"text":"Spot why building the wishlist fails in the field","step":0},
      {"text":"Shadow the actual workflow before writing code","step":1},
      {"text":"Write a 1-page memo: one metric, inputs & non-goals","step":2},
      {"text":"Catch hidden exception branches & silent data traps","step":6},
      {"text":"Pick a high-leverage wedge and lock a Day-1 memo","step":10},
    ],
    steps: [
      {
        short: "Wishlist trap",
        chapter: "problem",
        title: "Building what they asked for — instead of what hurts",
        body: [
          "Buyers ask for <i>“an AI agent syncing 6 systems.”</i> Months later nobody opens it — the real pain was missing invoices stuck in one spreadsheet.",
          "Executive requests arrive disguised as solutions. Translate them back into measurable pain first.",
        ],
        callout: {"kind":"warn","text":"Never sprint from kickoff straight to your IDE. Unverified assumptions multiply rework 10×."},
        metrics: {"timeToDemo":"3 months","rework":"massive","quality":"unused","errors":0},
        scene: {
          entities: {
            "ask": device(-13, 0, {"w":6,"d":6,"label":"vague request","tags":[{"text":"solution-speak","tone":"amber"}]}),
            "bloat": block(6, -4, {"color":"orange","glyph":"boxes","s":4.4,"h":48,"label":["12 Features","no owner"],"heat":0.82,"tags":[{"text":"nobody opens it","tone":"red"}]}),
            "pain": block(6, 7, {"color":"slab","glyph":"alert","s":3.6,"h":32,"label":["Real Pain","ignored"]}),
          },
          links: {
            "ab": link("ask", "bloat", ["ask","bloat"], {"heads":"end","label":"wishlist build"}),
            "ap": link("ask", "pain", ["ask","pain"], {"heads":"end","style":"dashed","label":"missed"}),
          },
          flows: [
            {"route":["ab"],"kind":"poison","rate":2.2},
          ],
        },
      },
      {
        short: "Shadow first",
        chapter: "solution",
        title: "Watch the workflow end-to-end and circle the red box",
        body: [
          "Shadow an operator for 30 minutes before coding. Sketch every tab switch and handoff, circle the <b>one step</b> burning hours or revenue, and ignore the rest for v1.",
        ],
        callout: {"kind":"tip","text":"Ask: 1) What breaks if we do nothing? 2) Show me the last time. 3) What number proves v1 worked?"},
        changes: ["+ Operator shadowing","+ Bottleneck heatmap"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"focused","errors":0},
        scene: {
          entities: {
            "floor": zone(-18, 15, -8, 8, "LIVE WORKFLOW SHADOW"),
            "s1": block(-12, 0, {"color":"slab","glyph":"file","s":3.4,"h":34,"label":["Intake","2 min"]}),
            "s2": block(-1, 0, {"color":"orange","glyph":"hourglass","s":4.4,"h":48,"label":["Manual Copy","45 min!"],"heat":0.88,"tags":[{"text":"attack THIS","tone":"green"}]}),
            "s3": block(10, 0, {"color":"slab","glyph":"check","s":3.4,"h":34,"label":["Approve","1 min"]}),
          },
          links: {
            "l1": link("s1", "s2", ["s1","s2"], {"heads":"end","label":"handoff"}),
            "l2": link("s2", "s3", ["s2","s3"], {"heads":"end","label":"wait"}),
          },
          flows: [
            {"route":["l1","l2"],"kind":"slow","rate":1.7},
          ],
        },
      },
      {
        short: "1-page spec",
        chapter: "solution",
        title: "Agree on ONE metric, data sources, and explicit non-goals",
        body: [
          "Before writing code, circulate a 1-page memo: <b>Problem</b>, <b>Success metric</b>, <b>Inputs</b>, <b>Architecture</b>, and <b>Explicit non-goals</b>.",
          "Written alignment turns Week-2 scope arguments into quick checks against one shared page.",
        ],
        callout: {"kind":"insight","text":"45 minutes on a 1-page spec saves 4 weeks debating “I thought v1 included ERP writeback.”"},
        changes: ["+ 1-page contract","+ Explicit v1 non-goals"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "spec": block(-11, 0, {"color":"green","glyph":"listChecks","s":4.4,"h":48,"label":["1-Page","Design Memo"],"tags":[{"text":"metric + non-goals","tone":"green"}]}),
            "eng": block(6, -6, {"color":"blue","glyph":"code","s":3.8,"h":40,"label":["Build","exact scope"]}),
            "cust": device(6, 6, {"w":6,"d":6,"label":"customer sign-off","tags":[{"text":"aligned","tone":"green"}]}),
          },
          links: {
            "se": link("spec", "eng", ["spec","eng"], {"heads":"end","label":"v1 contract"}),
            "sc": link("spec", "cust", ["spec","cust"], {"heads":"both","label":"confirm"}),
          },
          flows: [
            {"route":["se"],"kind":"res","rate":2,"tag":"SPEC"},
            {"route":["sc"],"kind":"ping","rate":1.3,"bounce":true},
          ],
        },
      },
      {
        short: "Stakeholders",
        chapter: "technique",
        title: "Map the four people who decide whether you survive",
        body: [
          "Enterprise pilots die on stakeholder blind spots: the <b>buyer</b> wants ROI, <b>operators</b> want fewer clicks, and <b>IT/InfoSec</b> wants zero risk.",
          "Map each stakeholder’s win condition and veto power on Day 1.",
          "Write down each stakeholder’s approval gate early — learning in Week 6 that InfoSec requires a separate review kills momentum.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"focused","errors":0},
        scene: {
          entities: {
            "hub": block(0, 0, {"color":"purple","glyph":"waypoints","s":4,"h":44,"label":["FDE","Alignment"]}),
            "buyer": block(-12, -7, {"color":"green","glyph":"dollar","s":3.4,"h":36,"label":["VP Buyer","wants ROI"]}),
            "ops": block(-12, 7, {"color":"blue","glyph":"user","s":3.4,"h":36,"label":["Operator","less toil"]}),
            "sec": block(12, -7, {"color":"orange","glyph":"shield","s":3.4,"h":36,"label":["InfoSec","zero breach"],"tags":[{"text":"veto power","tone":"amber"}]}),
            "it": block(12, 7, {"color":"yellow","glyph":"key","s":3.4,"h":36,"label":["IT Admin","owns data"]}),
          },
          links: {
            "hb": link("buyer", "hub", ["buyer","hub"], {"heads":"both"}),
            "ho": link("ops", "hub", ["ops","hub"], {"heads":"both"}),
            "hs": link("sec", "hub", ["sec","hub"], {"heads":"both"}),
            "hi": link("it", "hub", ["it","hub"], {"heads":"both"}),
          },
          flows: [
            {"route":["hb"],"kind":"ping","rate":1,"bounce":true},
            {"route":["ho"],"kind":"res","rate":1.4,"bounce":true},
            {"route":["hs"],"kind":"ping","rate":0.9,"bounce":true},
            {"route":["hi"],"kind":"req","rate":1.2,"bounce":true},
          ],
        },
      },
      {
        short: "Field interviews",
        chapter: "technique",
        title: "Ban hypotheticals — replay real tickets instead",
        body: [
          "Hypotheticals always earn polite yeses. Ask operators to replay their <b>last 3 real tickets</b> live and count tabs, DMs, and spreadsheets.",
          "Capture real examples of error states and manual escalations; those become your initial acceptance test cases automatically.",
        ],
        callout: {"kind":"tip","text":"When an operator opens <code>MASTER_V7_FINAL.xlsx</code>, you just found the real database."},
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"focused","errors":0},
        scene: {
          entities: {
            "ops": device(-13, 0, {"w":6,"d":6,"label":"screen share"}),
            "tabs": block(-1, -6, {"color":"blue","glyph":"window","s":3.6,"h":38,"label":["7 Tabs","copied by hand"]}),
            "sheet": db(-1, 6, {"r":1.7,"h":36,"glyph":"file","label":"Shadow Excel","tags":[{"text":"hidden truth","tone":"amber"}]}),
            "notes": block(12, 0, {"color":"green","glyph":"search","s":4,"h":44,"label":["Verified","Steps"],"tags":[{"text":"real evidence","tone":"green"}]}),
          },
          links: {
            "ot": link("ops", "tabs", ["ops","tabs"], {"heads":"end"}),
            "os": link("ops", "sheet", ["ops","sheet"], {"heads":"end"}),
            "tn": link("tabs", "notes", ["tabs","notes"], {"heads":"end"}),
            "sn": link("sheet", "notes", ["sheet","notes"], {"heads":"end"}),
          },
          flows: [
            {"route":["ot","tn"],"kind":"req","rate":1.5},
            {"route":["os","sn"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Exception tree",
        chapter: "technique",
        title: "The “3-step workflow” always hides 5 messy branches",
        body: [
          "Managers describe the happy path; operators live in exceptions: missing PO, duplicate SKU, skewed scan, split shipment, email override.",
          "Automate the top 80% cleanly and route weird edge cases to a fast human queue.",
        ],
        callout: {"kind":"insight","text":"The top 2 exception branches usually drive 80% of operator toil — ignore rare 1% outliers until Phase 2."},
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"focused","errors":1},
        scene: {
          entities: {
            "s1": block(-13, 0, {"color":"blue","glyph":"inbox","s":3.4,"h":36,"label":["100 Cases","per day"]}),
            "happy": block(1, -9, {"color":"green","glyph":"check","s":4,"h":44,"label":["Happy Path","72% volume"],"tags":[{"text":"automate v1","tone":"green"}]}),
            "ex1": block(1, 0, {"color":"orange","glyph":"bug","s":3.4,"h":34,"label":["No PO / Dup","19% volume"],"heat":0.65}),
            "ex2": block(1, 9, {"color":"yellow","glyph":"mail","s":3.4,"h":30,"label":["Email Fix","9% volume"]}),
            "q": queue(13, 4, 4, [0,-1], {"label":"human review"}),
          },
          links: {
            "l1": link("s1", "happy", ["s1","happy"], {"heads":"end","label":"72%"}),
            "l2": link("s1", "ex1", ["s1","ex1"], {"heads":"end","label":"19%"}),
            "l3": link("s1", "ex2", ["s1","ex2"], {"heads":"end","label":"9%"}),
            "eq": link("ex1", "q", ["ex1","q"], {"heads":"end"}),
            "e2q": link("ex2", "q", ["ex2","q"], {"heads":"end"}),
          },
          flows: [
            {"route":["l1"],"kind":"res","rate":2.2},
            {"route":["l2","eq"],"kind":"slow","rate":1},
            {"route":["l3","e2q"],"kind":"slow","rate":0.6},
          ],
        },
      },
      {
        short: "Data traps",
        chapter: "technique",
        title: "Inspect 50 real rows on Day 1 to catch silent data traps",
        body: [
          "Inspect 50–100 real rows before quoting dates. Demo killers hide in free-text IDs (<code>ACME-1</code> vs <code>Acme Inc.</code>), mixed timezones, nulls, and undocumented enums.",
        ],
        callout: {"kind":"warn","text":"Sample schemas lie; production rows tell the truth."},
        changes: ["+ Day-1 data profiling"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"validated","errors":2},
        scene: {
          entities: {
            "src1": db(-13, -6, {"r":1.7,"h":38,"glyph":"database","label":"ERP Export","tags":[{"text":"free-text IDs","tone":"red"}]}),
            "src2": db(-13, 6, {"r":1.7,"h":38,"glyph":"file","label":"Scanned PDFs","tags":[{"text":"14% nulls","tone":"amber"}]}),
            "prof": block(0, 0, {"color":"purple","glyph":"scan","s":4.2,"h":46,"label":["Day-1","Profiler"],"heat":0.5}),
            "trap": block(13, 0, {"color":"orange","glyph":"alert","s":3.8,"h":40,"label":["3 Traps","caught early"],"tags":[{"text":"saved 3 wks","tone":"green"}]}),
          },
          links: {
            "p1": link("src1", "prof", ["src1","prof"], {"heads":"end"}),
            "p2": link("src2", "prof", ["src2","prof"], {"heads":"end"}),
            "pt": link("prof", "trap", ["prof","trap"], {"heads":"end","label":"join check"}),
          },
          flows: [
            {"route":["p1","pt"],"kind":"poison","rate":1.5},
            {"route":["p2","pt"],"kind":"slow","rate":1.3},
          ],
        },
      },
      {
        short: "Pick the wedge",
        chapter: "solution",
        title: "Score candidates: Pain × Frequency ÷ Integration Friction",
        body: [
          "Rank candidate pains by <b>Pain × Frequency ÷ Integration Friction</b>.",
          "Pick the narrowest high-value <span class=\"term\">wedge</span> provable in under 14 days on read-only data. Earned trust unlocks writebacks in Phase 2.",
          "Favor read-only proof-of-value first; getting write permissions into an ERP adds months of approval before trust exists.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"focused","errors":0},
        scene: {
          entities: {
            "w1": block(-12, -6, {"color":"green","glyph":"target","s":4.2,"h":48,"label":["Wedge #1","Invoice Match"],"tags":[{"text":"DO FIRST","tone":"green"}]}),
            "w2": block(-12, 6, {"color":"yellow","glyph":"clock","s":3.6,"h":32,"label":["Idea #2","Forecasting"]}),
            "w3": block(2, 6, {"color":"slab","glyph":"ban","s":3.6,"h":28,"label":["Idea #3","6-ERP Sync"],"tags":[{"text":"high friction","tone":"red"}]}),
            "win": block(12, -4, {"color":"blue","glyph":"trendingUp","s":4,"h":44,"label":["Fast ROI","< 14 days"]}),
          },
          links: {
            "ww": link("w1", "win", ["w1","win"], {"heads":"end","label":"high ratio"}),
            "w2w": link("w2", "w3", ["w2","w3"], {"heads":"end","style":"dashed","label":"park v2"}),
          },
          flows: [
            {"route":["ww"],"kind":"res","rate":2.3},
          ],
        },
      },
      {
        short: "One metric",
        chapter: "solution",
        title: "Replace “make it smarter” with a before/after number",
        body: [
          "Replace “make it smarter” with a stopwatch metric: <b>baseline</b>, <b>target</b>, and <b>guardrail</b>.",
          "Example: <i>“Cut triage 45 m → 5 m while holding ≥ 98% extraction accuracy on 50 audited cases.”</i>",
          "Baseline manually with a stopwatch on 10 real tickets if analytics don’t exist — rough honest numbers beat guesses.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "before": block(-12, 0, {"color":"orange","glyph":"timer","s":3.8,"h":34,"label":["Baseline","45 min / batch"],"heat":0.7}),
            "wedge": block(0, 0, {"color":"blue","glyph":"sparkles","s":4,"h":44,"label":["v1 Wedge","auto-extract"]}),
            "after": block(12, 0, {"color":"green","glyph":"gauge","s":4,"h":48,"label":["Target","5 min · ≥98%"],"tags":[{"text":"measurable","tone":"green"}]}),
          },
          links: {
            "bw": link("before", "wedge", ["before","wedge"], {"heads":"end"}),
            "wa": link("wedge", "after", ["wedge","after"], {"heads":"end","label":"9× faster"}),
          },
          flows: [
            {"route":["bw","wa"],"kind":"res","rate":2.1},
          ],
        },
      },
      {
        short: "Non-goals wall",
        chapter: "solution",
        title: "Protect velocity by naming what v1 will NOT do",
        body: [
          "Write an explicit <b>Out of Scope</b> list (writebacks, multi-region, mobile, custom SSO theme).",
          "Frame deferred items inside a <b>Phase 2 Parking Lot</b> with clear unlock triggers.",
        ],
        callout: {"kind":"tip","text":"Phrase non-goals positively: “Deferred to Phase 2 once v1 hits < 5 min review time.”"},
        changes: ["+ Explicit v1 boundary","+ Phase 2 parking lot"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "v1": zone(-16, 2, -8, 8, "V1 IN SCOPE"),
            "core": block(-7, 0, {"color":"green","glyph":"check","s":4.4,"h":48,"label":["Read + Match","1 Spreadsheet"],"tags":[{"text":"ships Day 3","tone":"green"}]}),
            "wall": block(4, 0, {"color":"purple","glyph":"lock","s":2.8,"h":52,"label":["Non-Goals","Gate"]}),
            "park": block(13, -6, {"color":"slab","glyph":"bookmark","s":3.4,"h":32,"label":["ERP Write","Phase 2"]}),
            "park2": block(13, 6, {"color":"slab","glyph":"bookmark","s":3.4,"h":32,"label":["Mobile UI","Phase 2"]}),
          },
          links: {
            "cw": link("core", "wall", ["core","wall"], {"heads":"end","style":"dashed","label":"hold line"}),
            "wp1": link("wall", "park", ["wall","park"], {"heads":"end","style":"dashed"}),
            "wp2": link("wall", "park2", ["wall","park2"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["cw"],"kind":"ping","rate":1,"bounce":true},
          ],
        },
      },
      {
        short: "Day-1 memo",
        chapter: "solution",
        title: "Send the 1-page Day-1 memo within 24 hours",
        body: [
          "Send your 1-page Day-1 memo within 24 h: problem, baseline, real inputs, risks, non-goals, and Day-3 demo slot.",
          "End with two asks: confirm the workflow and grant read-only access to 50 sample rows.",
        ],
        callout: {"kind":"insight","text":"If a buyer won’t share 50 rows or review 1 page, they aren’t ready for engineering yet."},
        metrics: {"timeToDemo":"2 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "memo": block(-10, 0, {"color":"green","glyph":"file","s":4.2,"h":48,"label":["Day-1 Memo","sent < 24h"],"tags":[{"text":"6 crisp bullets","tone":"green"}]}),
            "data": db(8, 0, {"r":1.9,"h":40,"glyph":"database","label":"50 Sample Rows"}),
            "card": panel({"x":0,"y":0}, "Day-1 Discovery Memo", ["**Problem:** 45m manual invoice match","**Metric:** 45m -> 5m (>= 98% acc)","**Inputs:** ERP CSV + PDF folder","**Risk:** free-text vendor IDs","! **Non-goal:** no ERP writeback v1","= **Demo:** Thursday 2:00 PM"], {"icon":"listChecks"}),
          },
          links: {
            "md": link("memo", "data", ["memo","data"], {"heads":"both","label":"unblocks access"}),
          },
          flows: [
            {"route":["md"],"kind":"res","rate":1.9,"bounce":true},
          ],
        },
      },
      {
        short: "Aligned kickoff",
        chapter: "recap",
        title: "Discovery ends when everyone signs the same small box",
        body: [
          "Great discovery compresses months of risk into one afternoon: aligned operators, ROI metric, profiled real data, and a tiny wedge ready to build.",
        ],
        callout: {"kind":"next","text":"Next: <b>Fast Vertical-Slice Prototyping</b> — ship a clickable slice on real data by Day 3."},
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "scope": zone(-18, 18, -9, 9, "READY TO BUILD DAY-3 SLICE"),
            "ops": device(-13, 0, {"w":6,"d":6,"label":"operator backs it","tags":[{"text":"workflow ✓","tone":"green"}]}),
            "memo": block(-1, -5, {"color":"green","glyph":"check","s":3.8,"h":42,"label":["1-Page Memo","signed"]}),
            "data": db(-1, 6, {"r":1.7,"h":36,"glyph":"database","label":"Sample Data"}),
            "slice": block(12, 0, {"color":"blue","glyph":"rocket","s":4.4,"h":50,"label":["Day-3 Slice","kickoff!"],"tags":[{"text":"green light","tone":"green"}]}),
            "pipe": panel({"x":0,"y":0}, "FDE Delivery Arc", [], {"corner":"tr","icon":"rocket","chart":"pipeline","stages":[{"label":"Discovery","value":"Day 1","sub":"1-pg memo","tone":"blue"},{"label":"Slice","value":"Day 3","sub":"real data","tone":"amber"},{"label":"Harden","value":"Wk 2","sub":"SLOs + DLQ","tone":"violet"},{"label":"InfoSec","value":"Wk 3","sub":"SOC 2 pack","tone":"orange"},{"label":"Platform","value":"Month 2","sub":"1 core","tone":"green"}]}),
          },
          links: {
            "om": link("ops", "memo", ["ops","memo"], {"heads":"end"}),
            "od": link("ops", "data", ["ops","data"], {"heads":"end"}),
            "ms": link("memo", "slice", ["memo","slice"], {"heads":"end"}),
            "ds": link("data", "slice", ["data","slice"], {"heads":"end"}),
          },
          flows: [
            {"route":["om","ms"],"kind":"res","rate":2},
            {"route":["od","ds"],"kind":"write","rate":1.6},
          ],
        },
      },
    ],
  },
  "vertical-slice": {
    id: "vertical-slice",
    title: "Fast Vertical-Slice Prototyping",
    summary: "Ship working software on real messy customer data by Day 3 — hardcode the edges, keep the core real, and drive tight feedback loops.",
    minutes: 5,
    level: "beginner",
    metrics: ["timeToDemo","rework","quality","errors"],
    legend: [["res","working slice"],["req","real input"],["slow","horizontal stall"],["ping","eval check"]],
    goals: [
      {"text":"Horizontal layers (all DB, then API, then UI) hide surprises","step":0},
      {"text":"Build a Day-3 vertical slice on real messy data","step":1},
      {"text":"Keep the core real while mocking edges behind interfaces","step":4},
      {"text":"Anchor quality with a 30–50 case golden eval set","step":6},
      {"text":"Shadow live work and tighten 2–3 day loops","step":8},
    ],
    steps: [
      {
        short: "Big bang",
        chapter: "problem",
        title: "Six weeks of building with nothing clickable",
        body: [
          "Horizontal building polishes Terraform, migrations, and SSO for weeks before anyone sees one real output — hiding fatal data flaws until Week 5.",
        ],
        callout: {"kind":"warn","text":"Busy backend scaffolding feels safe, yet hides whether your solution actually works on customer reality."},
        metrics: {"timeToDemo":"2 months","rework":"massive","quality":"untested","errors":0},
        scene: {
          entities: {
            "ui": block(-11, -9, {"color":"slab","glyph":"window","s":3.4,"h":28,"label":["UI","0% done"]}),
            "api": block(-11, 0, {"color":"slab","glyph":"server","s":3.4,"h":28,"label":["API","half built"]}),
            "db": db(-11, 9, {"r":1.7,"h":28,"glyph":"database","label":"DB (perfect!)"}),
            "cust": device(11, 0, {"w":6,"d":6,"label":"waiting customer","tags":[{"text":"nothing to test","tone":"red"}]}),
          },
          links: {
            "ac": link("api", "cust", ["api","cust"], {"heads":"end","style":"dashed","label":"no demo yet"}),
          },
          flows: [
            {"route":["ac"],"kind":"slow","rate":0.7},
          ],
        },
      },
      {
        short: "Day-3 slice",
        chapter: "solution",
        title: "One real path from messy input to live screen",
        body: [
          "A <span class=\"term\">vertical slice</span> wires real customer data → core logic/LLM → minimal UI in <b>2–3 days</b>.",
          "Skip SSO, styling, and scale; prove the hardest risk on real inputs immediately.",
        ],
        callout: {"kind":"insight","text":"<b>Hardcode the edges, never fake the core.</b> Real rows and latency. Before real data: written approval, only needed fields, approved model, no public URL with a stub login."},
        changes: ["+ Day-3 slice on real data"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"validated","errors":0},
        scene: {
          entities: {
            "slice": zone(-18, 18, -7, 7, "THIN VERTICAL SLICE · DAY 3"),
            "data": db(-13, 0, {"r":1.9,"h":40,"glyph":"file","label":"Real Data"}),
            "core": block(-1, 0, {"color":"green","glyph":"sparkles","s":4.4,"h":48,"label":["Core Logic","1 real flow"],"tags":[{"text":"risk proven!","tone":"green"}]}),
            "ui": device(12, 0, {"w":6,"d":6,"label":"clickable demo","tags":[{"text":"Day 3 ✓","tone":"green"}]}),
          },
          links: {
            "dc": link("data", "core", ["data","core"], {"heads":"end","label":"messy input"}),
            "cu": link("core", "ui", ["core","ui"], {"heads":"end","label":"live result"}),
          },
          flows: [
            {"route":["dc","cu"],"kind":"res","rate":2.6},
          ],
        },
      },
      {
        short: "Risk first",
        chapter: "technique",
        title: "Slice through the scariest unknown — never the login screen",
        body: [
          "Rank unknowns by <b>Impact × Uncertainty</b>. Pilots rarely die on sidebar CSS — they die on faxed-table OCR or strict ERP quotas.",
          "Slice straight through the scariest box on Day 2.",
          "Ask one blunt question: “What single technical failure would cancel this project?” Build that exact box first.",
        ],
        metrics: {"timeToDemo":"2 days","rework":"low","quality":"focused","errors":0},
        scene: {
          entities: {
            "easy": block(-12, -6, {"color":"slab","glyph":"settings","s":3.4,"h":28,"label":["SSO / Theme","low risk"]}),
            "risky": block(-12, 6, {"color":"orange","glyph":"flame","s":4.2,"h":48,"label":["PDF Table OCR","HIGH RISK"],"heat":0.85,"tags":[{"text":"slice HERE","tone":"green"}]}),
            "proof": block(7, 6, {"color":"green","glyph":"check","s":4.2,"h":48,"label":["Proven","Day 2 ✓"]}),
            "later": block(7, -6, {"color":"slab","glyph":"clock","s":3.4,"h":28,"label":["Polish Later","Week 2"]}),
          },
          links: {
            "rp": link("risky", "proof", ["risky","proof"], {"heads":"end","label":"test first"}),
            "el": link("easy", "later", ["easy","later"], {"heads":"end","style":"dashed","label":"defer"}),
          },
          flows: [
            {"route":["rp"],"kind":"res","rate":2.3},
          ],
        },
      },
      {
        short: "Messy data",
        chapter: "technique",
        title: "Synthetic toy data lies to everyone",
        body: [
          "Hand-crafted JSON fixtures always pass 100%. Real exports bring merged cells, typos, Cyrillic text, 40-page PDFs, and missing dates.",
          "If your slice can’t survive Tuesday-morning files, it’s theater.",
          "Include at least 5 worst-case records (huge attachments, missing keys, non-ASCII names) in your Day-2 test folder.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"validated","errors":1},
        scene: {
          entities: {
            "toy": block(-12, -6, {"color":"slab","glyph":"gift","s":3.4,"h":30,"label":["3 Toy Rows","100% fake"],"tags":[{"text":"hides bugs","tone":"red"}]}),
            "real": db(-12, 6, {"r":1.9,"h":42,"glyph":"database","label":"50 Real Files","tags":[{"text":"typos + scans","tone":"amber"}]}),
            "core": block(3, 0, {"color":"blue","glyph":"cpu","s":4.2,"h":46,"label":["Parser +","Matcher"]}),
            "out": block(14, 0, {"color":"green","glyph":"shield","s":3.4,"h":38,"label":["Handles","Edge Cases"]}),
          },
          links: {
            "tc": link("toy", "core", ["toy","core"], {"heads":"end","style":"dashed"}),
            "rc": link("real", "core", ["real","core"], {"heads":"end","label":"truth"}),
            "co": link("core", "out", ["core","out"], {"heads":"end"}),
          },
          flows: [
            {"route":["rc","co"],"kind":"req","rate":2.2},
          ],
        },
      },
      {
        short: "Mock edges",
        chapter: "technique",
        title: "Stub the edges behind clean interfaces — swap later",
        body: [
          "Keep velocity clean by wrapping non-core edges in tiny adapters: local SQLite, static env token (never on a public URL over real data), dry-run JSON sink.",
          "Swap stubs for real infra later without touching core logic.",
          "Leave clear <code>TODO(harden)</code> notes naming the prod swap (SQLite → Postgres, token → OIDC) so stubs never silently ship.",
        ],
        changes: ["+ Thin edge interfaces","+ Dry-run writeback sink"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"validated","errors":0},
        scene: {
          entities: {
            "auth": block(-12, -6, {"color":"yellow","glyph":"key","s":3.4,"h":32,"label":["Auth Stub","static token"],"tags":[{"text":"swap wk 2","tone":"amber"}]}),
            "core": block(0, 0, {"color":"green","glyph":"sparkles","s":4.6,"h":52,"label":["REAL Core","real data"],"tags":[{"text":"never fake","tone":"green"}]}),
            "sink": block(12, -6, {"color":"yellow","glyph":"inbox","s":3.4,"h":32,"label":["Dry-Run Sink","JSON log"],"tags":[{"text":"safe","tone":"green"}]}),
            "store": db(-12, 6, {"r":1.7,"h":32,"glyph":"database","label":"SQLite Local"}),
            "realDb": db(12, 6, {"r":1.7,"h":40,"glyph":"file","label":"Real Inputs"}),
          },
          links: {
            "ac": link("auth", "core", ["auth","core"], {"heads":"end","style":"dashed"}),
            "sc": link("store", "core", ["store","core"], {"heads":"end","style":"dashed"}),
            "rc": link("realDb", "core", ["realDb","core"], {"heads":"end"}),
            "cs": link("core", "sink", ["core","sink"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["rc"],"kind":"req","rate":2.2},
            {"route":["cs"],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Minimal UI",
        chapter: "technique",
        title: "Operators forgive plain CSS — never fake answers",
        body: [
          "Skip Figma sprints on Day 2. Ship one clear screen: <b>source doc left</b>, <b>output + confidence right</b>, and <b>Approve / Edit / Reject</b> buttons.",
          "Every operator edit yields free labeled eval data.",
          "Pair Approve/Edit/Reject buttons with a 1-click reason tag (<code>wrong_date</code>, <code>missing_row</code>) to speed error clustering.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"validated","errors":0},
        scene: {
          entities: {
            "src": block(-12, 0, {"color":"slab","glyph":"file","s":3.6,"h":38,"label":["Source PDF","left pane"]}),
            "ui": block(0, 0, {"color":"blue","glyph":"window","s":4.2,"h":46,"label":["Review UI","diff + reason"],"tags":[{"text":"ugly & fast","tone":"green"}]}),
            "fb": db(12, 0, {"r":1.8,"h":38,"glyph":"bookmark","label":"Edit Signals"}),
          },
          links: {
            "su": link("src", "ui", ["src","ui"], {"heads":"end"}),
            "uf": link("ui", "fb", ["ui","fb"], {"heads":"end","label":"approve/fix"}),
          },
          flows: [
            {"route":["su"],"kind":"req","rate":1.8},
            {"route":["uf"],"kind":"write","rate":1.5},
          ],
        },
      },
      {
        short: "Golden evals",
        chapter: "technique",
        title: "Lock 30–50 real labeled cases before tweaking prompts",
        body: [
          "Lock <b>30–50 real labeled examples</b> (normal, gnarly edge cases, plus 5 rejects) before tuning prompts — otherwise fixing case #14 quietly breaks #3.",
          "Split evals into dev vs holdout slices so prompt tuning never overfits to the same 10 familiar invoices.",
        ],
        callout: {"kind":"tip","text":"Even a 40-line script scoring 30 operator-checked cases beats 90% of AI prototypes."},
        changes: ["+ Golden eval harness (30–50 cases)"],
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "gold": db(-13, 0, {"r":1.9,"h":42,"glyph":"listChecks","label":"Golden Set (50)","tags":[{"text":"real labels","tone":"green"}]}),
            "runner": block(-1, 0, {"color":"purple","glyph":"flask","s":4.2,"h":46,"label":["Eval Runner","every commit"]}),
            "score": block(12, 0, {"color":"green","glyph":"chartLine","s":4,"h":46,"label":["Scorecard","acc · p95 · $"],"tags":[{"text":"no regressions","tone":"green"}]}),
          },
          links: {
            "gr": link("gold", "runner", ["gold","runner"], {"heads":"end","label":"fixtures"}),
            "rs": link("runner", "score", ["runner","score"], {"heads":"end","label":"diff"}),
          },
          flows: [
            {"route":["gr","rs"],"kind":"ping","rate":2},
          ],
        },
      },
      {
        short: "Eval scorecard",
        chapter: "technique",
        title: "Track real core quality alongside speed and edit rate",
        body: [
          "Demo honest numbers instead of cherry-picked screenshots. Show precision (<b>88% → 96%</b>), latency, and the exact remaining error bucket.",
        ],
        callout: {"kind":"insight","text":"Transparency accelerates deals — buyers trust honest failure analysis far more than flawless scripted demos."},
        metrics: {"timeToDemo":"3 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "v1": block(-11, 0, {"color":"yellow","glyph":"flask","s":3.8,"h":38,"label":["Day-3 Slice","baseline"]}),
            "v2": block(8, 0, {"color":"green","glyph":"trendingUp","s":4.2,"h":48,"label":["Week-2 Slice","tuned core"],"tags":[{"text":"proven lift","tone":"green"}]}),
            "card": panel({"x":0,"y":0}, "Core Eval Scorecard (n=50)", ["**Field exact match:** 78% -> 94%","**False approvals:** 6 -> 1","**p95 latency:** 4.2s -> 1.9s","**Cost / 100 docs:** $1.40 -> $0.42","= **Operator edits:** -64% vs Day 3"], {"icon":"chartLine"}),
          },
          links: {
            "vv": link("v1", "v2", ["v1","v2"], {"heads":"end","label":"iterate on failures"}),
          },
          flows: [
            {"route":["vv"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Shadow mode",
        chapter: "solution",
        title: "Run next to live traffic with zero blast radius",
        body: [
          "Run in <span class=\"term\">shadow mode</span> alongside live queues: log what your slice <i>would</i> do and diff against human decisions with zero writeback risk.",
          "Track disagreement rate daily during shadow mode; hit agreed accuracy targets before enabling any live mutation.",
        ],
        changes: ["+ Shadow diff vs humans","+ Zero writeback risk"],
        metrics: {"timeToDemo":"4 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "live": db(-13, 0, {"r":1.8,"h":40,"glyph":"inbox","label":"Daily Tickets"}),
            "human": block(0, -6, {"color":"blue","glyph":"user","s":3.8,"h":40,"label":["Human Ops","prod truth"]}),
            "bot": block(0, 6, {"color":"purple","glyph":"bot","s":3.8,"h":40,"label":["Shadow Slice","read-only"],"tags":[{"text":"zero risk","tone":"green"}]}),
            "diff": block(13, 0, {"color":"green","glyph":"split","s":4,"h":44,"label":["Disagreement","Log"]}),
          },
          links: {
            "lh": link("live", "human", ["live","human"], {"heads":"end"}),
            "lb": link("live", "bot", ["live","bot"], {"heads":"end"}),
            "hd": link("human", "diff", ["human","diff"], {"heads":"end"}),
            "bd": link("bot", "diff", ["bot","diff"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"fanout":true,"routes":[{"path":["lh","hd"]},{"path":["lb","bd"]}],"kind":"req","rate":1.6},
          ],
        },
      },
      {
        short: "Watch, don’t pitch",
        chapter: "solution",
        title: "Hand over the mouse and let complaints write Week 2",
        body: [
          "Don’t narrate for 45 minutes. Hand over the mouse, watch the operator process <b>three real items</b> silently, and turn every hesitation into Week 2’s backlog.",
          "Notice which screen fields operators copy out into other tools — those signals tell you what integration belongs next.",
        ],
        metrics: {"timeToDemo":"4 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "build": block(-12, 0, {"color":"green","glyph":"code","s":3.8,"h":40,"label":["Ship Slice","48h cycle"]}),
            "user": device(0, 0, {"w":6,"d":6,"label":"operator drives!","tags":[{"text":"silent notes","tone":"amber"}]}),
            "spec": block(12, 0, {"color":"purple","glyph":"refresh","s":3.8,"h":40,"label":["Fix Top","Friction"]}),
          },
          links: {
            "bu": link("build", "user", ["build","user"], {"heads":"end","label":"hands on"}),
            "us": link("user", "spec", ["user","spec"], {"heads":"end","label":"real gaps"}),
            "sb": link("spec", "build", ["spec","build"], {"heads":"end","style":"dashed","label":"next 48h"}),
          },
          flows: [
            {"route":["bu","us","sb"],"kind":"res","rate":1.9},
          ],
        },
      },
      {
        short: "Kill or pivot",
        chapter: "solution",
        title: "Timebox slices to 3 days so dead ends stay cheap",
        body: [
          "Timeboxing slices to 3 days keeps dead ends cheap. If accuracy caps at 60% in shadow mode, pivot on Day 4 (e.g., human-in-the-loop assist) instead of polishing a loser.",
          "Capture concrete learnings before closing any dead-end branch so the next customer benefits immediately.",
        ],
        metrics: {"timeToDemo":"3 days","rework":"small","quality":"verified","errors":0},
        scene: {
          entities: {
            "tryA": block(-11, -6, {"color":"orange","glyph":"ban","s":3.6,"h":32,"label":["Auto-Approve","60% acc · kill"],"heat":0.75,"tags":[{"text":"fail fast","tone":"red"}]}),
            "tryB": block(-11, 6, {"color":"green","glyph":"userCheck","s":4,"h":44,"label":["Copilot Assist","saves 80%"],"tags":[{"text":"ship THIS","tone":"green"}]}),
            "ops": crowd(4, 15, -5, 5, 6, "happy ops team"),
          },
          links: {
            "bo": link("tryB", "ops", ["tryB","ops"], {"heads":"end","label":"adopted!"}),
          },
          flows: [
            {"route":["bo"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Ready to harden",
        chapter: "recap",
        title: "When users ask for it on Monday, earn production rails",
        body: [
          "When operators say <i>“don’t turn this off”</i> and golden evals hold steady, freeze scope and swap stubs for production reliability rails.",
          "Freeze the acceptance metric before hardening begins so scope creep cannot sneak back in while building reliability rails.",
        ],
        callout: {"kind":"next","text":"Next: <b>Prototype → Production Checklist</b> — timeouts, auth, OTel, and backups."},
        metrics: {"timeToDemo":"2 days","rework":"low","quality":"verified","errors":0},
        scene: {
          entities: {
            "slice": block(-12, 0, {"color":"green","glyph":"packageCheck","s":4,"h":44,"label":["Proven Slice","eval ≥ 94%"],"tags":[{"text":"value locked","tone":"green"}]}),
            "gate": block(0, 0, {"color":"purple","glyph":"listChecks","s":4.2,"h":48,"label":["Hardening","Checklist"]}),
            "prod": block(12, 0, {"color":"blue","glyph":"rocket","s":4.2,"h":48,"label":["Monday","Production"]}),
          },
          links: {
            "sg": link("slice", "gate", ["slice","gate"], {"heads":"end","label":"freeze scope"}),
            "gp": link("gate", "prod", ["gate","prod"], {"heads":"end","label":"launch"}),
          },
          flows: [
            {"route":["sg","gp"],"kind":"res","rate":2.2},
          ],
        },
      },
    ],
  },
  "production-hardening": {
    id: "production-hardening",
    title: "Prototype → Production Checklist",
    summary: "Turn a Friday demo into Monday-proof software with timeouts, jittered retries, idempotency, auth, DLQs, OTel traces, backups, flags, and 3× load tests.",
    minutes: 6,
    level: "intermediate",
    metrics: ["avail","mttr","errors","secReview"],
    legend: [["req","live traffic"],["write","telemetry / backup"],["slow","retry / DLQ"],["poison","demo crash"],["res","protected flow"]],
    goals: [
      {"text":"See why happy-path demos fail on Monday traffic","step":0},
      {"text":"Apply all 6 core reliability & security rails","step":1},
      {"text":"Add timeouts, jittered retries, idempotency & breakers","step":2},
      {"text":"Instrument OTel traces, SLO burn alerts & backups","step":8},
      {"text":"Pass a 3× peak load test before calling it ready","step":11},
    ],
    steps: [
      {
        short: "Fragile demo",
        chapter: "problem",
        title: "Why happy-path demos explode on Monday traffic",
        body: [
          "Demos thrive on 3 small files and office Wi-Fi. Production throws 50 MB PDFs, 60-second vendor hangs, duplicate webhooks, and zero logs.",
        ],
        callout: {"kind":"warn","text":"Treat “works on Friday demo” as step 50%, never done. Production reliability is what protects renewals."},
        metrics: {"avail":92,"mttr":"4 hours","errors":11,"secReview":"blocked"},
        scene: {
          entities: {
            "users": crowd(-15, -6, -6, 6, 6, "Monday traffic"),
            "demo": block(5, 0, {"color":"orange","glyph":"alert","s":4.6,"h":50,"label":["Prototype","no timeouts"],"heat":0.88,"tags":[{"text":"no logs · no auth","tone":"red"}]}),
          },
          links: {
            "ud": link("users", "demo", ["users","demo"], {"heads":"end","fail":0.35,"label":"35% crash"}),
          },
          flows: [
            {"route":["ud"],"kind":"poison","rate":3},
          ],
        },
      },
      {
        short: "Six rails",
        chapter: "solution",
        title: "Wrap the core with the 6 boring launch essentials",
        body: [
          "Tick six boring rails before launch: <b>1)</b> timeouts, jittered retries & idempotency; <b>2)</b> AuthN/AuthZ & rate limits; <b>3)</b> validation & DLQs; <b>4)</b> OTel & SLO alerts; <b>5)</b> tested backups; <b>6)</b> feature flags & rollback.",
        ],
        changes: ["+ Auth + rate limits","+ Timeouts + retries + idem","+ Traces + backup + flags"],
        metrics: {"avail":99.95,"mttr":"5 min","errors":0.05,"secReview":"approved"},
        scene: {
          entities: {
            "prod": zone(-18, 18, -10, 10, "HARDENED PRODUCTION CORE"),
            "gate": block(-12, 0, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Auth +","Rate Limit"]}),
            "core": block(0, 0, {"color":"blue","glyph":"server","s":4.4,"h":48,"label":["Core App","timeouts ✓"],"tags":[{"text":"idempotent","tone":"green"}]}),
            "obs": db(12, -6, {"r":1.7,"h":36,"glyph":"activity","label":"OTel & Alerts"}),
            "bak": db(12, 6, {"r":1.7,"h":36,"glyph":"database","label":"Backups + Flag"}),
          },
          links: {
            "gc": link("gate", "core", ["gate","core"], {"heads":"end"}),
            "co": link("core", "obs", ["core","obs"], {"heads":"end"}),
            "cb": link("core", "bak", ["core","bak"], {"heads":"end"}),
          },
          flows: [
            {"route":["gc"],"kind":"req","rate":2.8},
            {"route":["co"],"kind":"write","rate":2},
            {"route":["cb"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Timeouts",
        chapter: "technique",
        title: "Rail 1a: Every outbound call gets an explicit deadline",
        body: [
          "One hung dependency without a timeout pins every thread. Set explicit <b>connect</b> (2 s) and <b>read</b> (8 s) timeouts on HTTP, DB, and LLM clients, propagating remaining deadlines downstream.",
          "Remember DB pool wait timeouts too — a saturated connection pool hangs requests even when SQL queries take 5 ms.",
        ],
        metrics: {"avail":99.1,"mttr":"30 min","errors":1.8,"secReview":"pending"},
        scene: {
          entities: {
            "users": crowd(-15, -8, -5, 5, 5, "callers"),
            "core": block(-1, 0, {"color":"blue","glyph":"timer","s":4.2,"h":46,"label":["Core App","deadline 8s"],"cpu":0.42,"tags":[{"text":"no thread hang","tone":"green"}]}),
            "ext": block(12, 0, {"color":"orange","glyph":"hourglass","s":3.8,"h":42,"label":["Slow Vendor","hangs 60s"],"heat":0.85}),
          },
          links: {
            "uc": link("users", "core", ["users","core"], {"heads":"end"}),
            "ce": link("core", "ext", ["core","ext"], {"heads":"end","style":"dashed","label":"cut at 8s","fail":0.25}),
          },
          flows: [
            {"route":["uc"],"kind":"req","rate":2.2},
            {"route":["ce"],"kind":"slow","rate":1.2},
          ],
        },
      },
      {
        short: "Jittered retry",
        chapter: "technique",
        title: "Rail 1b: Exponential backoff + random jitter prevents storms",
        body: [
          "Retry only transient errors (<code>429/502/503</code>), cap at 2–3 attempts, and add <b>exponential backoff + random jitter</b> so 500 clients never stampede together.",
          "Emit a retry counter metric; climbing retries warn you of upstream brownouts before hard 5xx alerts fire.",
        ],
        callout: {"kind":"warn","text":"3 retries × 3 nested layers = <b>4³ = 64× traffic</b> during outages. Budget retries at one layer."},
        metrics: {"avail":99.5,"mttr":"20 min","errors":0.9,"secReview":"pending"},
        scene: {
          entities: {
            "c1": block(-12, -6, {"color":"blue","glyph":"replay","s":3.4,"h":36,"label":["Retry","jitter +240ms"]}),
            "c2": block(-12, 6, {"color":"blue","glyph":"replay","s":3.4,"h":36,"label":["Retry","jitter +610ms"]}),
            "q": queue(-1, 0, 4, [0,-1], {"label":"smoothed wave"}),
            "ext": block(12, 0, {"color":"green","glyph":"server","s":4,"h":44,"label":["Vendor API","recovers ✓"],"cpu":0.52}),
          },
          links: {
            "l1": link("c1", "q", ["c1","q"], {"heads":"end"}),
            "l2": link("c2", "q", ["c2","q"], {"heads":"end"}),
            "qe": link("q", "ext", ["q","ext"], {"heads":"end","label":"max 3 tries"}),
          },
          flows: [
            {"route":["l1","qe"],"kind":"slow","rate":1.1},
            {"route":["l2","qe"],"kind":"slow","rate":1},
          ],
        },
      },
      {
        short: "Idempotency",
        chapter: "technique",
        title: "Rail 1c: Make retries safe with Idempotency-Key",
        body: [
          "Webhooks duplicate and users double-tap Submit. Enforce a unique <span class=\"term\">Idempotency-Key</span> in Postgres or Redis so retries return the stored result with zero duplicate side effects.",
          "Expire idempotency records safely (e.g., 24–72 h TTL) and claim the key with a unique insert before the side effect. Return, for example, <code>422</code> for a different payload and <code>409</code> while the first runs.",
        ],
        changes: ["+ Unique Idempotency-Key"],
        metrics: {"avail":99.8,"mttr":"15 min","errors":0.2,"secReview":"pending"},
        scene: {
          entities: {
            "hook": device(-13, 0, {"w":6,"d":6,"label":"webhook ×2","tags":[{"text":"same key","tone":"amber"}]}),
            "core": block(-1, 0, {"color":"blue","glyph":"key","s":4.2,"h":46,"label":["Dedupe Check","unique key"]}),
            "idem": db(-1, -9, {"r":1.6,"h":30,"glyph":"lock","label":"Key Store"}),
            "db": db(12, 0, {"r":1.9,"h":42,"glyph":"database","label":"Ledger","tags":[{"text":"written once ✓","tone":"green"}]}),
          },
          links: {
            "hc": link("hook", "core", ["hook","core"], {"heads":"end","label":"evt_abc ×2"}),
            "ci": link("core", "idem", ["core","idem"], {"heads":"both"}),
            "cd": link("core", "db", ["core","db"], {"heads":"end","label":"1 write"}),
          },
          flows: [
            {"route":["hc"],"kind":"req","rate":2.2},
            {"route":["ci"],"kind":"ping","rate":1.5,"bounce":true},
            {"route":["cd"],"kind":"write","rate":0.9},
          ],
        },
      },
      {
        short: "Circuit breaker",
        chapter: "technique",
        title: "Stop cascading failures with a circuit breaker",
        body: [
          "When a dependency fails >50% over 30 s, trip a <span class=\"term\">circuit breaker</span> OPEN to fail fast or queue async work — probing once after cool-down to recover automatically.",
          "Expose breaker state (<code>CLOSED/OPEN/HALF-OPEN</code>) in dashboards so on-call immediately knows which vendor tripped.",
        ],
        metrics: {"avail":99.85,"mttr":"12 min","errors":0.15,"secReview":"pending"},
        scene: {
          entities: {
            "core": block(-12, 0, {"color":"green","glyph":"server","s":4,"h":44,"label":["Core App","stays healthy"],"cpu":0.34}),
            "cb": block(0, 0, {"color":"purple","glyph":"power","s":4,"h":44,"label":["Breaker","OPEN · 30s"],"tags":[{"text":"fast fallback","tone":"amber"}]}),
            "bad": block(12, -6, {"color":"orange","glyph":"unplug","s":3.6,"h":36,"label":["Vendor API","down 503"],"heat":0.9}),
            "q": queue(12, 6, 4, [0,-1], {"label":"async replay"}),
          },
          links: {
            "cc": link("core", "cb", ["core","cb"], {"heads":"end"}),
            "cb1": link("cb", "bad", ["cb","bad"], {"heads":"end","style":"dashed","label":"probe 1/30s","fail":0.8}),
            "cq": link("cb", "q", ["cb","q"], {"heads":"end","label":"fallback"}),
          },
          flows: [
            {"route":["cc"],"kind":"req","rate":2},
            {"route":["cq"],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Auth + limits",
        chapter: "technique",
        title: "Rail 2: Edge AuthN/AuthZ, RBAC & per-tenant rate limits",
        body: [
          "Swap static tokens for SSO, enforce <b>server-side RBAC</b> on every route, scope queries by <code>tenant_id</code>, and add token-bucket limits so one buggy script can’t starve neighbors.",
          "Default deny on every new endpoint: require explicit role declarations rather than relying on forgotten middleware.",
        ],
        changes: ["+ SSO / RBAC middleware","+ Token-bucket limits"],
        metrics: {"avail":99.9,"mttr":"10 min","errors":0.1,"secReview":"ready"},
        scene: {
          entities: {
            "users": crowd(-15, -8, -5, 5, 6, "mixed tenants"),
            "gate": block(-2, 0, {"color":"green","glyph":"shield","s":4.4,"h":50,"label":["API Gateway","RBAC + Limit"],"tags":[{"text":"100 req/s/tenant","tone":"green"}]}),
            "core": block(12, -5, {"color":"blue","glyph":"server","s":3.8,"h":40,"label":["App API","scoped"],"cpu":0.45}),
            "drop": block(12, 7, {"color":"orange","glyph":"ban","s":3.4,"h":30,"label":["429 Shed","noisy script"]}),
          },
          links: {
            "ug": link("users", "gate", ["users","gate"], {"heads":"end"}),
            "gc": link("gate", "core", ["gate","core"], {"heads":"end","label":"allowed"}),
            "gd": link("gate", "drop", ["gate","drop"], {"heads":"end","style":"dashed","label":"throttled"}),
          },
          flows: [
            {"route":["ug","gc"],"kind":"res","rate":2.3},
            {"route":["gd"],"kind":"poison","rate":0.7},
          ],
        },
      },
      {
        short: "Caps + DLQ",
        chapter: "technique",
        title: "Rail 3: Validate inputs, cap payloads & isolate poison jobs",
        body: [
          "Check <code>Content-Length</code> and MIME before buffering, validate payloads with Zod/Pydantic, cap AI token/loop budgets, and route poison jobs past 3 retries into a <span class=\"term\">DLQ</span>.",
          "Include raw input pointer, error code, and retry count on DLQ rows so ops can inspect and replay batches cleanly.",
        ],
        metrics: {"avail":99.92,"mttr":"8 min","errors":0.08,"secReview":"ready"},
        scene: {
          entities: {
            "in": device(-13, 0, {"w":6,"d":6,"label":"50 MB PDF / bad JSON"}),
            "val": block(-2, 0, {"color":"purple","glyph":"filter","s":4,"h":44,"label":["Schema +","Size Cap"]}),
            "wrk": block(11, -6, {"color":"green","glyph":"check","s":3.8,"h":40,"label":["Clean Jobs","processed"]}),
            "dlq": queue(11, 6, 3, [0,-1], {"label":"DLQ inspect"}),
          },
          links: {
            "iv": link("in", "val", ["in","val"], {"heads":"end"}),
            "vw": link("val", "wrk", ["val","wrk"], {"heads":"end","label":"valid"}),
            "vd": link("val", "dlq", ["val","dlq"], {"heads":"end","style":"dashed","label":"3 fails"}),
          },
          flows: [
            {"route":["iv","vw"],"kind":"req","rate":2.1},
            {"route":["vd"],"kind":"poison","rate":0.6},
          ],
        },
      },
      {
        short: "OTel traces",
        chapter: "technique",
        title: "Rail 4a: Structured logs + distributed traces answer “why?” in 60s",
        body: [
          "Emit structured JSON logs with <code>trace_id</code>, <code>tenant_id</code>, and <code>request_id</code>, plus OTel spans across HTTP, DB, queue, and LLM hops.",
          "Track <b>RED metrics</b>: Rate, Errors, Duration (p50/p95/p99).",
        ],
        callout: {"kind":"insight","text":"Propagate <code>trace_id</code> inside queue message headers too — async worker failures should stay linked to the originating HTTP request."},
        changes: ["+ OpenTelemetry SDK","+ Structured JSON logs"],
        metrics: {"avail":99.95,"mttr":"5 min","errors":0.05,"secReview":"approved"},
        scene: {
          entities: {
            "gate": block(-13, 0, {"color":"blue","glyph":"route","s":3.6,"h":38,"label":["Gateway","trace_id"]}),
            "core": block(-1, 0, {"color":"blue","glyph":"server","s":4,"h":44,"label":["Core API","span #2"]}),
            "db": db(11, -6, {"r":1.7,"h":34,"glyph":"database","label":"DB span #3"}),
            "obs": db(11, 6, {"r":1.9,"h":42,"glyph":"activity","label":"OTel Backend","tags":[{"text":"60s triage","tone":"green"}]}),
          },
          links: {
            "gc": link("gate", "core", ["gate","core"], {"heads":"end","label":"W3C header"}),
            "cd": link("core", "db", ["core","db"], {"heads":"end"}),
            "go": link("gate", "obs", ["gate","obs"], {"heads":"end","style":"dashed"}),
            "co": link("core", "obs", ["core","obs"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["gc","cd"],"kind":"req","rate":2.2},
            {"route":["go"],"kind":"write","rate":1.2},
            {"route":["co"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "SLO alerts",
        chapter: "technique",
        title: "Rail 4b: Page on SLO burn rate — not noisy CPU spikes",
        body: [
          "Skip noisy CPU pages. Set user-facing SLOs (e.g., <b>99.9%</b>, <b>p95 &lt; 1.5 s</b>), alert on burn rate, and embed a short runbook link inside every page.",
          "Alert on symptom (users failing checkout) rather than cause (single pod CPU), preventing noisy false pages.",
        ],
        metrics: {"avail":99.95,"mttr":"5 min","errors":0.05,"secReview":"approved"},
        scene: {
          entities: {
            "obs": db(-12, 0, {"r":1.8,"h":40,"glyph":"activity","label":"Metrics Stream"}),
            "slo": block(0, 0, {"color":"purple","glyph":"gauge","s":4.2,"h":46,"label":["SLO Evaluator","99.9% · p95"],"tags":[{"text":"burn rate","tone":"green"}]}),
            "page": block(12, -5, {"color":"orange","glyph":"siren","s":3.6,"h":38,"label":["Page +","Runbook"]}),
            "ok": block(12, 6, {"color":"green","glyph":"bell","s":3.6,"h":34,"label":["Slack Info","quiet night"]}),
          },
          links: {
            "os": link("obs", "slo", ["obs","slo"], {"heads":"end"}),
            "sp": link("slo", "page", ["slo","page"], {"heads":"end","style":"dashed","label":"fast burn"}),
            "sk": link("slo", "ok", ["slo","ok"], {"heads":"end","label":"budget ok"}),
          },
          flows: [
            {"route":["os"],"kind":"write","rate":2},
            {"route":["sk"],"kind":"ping","rate":1.1},
          ],
        },
      },
      {
        short: "Backups & flags",
        chapter: "technique",
        title: "Rail 5 & 6: Tested backups + 2-minute feature-flag rollback",
        body: [
          "Untested backups are wishes — run monthly PITR restore drills into scratch DBs.",
          "Wrap risky changes in <span class=\"term\">feature flags</span> so rollback takes 5 s instead of a 20-min rebuild.",
          "Practice rolling back one flag during staging drills so nobody hesitates during a real incident.",
        ],
        changes: ["+ Automated PITR backup","+ Kill-switch feature flag"],
        metrics: {"avail":99.95,"mttr":"2 min","errors":0.03,"secReview":"approved"},
        scene: {
          entities: {
            "flag": block(-12, -5, {"color":"purple","glyph":"toggle","s":3.8,"h":40,"label":["Feature Flag","instant OFF"],"tags":[{"text":"5s rollback","tone":"green"}]}),
            "core": block(0, 0, {"color":"blue","glyph":"server","s":4.2,"h":46,"label":["Core App","v1.4"]}),
            "db": db(12, -5, {"r":1.8,"h":40,"glyph":"database","label":"Primary DB"}),
            "bak": db(12, 6, {"r":1.8,"h":38,"glyph":"replay","label":"PITR Backup","tags":[{"text":"restore tested","tone":"green"}]}),
          },
          links: {
            "fc": link("flag", "core", ["flag","core"], {"heads":"end","label":"kill switch"}),
            "cd": link("core", "db", ["core","db"], {"heads":"end"}),
            "dbak": link("db", "bak", ["db","bak"], {"heads":"end","style":"dashed","label":"nightly drill"}),
          },
          flows: [
            {"route":["fc"],"kind":"ping","rate":1.2},
            {"route":["cd"],"kind":"write","rate":1.8},
            {"route":["dbak"],"kind":"write","rate":0.8},
          ],
        },
      },
      {
        short: "3× load test",
        chapter: "recap",
        title: "Hammer staging at 3× peak before saying “it’s ready”",
        body: [
          "Run a 15-min k6/Locust load test against prod-sized staging at <b>3× peak traffic</b>, plus one spike and one vendor timeout drill.",
          "Record peak latency, DB CPU, and memory curve from the 3× test inside your launch readiness doc.",
        ],
        callout: {"kind":"next","text":"Next: <b>Passing Security &amp; SOC 2 Reviews</b> to clear procurement fast."},
        metrics: {"avail":99.95,"mttr":"5 min","errors":0.02,"secReview":"approved"},
        scene: {
          entities: {
            "k6": block(-12, 0, {"color":"purple","glyph":"zap","s":4,"h":44,"label":["k6 Load Test","3× peak"]}),
            "stg": block(4, 0, {"color":"green","glyph":"heartPulse","s":4.4,"h":48,"label":["Staging","passes ✓"],"cpu":0.58,"tags":[{"text":"ready to ship","tone":"green"}]}),
            "card": panel({"x":0,"y":0}, "Go-Live Gate (3× Peak)", ["**Availability:** 99.98% (SLO 99.9%)","**p95 latency:** 410ms (target <1.5s)","**Error rate:** 0.02%","**DLQ / lost writes:** 0","= **Rollback drill:** 1 min 40 sec"], {"icon":"packageCheck"}),
          },
          links: {
            "ks": link("k6", "stg", ["k6","stg"], {"heads":"both","label":"15 min soak"}),
          },
          flows: [
            {"route":["ks"],"kind":"res","rate":3.4,"bounce":true},
          ],
        },
      },
    ],
  },
  "enterprise-security-review": {
    id: "enterprise-security-review",
    title: "Passing Security & SOC 2 Reviews",
    summary: "Turn multi-month InfoSec blockers into 1-week approvals with a Day-1 Trust Pack, STRIDE, KMS, RLS proof, ZDR AI terms, SBOMs, and WORM audit logs.",
    minutes: 6,
    level: "intermediate",
    metrics: ["secReview","piiRisk","isolation","errors"],
    legend: [["res","encrypted / verified"],["ping","audit proof"],["slow","review stall"],["poison","threat / leak"]],
    goals: [
      {"text":"Understand why vague answers stall InfoSec reviews","step":0},
      {"text":"Deliver a Day-1 Trust Pack (DFD, TLS/KMS, SOC 2, SBOM)","step":1},
      {"text":"Write append-only WORM audit logs (who/what/when)","step":2},
      {"text":"Run STRIDE threat modeling & prove tenant isolation","step":7},
      {"text":"Tokenize PII & honor GDPR/HIPAA retention rules","step":8},
    ],
    steps: [
      {
        short: "InfoSec wall",
        chapter: "problem",
        title: "Great product — stalled 5 months in security review",
        body: [
          "CISOs reject <i>“we’re on AWS so we’re secure.”</i> Without exact proof of data flows, encryption, access, and detection, deals freeze for months.",
        ],
        callout: {"kind":"warn","text":"Every surprise vendor or logging SaaS discovered late restarts the entire CISO review clock."},
        metrics: {"secReview":"blocked","piiRisk":"unclear","isolation":"unclear","errors":0},
        scene: {
          entities: {
            "deal": device(-13, 0, {"w":6,"d":6,"label":"enterprise pilot"}),
            "ciso": block(5, 0, {"color":"orange","glyph":"shield","s":4.6,"h":50,"label":["InfoSec","200-Q Sheet"],"heat":0.78,"tags":[{"text":"missing proof","tone":"red"}]}),
          },
          links: {
            "dc": link("deal", "ciso", ["deal","ciso"], {"heads":"end","style":"dashed","label":"5-month stall"}),
          },
          flows: [
            {"route":["dc"],"kind":"slow","rate":1.1},
          ],
        },
      },
      {
        short: "Trust pack",
        chapter: "solution",
        title: "Hand InfoSec a complete Trust Pack on Day 1",
        body: [
          "Deliver a Day-1 <b>Trust Pack</b>: Data-Flow Diagram (DFD), TLS 1.3 + AES-256 KMS specs, SOC 2 / HIPAA / GDPR matrix, pen-test summary, and SBOM.",
          "Keep the Trust Pack versioned in one shared link updated quarterly so Sales never sends stale compliance PDFs.",
        ],
        changes: ["+ Data-flow diagram (DFD)","+ SOC 2 + pen-test proof"],
        metrics: {"secReview":"approved","piiRisk":"tokenized","isolation":"strict","errors":0},
        scene: {
          entities: {
            "pack": block(-13, 0, {"color":"green","glyph":"fileKey","s":4.4,"h":48,"label":["Trust Pack","SOC 2 + DFD"],"tags":[{"text":"TLS 1.3 · AES-256","tone":"green"}]}),
            "ciso": block(1, 0, {"color":"blue","glyph":"check","s":4.2,"h":46,"label":["CISO","Approved ✓"]}),
            "live": block(14, 0, {"color":"green","glyph":"rocket","s":3.6,"h":40,"label":["Go Live","Day 7"]}),
          },
          links: {
            "pc": link("pack", "ciso", ["pack","ciso"], {"heads":"end","label":"day-1 proof"}),
            "cl": link("ciso", "live", ["ciso","live"], {"heads":"end","label":"cleared"}),
          },
          flows: [
            {"route":["pc","cl"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "WORM audit log",
        chapter: "solution",
        title: "Every read, export & role change logged immutably",
        body: [
          "Stream <code>who, action, resource, IP, timestamp, request_id</code> to append-only <b>S3 Object Lock in compliance mode (WORM)</b> so no admin can rewrite history.",
          "Export audit streams straight into the customer’s SIEM (Splunk, Sentinel, Datadog) when requested during procurement.",
        ],
        callout: {"kind":"insight","text":"Log both sensitive <b>reads</b> and admin mutations — never log passwords or raw tokens."},
        changes: ["+ WORM audit store"],
        metrics: {"secReview":"approved","piiRisk":"none","isolation":"strict","errors":0},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"blue","glyph":"server","s":4,"h":44,"label":["App API","all events"]}),
            "log": db(2, 0, {"r":2,"h":46,"glyph":"scroll","label":"Immutable Log","tags":[{"text":"WORM · 7 yr","tone":"green"}]}),
            "siem": block(14, 0, {"color":"purple","glyph":"eye","s":3.6,"h":40,"label":["SIEM","anomaly alert"]}),
          },
          links: {
            "al": link("app", "log", ["app","log"], {"heads":"end","label":"who · what · when"}),
            "ls": link("log", "siem", ["log","siem"], {"heads":"end","style":"dashed","label":"stream"}),
          },
          flows: [
            {"route":["al"],"kind":"ping","rate":2.2},
            {"route":["ls"],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Threat model",
        chapter: "technique",
        title: "Run a 45-minute STRIDE review before writing IaC",
        body: [
          "Run a 45-min <b>STRIDE</b> review across trust boundaries: Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation of Privilege.",
          "Document concrete mitigations and accepted residual risks in a 1-page sheet reviewed alongside engineering leads.",
        ],
        metrics: {"secReview":"ready","piiRisk":"tokenized","isolation":"strict","errors":0},
        scene: {
          entities: {
            "bound": zone(-5, 16, -9, 9, "TRUST BOUNDARY · VPC"),
            "att": block(-14, 0, {"color":"orange","glyph":"skull","s":3.6,"h":36,"label":["STRIDE","6 threats"],"heat":0.7}),
            "edge": block(0, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["WAF + Auth","mitigated"]}),
            "core": block(12, 0, {"color":"blue","glyph":"lock","s":3.8,"h":42,"label":["Core API","hardened"],"tags":[{"text":"least priv","tone":"green"}]}),
          },
          links: {
            "ae": link("att", "edge", ["att","edge"], {"heads":"end","style":"dashed","label":"blocked"}),
            "ec": link("edge", "core", ["edge","core"], {"heads":"end","label":"verified"}),
          },
          flows: [
            {"route":["ae"],"kind":"poison","rate":1.2},
            {"route":["ec"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Data-flow map",
        chapter: "technique",
        title: "Draw every hop sensitive data takes — including third parties",
        body: [
          "Label every DFD arrow with <b>protocol</b> (TLS 1.3), <b>data class</b> (PII/PHI), <b>subprocessor</b> (LLM, email), and <b>retention</b>. Hidden vendors destroy auditor trust.",
          "Separate production, staging, and dev diagrams clearly; proving test environments hold zero real PII closes common findings.",
          "Include data-flow direction arrows showing whether customer sites pull from you or push inbound over TLS 1.3.",
        ],
        metrics: {"secReview":"ready","piiRisk":"tokenized","isolation":"strict","errors":0},
        scene: {
          entities: {
            "user": device(-15, 0, {"w":6,"d":6,"label":"browser"}),
            "app": block(-4, 0, {"color":"blue","glyph":"server","s":4,"h":44,"label":["App Server","TLS 1.3"]}),
            "db": db(8, -6, {"r":1.8,"h":38,"glyph":"database","label":"Postgres · US","tags":[{"text":"AES-256","tone":"green"}]}),
            "llm": block(8, 6, {"color":"purple","glyph":"sparkles","s":3.8,"h":38,"label":["LLM API","ZDR contract"],"tags":[{"text":"no training","tone":"green"}]}),
          },
          links: {
            "ua": link("user", "app", ["user","app"], {"heads":"end","label":"TLS 1.3"}),
            "ad": link("app", "db", ["app","db"], {"heads":"end","label":"PII · 90d"}),
            "al": link("app", "llm", ["app","llm"], {"heads":"end","label":"redacted"}),
          },
          flows: [
            {"route":["ua","ad"],"kind":"res","rate":1.9},
            {"route":["al"],"kind":"ping","rate":1.5},
          ],
        },
      },
      {
        short: "Encryption + KMS",
        chapter: "technique",
        title: "TLS 1.3 in transit, AES-256 envelope encryption + CMK at rest",
        body: [
          "Mandate TLS 1.3 + mTLS in transit and <b>KMS envelope encryption</b> at rest, supporting <b>CMK</b> for regulated banks. Store secrets in a vault with short-lived IAM roles.",
          "Document exact key-rotation cadence (90 d secrets, annual CMKs) and verify TLS 1.2/1.3 cipher suites with automated scans.",
        ],
        metrics: {"secReview":"ready","piiRisk":"masked","isolation":"strict","errors":0},
        scene: {
          entities: {
            "kms": block(-12, 0, {"color":"yellow","glyph":"keyhole","s":4,"h":46,"label":["Cloud KMS","CMK / 90d rot"],"tags":[{"text":"auto-rotate","tone":"green"}]}),
            "app": block(0, 0, {"color":"blue","glyph":"lock","s":4,"h":44,"label":["App Pod","TLS 1.3 / IAM"]}),
            "store": db(12, 0, {"r":1.9,"h":42,"glyph":"database","label":"Encrypted DB","tags":[{"text":"AES-256","tone":"green"}]}),
          },
          links: {
            "ka": link("kms", "app", ["kms","app"], {"heads":"both","label":"data key"}),
            "as": link("app", "store", ["app","store"], {"heads":"end","label":"ciphertext"}),
          },
          flows: [
            {"route":["ka"],"kind":"ping","rate":1.2,"bounce":true},
            {"route":["as"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "SSO + SCIM",
        chapter: "technique",
        title: "Zero shared passwords — SSO + instant SCIM offboarding",
        body: [
          "Eliminate shared passwords with <b>SAML/OIDC SSO + MFA</b>, instant <b>SCIM</b> offboarding, least-privilege RBAC, and time-boxed break-glass access.",
        ],
        callout: {"kind":"insight","text":"Just-in-time break-glass access with ticket IDs and auto-expiry satisfies auditors far better than standing admin accounts."},
        metrics: {"secReview":"approved","piiRisk":"masked","isolation":"strict","errors":0},
        scene: {
          entities: {
            "idp": block(-13, 0, {"color":"purple","glyph":"idCard","s":4.2,"h":48,"label":["Okta / Entra","SSO + MFA"],"tags":[{"text":"SCIM sync","tone":"green"}]}),
            "auth": block(0, 0, {"color":"green","glyph":"userCheck","s":4,"h":44,"label":["RBAC Engine","short tokens"]}),
            "api": block(12, 0, {"color":"blue","glyph":"server","s":3.8,"h":42,"label":["App API","per-role"]}),
          },
          links: {
            "ia": link("idp", "auth", ["idp","auth"], {"heads":"end","label":"SAML / SCIM"}),
            "aa": link("auth", "api", ["auth","api"], {"heads":"end","label":"JWT · 15m"}),
          },
          flows: [
            {"route":["ia"],"kind":"ping","rate":1.5},
            {"route":["aa"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Tenant isolation",
        chapter: "technique",
        title: "Prove mathematically that Tenant A can never read Tenant B",
        body: [
          "Prove cross-tenant safety at the storage layer (Postgres <b>RLS</b>, tenant-prefixed S3, or dedicated silos) backed by a CI negative test asserting <code>403 / 0 rows</code>.",
          "Confirm backup snapshots, vector indexes, Redis keys, and LLM prompt caches obey the identical tenant boundary.",
        ],
        changes: ["+ Postgres RLS","+ Cross-tenant CI test"],
        metrics: {"secReview":"approved","piiRisk":"masked","isolation":"strict","errors":0},
        scene: {
          entities: {
            "tA": block(-13, -6, {"color":"blue","glyph":"building","s":3.6,"h":36,"label":["Tenant A","token_A"]}),
            "tB": block(-13, 6, {"color":"purple","glyph":"building","s":3.6,"h":36,"label":["Tenant B","token_B"]}),
            "rls": block(0, 0, {"color":"green","glyph":"shield","s":4,"h":46,"label":["RLS Policy","tenant_id lock"],"tags":[{"text":"DB enforced","tone":"green"}]}),
            "dbA": db(13, -6, {"r":1.7,"h":36,"glyph":"database","label":"A Rows Only"}),
            "dbB": db(13, 6, {"r":1.7,"h":36,"glyph":"database","label":"B Rows Only"}),
          },
          links: {
            "ar": link("tA", "rls", ["tA","rls"], {"heads":"end"}),
            "br": link("tB", "rls", ["tB","rls"], {"heads":"end"}),
            "ra": link("rls", "dbA", ["rls","dbA"], {"heads":"end"}),
            "rb": link("rls", "dbB", ["rls","dbB"], {"heads":"end"}),
          },
          flows: [
            {"route":["ar","ra"],"kind":"res","rate":1.7,"tag":"RLS"},
            {"route":["br","rb"],"kind":"mine","rate":1.7},
          ],
        },
      },
      {
        short: "PII & ZDR",
        chapter: "technique",
        title: "Tokenize PII, pin regions & enforce zero LLM retention",
        body: [
          "Tokenize SSNs, emails, and MRNs before logs or LLM calls. Require contractual <b>Zero Data Retention (ZDR)</b> and no-training clauses from AI subprocessors, plus regional pinning.",
          "Record data-deletion SLAs (e.g., 30 days live + crypto-shredding backups) inside your DPA template upfront.",
          "Map every subprocessor’s DPA, region, and retention window in a single annex table.",
        ],
        metrics: {"secReview":"approved","piiRisk":"tokenized","isolation":"strict","errors":0},
        scene: {
          entities: {
            "raw": device(-13, 0, {"w":6,"d":6,"label":"raw PII input","tags":[{"text":"SSN · email","tone":"red"}]}),
            "vault": block(-1, 0, {"color":"green","glyph":"eyeOff","s":4.2,"h":46,"label":["PII Tokenizer","redacts fields"],"tags":[{"text":"EU pinned","tone":"green"}]}),
            "llm": block(12, -5, {"color":"purple","glyph":"sparkles","s":3.6,"h":36,"label":["LLM API","ZDR · clean"]}),
            "logs": db(12, 6, {"r":1.7,"h":34,"glyph":"scroll","label":"Masked Logs"}),
          },
          links: {
            "rv": link("raw", "vault", ["raw","vault"], {"heads":"end"}),
            "vl": link("vault", "llm", ["vault","llm"], {"heads":"end","label":"TOKEN_42"}),
            "vo": link("vault", "logs", ["vault","logs"], {"heads":"end","label":"no raw PII"}),
          },
          flows: [
            {"route":["rv"],"kind":"poison","rate":1.2},
            {"route":["vl"],"kind":"res","rate":1.9},
            {"route":["vo"],"kind":"write","rate":1.3},
          ],
        },
      },
      {
        short: "Control matrix",
        chapter: "technique",
        title: "Map real engineering controls to SOC 2, HIPAA & GDPR",
        body: [
          "Map every SOC 2, HIPAA, or GDPR control straight to verifiable artifacts (Terraform, IAM policies, WORM bucket, restore logs, BAA). Reuse the matrix across deals.",
          "Maintain fresh evidence links (Terraform IAM, restore drill screenshots, annual access review) to cut audit prep time 80%.",
        ],
        metrics: {"secReview":"approved","piiRisk":"tokenized","isolation":"strict","errors":0},
        scene: {
          entities: {
            "eng": block(-12, 0, {"color":"blue","glyph":"code","s":4,"h":44,"label":["IaC & Logs","live evidence"]}),
            "audit": block(10, 0, {"color":"green","glyph":"scale","s":4,"h":44,"label":["Auditor","verified ✓"]}),
            "card": panel({"x":0,"y":0}, "Compliance Control Matrix", ["**SOC 2 CC6:** SSO + SCIM + RBAC + RLS","**SOC 2 CC7:** OTel + SIEM + WORM logs","**SOC 2 A1:** PITR backup + restore test","**HIPAA:** BAA + PHI redaction + CMK","= **GDPR:** EU region + DSAR delete API"], {"icon":"shield"}),
          },
          links: {
            "ea": link("eng", "audit", ["eng","audit"], {"heads":"end","label":"artifact links"}),
          },
          flows: [
            {"route":["ea"],"kind":"ping","rate":2},
          ],
        },
      },
      {
        short: "SBOM & pen test",
        chapter: "technique",
        title: "Publish your SBOM, CI scans & annual pen-test summary",
        body: [
          "Automate SAST, CVE scans, image signing, and release <b>CycloneDX/SPDX SBOMs</b>. Pair with an annual third-party pen-test summary showing remediated highs/criticals.",
          "Publish clear vulnerability disclosure timelines (e.g., Critical 48 h, High 7 d, Medium 30 d) inside the Trust Pack.",
          "Attach clean CI badge outputs demonstrating automated secret scanning and zero committed API keys.",
        ],
        metrics: {"secReview":"approved","piiRisk":"none","isolation":"strict","errors":0},
        scene: {
          entities: {
            "ci": block(-13, 0, {"color":"blue","glyph":"workflow","s":4,"h":44,"label":["CI Pipeline","SAST + CVEs"]}),
            "sbom": block(-1, -5, {"color":"purple","glyph":"listOrdered","s":3.8,"h":38,"label":["SBOM","CycloneDX"]}),
            "pen": block(-1, 6, {"color":"yellow","glyph":"fingerprint","s":3.8,"h":38,"label":["Pen Test","0 open High"]}),
            "ok": block(12, 0, {"color":"green","glyph":"packageCheck","s":4.2,"h":48,"label":["Signed","Release ✓"],"tags":[{"text":"supply chain ok","tone":"green"}]}),
          },
          links: {
            "cs": link("ci", "sbom", ["ci","sbom"], {"heads":"end"}),
            "cp": link("ci", "pen", ["ci","pen"], {"heads":"end"}),
            "so": link("sbom", "ok", ["sbom","ok"], {"heads":"end"}),
            "po": link("pen", "ok", ["pen","ok"], {"heads":"end"}),
          },
          flows: [
            {"route":["cs","so"],"kind":"write","rate":1.5},
            {"route":["cp","po"],"kind":"ping","rate":1.3},
          ],
        },
      },
      {
        short: "Fast approval",
        chapter: "recap",
        title: "Security becomes a deal accelerator — not a bottleneck",
        body: [
          "Pre-answered CAIQ/SIG docs, clean DFDs, provable KMS + RLS, ZDR AI terms, SBOMs, and 7-year WORM audit logs turn security into a deal accelerator.",
          "<b>Interview takeaway:</b> proactive security architecture eliminates sales friction and protects customer trust permanently.",
        ],
        callout: {"kind":"next","text":"Next: <b>Turning Custom Work into Platform</b> — escape the 12-fork graveyard."},
        metrics: {"secReview":"approved","piiRisk":"none","isolation":"strict","errors":0},
        scene: {
          entities: {
            "zone": zone(-18, 18, -9, 9, "ENTERPRISE TRUST POSTURE"),
            "pack": block(-13, 0, {"color":"green","glyph":"fileKey","s":4,"h":44,"label":["Trust Pack","DFD + SOC 2"]}),
            "ctrl": block(-1, 0, {"color":"blue","glyph":"shield","s":4.2,"h":48,"label":["KMS · RLS","WORM Logs"],"tags":[{"text":"provable","tone":"green"}]}),
            "deal": block(12, 0, {"color":"green","glyph":"rocket","s":4.2,"h":48,"label":["Approved","in 7 Days!"],"tags":[{"text":"reusable","tone":"green"}]}),
          },
          links: {
            "pc": link("pack", "ctrl", ["pack","ctrl"], {"heads":"end"}),
            "cd": link("ctrl", "deal", ["ctrl","deal"], {"heads":"end"}),
          },
          flows: [
            {"route":["pc","cd"],"kind":"res","rate":2.3},
          ],
        },
      },
    ],
  },
  "platformization": {
    id: "platformization",
    title: "Turning Custom Work into Platform",
    summary: "Escape diverging customer forks using the Rule of Three, declarative config, narrow Adapter SDKs, deployment rings, and self-service handoffs.",
    minutes: 6,
    level: "advanced",
    metrics: ["forkCount","deployTime","rework","cost"],
    legend: [["res","shared upgrade"],["write","config / contract"],["ping","health / canary"],["poison","fork bug"]],
    goals: [
      {"text":"Avoid the bespoke customer-fork graveyard","step":0},
      {"text":"Rule of Three: abstract on customer #3, not #1","step":1},
      {"text":"Use declarative configs, adapter SDKs & hooks","step":3},
      {"text":"Protect upgrades with versioning, canaries & fleet OTel","step":6},
      {"text":"Leave clean runbooks & self-service handoff","step":10},
    ],
    steps: [
      {
        short: "Fork hell",
        chapter: "problem",
        title: "12 customers, 12 diverging codebases",
        body: [
          "Forking the repo per customer ships fast on Day 1 — and dies by Day 180. Every CVE patch gets cherry-picked 12 times while margins collapse.",
        ],
        callout: {"kind":"warn","text":"Forking turns software margins into consulting margins — every engineer gets trapped maintaining one-off branches."},
        metrics: {"forkCount":"12 forks","deployTime":"days","rework":"massive","cost":48000},
        scene: {
          entities: {
            "f1": block(-11, -9, {"color":"orange","glyph":"gitBranch","s":3.4,"h":34,"label":["Acme","fork v1.1"],"heat":0.72}),
            "f2": block(-11, 0, {"color":"orange","glyph":"gitBranch","s":3.4,"h":34,"label":["Globex","fork v1.4"],"heat":0.78}),
            "f3": block(-11, 9, {"color":"orange","glyph":"gitBranch","s":3.4,"h":34,"label":["Bank X","fork v0.9"],"heat":0.85}),
            "eng": device(11, 0, {"w":6,"d":6,"label":"drowning team","tags":[{"text":"12× patch work","tone":"red"}]}),
          },
          links: {
            "l1": link("f1", "eng", ["f1","eng"], {"heads":"end"}),
            "l2": link("f2", "eng", ["f2","eng"], {"heads":"end"}),
            "l3": link("f3", "eng", ["f3","eng"], {"heads":"end"}),
          },
          flows: [
            {"route":["l1"],"kind":"poison","rate":1.2},
            {"route":["l2"],"kind":"poison","rate":1.2},
            {"route":["l3"],"kind":"poison","rate":1.2},
          ],
        },
      },
      {
        short: "Rule of Three",
        chapter: "solution",
        title: "One core engine, thin customer plugins — abstract on #3",
        body: [
          "Apply the <b>Rule of Three</b>: bespoke on #1, spot overlap on #2, extract a clean <span class=\"term\">extension point</span> (config, adapter, hook) on #3.",
          "When customer #2 asks for something similar to #1, record the overlap as notes instead of rushing a bloated abstraction.",
        ],
        callout: {"kind":"insight","text":"No premature frameworks on Deal #1; no copy-paste fork debt by Deal #4."},
        changes: ["+ Single core platform","+ Thin customer adapters"],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":14000},
        scene: {
          entities: {
            "core": block(-11, 0, {"color":"green","glyph":"boxes","s":4.6,"h":52,"label":["Core","Platform"],"tags":[{"text":"1 codebase","tone":"green"}]}),
            "a1": block(9, -9, {"color":"blue","glyph":"puzzle","s":3.4,"h":34,"label":["Acme","config"]}),
            "a2": block(9, 0, {"color":"blue","glyph":"puzzle","s":3.4,"h":34,"label":["Globex","config"]}),
            "a3": block(9, 9, {"color":"blue","glyph":"puzzle","s":3.4,"h":34,"label":["Bank X","adapter"]}),
            "mtx": panel({"x":0,"y":0}, "Rule of Three Matrix", [], {"corner":"tr","icon":"scale","chart":"matrix","cols":["Bespoke (#1)","Config (#2)","Core (#3+)"],"rows":[{"label":"When","cells":[{"text":"Deal #1","tone":"neutral"},{"text":"Note overlap","tone":"warn"},{"text":"3rd ask","tone":"good"}]},{"label":"Codebase","cells":[{"text":"1-off code","tone":"warn"},{"text":"Flags/YAML","tone":"info"},{"text":"SDK / hook","tone":"good"}]},{"label":"Patching","cells":[{"text":"Fork risk","tone":"bad"},{"text":"1 deploy","tone":"good"},{"text":"1 deploy","tone":"good"}]}]}),
          },
          links: {
            "c1": link("core", "a1", ["core","a1"], {"heads":"end"}),
            "c2": link("core", "a2", ["core","a2"], {"heads":"end"}),
            "c3": link("core", "a3", ["core","a3"], {"heads":"end"}),
          },
          flows: [
            {"fanout":true,"routes":[{"path":["c1"]},{"path":["c2"]},{"path":["c3"]}],"kind":"res","rate":1.5},
          ],
        },
      },
      {
        short: "Find the seams",
        chapter: "technique",
        title: "Split invariant core mechanics from customer variance",
        body: [
          "Compare tenants side-by-side. Auth, queues, retries, audit logs, and state machines stay <b>invariant</b>; only field maps, endpoints, thresholds, and branding vary.",
          "Enforce lint rules or package boundaries so tenant-specific adapters can import core interfaces, never vice versa.",
        ],
        metrics: {"forkCount":"1 core","deployTime":"15 min","rework":"low","cost":18000},
        scene: {
          entities: {
            "inv": zone(-17, 1, -8, 8, "INVARIANT CORE"),
            "varZ": zone(5, 17, -8, 8, "TENANT VARIANCE"),
            "core": block(-8, 0, {"color":"green","glyph":"layers","s":4.4,"h":50,"label":["Auth · Queue","Audit · Retry"],"tags":[{"text":"shared 85%","tone":"green"}]}),
            "v1": block(11, -5, {"color":"yellow","glyph":"braces","s":3.4,"h":32,"label":["Field Map","per tenant"]}),
            "v2": block(11, 5, {"color":"yellow","glyph":"settings","s":3.4,"h":32,"label":["Thresholds","per tenant"]}),
          },
          links: {
            "cv1": link("core", "v1", ["core","v1"], {"heads":"end","label":"schema"}),
            "cv2": link("core", "v2", ["core","v2"], {"heads":"end","label":"policy"}),
          },
          flows: [
            {"route":["cv1"],"kind":"write","rate":1.4},
            {"route":["cv2"],"kind":"write","rate":1.2},
          ],
        },
      },
      {
        short: "Config over code",
        chapter: "technique",
        title: "Turn 80% of “custom features” into validated YAML/JSON",
        body: [
          "Move 80% of “custom tweaks” into schema-validated <b>YAML/JSON config</b> with dry-run diffs — never <code>if (tenant === \"acme\")</code> branches.",
          "Store config changes inside Git with JSON Schema checks so bad typos fail CI before touching any live tenant.",
        ],
        changes: ["+ Zero tenant if-branches","+ Validated config store"],
        metrics: {"forkCount":"1 core","deployTime":"3 min","rework":"low","cost":13000},
        scene: {
          entities: {
            "cfg": db(-13, 0, {"r":1.9,"h":42,"glyph":"file","label":"Tenant Configs","tags":[{"text":"JSON Schema","tone":"green"}]}),
            "val": block(-1, 0, {"color":"purple","glyph":"check","s":3.8,"h":42,"label":["Dry-Run","Validator"]}),
            "core": block(12, 0, {"color":"green","glyph":"server","s":4.4,"h":48,"label":["Core Runtime","no if(tenant)"],"tags":[{"text":"3 min rollout","tone":"green"}]}),
          },
          links: {
            "cv": link("cfg", "val", ["cfg","val"], {"heads":"end","label":"YAML PR"}),
            "vc": link("val", "core", ["val","core"], {"heads":"end","label":"hot reload"}),
          },
          flows: [
            {"route":["cv","vc"],"kind":"write","rate":1.9},
          ],
        },
      },
      {
        short: "Adapter SDK",
        chapter: "technique",
        title: "Wrap external systems behind a narrow versioned contract",
        body: [
          "Wrap ERPs and CRMs behind one narrow <span class=\"term\">Adapter SDK</span>: <code>fetchRecords()</code>, <code>upsertResult()</code>, <code>healthCheck()</code>, and <code>normalizeError()</code>.",
        ],
        callout: {"kind":"insight","text":"Narrow interfaces age best: keep auth, cursor paging, retries, and DLQ handling in shared runtime code — never duplicated inside adapters."},
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":14000},
        scene: {
          entities: {
            "core": block(-13, 0, {"color":"green","glyph":"boxes","s":4.4,"h":50,"label":["Core Engine","stable API"]}),
            "sdk": block(-1, 0, {"color":"purple","glyph":"puzzle","s":3.8,"h":44,"label":["Adapter SDK","4 methods"],"tags":[{"text":"contract test","tone":"green"}]}),
            "sap": block(12, -9, {"color":"blue","glyph":"database","s":3.4,"h":32,"label":["SAP","adapter"]}),
            "sf": block(12, 0, {"color":"blue","glyph":"globe","s":3.4,"h":32,"label":["Salesforce","adapter"]}),
            "erp": block(12, 9, {"color":"blue","glyph":"building","s":3.4,"h":32,"label":["NetSuite","adapter"]}),
          },
          links: {
            "cs": link("core", "sdk", ["core","sdk"], {"heads":"end"}),
            "s1": link("sdk", "sap", ["sdk","sap"], {"heads":"end"}),
            "s2": link("sdk", "sf", ["sdk","sf"], {"heads":"end"}),
            "s3": link("sdk", "erp", ["sdk","erp"], {"heads":"end"}),
          },
          flows: [
            {"route":["cs"],"kind":"req","rate":2.2},
            {"fanout":true,"routes":[{"path":["s1"]},{"path":["s2"]},{"path":["s3"]}],"kind":"res","rate":1.3},
          ],
        },
      },
      {
        short: "Hooks & webhooks",
        chapter: "technique",
        title: "Push the weird last 10% outside your core via signed webhooks",
        body: [
          "Keep quirky one-off rules (proprietary tax math) outside core via <b>signed outbound webhooks</b> or sandboxed hooks with strict timeouts.",
          "Include HMAC signing, request timeouts, and automatic retries on outbound hooks just like customer-facing webhooks.",
          "Document hook payloads with JSON Schema and ship one runnable example receiver repo for customer engineers.",
        ],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":13500},
        scene: {
          entities: {
            "core": block(-12, 0, {"color":"green","glyph":"server","s":4.4,"h":48,"label":["Core Platform","clean"]}),
            "hook": block(0, 0, {"color":"yellow","glyph":"send","s":3.8,"h":42,"label":["Webhook Gate","HMAC + 3s cap"]}),
            "cust": block(13, 0, {"color":"purple","glyph":"code","s":3.8,"h":40,"label":["Custom Rule","tenant side"],"tags":[{"text":"isolated","tone":"green"}]}),
          },
          links: {
            "ch": link("core", "hook", ["core","hook"], {"heads":"end"}),
            "hc": link("hook", "cust", ["hook","cust"], {"heads":"both","label":"signed POST"}),
          },
          flows: [
            {"route":["ch","hc"],"kind":"msg","rate":1.8,"bounce":true},
          ],
        },
      },
      {
        short: "Version contracts",
        chapter: "technique",
        title: "Upgrade safely with semver & expand-and-contract migrations",
        body: [
          "Version schemas with semver + <b>expand → migrate → contract</b>. Run CI contract tests against every live tenant’s config before merging.",
          "Keep old schema fields deprecated for at least one full release cycle so customer ops teams migrate smoothly.",
        ],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":13000},
        scene: {
          entities: {
            "ci": block(-13, 0, {"color":"blue","glyph":"gitPull","s":4,"h":44,"label":["Core PR","v2.3.0"]}),
            "test": block(-1, 0, {"color":"purple","glyph":"listChecks","s":4,"h":46,"label":["Contract CI","all 12 configs"],"tags":[{"text":"0 breaks","tone":"green"}]}),
            "reg": db(12, 0, {"r":1.9,"h":42,"glyph":"package","label":"Versioned Reg"}),
          },
          links: {
            "ct": link("ci", "test", ["ci","test"], {"heads":"end"}),
            "tr": link("test", "reg", ["test","reg"], {"heads":"end","label":"publish"}),
          },
          flows: [
            {"route":["ct","tr"],"kind":"ping","rate":2},
          ],
        },
      },
      {
        short: "Canary rings",
        chapter: "technique",
        title: "Roll core upgrades in progressive tenant rings",
        body: [
          "Roll core upgrades through <span class=\"term\">deployment rings</span>: staging → 1 friendly canary → 25% → 100%, auto-halting on any SLO drop.",
          "Always pick one internal tenant and one friendly design partner for Ring 0/1 before touching strategic enterprise accounts.",
        ],
        changes: ["+ Tenant deployment rings","+ Auto-halt on SLO drop"],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":12500},
        scene: {
          entities: {
            "rel": block(-13, 0, {"color":"purple","glyph":"rocket","s":4,"h":44,"label":["Core v2.3","artifact"]}),
            "r0": block(-2, -6, {"color":"green","glyph":"flask","s":3.4,"h":36,"label":["Ring 0","canary · 1"]}),
            "r1": block(-2, 6, {"color":"blue","glyph":"gauge","s":3.4,"h":36,"label":["Ring 1","25% tenants"]}),
            "r2": block(12, 0, {"color":"green","glyph":"check","s":4.2,"h":48,"label":["Ring 2","100% fleet"],"tags":[{"text":"auto-gated","tone":"green"}]}),
          },
          links: {
            "l0": link("rel", "r0", ["rel","r0"], {"heads":"end"}),
            "l1": link("r0", "r1", ["r0","r1"], {"heads":"end","label":"SLO ✓"}),
            "l2": link("r1", "r2", ["r1","r2"], {"heads":"end","label":"SLO ✓"}),
          },
          flows: [
            {"route":["l0","l1","l2"],"kind":"res","rate":1.9},
          ],
        },
      },
      {
        short: "Fleet telemetry",
        chapter: "technique",
        title: "One golden dashboard pinpoints core bug vs tenant quirk",
        body: [
          "Stamp every trace and metric with <code>tenant_id</code> and <code>adapter_version</code> so one dashboard separates core bugs from expired tenant certs.",
          "Compare error rate across adapter versions in one panel to spot regressions inside seconds of rollout.",
        ],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":12500},
        scene: {
          entities: {
            "a1": block(-13, -6, {"color":"green","glyph":"building","s":3.4,"h":34,"label":["Acme","99.99% ok"]}),
            "a2": block(-13, 6, {"color":"orange","glyph":"building","s":3.4,"h":34,"label":["Bank X","cert expired"],"heat":0.78}),
            "obs": db(0, 0, {"r":2,"h":46,"glyph":"activity","label":"Fleet OTel","tags":[{"text":"by tenant_id","tone":"green"}]}),
            "dash": block(12, 0, {"color":"blue","glyph":"chart","s":4,"h":44,"label":["Fleet View","1 pane"],"tags":[{"text":"instant isolate","tone":"green"}]}),
          },
          links: {
            "o1": link("a1", "obs", ["a1","obs"], {"heads":"end"}),
            "o2": link("a2", "obs", ["a2","obs"], {"heads":"end"}),
            "od": link("obs", "dash", ["obs","dash"], {"heads":"end"}),
          },
          flows: [
            {"route":["o1","od"],"kind":"ping","rate":1.4},
            {"route":["o2","od"],"kind":"poison","rate":1.1},
          ],
        },
      },
      {
        short: "Platform KPIs",
        chapter: "technique",
        title: "Measure whether FDE work is compounding into product",
        body: [
          "Track quarterly leverage: config-only onboarding %, days to tenant N, patch fan-out time, and % of field code upstreamed.",
          "Celebrate engineers who delete custom code by folding field wins cleanly into reusable platform modules.",
          "Review the top 3 recurring custom requests every quarter — they are your next high-ROI platform features.",
        ],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":12000},
        scene: {
          entities: {
            "fde": block(-12, 0, {"color":"blue","glyph":"hammer","s":4,"h":44,"label":["Field Work","upstreamed"]}),
            "core": block(10, 0, {"color":"green","glyph":"trendingUp","s":4.4,"h":50,"label":["Core Leverage","compounding"],"tags":[{"text":"10× speed","tone":"green"}]}),
            "card": panel({"x":0,"y":0}, "Platformization Scorecard", ["**Code forks:** 12 -> 1 core","**Onboard tenant N:** 6 wks -> 2 days","**Security patch fan-out:** 12 PRs -> 1","**Config-only asks:** 20% -> 82%","= **Monthly ops cost:** $48k -> $12k"], {"icon":"chart"}),
          },
          links: {
            "fc": link("fde", "core", ["fde","core"], {"heads":"end","label":"reusable primitives"}),
          },
          flows: [
            {"route":["fc"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Clean handoff",
        chapter: "solution",
        title: "Leave behind runbooks, dashboards & ownership — not dependency",
        body: [
          "Exit cleanly with IaC repo, CI/CD, SLO dashboards, rotation docs, a 2-page Day-2 runbook, and one rehearsed rollback walkthrough.",
        ],
        callout: {"kind":"tip","text":"If you cannot explain how to rotate a secret or replay a DLQ in two pages, simplify the operational surface."},
        changes: ["+ 2-page Day-2 runbook","+ Rehearsed rollback"],
        metrics: {"forkCount":"1 core","deployTime":"5 min","rework":"low","cost":12000},
        scene: {
          entities: {
            "fde": device(-13, 0, {"w":6,"d":6,"label":"FDE exit"}),
            "plat": block(-1, 0, {"color":"green","glyph":"book","s":4.4,"h":48,"label":["Platform +","2-pg Runbook"],"tags":[{"text":"self-owned","tone":"green"}]}),
            "team": crowd(9, 16, -6, 6, 6, "customer ops"),
          },
          links: {
            "fp": link("fde", "plat", ["fde","plat"], {"heads":"end","label":"transfer"}),
            "pt": link("plat", "team", ["plat","team"], {"heads":"end","label":"drill ✓"}),
          },
          flows: [
            {"route":["fp","pt"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Self-service",
        chapter: "recap",
        title: "Every deployment makes the core product faster for the next",
        body: [
          "Add self-service onboarding (validated config editor, dry-run sandbox, clear docs) so new divisions launch in afternoons — turning field work into compounding platform leverage.",
          "<b>Interview takeaway:</b> great FDEs turn every customer engagement into lasting leverage for the next ten.",
          "Include a sandbox dry-run mode where customer admins validate new mappings against sample rows safely before flipping live.",
        ],
        callout: {"kind":"tip","text":"Best compliment: <i>“We onboarded our newest division ourselves without emailing you.”</i>"},
        metrics: {"forkCount":"1 core","deployTime":"2 min","rework":"low","cost":10000},
        scene: {
          entities: {
            "zone": zone(-18, 18, -9, 9, "SELF-SERVICE PLATFORM FLYWHEEL"),
            "ui": device(-13, 0, {"w":6,"d":6,"label":"self-serve UI","tags":[{"text":"live validate","tone":"green"}]}),
            "core": block(-1, 0, {"color":"green","glyph":"boxes","s":4.6,"h":52,"label":["1 Core","Platform"],"tags":[{"text":"zero forks","tone":"green"}]}),
            "fleet": crowd(9, 16, -6, 6, 6, "happy customers"),
          },
          links: {
            "uc": link("ui", "core", ["ui","core"], {"heads":"end","label":"2-day setup"}),
            "cf": link("core", "fleet", ["core","fleet"], {"heads":"end","label":"1× upgrade"}),
          },
          flows: [
            {"route":["uc"],"kind":"write","rate":1.9},
            {"route":["cf"],"kind":"res","rate":2.6},
          ],
        },
      },
    ],
  },
};
