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
    summary: "How to find a customer's real problem, agree on one measure of success, and choose a small first piece to build.",
    minutes: 5,
    level: "beginner",
    metrics: ["timeToDemo","rework","quality","errors"],
    legend: [["req","workflow"],["res","high-leverage fix"],["slow","bottleneck"],["poison","scope creep"],["ping","validation"]],
    goals: [
      {"text":"Why building the requested list often fails","step":0},
      {"text":"How to watch the real work before writing code","step":1},
      {"text":"How to write one page with one measure, inputs and limits","step":2},
      {"text":"How to find rare cases and bad data early","step":6},
      {"text":"How to choose a small first piece and agree in writing","step":10},
    ],
    steps: [
      {
        short: "Wishlist trap",
        chapter: "problem",
        title: "The requested feature misses the real problem",
        body: ["A manager at a supplier asks you for an AI assistant that connects 6 systems. You build it for months. Nobody opens it.", "The real trouble was missing invoices, stuck in one spreadsheet. The manager asked for a <b>solution</b> and never described the <b>problem</b>."],
        callout: {"kind":"warn","text":"Do not start coding right after the first meeting. A wrong guess causes much extra work later."},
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
        title: "Watch one worker do the whole job",
        body: ["How do you find the real problem? Sit with the person who does the work, called an <b>operator</b>. Watch for 30 minutes.", "Draw each step and each change of screen. Circle the one step that costs the most time or money. This slow step is the <span class=\"term\">bottleneck</span>. Ignore the other steps in your first version."],
        callout: {"kind":"tip","text":"Ask: what breaks if we do nothing? Show me the last time. Which number proves success?"},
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
        title: "Agree on one page before you write code",
        body: ["Two weeks later, the manager says, \"I thought you would update our main system too.\" Who is right?", "Write one page first: the problem, one success number, the input data and a simple design. Add what you will <b>not</b> build. These are the <span class=\"term\">non-goals</span>. Send the page to everyone."],
        callout: {"kind":"insight","text":"45 minutes on this page can save 4 weeks of argument."},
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
        title: "Learn who can stop your project",
        body: ["The buyer wants money saved. The workers want fewer clicks. The security team wants no risk. You please two, and the third stops you in week 6.", "On the first day, list each person, what they want and what they can block. These people are your <span class=\"term\">stakeholders</span>. Note early which approvals you need."],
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
        title: "Ask to see real cases, not opinions",
        body: ["You ask, \"Would this help you?\" People politely say yes. That teaches you nothing.", "Instead, ask a worker to repeat their <b>last 3 real cases</b> while you watch. Count the screens, messages and spreadsheets. Save the errors and the cases that needed a manager. They become your first <span class=\"term\">test cases</span>."],
        callout: {"kind":"tip","text":"A file named <code>MASTER_V7_FINAL.xlsx</code> is often the real database."},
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
        title: "The simple process hides many special cases",
        body: ["The manager says the work has 3 steps. The worker then meets a missing order number, a crooked scan or a change sent by email.", "These are <span class=\"term\">exceptions</span>, the cases outside the normal path. Automate the common 80% well. Send the strange ones to a person."],
        callout: {"kind":"insight","text":"The 2 most common exceptions cause most of the manual work. Leave the rare ones for later."},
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
        title: "Read 50 real rows on the first day",
        body: ["The plan says each customer has one ID. The data says <code>ACME-1</code> in one place and <code>Acme Inc.</code> in another. Your demo fails.", "Before you promise a date, read 50 to 100 real rows. Look for empty values, mixed time zones and unexplained codes. This study is <span class=\"term\">data profiling</span>."],
        callout: {"kind":"warn","text":"A sample file can look clean when the real data is not."},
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
        title: "Choose a small problem that hurts often",
        body: ["You found five problems. Which one first? Score each: how much it hurts, times how often, divided by how hard the connections are.", "Pick a narrow one that you can prove in under 14 days. This first piece is your <span class=\"term\">wedge</span>. Start by only reading data. Permission to write into their systems takes months of approvals."],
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
        title: "Replace vague wishes with a measured number",
        body: ["\"Make it smarter\" cannot be tested. \"Cut the sorting time from 45 minutes to 5\" can.", "Write the value today, the target, and a limit that must hold. The limit is a <span class=\"term\">guardrail</span>, for example at least 98% correct on 50 checked cases."], callout: { kind: 'tip', text: "No data about today? Time 10 real cases with a stopwatch." },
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
        title: "Write down what the first version leaves out",
        body: ["In week 2, someone asks for a mobile app. Then for a custom sign-in page. The first version never ships.", "Write a list called <b>Out of Scope</b>. Put each item in a list for later, the <span class=\"term\">Phase 2 list</span>. Say what must happen before you start it."],
        callout: {"kind":"tip","text":"Say \"after review takes under 5 minutes\", not just \"no\"."},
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
        title: "Send a short summary within one day",
        body: ["Memory fades, and each person remembers the meeting differently. So send the one page within a day.", "It gives the problem, today's number, the data, the risks, the non-goals and a demo date on day 3. Then ask for two things: confirm the process, and give read access to 50 rows. This note is the <span class=\"term\">Day-1 memo</span>."],
        callout: {"kind":"insight","text":"A buyer who shares no rows and reads no page is not ready yet."},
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
        title: "Remember this",
        body: ["<ul><li><b>Watch before you build.</b> The real problem is in the daily work, not in the request.</li><li><b>Write one page.</b> One number, the data and the non-goals, agreed by everyone.</li><li><b>Start narrow.</b> Choose a small problem that hurts often, and only read data first.</li></ul>", "Use this before any custom project for a customer. A tiny, clear bug fix needs no full discovery."],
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
    summary: "How to build a small working version on real customer data in days, and then improve it with fast feedback.",
    minutes: 5,
    level: "intermediate",
    metrics: ["timeToDemo","rework","quality","errors"],
    legend: [["res","working slice"],["req","real input"],["slow","horizontal stall"],["ping","eval check"]],
    goals: [
      {"text":"Why building one layer at a time hides problems","step":0},
      {"text":"How to build a working path on real data by day 3","step":1},
      {"text":"How to keep the hard part real and simplify the rest","step":4},
      {"text":"How checked examples protect quality","step":6},
      {"text":"How to compare with daily work and learn every few days","step":8},
    ],
    steps: [
      {
        short: "Big bang",
        chapter: "problem",
        title: "Six weeks of work and nothing to click",
        body: ["A team builds an invoice reader for a customer. First they finish the whole database, then the server code, then the screens. They also set up sign-in.", "After weeks, nobody has seen one real result. In week 5, they learn that the customer's scanned files are unreadable."],
        callout: {"kind":"warn","text":"Busy background work feels safe. It does not show whether your idea works on the customer's data."},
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
        title: "Remember this",
        body: ["<ul><li><b>One real path first.</b> Send real data through the core to a simple screen within days.</li><li><b>Fake only the edges.</b> Keep the hard part real, and check it on fixed examples.</li><li><b>Show it early.</b> Compare it with daily work and let the workers try it.</li></ul>", "Use this to test a risky idea quickly. When users trust it, add timeouts, sign-in and backups before real use."],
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
    summary: "How to turn a working demo into software that survives slow services, repeated requests, failures and heavy traffic.",
    minutes: 6,
    level: "intermediate",
    metrics: ["avail","mttr","errors","secReview"],
    legend: [["req","live traffic"],["write","telemetry / backup"],["slow","retry / DLQ"],["poison","demo crash"],["res","protected flow"]],
    goals: [
      {"text":"Why a good demo can fail with real traffic","step":0},
      {"text":"The six basic protections to add before launch","step":1},
      {"text":"How to limit waiting, retry safely and stop calling dead services","step":2},
      {"text":"How to record requests, raise useful alerts and keep backups","step":8},
      {"text":"How to test with three times the busiest traffic","step":11},
    ],
    steps: [
      {
        short: "Fragile demo",
        chapter: "problem",
        title: "A good demo fails on a busy Monday",
        body: ["Your demo read 3 small files on office Wi-Fi, and the customer loved it.", "On Monday, workers upload 50 MB files. A supplier's service hangs for 60 seconds. Some messages arrive twice. The app stops, and you have no logs to show why."],
        callout: {"kind":"warn","text":"A demo that works is about half of the job. Customers renew when it keeps working."},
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
        title: "Add six basic protections before launch",
        body: ["The demo only handles the good case. Before launch, add the parts that handle the bad ones. Keep the main program and put these <b>around</b> it:", "timeouts and safe retries, sign-in and limits, input checks, records and alerts, tested backups, and switches to go back. This list is your <span class=\"term\">launch checklist</span>."],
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
        title: "Give every outside call a time limit",
        body: ["A supplier's service never answers. Each request waits for it, and soon no worker is free.", "Set a <span class=\"term\">timeout</span> on every call: 2 seconds to connect and 8 seconds to read, for example. Do this for web, database and AI calls. Also limit the wait for a free database connection."], callout: { kind: 'tip', text: "A later step must get only the time that is left." },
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
        title: "Retry with longer and random waits",
        body: ["A short error often goes away on a second try. But 500 clients that retry together can push a weak service down again.", "Retry only temporary errors such as <code>429</code> or <code>503</code>, at most 2–3 attempts. Wait longer each time, plus a random amount. This random part is <span class=\"term\">jitter</span>."],
        callout: {"kind":"warn","text":"Retry in one layer only. 3 retries in 3 layers make <b>64×</b> the traffic."},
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
        title: "Make sure a repeated request acts once",
        body: ["A user clicks Submit twice, and two payments happen. Retries cause the same danger.", "The client sends a unique <span class=\"term\">Idempotency-Key</span>, one for each action. Save it <b>before</b> doing the work. A repeat gets the saved result. Keep keys for 24–72 hours, for example."], callout: { kind: 'tip', text: "Refuse a repeat with different content, and one that arrives while the first still runs." },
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
        title: "Stop calling a service that keeps failing",
        body: ["More than half of the calls to a supplier fail for 30 seconds. More calls only waste time and workers.", "Stop calling for a while, and fail at once or queue the work. Then try one call to check. This switch is a <span class=\"term\">circuit breaker</span>. Show its state on a dashboard, so the on-duty engineer knows which service failed."],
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
        title: "Check who calls and limit how much",
        body: ["The demo used one shared password. Anyone with it could read all data.", "Use company sign-in. On every route, the server checks the user's role and customer ID. New routes allow nobody until you name the roles. Also set a <span class=\"term\">rate limit</span>, a maximum number of requests, so one bad script cannot block others."],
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
        title: "Check inputs and set aside bad jobs",
        body: ["A huge or broken file arrives. The server loads it all and crashes.", "Check the size and type before you load it. Check the fields. Set a budget for AI use. A job that still fails after 3 retries goes to a <span class=\"term\">dead-letter queue</span>, a list for later review. Save the error and a link to the input."],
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
        title: "Record each request so you can explain failures",
        body: ["A user says, \"It was slow at nine.\" Without records, you can only guess.", "Give each request an ID and write it in every log line and queue message. Record the time of each step: web, database, queue and AI. This path is a <span class=\"term\">trace</span>. Also watch request count, errors and duration."],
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
        title: "Alert when users suffer, not when machines work",
        body: ["A processor runs hot at night, and an engineer wakes up. No user noticed anything.", "Set a target that users feel, such as <b>99.9%</b> success. This is a <span class=\"term\">service level objective</span> (SLO). Alert when failures use up the allowed share too fast. Each alert links to short repair steps."],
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
        title: "Test your backups and keep an off switch",
        body: ["A backup that nobody has restored may not work. Once a month, restore one into a spare database.", "A new feature breaks in daytime. A rebuild takes 20 minutes. With a <span class=\"term\">feature flag</span>, a switch in the settings, you turn it off in 5 seconds. Practice this before you need it."],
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
        title: "Remember this",
        body: ["<ul><li><b>Never wait forever.</b> Use timeouts, limited retries, unique keys and circuit breakers.</li><li><b>See and undo.</b> Keep traces, user-based alerts, tested backups and feature flags.</li><li><b>Test before launch.</b> Load a copy with <b>3×</b> peak traffic, a spike and a supplier outage.</li></ul>", "Use this before real users depend on your app. A short private experiment does not need every item."],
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
    summary: "How to answer a large customer's security team with clear proof, so your sale does not wait for months.",
    minutes: 6,
    level: "intermediate",
    metrics: ["secReview","piiRisk","isolation","errors"],
    legend: [["res","encrypted / verified"],["ping","audit proof"],["slow","review stall"],["poison","threat / leak"]],
    goals: [
      {"text":"Why unclear answers stop a security review","step":0},
      {"text":"What to hand the security team on day 1","step":1},
      {"text":"How to keep a record of actions that nobody can change","step":2},
      {"text":"How to find threats and prove customers stay separated","step":7},
      {"text":"How to hide personal data and follow deletion rules","step":8},
    ],
    steps: [
      {
        short: "InfoSec wall",
        chapter: "problem",
        title: "A good product waits five months for approval",
        body: ["A bank wants your product. Its security team asks where data goes, who reads it and how you notice attacks.", "You answer, \"We run on a big cloud provider, so we are secure.\" They reject that. The sale waits for months while you collect proof."],
        callout: {"kind":"warn","text":"A tool or supplier that they discover late can start the whole review again."},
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
        title: "Give them a ready package on day 1",
        body: ["Do not wait for each question. Send the answers first, in one place. This is your <span class=\"term\">Trust Pack</span>.", "It shows a drawing of where data flows, how you encrypt, which rules you follow and a list of software parts. Add a summary of an attack test by outside experts. Keep one link and update it every 3 months."],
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
        title: "Keep records that nobody can change",
        body: ["The customer asks, \"Who exported this file in March?\" An admin who can edit the log could hide it.", "Save who did what, to which item, from where and when. Write it to storage that only adds and never changes records. This is called <span class=\"term\">WORM</span> storage: write once, read many."],
        callout: {"kind":"insight","text":"Record sensitive reads and admin changes. Never record passwords or tokens."},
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
        title: "Look for threats before you build",
        body: ["Fixing a design flaw after launch is costly. So spend 45 minutes on it first.", "Check six dangers: a false identity, changed data, denied actions, leaked data, a stopped service and extra rights. This list is called <span class=\"term\">STRIDE</span>. Write one page with each defense and each risk that you accept."],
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
        title: "Draw every place that sensitive data visits",
        body: ["An auditor finds that your app sends text to an email service that your drawing omits. Now they doubt everything.", "Label each arrow with the protocol, the data type, the receiver and how long it keeps the data. Outside companies that handle data are <span class=\"term\">subprocessors</span>. Draw test systems separately and show that they hold no real personal data."],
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
        title: "Encrypt data while it moves and rests",
        body: ["Data can be read on the network or from a stolen disk. So encrypt it in both places, with TLS 1.3 on the network and AES-256 in storage.", "A key service protects your data keys. Some banks want to control the main key. This is a <span class=\"term\">customer-managed key</span>. Keep secrets in a vault and change them on a schedule."],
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
        title: "Remove shared passwords and close accounts fast",
        body: ["Five people share one admin password. One leaves, and you cannot tell who did what.", "Each person signs in through the company system with a second proof. Removed workers lose access at once. Give only needed rights. For emergencies, grant admin access that ends by itself, with a ticket number. This is <span class=\"term\">break-glass access</span>."],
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
        title: "Prove that one customer cannot read another",
        body: ["The team asks, \"Can another company see our data?\" A promise is not enough.", "Enforce the separation in storage: database row rules, separate file paths or separate databases. Then add an automatic test where A asks for B's data. It must get <code>403</code> or 0 rows. Apply the same rule to backups, search and AI caches."],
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
        title: "Hide personal data before it leaves",
        body: ["A support log holds a national ID number. An AI supplier might keep it too.", "Replace such values with stand-in codes before logging or AI calls. This is <span class=\"term\">tokenization</span>. Require by contract that AI suppliers keep nothing and do not train on your data. Write down regions and deletion times, such as 30 days."],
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
        title: "Link each rule to real proof",
        body: ["An auditor asks, \"How do you know that only admins can delete?\" \"We are careful\" is not proof.", "Make a table. Each rule of SOC 2 or a privacy law points to a real item: a settings file, a restore log or a signed contract. This is a <span class=\"term\">control matrix</span>. Keep the links current and use it for every customer."],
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
        title: "Show your software parts and test results",
        body: ["A new flaw appears in a common library. The customer asks, \"Do you use it?\"", "Keep a list of all parts, an <span class=\"term\">SBOM</span>, for each release. Scan code and images automatically, and sign the images. Share a yearly outside attack test with serious findings fixed. State how fast you fix flaws, such as critical ones in 48 hours."],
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
        title: "Remember this",
        body: ["<ul><li><b>Send proof early.</b> A ready Trust Pack answers most questions before they are asked.</li><li><b>Show real controls.</b> Encryption, sign-in, records and separation tests beat promises.</li><li><b>Know your data.</b> Draw every place it goes, and keep personal data hidden.</li></ul>", "Use this when you sell to companies with a security team. A small hobby app needs far less."],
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
    summary: "How to turn custom work for single customers into one shared product, so each new customer is faster to add.",
    minutes: 6,
    level: "advanced",
    metrics: ["forkCount","deployTime","rework","cost"],
    legend: [["res","shared upgrade"],["write","config / contract"],["ping","health / canary"],["poison","fork bug"]],
    goals: [
      {"text":"Why a separate code copy for each customer fails","step":0},
      {"text":"When to build a shared solution: on the third customer","step":1},
      {"text":"How settings, adapters and hooks handle differences","step":3},
      {"text":"How versions, stages and monitoring keep upgrades safe","step":6},
      {"text":"How to hand over clear instructions and self-service","step":10},
    ],
    steps: [
      {
        short: "Fork hell",
        chapter: "problem",
        title: "Twelve customers mean twelve copies to fix",
        body: ["Your team gives each customer its own copy of the code. Acme, Globex and a bank now differ. Such a copy is a <span class=\"term\">fork</span>.", "It was fast at first. Then a security flaw appears, and you must fix it 12 times. Engineers only maintain copies, and profit shrinks."],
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
        title: "Keep one core and generalize on customer three",
        body: ["One program must serve all, with small parts for each customer. But when do you make something general? Use the <span class=\"term\">Rule of Three</span>.", "For customer 1, build just what they need. For customer 2, note what repeats. For customer 3, create one shared place where customers can differ."],
        callout: {"kind":"insight","text":"Do not design a large framework from one customer."},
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
        title: "Separate what stays the same from what differs",
        body: ["Put your customers side by side. All of them need sign-in, queues, retries and activity records. These form the <span class=\"term\">core</span>.", "Only field names, addresses, limits and colors differ. Keep those outside the core. Customer parts may use the core, but the core never uses them. Let an automatic check enforce this."],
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
        title: "Put customer differences in checked settings files",
        body: ["The code fills with <code>if (tenant === \"acme\")</code>. Nobody knows what a change will break.", "Move most differences, about 80%, into settings files. This is <span class=\"term\">configuration</span>. Check each file against rules for allowed fields and values. Keep the files in Git, and show what will change before it goes live."],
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
        title: "Give every outside system the same small interface",
        body: ["One customer uses SAP, another Salesforce. Your core must not care.", "Each adapter offers the same four actions: <code>fetchRecords()</code>, <code>upsertResult()</code>, <code>healthCheck()</code> and <code>normalizeError()</code>. This shared shape is an <span class=\"term\">Adapter SDK</span>. Sign-in, paging, retries and failed jobs stay in the core, never in adapters."],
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
        title: "Let customers run their strange rules outside",
        body: ["A bank has its own tax calculation. Nobody else will ever need it.", "Do not put it in your core. Your app sends a signed web request, a <span class=\"term\">webhook</span>, to the bank's code and waits a limited time. Retry on failure. Describe the message format and give the customer a working example."],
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
        title: "Change data structures in three safe steps",
        body: ["You rename a field, and one customer's import breaks at night.", "First add the new field. Then move data and users. Remove the old one last. This is <span class=\"term\">expand and contract</span>. Keep old fields for at least one full release. Test every live customer's settings before you merge a change."],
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
        title: "Release upgrades to a few customers first",
        body: ["A bad release reaches all customers at once. Instead, release in <span class=\"term\">rings</span>: a test system, one friendly customer, 25%, then all.", "If errors or delays break your targets, the release stops automatically. Start with your own team's account and a friendly partner, not your most important customer."],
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
        title: "See whether the core or one customer fails",
        body: ["Errors rise. Is your code broken, or did one customer's certificate expire?", "Add the customer ID and adapter version to every log and measurement. These labels are <span class=\"term\">tags</span>. Then one dashboard can group errors by customer or version, and you see the cause quickly."],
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
        title: "Measure whether custom work becomes product",
        body: ["Is your custom work making the next customer easier? Count it every 3 months.", "How many new customers need only settings? How many days does setup take? How long does one fix take to reach all? These numbers show <span class=\"term\">leverage</span>, the gain that repeats. Turn the top 3 repeated requests into product features."],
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
        title: "Hand over instructions so they can run it",
        body: ["You leave, and the customer phones you for every small problem.", "Give them the setup code, dashboards, clear owners and a 2-page <span class=\"term\">runbook</span> with daily tasks and repairs. Practice one rollback together."],
        callout: {"kind":"tip","text":"If two pages cannot explain how to change a password or rerun failed jobs, make the system simpler."},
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
        title: "Remember this",
        body: ["<ul><li><b>One core.</b> Never fork; put differences in settings, adapters and webhooks.</li><li><b>Wait for three.</b> Generalize when the third customer shows what really repeats.</li><li><b>Upgrade and hand over safely.</b> Use release rings, clear runbooks and self-service setup.</li></ul>", "Use this when you deploy similar solutions to several customers. A one-time project does not need a platform."],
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
