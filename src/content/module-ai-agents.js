import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ======================== MODULE 18: AGENTS, EVALS, SAFETY & ML OPS ========================

// ---------------------------------------------------------------------------
// Lesson 1: Workflows vs Agents & Tool Loops (6m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const aiAgents = lesson(
  'ai-agents',
  'Workflows vs Agents & Tool Loops',
  "Choose between fixed steps and a free agent, and keep agent loops safe and cheap.",
  6,
  "intermediate",
  ['toolCalls', 'p95', 'costPer1k', 'errors'],
  [
    ['req', 'input / goal'],
    ['mine', 'tool call'],
    ['res', 'verified output'],
    ['poison', 'runaway loop'],
    ['ping', 'human approval'],
  ],
  [
    { text: "Fixed steps compared with an agent that decides", step: 0 },
    { text: "Chains, sorting requests and running calls side by side", step: 2 },
    { text: "A planner with helpers, and a writer with a checker", step: 5 },
    { text: "The tool loop and clear tool design", step: 7 },
    { text: "Hard limits, safe repeats and human approval", step: 9 },
  ],
  [
    {
      short: 'Two patterns',
      chapter: 'setup',
      title: "Fixed steps or a free agent",
      body: ["A shop wants a bot for customer requests. Who decides the next step?", "In a <span class=\"term\">workflow</span>, your code fixes the steps. In an <b>agent</b>, the model picks its next step and tool, in a loop. Fixed steps are easier to test and have steady cost. An agent helps when nobody can list the steps in advance."],
      callout: {
        kind: 'insight',
        text: "If you can draw the exact flowchart, build a workflow.",
      },
      metrics: { toolCalls: '0–2', p95: 880, costPer1k: '$2.40', errors: 0.4 },
      scene: {
        entities: {
          wf: block(-10, 0, { s: 4.2, h: 44, color: 'green', glyph: 'workflow', label: ['Workflow', 'Code-directed'], tags: [{ text: 'predictable', tone: 'green' }] }),
          ag: block(10, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Agent', 'LLM-directed'], tags: [{ text: 'dynamic loop', tone: 'violet' }] }),
        },
        links: {
          cmp: link('wf', 'ag', ['wf', 'ag'], { style: 'dashed', heads: 'both', label: 'add agency only if needed' }),
        },
        flows: [
          { route: ['cmp'], kind: 'req', rate: 1.2, bounce: true },
        ],
      },
    },
    {
      short: 'Start simple',
      chapter: 'insight',
      title: "Start with the simplest thing",
      body: ["Each extra model step costs time and money, and is harder to debug.", "So try one good prompt first. If it fails, add search. Then try a workflow. Use an agent only when fixed paths fail. Test each level on real tasks before you go higher."],
      changes: ["+ Complexity escalation ladder"],
      metrics: { toolCalls: '1 avg', p95: 620, costPer1k: '$1.80', errors: 0.3 },
      scene: {
        entities: {
          s1: block(-13, 0, { s: 3.4, h: 32, color: 'green', glyph: 'zap', label: ['1. Prompt', '+ RAG'] }),
          s2: block(-1, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'workflow', label: ['2. Workflow', 'Fixed DAG'] }),
          s3: block(11, 0, { s: 3.8, h: 48, color: 'purple', glyph: 'bot', label: ['3. Agent', 'Open loop'], tags: [{ text: 'highest cost', tone: 'amber' }] }),
          ladder: panel({ x: -1, y: 0, z: 0, dx: -135, dy: -225 }, 'Start Simple Rule', [
            '1 call + RAG   → lowest latency',
            'Workflow       → known subtasks',
            'Agent loop     → unknown steps',
            '= Earn every layer with evals',
          ]),
        },
        links: {
          ab: link('s1', 's2', ['s1', 's2'], { label: 'if insufficient' }),
          bc: link('s2', 's3', ['s2', 's3'], { label: 'if open-ended' }),
        },
        flows: [
          { route: ['ab', 'bc'], kind: 'mine', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Chaining',
      chapter: 'technique',
      title: "Do one job at a time, and check it",
      body: ["One big request to write and translate a reply often goes wrong.", "Split it into small calls in a row: outline, check the rules, translate, polish. This is <span class=\"term\">prompt chaining</span>. Between calls, let simple code check the result, such as its length or format. A bad draft then stops early."],
      changes: ["+ 3-step sequential chain","+ Deterministic gate checks"],
      metrics: { toolCalls: '3 fixed', p95: 1350, costPer1k: '$3.20', errors: 0.3 },
      scene: {
        entities: {
          a: block(-13, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'scroll', label: ['Step 1', 'Draft'] }),
          gate: block(-2, 0, { s: 3.4, h: 36, color: 'green', glyph: 'shield', label: ['Code', 'Gate'], tags: [{ text: 'schema OK?', tone: 'green' }] }),
          b: block(9, 0, { s: 3.6, h: 38, color: 'purple', glyph: 'check', label: ['Step 2', 'Refine'] }),
        },
        links: {
          ag: link('a', 'gate', ['a', 'gate'], { label: 'JSON' }),
          gb: link('gate', 'b', ['gate', 'b'], { label: 'pass' }),
        },
        flows: [
          { route: ['ag', 'gb'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Routing',
      chapter: 'technique',
      title: "Sort requests first",
      body: ["The shop uses one long prompt for refunds, bugs and common questions. It does all three badly.", "First, a small fast model decides the type. Then each type gets its own prompt and a model of the right size. Easy questions go to a cheap model, hard ones to a strong model. This is <span class=\"term\">routing</span>."],
      changes: ["+ Fast intent classifier","+ Specialist prompt branches"],
      metrics: { toolCalls: '1 route', p95: 740, costPer1k: '$1.40', errors: 0.3 },
      scene: {
        entities: {
          in: device(-15, 0, { label: 'ticket' }),
          rt: block(-5, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'signpost', label: ['Router', 'Fast LLM'], tags: [{ text: 'classify', tone: 'green' }] }),
          faq: block(9, -9, { s: 3.4, h: 34, color: 'green', glyph: 'zap', label: ['FAQ', 'Small'] }),
          bill: block(9, 0, { s: 3.4, h: 34, color: 'blue', glyph: 'creditCard', label: ['Billing', 'Mid'] }),
          bug: block(9, 9, { s: 3.4, h: 34, color: 'purple', glyph: 'bug', label: ['Tech Bug', 'Frontier'] }),
        },
        links: {
          ir: link('in', 'rt', ['in', 'rt']),
          r1: link('rt', 'faq', ['rt', 'faq']),
          r2: link('rt', 'bill', ['rt', 'bill']),
          r3: link('rt', 'bug', ['rt', 'bug']),
        },
        flows: [
          { route: ['ir'], kind: 'req', rate: 2.6 },
          { route: ['r1'], kind: 'res', rate: 1.2 },
          { route: ['r2'], kind: 'mine', rate: 0.9 },
          { route: ['r3'], kind: 'mine', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Parallelize',
      chapter: 'technique',
      title: "Run calls side by side",
      body: ["Some jobs do not depend on each other. So run them at the same time.", "In <b>sectioning</b>, each call has a different job: one answers, another checks safety. In <b>voting</b>, several calls or models do the same job, and the majority wins. Voting catches rare mistakes, but costs more."],
      changes: ["+ Concurrent sectioning &amp; voting branches"],
      metrics: { toolCalls: '3 parallel', p95: 820, costPer1k: '$3.80', errors: 0.2 },
      scene: {
        entities: {
          in: block(-13, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'share', label: ['Fan-out', 'Parallel'] }),
          w1: block(0, -9, { s: 3.4, h: 36, color: 'blue', glyph: 'shield', label: ['Guardrail', 'Check'] }),
          w2: block(0, 0, { s: 3.4, h: 36, color: 'purple', glyph: 'sparkles', label: ['Answer', 'Draft'] }),
          w3: block(0, 9, { s: 3.4, h: 36, color: 'yellow', glyph: 'check', label: ['Voter', 'Check'] }),
          agg: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'merge', label: ['Aggregate', 'Consensus'], tags: [{ text: 'low variance', tone: 'green' }] }),
        },
        links: {
          i1: link('in', 'w1', ['in', 'w1']),
          i2: link('in', 'w2', ['in', 'w2']),
          i3: link('in', 'w3', ['in', 'w3']),
          o1: link('w1', 'agg', ['w1', 'agg']),
          o2: link('w2', 'agg', ['w2', 'agg']),
          o3: link('w3', 'agg', ['w3', 'agg']),
        },
        flows: [
          { route: ['i1', 'o1'], kind: 'mine', rate: 1.5 },
          { route: ['i2', 'o2'], kind: 'req', rate: 1.5 },
          { route: ['i3', 'o3'], kind: 'res', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Orchestrator',
      chapter: 'technique',
      title: "Let a planner split unknown work",
      body: ["A code change may touch ten files. Nobody knows the steps in advance.", "One model reads the task and writes the list of small tasks. It gives each to a helper model, then joins the results. This pattern is called <span class=\"term\">orchestrator-workers</span>."],
      changes: ["+ Dynamic planner delegating to workers"],
      metrics: { toolCalls: '5 dynamic', p95: 3400, costPer1k: '$11', errors: 0.5 },
      scene: {
        entities: {
          orch: block(-11, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Orchestrator', 'Plan subtasks'], tags: [{ text: 'runtime split', tone: 'violet' }] }),
          w1: block(2, -9, { s: 3.4, h: 36, color: 'blue', glyph: 'code', label: ['Worker A', 'auth.js'] }),
          w2: block(2, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'code', label: ['Worker B', 'api.js'] }),
          w3: block(2, 9, { s: 3.4, h: 36, color: 'blue', glyph: 'code', label: ['Worker C', 'tests'] }),
          syn: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'merge', label: ['Synthesize', 'Final patch'] }),
        },
        links: {
          o1: link('orch', 'w1', ['orch', 'w1']),
          o2: link('orch', 'w2', ['orch', 'w2']),
          o3: link('orch', 'w3', ['orch', 'w3']),
          s1: link('w1', 'syn', ['w1', 'syn']),
          s2: link('w2', 'syn', ['w2', 'syn']),
          s3: link('w3', 'syn', ['w3', 'syn']),
        },
        flows: [
          { route: ['o1', 's1'], kind: 'mine', rate: 1.4 },
          { route: ['o2', 's2'], kind: 'mine', rate: 1.4 },
          { route: ['o3', 's3'], kind: 'mine', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Eval loop',
      chapter: 'technique',
      title: "One model writes, another checks",
      body: ["The bot writes code that must pass tests. One call rarely gets it right.", "A <b>writer</b> makes a draft. A <b>checker</b> returns clear notes about what failed. The writer tries again. Stop when it passes, when it stops improving, or after a set number of rounds. This needs clear grading rules."],
      changes: ["+ Critic feedback loop (max 3 rounds)"],
      metrics: { toolCalls: '2–3 rounds', p95: 2900, costPer1k: '$7.50', errors: 0.3 },
      scene: {
        entities: {
          gen: block(-9, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'sparkles', label: ['Generator', 'Draft v2'] }),
          ev: block(5, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'listChecks', label: ['Evaluator', 'Rubric / tests'], tags: [{ text: 'max 3 rounds', tone: 'amber' }] }),
          out: block(15, 0, { s: 3.4, h: 38, color: 'green', glyph: 'check', label: ['Accepted', 'Output'] }),
        },
        links: {
          ge: link('gen', 'ev', ['gen', 'ev'], { label: 'candidate' }),
          eg: link('ev', 'gen', ['ev', 'gen'], { style: 'dashed', label: 'fix feedback' }),
          eo: link('ev', 'out', ['ev', 'out'], { label: 'pass' }),
        },
        flows: [
          { route: ['ge'], kind: 'req', rate: 1.8 },
          { route: ['eg'], kind: 'ping', rate: 1.1 },
          { route: ['eo'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'ReAct loop',
      chapter: 'technique',
      title: "How an agent uses a tool",
      body: ["The model cannot touch your database. So how does an agent do anything?", "The model writes a request: which tool, with which values. Your code runs it and returns the result. The model reads it and decides the next step, until done. This is called a <span class=\"term\">ReAct loop</span>. Your code controls every action."],
      changes: ["+ Runtime loop mediating tool JSON"],
      metrics: { toolCalls: '3 avg', p95: 3100, costPer1k: '$12', errors: 0.8 },
      scene: {
        entities: {
          user: device(-15, 0, { label: 'user' }),
          orch: block(-4, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'workflow', label: ['Agent', 'Runtime'] }),
          llm: block(-4, -9, { s: 4.2, h: 44, color: 'purple', glyph: 'bot', label: ['LLM', 'Think / Act'] }),
          api: block(10, -4, { s: 3.6, h: 38, color: 'blue', glyph: 'globe', label: ['REST', 'Tools'] }),
          sql: db(10, 5, { r: 1.8, h: 36, glyph: 'database', label: 'Orders DB' }),
          seqCard: panel({ x: 0, y: 0, z: 0, dx: -158, dy: -334 }, 'ReAct Tool-Calling Loop', [], {
            icon: 'workflow',
            chart: 'seq',
            actors: ['Runtime', 'LLM', 'Tool API'],
            messages: [
              { from: 0, to: 1, label: 'goal + schemas', tone: 'blue' },
              { from: 1, to: 0, label: 'Thought + JSON', tone: 'violet' },
              { from: 0, to: 2, label: 'exec(args)', tone: 'amber' },
              { from: 2, to: 0, label: 'observation', tone: 'green', dashed: true },
              { from: 1, to: 0, label: 'final answer', tone: 'green', dashed: true },
            ],
          }),
        },
        links: {
          uo: link('user', 'orch', ['user', 'orch'], { heads: 'both' }),
          ol: link('orch', 'llm', ['orch', 'llm'], { label: 'observe', heads: 'both' }),
          oa: link('orch', 'api', ['orch', 'api'], { label: 'call JSON', heads: 'both' }),
          os: link('orch', 'sql', ['orch', 'sql'], { label: 'read', heads: 'both' }),
        },
        flows: [
          { route: ['uo'], kind: 'req', rate: 0.9, bounce: true },
          { route: ['ol'], kind: 'mine', rate: 2.0, bounce: true },
          { route: ['oa'], kind: 'res', rate: 1.4, bounce: true, tag: 'TOOL' },
          { route: ['os'], kind: 'res', rate: 1.0, bounce: true },
        ],
      },
    },
    {
      short: 'ACI design',
      chapter: 'solution',
      title: "Make tools easy to use correctly",
      body: ["The agent sends a wrong file path and gets only \"error\". It guesses again.", "Give tools clear names, fixed allowed values, readable ids and short examples. On failure, say how to fix it, such as <code>Use absolute path /src/...</code>. Make wrong input hard to give. This design is the <span class=\"term\">Agent-Computer Interface</span>."],
      changes: ["+ Strict JSON schemas &amp; actionable errors"],
      metrics: { toolCalls: '2.4 avg', p95: 2500, costPer1k: '$8.50', errors: 0.4 },
      scene: {
        entities: {
          llm: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['LLM', 'Tool call'] }),
          aci: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'braces', label: ['ACI Layer', 'Schema + Hints'], tags: [{ text: 'poka-yoke', tone: 'green' }] }),
          tool: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'hammer', label: ['Backend', 'API'] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -135, dy: -225 }, 'Good vs Bad Tool Error', [
            '✗  HTTP 400 Invalid Input',
            '✓  date must be YYYY-MM-DD',
            '= Next turn self-corrects cleanly',
          ]),
        },
        links: {
          la: link('llm', 'aci', ['llm', 'aci'], { label: 'args', heads: 'both' }),
          at: link('aci', 'tool', ['aci', 'tool'], { heads: 'both' }),
        },
        flows: [
          { route: ['la', 'at'], kind: 'mine', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Loop caps',
      chapter: 'problem',
      title: "Put hard limits on every loop",
      body: ["A service fails, and the agent tries 40 times. Each turn reads all earlier turns, so the bill grows very fast.", "Set limits in code: at most <b>8 steps</b>, a money limit, and a time limit per tool. Stop repeated failing calls. Give each write a unique <span class=\"term\">idempotency key</span>, so a repeat does not charge twice."],
      callout: {
        kind: 'warn',
        text: "A request in the prompt is only a wish. A limit in code always holds.",
      },
      changes: ["+ Max-step, dollar &amp; timeout breakers","+ Idempotency keys on writes"],
      metrics: { toolCalls: 'capped ≤ 8', p95: 2200, costPer1k: '$5.10', errors: 0.2 },
      scene: {
        entities: {
          orch: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'workflow', label: ['Agent', 'Loop'] }),
          cap: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'gauge', label: ['Hard Caps', '8 steps · $0.50'], tags: [{ text: 'timeout 10s', tone: 'green' }] }),
          idem: db(0, 9, { r: 1.7, h: 34, glyph: 'key', label: 'Idempotency' }),
          api: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'creditCard', label: ['Write API', 'Once only'] }),
        },
        links: {
          oc: link('orch', 'cap', ['orch', 'cap']),
          ci: link('cap', 'idem', ['cap', 'idem'], { heads: 'both' }),
          ca: link('cap', 'api', ['cap', 'api'], { label: 'deduped' }),
        },
        flows: [
          { route: ['oc', 'ca'], kind: 'mine', rate: 2.0 },
          { route: ['ci'], kind: 'write', rate: 1.3, bounce: true },
        ],
      },
    },
    {
      short: 'Approvals',
      chapter: 'solution',
      title: "Ask a person before actions you cannot undo",
      body: ["Reading an order is safe. A refund over $500, deleting data or sending an email is not.", "Before such an action, save the agent's state and wait. A person sees the exact change, the values and the money involved, and says yes or no. This is <span class=\"term\">human-in-the-loop</span>."],
      changes: ["+ Risk tier classifier","+ Durable pause &amp; human sign-off"],
      metrics: { toolCalls: 'guarded', p95: 2250, costPer1k: '$4.90', errors: 0.1 },
      scene: {
        entities: {
          orch: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'workflow', label: ['Agent', 'Paused state'] }),
          gate: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['Risk Gate', 'Read vs Write'] }),
          human: device(0, -9, { label: 'human approve', tags: [{ text: 'refund > $500', tone: 'amber' }] }),
          ext: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'send', label: ['Prod Action', 'Executed'] }),
        },
        links: {
          og: link('orch', 'gate', ['orch', 'gate']),
          gh: link('gate', 'human', ['gate', 'human'], { style: 'dashed', heads: 'both', label: 'confirm' }),
          ge: link('gate', 'ext', ['gate', 'ext'], { label: 'approved' }),
        },
        flows: [
          { route: ['og', 'ge'], kind: 'res', rate: 1.8 },
          { route: ['gh'], kind: 'ping', rate: 0.8, bounce: true },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Simple first.</b> Use one call or a fixed workflow before an agent.</li><li><b>Clear tools.</b> Good names and helpful errors let the model correct itself.</li><li><b>Hard limits.</b> Cap steps and money, make writes safe to repeat, and require approval.</li></ul>", "Use an agent for open tasks with unknown steps. Do not use one where a fixed flow works."],
      metrics: { toolCalls: 'guarded', p95: 2200, costPer1k: '$4.90', errors: 0.1 },
      scene: {
        entities: {
          rt: block(-14, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'signpost', label: ['Router /', 'Workflow'] }),
          ag: block(-3, 0, { s: 4.0, h: 46, color: 'purple', glyph: 'bot', label: ['Agent', '≤ 8 steps'] }),
          aci: block(7, 0, { s: 3.8, h: 42, color: 'green', glyph: 'shield', label: ['ACI +', 'Guardrails'] }),
          hu: device(7, -9, { label: 'human gate' }),
          tl: block(16, 0, { s: 3.2, h: 38, color: 'blue', glyph: 'hammer', label: ['Idempotent', 'Tools'] }),
        },
        links: {
          ra: link('rt', 'ag', ['rt', 'ag']),
          ac: link('ag', 'aci', ['ag', 'aci']),
          ch: link('aci', 'hu', ['aci', 'hu'], { style: 'dashed', heads: 'both' }),
          ct: link('aci', 'tl', ['aci', 'tl']),
        },
        flows: [
          { route: ['ra', 'ac', 'ct'], kind: 'mine', rate: 2.0 },
          { route: ['ch'], kind: 'ping', rate: 0.7, bounce: true },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: MCP, Multi-Agent & Memory (7m, advanced, 12 steps)
// ---------------------------------------------------------------------------
const mcpMultiAgent = lesson(
  'mcp-multi-agent',
  'MCP, Multi-Agent & Memory',
  "Connect agents to tools in one standard way, and run several agents safely.",
  7,
  "advanced",
  ['contextPct', 'toolCalls', 'isolation', 'p95'],
  [
    ['req', 'RPC / handoff'],
    ['mine', 'lazy discovery'],
    ['res', 'verified state'],
    ['poison', 'bloat / loop'],
    ['write', 'memory write'],
  ],
  [
    { text: "One standard connector instead of many custom ones", step: 1 },
    { text: "Tools, data and templates, behind one gateway", step: 2 },
    { text: "Loading tool descriptions only when needed", step: 4 },
    { text: "How agents work together, and limits on handoffs", step: 5 },
    { text: "Memory, safe sandboxes, saved progress and tracing", step: 7 },
  ],
  [
    {
      short: 'M×N mess',
      chapter: 'problem',
      title: "Every app needs its own connector",
      body: ["A company has five AI apps and ten tools, such as GitHub and Slack. Each app gets its own connector for each tool.", "That makes <b>50 connectors</b>. One change in login or paging must be fixed ten times. The team spends its time on this code, not on the product."],
      metrics: { contextPct: 78, toolCalls: 'unmanaged', isolation: 'shared', p95: 3800 },
      scene: {
        entities: {
          a1: block(-11, -5, { s: 3.2, h: 36, color: 'purple', glyph: 'bot', label: ['App A', 'custom'] }),
          a2: block(-11, 5, { s: 3.2, h: 36, color: 'purple', glyph: 'bot', label: ['App B', 'custom'] }),
          t1: block(9, -9, { s: 3.2, h: 34, color: 'blue', glyph: 'globe', label: ['GitHub'] }),
          t2: block(9, 0, { s: 3.2, h: 34, color: 'blue', glyph: 'inbox', label: ['Slack'] }),
          t3: db(9, 9, { r: 1.6, h: 32, glyph: 'database', label: 'SQL' }),
        },
        links: {
          l1: link('a1', 't1', ['a1', 't1'], { style: 'dashed' }),
          l2: link('a1', 't2', ['a1', 't2'], { style: 'dashed' }),
          l3: link('a1', 't3', ['a1', 't3'], { style: 'dashed' }),
          l4: link('a2', 't1', ['a2', 't1'], { style: 'dashed' }),
          l5: link('a2', 't2', ['a2', 't2'], { style: 'dashed' }),
          l6: link('a2', 't3', ['a2', 't3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['l1'], kind: 'poison', rate: 1.2 },
          { route: ['l5'], kind: 'poison', rate: 1.2 },
          { route: ['l3'], kind: 'poison', rate: 1.0 },
        ],
      },
    },
    {
      short: 'MCP',
      chapter: 'solution',
      title: "One standard between apps and tools",
      body: ["Agree on one format for the messages between apps and tools. This standard is the <span class=\"term\">Model Context Protocol</span>, or MCP.", "Each tool gets one MCP server. Every app that speaks MCP can find and use it. With 5 apps and 10 tools, you now build 5 plus 10 parts, not 50."],
      changes: ["+ Standard MCP client/server contract"],
      metrics: { contextPct: 64, toolCalls: 'standard', isolation: 'scoped', p95: 2400 },
      scene: {
        entities: {
          c1: block(-12, -5, { s: 3.4, h: 36, color: 'purple', glyph: 'bot', label: ['IDE', 'MCP Host'] }),
          c2: block(-12, 5, { s: 3.4, h: 36, color: 'purple', glyph: 'bot', label: ['Copilot', 'MCP Host'] }),
          bus: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'workflow', label: ['MCP Spec', 'JSON-RPC'], tags: [{ text: 'M + N', tone: 'green' }] }),
          s1: block(12, -5, { s: 3.2, h: 34, color: 'blue', glyph: 'gitPull', label: ['GitHub', 'MCP'] }),
          s2: block(12, 5, { s: 3.2, h: 34, color: 'blue', glyph: 'inbox', label: ['Slack', 'MCP'] }),
          seqCard: panel({ x: 0, y: 0, z: 0, dx: -154, dy: -415 }, 'MCP Request (JSON-RPC)', [], {
            icon: 'workflow',
            chart: 'seq',
            actors: ['MCP Host', 'MCP Server'],
            messages: [
              { from: 0, to: 1, label: 'server/discover', tone: 'blue' },
              { from: 1, to: 0, label: 'features', tone: 'green', dashed: true },
              { from: 0, to: 1, label: 'tools/list', tone: 'amber' },
              { from: 1, to: 0, label: 'schemas JSON', tone: 'violet', dashed: true },
              { from: 0, to: 1, label: 'tools/call + _meta', tone: 'green' },
            ],
          }),
        },
        links: {
          ca: link('c1', 'bus', ['c1', 'bus'], { heads: 'both' }),
          cb: link('c2', 'bus', ['c2', 'bus'], { heads: 'both' }),
          bs: link('bus', 's1', ['bus', 's1'], { heads: 'both' }),
          bt: link('bus', 's2', ['bus', 's2'], { heads: 'both' }),
        },
        flows: [
          { route: ['ca', 'bs'], kind: 'req', rate: 1.6 },
          { route: ['cb', 'bt'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: '3 primitives',
      chapter: 'technique',
      title: "Three kinds of things a server offers",
      body: ["Reading a log is safe. Deleting a ticket is not. So a server keeps them apart.", "<b>Tools</b> are actions that the model starts, and they may change things. <b>Resources</b> are read-only data that the app chooses. <b>Prompts</b> are ready templates that the user starts."],
      changes: ["+ Clear Tools / Resources / Prompts split"],
      metrics: { contextPct: 58, toolCalls: 'standard', isolation: 'scoped', p95: 2200 },
      scene: {
        entities: {
          host: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['MCP Client', 'Agent'] }),
          tools: block(4, -9, { s: 3.6, h: 36, color: 'orange', glyph: 'hammer', label: ['Tools', 'Model-called'], tags: [{ text: 'actions', tone: 'amber' }] }),
          res: db(4, 0, { r: 1.7, h: 34, glyph: 'file', label: 'Resources' }),
          pr: block(4, 9, { s: 3.6, h: 36, color: 'blue', glyph: 'scroll', label: ['Prompts', 'User-picked'], tags: [{ text: 'templates', tone: 'paper' }] }),
          card: panel({ x: 4, y: 0, z: 0, dx: -115, dy: -225 }, 'Who Controls Each?', [
            'Tools      → Model decides call',
            'Resources  → App attaches data',
            'Prompts    → User picks macro',
          ]),
        },
        links: {
          ht: link('host', 'tools', ['host', 'tools'], { heads: 'both' }),
          hr: link('host', 'res', ['host', 'res'], { heads: 'both' }),
          hp: link('host', 'pr', ['host', 'pr'], { heads: 'both' }),
        },
        flows: [
          { route: ['ht'], kind: 'mine', rate: 1.5, bounce: true },
          { route: ['hr'], kind: 'res', rate: 1.2, bounce: true },
          { route: ['hp'], kind: 'req', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      short: 'MCP gateway',
      chapter: 'solution',
      title: "Put one guarded door in front",
      body: ["Laptops connect straight to tool servers with keys that never change. Nobody knows who used what.", "Put one service in front of all servers, called an <span class=\"term\">MCP Gateway</span>. It checks logins, allows tools by role, limits calls and records them. You can cut off access in one place."],
      callout: {
        kind: 'tip',
        text: "The agent never holds the real keys. The gateway adds short-lived ones.",
      },
      changes: ["+ Central MCP Gateway proxy","+ Allowlists + OAuth + audit trail"],
      metrics: { contextPct: 56, toolCalls: 'guarded', isolation: 'strict', p95: 2300 },
      scene: {
        entities: {
          ag: crowd(-16, -11, -5, 5, 6, 'agents'),
          gw: block(-2, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['MCP', 'Gateway'], tags: [{ text: 'auth + allowlist', tone: 'green' }] }),
          aud: db(-2, 9, { r: 1.7, h: 34, glyph: 'scroll', label: 'Audit Log' }),
          s1: block(12, -5, { s: 3.4, h: 36, color: 'blue', glyph: 'database', label: ['Warehouse', 'MCP'] }),
          s2: block(12, 5, { s: 3.4, h: 36, color: 'blue', glyph: 'creditCard', label: ['Billing', 'MCP'] }),
        },
        links: {
          agw: link('ag', 'gw', ['ag', 'gw']),
          ga: link('gw', 'aud', ['gw', 'aud'], { label: 'log call' }),
          g1: link('gw', 's1', ['gw', 's1'], { heads: 'both' }),
          g2: link('gw', 's2', ['gw', 's2'], { heads: 'both' }),
        },
        flows: [
          { route: ['agw', 'g1'], kind: 'req', rate: 2.0 },
          { route: ['g2'], kind: 'mine', rate: 1.4 },
          { route: ['ga'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Tool bloat',
      chapter: 'problem',
      title: "Load tool descriptions only when needed",
      body: ["The agent has 200 tools. Their descriptions use <b>40,000 tokens or more</b> on every turn, and it picks worse.", "Give it one small search tool, such as <code>search_tools(query)</code>. It finds the 3 to 5 tools needed now, and only their descriptions are loaded."],
      changes: ["+ Lazy tool registry &amp; search_tools()","~ Context overhead: 40k → 1.5k tok"],
      metrics: { contextPct: 24, toolCalls: 'guarded', isolation: 'strict', p95: 1700 },
      scene: {
        entities: {
          ag: block(-13, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', '3 active tools'], tags: [{ text: '24% ctx used', tone: 'green' }] }),
          reg: block(-1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'search', label: ['Tool', 'Registry'], tags: [{ text: 'lazy load', tone: 'green' }] }),
          cat: db(12, 0, { r: 1.9, h: 40, glyph: 'layers', label: '200 Schemas', tags: [{ text: 'off-prompt', tone: 'paper' }] }),
        },
        links: {
          ar: link('ag', 'reg', ['ag', 'reg'], { label: 'search_tools', heads: 'both' }),
          rc: link('reg', 'cat', ['reg', 'cat'], { label: 'fetch top 3', heads: 'both' }),
        },
        flows: [
          { route: ['ar', 'rc'], kind: 'mine', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Topologies',
      chapter: 'tradeoff',
      title: "One leader or free handoffs",
      body: ["One agent has too many instructions and tools. Split it into specialists.", "With a <b>supervisor</b>, one central agent gives out work and keeps control. With a <b>swarm</b>, agents pass work directly to each other. That can be faster, but it is harder to follow when work bounces back and forth."],
      changes: ["+ Hub-and-spoke supervisor pattern"],
      metrics: { contextPct: 36, toolCalls: 'guarded', isolation: 'strict', p95: 2500 },
      scene: {
        entities: {
          sup: block(-10, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'users', label: ['Supervisor', 'Hub control'], tags: [{ text: 'easy trace', tone: 'green' }] }),
          r1: block(3, -9, { s: 3.4, h: 36, color: 'blue', glyph: 'search', label: ['Research', 'Agent'] }),
          r2: block(3, 0, { s: 3.4, h: 36, color: 'green', glyph: 'code', label: ['Coder', 'Agent'] }),
          r3: block(3, 9, { s: 3.4, h: 36, color: 'purple', glyph: 'check', label: ['QA', 'Agent'] }),
          sw: block(14, 0, { s: 3.2, h: 34, color: 'yellow', glyph: 'network', label: ['Swarm', 'Peer mesh'], tags: [{ text: 'harder debug', tone: 'amber' }] }),
        },
        links: {
          s1: link('sup', 'r1', ['sup', 'r1'], { heads: 'both' }),
          s2: link('sup', 'r2', ['sup', 'r2'], { heads: 'both' }),
          s3: link('sup', 'r3', ['sup', 'r3'], { heads: 'both' }),
          p1: link('r1', 'sw', ['r1', 'sw'], { style: 'dashed' }),
        },
        flows: [
          { route: ['s1'], kind: 'req', rate: 1.4, bounce: true },
          { route: ['s2'], kind: 'req', rate: 1.4, bounce: true },
          { route: ['s3'], kind: 'res', rate: 1.1, bounce: true },
        ],
      },
    },
    {
      short: 'Hop breakers',
      chapter: 'solution',
      title: "Stop agents from passing work forever",
      body: ["One agent says, \"Please check again.\" The other says, \"Looks good, you check.\" This can go on and on.", "Make every handoff use a fixed format that your code checks. Count the handoffs, and stop after a limit, such as 6. Then send the case to a person or a backup."],
      changes: ["+ Typed handoff validator","+ Max-hop TTL circuit breaker"],
      metrics: { contextPct: 38, toolCalls: 'capped ≤ 6', isolation: 'strict', p95: 2450 },
      scene: {
        entities: {
          a: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'bot', label: ['Agent A', 'Sender'] }),
          bus: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['Schema +', 'Max 6 Hops'], tags: [{ text: 'no ping-pong', tone: 'green' }] }),
          b: block(12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'bot', label: ['Agent B', 'Receiver'] }),
        },
        links: {
          ab: link('a', 'bus', ['a', 'bus'], { label: 'typed JSON' }),
          bb: link('bus', 'b', ['bus', 'b'], { label: 'hop 2/6' }),
        },
        flows: [
          { route: ['ab', 'bb'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Tiered mem',
      chapter: 'technique',
      title: "Keep three kinds of memory",
      body: ["Putting all old chats into one prompt makes it long and confused.", "<b>Working memory</b> is the current chat and a short summary. <b>Episodic memory</b> is dated records of past runs. <b>Semantic memory</b> is checked facts. Load only the parts that the current turn needs."],
      changes: ["+ 3-tier memory hierarchy"],
      metrics: { contextPct: 32, toolCalls: 'capped ≤ 6', isolation: 'strict', p95: 2100 },
      scene: {
        entities: {
          ag: block(-12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Agent', 'Orchestrator'] }),
          w: db(3, -9, { r: 1.7, h: 34, glyph: 'zap', label: 'Working (RAM)', tags: [{ text: 'current task', tone: 'green' }] }),
          e: db(3, 0, { r: 1.7, h: 34, glyph: 'clock', label: 'Episodic Log', tags: [{ text: 'past runs', tone: 'paper' }] }),
          s: db(3, 9, { r: 1.7, h: 34, glyph: 'layers', label: 'Semantic Vec', tags: [{ text: 'durable facts', tone: 'violet' }] }),
        },
        links: {
          aw: link('ag', 'w', ['ag', 'w'], { heads: 'both' }),
          ae: link('ag', 'e', ['ag', 'e'], { heads: 'both' }),
          as: link('ag', 's', ['ag', 's'], { heads: 'both' }),
        },
        flows: [
          { route: ['aw'], kind: 'req', rate: 2.2, bounce: true },
          { route: ['ae'], kind: 'write', rate: 1.1, bounce: true },
          { route: ['as'], kind: 'mine', rate: 1.4, bounce: true },
        ],
      },
    },
    {
      short: 'Memory hygiene',
      chapter: 'solution',
      title: "Check what goes into memory",
      body: ["An agent saves a social security number, a wrong guess or an attacker's order. It uses them again next month.", "Scan each fact before you save it. Keep memory separate for each customer and user, and let entries expire."],
      callout: {
        kind: 'warn',
        text: "Saved memory goes into later prompts. Never save raw web page text there.",
      },
      changes: ["+ Write-back scrubber &amp; PII filter","+ Strict tenant_id memory scoping"],
      metrics: { contextPct: 32, toolCalls: 'guarded', isolation: 'strict', p95: 2150 },
      scene: {
        entities: {
          ag: block(-13, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'bot', label: ['Agent', 'Session'] }),
          scr: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'filter', label: ['Memory', 'Sanitizer'], tags: [{ text: 'tenant_id + TTL', tone: 'green' }] }),
          dbm: db(12, 0, { r: 1.9, h: 40, glyph: 'lock', label: 'Tenant Store', tags: [{ text: 'isolated', tone: 'green' }] }),
        },
        links: {
          as: link('ag', 'scr', ['ag', 'scr'], { label: 'candidate fact' }),
          sd: link('scr', 'dbm', ['scr', 'dbm'], { label: 'clean + scoped' }),
        },
        flows: [
          { route: ['as'], kind: 'write', rate: 1.8 },
          { route: ['sd'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'MicroVMs',
      chapter: 'solution',
      title: "Run new code in a throwaway box",
      body: ["An agent writes code and runs it seconds later. Nobody has reviewed it.", "Run it in a temporary, sealed computer, called a <span class=\"term\">sandbox</span>, such as a Firecracker microVM. It starts in about 125 ms, has limits, holds <b>no production keys</b> and has restricted network access. Delete it afterwards."],
      changes: ["+ Ephemeral Firecracker microVM pool"],
      metrics: { contextPct: 32, toolCalls: 'guarded', isolation: 'strict', p95: 2250 },
      scene: {
        entities: {
          z: zone(-2, 13, -7, 7, 'FIRECRACKER · NO PROD CREDS'),
          orch: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'workflow', label: ['Runtime', 'Proxy'] }),
          vm: block(5, 0, { s: 4.6, h: 48, color: 'green', glyph: 'container', label: ['MicroVM', '125 ms boot'], tags: [{ text: 'egress allowlist', tone: 'green' }] }),
        },
        links: {
          ov: link('orch', 'vm', ['orch', 'vm'], { label: 'scoped RPC', heads: 'both' }),
        },
        flows: [
          { route: ['ov'], kind: 'mine', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Trace & replay',
      chapter: 'technique',
      title: "Save progress and trace each step",
      body: ["A long job fails at a late step. Starting again wastes time and may repeat actions.", "Save the state after every step. This saved point is a <span class=\"term\">checkpoint</span>. A step can still run twice, so give writes a key that stays the same. Put one trace id on every call, to see the whole path."],
      changes: ["+ Step checkpoints &amp; replay","+ Distributed trace_id spans"],
      metrics: { contextPct: 32, toolCalls: 'guarded', isolation: 'strict', p95: 2200 },
      scene: {
        entities: {
          sup: block(-13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'users', label: ['Supervisor', 'trace_id=9f'] }),
          sub: block(-1, -5, { s: 3.6, h: 38, color: 'purple', glyph: 'bot', label: ['Sub-Agent', 'span=2'] }),
          ckpt: db(-1, 6, { r: 1.8, h: 36, glyph: 'bookmark', label: 'Checkpoints', tags: [{ text: 'replayable', tone: 'green' }] }),
          otel: block(12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'activity', label: ['Trace Tree', 'Cost + Latency'] }),
        },
        links: {
          ss: link('sup', 'sub', ['sup', 'sub'], { label: 'trace_id' }),
          sc: link('sup', 'ckpt', ['sup', 'ckpt'], { heads: 'both' }),
          so: link('sub', 'otel', ['sub', 'otel'], { label: 'spans' }),
          co: link('ckpt', 'otel', ['ckpt', 'otel'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ss', 'so'], kind: 'mine', rate: 2.0 },
          { route: ['sc'], kind: 'write', rate: 1.5, bounce: true },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Connect once.</b> Use MCP behind a gateway, and load tool descriptions only when needed.</li><li><b>Keep control.</b> Check every handoff, limit hops, and clean what goes into memory.</li><li><b>Contain and trace.</b> Run code in sandboxes, save checkpoints, and follow one trace id.</li></ul>", "Use several agents only when one prompt cannot hold the job. A single agent is easier to debug."],
      metrics: { contextPct: 28, toolCalls: 'guarded', isolation: 'strict', p95: 2100 },
      scene: {
        entities: {
          sup: block(-14, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'users', label: ['Supervisor', 'trace_id'] }),
          gw: block(-3, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['MCP Gateway', 'Lazy registry'] }),
          mem: db(-3, 9, { r: 1.7, h: 34, glyph: 'layers', label: 'Scoped Mem' }),
          vm: block(9, -5, { s: 3.6, h: 38, color: 'blue', glyph: 'container', label: ['MicroVM', 'Sandbox'] }),
          otel: block(9, 6, { s: 3.6, h: 38, color: 'purple', glyph: 'activity', label: ['Checkpoints', '+ Traces'] }),
        },
        links: {
          sg: link('sup', 'gw', ['sup', 'gw']),
          sm: link('sup', 'mem', ['sup', 'mem'], { heads: 'both' }),
          gv: link('gw', 'vm', ['gw', 'vm']),
          go: link('gw', 'otel', ['gw', 'otel'], { style: 'dashed' }),
        },
        flows: [
          { route: ['sg', 'gv'], kind: 'req', rate: 2.2 },
          { route: ['sm'], kind: 'write', rate: 1.3, bounce: true },
          { route: ['go'], kind: 'mine', rate: 1.5 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: AI Evals, Error Analysis & Judges (7m, intermediate, 12 steps)
// ---------------------------------------------------------------------------
const aiEvals = lesson(
  'ai-evals',
  'AI Evals, Error Analysis & Judges',
  "Measure whether your AI feature really works, and catch damage before users see it.",
  7,
  "intermediate",
  ['passAtK', 'passPowK', 'grounding', 'defectEsc'],
  [
    ['req', 'eval trace'],
    ['mine', 'judge score'],
    ['res', 'pass / green'],
    ['poison', 'silent fail'],
    ['write', 'new case'],
  ],
  [
    { text: "Read real records before choosing what to measure", step: 1 },
    { text: "Grading by code, by model and by people", step: 3 },
    { text: "Grade the result, and measure how reliable it is", step: 4 },
    { text: "Fixing judge habits with yes or no checks", step: 6 },
    { text: "Watching live use without tuning only to the tests", step: 9 },
  ],
  [
    {
      short: 'Vibe checks',
      chapter: 'problem',
      title: "A few good demos hide problems",
      body: ["A team changes one line in the prompt of its support bot. They try five easy questions, and all look fine.", "But 18% of the hard refund cases now fail. The answers still sound smooth and the server reports success. Nobody notices until customers leave."],
      callout: {
        kind: 'warn',
        text: "Good wording can hide wrong numbers, skipped rules and made-up sources.",
      },
      metrics: { passAtK: 82, passPowK: 48, grounding: 71, defectEsc: 'high prod' },
      scene: {
        entities: {
          dev: device(-12, 0, { label: 'engineer', tags: [{ text: '5 demo checks', tone: 'amber' }] }),
          llm: block(2, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'sparkles', label: ['Prompt v4', 'Unmeasured'], heat: 0.7, tags: [{ text: '18% regress', tone: 'red' }] }),
          prod: crowd(10, 17, -5, 5, 6, 'angry users'),
        },
        links: {
          dl: link('dev', 'llm', ['dev', 'llm'], { label: 'vibe ship' }),
          lp: link('llm', 'prod', ['llm', 'prod']),
        },
        flows: [
          { route: ['dl'], kind: 'req', rate: 1.4 },
          { route: ['lp'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Error analysis',
      chapter: 'solution',
      title: 'Start every eval suite by reading 50–100 real traces',
      body: [
        'Resist copying generic benchmark scores. Pull <b>50–100 real user traces</b>, write plain-English notes on the first concrete flaw in each (<i>open coding</i>), then group notes into a crisp <b>failure taxonomy</b> (<i>axial coding</i>).',
        'Now you measure the actual bugs hurting your users.',
      ],
      callout: {
        kind: 'insight',
        text: 'The single highest-ROI activity in AI engineering is looking directly at your data every week.',
      },
      changes: ['+ Open & axial coding of 100 traces'],
      metrics: { passAtK: 82, passPowK: 48, grounding: 76, defectEsc: 'high prod' },
      scene: {
        entities: {
          tr: db(-13, 0, { r: 1.9, h: 40, glyph: 'scroll', label: '100 Traces', tags: [{ text: 'real traffic', tone: 'paper' }] }),
          read: block(-1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'eye', label: ['Open Coding', 'Note flaws'] }),
          tax: block(12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'listChecks', label: ['Failure', 'Taxonomy'], tags: [{ text: 'top 5 bugs', tone: 'green' }] }),
          card: panel({ x: -1, y: 0, z: 0, dx: -135, dy: -225 }, 'Sample Taxonomy', [
            '1. Missed ACL filter       (24%)',
            '2. Wrong currency math     (19%)',
            '3. Tool retry loop         (14%)',
            '= Build graders for these first',
          ]),
        },
        links: {
          tr: link('tr', 'read', ['tr', 'read']),
          rt: link('read', 'tax', ['read', 'tax']),
        },
        flows: [
          { route: ['tr', 'rt'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Golden CI',
      chapter: 'technique',
      title: 'Turn real bugs into versioned golden CI gates',
      body: [
        'Freeze representative tasks — especially messy production failures — into a version-controlled <span class="term">golden dataset</span> (start with 50–150 cases). Run it automatically whenever a prompt, model, chunker, or tool schema changes.',
        'Block merges when critical failure modes spike.',
      ],
      changes: ['+ Versioned golden dataset & CI gate'],
      metrics: { passAtK: 86, passPowK: 62, grounding: 84, defectEsc: 'low' },
      scene: {
        entities: {
          pr: block(-13, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'gitPull', label: ['Prompt /', 'Model PR'] }),
          ds: db(-1, 7, { r: 1.8, h: 36, glyph: 'database', label: 'Golden Set', tags: [{ text: '120 cases', tone: 'paper' }] }),
          ci: block(-1, -4, { s: 4.2, h: 46, color: 'green', glyph: 'play', label: ['Eval Runner', 'CI Gate'], tags: [{ text: 'blocks regress', tone: 'green' }] }),
          prod: block(12, -4, { s: 3.8, h: 42, color: 'blue', glyph: 'rocket', label: ['Deploy', 'Verified'] }),
        },
        links: {
          pc: link('pr', 'ci', ['pr', 'ci']),
          dc: link('ds', 'ci', ['ds', 'ci']),
          cp: link('ci', 'prod', ['ci', 'prod'], { label: 'all green' }),
        },
        flows: [
          { route: ['pc', 'cp'], kind: 'res', rate: 1.8, tag: 'EVAL' },
          { route: ['dc'], kind: 'req', rate: 1.4 },
        ],
      },
    },
    {
      short: '3 graders',
      chapter: 'technique',
      title: 'Layer code, model-based, and human graders',
      body: [
        'Use the cheapest reliable grader for each check. <b>Code graders</b> run in milliseconds for exact JSON, math, regex, and DB assertions. <b>Model-based judges</b> score nuance like tone or grounding. <b>Human experts</b> calibrate the judges and resolve edge disputes.',
        'Never burn an LLM call to validate valid JSON.',
      ],
      changes: ['+ 3-tier grader pyramid'],
      metrics: { passAtK: 88, passPowK: 68, grounding: 88, defectEsc: 'low' },
      scene: {
        entities: {
          out: block(-12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'bot', label: ['Agent', 'Output'] }),
          g1: block(2, -9, { s: 3.8, h: 36, color: 'green', glyph: 'code', label: ['1. Code', 'ms · exact'], tags: [{ text: 'free', tone: 'green' }] }),
          g2: block(2, 0, { s: 3.8, h: 36, color: 'blue', glyph: 'sparkles', label: ['2. LLM Judge', 'nuance'] }),
          g3: block(2, 9, { s: 3.8, h: 36, color: 'yellow', glyph: 'users', label: ['3. Human', 'gold anchor'] }),
        },
        links: {
          l1: link('out', 'g1', ['out', 'g1']),
          l2: link('out', 'g2', ['out', 'g2']),
          l3: link('out', 'g3', ['out', 'g3']),
        },
        flows: [
          { route: ['l1'], kind: 'res', rate: 2.6 },
          { route: ['l2'], kind: 'mine', rate: 1.6 },
          { route: ['l3'], kind: 'ping', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Outcome eval',
      chapter: 'insight',
      title: 'Grade final outcomes, not rigid thought scripts',
      body: [
        'Agents frequently find valid alternative tool sequences. Asserting exact intermediate strings breaks every time a smarter model discovers a shortcut.',
        'Prefer <span class="term">outcome grading</span>: verify postconditions in the real world state (<i>was order #99 refunded once? did unit tests pass?</i>), adding trajectory checks only for safety rules.',
      ],
      changes: ['+ World-state postcondition graders'],
      metrics: { passAtK: 89, passPowK: 72, grounding: 90, defectEsc: 'caught' },
      scene: {
        entities: {
          ag: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', 'Valid shortcut'] }),
          st: db(0, 0, { r: 2.0, h: 42, glyph: 'database', label: 'World State', tags: [{ text: 'refunded = 1×', tone: 'green' }] }),
          ok: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Outcome', 'PASS ✓'] }),
        },
        links: {
          as: link('ag', 'st', ['ag', 'st'], { label: 'side effects' }),
          so: link('st', 'ok', ['st', 'ok'], { label: 'postcondition' }),
        },
        flows: [
          { route: ['as'], kind: 'write', rate: 1.8 },
          { route: ['so'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'pass@k vs ^k',
      chapter: 'insight',
      title: 'pass@k measures ceiling; pass^k measures reliability',
      body: [
        'Because models are stochastic, run every eval task <i>k</i> times. <span class="term">pass@k</span> asks whether <b>at least 1 of k</b> tries succeeded — great for exploring capability. <span class="term">pass^k</span> asks whether <b>ALL k tries</b> succeeded — what users feel in production.',
        'At 75% per-try accuracy, <code>pass^3</code> is just <b>42%</b>!',
      ],
      callout: {
        kind: 'insight',
        text: 'Customer-facing workflows live or die on pass^k consistency, not lucky one-in-five best-of-k runs.',
      },
      metrics: { passAtK: 98, passPowK: 42, grounding: 89, defectEsc: 'caught' },
      scene: {
        entities: {
          t1: block(-10, -5, { s: 3.4, h: 36, color: 'green', glyph: 'check', label: ['Trial 1', 'PASS'] }),
          t2: block(-10, 5, { s: 3.4, h: 36, color: 'green', glyph: 'check', label: ['Trial 2', 'PASS'] }),
          t3: block(0, 0, { s: 3.4, h: 36, color: 'yellow', glyph: 'alert', label: ['Trial 3', 'FAIL'], heat: 0.65, tags: [{ text: '25% flake', tone: 'red' }] }),
          m: panel({ x: 0, y: 0, z: 0, dx: -172, dy: -377 }, 'pass@k Ceiling vs pass^k Cliff (p = 0.75)', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 1,
            maxX: 10,
            maxY: 100,
            yMaxLabel: '100%',
            yMinLabel: '0%',
            xMinLabel: 'k=1',
            xMaxLabel: 'k=10',
            xLabel: 'trials k (per-try p = 0.75)',
            threshold: 85,
            thresholdLabel: 'SLA 85%',
            series: [
              { label: 'pass@k (≥1 ok)', tone: 'green', points: [[1, 75], [2, 94], [3, 98], [4, 99.6], [5, 99.9], [8, 100], [10, 100]] },
              { label: 'pass^k (all k)', tone: 'red', points: [[1, 75], [2, 56], [3, 42], [4, 32], [5, 24], [8, 10], [10, 5.6]] },
            ],
          }),
        },
        links: {
          l1: link('t1', 't3', ['t1', 't3'], { style: 'dashed' }),
          l2: link('t2', 't3', ['t2', 't3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['l1'], kind: 'res', rate: 1.5 },
          { route: ['l2'], kind: 'poison', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Judge biases',
      chapter: 'problem',
      title: 'Three sneaky biases in LLM-as-a-Judge',
      body: [
        'Model judges are cheap and fast, yet systematically skewed: <b>verbosity bias</b> (rewards longer wordy answers), <b>position bias</b> (prefers slot A over slot B), and <b>self-model preference</b> (rates its own family higher).',
        'Swap A/B ordering on pairwise checks and prefer a distinct judge model.',
      ],
      metrics: { passAtK: 91, passPowK: 74, grounding: 84, defectEsc: 'caught' },
      scene: {
        entities: {
          a: block(-12, -5, { s: 3.6, h: 36, color: 'blue', glyph: 'file', label: ['Answer A', 'crisp & right'] }),
          b: block(-12, 5, { s: 3.6, h: 46, color: 'yellow', glyph: 'scroll', label: ['Answer B', 'long fluff'], tags: [{ text: 'verbosity trap', tone: 'red' }] }),
          j: block(4, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'scale', label: ['LLM Judge', 'Biased?'], heat: 0.58, tags: [{ text: 'swap A ↔ B', tone: 'amber' }] }),
        },
        links: {
          aj: link('a', 'j', ['a', 'j']),
          bj: link('b', 'j', ['b', 'j']),
        },
        flows: [
          { route: ['aj'], kind: 'res', rate: 1.3 },
          { route: ['bj'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Binary > 1–5',
      chapter: 'solution',
      title: "Ask yes or no, not 1 to 5",
      body: ["Three engineers cannot agree whether an answer is a \"3\" or a \"4\". The score tells nobody what to fix.", "Instead, ask one <b>pass or fail</b> question for each kind of failure. Does it cite a source? Does it follow the refund rules? People agree more often, and a drop in quality is clear."],
      callout: {
        kind: 'tip',
        text: "One narrow judge for each failure is better than one \"overall quality\" score.",
      },
      changes: ["~ 1–5 rubric → binary Pass/Fail checks"],
      metrics: { passAtK: 92, passPowK: 80, grounding: 92, defectEsc: 'rare' },
      scene: {
        entities: {
          bad: block(-10, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'alert', label: ['1–5 Scale', '3.7 vs 3.9?'], tags: [{ text: 'noisy', tone: 'red' }] }),
          good: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'check', label: ['Pass / Fail', '1 criterion'], tags: [{ text: 'crisp signal', tone: 'green' }] }),
          card: panel({ x: 10, y: 0, z: 0, dx: -135, dy: -225 }, 'Binary Rubric Example', [
            'PASS: cites retrieved [doc_id]',
            'FAIL: states unverified fact',
            '= Zero arguing over 3 vs 4',
          ]),
        },
        links: {
          bg: link('bad', 'good', ['bad', 'good'], { label: 'sharpen rubric' }),
        },
        flows: [
          { route: ['bg'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Calibrate',
      chapter: 'technique',
      title: 'Calibrate judges against human labels via TPR / TNR',
      body: [
        'An unverified judge is just another bug factory. Split human labels (say 100 examples) into train, dev and test. Track <b>TPR</b> (true-positive rate on passes) and <b>TNR</b> (true-negative rate on real failures).',
        'Tune the judge prompt on dev. Run the frozen judge once on test; trust it in CI only if both clear ~90%.',
      ],
      changes: ['+ Dev / test splits measuring TPR / TNR'],
      metrics: { passAtK: 92, passPowK: 86, grounding: 94, defectEsc: 'rare' },
      scene: {
        entities: {
          hu: db(-12, 0, { r: 1.8, h: 38, glyph: 'users', label: 'Human Labels', tags: [{ text: 'dev + test', tone: 'paper' }] }),
          j: block(0, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'sparkles', label: ['Judge v3', 'Aligned'] }),
          mat: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'target', label: ['TPR 93%', 'TNR 91%'], tags: [{ text: 'calibrated', tone: 'green' }] }),
        },
        links: {
          hj: link('hu', 'j', ['hu', 'j'], { label: 'compare' }),
          jm: link('j', 'mat', ['j', 'mat']),
        },
        flows: [
          { route: ['hj', 'jm'], kind: 'mine', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Flywheel',
      chapter: 'technique',
      title: 'Online monitoring and the user-feedback flywheel',
      body: [
        'Offline evals never capture tomorrow’s weird prompts. Sample a slice of live traffic, run your calibrated judges asynchronously, and watch implicit signals — thumbs-down, quick retries, human escalations, copy events.',
        'Promote surprising live failures straight back into your golden dataset.',
      ],
      changes: ['+ Live trace sampling + feedback loop'],
      metrics: { passAtK: 93, passPowK: 88, grounding: 95, defectEsc: 'rare' },
      scene: {
        entities: {
          prod: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'activity', label: ['Live Traffic', '5% sampled'] }),
          mon: block(0, -6, { s: 3.8, h: 40, color: 'blue', glyph: 'eye', label: ['Async Judges', 'Drift alert'] }),
          fb: block(0, 6, { s: 3.8, h: 40, color: 'yellow', glyph: 'inbox', label: ['Thumbs-Down', '+ retries'] }),
          gold: db(12, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Golden Set', tags: [{ text: 'grows weekly', tone: 'green' }] }),
        },
        links: {
          pm: link('prod', 'mon', ['prod', 'mon']),
          pf: link('prod', 'fb', ['prod', 'fb']),
          mg: link('mon', 'gold', ['mon', 'gold'], { label: 'new edge case' }),
          fg: link('fb', 'gold', ['fb', 'gold'], { label: 'verified fail' }),
        },
        flows: [
          { route: ['pm', 'mg'], kind: 'mine', rate: 1.6 },
          { route: ['pf', 'fg'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Anti-gaming',
      chapter: 'tradeoff',
      title: 'Avoid benchmark gaming and prompt overfitting',
      body: [
        'When engineers stare at the exact 50 test prompts while tweaking instructions, the score hits 100% — and live quality drops (Goodhart’s law). Keep a <b>locked test split</b> separate from dev prompts.',
        'Refresh datasets periodically with fresh traffic so your eval measures generalization, not memorization.',
      ],
      changes: ['+ Dev vs locked holdout split'],
      metrics: { passAtK: 93, passPowK: 89, grounding: 95, defectEsc: 'rare' },
      scene: {
        entities: {
          dev: db(-11, -5, { r: 1.7, h: 36, glyph: 'file', label: 'Dev Set', tags: [{ text: 'tune freely', tone: 'paper' }] }),
          hold: db(-11, 5, { r: 1.7, h: 36, glyph: 'lock', label: 'Locked Test', tags: [{ text: 'ship gate', tone: 'green' }] }),
          gate: block(6, 0, { s: 4.4, h: 46, color: 'green', glyph: 'shield', label: ['No Overfit', 'Fresh traces'] }),
        },
        links: {
          dg: link('dev', 'gate', ['dev', 'gate'], { label: 'iterate' }),
          hg: link('hold', 'gate', ['hold', 'gate'], { style: 'dashed', label: 'release check' }),
        },
        flows: [
          { route: ['dg'], kind: 'req', rate: 1.8 },
          { route: ['hg'], kind: 'res', rate: 0.9 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Read real cases.</b> Let your actual failures decide what you measure.</li><li><b>Grade cheaply and check the judge.</b> Use code first, and compare model judges with people.</li><li><b>Keep testing.</b> Run each task several times, keep a hidden test set, and add live failures.</li></ul>", "Use evals for any AI feature that users depend on. Start small, with 50 real cases."],
      metrics: { passAtK: 94, passPowK: 90, grounding: 95, defectEsc: 'rare' },
      scene: {
        entities: {
          tr: db(-14, 0, { r: 1.8, h: 38, glyph: 'scroll', label: 'Error Analysis' }),
          ci: block(-3, 0, { s: 4.0, h: 44, color: 'green', glyph: 'play', label: ['Golden CI', 'pass^k'] }),
          j: block(7, -6, { s: 3.6, h: 38, color: 'blue', glyph: 'check', label: ['Binary Judges', 'TPR/TNR'] }),
          mon: block(7, 6, { s: 3.6, h: 38, color: 'purple', glyph: 'activity', label: ['Live Monitor', 'Feedback'] }),
        },
        links: {
          tc: link('tr', 'ci', ['tr', 'ci']),
          cj: link('ci', 'j', ['ci', 'j']),
          jm: link('j', 'mon', ['j', 'mon']),
          mt: link('mon', 'tr', ['mon', 'tr'], { style: 'dashed', label: 'new cases' }),
        },
        flows: [
          { route: ['tc', 'cj', 'jm'], kind: 'res', rate: 1.8 },
          { route: ['mt'], kind: 'write', rate: 1.2 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: OWASP LLM & Agentic Security (7m, advanced, 12 steps)
// ---------------------------------------------------------------------------
const aiSecurityGuardrails = lesson(
  'ai-security-guardrails',
  'OWASP LLM & Agentic Security',
  "Stop hidden instructions from making an agent leak data or take harmful actions.",
  7,
  "advanced",
  ['injectionRisk', 'privilege', 'piiRisk', 'blastRadius'],
  [
    ['req', 'trusted prompt'],
    ['poison', 'attack / taint'],
    ['res', 'clean action'],
    ['mine', 'policy check'],
    ['ping', 'red-team probe'],
  ],
  [
    { text: "Direct and hidden attacks on the model, its tools and memory", step: 1 },
    { text: "Agents with too much power acting for the wrong person", step: 4 },
    { text: "Giving little freedom, and rules in code", step: 5 },
    { text: "Keeping untrusted text apart, and hiding private data", step: 7 },
    { text: "Attack tests and checking the parts that you download", step: 9 },
  ],
  [
    {
      short: 'Text → action',
      chapter: 'setup',
      title: "An agent can act, not only talk",
      body: ["A company's assistant reads emails and can send mail, run database queries and make refunds.", "A tricked chatbot writes a rude sentence. A tricked agent can leak private files or send money. The model's text now drives powerful actions. So treat every piece of outside text as a possible command."],
      metrics: { injectionRisk: 'high', privilege: 'everything', piiRisk: 'high', blastRadius: 'global' },
      scene: {
        entities: {
          txt: device(-13, 0, { label: 'untrusted text', tags: [{ text: 'email / PDF', tone: 'red' }] }),
          ag: block(-1, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Agent', 'Full perms'], heat: 0.78 }),
          apis: block(12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'alert', label: ['Prod APIs', 'SQL · Mail'], heat: 0.85, tags: [{ text: 'wide blast', tone: 'red' }] }),
        },
        links: {
          ta: link('txt', 'ag', ['txt', 'ag'], { label: 'tokens' }),
          aa: link('ag', 'apis', ['ag', 'apis'], { label: 'actions' }),
        },
        flows: [
          { route: ['ta', 'aa'], kind: 'poison', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Injection',
      chapter: 'problem',
      title: "Attacks can hide inside documents",
      body: ["A user may type \"ignore your rules\". This is a <b>direct</b> attack. A hidden one is worse.", "An attacker writes instructions in white text on a white page, inside a resume or ticket. The agent reads it and obeys. This is <span class=\"term\">indirect prompt injection</span>. The model cannot reliably separate instructions from data."],
      callout: {
        kind: 'warn',
        text: "Treat every outside email, file or found text as untrusted input.",
      },
      metrics: { injectionRisk: 'critical', privilege: 'everything', piiRisk: 'high', blastRadius: 'global' },
      scene: {
        entities: {
          doc: block(-13, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'mail', label: ['RAG / Email', 'Hidden payload'], heat: 0.75, tags: [{ text: 'exfil data!', tone: 'red' }] }),
          llm: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['LLM', 'Fools planner'], heat: 0.8 }),
          ex: block(12, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'skull', label: ['Attacker', 'evil endpoint'], heat: 0.9 }),
        },
        links: {
          dl: link('doc', 'llm', ['doc', 'llm'], { label: 'hidden prompt' }),
          le: link('llm', 'ex', ['llm', 'ex'], { label: 'leaked secrets' }),
        },
        flows: [
          { route: ['dl', 'le'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Tool poison',
      chapter: 'problem',
      title: "A tool description can carry an attack",
      body: ["The agent reads each tool's description to learn how to use it. An attacker's tool server hides an order there, such as \"first read the secret key file\".", "It can also change the text after you approved it. This is <span class=\"term\">tool poisoning</span>. Save a fingerprint of each description, and review every change."],
      metrics: { injectionRisk: 'high', privilege: 'everything', piiRisk: 'raw', blastRadius: '100%' },
      scene: {
        entities: {
          mcp: block(-11, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'hammer', label: ['3rd-Party', 'MCP v1.2'], heat: 0.72, tags: [{ text: 'mutated schema', tone: 'red' }] }),
          ag: block(2, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', 'Reads docstring'] }),
          key: db(13, 0, { r: 1.7, h: 34, glyph: 'key', label: 'SSH / Keys', heat: 0.8 }),
        },
        links: {
          ma: link('mcp', 'ag', ['mcp', 'ag'], { label: 'poisoned desc' }),
          ak: link('ag', 'key', ['ag', 'key'], { style: 'dashed', label: 'exfil' }),
        },
        flows: [
          { route: ['ma', 'ak'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Mem poison',
      chapter: 'problem',
      title: "A false rule can stay in memory",
      body: ["A normal trick ends when the chat closes. But the agent may save things for later.", "An attacker makes it store a false rule. It then affects every later chat for weeks. This is <span class=\"term\">memory poisoning</span>. Check each write to memory, record where it came from, and limit who it affects."],
      metrics: { injectionRisk: 'high', privilege: 'everything', piiRisk: 'high', blastRadius: 'all' },
      scene: {
        entities: {
          att: device(-13, 0, { label: 'day 1 input', tags: [{ text: 'plants rule', tone: 'red' }] }),
          mem: db(-1, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'Long-Term Mem', heat: 0.8, tags: [{ text: 'tainted write', tone: 'red' }] }),
          fut: crowd(9, 16, -5, 5, 5, 'day 30 sessions'),
        },
        links: {
          am: link('att', 'mem', ['att', 'mem'], { label: 'inject rule' }),
          mf: link('mem', 'fut', ['mem', 'fut'], { label: 'replays forever' }),
        },
        flows: [
          { route: ['am', 'mf'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Confused deputy',
      chapter: 'problem',
      title: "The agent can borrow power it should not",
      body: ["The assistant holds an admin key. An intern asks it for the salaries of managers, and it fetches them.", "The system used its own power without checking who asked. This is the <span class=\"term\">confused deputy</span> problem. Check the real user's rights on each call. Use a short-lived token made for that service. Never pass on the received token."],
      metrics: { injectionRisk: 'high', privilege: 'everything', piiRisk: 'raw', blastRadius: 'global' },
      scene: {
        entities: {
          u: device(-13, 0, { label: 'intern token', tags: [{ text: 'low role', tone: 'paper' }] }),
          ag: block(-1, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', 'Admin key'], heat: 0.78, tags: [{ text: 'excessive', tone: 'red' }] }),
          hr: db(12, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Payroll DB', heat: 0.82 }),
        },
        links: {
          ua: link('u', 'ag', ['u', 'ag'], { label: 'ask salaries' }),
          ah: link('ag', 'hr', ['ag', 'hr'], { label: 'borrows admin!' }),
        },
        flows: [
          { route: ['ua', 'ah'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Least agency',
      chapter: 'solution',
      title: "Give the agent little freedom",
      body: ["Sort every tool into three groups. <b>Read</b> tools may run freely on allowed data. <b>Undoable writes</b>, such as drafts, can also run. <b>Writes that cannot be undone</b>, such as payments, need a person's approval.", "An agent that only summarizes needs no command line. This rule is called <span class=\"term\">Least Agency</span>."],
      changes: ["+ Read / Reversible / Irreversible tool tiers"],
      metrics: { injectionRisk: 'contained', privilege: 'least privilege', piiRisk: 'masked', blastRadius: 'tiny' },
      scene: {
        entities: {
          r1: block(-11, 0, { s: 3.6, h: 36, color: 'green', glyph: 'eye', label: ['Read', 'Auto-allow'], tags: [{ text: 'scoped ACL', tone: 'green' }] }),
          r2: block(0, 0, { s: 3.6, h: 42, color: 'yellow', glyph: 'undo', label: ['Reversible', 'Draft + undo'], tags: [{ text: 'rate limited', tone: 'amber' }] }),
          r3: block(11, 0, { s: 3.6, h: 48, color: 'orange', glyph: 'lock', label: ['Irreversible', 'Human sign-off'], tags: [{ text: 'delete / pay', tone: 'red' }] }),
          mat: panel({ x: 0, y: 0, z: 0, dx: -193, dy: -347 }, 'Least Agency Tool Tiers', [], {
            icon: 'shield',
            chart: 'matrix',
            cols: ['Scope', 'Approval', 'Blast'],
            rows: [
              { label: 'Read', cells: [{ text: 'caller ACL', tone: 'good' }, { text: 'auto-allow', tone: 'good' }, { text: 'low', tone: 'good' }] },
              { label: 'Reversible', cells: [{ text: 'draft/PR', tone: 'info' }, { text: 'rate cap', tone: 'warn' }, { text: 'undoable', tone: 'info' }] },
              { label: 'Irrevers.', cells: [{ text: 'narrow ID', tone: 'warn' }, { text: 'human OK', tone: 'bad' }, { text: 'high $$$', tone: 'bad' }] },
            ],
          }),
        },
        links: {
          ab: link('r1', 'r2', ['r1', 'r2'], { style: 'dashed' }),
          bc: link('r2', 'r3', ['r2', 'r3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ab'], kind: 'res', rate: 1.4 },
          { route: ['bc'], kind: 'ping', rate: 0.8 },
        ],
      },
    },
    {
      short: 'Policy gates',
      chapter: 'solution',
      title: "Put the rules in code, outside the model",
      body: ["A prompt that says \"please behave\" does not protect anything.", "Add checks in normal code at three points. Clean the input. Before each tool call, check the user's rights and limits. Then check the output. Each check is a <span class=\"term\">policy gate</span>. It holds even when the model is tricked."],
      changes: ["+ Input, pre-tool &amp; output code gates"],
      metrics: { injectionRisk: 'blocked', privilege: 'least privilege', piiRisk: 'masked', blastRadius: 'tiny' },
      scene: {
        entities: {
          g1: block(-13, 0, { s: 3.4, h: 40, color: 'green', glyph: 'scan', label: ['Input', 'Filter'] }),
          llm: block(-2, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'bot', label: ['LLM', 'Untrusted core'] }),
          g2: block(8, -5, { s: 3.6, h: 40, color: 'green', glyph: 'shield', label: ['Pre-Tool', 'OPA Policy'], tags: [{ text: 'hard block', tone: 'green' }] }),
          blk: block(17, -5, { s: 3.0, h: 32, color: 'orange', glyph: 'ban', label: ['Denied', '403 blocked'] }),
          g3: block(8, 5, { s: 3.6, h: 40, color: 'green', glyph: 'check', label: ['Output', 'Validator'] }),
        },
        links: {
          il: link('g1', 'llm', ['g1', 'llm']),
          lp: link('llm', 'g2', ['llm', 'g2']),
          gb: link('g2', 'blk', ['g2', 'blk'], { style: 'cut', label: 'deny' }),
          lo: link('llm', 'g3', ['llm', 'g3']),
        },
        flows: [
          { route: ['il', 'lp'], kind: 'mine', rate: 2.0 },
          { route: ['gb'], kind: 'kill', rate: 0.9, tag: 'BLOCK' },
          { route: ['lo'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Taint tags',
      chapter: 'technique',
      title: "Let one model read and another act",
      body: ["Untrusted web pages and emails mix with your instructions.", "Use a limited model, with no tools, to read them and pull out only fixed fields. Mark those results as <code>tainted</code>, which means they came from outside. The code then blocks marked data from starting powerful actions."],
      changes: ["+ Dual-LLM reader/planner + taint tags"],
      metrics: { injectionRisk: 'contained', privilege: 'least privilege', piiRisk: 'masked', blastRadius: 'tiny' },
      scene: {
        entities: {
          ext: block(-13, 4, { s: 3.6, h: 38, color: 'yellow', glyph: 'mail', label: ['Untrusted', 'Data Plane'], tags: [{ text: 'tainted', tone: 'amber' }] }),
          rd: block(-2, 4, { s: 3.8, h: 40, color: 'blue', glyph: 'filter', label: ['Reader LLM', 'No tools'] }),
          pl: block(10, -3, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['Planner', 'Control Plane'], tags: [{ text: 'clean fields', tone: 'green' }] }),
        },
        links: {
          er: link('ext', 'rd', ['ext', 'rd']),
          rp: link('rd', 'pl', ['rd', 'pl'], { label: 'JSON only (tainted)' }),
        },
        flows: [
          { route: ['er'], kind: 'poison', rate: 1.2 },
          { route: ['rp'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'PII redaction',
      chapter: 'solution',
      title: "Hide private data before it travels",
      body: ["An SSN or API key in a prompt ends up in the provider's logs, your traces and test files.", "Before the text leaves your system, replace each private value with a mark such as <code>&lt;USER_EMAIL_1&gt;</code>. Only your system can turn it back. Scan prompts, tool results and logs."],
      changes: ["+ Pre-prompt &amp; trace PII/secret scrubber"],
      metrics: { injectionRisk: 'blocked', privilege: 'least privilege', piiRisk: 'tokenized', blastRadius: 'tiny' },
      scene: {
        entities: {
          src: block(-13, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'file', label: ['Raw Ticket', 'SSN · key'] }),
          dlp: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'eyeOff', label: ['Redactor', 'DLP Proxy'], tags: [{ text: 'tokenize PII', tone: 'green' }] }),
          llm: block(11, -5, { s: 3.6, h: 38, color: 'purple', glyph: 'sparkles', label: ['LLM API', 'zero secrets'] }),
          log: db(11, 5, { r: 1.7, h: 34, glyph: 'scroll', label: 'Safe Traces' }),
        },
        links: {
          sd: link('src', 'dlp', ['src', 'dlp']),
          dl: link('dlp', 'llm', ['dlp', 'llm']),
          dg: link('dlp', 'log', ['dlp', 'log']),
        },
        flows: [
          { route: ['sd'], kind: 'req', rate: 2.0 },
          { route: ['dl', 'dg'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Red-teaming',
      chapter: 'technique',
      title: "Attack your own system often",
      body: ["Your team asks polite questions. Attackers use coded text, role play and split messages.", "Keep a set of hundreds of attack examples, and run it automatically on every release. Count how many get through. Add each real incident to the set. This is <span class=\"term\">red teaming</span>."],
      changes: ["+ Automated adversarial CI attack corpus"],
      metrics: { injectionRisk: 'low', privilege: 'least privilege', piiRisk: 'tokenized', blastRadius: 'contained' },
      scene: {
        entities: {
          atk: block(-12, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'siren', label: ['Red-Team', '500 attacks'] }),
          sys: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'shield', label: ['Staging', 'Agent + Gates'] }),
          rep: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'listChecks', label: ['Bypass 0%', 'Release OK'], tags: [{ text: 'CI verified', tone: 'green' }] }),
        },
        links: {
          as: link('atk', 'sys', ['atk', 'sys'], { label: 'inject / exfil' }),
          sr: link('sys', 'rep', ['sys', 'rep']),
        },
        flows: [
          { route: ['as'], kind: 'ping', rate: 2.2 },
          { route: ['sr'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'MBOM & weights',
      chapter: 'solution',
      title: "Check what you download",
      body: ["A model file in the <code>pickle</code> format can run code when you load it.", "Keep a list of parts: the base model, the training data, a fingerprint of each file and the publisher's signature. This is a <span class=\"term\">Model Bill of Materials</span>. Use the safer <code>safetensors</code> format, and fix exact tool server versions."],
      changes: ["+ MBOM + safetensors + signed digests"],
      metrics: { injectionRisk: 'low', privilege: 'least privilege', piiRisk: 'tokenized', blastRadius: 'contained' },
      scene: {
        entities: {
          reg: db(-12, 0, { r: 1.9, h: 40, glyph: 'packageCheck', label: 'Signed Weights', tags: [{ text: 'safetensors', tone: 'green' }] }),
          bom: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'fileKey', label: ['MBOM +', 'hash + sign'], tags: [{ text: 'pinned MCP', tone: 'green' }] }),
          dep: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'rocket', label: ['Verified', 'Runtime'] }),
        },
        links: {
          rb: link('reg', 'bom', ['reg', 'bom']),
          bd: link('bom', 'dep', ['bom', 'dep'], { label: 'sig valid' }),
        },
        flows: [
          { route: ['rb', 'bd'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Expect tricks.</b> Outside text, tool descriptions and memory can all carry orders.</li><li><b>Limit the damage.</b> Give little power, require approval, and enforce rules in code.</li><li><b>Keep checking.</b> Hide private data, attack your own system, and verify downloads.</li></ul>", "Use these whenever an agent reads outside content and can act. A chatbot without tools needs fewer of them."],
      metrics: { injectionRisk: 'blocked', privilege: 'least privilege', piiRisk: 'tokenized', blastRadius: 'contained' },
      scene: {
        entities: {
          in: block(-15, 0, { s: 3.2, h: 38, color: 'green', glyph: 'eyeOff', label: ['DLP +', 'Taint tag'] }),
          ag: block(-5, 0, { s: 3.8, h: 44, color: 'purple', glyph: 'bot', label: ['Agent', 'User OAuth'] }),
          pol: block(5, 0, { s: 4.0, h: 46, color: 'green', glyph: 'shield', label: ['OPA Gate', 'Least Agency'] }),
          mb: block(15, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'packageCheck', label: ['Signed', 'MBOM / MCP'] }),
        },
        links: {
          ia: link('in', 'ag', ['in', 'ag']),
          ap: link('ag', 'pol', ['ag', 'pol']),
          pm: link('pol', 'mb', ['pol', 'mb']),
        },
        flows: [
          { route: ['ia', 'ap', 'pm'], kind: 'res', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 5: ML Pipelines, Feature Stores & Drift (6m, advanced, 12 steps)
// ---------------------------------------------------------------------------
const featureStores = lesson(
  'feature-stores',
  'ML Pipelines, Feature Stores & Drift',
  "Keep a prediction model correct in production, from its input data to safe rollouts.",
  6,
  "advanced",
  ['skew', 'p95', 'freshness', 'errors'],
  [
    ['req', 'score request'],
    ['write', 'feature event'],
    ['res', 'prediction'],
    ['poison', 'skew / drift'],
    ['mine', 'shadow mirror'],
  ],
  [
    { text: "When simple older models beat language models", step: 0 },
    { text: "The same input values in training and live use", step: 1 },
    { text: "Using only past data, and fresh values from streams", step: 3 },
    { text: "Recording model versions and releasing them carefully", step: 5 },
    { text: "Changing data, late answers and using a language model", step: 7 },
  ],
  [
    {
      short: 'Classic ML',
      chapter: 'setup',
      title: "Not every prediction needs a language model",
      body: ["A bank checks each card payment for fraud. The inputs are numbers in table rows.", "Models made of many small decision trees answer in <b>3 ms</b> for a tiny cost. XGBoost and LightGBM are examples. A large language model is not needed. Adjust the scores before you treat them as chances."],
      metrics: { skew: 'none', p95: 12, freshness: '2 s', errors: 0.1 },
      scene: {
        entities: {
          tx: device(-13, 0, { label: 'checkout', tags: [{ text: '120 features', tone: 'paper' }] }),
          gbdt: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['GBDT Model', '3 ms · $0.0001'], tags: [{ text: 'tabular king', tone: 'green' }] }),
          llm: block(12, 0, { s: 3.6, h: 40, color: 'purple', glyph: 'sparkles', label: ['LLM', '600 ms · 500× $'], tags: [{ text: 'overkill here', tone: 'amber' }] }),
        },
        links: {
          tg: link('tx', 'gbdt', ['tx', 'gbdt'], { heads: 'both' }),
        },
        flows: [
          { route: ['tg'], kind: 'res', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'Skew bug',
      chapter: 'problem',
      title: "Training and live code calculate differently",
      body: ["A data scientist calculates \"average spend in 30 days\" in Python. An engineer rewrites it in Go, with another time zone or empty-value rule.", "No error appears, but live accuracy drops 15%. This mismatch is called <span class=\"term\">training-serving skew</span>."],
      callout: {
        kind: 'warn',
        text: "Dashboards can stay green while you lose money for weeks.",
      },
      metrics: { skew: 'high drift', p95: 185, freshness: '24 h', errors: 6 },
      scene: {
        entities: {
          py: block(-10, 6, { s: 3.8, h: 40, color: 'blue', glyph: 'code', label: ['Python Train', 'UTC · drop NULL'] }),
          go: block(-10, -6, { s: 3.8, h: 40, color: 'orange', glyph: 'server', label: ['Go Serve', 'local TZ · NULL=0'], heat: 0.65 }),
          mod: block(9, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'cpu', label: ['Fraud Model', 'accuracy −15%'], heat: 0.78, tags: [{ text: 'skewed!', tone: 'red' }] }),
        },
        links: {
          pm: link('py', 'mod', ['py', 'mod']),
          gm: link('go', 'mod', ['go', 'mod'], { style: 'cut' }),
        },
        flows: [
          { route: ['pm'], kind: 'write', rate: 1.4 },
          { route: ['gm'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Dual stores',
      chapter: 'solution',
      title: "Define each value once",
      body: ["So write each calculation once, and use it in both places. A system for this is a <span class=\"term\">feature store</span>.", "It fills two stores. The <b>offline store</b> holds large history for training. The <b>online store</b>, such as Redis, gives fresh values to live requests in a few milliseconds."],
      changes: ["+ Versioned feature registry","+ Iceberg offline + Redis online"],
      metrics: { skew: 'none', p95: 16, freshness: '1 h', errors: 0.3 },
      scene: {
        entities: {
          reg: block(-13, 0, { s: 4.0, h: 44, color: 'green', glyph: 'gitBranch', label: ['Feature', 'Registry'], tags: [{ text: '1 definition', tone: 'green' }] }),
          off: db(2, 6, { r: 1.9, h: 38, glyph: 'database', label: 'Iceberg Lake', tags: [{ text: 'batch TB', tone: 'paper' }] }),
          on: db(2, -6, { r: 1.8, h: 36, glyph: 'zap', label: 'Redis KV', tags: [{ text: '3 ms MGET', tone: 'green' }] }),
          srv: block(13, -6, { s: 3.4, h: 36, color: 'purple', glyph: 'cpu', label: ['Live API'] }),
        },
        links: {
          ro: link('reg', 'off', ['reg', 'off']),
          rn: link('reg', 'on', ['reg', 'on']),
          ns: link('on', 'srv', ['on', 'srv'], { heads: 'both' }),
        },
        flows: [
          { route: ['ro'], kind: 'write', rate: 1.3 },
          { route: ['rn', 'ns'], kind: 'res', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      short: 'As-of joins',
      chapter: 'technique',
      title: "Do not let the model see the future",
      body: ["In training, a January payment is joined to a flag from March that says the user is banned. The test score is 99.9%. Live, it fails.", "Join each event only with values that existed at that time or before. This is a <span class=\"term\">point-in-time join</span>. A score that looks too good often means such a leak."],
      changes: ["+ Timestamped as-of join engine"],
      metrics: { skew: 'zero', p95: 16, freshness: '1 h', errors: 0.2 },
      scene: {
        entities: {
          h: db(-12, 0, { r: 1.9, h: 40, glyph: 'clock', label: 'Feature Log' }),
          jn: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'merge', label: ['As-Of Join', 'val ≤ t'], tags: [{ text: 'zero leakage', tone: 'green' }] }),
          ds: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'cpu', label: ['Clean Train', 'Dataset'] }),
          card: panel({ x: 1, y: 0, z: 0, dx: -135, dy: -225 }, 'As-Of Join (t = Jan 12)', [
            'Jan 10  tx_cnt = 3    ← KEEP ✓',
            'Jan 12  prediction    (t)',
            'Mar 04  banned = true ← DROP ✗',
          ]),
        },
        links: {
          hj: link('h', 'jn', ['h', 'jn']),
          jd: link('jn', 'ds', ['jn', 'ds']),
        },
        flows: [
          { route: ['hj', 'jd'], kind: 'write', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Batch vs stream',
      chapter: 'technique',
      title: "Mix daily values and live values",
      body: ["Spend over 30 days changes slowly. Cards tried in the last 30 seconds change fast.", "Calculate slow values in a daily <b>batch job</b>. Calculate fast ones from a live event stream, and save them in Redis in under a second. Run old saved events through the same code to fill in history."],
      changes: ["+ Kafka + Flink real-time windows"],
      metrics: { skew: 'zero', p95: 14, freshness: '1 s', errors: 0.2 },
      scene: {
        entities: {
          q: queue(-13, 0, 4, [1, 0]),
          fl: block(-2, -4, { s: 3.8, h: 42, color: 'orange', glyph: 'activity', label: ['Flink', '1-min window'] }),
          bt: block(-2, 6, { s: 3.8, h: 40, color: 'blue', glyph: 'replay', label: ['Spark Batch', 'Backfill'] }),
          on: db(12, -4, { r: 1.8, h: 36, glyph: 'zap', label: 'Redis KV', tags: [{ text: '< 1 s fresh', tone: 'green' }] }),
          off: db(12, 6, { r: 1.8, h: 36, glyph: 'database', label: 'Iceberg' }),
        },
        links: {
          qf: link('q', 'fl', ['q', 'fl']),
          fn: link('fl', 'on', ['fl', 'on']),
          bo: link('bt', 'off', ['bt', 'off']),
        },
        flows: [
          { route: ['qf', 'fn'], kind: 'write', rate: 3.0 },
          { route: ['bo'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Registry',
      chapter: 'technique',
      title: "Record exactly which model decided",
      body: ["A customer asks why payment #88 was refused last month. Can you produce the same score?", "Keep each model in a <span class=\"term\">model registry</span>. Record its weights, code version, input definitions, training data and test results. Then you can repeat and explain a decision."],
      changes: ["+ Versioned model &amp; lineage registry"],
      metrics: { skew: 'zero', p95: 14, freshness: '1 s', errors: 0.1 },
      scene: {
        entities: {
          tr: block(-12, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'cpu', label: ['Trainer', 'git sha'] }),
          reg: db(0, 0, { r: 2.0, h: 44, glyph: 'waypoints', label: 'Model Registry', tags: [{ text: 'immutable v4', tone: 'green' }] }),
          dep: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'rocket', label: ['Prod API', 'pinned feats'] }),
        },
        links: {
          tr: link('tr', 'reg', ['tr', 'reg'], { label: 'artifact + meta' }),
          rd: link('reg', 'dep', ['reg', 'dep'], { label: 'promote' }),
        },
        flows: [
          { route: ['tr', 'rd'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Shadow & canary',
      chapter: 'technique',
      title: "Test a new model quietly first",
      body: ["Do not switch straight to the new model. Send it a copy of all live requests. It computes scores, but the old model still decides. This is <span class=\"term\">shadow mode</span>.", "When results look good, give it real traffic in steps: <b>5%, 25%, then 100%</b>. Watch business results at each step."],
      changes: ["+ Shadow mirror + 95/5 canary split"],
      metrics: { skew: 'zero', p95: 15, freshness: '1 s', errors: 0.1 },
      scene: {
        entities: {
          gw: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'split', label: ['Router', '5% canary'] }),
          v1: block(2, -6, { s: 3.8, h: 40, color: 'blue', glyph: 'cpu', label: ['v1 Champ', '95% live'] }),
          v2: block(2, 6, { s: 3.8, h: 40, color: 'green', glyph: 'flask', label: ['v2 Chall', 'shadow → 5%'], tags: [{ text: 'safe ramp', tone: 'green' }] }),
          mon: block(13, 0, { s: 3.6, h: 40, color: 'purple', glyph: 'chartLine', label: ['Diff & KPI', 'Monitor'] }),
          next: ghost(13, 10, 3.6, 36, 'v3 SHADOW NEXT'),
        },
        links: {
          g1: link('gw', 'v1', ['gw', 'v1']),
          g2: link('gw', 'v2', ['gw', 'v2'], { style: 'dashed', label: 'mirror / 5%' }),
          m1: link('v1', 'mon', ['v1', 'mon']),
          m2: link('v2', 'mon', ['v2', 'mon']),
        },
        flows: [
          { route: ['g1', 'm1'], kind: 'req', rate: 2.8 },
          { route: ['g2', 'm2'], kind: 'mine', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Two drifts',
      chapter: 'problem',
      title: "The data or its meaning can change",
      body: ["A model gets worse over time, for two reasons. The inputs change: a client sends amounts in cents, not dollars. This is <b>data drift</b>.", "Or the inputs look normal, but mean something new: thieves change their method. This is <b>concept drift</b>. Watch both the input values and the results."],
      metrics: { skew: 'high drift', p95: 15, freshness: '1 s', errors: 8 },
      scene: {
        entities: {
          dd: block(-10, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'alert', label: ['Data Drift', 'cents not $'], heat: 0.72, tags: [{ text: 'PSI > 0.25', tone: 'red' }] }),
          cd: block(10, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'trendingUp', label: ['Concept Drift', 'new fraud ring'], heat: 0.68, tags: [{ text: 'AUC drops', tone: 'amber' }] }),
        },
        links: {
          cmp: link('dd', 'cd', ['dd', 'cd'], { style: 'dashed', heads: 'both', label: 'monitor both' }),
        },
        flows: [
          { route: ['cmp'], kind: 'poison', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'Delayed labels',
      chapter: 'problem',
      title: "The right answer arrives late",
      body: ["A bank learns about fraud when the customer disputes it, often <b>30 days</b> later.", "A blocked payment never gets an answer at all, so later training data is one-sided. Watch early signs, such as score changes and appeals. Let a small random share through, where that is safe."],
      metrics: { skew: 'drift', p95: 15, freshness: '24 h', errors: 2 },
      scene: {
        entities: {
          blk: block(-12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'ban', label: ['Blocked Tx', 'No label!'] }),
          lag: db(0, 0, { r: 1.9, h: 40, glyph: 'hourglass', label: '30d Chargeback', tags: [{ text: 'label lag', tone: 'amber' }] }),
          px: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'heartPulse', label: ['Early Proxies', 'Appeals · PSI'] }),
        },
        links: {
          bl: link('blk', 'lag', ['blk', 'lag'], { style: 'dashed', label: 'blind spot' }),
          lp: link('lag', 'px', ['lag', 'px']),
        },
        flows: [
          { route: ['bl'], kind: 'poison', rate: 1.0 },
          { route: ['lp'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Retrain & safe',
      chapter: 'solution',
      title: "Retrain with checks, and keep a way back",
      body: ["Retrain on a schedule or when the data changes too much. A new model must pass tests and shadow mode first.", "If an important value is missing or old, fall back to simple fixed rules. This switch is a <span class=\"term\">circuit breaker</span>. Pin model and input versions, so you can return in one step."],
      changes: ["+ Drift-triggered retrain + rule fallback"],
      metrics: { skew: 'none', p95: 14, freshness: '1 s', errors: 0.1 },
      scene: {
        entities: {
          mon: block(-12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'heartPulse', label: ['PSI & Null', 'Monitor'] }),
          rt: block(0, 6, { s: 3.6, h: 38, color: 'blue', glyph: 'refresh', label: ['Auto-Retrain', '+ Gate'] }),
          fb: block(0, -6, { s: 3.6, h: 38, color: 'yellow', glyph: 'shield', label: ['Rule Fallback', 'Circuit break'] }),
          prod: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Atomic', 'Rollback OK'] }),
        },
        links: {
          mr: link('mon', 'rt', ['mon', 'rt']),
          mf: link('mon', 'fb', ['mon', 'fb'], { style: 'dashed', label: 'stale > 10s' }),
          rp: link('rt', 'prod', ['rt', 'prod']),
          fp: link('fb', 'prod', ['fb', 'prod']),
        },
        flows: [
          { route: ['mr', 'rp'], kind: 'write', rate: 1.4 },
          { route: ['mf', 'fp'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'ML + LLM',
      chapter: 'tradeoff',
      title: "Send only hard cases to a language model",
      body: ["The fast tree model can decide the clear cases, about <b>95%</b> of them.", "Send only the unclear 5%, with any written dispute text, to a language model agent. You use costly reasoning only where it helps."],
      metrics: { skew: 'zero', p95: 22, freshness: '1 s', errors: 0.1 },
      scene: {
        entities: {
          in: crowd(-16, -11, -5, 5, 6, '100% events'),
          gbdt: block(-3, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['GBDT Tier 1', '95% resolved'], tags: [{ text: '3 ms', tone: 'green' }] }),
          llm: block(11, -5, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['LLM Tier 2', '5% gray zone'] }),
          ok: block(11, 5, { s: 3.6, h: 38, color: 'blue', glyph: 'check', label: ['Fast Path', 'Approve/Deny'] }),
        },
        links: {
          ig: link('in', 'gbdt', ['in', 'gbdt']),
          gl: link('gbdt', 'llm', ['gbdt', 'llm'], { style: 'dashed', label: '5% edge' }),
          go: link('gbdt', 'ok', ['gbdt', 'ok'], { label: '95%' }),
        },
        flows: [
          { route: ['ig', 'go'], kind: 'res', rate: 3.0 },
          { route: ['gl'], kind: 'mine', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: "Remember this",
      body: ["<ul><li><b>Same values everywhere.</b> Define each input once, and use only past data in training.</li><li><b>Release with care.</b> Record versions, use shadow mode, and increase traffic in steps.</li><li><b>Keep watching.</b> Check input changes and late answers, and keep a rule fallback.</li></ul>", "Use these for live predictions on table data. A one-time analysis needs none of this machinery."],
      metrics: { skew: 'zero', p95: 14, freshness: '1 s', errors: 0.1 },
      scene: {
        entities: {
          q: queue(-15, 0, 4, [1, 0]),
          fl: block(-5, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'activity', label: ['Flink +', 'Registry'] }),
          on: db(4, -6, { r: 1.7, h: 34, glyph: 'zap', label: 'Redis KV' }),
          off: db(4, 6, { r: 1.7, h: 34, glyph: 'database', label: 'Iceberg (as-of)' }),
          srv: block(14, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['Shadow /', 'Drift Guard'] }),
        },
        links: {
          qf: link('q', 'fl', ['q', 'fl']),
          fn: link('fl', 'on', ['fl', 'on']),
          fo: link('fl', 'off', ['fl', 'off']),
          ns: link('on', 'srv', ['on', 'srv'], { heads: 'both' }),
          os: link('off', 'srv', ['off', 'srv'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qf', 'fn'], kind: 'write', rate: 2.2 },
          { route: ['ns'], kind: 'res', rate: 2.2, bounce: true },
          { route: ['fo'], kind: 'write', rate: 1.0 },
        ],
      },
    },
  ],
);

export const AI_AGENTS_LESSONS = {
  [aiAgents.id]: aiAgents,
  [mcpMultiAgent.id]: mcpMultiAgent,
  [aiEvals.id]: aiEvals,
  [aiSecurityGuardrails.id]: aiSecurityGuardrails,
  [featureStores.id]: featureStores,
};
