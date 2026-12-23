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
    summary: "Eliminate “works on my laptop” with OCI images, Linux cgroups/namespaces, and Kubernetes control-plane reconciliation, probes, rollouts, and HPA.",
    minutes: 6,
    level: "beginner",
    metrics: ["deployTime","healthy","p95","errors"],
    legend: [["req","traffic"],["ping","health probe"],["write","image pull"],["poison","crash / drift"],["res","scaled ready"]],
    goals: [
      {"text":"Immutable OCI images, layer caching & multi-stage builds","step":1},
      {"text":"Readiness probes keep warming pods out of traffic","step":2},
      {"text":"Linux namespaces & cgroups v2 isolate processes","step":4},
      {"text":"K8s control plane (API, etcd, scheduler, controllers) & Services","step":5},
      {"text":"Zero-downtime rollouts, PDBs & HPA autoscaling","step":9},
    ],
    steps: [
      {
        short: "Drift",
        chapter: "problem",
        title: "Works locally, crashes on customer Linux",
        body: [
          "Your Mac runs Python 3.12; prod Linux runs 3.9 without <code>libfoo.so</code>. One OS patch silently breaks deployments.",
          "Manual SSH installs breed <b>snowflake servers</b> where no two hosts match.",
        ],
        callout: {"kind":"warn","text":"Installing packages directly on VMs couples app releases to host OS upgrades."},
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
        title: "Ship code + OS libraries together in one image",
        body: [
          "An <span class=\"term\">OCI / Docker image</span> bundles app, runtime, and libs into one immutable artifact pinned by digest (<code>sha256:9f2a…</code>).",
          "Build a multi-platform image (arm64 + amd64) in CI and push it to a registry. Each platform’s digest is identical on laptops, cloud, or air-gapped sites.",
        ],
        changes: ["+ Immutable OCI image","+ Content-addressed registry"],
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
        title: "Readiness probes keep warming pods out of traffic",
        body: [
          "New pods often spend 8 s loading certs, caches, or weights before serving.",
          "A <b>readiness probe</b> (<code>/readyz</code>) keeps a pod out of Service endpoints until it returns <code>200 OK</code> — eliminating rollout <code>502</code>s.",
        ],
        callout: {"kind":"insight","text":"Readiness controls traffic routing. Liveness controls restarts. Never conflate them."},
        changes: ["+ Service + 3 pods","+ /readyz readiness probe"],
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
        title: "Layer caching & multi-stage builds shrink images",
        body: [
          "Dockerfile instructions stack read-only <b>OverlayFS</b> layers. Placing <code>COPY . .</code> after dependency installs turns 4-min rebuilds into 8-s diffs.",
          "<b>Multi-stage builds</b> compile in a heavy SDK image and copy only the binary into <code>distroless</code> — shrinking 1.4 GB to 120 MB and slashing CVEs.",
        ],
        callout: {"kind":"tip","text":"Pin base images by digest, and let a bot update the pin often so security fixes still arrive."},
        changes: ["+ Multi-stage build","+ Distroless runtime"],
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
        title: "Containers aren’t VMs: namespaces & cgroups v2",
        body: [
          "Containers are normal Linux processes sharing the <b>host kernel</b> — no hypervisor, sub-second boot.",
          "<b>Namespaces</b> isolate what a process <i>sees</i> (<code>PID</code>, <code>NET</code>, <code>MNT</code>, <code>UTS</code>, <code>USER</code>). <b>cgroups v2</b> cap what it <i>uses</i> (CPU quotas, memory limits, OOM boundaries) so one noisy container cannot starve the node.",
        ],
        callout: {"kind":"tip","text":"Shared kernel means hostile multi-tenant code needs gVisor, Kata, or Firecracker microVMs."},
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
        title: "Control plane: API server, etcd, scheduler & Deployments",
        body: [
          "The <b>control plane</b> keeps reality matched to YAML: <b>API server</b> validates requests, <b>etcd</b> stores cluster state via Raft, <b>scheduler</b> picks worker nodes, and <b>controller-manager</b> runs reconcile loops.",
          "Declare a <b>Deployment</b> (<i>“3 replicas of v2.4”</i>) instead of raw Pods (app + sidecar). Controllers replace crashed Pods automatically if a node dies.",
        ],
        changes: ["+ Control-plane reconcile loop","+ Pod sidecar pattern"],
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
        title: "Stable virtual IPs & cluster DNS for ephemeral pods",
        body: [
          "Pods die and change IPs constantly — never hardcode pod IPs.",
          "A <b>ClusterIP Service</b> gives a stable virtual IP and DNS name (<code>api.prod.svc.cluster.local</code>). <code>kube-proxy</code> (iptables or nftables), or an eBPF replacement, load-balances healthy endpoints.",
        ],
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
        title: "Ingress terminates TLS and routes external traffic",
        body: [
          "Replace one cloud LB per service with a shared <b>Ingress / Gateway API</b> controller (Envoy, NGINX).",
          "It terminates automated cert-manager TLS, enforces edge rate limits, and routes <code>/api/*</code> and <code>/auth/*</code> to internal Services.",
          "Gateway API splits cluster-operator infra config from app-team HTTP routes — cleaner RBAC than giant shared Ingress annotations.",
        ],
        changes: ["+ Shared Ingress / Gateway","+ Automated TLS"],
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
        title: "Three probes — and the liveness restart storm",
        body: [
          "Use <b>startupProbe</b> for slow boots, <b>readinessProbe</b> for traffic, and <b>livenessProbe</b> for deadlocks.",
          "Checking Postgres inside <code>/healthz</code> liveness turns a 10-s DB blip into a cluster-wide restart storm.",
        ],
        callout: {"kind":"warn","text":"Liveness checks only the local process — never DB, Redis, or external APIs."},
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
        title: "Rolling updates & PDBs stop downtime during drains",
        body: [
          "Set <code>maxSurge: 1, maxUnavailable: 0</code> so Kubernetes starts and readies <code>v2.5</code> before sending <code>SIGTERM</code> to drain <code>v2.4</code>.",
          "Pair with a <b>PodDisruptionBudget</b> (<code>minAvailable: 2</code>) so node drains never take all replicas down.",
        ],
        changes: ["+ maxUnavailable: 0 rollout","+ PodDisruptionBudget"],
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
        title: "Scale pods automatically with HPA & resource requests",
        body: [
          "The <span class=\"term\">HPA</span> polls CPU or queue lag every 15 s, scaling <code>3 → 6</code> pods at peak and back down overnight.",
          "Set honest CPU <code>requests</code> for scheduling; avoid overly tight CPU <code>limits</code> that trigger CFS throttling and p99 spikes.",
        ],
        changes: ["+ HPA target 65% CPU","+ Calibrated requests"],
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
        title: "Production Kubernetes checklist at a glance",
        body: [
          "Package once in a multi-stage OCI image, isolate with Linux namespaces & cgroups, and let the K8s control plane handle scheduling, routing, probes, rollouts, and HPA.",
          "Start with managed EKS/GKE/Cloud Run — add cluster complexity only when workloads demand it.",
        ],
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
    summary: "Build airtight cloud networks: non-overlapping CIDRs, public/private subnets, NAT, VPC Endpoints, PrivateLink, mTLS, and Flow Logs.",
    minutes: 6,
    level: "intermediate",
    metrics: ["exposure","p95","errors","secReview"],
    legend: [["req","HTTPS traffic"],["ping","private link"],["write","NAT / logs"],["poison","blocked scan"],["res","mTLS verified"]],
    goals: [
      {"text":"Public vs private subnet isolation & least-privilege SGs","step":1},
      {"text":"Connecting customer VPCs privately via PrivateLink","step":2},
      {"text":"Non-overlapping CIDRs, NAT Gateways & VPC Endpoints","step":3},
      {"text":"Peering pitfalls, mTLS zero-trust & VPC Flow Logs","step":8},
    ],
    steps: [
      {
        short: "Open DB",
        chapter: "problem",
        title: "A database on a public IP gets attacked in minutes",
        body: [
          "Scanners sweep IPv4 nonstop for ports <code>5432</code>, <code>6379</code>, and <code>22</code>. Exposing Postgres on a public subnet invites credential stuffing and instant ransomware.",
          "It also fails every enterprise security review before a pilot starts.",
        ],
        callout: {"kind":"warn","text":"Never fix a timeout by opening port 5432 to <code>0.0.0.0/0</code> — use SSM Session Manager, a bastion, or PrivateLink."},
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
        title: "Public Load Balancer, Private everything else",
        body: [
          "Split the VPC into <b>public subnets</b> (route to Internet Gateway) and <b>private subnets</b> (zero public IPs, no inbound internet route).",
          "Only the Load Balancer listens publicly on <b>TLS 443</b>; apps, workers, Redis, and DBs stay private.",
        ],
        changes: ["+ Public/private subnet split","+ Chained security groups"],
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
        title: "Bridge two VPCs privately without opening firewalls",
        body: [
          "Regulated banks forbid crossing the public internet. Use <span class=\"term\">PrivateLink</span> (AWS/Azure) or GCP Private Service Connect.",
          "Traffic rides private cloud fiber — private and <b>one-way</b> (still use TLS), no firewall holes, and works across overlapping CIDRs.",
        ],
        callout: {"kind":"insight","text":"Buyers approve one PrivateLink ENI far faster than opening corporate firewall ranges."},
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
        title: "Plan non-overlapping CIDR blocks across AZs",
        body: [
          "Pick non-overlapping CIDRs (e.g., <code>10.20.0.0/16</code>) — avoid defaults like <code>10.0.0.0/16</code> that collide with corporate networks.",
          "Span at least two AZs: small public <code>/24</code>s for LBs, generous private <code>/20</code>s (4,096 IPs) for K8s pods and DBs.",
          "Leaving room for future peering matters: document every VPC CIDR in a shared IPAM sheet before creating staging or customer silos.",
        ],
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
        title: "NAT Gateways let private pods reach out safely",
        body: [
          "Public route tables send <code>0.0.0.0/0</code> to an <b>IGW</b> for two-way access.",
          "Private subnets route outbound calls (webhooks, patches) through a <b>NAT Gateway</b> — allowing egress while dropping unsolicited inbound traffic.",
          "Deploy one NAT Gateway per AZ so losing AZ-a never breaks outbound calls from pods running in AZ-b.",
        ],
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
        title: "Stateful Security Groups vs stateless NACLs",
        body: [
          "<b>Security Groups</b> are stateful per-ENI firewalls: allow <code>app-sg → db-sg:5432</code> by SG ID, and return packets pass automatically.",
          "<b>NACLs</b> are stateless subnet guardrails requiring explicit return ephemeral ports (<code>1024–65535</code>) — best for coarse CIDR blocks.",
        ],
        callout: {"kind":"insight","text":"Chain SGs by role (<code>alb-sg → app-sg → db-sg</code>) so autoscaling pods inherit firewall rules automatically without editing IP lists."},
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
        title: "Lock down outbound egress to stop exfiltration",
        body: [
          "Wide-open outbound egress (<code>0.0.0.0/0</code>) lets a compromised pod exfiltrate data or fetch payloads.",
          "Lock egress SGs and route external HTTP through an <b>egress proxy / DNS firewall</b> allowlisting approved domains.",
        ],
        callout: {"kind":"warn","text":"Dry-run strict egress first so you don’t break OCSP checks or package pulls."},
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
        title: "Skip NAT bills with VPC Endpoints for cloud APIs",
        body: [
          "Without endpoints, S3, KMS, and ECR calls traverse NAT Gateways — adding hops and <b>~$0.045/GB</b> fees.",
          "<b>Gateway Endpoints</b> (free for S3/DynamoDB) and <b>Interface Endpoints</b> keep cloud API calls on private backbone with bucket-level policies.",
          "Limit endpoint policies to your buckets plus needed AWS buckets (ECR layers: <code>prod-region-starport-layer-bucket</code>). Close other internet routes to S3 too.",
        ],
        changes: ["+ S3 Gateway Endpoint ($0/GB)","+ Interface Endpoints"],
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
        title: "Peering vs Transit Gateway vs PrivateLink",
        body: [
          "<b>VPC Peering</b> is non-transitive (A↔B↔C cannot route A↔C), scales as N², and rejects overlapping CIDRs.",
          "Use a <b>Transit Gateway</b> for dozens of internal VPCs; use <b>PrivateLink</b> across company boundaries.",
          "Centralize DNS resolution across attached VPCs so internal names stay private and consistent across environments.",
        ],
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
        title: "Zero-trust inside the VPC with automatic mTLS",
        body: [
          "Plaintext east-west HTTP turns one compromised pod into lateral movement across the VPC.",
          "Add <span class=\"term\">mTLS</span> via Envoy/Istio/Linkerd: both sides verify auto-rotated SPIFFE/X.509 certs every 24 h for encrypted identity-scoped calls.",
        ],
        changes: ["+ Pod-to-pod mTLS","+ Short-lived SPIFFE IDs"],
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
        title: "Audit network flows with VPC Flow & DNS logs",
        body: [
          "<b>VPC Flow Logs</b> pinpoint whether timeouts hit a Security Group/NACL <code>REJECT</code> or a missing route.",
          "Stream flow and DNS logs to your SIEM for forensics and SOC 2 / ISO 27001 segmentation evidence.",
        ],
        callout: {"kind":"tip","text":"Keep the default 10-minute interval for Flow Logs and store them in compressed S3 Parquet to keep cloud observability spend predictable."},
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
        title: "Defense-in-depth cloud networking blueprint",
        body: [
          "Defense in depth: public ALB on 443 only, private subnets for compute/data, SG chaining, VPC Endpoints, PrivateLink for tenants, mTLS inside, and Flow Logs monitoring every hop.",
          "<b>Interview takeaway:</b> prove zero public DB exposure, least-privilege SG chaining, private cloud API paths, and PrivateLink for regulated tenants.",
        ],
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
    summary: "Replace fragile ClickOps with versioned Terraform modules, encrypted locked state, policy gates, GitOps pull reconciliation, and IDP golden paths.",
    minutes: 6,
    level: "beginner",
    metrics: ["drift","deployTime","rework","errors"],
    legend: [["write","terraform apply"],["ping","state / drift check"],["poison","manual click"],["res","synced stack"]],
    goals: [
      {"text":"Declarative IaC: PRs, plan → apply & state locking","step":1},
      {"text":"Reusable modules stamp identical tenant stacks","step":2},
      {"text":"State files, DAG ordering & drift detection","step":3},
      {"text":"Policy checks, GitOps (Argo CD/Flux) & IDP golden paths","step":9},
    ],
    steps: [
      {
        short: "ClickOps",
        chapter: "problem",
        title: "Nobody remembers which AWS checkbox fixed prod",
        body: [
          "Cloud-console ClickOps works once — until customer #2 needs a silo and one missed IAM rule costs three days of debugging.",
          "Manual hotfixes silently create <b>configuration drift</b> between staging and production.",
        ],
        callout: {"kind":"warn","text":"Undocumented console fixes fail audits too — SOC 2 asks who changed a firewall rule, why, and who approved it."},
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
        title: "Code reviews before infrastructure changes",
        body: [
          "With <span class=\"term\">Terraform</span> / OpenTofu, VPCs, DBs, and IAM live as declarative HCL in Git.",
          "Every PR runs <code>terraform plan</code> (<code>+3 ~1 -0</code>) before <code>apply</code> mutates infra under a remote state lock.",
        ],
        changes: ["+ Declarative HCL in Git","+ Plan preview + state lock"],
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
        title: "One module stamps out dev, stage, and every customer",
        body: [
          "Bundle VPC, cluster, DB, and alerts inside a versioned <b>Terraform module</b> (<code>stack v2.4</code>).",
          "Pass only CIDR, size, domain, and KMS key — spinning up an isolated enterprise silo takes 25 lines with zero copy-paste drift.",
          "Publish modules with semantic tags (<code>?ref=v2.4.1</code>) so staging tests v2.5 while regulated prod stays safely pinned on v2.4.",
        ],
        changes: ["+ Versioned module v2.4","+ Isolated tenant silos"],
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
        title: "How tfstate maps code to real cloud resources",
        body: [
          "<code>terraform.tfstate</code> maps logical HCL names to real cloud ARNs and last attributes.",
          "Never commit state to Git — store it in an encrypted, versioned remote backend with strict IAM.",
        ],
        callout: {"kind":"warn","text":"<code>sensitive = true</code> still writes plaintext values into <code>tfstate</code>. Always KMS-encrypt the bucket."},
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
        title: "Remote state locking stops concurrent corruption",
        body: [
          "Two engineers running <code>apply</code> simultaneously corrupt state and orphan live resources.",
          "Enable remote locking (S3 native lockfile / DynamoDB or GCS) so a second run waits (<code>-lock-timeout</code>) or stops, and corrupts nothing.",
          "If a CI runner dies mid-run leaving a stale lock, inspect active pipelines carefully before using <code>force-unlock</code>.",
        ],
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
        title: "Automatic dependency graphs parallelize safely",
        body: [
          "Resource references let Terraform build a <b>DAG</b> automatically — provisioning VPC → Subnets → DB in order, parallelizing independent buckets, and destroying cleanly in reverse.",
          "Implicit references are cleaner than manual <code>depends_on</code>; overuse serializes plans and hides real architectural coupling.",
        ],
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
        title: "Catch out-of-band console edits with drift alerts",
        body: [
          "Emergency 2 AM console fixes get silently reverted on the next deploy unless tracked.",
          "Run nightly <code>terraform plan -detailed-exitcode</code> in CI; exit code <code>2</code> alerts Slack to revert or codify drift.",
        ],
        callout: {"kind":"insight","text":"Drift checks catch shadow IT and verify that emergency mitigation edits always fold back into Git."},
        changes: ["+ Nightly drift-check job"],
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
        title: "Split huge state files to shrink blast radius",
        body: [
          "One giant state file slows plans and magnifies typo blast radius.",
          "Split by change cadence: <code>01-vpc/</code>, <code>02-data/</code>, and <code>03-apps/</code> linked via read-only state outputs.",
        ],
        callout: {"kind":"tip","text":"Set <code>prevent_destroy = true</code> on prod DBs, KMS keys, and customer S3 buckets. It does not protect a resource you delete from the code: also turn on cloud deletion protection."},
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
        title: "Block unsafe infra automatically in PR checks",
        body: [
          "Gate PR plans with <b>Checkov, Trivy, or OPA/Conftest</b> to block unencrypted buckets, <code>*:*</code> IAM, and <code>0.0.0.0/0</code> SGs automatically.",
          "Inject runtime secrets via Vault, Secrets Manager, or workload identity — never <code>.tfvars</code>.",
          "Combine static plan checks with mandatory CODEOWNERS review on IAM and networking directories.",
        ],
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
        title: "GitOps pull reconciliation & IDP golden paths",
        body: [
          "Ban laptop applies. CI runners assume short-lived <b>OIDC roles</b> for Terraform plans, while <span class=\"term\">GitOps</span> controllers (<b>Argo CD / Flux</b>) continuously pull from Git to reconcile cluster state and auto-heal drift.",
          "Expose self-service <b>IDP golden paths</b> (Backstage / templates): developers answer 5 inputs and get VPC wiring, OTel, CI/CD, and SLO alerts automatically.",
        ],
        callout: {"kind":"tip","text":"Terraform excels at cloud infra (VPCs, RDS, IAM); Argo CD/Flux GitOps excels at continuous Kubernetes workload sync."},
        changes: ["+ OIDC CI + Argo CD / Flux GitOps","+ Self-service IDP golden path"],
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
        title: "Pin versions and adopt legacy infra safely",
        body: [
          "Pin provider versions (<code>~&gt; 5.40</code>) and commit <code>.terraform.lock.hcl</code> so upstream releases never break Friday hotfixes.",
          "Adopt legacy ClickOps resources safely via declarative <code>import</code> blocks with zero recreation.",
          "Always run <code>terraform plan</code> right after importing to confirm zero unexpected replacements before touching prod.",
        ],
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
        title: "Repeatable infrastructure delivery loop",
        body: [
          "Treat infra like compiled code: versioned modules, split encrypted locked state, policy-as-code PR gates, GitOps pull loops, IDP golden paths, and nightly drift alerts.",
          "<b>Interview takeaway:</b> fast teams rely on small locked states, GitOps pull reconciliation, and IDP golden paths — never shared admin laptops.",
        ],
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
    summary: "Ship software into defense, banking, and hospital networks with zero internet — signed offline bundles, SBOMs, Cosign, local LLMs, PKI, and redacted diagnostics.",
    minutes: 6,
    level: "advanced",
    metrics: ["exposure","deployTime","secReview","mttr"],
    legend: [["heavy","signed bundle"],["res","local traffic"],["write","diag / mirror"],["ping","verify / attest"],["poison","blocked call"]],
    goals: [
      {"text":"Signed offline Helm/image bundles with SBOM","step":1},
      {"text":"Catching hidden internet dependencies before install","step":2},
      {"text":"Cosign verification, local LLMs & DMZ transfer gates","step":5},
      {"text":"Internal PKI, offline licensing & redacted diag zips","step":8},
    ],
    steps: [
      {
        short: "No internet",
        chapter: "problem",
        title: "When your app calls OpenAI or npm — and hangs",
        body: [
          "Defense, bank, and hospital enclaves allow <b>zero outbound internet</b> — no Docker Hub, OpenAI API, Datadog, or Google Fonts.",
          "Cloud-assuming apps hang on boot with cryptic timeouts, stalling installs for weeks.",
        ],
        callout: {"kind":"warn","text":"Air-gap failures happen at install time — one hidden npm postinstall or font CDN blocks go-live for days."},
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
        title: "Ship everything inside one signed offline artifact",
        body: [
          "Ship container images, Helm charts, quantized local LLM weights, and an <b>SBOM</b> inside one signed offline bundle (<code>.tar.zst</code> or Zarf).",
          "Customers verify, scan, mirror to their private registry, and deploy offline cleanly.",
        ],
        callout: {"kind":"insight","text":"Test your staging cluster with egress blocked in CI so surprises never ship to a vault."},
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
        title: "The silent SaaS calls that break air-gapped UIs",
        body: [
          "Hidden callers ambush offline UIs: CDNs, Google Fonts, Sentry SDKs, GeoIP, OCSP checks, and hardcoded <code>s3.amazonaws.com</code> URLs.",
          "Watch <b>NTP clock drift</b> too — a 6-min skew silently breaks JWTs and Kerberos logins.",
          "Audit builds inside a clean egress-blocked sandbox and bundle fonts, icons, GeoIP DBs, and license assets locally.",
        ],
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
        title: "Rewrite image refs & pin SHA-256 digests",
        body: [
          "Parameterize Helm <code>global.imageRegistry</code> so pods pull from <code>registry.customer.local/acme/api@sha256:…</code>.",
          "Ban <code>:latest</code>. Digest pinning guarantees identical bits; the digest of a multi-arch index also picks the right CPU (<code>amd64</code> / <code>arm64</code>).",
          "Keep one manifest list per image tag so ARM Graviton staging and x86 defense racks pull matching digests seamlessly.",
        ],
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
        title: "Ship an SBOM & CVE report with every release",
        body: [
          "Emit an <b>SBOM</b> (SPDX / CycloneDX) and scan images with <b>Trivy or Grype</b> in CI on every release.",
          "Attach signed reports and VEX notes for non-exploitable CVEs to turn 3-week security reviews into 10-min sign-offs.",
        ],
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
        title: "Verify signatures at cluster admission time",
        body: [
          "Sign image digests and Helm charts with <b>Cosign</b> (or GPG) using KMS keys.",
          "Cluster <b>Kyverno / OPA Gatekeeper</b> admission policies verify signatures before scheduling any pod — blocking tampered artifacts.",
        ],
        callout: {"kind":"insight","text":"Pair Cosign signature checks with a deny-all default NetworkPolicy so only signed, authorized workloads communicate."},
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
        title: "Run quantized local LLMs behind the same API",
        body: [
          "Abstract LLM calls behind an <b>OpenAI-compatible client</b> configured by endpoint URL.",
          "Air-gapped enclaves serve pinned quantized weights (GGUF/AWQ/FP8) locally via <b>vLLM, SGLang, or Ollama</b> on GPU nodes — zero egress.",
          "Benchmark VRAM headroom, KV-cache limits, and tokens/sec on the customer’s exact GPU SKU before committing to SLA numbers.",
        ],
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
        title: "Cross the DMZ quarantine gap safely",
        body: [
          "Updates cross a <b>DMZ quarantine box</b>, hardware data diode, or couriered encrypted SSD.",
          "Split large AI bundles into resumable <b>2 GB chunks</b> with SHA-256 manifests so flaky transfers never restart from zero.",
          "Verify SHA-256 manifests automatically on both sides of the DMZ before loading images into Harbor or Nexus.",
        ],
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
        title: "No Let’s Encrypt: trust the customer’s private CA",
        body: [
          "Let’s Encrypt fails offline. Mount the customer’s <b>private root CA</b> cleanly (<code>SSL_CERT_FILE</code>, JVM truststore).",
          "Rotate short-lived certs via internal <b>cert-manager + Vault PKI</b> with matching internal SAN hostnames.",
        ],
        callout: {"kind":"tip","text":"Test custom CA injection against every runtime you ship — Python (<code>certifi</code>), Node (<code>NODE_EXTRA_CA_CERTS</code>), Go, and JVM each trust stores differently."},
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
        title: "Offline license keys & rollback-safe upgrades",
        body: [
          "Replace billing phone-homes with signed <b>JWT license files</b> (seats, expiry) that warn 60 days early and never hard-brick prod.",
          "Pair upgrades with pre-flight checks, auto DB backups, and one-command Helm rollback.",
          "Document minimum disk, RAM, kernel, and NTP prerequisites in a single runnable pre-flight CLI command.",
        ],
        callout: {"kind":"warn","text":"Avoid destructive schema migrations in app releases — expand-and-contract keeps Helm rollback safe."},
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
        title: "Debug blind with redacted diagnostic bundles",
        body: [
          "With no SSH or Datadog, ship a <code>diag export</code> CLI collecting pod status, Helm diffs, logs, and probes into one zip.",
          "Auto-redact tokens, passwords, and PII so InfoSec can inspect plain text before sending to FDEs.",
        ],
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
        title: "Air-gapped release pipeline end to end",
        body: [
          "Treat zero egress as first-class: scan and sign once, verify at admission, run local models and private PKI, ship chunked resumable bundles, and close support loops with redacted diagnostic zips.",
          "<b>Interview takeaway:</b> offline-first architecture simplifies cloud security reviews too — zero mystery egress leaves nothing to hide.",
        ],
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
    summary: "End 3 AM alert fatigue with SLIs/SLOs/SLAs, error budgets, multi-window burn-rate alerts, IC war rooms, runbooks, and blameless post-mortems.",
    minutes: 6,
    level: "intermediate",
    metrics: ["errorBudget","mttr","avail","errors"],
    legend: [["telemetry","SLI signal"],["ping","probe / page"],["poison","burn spike"],["res","healthy"],["write","post-mortem"]],
    goals: [
      {"text":"SLIs, SLOs (99.9% = 43m/mo), Error Budget & burn-rate alerts","step":1},
      {"text":"SLI vs SLO vs SLA & managing feature velocity with budgets","step":2},
      {"text":"Multi-window burn alerts & the Four Golden Signals","step":4},
      {"text":"IC war-room roles, runbooks & blameless post-mortems","step":7},
    ],
    steps: [
      {
        short: "Alert fatigue",
        chapter: "problem",
        title: "When everything pages, nobody reads pages",
        body: [
          "Paging every time a node hits 82% CPU wakes engineers 20 times a week when zero users noticed.",
          "Fatigued teams mute alerts and miss the <i>one</i> page that matters during a real outage.",
        ],
        callout: {"kind":"warn","text":"When > 50% of pages require no human action, on-call becomes background noise and real SEV-1s slip through."},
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
        title: "Measure user pain with SLIs & Error Budgets",
        body: [
          "An <b>SLI</b> measures user pain (e.g., valid non-5xx requests under 300 ms). A <b>99.9% SLO</b> allows ~<b>43 min/month</b> of downtime — your <span class=\"term\">error budget</span>.",
          "Page humans only when burn rate threatens that budget before you can wake up.",
        ],
        callout: {"kind":"insight","text":"99.9% = 43m/mo · 99.95% = 22m/mo · 99.99% = 4.3m/mo. Each extra “9” costs ~10× more effort."},
        changes: ["+ User-facing SLIs/SLOs","+ Burn-rate paging only"],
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
        title: "SLI, SLO & SLA — three distinct layers",
        body: [
          "<b>SLI</b>: live ratio (<i>99.96% good</i>). <b>SLO</b>: stricter internal target (<i>99.9%</i>) steering engineering priority.",
          "<b>SLA</b>: external contract with financial credits (<i>99.5%</i>). Keep SLO tighter than SLA so teams act before penalties trigger.",
          "Track rolling 30-day compliance windows so one brief deploy blip shows accurate recovery rather than hiding behind lifetime averages.",
        ],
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
        title: "Use error budgets to balance speed and stability",
        body: [
          "100% uptime freezes shipping. Error budgets align Product and Engineering on one number.",
          "<b>Budget healthy?</b> Ship boldly. <b>Budget at 0%?</b> Pause risky launches and invest in reliability debt.",
        ],
        callout: {"kind":"insight","text":"Write the error-budget policy down before a crisis hits — deciding whether to freeze launches during a launch week never works."},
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
        title: "Multi-window burn-rate alerts eliminate flapping",
        body: [
          "Stop 1-min spikes from waking teams using <b>multi-window burn-rate</b> alerts.",
          "<b>Page</b> on <code>14.4×</code> burn over both 1 h and 5 m (2% monthly budget lost in 1 h), or <code>6×</code> over 6 h and 30 m. <b>Ticket</b> slow leaks (<code>1×</code> over 3 d).",
          "Multi-window rules prevent alert flap: both windows of a pair must breach together, and recovery clears fast once users heal.",
        ],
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
        title: "Triage fast with the Four Golden Signals",
        body: [
          "When paged, open the <b>Four Golden Signals</b>: <b>Latency</b> (p95/p99), <b>Traffic</b> (RPS), <b>Errors</b> (5xx), and <b>Saturation</b> (CPU, RAM, pool, queue depth).",
          "SLIs show <i>that</i> users hurt; Golden Signals pinpoint <i>where</i>.",
          "Always plot p50, p95, and p99 latency rather than means — a smooth average hides 1 in 20 users waiting 6 seconds.",
        ],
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
        title: "Classify severity & route to the right owner",
        body: [
          "Classify clearly: <b>SEV-1</b> (major outage/data loss), <b>SEV-2</b> (partial degradation), <b>SEV-3</b> (minor bug, business day).",
          "Route by service ownership — never wake 40 engineers into one panic channel.",
          "Define explicit escalation timers: if primary on-call misses ack for 5 min, page backup automatically.",
        ],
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
        title: "One Incident Commander runs the room calmly",
        body: [
          "Split coordination from keyboard debugging in one channel: <b>IC</b> directs decisions, <b>Ops Lead</b> runs mitigations, <b>Comms Lead</b> updates status every 15–30 m, <b>Scribe</b> captures timeline.",
        ],
        callout: {"kind":"tip","text":"Rotate the IC role across engineers regularly so calm incident leadership becomes team muscle memory, not one hero’s burden."},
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
        title: "Stop the bleeding first — debug root cause later",
        body: [
          "Restore users before hunting root cause.",
          "Reach for fast levers first: <b>rollback</b> deploy, flip a <b>kill-switch flag</b>, shed non-critical load, or drain a sick AZ.",
          "Prefer reversible actions over live SSH patches; hotfixes without review often trigger secondary outages an hour later.",
        ],
        changes: ["+ Rollback & kill-switch playbook"],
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
        title: "Link every page directly to a tested runbook",
        body: [
          "Link an executable <b>runbook</b> directly inside every page: meaning, top 3 dashboards, copy-paste rollback commands, escalations, and recovery check.",
          "Refresh runbooks after every incident.",
          "Test runbooks during quarterly game days — stale commands discovered at 3 AM cost precious minutes.",
        ],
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
        title: "Blameless post-mortems turn outages into armor",
        body: [
          "Within 48 h, publish a <b>blameless post-mortem</b>: timeline, 5-Whys chain, detection gaps, and dated action items.",
          "Fix missing systems (canaries, timeouts), never blame humans.",
          "Assign one owner and a due date to every high-priority action item; track completion rate in weekly engineering ops review.",
        ],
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
        title: "The continuous reliability flywheel",
        body: [
          "User-facing SLIs feed multi-window burn alerts; clear IC roles mitigate fast; runbooks preserve muscle memory; blameless post-mortems permanently remove bug classes.",
          "<b>Interview takeaway:</b> measure user pain with SLIs, page on burn rates, mitigate before debugging, and fix systems instead of blaming people.",
        ],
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
