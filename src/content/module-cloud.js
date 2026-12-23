import { block, db, crowd, device, zone, queue, ghost, panel, link } from './helpers.js';

// Module 14: Cloud & Production Ops (tightened & enriched, 12 crisp steps per lesson).

export const CLOUD_MODULE = {
  "id": "cloud-ops",
  "num": "14",
  "title": "Cloud & Production Ops",
  "color": "sky",
  "lessons": [
    {
      "id": "containers-k8s",
      "title": "Docker & Kubernetes Essentials"
    },
    {
      "id": "cloud-networking",
      "title": "VPCs, Subnets & PrivateLink"
    },
    {
      "id": "iac-environments",
      "title": "Terraform & Repeatable Installs"
    },
    {
      "id": "onprem-airgap",
      "title": "On-Prem & Air-Gapped Deploys"
    },
    {
      "id": "slo-incidents",
      "title": "SLOs, Error Budgets & War Rooms"
    }
  ]
};

export const CLOUD_LESSONS = {
  "containers-k8s": {
    id: "containers-k8s",
    title: "Docker & Kubernetes Essentials",
    summary: "Learn how to package a program so that it runs the same everywhere, and how Kubernetes keeps it running.",
    minutes: 6,
    level: "beginner",
    metrics: ["deployTime","healthy","p95","errors"],
    legend: [["req","traffic"],["ping","health probe"],["write","image pull"],["poison","crash / drift"],["res","scaled ready"]],
    goals: [
      {"text":"Unchanging images, saved build steps and smaller images","step":1},
      {"text":"Send traffic only when a copy is ready","step":2},
      {"text":"How Linux keeps containers apart","step":4},
      {"text":"What Kubernetes does to keep the wanted state","step":5},
      {"text":"Update without downtime, and add copies automatically","step":9},
    ],
    steps: [
      {
        short: "Drift",
        chapter: "problem",
        title: "It works on the laptop but not on the server",
        body: ["A developer's laptop runs Python 3.12. The customer's Linux server runs 3.9 and lacks a needed library. The program crashes there.", "Installing by hand makes each server a little different. These are <b>\"snowflake\" servers</b>: no two are the same."],
        callout: {"kind":"warn","text":"If you install packages on the server itself, your program depends on each system update."},
        metrics: {"deployTime":"hours (manual)","healthy":"1 / 2","p95":920,"errors":12.4},
        scene: {
          entities: {
            "dev": device(-13, -1, {"w":6,"d":6,"label":"laptop (works ✓)"}),
            "reg": db(0, -8, {"r":1.7,"h":34,"glyph":"file","label":"Wiki Runbook","tags":[{"text":"outdated steps","tone":"amber"}]}),
            "vm1": block(9, -5, {"color":"green","glyph":"server","s":3.8,"h":42,"label":["Stage VM","py 3.12"],"cpu":0.35}),
            "vm2": block(9, 6, {"color":"orange","glyph":"server","s":3.8,"h":42,"label":["Customer VM","py 3.9"],"cpu":0.88,"heat":0.8,"tags":[{"text":"missing libfoo.so","tone":"red"}]}),
          },
          links: {
            "d1": link("dev", "vm1", ["dev","vm1"], {"heads":"end","label":"ssh pip"}),
            "d2": link("dev", "vm2", ["dev","vm2"], {"heads":"end","style":"cut","fail":0.45,"label":"crash"}),
            "rv": link("reg", "vm1", ["reg","vm1"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["d1"],"kind":"req","rate":1.2},
            {"route":["d2"],"kind":"poison","rate":2.2},
          ],
        },
      },
      {
        short: "Containers",
        chapter: "solution",
        title: "Put the program and its libraries in one image",
        body: ["The developer packs the program, the runtime and the libraries into one package that never changes. This is an <span class=\"term\">image</span>.", "Its fingerprint, the digest, identifies the exact content. Build it once in the pipeline, for both processor types (arm64 and amd64). Store it in a registry. Every machine of one type runs the same bytes."],
        changes: ["+ An image that never changes","+ A registry that stores it by fingerprint"],
        metrics: {"deployTime":"3 min","healthy":"2 / 2","p95":80,"errors":0.4},
        scene: {
          entities: {
            "dev": device(-14, 0, {"w":6,"d":6,"label":"CI build once"}),
            "reg": db(-1, 0, {"r":2,"h":44,"glyph":"package","label":"Image Registry","tags":[{"text":"sha256:9f2a","tone":"green"}]}),
            "vm1": block(12, -6, {"color":"green","glyph":"container","s":3.8,"h":42,"label":["Cloud","Container"],"cpu":0.3,"tags":[{"text":"same digest","tone":"green"}]}),
            "vm2": block(12, 6, {"color":"green","glyph":"container","s":3.8,"h":42,"label":["On-Prem","Container"],"cpu":0.3,"tags":[{"text":"identical deps","tone":"green"}]}),
          },
          links: {
            "dr": link("dev", "reg", ["dev","reg"], {"heads":"end","label":"push digest"}),
            "r1": link("reg", "vm1", ["reg","vm1"], {"heads":"end","label":"pull"}),
            "r2": link("reg", "vm2", ["reg","vm2"], {"heads":"end","label":"pull"}),
          },
          flows: [
            {"route":["dr"],"kind":"write","rate":1.8},
            {"fanout":true,"routes":[{"path":["r1"]},{"path":["r2"]}],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Readiness",
        chapter: "technique",
        title: "Send traffic only to ready copies",
        body: ["A new copy of the shop spends 8 s loading data before it can answer. Requests sent too early fail with error <code>502</code>.", "A <span class=\"term\">readiness probe</span> is a check, such as <code>/readyz</code>. The copy gets traffic only after it answers <code>200 OK</code>. A liveness check is different: it decides about restarts."],
        changes: ["+ Three copies behind one service","+ A readiness check"],
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":55,"errors":0},
        scene: {
          entities: {
            "users": crowd(-16, -12, -5, 5, 6, "users"),
            "svc": block(-6, 0, {"color":"orange","glyph":"balancer","s":4,"h":46,"label":["K8s","Service"],"cpu":0.25}),
            "p1": block(9, -9, {"color":"green","glyph":"container","s":3.5,"h":38,"label":["Pod 1","ready ✓"],"cpu":0.42}),
            "p2": block(9, 0, {"color":"green","glyph":"container","s":3.5,"h":38,"label":["Pod 2","ready ✓"],"cpu":0.39}),
            "p3": block(9, 9, {"color":"yellow","glyph":"container","s":3.5,"h":38,"label":["Pod 3","warming"],"cpu":0.62,"tags":[{"text":"no traffic yet","tone":"amber"}]}),
            "z": zone(3, 15, -12, 12, "ENDPOINTS"),
            "pipe": panel({"x":0,"y":0}, "Pod Readiness Gate", [], {"corner":"tr","icon":"container","chart":"pipeline","stages":[{"label":"Pending","value":"Pull","sub":"image","tone":"gray"},{"label":"Warm","value":"8 s","sub":"cache/TLS","tone":"amber"},{"label":"/readyz","value":"200 OK","sub":"probe pass","tone":"blue"},{"label":"Serving","value":"Active","sub":"in Service","tone":"green"}]}),
          },
          links: {
            "us": link("users", "svc", ["users","svc"], {"heads":"end"}),
            "s1": link("svc", "p1", ["svc","p1"], {"heads":"end"}),
            "s2": link("svc", "p2", ["svc","p2"], {"heads":"end"}),
            "s3": link("svc", "p3", ["svc","p3"], {"heads":"end","style":"dashed","label":"probe /readyz"}),
          },
          flows: [
            {"route":["us"],"kind":"req","rate":2.6},
            {"route":["s1"],"kind":"req","rate":1.8},
            {"route":["s2"],"kind":"req","rate":1.8},
            {"route":["s3"],"kind":"ping","rate":0.9},
          ],
        },
      },
      {
        short: "Image layers",
        chapter: "technique",
        title: "Make images build fast and stay small",
        body: ["Each build step saves a layer. Put the installing of libraries <b>before</b> copying your code. Then a code change takes 8 s instead of 4 min to build.", "Also use two stages: build in a large image, then copy only the result into a tiny one. The size drops from 1.4 GB to 120 MB, with fewer security faults."],
        changes: ["+ A build in two stages","+ A tiny image for running"],
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":52,"errors":0},
        scene: {
          entities: {
            "src": block(-13, 0, {"color":"purple","glyph":"code","s":3.6,"h":40,"label":["Stage 1","SDK 1.4 GB"],"cpu":0.7}),
            "cache": db(-1, -7, {"r":1.7,"h":34,"glyph":"layers","label":"Layer Cache","tags":[{"text":"deps cached","tone":"green"}]}),
            "img": block(-1, 5, {"color":"green","glyph":"packageCheck","s":3.6,"h":40,"label":["Stage 2","120 MB"],"tags":[{"text":"no shell/gcc","tone":"green"}]}),
            "reg": db(12, 0, {"r":1.9,"h":42,"glyph":"package","label":"Registry","tags":[{"text":"fast pull","tone":"green"}]}),
          },
          links: {
            "sc": link("src", "cache", ["src","cache"], {"heads":"end","style":"dashed","label":"hit"}),
            "si": link("src", "img", ["src","img"], {"heads":"end","label":"copy binary"}),
            "ir": link("img", "reg", ["img","reg"], {"heads":"end","label":"small push"}),
          },
          flows: [
            {"route":["sc"],"kind":"ping","rate":1},
            {"route":["si","ir"],"kind":"write","rate":1.9},
          ],
        },
      },
      {
        short: "Namespaces",
        chapter: "insight",
        title: "A container is a process that Linux fences in",
        body: ["A container is not a small virtual machine. It is a normal process that shares the server's <b>kernel</b>, so it starts in under a second.", "<span class=\"term\">Namespaces</span> limit what it can see. <b>cgroups</b> limit how much processor and memory it can use. So one busy container cannot starve the others."],
        callout: {"kind":"tip","text":"For code from strangers, a shared kernel is not enough. Use a sandbox such as gVisor or a tiny virtual machine."},
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":48,"errors":0},
        scene: {
          entities: {
            "host": block(-10, 0, {"color":"slab","glyph":"cpu","s":4.4,"h":48,"label":["Host Linux","Kernel"],"cpu":0.48}),
            "p1": block(8, -7, {"color":"blue","glyph":"layers","s":3.6,"h":38,"label":["App A","PID/NET/MNT"],"cpu":0.35,"tags":[{"text":"2 vCPU · 1 GB","tone":"gray"}]}),
            "p2": block(8, 6, {"color":"green","glyph":"layers","s":3.6,"h":38,"label":["App B","PID/NET/MNT"],"cpu":0.45,"tags":[{"text":"1 vCPU · 512 MB","tone":"gray"}]}),
            "z": zone(1, 15, -11, 11, "CGROUP LIMITS"),
          },
          links: {
            "h1": link("host", "p1", ["host","p1"], {"heads":"both","label":"syscalls"}),
            "h2": link("host", "p2", ["host","p2"], {"heads":"both","label":"syscalls"}),
          },
          flows: [
            {"route":["h1"],"kind":"ping","rate":1.5,"bounce":true},
            {"route":["h2"],"kind":"ping","rate":1.5,"bounce":true},
          ],
        },
      },
      {
        short: "Pods & Deploy",
        chapter: "technique",
        title: "Say what you want, and Kubernetes keeps it",
        body: ["The team writes: \"run 3 copies of version 2.4\". Kubernetes compares this with reality again and again and repairs the difference.", "The smallest unit is a <span class=\"term\">Pod</span>, one or more containers together. If a machine dies, Kubernetes starts the missing Pods elsewhere. Its parts store the wish, pick a machine and watch."],
        changes: ["+ A loop that compares wish and reality","+ Helper containers in the same Pod"],
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":47,"errors":0},
        scene: {
          entities: {
            "ctrl": block(-12, 0, {"color":"purple","glyph":"workflow","s":4,"h":46,"label":["Deployment","desired: 3"],"cpu":0.2}),
            "p1": block(5, -9, {"color":"green","glyph":"container","s":3.5,"h":38,"label":["Pod 1","app + proxy"],"cpu":0.4}),
            "p2": block(5, 0, {"color":"green","glyph":"container","s":3.5,"h":38,"label":["Pod 2","app + proxy"],"cpu":0.42}),
            "p3": block(5, 9, {"color":"orange","glyph":"skull","s":3.5,"h":38,"label":["Pod 3","restarting"],"cpu":0.9,"heat":0.7,"tags":[{"text":"node replaced","tone":"amber"}]}),
            "etcd": db(-12, 9, {"r":1.6,"h":32,"glyph":"database","label":"etcd state"}),
          },
          links: {
            "ec": link("etcd", "ctrl", ["etcd","ctrl"], {"heads":"both"}),
            "c1": link("ctrl", "p1", ["ctrl","p1"], {"heads":"end","style":"dashed"}),
            "c2": link("ctrl", "p2", ["ctrl","p2"], {"heads":"end","style":"dashed"}),
            "c3": link("ctrl", "p3", ["ctrl","p3"], {"heads":"end","label":"reconcile"}),
          },
          flows: [
            {"route":["ec"],"kind":"ping","rate":1,"bounce":true},
            {"route":["c3"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Services & DNS",
        chapter: "technique",
        title: "Give changing Pods one stable name",
        body: ["Pods die and come back with new addresses. Other programs must not use these addresses.", "A Kubernetes <span class=\"term\">Service</span> gives one stable name and address. It shares the requests between the ready Pods behind it."],
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":45,"errors":0},
        scene: {
          entities: {
            "fe": block(-14, 0, {"color":"blue","glyph":"window","s":3.6,"h":40,"label":["Web","Frontend"],"cpu":0.3}),
            "dns": db(-3, -8, {"r":1.7,"h":34,"glyph":"search","label":"CoreDNS","tags":[{"text":"api.prod.svc","tone":"green"}]}),
            "svc": block(-3, 2, {"color":"orange","glyph":"balancer","s":3.8,"h":44,"label":["Service","10.96.4.12"],"cpu":0.25}),
            "p1": block(11, -8, {"color":"green","glyph":"container","s":3.4,"h":36,"label":["Pod A","10.244.1.8"],"cpu":0.38}),
            "p2": block(11, 1, {"color":"green","glyph":"container","s":3.4,"h":36,"label":["Pod B","10.244.2.4"],"cpu":0.36}),
            "p3": block(11, 10, {"color":"green","glyph":"container","s":3.4,"h":36,"label":["Pod C","10.244.3.9"],"cpu":0.4}),
          },
          links: {
            "fd": link("fe", "dns", ["fe","dns"], {"heads":"end","style":"dashed","label":"lookup"}),
            "fs": link("fe", "svc", ["fe","svc"], {"heads":"end","label":"ClusterIP"}),
            "s1": link("svc", "p1", ["svc","p1"], {"heads":"end"}),
            "s2": link("svc", "p2", ["svc","p2"], {"heads":"end"}),
            "s3": link("svc", "p3", ["svc","p3"], {"heads":"end"}),
          },
          flows: [
            {"route":["fd"],"kind":"ping","rate":0.9},
            {"route":["fs"],"kind":"req","rate":2.8},
            {"fanout":true,"routes":[{"path":["s1"]},{"path":["s2"]},{"path":["s3"]}],"kind":"req","rate":1.2},
          ],
        },
      },
      {
        short: "Ingress & TLS",
        chapter: "technique",
        title: "One front door for outside traffic",
        body: ["A separate cloud load balancer for each service costs more to manage. Put one shared <span class=\"term\">gateway</span> in front, called Ingress or Gateway API.", "It handles the encryption certificates, limits request rates and sends <code>/api/*</code> and <code>/auth/*</code> to the right service. Operators and app teams can manage their own parts of the settings."],
        changes: ["+ A shared front door","+ Automatic certificates"],
        metrics: {"deployTime":"2 min","healthy":"4 / 4","p95":44,"errors":0},
        scene: {
          entities: {
            "users": crowd(-16, -12, -5, 5, 7, "HTTPS users"),
            "ing": block(-4, 0, {"color":"green","glyph":"shield","s":4.2,"h":48,"label":["Ingress","TLS + Route"],"cpu":0.42,"tags":[{"text":"1 LB for all","tone":"green"}]}),
            "api": block(10, -8, {"color":"blue","glyph":"server","s":3.6,"h":38,"label":["API Svc","/api/*"],"cpu":0.45}),
            "auth": block(10, 1, {"color":"purple","glyph":"key","s":3.6,"h":38,"label":["Auth Svc","/auth/*"],"cpu":0.3}),
            "web": block(10, 10, {"color":"blue","glyph":"window","s":3.4,"h":34,"label":["Web Svc","/*"],"cpu":0.2}),
          },
          links: {
            "ui": link("users", "ing", ["users","ing"], {"heads":"end","label":"443 TLS"}),
            "ia": link("ing", "api", ["ing","api"], {"heads":"end","label":"/api"}),
            "ih": link("ing", "auth", ["ing","auth"], {"heads":"end","label":"/auth"}),
            "iw": link("ing", "web", ["ing","web"], {"heads":"end","label":"/"}),
          },
          flows: [
            {"route":["ui"],"kind":"req","rate":3},
            {"route":["ia"],"kind":"req","rate":1.8},
            {"route":["ih"],"kind":"ping","rate":1.2},
            {"route":["iw"],"kind":"res","rate":1},
          ],
        },
      },
      {
        short: "Liveness trap",
        chapter: "tradeoff",
        title: "Do not restart for someone else's failure",
        body: ["There are three checks: for slow starting, for receiving traffic and for being stuck. The last one, liveness, restarts the Pod.", "A developer checks the database in it. The database stops for 10 s, and Kubernetes restarts <b>every Pod</b>. The liveness check should test only the program itself."],
        metrics: {"deployTime":"2 min","healthy":"1 / 3","p95":780,"errors":9.2},
        scene: {
          entities: {
            "ctrl": block(-12, 0, {"color":"orange","glyph":"heartPulse","s":4,"h":46,"label":["kubelet","liveness"],"cpu":0.6,"heat":0.7}),
            "p1": block(1, -6, {"color":"orange","glyph":"skull","s":3.5,"h":38,"label":["Pod 1","killed!"],"cpu":0.9,"heat":0.85,"tags":[{"text":"CrashLoop","tone":"red"}]}),
            "p2": block(1, 6, {"color":"orange","glyph":"skull","s":3.5,"h":38,"label":["Pod 2","killed!"],"cpu":0.9,"heat":0.85,"tags":[{"text":"CrashLoop","tone":"red"}]}),
            "db": db(13, 0, {"r":1.9,"h":42,"glyph":"database","label":"DB (slow 5s)","heat":0.65,"tags":[{"text":"blip → cascade","tone":"red"}]}),
          },
          links: {
            "c1": link("ctrl", "p1", ["ctrl","p1"], {"heads":"end","label":"kill","style":"cut"}),
            "c2": link("ctrl", "p2", ["ctrl","p2"], {"heads":"end","label":"kill","style":"cut"}),
            "d1": link("p1", "db", ["p1","db"], {"heads":"end","style":"dashed","fail":0.5}),
            "d2": link("p2", "db", ["p2","db"], {"heads":"end","style":"dashed","fail":0.5}),
          },
          flows: [
            {"route":["c1"],"kind":"poison","rate":1.8},
            {"route":["c2"],"kind":"poison","rate":1.8},
          ],
        },
      },
      {
        short: "Rollouts & PDB",
        chapter: "technique",
        title: "Update one copy at a time",
        body: ["To release 2.5, start one new Pod, wait until it is ready, then stop one old Pod. No capacity is lost.", "Machines are also emptied for repairs. A <span class=\"term\">PodDisruptionBudget</span> says, for example, that at least 2 copies must stay up during such work."],
        changes: ["+ A new copy before an old one stops","+ A minimum number of running copies"],
        metrics: {"deployTime":"2 min","healthy":"3 / 3","p95":46,"errors":0},
        scene: {
          entities: {
            "svc": block(-12, 0, {"color":"orange","glyph":"balancer","s":4,"h":46,"label":["Service","zero 502s"],"cpu":0.3}),
            "p1": block(3, -9, {"color":"green","glyph":"rocket","s":3.4,"h":38,"label":["Pod v2.5","ready ✓"],"cpu":0.4,"tags":[{"text":"surge +1","tone":"green"}]}),
            "p2": block(3, 0, {"color":"blue","glyph":"container","s":3.4,"h":38,"label":["Pod v2.4","active"],"cpu":0.4}),
            "p3": block(3, 9, {"color":"yellow","glyph":"pause","s":3.4,"h":38,"label":["Pod v2.4","draining"],"cpu":0.15,"tags":[{"text":"SIGTERM","tone":"amber"}]}),
            "pdb": block(14, 0, {"color":"purple","glyph":"shield","s":3.4,"h":40,"label":["PDB","min: 2"],"tags":[{"text":"drain guard","tone":"green"}]}),
            "standby": ghost(14, -9, 3.4, 38, "CANARY v2.5"),
            "pipe": panel({"x":0,"y":0}, "Canary Rollout Ladder", [], {"corner":"tr","icon":"rocket","chart":"pipeline","stages":[{"label":"Canary","value":"5%","sub":"SLO watch","tone":"amber"},{"label":"Ramp","value":"25%","sub":"p99 check","tone":"blue"},{"label":"Majority","value":"50%","sub":"no 5xx","tone":"violet"},{"label":"Full","value":"100%","sub":"drain old","tone":"green"}]}),
          },
          links: {
            "s1": link("svc", "p1", ["svc","p1"], {"heads":"end"}),
            "s2": link("svc", "p2", ["svc","p2"], {"heads":"end"}),
            "s3": link("svc", "p3", ["svc","p3"], {"heads":"end","style":"dashed"}),
            "dp": link("p2", "pdb", ["p2","pdb"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["s1"],"kind":"res","rate":2},
            {"route":["s2"],"kind":"req","rate":1.8},
            {"route":["s3"],"kind":"empty","rate":0.6},
          ],
        },
      },
      {
        short: "HPA autoscale",
        chapter: "solution",
        title: "Add and remove copies automatically",
        body: ["At midday the shop needs more. Every 15 s, Kubernetes looks at processor use or waiting work. It scales from <code>3 → 6</code> Pods and back at night. This is <span class=\"term\">autoscaling</span>.", "State honestly how much processor each Pod needs. A very tight processor limit can slow requests."],
        changes: ["+ Target of 65% processor use","+ Honest resource requests"],
        metrics: {"deployTime":"2 min","healthy":"6 / 6","p95":42,"errors":0},
        scene: {
          entities: {
            "hpa": block(-12, -3, {"color":"blue","glyph":"trendingUp","s":4,"h":44,"label":["HPA","target 65%"],"cpu":0.25,"tags":[{"text":"3 → 6 pods","tone":"green"}]}),
            "q": queue(-12, 6, 4, [1,0], {"label":"queue lag"}),
            "pods": crowd(4, 14, -7, 7, 10, "auto-scaled pods"),
            "z": zone(1, 17, -10, 10, "K8S CLUSTER · AUTOSCALED"),
          },
          links: {
            "hq": link("q", "hpa", ["q","hpa"], {"heads":"end","style":"dashed","label":"metrics"}),
            "hp": link("hpa", "pods", ["hpa","pods"], {"heads":"end","label":"scale up/down"}),
          },
          flows: [
            {"route":["hq"],"kind":"ping","rate":1.4},
            {"route":["hp"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Package once.</b> One small image runs the same on every machine of its type.</li><li><b>Declare the wish.</b> Kubernetes restarts, updates and scales to match it.</li><li><b>Check with care.</b> Readiness controls traffic, and liveness only checks the program.</li></ul>", "Start with a managed service. Add more Kubernetes features only when your workload needs them."],
        metrics: {"deployTime":"2 min","healthy":"6 / 6","p95":40,"errors":0},
        scene: {
          entities: {
            "ing": block(-14, 0, {"color":"green","glyph":"shield","s":3.6,"h":44,"label":["Ingress","TLS Edge"],"cpu":0.35}),
            "svc": block(-4, 0, {"color":"orange","glyph":"balancer","s":3.6,"h":44,"label":["Service","ClusterIP"],"cpu":0.25}),
            "pods": crowd(5, 14, -7, 7, 9, "Deploy + PDB + HPA"),
            "reg": db(-4, -9, {"r":1.6,"h":32,"glyph":"package","label":"Signed OCI"}),
            "z": zone(2, 17, -10, 10, "READY + AUTOSCALED"),
            "card": panel({"x":0,"y":0}, "Kubernetes Golden Path", ["= **Build:** multi-stage OCI image, pin digest","= **Isolate:** namespaces + memory limits","# **Guard:** readiness ≠ liveness, add PDB","! **Scale:** HPA on CPU or queue lag + Ingress TLS"]),
          },
          links: {
            "rs": link("reg", "pods", ["reg","pods"], {"heads":"end","style":"dashed","label":"pull"}),
            "is": link("ing", "svc", ["ing","svc"], {"heads":"end"}),
            "sp": link("svc", "pods", ["svc","pods"], {"heads":"end"}),
          },
          flows: [
            {"route":["is","sp"],"kind":"req","rate":2.8},
            {"route":["rs"],"kind":"write","rate":1},
          ],
        },
      },
    ],
  },
  "cloud-networking": {
    id: "cloud-networking",
    title: "VPCs, Subnets & PrivateLink",
    summary: "Learn to build a cloud network where only one front door is public and data stays private.",
    minutes: 6,
    level: "intermediate",
    metrics: ["exposure","p95","errors","secReview"],
    legend: [["req","HTTPS traffic"],["ping","private link"],["write","NAT / logs"],["poison","blocked scan"],["res","mTLS verified"]],
    goals: [
      {"text":"Keep machines private and allow only needed access","step":1},
      {"text":"Connect a customer's network without the internet","step":2},
      {"text":"Plan addresses, and let private machines reach out","step":3},
      {"text":"Join networks, encrypt inside and record traffic","step":8},
    ],
    steps: [
      {
        short: "Open DB",
        chapter: "problem",
        title: "A public database is attacked within minutes",
        body: ["A developer cannot reach the database, so they open port <code>5432</code> to the whole internet. Programs scan all addresses all the time for such ports.", "Attackers then try passwords and can lock your data for money. A customer's security review will also fail."],
        callout: {"kind":"warn","text":"Never open a database to fix a connection problem. Use a secure access tool or a private link instead."},
        metrics: {"exposure":"DB open!","p95":45,"errors":8.5,"secReview":"blocked"},
        scene: {
          entities: {
            "net": crowd(-16, -9, -6, 6, 8, "internet + bots"),
            "db": db(7, 0, {"r":2.2,"h":46,"glyph":"database","label":"Public DB","heat":0.92,"tags":[{"text":"0.0.0.0/0:5432!","tone":"red"}]}),
          },
          links: {
            "nd": link("net", "db", ["net","db"], {"heads":"end","fail":0.35,"label":"brute force"}),
          },
          flows: [
            {"route":["nd"],"kind":"poison","rate":3.6},
          ],
        },
      },
      {
        short: "Subnets",
        chapter: "solution",
        title: "Only the front door is public",
        body: ["Split the network in two. <b>Public subnets</b> can be reached from the internet. <b>Private subnets</b> cannot, and their machines have no public address.", "Only the load balancer is public, on port 443. The application, workers, cache and database stay private."],
        changes: ["+ Public and private subnets","+ Firewall rules in a chain"],
        metrics: {"exposure":"LB only","p95":48,"errors":0,"secReview":"ready"},
        scene: {
          entities: {
            "net": crowd(-16, -11, -5, 5, 6, "internet"),
            "lb": block(-4, 0, {"color":"orange","glyph":"shield","s":3.8,"h":44,"label":["Public LB","TLS 443"],"cpu":0.32}),
            "app": block(6, -5, {"color":"green","glyph":"server","s":3.6,"h":40,"label":["App","Private"],"cpu":0.42}),
            "db": db(14, 5, {"r":1.8,"h":40,"glyph":"lock","label":"DB Private"}),
            "z": zone(1, 18, -10, 10, "PRIVATE SUBNET · NO PUBLIC IP"),
          },
          links: {
            "nl": link("net", "lb", ["net","lb"], {"heads":"end","label":"443 only"}),
            "la": link("lb", "app", ["lb","app"], {"heads":"end"}),
            "ad": link("app", "db", ["app","db"], {"heads":"end","label":"5432 internal"}),
          },
          flows: [
            {"route":["nl","la"],"kind":"req","rate":2.6},
            {"route":["ad"],"kind":"ping","rate":2},
          ],
        },
      },
      {
        short: "PrivateLink",
        chapter: "technique",
        title: "Connect to a customer without the internet",
        body: ["A bank does not allow its data to cross the public internet. Opening firewall ranges takes a long approval.", "<span class=\"term\">PrivateLink</span> (or Private Service Connect on Google) gives one private door into your service. Traffic stays on the cloud's network and goes one way. Use encryption still. It also works when both networks use the same addresses."],
        metrics: {"exposure":"private","p95":32,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "cust": db(-13, 0, {"r":2,"h":42,"glyph":"building","label":"Customer VPC","tags":[{"text":"10.0.0.0/16","tone":"gray"}]}),
            "pl": block(0, 0, {"color":"green","glyph":"lock","s":4.2,"h":48,"label":["PrivateLink","Backbone"],"tags":[{"text":"zero internet hop","tone":"green"}]}),
            "saas": block(13, 0, {"color":"blue","glyph":"server","s":4,"h":44,"label":["Your SaaS","VPC"],"cpu":0.36,"tags":[{"text":"10.0.0.0/16 ok!","tone":"green"}]}),
          },
          links: {
            "cp": link("cust", "pl", ["cust","pl"], {"heads":"end","label":"ENI endpoint"}),
            "ps": link("pl", "saas", ["pl","saas"], {"heads":"end","label":"NLB target"}),
          },
          flows: [
            {"route":["cp","ps"],"kind":"ping","rate":2.8,"bounce":true,"tag":"PRV"},
          ],
        },
      },
      {
        short: "CIDR & AZs",
        chapter: "technique",
        title: "Plan addresses before they collide",
        body: ["Choose an address range that no company network is likely to use, such as <code>10.20.0.0/16</code>. Avoid common defaults.", "Spread the network over two zones. Give each a small public part and a large private part of 4,096 addresses. Write every range in a shared list, so later connections do not clash."],
        metrics: {"exposure":"private","p95":32,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "vpc": block(-13, 0, {"color":"purple","glyph":"network","s":3.8,"h":44,"label":["VPC CIDR","10.20.0.0/16"]}),
            "aza": block(2, -6, {"color":"blue","glyph":"server","s":3.6,"h":38,"label":["AZ-a Private","10.20.16/20"],"cpu":0.35}),
            "azb": block(2, 6, {"color":"blue","glyph":"server","s":3.6,"h":38,"label":["AZ-b Private","10.20.32/20"],"cpu":0.35}),
            "db": db(14, 0, {"r":1.8,"h":40,"glyph":"database","label":"RDS Multi-AZ","tags":[{"text":"10.20.48/22","tone":"gray"}]}),
            "z": zone(-4, 18, -11, 11, "MULTI-AZ SUBNET PLAN"),
          },
          links: {
            "va": link("vpc", "aza", ["vpc","aza"], {"heads":"end"}),
            "vb": link("vpc", "azb", ["vpc","azb"], {"heads":"end"}),
            "ad": link("aza", "db", ["aza","db"], {"heads":"end","style":"dashed"}),
            "bd": link("azb", "db", ["azb","db"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["va","ad"],"kind":"req","rate":1.6},
            {"route":["vb","bd"],"kind":"ping","rate":1.2},
          ],
        },
      },
      {
        short: "Route & NAT",
        chapter: "technique",
        title: "Let private machines call out, not be called",
        body: ["The shop's private application must call a payment service on the internet. A <span class=\"term\">NAT Gateway</span> lets it connect outwards. Nothing outside can start a connection inwards.", "Put one in each zone. Then losing one zone does not stop outgoing calls from the other."],
        metrics: {"exposure":"LB only","p95":38,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "app": block(-13, 0, {"color":"green","glyph":"server","s":3.8,"h":42,"label":["Private Pod","no public IP"],"cpu":0.4}),
            "nat": block(-1, 0, {"color":"orange","glyph":"route","s":3.8,"h":42,"label":["NAT GW","egress only"],"cpu":0.3,"tags":[{"text":"public subnet","tone":"amber"}]}),
            "igw": block(10, 0, {"color":"blue","glyph":"globe","s":3.6,"h":40,"label":["IGW","Stripe / Apt"]}),
            "bot": crowd(6, 15, 7, 11, 4, "unsolicited scans"),
          },
          links: {
            "an": link("app", "nat", ["app","nat"], {"heads":"end","label":"0.0.0.0/0"}),
            "ni": link("nat", "igw", ["nat","igw"], {"heads":"end","label":"SNAT"}),
            "bn": link("bot", "nat", ["bot","nat"], {"heads":"end","style":"cut","fail":0.9,"label":"drop"}),
          },
          flows: [
            {"route":["an","ni"],"kind":"write","rate":1.8},
            {"route":["bn"],"kind":"poison","rate":1.5},
          ],
        },
      },
      {
        short: "SG vs NACL",
        chapter: "technique",
        title: "Two kinds of firewall rules",
        body: ["A <span class=\"term\">security group</span> protects each machine and remembers connections, so replies pass automatically. A rule can say \"the app group may reach the database group on port 5432\".", "A network list (NACL) protects a whole subnet. It remembers nothing, so you must also allow the replies on ports <code>1024–65535</code>."],
        callout: {"kind":"insight","text":"Chain groups by role: balancer, app, database. New copies get the right rules automatically."},
        metrics: {"exposure":"LB only","p95":36,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "lb": block(-13, 0, {"color":"orange","glyph":"shield","s":3.6,"h":40,"label":["lb-sg","443 in"]}),
            "nacl": block(-2, -7, {"color":"slab","glyph":"filter","s":3.4,"h":36,"label":["Subnet NACL","stateless"]}),
            "app": block(-2, 4, {"color":"green","glyph":"server","s":3.6,"h":40,"label":["app-sg","from lb-sg"],"cpu":0.4,"tags":[{"text":"stateful ✓","tone":"green"}]}),
            "db": db(12, 4, {"r":1.9,"h":42,"glyph":"lock","label":"db-sg","tags":[{"text":"from app-sg:5432","tone":"green"}]}),
          },
          links: {
            "la": link("lb", "app", ["lb","app"], {"heads":"both","label":"8080"}),
            "na": link("nacl", "app", ["nacl","app"], {"heads":"end","style":"dashed","label":"subnet gate"}),
            "ad": link("app", "db", ["app","db"], {"heads":"both","label":"5432"}),
          },
          flows: [
            {"route":["la","ad"],"kind":"req","rate":2.2,"bounce":true},
          ],
        },
      },
      {
        short: "Least egress",
        chapter: "tradeoff",
        title: "Limit where your machines may connect",
        body: ["A hacked application can send your data anywhere if all outgoing traffic is allowed.", "Allow only what is needed. Send outside web calls through a <b>proxy with a list of approved names</b>. Test the strict rules first, so that you do not break certificate checks or package downloads."],
        metrics: {"exposure":"minimal","p95":38,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "pod": block(-12, 0, {"color":"blue","glyph":"container","s":3.8,"h":42,"label":["App Pod","compromised?"],"cpu":0.45}),
            "fw": block(0, 0, {"color":"green","glyph":"shield","s":4,"h":46,"label":["Egress Proxy","allowlist"],"tags":[{"text":"DNS firewall","tone":"green"}]}),
            "ok": block(12, -6, {"color":"green","glyph":"check","s":3.4,"h":36,"label":["Stripe API","allowed"]}),
            "bad": block(12, 6, {"color":"orange","glyph":"ban","s":3.4,"h":36,"label":["evil.io","blocked"],"heat":0.7,"tags":[{"text":"exfil denied","tone":"red"}]}),
          },
          links: {
            "pf": link("pod", "fw", ["pod","fw"], {"heads":"end"}),
            "fo": link("fw", "ok", ["fw","ok"], {"heads":"end","label":"allow"}),
            "fb": link("fw", "bad", ["fw","bad"], {"heads":"end","style":"cut","fail":0.9,"label":"deny"}),
          },
          flows: [
            {"route":["pf","fo"],"kind":"req","rate":1.6},
            {"route":["fb"],"kind":"poison","rate":1.6},
          ],
        },
      },
      {
        short: "VPC Endpoints",
        chapter: "technique",
        title: "Reach cloud services without the paid gateway",
        body: ["Calls to cloud storage through the NAT Gateway cost about <b>$0.045 per GB</b>. They also leave the private path.", "A <span class=\"term\">VPC Endpoint</span> is a private door to the service. For S3 and DynamoDB, the gateway type is free. Limit it to your own and the needed AWS storage, and close other routes to S3."],
        changes: ["+ A free private route to S3","+ Private doors to other services"],
        metrics: {"exposure":"private","p95":26,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "app": block(-13, 0, {"color":"blue","glyph":"server","s":3.8,"h":42,"label":["Worker","heavy ETL"],"cpu":0.5}),
            "ep": block(-1, -5, {"color":"green","glyph":"waypoints","s":3.8,"h":42,"label":["VPC Endpoint","backbone"],"tags":[{"text":"no NAT fee","tone":"green"}]}),
            "nat": block(-1, 7, {"color":"slab","glyph":"dollar","s":3.4,"h":34,"label":["NAT GW","$$$/GB"]}),
            "s3": db(12, -5, {"r":1.9,"h":42,"glyph":"package","label":"S3 Bucket","tags":[{"text":"policy scoped","tone":"green"}]}),
          },
          links: {
            "ae": link("app", "ep", ["app","ep"], {"heads":"end","label":"private route"}),
            "es": link("ep", "s3", ["ep","s3"], {"heads":"end"}),
            "an": link("app", "nat", ["app","nat"], {"heads":"end","style":"dashed","label":"bypassed"}),
          },
          flows: [
            {"route":["ae","es"],"kind":"heavy","rate":2.4,"tag":"PRV"},
          ],
        },
      },
      {
        short: "Peering traps",
        chapter: "tradeoff",
        title: "Three ways to join networks",
        body: ["<b>Peering</b> joins two networks. It does not pass through: A to B and B to C does not give A to C. Addresses must not overlap, and many pairs are hard to manage.", "For dozens of your own networks, use a central hub, a <span class=\"term\">Transit Gateway</span>. Between companies, use PrivateLink. Keep name lookup the same everywhere."],
        metrics: {"exposure":"private","p95":30,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "a": block(-13, -5, {"color":"blue","glyph":"building","s":3.4,"h":36,"label":["VPC A","10.1/16"]}),
            "b": block(-13, 6, {"color":"blue","glyph":"building","s":3.4,"h":36,"label":["VPC B","10.2/16"]}),
            "tgw": block(0, 0, {"color":"purple","glyph":"waypoints","s":4,"h":46,"label":["Transit GW","internal hub"],"tags":[{"text":"transitive","tone":"violet"}]}),
            "pl": block(12, 0, {"color":"green","glyph":"lock","s":3.8,"h":42,"label":["PrivateLink","external SaaS"],"tags":[{"text":"1 service only","tone":"green"}]}),
          },
          links: {
            "at": link("a", "tgw", ["a","tgw"], {"heads":"both"}),
            "bt": link("b", "tgw", ["b","tgw"], {"heads":"both"}),
            "tp": link("tgw", "pl", ["tgw","pl"], {"heads":"end","label":"to partner"}),
          },
          flows: [
            {"route":["at","bt"],"kind":"ping","rate":1.5,"bounce":true},
            {"route":["tp"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "mTLS",
        chapter: "technique",
        title: "Encrypt between your own services too",
        body: ["One hacked program inside the network can read plain traffic and move to other programs.", "With <span class=\"term\">mutual TLS</span>, both sides show a certificate before they talk, and the traffic is encrypted. Tools such as Istio or Linkerd do this and renew certificates every 24 h."],
        changes: ["+ Encrypted calls between programs","+ Short-lived identities"],
        metrics: {"exposure":"zero","p95":34,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "ca": db(0, -9, {"r":1.6,"h":32,"glyph":"key","label":"Mesh CA","tags":[{"text":"24h rotation","tone":"green"}]}),
            "a": block(-11, 2, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Billing Pod","cert ✓"],"cpu":0.35}),
            "b": block(11, 2, {"color":"green","glyph":"shield","s":3.8,"h":42,"label":["Ledger Pod","cert ✓"],"cpu":0.35}),
          },
          links: {
            "ca1": link("ca", "a", ["ca","a"], {"heads":"end","style":"dashed","label":"X.509"}),
            "ca2": link("ca", "b", ["ca","b"], {"heads":"end","style":"dashed","label":"X.509"}),
            "ab": link("a", "b", ["a","b"], {"heads":"both","label":"mTLS encrypted"}),
          },
          flows: [
            {"route":["ca1"],"kind":"ping","rate":0.7},
            {"route":["ca2"],"kind":"ping","rate":0.7},
            {"route":["ab"],"kind":"res","rate":2.4,"bounce":true},
          ],
        },
      },
      {
        short: "Flow logs",
        chapter: "technique",
        title: "Record which connections were allowed",
        body: ["A call times out. Was it a firewall rule or a missing route? <span class=\"term\">Flow logs</span> record accepted and rejected connections and show which it was.", "Send them with name lookup logs to your security tools. Auditors ask for this proof. The default 10-minute interval and compressed storage keep the cost low."],
        metrics: {"exposure":"zero","p95":34,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "vpc": block(-13, 0, {"color":"blue","glyph":"network","s":3.8,"h":42,"label":["VPC ENIs","ACCEPT/REJECT"],"cpu":0.3}),
            "fl": block(-1, 0, {"color":"purple","glyph":"activity","s":3.8,"h":42,"label":["Flow Logs","+ DNS logs"],"cpu":0.25}),
            "siem": db(12, 0, {"r":2,"h":44,"glyph":"search","label":"SIEM / S3","tags":[{"text":"SOC 2 audit ✓","tone":"green"}]}),
          },
          links: {
            "vf": link("vpc", "fl", ["vpc","fl"], {"heads":"end","label":"metadata"}),
            "fs": link("fl", "siem", ["fl","siem"], {"heads":"end","label":"stream"}),
          },
          flows: [
            {"route":["vf","fs"],"kind":"write","rate":2.2},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>One public door.</b> Only the load balancer on port 443, and everything else private.</li><li><b>Least access.</b> Chained firewall rules, limited outgoing traffic and private routes to services.</li><li><b>Trust nothing inside.</b> Encrypt between programs and record the flows.</li></ul>", "Use these steps for any system with real user data. A short test with fake data needs less."],
        metrics: {"exposure":"zero","p95":28,"errors":0,"secReview":"approved"},
        scene: {
          entities: {
            "cust": db(-14, 0, {"r":1.8,"h":38,"glyph":"building","label":"Customer VPC"}),
            "pl": block(-3, 0, {"color":"green","glyph":"lock","s":3.8,"h":44,"label":["PrivateLink","Backbone"]}),
            "app": block(8, -5, {"color":"green","glyph":"shield","s":3.5,"h":38,"label":["mTLS Pods","private"]}),
            "db": db(15, 5, {"r":1.7,"h":38,"glyph":"database","label":"DB Private"}),
            "card": panel({"x":0,"y":0}, "VPC Security Layers", ["= **Edge:** Public ALB (443) or PrivateLink","= **Subnets:** non-overlapping CIDRs, multi-AZ","# **Controls:** SG IDs + egress proxy + VPC EP","! **Inside:** automatic mTLS + VPC Flow Logs"]),
          },
          links: {
            "cp": link("cust", "pl", ["cust","pl"], {"heads":"end"}),
            "pa": link("pl", "app", ["pl","app"], {"heads":"end"}),
            "ad": link("app", "db", ["app","db"], {"heads":"end"}),
          },
          flows: [
            {"route":["cp","pa"],"kind":"ping","rate":2.2,"tag":"PRV"},
            {"route":["ad"],"kind":"res","rate":2},
          ],
        },
      },
    ],
  },
  "iac-environments": {
    id: "iac-environments",
    title: "Terraform & Repeatable Installs",
    summary: "Learn to describe servers and networks in code, so that every installation is the same and reviewed.",
    minutes: 6,
    level: "beginner",
    metrics: ["drift","deployTime","rework","errors"],
    legend: [["write","terraform apply"],["ping","state / drift check"],["poison","manual click"],["res","synced stack"]],
    goals: [
      {"text":"Review changes, see a plan and lock the record","step":1},
      {"text":"Reusable modules that build the same setup for each customer","step":2},
      {"text":"The state file, order of creation and finding changes","step":3},
      {"text":"Automatic checks, Git-driven updates and ready-made paths","step":9},
    ],
    steps: [
      {
        short: "ClickOps",
        chapter: "problem",
        title: "Nobody remembers which checkbox fixed production",
        body: ["A developer sets up the cloud by clicking in a web console. It works. A second customer needs the same, one permission is forgotten, and finding it takes three days.", "Quick fixes by hand make test and live systems <b>drift</b> apart."],
        callout: {"kind":"warn","text":"Audits ask who changed a firewall rule, why and who approved it. Clicks leave weak answers."},
        metrics: {"drift":"high drift","deployTime":"3 days","rework":"massive","errors":18},
        scene: {
          entities: {
            "eng": device(-13, 0, {"w":6,"d":6,"label":"console clicking"}),
            "s1": block(6, -6, {"color":"orange","glyph":"server","s":3.8,"h":42,"label":["Stage","different!"],"cpu":0.4,"heat":0.65,"tags":[{"text":"old IAM role","tone":"amber"}]}),
            "s2": block(6, 6, {"color":"orange","glyph":"server","s":3.8,"h":42,"label":["Prod","mystery flags"],"cpu":0.72,"heat":0.85,"tags":[{"text":"untracked fix","tone":"red"}]}),
          },
          links: {
            "e1": link("eng", "s1", ["eng","s1"], {"heads":"end","label":"manual click"}),
            "e2": link("eng", "s2", ["eng","s2"], {"heads":"end","label":"hotfix"}),
          },
          flows: [
            {"route":["e1"],"kind":"poison","rate":1.5},
            {"route":["e2"],"kind":"poison","rate":1.9},
          ],
        },
      },
      {
        short: "Plan & Apply",
        chapter: "solution",
        title: "Write the setup as code and review it",
        body: ["Write networks, databases and permissions as text files in Git. <span class=\"term\">Terraform</span>, or OpenTofu, reads them and creates the resources.", "For each change, <code>terraform plan</code> shows first what will be added, changed and removed. A colleague reviews it. Then <code>apply</code> does it, while a lock stops others."],
        changes: ["+ The setup as text in Git","+ A preview and a lock"],
        metrics: {"drift":"0%","deployTime":"5 min","rework":"low","errors":0.5},
        scene: {
          entities: {
            "git": block(-13, 0, {"color":"purple","glyph":"gitBranch","s":3.8,"h":42,"label":["Git Repo","main.tf"]}),
            "tf": block(-1, 0, {"color":"green","glyph":"workflow","s":4.2,"h":46,"label":["Terraform","plan → apply"],"tags":[{"text":"PR reviewed","tone":"green"}]}),
            "state": db(-1, 9, {"r":1.7,"h":34,"glyph":"lock","label":"State Lock"}),
            "env": block(12, 0, {"color":"blue","glyph":"boxes","s":4,"h":44,"label":["Customer","Stack"],"tags":[{"text":"reproducible","tone":"green"}]}),
          },
          links: {
            "gt": link("git", "tf", ["git","tf"], {"heads":"end","label":"PR diff"}),
            "ts": link("tf", "state", ["tf","state"], {"heads":"both","label":"lock"}),
            "te": link("tf", "env", ["tf","env"], {"heads":"end","label":"apply"}),
          },
          flows: [
            {"route":["gt","te"],"kind":"write","rate":2,"tag":"TF"},
            {"route":["ts"],"kind":"ping","rate":1.2,"bounce":true},
          ],
        },
      },
      {
        short: "Modules",
        chapter: "solution",
        title: "One module builds every environment",
        body: ["Bundle the network, cluster, database and alerts into one <span class=\"term\">module</span> with a version number.", "For a new customer, give only an address range, a size, a domain and a key. About 25 lines build a separate setup. Test a new version on staging, while live customers stay on the old one."],
        changes: ["+ A module with versions","+ Separate setups for each customer"],
        metrics: {"drift":"zero","deployTime":"5 min","rework":"low","errors":0},
        scene: {
          entities: {
            "mod": block(-12, 0, {"color":"green","glyph":"boxes","s":4.2,"h":46,"label":["TF Module","v2.4"],"tags":[{"text":"1 source of truth","tone":"green"}]}),
            "e1": block(9, -9, {"color":"blue","glyph":"server","s":3.5,"h":38,"label":["Staging","1× size"],"cpu":0.25}),
            "e2": block(9, 0, {"color":"blue","glyph":"server","s":3.5,"h":38,"label":["Acme Prod","4× size"],"cpu":0.45}),
            "e3": block(9, 9, {"color":"blue","glyph":"server","s":3.5,"h":38,"label":["Bank Prod","BYOK + PL"],"cpu":0.4}),
          },
          links: {
            "m1": link("mod", "e1", ["mod","e1"], {"heads":"end"}),
            "m2": link("mod", "e2", ["mod","e2"], {"heads":"end"}),
            "m3": link("mod", "e3", ["mod","e3"], {"heads":"end"}),
          },
          flows: [
            {"fanout":true,"routes":[{"path":["m1"]},{"path":["m2"]},{"path":["m3"]}],"kind":"res","rate":1.5},
          ],
        },
      },
      {
        short: "State file",
        chapter: "insight",
        title: "The state file links code to real things",
        body: ["Terraform must know which real database belongs to which line of code. It stores this in the <span class=\"term\">state file</span>.", "The file can contain passwords in plain text, even values marked <code>sensitive</code>. So never put it in Git. Keep it in encrypted storage with old versions and strict access."],
        metrics: {"drift":"0%","deployTime":"5 min","rework":"low","errors":0},
        scene: {
          entities: {
            "hcl": block(-12, 0, {"color":"purple","glyph":"code","s":3.8,"h":42,"label":["HCL Code","aws_db.main"]}),
            "st": db(0, 0, {"r":2,"h":44,"glyph":"fileKey","label":"tfstate","tags":[{"text":"KMS encrypted","tone":"green"}]}),
            "cloud": block(12, 0, {"color":"blue","glyph":"database","s":3.8,"h":42,"label":["Real RDS","arn:aws:…"]}),
          },
          links: {
            "hs": link("hcl", "st", ["hcl","st"], {"heads":"end","label":"maps"}),
            "sc": link("st", "cloud", ["st","cloud"], {"heads":"both","label":"refresh"}),
          },
          flows: [
            {"route":["hs","sc"],"kind":"ping","rate":1.6,"bounce":true},
          ],
        },
      },
      {
        short: "Locking",
        chapter: "technique",
        title: "Only one change at a time",
        body: ["Two engineers run <code>apply</code> at the same moment. The state file is damaged, and real resources are forgotten.", "Turn on <span class=\"term\">locking</span>. The second run waits or stops. If a run dies and leaves the lock, check that nothing is still running before you use <code>force-unlock</code>."],
        metrics: {"drift":"0%","deployTime":"5 min","rework":"low","errors":0},
        scene: {
          entities: {
            "a": device(-13, -5, {"w":6,"d":6,"label":"CI Run #41"}),
            "b": device(-13, 6, {"w":6,"d":6,"label":"CI Run #42"}),
            "lock": block(0, 0, {"color":"green","glyph":"lock","s":4,"h":46,"label":["State Lock","held by #41"],"tags":[{"text":"atomic lease","tone":"green"}]}),
            "s3": db(12, 0, {"r":1.9,"h":42,"glyph":"package","label":"S3 Versioned","tags":[{"text":"rollbackable","tone":"green"}]}),
          },
          links: {
            "al": link("a", "lock", ["a","lock"], {"heads":"end","label":"acquired ✓"}),
            "bl": link("b", "lock", ["b","lock"], {"heads":"end","style":"cut","fail":0.85,"label":"wait"}),
            "ls": link("lock", "s3", ["lock","s3"], {"heads":"end","label":"commit state"}),
          },
          flows: [
            {"route":["al","ls"],"kind":"write","rate":1.8,"tag":"TF"},
            {"route":["bl"],"kind":"poison","rate":1},
          ],
        },
      },
      {
        short: "Dep graph",
        chapter: "technique",
        title: "Terraform works out the order itself",
        body: ["When the database refers to a subnet, Terraform knows that the subnet comes first. It builds a graph of such links.", "So it creates network, subnets, then database, and does unrelated things at the same time. It removes them in the reverse order. Let references express this, and rarely write the order by hand."],
        metrics: {"drift":"0%","deployTime":"5 min","rework":"low","errors":0},
        scene: {
          entities: {
            "vpc": block(-13, 0, {"color":"purple","glyph":"network","s":3.6,"h":40,"label":["1. VPC","first"]}),
            "sub": block(-2, -6, {"color":"blue","glyph":"layers","s":3.5,"h":38,"label":["2. Subnets","parallel"]}),
            "s3": block(-2, 6, {"color":"blue","glyph":"package","s":3.5,"h":38,"label":["2. Buckets","parallel"]}),
            "rds": db(11, 0, {"r":1.9,"h":42,"glyph":"database","label":"3. RDS + App","tags":[{"text":"DAG ordered","tone":"green"}]}),
          },
          links: {
            "vs": link("vpc", "sub", ["vpc","sub"], {"heads":"end"}),
            "vb": link("vpc", "s3", ["vpc","s3"], {"heads":"end"}),
            "sr": link("sub", "rds", ["sub","rds"], {"heads":"end"}),
            "br": link("s3", "rds", ["s3","rds"], {"heads":"end"}),
          },
          flows: [
            {"fanout":true,"routes":[{"path":["vs","sr"]},{"path":["vb","br"]}],"kind":"write","rate":1.5},
          ],
        },
      },
      {
        short: "Drift watch",
        chapter: "technique",
        title: "Find changes made by hand",
        body: ["At 2 AM, someone fixes the live system in the console. The next release silently removes the fix.", "Run <code>terraform plan</code> every night. With <code>-detailed-exitcode</code>, the result 2 means there is a difference. Alert the team, and either undo the change or add it to the code."],
        changes: ["+ A nightly check for differences"],
        metrics: {"drift":"0%","deployTime":"5 min","rework":"low","errors":0},
        scene: {
          entities: {
            "cron": block(-12, -5, {"color":"blue","glyph":"clock","s":3.6,"h":38,"label":["Nightly CI","exit code 2"]}),
            "prod": block(-12, 6, {"color":"orange","glyph":"server","s":3.6,"h":38,"label":["Live Cloud","SG edited!"],"heat":0.65,"tags":[{"text":"drift found","tone":"amber"}]}),
            "plan": block(1, 0, {"color":"yellow","glyph":"scan","s":4,"h":44,"label":["Drift Diff","plan check"]}),
            "slack": block(13, 0, {"color":"green","glyph":"bell","s":3.6,"h":40,"label":["#infra-alerts","open PR"]}),
          },
          links: {
            "cp": link("cron", "plan", ["cron","plan"], {"heads":"end"}),
            "pp": link("prod", "plan", ["prod","plan"], {"heads":"end","style":"dashed","label":"diff"}),
            "ps": link("plan", "slack", ["plan","slack"], {"heads":"end","label":"notify"}),
          },
          flows: [
            {"route":["cp"],"kind":"ping","rate":1.2},
            {"route":["pp"],"kind":"poison","rate":1},
            {"route":["ps"],"kind":"msg","rate":1.4},
          ],
        },
      },
      {
        short: "Blast radius",
        chapter: "tradeoff",
        title: "Split one large state into several",
        body: ["One huge state file makes plans slow, and one typing error can reach everything.", "Split it by how often parts change: network, data, applications. Protect live databases with <code>prevent_destroy</code>. It does not help if you delete the code, so also turn on the cloud's deletion protection."],
        metrics: {"drift":"0%","deployTime":"3 min","rework":"low","errors":0},
        scene: {
          entities: {
            "vpc": block(-12, 0, {"color":"purple","glyph":"network","s":3.6,"h":42,"label":["01-vpc","quarterly"],"tags":[{"text":"isolated state","tone":"gray"}]}),
            "rds": db(0, 0, {"r":2,"h":44,"glyph":"lock","label":"02-data","tags":[{"text":"prevent_destroy","tone":"green"}]}),
            "app": block(12, 0, {"color":"green","glyph":"rocket","s":3.6,"h":42,"label":["03-apps","daily deploys"],"cpu":0.3}),
            "z": zone(8, 17, -7, 7, "FAST BLAST RADIUS"),
          },
          links: {
            "vr": link("vpc", "rds", ["vpc","rds"], {"heads":"end","style":"dashed","label":"outputs"}),
            "ra": link("rds", "app", ["rds","app"], {"heads":"end","style":"dashed","label":"outputs"}),
          },
          flows: [
            {"route":["vr"],"kind":"ping","rate":0.8},
            {"route":["ra"],"kind":"res","rate":1.8},
          ],
        },
      },
      {
        short: "Policy & secrets",
        chapter: "technique",
        title: "Let tools block unsafe changes",
        body: ["A change opens a database to the internet, and a tired reviewer approves it.", "Add automatic checks, such as Checkov or Trivy, that <b>reject</b> open firewalls, unencrypted storage and too-wide permissions. Get passwords from a secret store, never from settings files. Also require a named owner to review access and network changes."],
        metrics: {"drift":"0%","deployTime":"3 min","rework":"low","errors":0},
        scene: {
          entities: {
            "pr": block(-13, 0, {"color":"purple","glyph":"gitPull","s":3.6,"h":40,"label":["Open PR","plan.json"]}),
            "opa": block(-1, 0, {"color":"green","glyph":"shield","s":4,"h":46,"label":["OPA / Checkov","policy gate"],"tags":[{"text":"no 0.0.0.0/0","tone":"green"}]}),
            "vault": db(12, -6, {"r":1.7,"h":34,"glyph":"key","label":"Secrets Mgr","tags":[{"text":"runtime inject","tone":"green"}]}),
            "bad": block(12, 6, {"color":"orange","glyph":"ban","s":3.4,"h":34,"label":["IAM *:* PR","rejected"]}),
          },
          links: {
            "po": link("pr", "opa", ["pr","opa"], {"heads":"end"}),
            "ov": link("opa", "vault", ["opa","vault"], {"heads":"end","label":"pass ✓"}),
            "ob": link("opa", "bad", ["opa","bad"], {"heads":"end","style":"cut","fail":0.9,"label":"blocked"}),
          },
          flows: [
            {"route":["po","ov"],"kind":"res","rate":1.8},
            {"route":["ob"],"kind":"poison","rate":1.2},
          ],
        },
      },
      {
        short: "CI/CD gates",
        chapter: "technique",
        title: "Pull changes from Git and offer easy paths",
        body: ["Stop applying from laptops. The pipeline runs Terraform with short-lived permissions. For Kubernetes, tools such as Argo CD watch Git and keep the cluster matching it. This is <span class=\"term\">GitOps</span>.", "Give developers a ready-made path: answer 5 questions and get network, release pipeline and alerts."],
        changes: ["+ Short-lived permissions and GitOps","+ A ready-made path for developers"],
        metrics: {"drift":"0%","deployTime":"3 min","rework":"low","errors":0},
        scene: {
          entities: {
            "pr": block(-14, 0, {"color":"purple","glyph":"gitPull","s":3.5,"h":40,"label":["PR + Plan","comment"]}),
            "stg": block(-2, -6, {"color":"blue","glyph":"flask","s":3.6,"h":38,"label":["Staging","auto-apply"]}),
            "gate": block(-2, 6, {"color":"yellow","glyph":"userCheck","s":3.4,"h":34,"label":["Approval","gate"]}),
            "prod": block(12, 0, {"color":"green","glyph":"rocket","s":4,"h":44,"label":["Prod","OIDC apply"],"tags":[{"text":"no laptop keys","tone":"green"}]}),
            "canary": ghost(12, -9, 3.6, 38, "CANARY 5%"),
            "pipe": panel({"x":0,"y":0}, "CI/CD Promotion Pipeline", [], {"corner":"tr","icon":"gitPull","chart":"pipeline","stages":[{"label":"Plan","value":"PR diff","sub":"OPA check","tone":"violet"},{"label":"Stage","value":"Auto","sub":"smoke test","tone":"blue"},{"label":"Canary","value":"5%","sub":"OIDC role","tone":"amber"},{"label":"Prod","value":"100%","sub":"GitOps","tone":"green"}]}),
          },
          links: {
            "ps": link("pr", "stg", ["pr","stg"], {"heads":"end","label":"merge"}),
            "sg": link("stg", "gate", ["stg","gate"], {"heads":"end","label":"smoke ok"}),
            "gp": link("gate", "prod", ["gate","prod"], {"heads":"end","label":"promote"}),
          },
          flows: [
            {"route":["ps","sg","gp"],"kind":"write","rate":1.8,"tag":"TF"},
          ],
        },
      },
      {
        short: "Pinning & import",
        chapter: "tradeoff",
        title: "Fix versions and take over old resources carefully",
        body: ["A new version of the cloud plugin changes behaviour just before an urgent fix. Set the version and save the lock file in Git.", "Old resources made by hand can be brought under Terraform with <code>import</code> blocks, without recreating them. Then run a plan and check that nothing will be replaced."],
        metrics: {"drift":"zero","deployTime":"3 min","rework":"low","errors":0},
        scene: {
          entities: {
            "leg": block(-12, 0, {"color":"orange","glyph":"server","s":3.8,"h":42,"label":["Legacy DB","ClickOps"]}),
            "imp": block(0, 0, {"color":"blue","glyph":"gitCommit","s":3.8,"h":42,"label":["import { }","lock v5.40"],"tags":[{"text":"0 recreation","tone":"green"}]}),
            "tf": block(12, 0, {"color":"green","glyph":"check","s":3.8,"h":42,"label":["Managed","by Git ✓"]}),
          },
          links: {
            "li": link("leg", "imp", ["leg","imp"], {"heads":"end","label":"adopt"}),
            "it": link("imp", "tf", ["imp","tf"], {"heads":"end","label":"no diff"}),
          },
          flows: [
            {"route":["li","it"],"kind":"res","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Code, not clicks.</b> Review a plan before each change, and reuse modules.</li><li><b>Guard the state.</b> Encrypt it, lock it and split it.</li><li><b>Check automatically.</b> Block unsafe changes and find changes made by hand.</li></ul>", "Use this for anything that you must build twice or prove to auditors. A short experiment can be clicked."],
        metrics: {"drift":"zero","deployTime":"3 min","rework":"low","errors":0},
        scene: {
          entities: {
            "git": block(-13, 0, {"color":"purple","glyph":"gitBranch","s":3.6,"h":42,"label":["Modules","pinned"]}),
            "ci": block(-2, 0, {"color":"green","glyph":"workflow","s":3.8,"h":44,"label":["CI Plan/Apply","OIDC + OPA"]}),
            "st": db(-2, 9, {"r":1.6,"h":32,"glyph":"lock","label":"Locked State"}),
            "envs": crowd(7, 15, -6, 6, 6, "dev · stage · silos"),
            "card": panel({"x":0,"y":0}, "Terraform Discipline", ["= **Review:** PR plan diff + Checkov/OPA policy","= **Protect:** encrypted remote state + locking","# **Isolate:** split vpc / data / app states","! **Monitor:** nightly plan alerts on console drift"]),
          },
          links: {
            "gc": link("git", "ci", ["git","ci"], {"heads":"end"}),
            "cs": link("ci", "st", ["ci","st"], {"heads":"both"}),
            "ce": link("ci", "envs", ["ci","envs"], {"heads":"end"}),
          },
          flows: [
            {"route":["gc","ce"],"kind":"write","rate":2},
            {"route":["cs"],"kind":"ping","rate":1,"bounce":true},
          ],
        },
      },
    ],
  },
  "onprem-airgap": {
    id: "onprem-airgap",
    title: "On-Prem & Air-Gapped Deploys",
    summary: "How to install, update and repair your software inside customer networks that have no internet connection.",
    minutes: 6,
    level: "advanced",
    metrics: ["exposure","deployTime","secReview","mttr"],
    legend: [["heavy","signed bundle"],["res","local traffic"],["write","diag / mirror"],["ping","verify / attest"],["poison","blocked call"]],
    goals: [
      {"text":"How to ship a signed package with a parts list","step":1},
      {"text":"How to find hidden internet needs before installing","step":2},
      {"text":"How to check signatures, run local AI and move files in","step":5},
      {"text":"How private certificates, offline licenses and safe reports work","step":8},
    ],
    steps: [
      {
        short: "No internet",
        chapter: "problem",
        title: "Your app hangs inside a closed network",
        body: ["A defense customer installs your app. Its network has <b>no internet</b> at all. This is called an <span class=\"term\">air gap</span>.", "Your app tries to reach an AI service and a font server. It waits and then fails with unclear errors. The install stops for weeks."],
        callout: {"kind":"warn","text":"One hidden download during setup can delay the launch for days."},
        metrics: {"exposure":"zero","deployTime":"failed","secReview":"blocked","mttr":"days"},
        scene: {
          entities: {
            "app": block(-10, 0, {"color":"orange","glyph":"server","s":4.2,"h":46,"label":["App","inside DC"],"cpu":0.72,"heat":0.8}),
            "wall": block(2, 0, {"color":"slab","glyph":"ban","s":2.8,"h":52,"label":["Air-Gap","Wall"],"tags":[{"text":"no egress","tone":"red"}]}),
            "saas": block(13, 0, {"color":"purple","glyph":"globe","s":3.8,"h":40,"label":["Public","Internet"]}),
          },
          links: {
            "aw": link("app", "wall", ["app","wall"], {"heads":"end","style":"cut","fail":0.9,"label":"timeout"}),
          },
          flows: [
            {"route":["aw"],"kind":"poison","rate":2},
          ],
        },
      },
      {
        short: "Signed bundle",
        chapter: "solution",
        title: "Ship everything in one signed package",
        body: ["The customer cannot download missing parts. So bring every part with you: program images, install files, AI model files and a parts list.", "Put them in one file with a signature. This is your <span class=\"term\">offline bundle</span>. The customer checks it and loads it into their own image server."],
        callout: {"kind":"insight","text":"In your own tests, block all outgoing traffic."},
        changes: ["+ Signed offline bundle","+ Local registry + local LLM"],
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"10 min"},
        scene: {
          entities: {
            "pkg": db(-13, 0, {"r":2,"h":42,"glyph":"package","label":"Signed Bundle","tags":[{"text":"images + SBOM","tone":"green"}]}),
            "reg": db(-1, 0, {"r":2,"h":42,"glyph":"lock","label":"Local Registry"}),
            "k8s": block(12, 0, {"color":"green","glyph":"container","s":4.4,"h":48,"label":["Offline K8s","+ Local LLM"],"cpu":0.42,"tags":[{"text":"0 external calls","tone":"green"}]}),
            "z": zone(-6, 17, -9, 9, "AIR-GAPPED DATACENTER"),
          },
          links: {
            "pr": link("pkg", "reg", ["pkg","reg"], {"heads":"end","label":"scan + verify"}),
            "rk": link("reg", "k8s", ["reg","k8s"], {"heads":"end","label":"local pull"}),
          },
          flows: [
            {"route":["pr"],"kind":"heavy","rate":1.2},
            {"route":["rk"],"kind":"res","rate":2.2},
          ],
        },
      },
      {
        short: "Hidden calls",
        chapter: "problem",
        title: "Find the hidden calls to the internet",
        body: ["The page stays white. Its fonts come from a server that nobody can reach. Error trackers and certificate checks also call out.", "Run your app where all outgoing traffic is blocked, and list every attempt. This place is a <span class=\"term\">sandbox</span>. Include the fonts, icons and location data in your package."], callout: { kind: 'tip', text: "Check the clocks too. A 6-minute difference can break sign-in." },
        metrics: {"exposure":"zero","deployTime":"hours","secReview":"blocked","mttr":"hours"},
        scene: {
          entities: {
            "ui": block(-12, 0, {"color":"orange","glyph":"window","s":3.8,"h":42,"label":["Web App","blank screen!"],"heat":0.65}),
            "cdn": block(2, -8.5, {"color":"slab","glyph":"globe","s":3.4,"h":34,"label":["Fonts CDN","blocked"]}),
            "sdk": block(2, 0, {"color":"slab","glyph":"bug","s":3.4,"h":34,"label":["Telemetry","retry loop"]}),
            "ntp": block(2, 8.5, {"color":"yellow","glyph":"clock","s":3.4,"h":34,"label":["Clock Skew","+6 min"],"tags":[{"text":"JWT invalid","tone":"amber"}]}),
            "fix": block(13, 0, {"color":"green","glyph":"check","s":3.6,"h":40,"label":["Preflight","egress test"]}),
          },
          links: {
            "uc": link("ui", "cdn", ["ui","cdn"], {"heads":"end","style":"cut","fail":0.8}),
            "us": link("ui", "sdk", ["ui","sdk"], {"heads":"end","style":"cut","fail":0.8}),
            "un": link("ui", "ntp", ["ui","ntp"], {"heads":"end","style":"dashed"}),
            "cf": link("cdn", "fix", ["cdn","fix"], {"heads":"end","style":"dashed","label":"catch in CI"}),
            "nf": link("ntp", "fix", ["ntp","fix"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["uc"],"kind":"poison","rate":1.4},
            {"route":["us"],"kind":"poison","rate":1.4},
            {"route":["cf"],"kind":"ping","rate":0.8},
            {"route":["nf"],"kind":"ping","rate":0.8},
          ],
        },
      },
      {
        short: "Mirroring",
        chapter: "technique",
        title: "Point images to the local server and fix them",
        body: ["Your install files name a public server. Inside, only the customer's server exists. So make the server address a setting.", "Do not use the label <code>:latest</code>, because it can change. Name each image by its <span class=\"term\">digest</span>, a fingerprint of its content. The same digest means the same files. A shared digest can also pick the right processor type."],
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"ready","mttr":"15 min"},
        scene: {
          entities: {
            "src": db(-12, 0, {"r":1.8,"h":40,"glyph":"package","label":"Bundle Tarball"}),
            "mir": block(0, 0, {"color":"blue","glyph":"refresh","s":4,"h":44,"label":["skopeo / Zarf","copy by digest"],"tags":[{"text":"no :latest","tone":"green"}]}),
            "harbor": db(12, 0, {"r":2,"h":42,"glyph":"lock","label":"Harbor Local","tags":[{"text":"sha256 pinned","tone":"green"}]}),
          },
          links: {
            "sm": link("src", "mir", ["src","mir"], {"heads":"end"}),
            "mh": link("mir", "harbor", ["mir","harbor"], {"heads":"end","label":"rewrite ref"}),
          },
          flows: [
            {"route":["sm","mh"],"kind":"heavy","rate":1.6},
          ],
        },
      },
      {
        short: "SBOM & CVEs",
        chapter: "technique",
        title: "Send a parts list and scan results",
        body: ["The security team must approve every release. They ask what is inside and which parts have known flaws.", "On each release, create an <span class=\"term\">SBOM</span>, the list of parts, and scan the images. Sign both reports. Explain each flaw that cannot be used against them. A review of 3 weeks can become 10 minutes."],
        changes: ["+ SPDX/CycloneDX SBOM","+ Trivy/Grype report"],
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"12 min"},
        scene: {
          entities: {
            "ci": block(-12, 0, {"color":"purple","glyph":"code","s":3.8,"h":42,"label":["Release CI","build v2.4"]}),
            "sbom": block(0, -5, {"color":"blue","glyph":"listOrdered","s":3.6,"h":38,"label":["SBOM","SPDX / CDX"]}),
            "scan": block(0, 6, {"color":"green","glyph":"scan","s":3.6,"h":38,"label":["Trivy Scan","0 Critical"],"tags":[{"text":"CVE report","tone":"green"}]}),
            "sec": block(12, 0, {"color":"green","glyph":"shield","s":3.8,"h":44,"label":["InfoSec","fast approve ✓"]}),
          },
          links: {
            "cs": link("ci", "sbom", ["ci","sbom"], {"heads":"end"}),
            "cv": link("ci", "scan", ["ci","scan"], {"heads":"end"}),
            "ss": link("sbom", "sec", ["sbom","sec"], {"heads":"end"}),
            "vs": link("scan", "sec", ["scan","sec"], {"heads":"end"}),
          },
          flows: [
            {"route":["cs","ss"],"kind":"write","rate":1.4},
            {"route":["cv","vs"],"kind":"ping","rate":1.4},
          ],
        },
      },
      {
        short: "Cosign verify",
        chapter: "technique",
        title: "Check signatures before anything starts",
        body: ["Someone could change a file on the way in. How would the customer know?", "Sign images and install files before you ship. Then a rule in the customer's cluster refuses to start anything without a valid signature. This check is <span class=\"term\">admission control</span>."],
        callout: {"kind":"insight","text":"Also block all network traffic between parts, except what you allow."},
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"10 min"},
        scene: {
          entities: {
            "ci": block(-13, 0, {"color":"purple","glyph":"key","s":3.6,"h":40,"label":["Cosign Sign","KMS priv key"]}),
            "adm": block(0, 0, {"color":"green","glyph":"shield","s":4.2,"h":46,"label":["Kyverno Gate","verify pubkey"],"tags":[{"text":"admit signed only","tone":"green"}]}),
            "ok": block(12, -6, {"color":"green","glyph":"container","s":3.4,"h":36,"label":["Signed Pod","scheduled ✓"]}),
            "bad": block(12, 6, {"color":"orange","glyph":"skull","s":3.4,"h":36,"label":["Tampered","rejected"]}),
          },
          links: {
            "ca": link("ci", "adm", ["ci","adm"], {"heads":"end","label":"signature"}),
            "ao": link("adm", "ok", ["adm","ok"], {"heads":"end","label":"valid ✓"}),
            "ab": link("adm", "bad", ["adm","bad"], {"heads":"end","style":"cut","fail":0.9,"label":"denied"}),
          },
          flows: [
            {"route":["ca","ao"],"kind":"ping","rate":1.8},
            {"route":["ab"],"kind":"poison","rate":1.2},
          ],
        },
      },
      {
        short: "Local models",
        chapter: "solution",
        title: "Run the AI model on local machines",
        body: ["Your app calls an online AI service, which the closed network cannot reach. So run a model on the customer's own graphics processors.", "Make it speak the same <span class=\"term\">API</span>, the same request format, as the online one. Then you change only the address. Shrunken model files need less memory."], callout: { kind: 'tip', text: "Measure speed on the customer's exact hardware before you promise anything." },
        changes: ["+ Local OpenAI-compat gateway","+ Quantized local weights"],
        metrics: {"exposure":"zero","deployTime":"6 min","secReview":"approved","mttr":"10 min"},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"blue","glyph":"code","s":3.8,"h":42,"label":["App Pod","/v1/chat"],"cpu":0.35}),
            "vllm": block(0, 0, {"color":"green","glyph":"bot","s":4.2,"h":46,"label":["Local vLLM","GPU Node"],"cpu":0.72,"tags":[{"text":"0 token egress","tone":"green"}]}),
            "wts": db(12, 0, {"r":2,"h":42,"glyph":"layers","label":"Model Weights","tags":[{"text":"FP8 / AWQ","tone":"gray"}]}),
            "z": zone(-16, 17, -8, 8, "ENCLAVE GPU POOL"),
          },
          links: {
            "av": link("app", "vllm", ["app","vllm"], {"heads":"end","label":"local HTTP"}),
            "wv": link("wts", "vllm", ["wts","vllm"], {"heads":"end","label":"read-only PV"}),
          },
          flows: [
            {"route":["av"],"kind":"req","rate":2,"bounce":true},
            {"route":["wv"],"kind":"heavy","rate":0.8},
          ],
        },
      },
      {
        short: "Data diode",
        chapter: "tradeoff",
        title: "Move updates through a checking station",
        body: ["Nothing enters the closed network directly. Files pass a checking computer, a one-way device or a hand-carried encrypted disk.", "This middle zone is a <span class=\"term\">DMZ</span>. Cut large files into <b>2 GB</b> pieces, so a broken copy resumes. Add a fingerprint for each piece and check it on both sides."],
        metrics: {"exposure":"zero","deployTime":"15 min","secReview":"approved","mttr":"10 min"},
        scene: {
          entities: {
            "ext": block(-13, 0, {"color":"purple","glyph":"package","s":3.6,"h":40,"label":["Vendor Drop","checksums"]}),
            "dmz": block(-1, 0, {"color":"yellow","glyph":"scan","s":4,"h":46,"label":["DMZ Scan","AV + Hash"],"tags":[{"text":"quarantine","tone":"amber"}]}),
            "in": block(12, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["High Side","one-way in"]}),
          },
          links: {
            "ed": link("ext", "dmz", ["ext","dmz"], {"heads":"end","label":"manifest"}),
            "di": link("dmz", "in", ["dmz","in"], {"heads":"end","label":"diode / SSD"}),
          },
          flows: [
            {"route":["ed","di"],"kind":"heavy","rate":1.3},
          ],
        },
      },
      {
        short: "Internal PKI",
        chapter: "technique",
        title: "Trust the customer's own certificate authority",
        body: ["A public certificate service cannot be reached. The customer signs certificates with its own root, called a <span class=\"term\">private CA</span>.", "Your app must trust that root. Python, Node, Go and Java each look for it in different places, so test each one. Renew short-lived certificates with tools inside the network."],
        metrics: {"exposure":"zero","deployTime":"6 min","secReview":"approved","mttr":"10 min"},
        scene: {
          entities: {
            "ca": db(-12, 0, {"r":1.9,"h":42,"glyph":"key","label":"Private Root CA","tags":[{"text":"customer PKI","tone":"green"}]}),
            "cm": block(0, 0, {"color":"blue","glyph":"refresh","s":3.8,"h":42,"label":["cert-manager","auto-rotate"]}),
            "ing": block(12, 0, {"color":"green","glyph":"lock","s":3.8,"h":42,"label":["Ingress TLS","SAN verified"]}),
          },
          links: {
            "cc": link("ca", "cm", ["ca","cm"], {"heads":"end","label":"issue"}),
            "ci": link("cm", "ing", ["cm","ing"], {"heads":"end","label":"mount secret"}),
          },
          flows: [
            {"route":["cc","ci"],"kind":"ping","rate":1.4},
          ],
        },
      },
      {
        short: "Licenses & upgrades",
        chapter: "tradeoff",
        title: "Use offline licenses and safe upgrades",
        body: ["Your app cannot call home to check payment. So give the customer a signed <span class=\"term\">license file</span> with seats and an end date. Warn 60 days early, and never stop the live system.", "Before an upgrade, check disk, memory and clocks, and back up the database. One command must go back."],
        callout: {"kind":"warn","text":"Do not remove old database fields in the same release."},
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"8 min"},
        scene: {
          entities: {
            "lic": db(-12, -5, {"r":1.7,"h":34,"glyph":"fileKey","label":"JWT License","tags":[{"text":"grace period","tone":"green"}]}),
            "bk": db(-12, 6, {"r":1.7,"h":34,"glyph":"database","label":"Pre-Upgrade DB"}),
            "helm": block(0, 0, {"color":"blue","glyph":"workflow","s":4,"h":44,"label":["Helm Upgrade","preflight ✓"]}),
            "app": block(12, 0, {"color":"green","glyph":"undo","s":3.8,"h":42,"label":["Rollback","ready in 1 cmd"]}),
          },
          links: {
            "lh": link("lic", "helm", ["lic","helm"], {"heads":"end","style":"dashed"}),
            "bh": link("bk", "helm", ["bk","helm"], {"heads":"end","label":"snapshot"}),
            "ha": link("helm", "app", ["helm","app"], {"heads":"both"}),
          },
          flows: [
            {"route":["bh","ha"],"kind":"write","rate":1.4},
          ],
        },
      },
      {
        short: "Support zip",
        chapter: "solution",
        title: "Fix problems from a cleaned report file",
        body: ["Something fails, and you cannot log in to look. Ask the customer to run one command, such as <code>diag export</code>.", "It packs logs, settings changes and health results into one file. This is a <span class=\"term\">diagnostic bundle</span>. It removes passwords and personal data first. The security team can read it before they send it."],
        changes: ["+ diag export CLI","+ Auto PII/secret redaction"],
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"8 min"},
        scene: {
          entities: {
            "k8s": block(-12, 0, {"color":"green","glyph":"container","s":4.2,"h":46,"label":["Offline","Cluster"]}),
            "diag": block(0, 0, {"color":"yellow","glyph":"eyeOff","s":4,"h":44,"label":["Sanitized","Diag Zip"],"tags":[{"text":"PII stripped","tone":"green"}]}),
            "fde": device(13, 0, {"w":6,"d":6,"label":"FDE debug"}),
          },
          links: {
            "kd": link("k8s", "diag", ["k8s","diag"], {"heads":"end","label":"collect + scrub"}),
            "df": link("diag", "fde", ["diag","fde"], {"heads":"end","style":"dashed","label":"reviewed share"}),
          },
          flows: [
            {"route":["kd","df"],"kind":"write","rate":1.6},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Bring everything.</b> Ship one signed package with images, models and a parts list.</li><li><b>Assume no internet.</b> Block it in your tests, and use local services and private certificates.</li><li><b>Support from outside.</b> Plan safe upgrades and reports that hide secrets.</li></ul>", "Use this for customers whose networks are closed. For normal cloud customers, one online service is much simpler."],
        metrics: {"exposure":"zero","deployTime":"5 min","secReview":"approved","mttr":"8 min"},
        scene: {
          entities: {
            "pkg": db(-13, 0, {"r":1.8,"h":40,"glyph":"package","label":"Signed + SBOM"}),
            "reg": db(-2, 0, {"r":1.8,"h":40,"glyph":"lock","label":"Local Registry"}),
            "k8s": block(10, -4, {"color":"green","glyph":"container","s":3.8,"h":42,"label":["K8s + vLLM","PKI + Kyverno"]}),
            "diag": block(10, 7, {"color":"yellow","glyph":"eyeOff","s":3.4,"h":34,"label":["Diag Zip","redacted"]}),
            "card": panel({"x":0,"y":0}, "Air-Gap Essentials", ["= **Bundle:** pinned digests, charts, weights, SBOM","= **Verify:** Cosign + Kyverno admission gate","# **Localize:** private CA, local LLM, no CDNs","! **Support:** redacted diag zip + safe rollbacks"]),
          },
          links: {
            "pr": link("pkg", "reg", ["pkg","reg"], {"heads":"end"}),
            "rk": link("reg", "k8s", ["reg","k8s"], {"heads":"end"}),
            "kd": link("k8s", "diag", ["k8s","diag"], {"heads":"end","style":"dashed"}),
          },
          flows: [
            {"route":["pr"],"kind":"heavy","rate":1},
            {"route":["rk"],"kind":"res","rate":2},
            {"route":["kd"],"kind":"write","rate":1},
          ],
        },
      },
    ],
  },
  "slo-incidents": {
    id: "slo-incidents",
    title: "SLOs, Error Budgets & War Rooms",
    summary: "Learn to set reliability goals, alert only when users suffer and lead a team through an outage.",
    minutes: 6,
    level: "intermediate",
    metrics: ["errorBudget","mttr","avail","errors"],
    legend: [["telemetry","SLI signal"],["ping","probe / page"],["poison","burn spike"],["res","healthy"],["write","post-mortem"]],
    goals: [
      {"text":"Measures, goals, error budget and alerts","step":1},
      {"text":"Goals against contracts, and balancing speed","step":2},
      {"text":"Alerts over two time windows and four signals","step":4},
      {"text":"Roles in an outage, written steps and reviews","step":7},
    ],
    steps: [
      {
        short: "Alert fatigue",
        chapter: "problem",
        title: "Too many alerts hide the real one",
        body: ["An engineer is woken 20 times a week because a processor reaches 82%. No user noticed anything.", "The engineer starts to ignore alerts. Then a <b>real outage</b> is missed."],
        callout: {"kind":"warn","text":"If more than half of alerts need no action, people stop paying attention."},
        metrics: {"errorBudget":"unknown","mttr":"2 hours","avail":99.1,"errors":1.2},
        scene: {
          entities: {
            "srv": block(-12, 0, {"color":"orange","glyph":"server","s":4,"h":44,"label":["CPU 82%","users fine!"],"cpu":0.82,"heat":0.65}),
            "page": block(0, 0, {"color":"yellow","glyph":"siren","s":3.8,"h":42,"label":["50 Alerts","/ week"],"heat":0.8,"tags":[{"text":"false alarms","tone":"red"}]}),
            "oncall": device(13, 0, {"w":6,"d":6,"label":"exhausted eng"}),
          },
          links: {
            "sp": link("srv", "page", ["srv","page"], {"heads":"end","label":"CPU > 80%"}),
            "po": link("page", "oncall", ["page","oncall"], {"heads":"end","label":"3 AM page"}),
          },
          flows: [
            {"route":["sp","po"],"kind":"poison","rate":3.2},
          ],
        },
      },
      {
        short: "SLIs & Budget",
        chapter: "solution",
        title: "Measure what users feel",
        body: ["Measure the share of requests that succeed fast, for example under 300 ms. This measure is an <span class=\"term\">SLI</span>. The goal for it, such as 99.9%, is an <span class=\"term\">SLO</span>.", "The rest is the error budget, about <b>43 min a month</b> of full downtime. Wake someone only when it is being used up too fast."],
        callout: {"kind":"insight","text":"99.9% allows 43 min a month, 99.95% 22 min and 99.99% 4.3 min."},
        changes: ["+ Measures of what users see","+ Alerts based on the budget"],
        metrics: {"errorBudget":"80% healthy","mttr":"8 min","avail":99.95,"errors":0.05},
        scene: {
          entities: {
            "app": block(-12, 0, {"color":"blue","glyph":"server","s":4,"h":44,"label":["Prod API","99.95% ok"],"cpu":0.45}),
            "sli": block(0, 0, {"color":"green","glyph":"gauge","s":4.2,"h":46,"label":["SLO Gauge","43m budget"],"tags":[{"text":"page if 14× burn","tone":"green"}]}),
            "oncall": device(13, 0, {"w":6,"d":6,"label":"quiet nights ✓"}),
          },
          links: {
            "as": link("app", "sli", ["app","sli"], {"heads":"end","label":"SLI stream"}),
            "so": link("sli", "oncall", ["sli","oncall"], {"heads":"end","style":"dashed","label":"real pain only"}),
          },
          flows: [
            {"route":["as"],"kind":"write","rate":2.6},
          ],
        },
      },
      {
        short: "SLI vs SLA",
        chapter: "insight",
        title: "A goal and a contract are different",
        body: ["The <b>SLI</b> is today's real value, such as 99.96%. The <b>SLO</b> is the team's own goal, 99.9%.", "An <span class=\"term\">SLA</span> is a contract with a customer, such as 99.5%, with money back if missed. Keep the goal stricter than the contract, so that you act before you pay. Measure over the last 30 days."],
        metrics: {"errorBudget":"82% healthy","mttr":"8 min","avail":99.96,"errors":0.04},
        scene: {
          entities: {
            "sli": block(-12, 0, {"color":"blue","glyph":"activity","s":3.6,"h":40,"label":["SLI","99.96% actual"]}),
            "slo": block(0, 0, {"color":"green","glyph":"target","s":4,"h":46,"label":["SLO","99.9% internal"],"tags":[{"text":"act first buffer","tone":"green"}]}),
            "sla": block(12, 0, {"color":"purple","glyph":"scroll","s":3.8,"h":42,"label":["SLA","99.5% legal"],"tags":[{"text":"credits trigger","tone":"amber"}]}),
          },
          links: {
            "l1": link("sli", "slo", ["sli","slo"], {"heads":"end","label":"compare"}),
            "l2": link("slo", "sla", ["slo","sla"], {"heads":"end","label":"safety margin"}),
          },
          flows: [
            {"route":["l1"],"kind":"res","rate":2},
            {"route":["l2"],"kind":"ping","rate":1},
          ],
        },
      },
      {
        short: "Error budget",
        chapter: "tradeoff",
        title: "The budget decides how fast to release",
        body: ["Demanding 100% uptime would stop all releases. The budget gives product and engineering one shared number.", "Budget left? <b>Release boldly</b>. Budget gone? Pause risky launches and improve reliability. Write this rule down before a crisis."],
        metrics: {"errorBudget":"burned (0%)","mttr":"12 min","avail":99.84,"errors":0.16},
        scene: {
          entities: {
            "bud": block(-12, 0, {"color":"orange","glyph":"hourglass","s":4.2,"h":46,"label":["Budget","0% left!"],"heat":0.78,"tags":[{"text":"freeze risky launches","tone":"red"}]}),
            "feat": block(4, -6, {"color":"slab","glyph":"pause","s":3.6,"h":38,"label":["New Features","paused"]}),
            "rel": block(4, 6, {"color":"green","glyph":"shield","s":3.8,"h":40,"label":["Reliability","sprint priority"],"tags":[{"text":"rebuild budget","tone":"green"}]}),
            "ok": block(14, 0, {"color":"green","glyph":"trendingUp","s":3.4,"h":36,"label":["Safe","Velocity"]}),
          },
          links: {
            "bf": link("bud", "feat", ["bud","feat"], {"heads":"end","style":"cut","fail":0.8}),
            "br": link("bud", "rel", ["bud","rel"], {"heads":"end","label":"rebalance"}),
            "ro": link("rel", "ok", ["rel","ok"], {"heads":"end"}),
          },
          flows: [
            {"route":["br","ro"],"kind":"res","rate":2},
            {"route":["bf"],"kind":"empty","rate":0.6},
          ],
        },
      },
      {
        short: "Burn windows",
        chapter: "technique",
        title: "Alert only when two time windows agree",
        body: ["A one-minute spike should not wake anyone. Check how fast the budget burns over a long and a short period <b>together</b>.", "Page at 14.4 times the normal rate over 1 h and 5 m, or 6 times over 6 h and 30 m. Open a ticket for a slow leak, 1 time over 3 days."],
        metrics: {"errorBudget":"88% healthy","mttr":"7 min","avail":99.96,"errors":0.04},
        scene: {
          entities: {
            "sli": block(-13, 0, {"color":"blue","glyph":"gauge","s":3.8,"h":42,"label":["Error Ratio","live stream"]}),
            "fast": block(0, -6, {"color":"orange","glyph":"zap","s":3.8,"h":40,"label":["14.4× / 6×","1h · 6h"],"heat":0.72,"tags":[{"text":"2% / hr","tone":"red"}]}),
            "slow": block(0, 6, {"color":"yellow","glyph":"clock","s":3.8,"h":40,"label":["1× Burn","3d + 6h"],"tags":[{"text":"slow leak","tone":"amber"}]}),
            "pg": block(12, -6, {"color":"orange","glyph":"siren","s":3.4,"h":36,"label":["Page","on-call now"]}),
            "tk": block(12, 6, {"color":"green","glyph":"ticket","s":3.4,"h":36,"label":["Ticket","business hrs"]}),
          },
          links: {
            "sf": link("sli", "fast", ["sli","fast"], {"heads":"end"}),
            "ss": link("sli", "slow", ["sli","slow"], {"heads":"end"}),
            "fp": link("fast", "pg", ["fast","pg"], {"heads":"end"}),
            "st": link("slow", "tk", ["slow","tk"], {"heads":"end"}),
          },
          flows: [
            {"route":["sf","fp"],"kind":"poison","rate":1.8},
            {"route":["ss","st"],"kind":"ping","rate":0.9},
          ],
        },
      },
      {
        short: "Golden signals",
        chapter: "technique",
        title: "Start with four signals",
        body: ["The engineer is paged. They look at four things: <b>delay</b>, <b>traffic</b>, <b>errors</b> and how <b>full</b> the machines and queues are.", "The first measure shows that users suffer. These four show where. Look at slow-request values, such as p95 and p99, not averages, which hide them."],
        metrics: {"errorBudget":"86% healthy","mttr":"6 min","avail":99.96,"errors":0.04},
        scene: {
          entities: {
            "lat": block(-12, -6, {"color":"blue","glyph":"timer","s":3.4,"h":36,"label":["Latency","p95 / p99"]}),
            "trf": block(-12, 6, {"color":"blue","glyph":"trendingUp","s":3.4,"h":36,"label":["Traffic","req / sec"]}),
            "err": block(1, -6, {"color":"orange","glyph":"alert","s":3.4,"h":36,"label":["Errors","5xx %"],"heat":0.6}),
            "sat": block(1, 6, {"color":"yellow","glyph":"cpu","s":3.4,"h":36,"label":["Saturation","DB pool 92%"],"cpu":0.92}),
            "dash": block(13, 0, {"color":"green","glyph":"chartLine","s":3.8,"h":44,"label":["Triage Board","root suspect"]}),
          },
          links: {
            "ld": link("lat", "dash", ["lat","dash"], {"heads":"end"}),
            "td": link("trf", "dash", ["trf","dash"], {"heads":"end"}),
            "ed": link("err", "dash", ["err","dash"], {"heads":"end"}),
            "sd": link("sat", "dash", ["sat","dash"], {"heads":"end"}),
          },
          flows: [
            {"route":["ld"],"kind":"write","rate":1.4},
            {"route":["td"],"kind":"write","rate":1.4},
            {"route":["ed"],"kind":"poison","rate":1.2},
            {"route":["sd"],"kind":"ping","rate":1.6},
          ],
        },
      },
      {
        short: "Severity",
        chapter: "technique",
        title: "Name the severity and call the owner",
        body: ["Give each incident a level. <b>SEV-1</b> is a major outage or lost data. <b>SEV-2</b> is partly broken. <b>SEV-3</b> can wait for working hours.", "Alert the team that owns the service, not 40 people. If the on-call engineer does not answer in 5 min, page the backup automatically."],
        metrics: {"errorBudget":"88% healthy","mttr":"6 min","avail":99.96,"errors":0.04},
        scene: {
          entities: {
            "ev": block(-13, 0, {"color":"orange","glyph":"bell","s":3.8,"h":42,"label":["Alert Event","svc=billing"]}),
            "rt": block(-1, 0, {"color":"purple","glyph":"split","s":3.8,"h":42,"label":["Alert Router","SEV-1 / 2 / 3"]}),
            "s1": block(12, -9, {"color":"orange","glyph":"siren","s":3.4,"h":36,"label":["SEV-1","war room"]}),
            "s2": block(12, 0, {"color":"yellow","glyph":"users","s":3.4,"h":36,"label":["SEV-2","owner squad"]}),
            "s3": block(12, 9, {"color":"green","glyph":"ticket","s":3.2,"h":32,"label":["SEV-3","backlog"]}),
          },
          links: {
            "er": link("ev", "rt", ["ev","rt"], {"heads":"end"}),
            "r1": link("rt", "s1", ["rt","s1"], {"heads":"end"}),
            "r2": link("rt", "s2", ["rt","s2"], {"heads":"end"}),
            "r3": link("rt", "s3", ["rt","s3"], {"heads":"end"}),
          },
          flows: [
            {"route":["er","r1"],"kind":"poison","rate":1.5},
            {"route":["r2"],"kind":"ping","rate":1.1},
            {"route":["r3"],"kind":"res","rate":0.8},
          ],
        },
      },
      {
        short: "War room roles",
        chapter: "technique",
        title: "One person leads, others act",
        body: ["In a large outage, everyone types commands at once, and nobody informs the customers.", "Give clear roles. An <span class=\"term\">Incident Commander</span> decides. An operations lead repairs. A communications lead sends updates every 15–30 min. A writer records the times. Rotate the leader role."],
        metrics: {"errorBudget":"90% healthy","mttr":"6 min","avail":99.97,"errors":0.03},
        scene: {
          entities: {
            "ic": block(-11, 0, {"color":"green","glyph":"flag","s":4.2,"h":48,"label":["Incident Cmdr","coordinates"],"tags":[{"text":"no keyboard","tone":"green"}]}),
            "ops": block(6, -9, {"color":"blue","glyph":"hammer","s":3.6,"h":38,"label":["Ops Lead","mitigate"]}),
            "com": block(6, 0, {"color":"purple","glyph":"message","s":3.6,"h":38,"label":["Comms Lead","status page"]}),
            "scr": block(6, 9, {"color":"yellow","glyph":"scroll","s":3.6,"h":38,"label":["Scribe","timeline"]}),
          },
          links: {
            "io": link("ic", "ops", ["ic","ops"], {"heads":"end"}),
            "icm": link("ic", "com", ["ic","com"], {"heads":"end"}),
            "is": link("ic", "scr", ["ic","scr"], {"heads":"end"}),
          },
          flows: [
            {"fanout":true,"routes":[{"path":["io"]},{"path":["icm"]},{"path":["is"]}],"kind":"msg","rate":1.5},
          ],
        },
      },
      {
        short: "Mitigate first",
        chapter: "solution",
        title: "Restore users first, find the cause later",
        body: ["The team wants to find the bug while customers wait. Stop the damage first.", "<b>Roll back</b> the release, switch off the feature, drop unimportant work or move traffic away from a bad zone. Prefer steps that you can undo over quick edits on live machines."],
        changes: ["+ A written list of quick actions"],
        metrics: {"errorBudget":"92% healthy","mttr":"5 min","avail":99.98,"errors":0.02},
        scene: {
          entities: {
            "inc": block(-12, 0, {"color":"orange","glyph":"flame","s":3.8,"h":42,"label":["Live Outage","5xx spike"],"heat":0.85}),
            "rb": block(1, -6, {"color":"green","glyph":"undo","s":3.6,"h":38,"label":["Rollback","last deploy"]}),
            "ff": block(1, 6, {"color":"blue","glyph":"toggle","s":3.6,"h":38,"label":["Kill Switch","disable feature"]}),
            "ok": block(13, 0, {"color":"green","glyph":"check","s":4,"h":44,"label":["Recovered","SLI green ✓"]}),
          },
          links: {
            "ir": link("inc", "rb", ["inc","rb"], {"heads":"end"}),
            "if": link("inc", "ff", ["inc","ff"], {"heads":"end"}),
            "ro": link("rb", "ok", ["rb","ok"], {"heads":"end"}),
            "fo": link("ff", "ok", ["ff","ok"], {"heads":"end"}),
          },
          flows: [
            {"route":["ir","ro"],"kind":"res","rate":2.2},
            {"route":["if","fo"],"kind":"res","rate":1.6},
          ],
        },
      },
      {
        short: "Runbooks",
        chapter: "technique",
        title: "Each alert links to written steps",
        body: ["At 3 AM, the engineer should not have to guess. Each alert links to a <span class=\"term\">runbook</span>: what it means, which graphs to open, commands to undo, whom to call and how to check recovery.", "Update it after every incident, and practise it on planned test days."],
        metrics: {"errorBudget":"94% healthy","mttr":"5 min","avail":99.98,"errors":0.02},
        scene: {
          entities: {
            "pg": block(-12, 0, {"color":"orange","glyph":"siren","s":3.6,"h":40,"label":["Alert Fires","URL attached"]}),
            "rb": block(0, 0, {"color":"blue","glyph":"book","s":4,"h":46,"label":["Runbook","3-step guide"],"tags":[{"text":"copy-paste safe","tone":"green"}]}),
            "fix": block(12, 0, {"color":"green","glyph":"heartPulse","s":3.8,"h":42,"label":["MTTR Cut","5 min fix"]}),
          },
          links: {
            "pr": link("pg", "rb", ["pg","rb"], {"heads":"end","label":"open link"}),
            "rf": link("rb", "fix", ["rb","fix"], {"heads":"end","label":"execute"}),
          },
          flows: [
            {"route":["pr","rf"],"kind":"res","rate":2},
          ],
        },
      },
      {
        short: "Post-mortem",
        chapter: "insight",
        title: "Review without blaming people",
        body: ["Within 48 h, write what happened, why, how it was found and what will change. Keep asking why.", "Fix missing protections, such as time limits or small test releases. <b>Do not blame a person.</b> Give each important action an owner and a date, and check progress weekly."],
        metrics: {"errorBudget":"95% safe","mttr":"5 min","avail":99.98,"errors":0.02},
        scene: {
          entities: {
            "tl": block(-12, 0, {"color":"purple","glyph":"clock","s":3.6,"h":40,"label":["Timeline","from Scribe"]}),
            "pm": block(0, 0, {"color":"blue","glyph":"listChecks","s":4.2,"h":46,"label":["Blameless","Post-Mortem"],"tags":[{"text":"5 Whys · no blame","tone":"green"}]}),
            "fix": block(12, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Hardened","System"],"tags":[{"text":"owned actions","tone":"green"}]}),
          },
          links: {
            "tp": link("tl", "pm", ["tl","pm"], {"heads":"end"}),
            "pf": link("pm", "fix", ["pm","fix"], {"heads":"end","label":"system fixes"}),
          },
          flows: [
            {"route":["tp","pf"],"kind":"write","rate":1.8},
          ],
        },
      },
      {
        short: "Recap",
        chapter: "recap",
        title: "Remember this",
        body: ["<ul><li><b>Goals from users.</b> Alert when the error budget burns, not when a machine is busy.</li><li><b>Clear roles.</b> One leader, restore first and follow written steps.</li><li><b>Learn.</b> Review without blame and finish the actions.</li></ul>", "Use this for services that customers depend on. A small internal tool does not need on-call."],
        metrics: {"errorBudget":"95% safe","mttr":"5 min","avail":99.98,"errors":0.02},
        scene: {
          entities: {
            "sli": block(-13, 0, {"color":"green","glyph":"gauge","s":3.6,"h":42,"label":["SLI / SLO","burn alerts"]}),
            "ic": block(-2, -6, {"color":"blue","glyph":"flag","s":3.6,"h":38,"label":["IC + Runbook","rollback first"]}),
            "pm": block(-2, 6, {"color":"purple","glyph":"listChecks","s":3.6,"h":38,"label":["Post-Mortem","blameless"]}),
            "sys": block(11, 0, {"color":"green","glyph":"shield","s":4,"h":44,"label":["Safer","Production"]}),
            "card": panel({"x":0,"y":0}, "SLO & Incident Cheat Card", ["= **Targets:** SLI (signal) · SLO (goal) · SLA (contract)","= **Budgets:** 99.9% = 43m · 99.99% = 4.3m / mo","# **Alerts:** 14.4× and 6× page, 1× over 3 d tickets","! **Incidents:** IC leads, rollback first, blameless review"]),
          },
          links: {
            "si": link("sli", "ic", ["sli","ic"], {"heads":"end"}),
            "ip": link("ic", "pm", ["ic","pm"], {"heads":"end"}),
            "is": link("ic", "sys", ["ic","sys"], {"heads":"end"}),
            "ps": link("pm", "sys", ["pm","sys"], {"heads":"end"}),
          },
          flows: [
            {"route":["si","is"],"kind":"res","rate":2},
            {"route":["ip","ps"],"kind":"write","rate":1.4},
          ],
        },
      },
    ],
  },
};
