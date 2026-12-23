import { block, db, crowd, device, zone, queue, ghost, panel, link, lesson } from './helpers.js';

// ===========================================================================
// Module 16: LLM Internals, Serving & Economics
// ===========================================================================

// ---------------------------------------------------------------------------
// Lesson 1: How LLMs Work: Tokens, Attention & Limits (12 steps)
// ---------------------------------------------------------------------------
const llmFundamentals = lesson(
  'llm-fundamentals',
  'How LLMs Work: Tokens, Attention & Limits',
  'From next-token prediction and BPE traps to self-attention, sampling, hallucinations, and test-time reasoning — the mental model every AI engineer needs.',
  6,
  'beginner',
  ['ttft', 'halluc', 'contextPct', 'costPer1k'],
  [
    ['req', 'input token'],
    ['res', 'predicted token'],
    ['mine', 'attention weight'],
    ['poison', 'hallucination'],
    ['heavy', 'reasoning pass'],
  ],
  [
    { text: 'Next-token prediction and BPE tokenization cost traps', step: 1 },
    { text: 'Embeddings, Q/K/V self-attention, and causal masking', step: 3 },
    { text: 'Context window limits, sampling, and why hallucinations occur', step: 7 },
    { text: 'Parametric vs external memory and test-time reasoning', step: 9 },
    { text: 'Designing API contracts around non-deterministic outputs', step: 10 },
  ],
  [
    {
      short: 'Next token',
      chapter: 'setup',
      title: 'An LLM is a conditional probability machine over tokens',
      body: [
        'Strip away the magic and a large language model does one job: given a sequence of <span class="term">tokens</span>, output a probability distribution over the next token in its vocabulary, pick one, append it, and repeat.',
        'Remarkably, compressing the internet enough to predict the next token well forces the network to learn grammar, code structure, and reasoning patterns.',
      ],
      metrics: { ttft: 180, halluc: 'low', contextPct: 12, costPer1k: '$0.30' },
      scene: {
        entities: {
          prompt: device(-13, 0, { label: 'prompt', tags: [{ text: '"The sky is"', tone: 'paper' }] }),
          model: block(0, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'sparkles', label: ['Transformer', 'Next Token'] }),
          dist: panel({ x: 0, y: 0, z: 0, dx: -110, dy: -225 }, 'Next-Token Odds', [
            '"blue"    68%',
            '"clear"   14%',
            '"gray"     9%',
            '# Sample 1 token → loop',
          ]),
          out: block(13, 0, { s: 3.8, h: 40, color: 'green', glyph: 'zap', label: ['Picked', '"blue"'], tags: [{ text: 'append + repeat', tone: 'green' }] }),
        },
        links: {
          pm: link('prompt', 'model', ['prompt', 'model'], { label: 'token IDs' }),
          mo: link('model', 'out', ['model', 'out'], { label: 'softmax' }),
        },
        flows: [
          { route: ['pm'], kind: 'req', rate: 2.2 },
          { route: ['mo'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'BPE tokens',
      chapter: 'problem',
      title: 'Models never see characters — BPE creates hidden cost traps',
      body: [
        '<span class="term">Byte-Pair Encoding (BPE)</span> splits text into frequent subword chunks. Common English words take one token, while rare identifiers, JSON syntax, multi-digit numbers, and non-English scripts shatter into 2–5× more tokens.',
        'That breaks naive math, slows letter counting, and quietly inflates both latency and API bills for global users.',
      ],
      callout: {
        kind: 'warn',
        text: 'A Hindi or Arabic prompt can consume 3–4× as many tokens — and cost 3–4× more — than equivalent English.',
      },
      metrics: { ttft: 310, halluc: 'medium', contextPct: 38, costPer1k: '$1.20' },
      scene: {
        entities: {
          en: device(-13, -5, { label: 'English', tags: [{ text: '1 word = 1 tok', tone: 'green' }] }),
          other: device(-13, 5, { label: 'Code / CJK', tags: [{ text: '3–5× tokens', tone: 'red' }] }),
          bpe: block(0, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'split', label: ['BPE', 'Tokenizer'], tags: [{ text: 'subword vocab', tone: 'amber' }] }),
          cost: block(13, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'dollar', label: ['Token', 'Meter'], tags: [{ text: '100k–200k IDs', tone: 'paper' }] }),
        },
        links: {
          eb: link('en', 'bpe', ['en', 'bpe']),
          ob: link('other', 'bpe', ['other', 'bpe']),
          bc: link('bpe', 'cost', ['bpe', 'cost'], { label: 'integer IDs' }),
        },
        flows: [
          { route: ['eb'], kind: 'req', rate: 1.4 },
          { route: ['ob'], kind: 'heavy', rate: 3.4 },
          { route: ['bc'], kind: 'req', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Embeddings',
      chapter: 'technique',
      title: 'Token IDs map into geometry where meaning is direction',
      body: [
        'Each integer token ID indexes a learned lookup table, returning a dense vector of thousands of floats called an <span class="term">embedding</span>. Inside that space, semantic similarity becomes geometric proximity measured by <b>cosine similarity</b>.',
        'Words used in similar contexts naturally cluster together, giving downstream layers a rich starting coordinate for every token.',
      ],
      metrics: { ttft: 190, halluc: 'low', contextPct: 18, costPer1k: '$0.30' },
      scene: {
        entities: {
          toks: device(-13, 0, { label: 'token IDs', tags: [{ text: '[4821, 912]', tone: 'paper' }] }),
          tbl: db(-1, 0, { r: 2.0, h: 44, glyph: 'layers', label: 'Embed Table', tags: [{ text: 'd = 4,096', tone: 'violet' }] }),
          space: block(12, 0, { s: 4.6, h: 48, color: 'blue', glyph: 'target', label: ['Cosine', 'Space'], tags: [{ text: 'refund ≈ credit', tone: 'green' }] }),
        },
        links: {
          tt: link('toks', 'tbl', ['toks', 'tbl']),
          ts: link('tbl', 'space', ['tbl', 'space'], { label: 'float vector' }),
        },
        flows: [
          { route: ['tt'], kind: 'req', rate: 2.2 },
          { route: ['ts'], kind: 'mine', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Attention',
      chapter: 'technique',
      title: 'Self-attention lets each token pull context via Q, K, and V',
      body: [
        'In every layer, each token projects three vectors: a <b>Query</b> (what I need), a <b>Key</b> (what I contain), and a <b>Value</b> (what I share). Dot-products between Q and K score relevance across earlier tokens.',
        'Softmax turns those scores into weights that blend the Value vectors — resolving pronouns like “it” across long sentences.',
      ],
      metrics: { ttft: 220, halluc: 'low', contextPct: 24, costPer1k: '$0.35' },
      scene: {
        entities: {
          q: block(-12, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'search', label: ['Query (Q)', 'asking'] }),
          k: block(-12, 5, { s: 3.6, h: 38, color: 'yellow', glyph: 'key', label: ['Key (K)', 'label'] }),
          score: block(0, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'sigma', label: ['Softmax', 'Q · Kᵀ / √d'], tags: [{ text: 'relevance', tone: 'violet' }] }),
          v: block(12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'merge', label: ['Blend V', 'new state'], tags: [{ text: 'context aware', tone: 'green' }] }),
        },
        links: {
          qs: link('q', 'score', ['q', 'score']),
          ks: link('k', 'score', ['k', 'score']),
          sv: link('score', 'v', ['score', 'v'], { label: 'weighted sum' }),
        },
        flows: [
          { route: ['qs', 'sv'], kind: 'mine', rate: 2.6 },
          { route: ['ks', 'sv'], kind: 'req', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Causal mask',
      chapter: 'technique',
      title: 'Causal masks block future peeks; positions tag order',
      body: [
        'During generation, token 7 cannot read token 8. A <span class="term">causal mask</span> sets upper-triangle attention scores to negative infinity so each position attends only to itself and earlier tokens.',
        'Because attention is otherwise order-blind, rotary encodings (<b>RoPE</b>) rotate Q and K vectors by position, though accuracy degrades past trained lengths.',
      ],
      metrics: { ttft: 230, halluc: 'low', contextPct: 30, costPer1k: '$0.35' },
      scene: {
        entities: {
          past: block(-12, 0, { s: 3.8, h: 40, color: 'green', glyph: 'listOrdered', label: ['Tokens 1..t', 'visible'], tags: [{ text: 'RoPE angle', tone: 'green' }] }),
          mask: block(0, 0, { s: 4.4, h: 48, color: 'slab', glyph: 'shield', label: ['Causal', 'Mask'], tags: [{ text: '−∞ future', tone: 'amber' }] }),
          future: block(12, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'eyeOff', label: ['Tokens t+1..', 'blocked'], tags: [{ text: 'masked out', tone: 'red' }] }),
        },
        links: {
          pm: link('past', 'mask', ['past', 'mask'], { label: 'attend' }),
          mf: link('mask', 'future', ['mask', 'future'], { style: 'dashed', label: 'zero weight' }),
        },
        flows: [
          { route: ['pm'], kind: 'mine', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Context cliff',
      chapter: 'problem',
      title: 'Advertised context window ≠ reliable effective memory',
      body: [
        'A model may accept 200k or 1M tokens without throwing an error, yet <span class="term">effective attention</span> weakens sharply as noise piles up. Facts buried in the middle of huge transcripts are missed far more often than lines near the start or end.',
        'Treat the context window like expensive RAM, not a dumping ground for entire repositories.',
      ],
      callout: {
        kind: 'insight',
        text: 'Doubling context size raises cost and latency while often lowering needle-in-a-haystack recall.',
      },
      metrics: { ttft: 1450, halluc: 'medium', contextPct: 92, costPer1k: '$6.40' },
      scene: {
        entities: {
          head: block(-12, 0, { s: 3.6, h: 42, color: 'green', glyph: 'check', label: ['Start', 'high recall'] }),
          mid: block(0, 0, { s: 4.8, h: 48, color: 'orange', glyph: 'alert', label: ['Middle 60%', 'fuzzy zone'], heat: 0.72, tags: [{ text: 'facts missed', tone: 'red' }] }),
          tail: block(12, 0, { s: 3.6, h: 42, color: 'green', glyph: 'check', label: ['End', 'high recall'] }),
          ctx: zone(-16, 16, -6, 6, '128K–1M TOKEN WINDOW'),
        },
        links: {
          hm: link('head', 'mid', ['head', 'mid']),
          mt: link('mid', 'tail', ['mid', 'tail']),
        },
        flows: [
          { route: ['hm', 'mt'], kind: 'req', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Sampling',
      chapter: 'technique',
      title: 'Temperature and top-p control randomness at decode time',
      body: [
        'Raw model outputs are logits. <b>Temperature</b> scales how sharp or flat those probabilities become: <code>0</code> picks the top token greedily, while higher values elevate surprising choices. Some newer hosted models do not let you set this.',
        '<b>Top-p (nucleus)</b> sampling trims the long tail to the smallest set of tokens summing to probability <i>p</i>, preventing bizarre low-odds words.',
      ],
      metrics: { ttft: 200, halluc: 'low', contextPct: 24, costPer1k: '$0.35' },
      scene: {
        entities: {
          logits: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'chart', label: ['Raw Logits', '128k vocab'] }),
          temp: block(0, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'gauge', label: ['Temp + Top-p', 'filter tail'], tags: [{ text: 'T=0 code · 0.7 prose', tone: 'amber' }] }),
          pick: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'sparkles', label: ['Sampled', 'Token'] }),
        },
        links: {
          lt: link('logits', 'temp', ['logits', 'temp']),
          tp: link('temp', 'pick', ['temp', 'pick']),
        },
        flows: [
          { route: ['lt'], kind: 'mine', rate: 2.4 },
          { route: ['tp'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Hallucination',
      chapter: 'problem',
      title: 'Hallucinations happen because plausibility beats truth',
      body: [
        'LLMs have no built-in truth table or “I don’t know” register. When an obscure question sits outside training density, next-token prediction still outputs the <b>most fluent-sounding continuation</b> — fake citations, invented flags, or confident math errors.',
        'Training rewards helpful-looking answers, so models guess smoothly instead of stopping unless explicitly grounded and evaluated.',
      ],
      metrics: { ttft: 220, halluc: 'high', contextPct: 25, costPer1k: '$0.40' },
      scene: {
        entities: {
          user: device(-13, 0, { label: 'user', tags: [{ text: 'obscure CVE?', tone: 'amber' }] }),
          llm: block(0, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'sparkles', label: ['LLM', 'Parametric'], heat: 0.75, tags: [{ text: 'fluent guess', tone: 'red' }] }),
          bad: block(13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'bug', label: ['Fake Citation', 'confident'], tags: [{ text: 'no DB lookup', tone: 'red' }] }),
        },
        links: {
          ul: link('user', 'llm', ['user', 'llm']),
          lb: link('llm', 'bad', ['llm', 'bad'], { label: 'plausible text' }),
        },
        flows: [
          { route: ['ul'], kind: 'req', rate: 2.0 },
          { route: ['lb'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Memory split',
      chapter: 'tradeoff',
      title: 'Separate frozen parametric knowledge from live external memory',
      body: [
        'Weights freeze at the <span class="term">knowledge cutoff</span> — great for language, coding idioms, and reasoning, terrible for yesterday’s stock price or private tickets. Editing weights to absorb daily facts is slow and brittle.',
        'Put stable skill in the weights and volatile, auditable truth in <b>external retrieval or tool calls</b> injected at inference time.',
      ],
      metrics: { ttft: 290, halluc: 'low', contextPct: 32, costPer1k: '$0.48' },
      scene: {
        entities: {
          llm: block(-10, -4, { s: 4.2, h: 46, color: 'purple', glyph: 'cpu', label: ['Weights', 'Frozen skill'], tags: [{ text: 'cutoff date', tone: 'amber' }] }),
          ext: db(-10, 6, { r: 1.9, h: 40, glyph: 'database', label: 'External Store', tags: [{ text: 'live facts', tone: 'green' }] }),
          app: block(6, 1, { s: 4.4, h: 48, color: 'green', glyph: 'workflow', label: ['AI App', 'Grounded'], tags: [{ text: 'cites source', tone: 'green' }] }),
        },
        links: {
          la: link('llm', 'app', ['llm', 'app'], { label: 'reasoning' }),
          ea: link('ext', 'app', ['ext', 'app'], { label: 'fresh truth' }),
        },
        flows: [
          { route: ['la'], kind: 'mine', rate: 2.0 },
          { route: ['ea'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Test-time',
      chapter: 'technique',
      title: 'Reasoning models trade extra output tokens for harder accuracy',
      body: [
        'Standard models answer in a single forward stream — great for summaries, fragile for multi-step debugging or proofs. <span class="term">Reasoning models</span> spend <b>test-time compute</b> generating hidden chain-of-thought drafts, backtracking, and self-checking before replying.',
        'You trade higher TTFT and token spend for dramatic gains on hard logic, planning, and code synthesis.',
      ],
      metrics: { ttft: 1650, halluc: 'low', contextPct: 48, costPer1k: '$3.80' },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'hard bug' }),
          think: block(-4, 0, { s: 4.2, h: 48, color: 'blue', glyph: 'refresh', label: ['Thinking', 'Draft Loop'], tags: [{ text: 'hidden CoT', tone: 'violet' }] }),
          ver: block(5, 0, { s: 3.8, h: 42, color: 'yellow', glyph: 'scan', label: ['Self-Check', 'backtrack'], tags: [{ text: 'test-time', tone: 'amber' }] }),
          ans: block(14, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Final Reply', 'verified'], tags: [{ text: 'higher cost', tone: 'amber' }] }),
        },
        links: {
          qt: link('q', 'think', ['q', 'think']),
          tv: link('think', 'ver', ['think', 'ver'], { heads: 'both', label: 'iterate' }),
          va: link('ver', 'ans', ['ver', 'ans']),
        },
        flows: [
          { route: ['qt'], kind: 'req', rate: 1.4 },
          { route: ['tv'], kind: 'heavy', rate: 2.6, bounce: true },
          { route: ['va'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'API contract',
      chapter: 'tradeoff',
      title: 'Non-determinism changes how backend engineers write contracts',
      body: [
        'Traditional RPCs return identical bytes for identical inputs. Even with greedy decoding, GPU floating-point batching, MoE routing, and silent provider updates cause slight output drift.',
        'Treat model calls like unreliable external dependencies: enforce <b>schema validation, retries, fallbacks, timeouts</b>, and continuous eval suites rather than brittle string assertions.',
      ],
      metrics: { ttft: 240, halluc: 'low', contextPct: 28, costPer1k: '$0.42' },
      scene: {
        entities: {
          api: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'server', label: ['Backend', 'Service'] }),
          llm: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM API', 'stochastic'], tags: [{ text: 'drift possible', tone: 'amber' }] }),
          guard: block(12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['Validator', 'Schema + Eval'], tags: [{ text: 'safe fallback', tone: 'green' }] }),
        },
        links: {
          al: link('api', 'llm', ['api', 'llm'], { heads: 'both' }),
          lg: link('llm', 'guard', ['llm', 'guard'], { label: 'verify output' }),
        },
        flows: [
          { route: ['al'], kind: 'req', rate: 2.2 },
          { route: ['lg'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'The LLM mental model in one picture',
      body: [
        'LLMs tokenize text via BPE, route meaning with Q/K/V causal attention, sample probabilistically, and hallucinate when guessing outside training data. Keep volatile facts external, spend thinking tokens selectively, and guard every non-deterministic call.',
        'Next: what happens inside the GPU when those tokens stream in <b>KV Cache & Prefill/Decode Physics</b>.',
      ],
      metrics: { ttft: 240, halluc: 'low', contextPct: 28, costPer1k: '$0.42' },
      scene: {
        entities: {
          bpe: block(-14, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'split', label: ['BPE', 'Tokens'] }),
          attn: block(-4, 0, { s: 4.4, h: 50, color: 'purple', glyph: 'sparkles', label: ['Attention', 'Q / K / V'] }),
          ext: db(-4, 9, { r: 1.7, h: 34, glyph: 'database', label: 'External Facts' }),
          sample: block(6, 0, { s: 3.6, h: 40, color: 'yellow', glyph: 'gauge', label: ['Sampling', 'T / top-p'] }),
          guard: block(15, 0, { s: 3.6, h: 40, color: 'green', glyph: 'shield', label: ['Contract', 'Schema'] }),
        },
        links: {
          ba: link('bpe', 'attn', ['bpe', 'attn']),
          ea: link('ext', 'attn', ['ext', 'attn']),
          as: link('attn', 'sample', ['attn', 'sample']),
          sg: link('sample', 'guard', ['sample', 'guard']),
        },
        flows: [
          { route: ['ba', 'as', 'sg'], kind: 'req', rate: 2.4 },
          { route: ['ea'], kind: 'res', rate: 1.6 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: KV Cache & Prefill/Decode Physics (12 steps)
// ---------------------------------------------------------------------------
const llmInference = lesson(
  'llm-inference',
  'KV Cache & Prefill/Decode Physics',
  'Why generating one token at a time flips GPU bottlenecks upside down — exact KV cache math, GQA/MQA, roofline physics, batching, and offload.',
  6,
  'intermediate',
  ['ttft', 'tps', 'gpuUtil', 'vram'],
  [
    ['req', 'prompt'],
    ['res', 'token'],
    ['heavy', 'prefill matmul'],
    ['slow', 'stalled / cliff'],
    ['mine', 'KV HBM read/write'],
  ],
  [
    { text: 'TTFT vs ITL/TPOT and the naive O(n²) recompute trap', step: 2 },
    { text: 'Exact KV cache VRAM formula and GQA/MQA savings', step: 4 },
    { text: 'Prefill (compute-bound) vs decode (memory-bandwidth bound)', step: 6 },
    { text: 'H100 roofline math and why batching multiplies throughput', step: 8 },
    { text: 'Context-length latency cliffs and KV eviction/offload', step: 10 },
  ],
  [
    {
      short: 'One token',
      chapter: 'setup',
      title: 'A prompt goes in — tokens trickle out sequentially',
      body: [
        'Unlike a REST API that computes one JSON payload and finishes, an autoregressive LLM emits <span class="term">one token at a time</span>. Token 42 cannot begin until token 41 finishes and feeds back into the model.',
        'That sequential dependency forces every request through two distinct phases: reading the prompt once, then looping for each output token.',
      ],
      metrics: { ttft: 320, tps: 45, gpuUtil: 28, vram: '4 GB' },
      scene: {
        entities: {
          user: device(-12, 0, { label: 'client', tags: [{ text: '200-tok prompt', tone: 'paper' }] }),
          gpu: block(4, 0, { s: 5, h: 52, color: 'purple', glyph: 'cpu', label: ['GPU', 'Model Loop'], cpu: 0.28, tags: [{ text: '1 tok / pass', tone: 'violet' }] }),
        },
        links: {
          ug: link('user', 'gpu', ['user', 'gpu'], { label: 'stream tokens', heads: 'both' }),
        },
        flows: [
          { route: ['ug'], kind: 'req', rate: 1.5, bounce: true },
        ],
      },
    },
    {
      short: 'TTFT vs ITL',
      chapter: 'insight',
      title: 'Users feel two separate latencies: TTFT and ITL',
      body: [
        '<span class="term">TTFT (Time to First Token)</span> measures wait time before text starts appearing — dominated by reading the prompt. <span class="term">ITL / TPOT</span> (inter-token latency, or time per output token) governs streaming smoothness.',
        'Average latency hides jitter: a 200 ms TTFT still feels broken if ITL stalls above 80 ms mid-sentence.',
      ],
      metrics: { ttft: 280, tps: 50, gpuUtil: 35, vram: '4 GB' },
      scene: {
        entities: {
          prompt: device(-14, 0, { label: 'send', tags: [{ text: 't = 0 ms', tone: 'paper' }] }),
          pre: block(-2, 0, { s: 4.0, h: 46, color: 'blue', glyph: 'flame', label: ['Prefill', 'TTFT'], tags: [{ text: 'wait to start', tone: 'amber' }] }),
          dec: block(11, 0, { s: 4.2, h: 46, color: 'green', glyph: 'waves', label: ['Decode', 'ITL / TPOT'], tags: [{ text: '20 ms / tok', tone: 'green' }] }),
          sla: panel({ x: 0, y: 0, z: 0, dx: -110, dy: -220 }, 'Latency Targets (Chat)', [
            'TTFT   < 400 ms   (feels instant)',
            'ITL    < 35 ms    (~30+ tok/s)',
            '= Human reading ≈ 5–8 tok/s',
          ]),
        },
        links: {
          pp: link('prompt', 'pre', ['prompt', 'pre']),
          pd: link('pre', 'dec', ['pre', 'dec'], { label: 'token #1' }),
        },
        flows: [
          { route: ['pp'], kind: 'heavy', rate: 1.4 },
          { route: ['pd'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Recompute',
      chapter: 'problem',
      title: 'Without caching, decode recomputes the entire prefix',
      body: [
        'To predict token 100, attention needs Key and Value vectors for tokens 1 through 99. Naive inference discards them and recomputes all 99 vectors on <b>every single step</b>.',
        'A 1,000-token reply triggers half a million token passes instead of a thousand — compute grows as <b>O(n²)</b> with reply length.',
      ],
      callout: {
        kind: 'warn',
        text: 'Naive decode gets slower with each token: token 1,000 repeats the work of the 999 tokens before it.',
      },
      metrics: { ttft: 350, tps: 9, gpuUtil: 92, vram: '4 GB' },
      scene: {
        entities: {
          user: device(-13, 0, { label: 'client', tags: [{ text: '1,000 tokens', tone: 'amber' }] }),
          gpu: block(4, 0, { s: 5, h: 52, color: 'purple', glyph: 'cpu', label: ['GPU', 'No Cache'], cpu: 0.92, heat: 0.72, tags: [{ text: 'recompute K/V', tone: 'red' }] }),
          math: panel({ x: 0, y: 0, z: 0, dx: -154, dy: -363 }, 'Decode Work: O(n²) vs O(n) Passes', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0,
            maxX: 1000,
            maxY: 500,
            yMaxLabel: '500k',
            yMinLabel: '0',
            xMinLabel: '0',
            xMaxLabel: '1k tok',
            xLabel: 'reply tokens',
            series: [
              { label: 'No cache O(n²)', tone: 'red', points: [[0, 0], [200, 20], [400, 80], [600, 180], [800, 320], [1000, 500]] },
              { label: 'KV cache O(n)', tone: 'green', points: [[0, 0], [200, 0.2], [400, 0.4], [600, 0.6], [800, 0.8], [1000, 1.0]] },
            ],
          }),
        },
        links: {
          ug: link('user', 'gpu', ['user', 'gpu'], { label: 'O(n²) loop', heads: 'both' }),
        },
        flows: [
          { route: ['ug'], kind: 'slow', rate: 2.8, bounce: true },
        ],
      },
    },
    {
      short: 'KV cache',
      chapter: 'solution',
      title: 'Store past Keys and Values in HBM to cut decode to O(n)',
      body: [
        'Save every token’s Key and Value tensors inside a <span class="term">KV cache</span> in GPU high-bandwidth memory (HBM). Generating token 100 now computes Q, K, and V for just the newest token and appends one slice.',
        'You trade <b>compute for VRAM</b> — turning quadratic recompute into linear memory growth.',
      ],
      changes: ['+ KV cache in GPU HBM', '~ Decode work drops O(n²) → O(n)'],
      metrics: { ttft: 290, tps: 52, gpuUtil: 54, vram: '18 GB' },
      scene: {
        entities: {
          user: device(-14, 0, { label: 'client' }),
          gpu: block(0, 0, { s: 4.8, h: 50, color: 'purple', glyph: 'cpu', label: ['GPU', '1 New Tok'], cpu: 0.54, tags: [{ text: 'O(n) pass', tone: 'green' }] }),
          kv: db(12, 0, { r: 2, h: 42, glyph: 'layers', label: 'KV Cache', tags: [{ text: '18 GB HBM', tone: 'amber' }] }),
        },
        links: {
          ug: link('user', 'gpu', ['user', 'gpu'], { heads: 'both' }),
          gk: link('gpu', 'kv', ['gpu', 'kv'], { label: 'append K/V', heads: 'both' }),
        },
        flows: [
          { route: ['ug'], kind: 'res', rate: 2.2 },
          { route: ['gk'], kind: 'mine', rate: 2.8, bounce: true, tag: 'KV' },
        ],
      },
    },
    {
      short: 'KV sizing',
      chapter: 'technique',
      title: 'Size KV cache VRAM with one exact formula',
      body: [
        'Every token reserves <code>2 × layers × kv_heads × head_dim × bytes</code> across all active streams — the factor of 2 covers both Key and Value tensors.',
        'For an 80-layer 70B model in FP16 with 8 KV heads (head_dim 128), one token takes <b>320 KB</b> — so a single 32k chat burns <b>10 GB</b> of VRAM.',
      ],
      metrics: { ttft: 290, tps: 52, gpuUtil: 54, vram: '10 GB / chat' },
      scene: {
        entities: {
          tok: block(-12, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'layers', label: ['1 Token', '320 KB'] }),
          kv: db(2, 0, { r: 2.1, h: 46, glyph: 'database', label: '32k Context', tags: [{ text: '10 GB / user', tone: 'amber' }] }),
          calc: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -314 }, '80 GB H100 VRAM Split (70B INT4)', [], {
            icon: 'layers',
            chart: 'stack',
            segments: [
              { label: 'Weights 38 GB', short: '38 GB', value: 38, tone: 'blue' },
              { label: 'KV Cache 34 GB', short: '34 GB', value: 34, tone: 'violet' },
              { label: 'Activations 8 GB', short: '8 GB', value: 8, tone: 'amber' },
            ],
            note: 'FP16 70B = 320 KB/tok → KV sets max chats',
          }),
          oom: block(13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'alert', label: ['HBM Cap', 'concurrency'], tags: [{ text: 'KV sets max', tone: 'red' }] }),
        },
        links: {
          tk: link('tok', 'kv', ['tok', 'kv'], { label: '× 32,768' }),
          ko: link('kv', 'oom', ['kv', 'oom']),
        },
        flows: [
          { route: ['tk'], kind: 'mine', rate: 2.6 },
          { route: ['ko'], kind: 'slow', rate: 1.4 },
        ],
      },
    },
    {
      short: 'GQA & MQA',
      chapter: 'technique',
      title: 'Grouped-Query Attention shrinks KV cache 4–8×',
      body: [
        'Classic Multi-Head Attention (MHA) gives every query head its own K/V pair, ballooning cache RAM. <span class="term">MQA</span> shares one single K/V head across all queries; <span class="term">GQA</span> shares K/V heads in groups (e.g., 64 query heads sharing 8 KV heads).',
        'GQA keeps almost full MHA quality while cutting KV VRAM and bandwidth <b>8×</b>.',
      ],
      metrics: { ttft: 270, tps: 68, gpuUtil: 60, vram: '10 GB vs 80 GB' },
      scene: {
        entities: {
          mha: block(-12, -5, { s: 3.8, h: 44, color: 'orange', glyph: 'layers', label: ['MHA', '64 KV heads'], heat: 0.65, tags: [{ text: '80 GB / 32k', tone: 'red' }] }),
          gqa: block(-12, 5, { s: 3.8, h: 40, color: 'green', glyph: 'gitBranch', label: ['GQA', '8 KV heads'], tags: [{ text: '10 GB / 32k', tone: 'green' }] }),
          mqa: block(1, 5, { s: 3.6, h: 36, color: 'blue', glyph: 'merge', label: ['MQA', '1 KV head'], tags: [{ text: '1.25 GB / 32k', tone: 'violet' }] }),
          gpu: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'cpu', label: ['HBM Savings', '8× chats'], tags: [{ text: 'faster decode', tone: 'green' }] }),
        },
        links: {
          mg: link('mha', 'gpu', ['mha', 'gpu'], { style: 'dashed', label: 'heavy read' }),
          gg: link('gqa', 'mqa', ['gqa', 'mqa']),
          qg: link('mqa', 'gpu', ['mqa', 'gpu'], { label: 'slim KV' }),
        },
        flows: [
          { route: ['mg'], kind: 'slow', rate: 1.5 },
          { route: ['gg', 'qg'], kind: 'mine', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Two phases',
      chapter: 'insight',
      title: 'Prefill is compute-bound; decode is memory-bandwidth bound',
      body: [
        'During <b>prefill</b>, the GPU multiplies all prompt tokens simultaneously as big matrix-matrix ops (GEMMs), saturating tensor cores quickly. During <b>decode</b>, each stream runs a single-token vector-matrix multiply (GEMV).',
        'Every output token drags the entire model’s weights from HBM just to perform a handful of FLOPs per byte read.',
      ],
      metrics: { ttft: 320, tps: 24, gpuUtil: 34, vram: '140 GB wts' },
      scene: {
        entities: {
          pre: block(-9, -4, { s: 4.4, h: 48, color: 'blue', glyph: 'flame', label: ['Prefill', 'GEMM'], cpu: 0.94, tags: [{ text: 'compute-bound', tone: 'amber' }] }),
          dec: block(-9, 5, { s: 4.4, h: 48, color: 'purple', glyph: 'waves', label: ['Decode', 'GEMV'], cpu: 0.21, tags: [{ text: 'HBM-bound', tone: 'red' }] }),
          hbm: db(9, 0, { r: 2.2, h: 46, glyph: 'layers', label: 'HBM3 Memory', tags: [{ text: '3.35 TB/s pipe', tone: 'violet' }] }),
        },
        links: {
          ph: link('pre', 'hbm', ['pre', 'hbm'], { heads: 'both', label: 'saturates FLOPs' }),
          dh: link('dec', 'hbm', ['dec', 'hbm'], { heads: 'both', label: 'stream 140 GB/tok' }),
        },
        flows: [
          { route: ['ph'], kind: 'heavy', rate: 2.2 },
          { route: ['dh'], kind: 'mine', rate: 4.0, bounce: true },
        ],
      },
    },
    {
      short: 'Roofline',
      chapter: 'technique',
      title: 'H100 roofline math explains the hard single-user speed cap',
      body: [
        'An H100 delivers ~989 TFLOPS FP16 and <b>3.35 TB/s</b> HBM bandwidth — a ridge point near 295 FLOPs/byte. Single-user decode sits far below that ridge at ~1–2 FLOPs/byte.',
        'If one such chip could hold the 140 GB of FP16 70B weights, dividing <code>3,350 / 140</code> caps one stream around <b>~24 tokens/s</b> — pure memory physics.',
      ],
      metrics: { ttft: 280, tps: 24, gpuUtil: 12, vram: '140 GB' },
      scene: {
        entities: {
          hbm: db(-11, 0, { r: 2.1, h: 44, glyph: 'layers', label: '140 GB Wts', tags: [{ text: 'FP16 70B', tone: 'amber' }] }),
          bus: block(1, 0, { s: 4.2, h: 44, color: 'orange', glyph: 'gauge', label: ['3.35 TB/s', 'HBM Bus'], tags: [{ text: 'ridge 295 F/B', tone: 'violet' }] }),
          tc: block(13, 0, { s: 4.2, h: 44, color: 'slab', glyph: 'cpu', label: ['Tensor Cores', 'idle 88%'], cpu: 0.12, tags: [{ text: '~24 tok/s cap', tone: 'red' }] }),
          math: panel({ x: 1, y: 0, z: 0, dx: -115, dy: -225 }, 'H100 Single-User Ceiling', [
            'FP16 70B  140 GB → ~24 tok/s',
            'FP8  70B   70 GB → ~48 tok/s',
            '= Bandwidth, not FLOPs, wins',
          ]),
        },
        links: {
          hb: link('hbm', 'bus', ['hbm', 'bus'], { label: 'every token' }),
          bt: link('bus', 'tc', ['bus', 'tc'], { label: 'starved' }),
        },
        flows: [
          { route: ['hb'], kind: 'mine', rate: 3.4 },
          { route: ['bt'], kind: 'slow', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Batching',
      chapter: 'solution',
      title: 'Batching reads weights once to serve dozens of users',
      body: [
        'Take <b>two H100s</b> and FP8 weights: 70 GB plus 38 GB KV fits in 160 GB. Each GPU reads 54 GB per step, about 16 ms. So <b>32 users</b> share one weight read and get ~2,000 tokens/s in total.',
        'That is about 20× one user (~96), before inter-GPU overhead.',
      ],
      metrics: { ttft: 460, tps: 2000, gpuUtil: 68, vram: '70 + 38 GB' },
      scene: {
        entities: {
          users: crowd(-18, -11, -6, 6, 9, '32 active chats'),
          q: block(-4, 0, { s: 3.8, h: 40, color: 'green', glyph: 'layers', label: ['Batcher', '32 streams'] }),
          gpu: block(7, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['2× H100', '1 Wt Read'], cpu: 0.68, tags: [{ text: '~2,000 tok/s', tone: 'green' }] }),
          kv: db(16, 0, { r: 2, h: 42, glyph: 'layers', label: 'KV Pool', tags: [{ text: '38 GB', tone: 'amber' }] }),
        },
        links: {
          uq: link('users', 'q', ['users', 'q']),
          qg: link('q', 'gpu', ['q', 'gpu'], { label: 'fused batch' }),
          gk: link('gpu', 'kv', ['gpu', 'kv'], { heads: 'both' }),
        },
        flows: [
          { route: ['uq'], kind: 'req', rate: 4.2 },
          { route: ['qg'], kind: 'heavy', rate: 1.6 },
          { route: ['gk'], kind: 'mine', rate: 3.0, bounce: true },
        ],
      },
    },
    {
      short: 'Length cliff',
      chapter: 'problem',
      title: 'Long contexts create a sudden KV-bandwidth latency cliff',
      body: [
        'At short prompts, weight reads dominate decode time. At 64k–128k tokens per user, reading each stream’s <b>unique KV cache</b> explodes — and unlike model weights, KV pages cannot be shared across unrelated users.',
        'Concurrency drops, HBM saturates, and TTFT jumps quadratically with prefill attention length.',
      ],
      metrics: { ttft: 3200, tps: 90, gpuUtil: 95, vram: 'VRAM full' },
      scene: {
        entities: {
          longp: device(-13, 0, { label: '128k PDF', tags: [{ text: '40 GB KV each', tone: 'red' }] }),
          gpu: block(1, 0, { s: 4.8, h: 52, color: 'orange', glyph: 'flame', label: ['GPU', 'Thrashing'], cpu: 0.95, heat: 0.85, tags: [{ text: 'TTFT 3.2 s', tone: 'red' }] }),
          kv: db(13, 0, { r: 2.1, h: 46, glyph: 'layers', label: 'KV HBM', heat: 0.9, tags: [{ text: 'unshared KV', tone: 'red' }] }),
        },
        links: {
          lg: link('longp', 'gpu', ['longp', 'gpu'], { label: 'O(n²) prefill' }),
          gk: link('gpu', 'kv', ['gpu', 'kv'], { heads: 'both', label: 'saturates bus' }),
        },
        flows: [
          { route: ['lg'], kind: 'slow', rate: 2.2 },
          { route: ['gk'], kind: 'slow', rate: 4.0, bounce: true },
        ],
      },
    },
    {
      short: 'KV offload',
      chapter: 'technique',
      title: 'Evict cold KV blocks or offload them to host DRAM and NVMe',
      body: [
        'Idle chats waiting for human typing still pin gigabytes of HBM. Engines apply LRU <span class="term">KV eviction</span>, recomputation, or tiered offload over PCIe/NVLink to CPU DRAM and local NVMe SSDs.',
        'Evicting cold blocks protects active throughput; reloading offloaded prefix pages beats re-running expensive prefill on huge prompts.',
      ],
      metrics: { ttft: 340, tps: 1750, gpuUtil: 81, vram: '70 + 52 GB' },
      scene: {
        entities: {
          gpu: block(-11, 0, { s: 4.6, h: 50, color: 'purple', glyph: 'cpu', label: ['GPU HBM', 'Hot KV'], cpu: 0.81, tags: [{ text: 'active chats', tone: 'green' }] }),
          dram: db(2, -5, { r: 1.9, h: 40, glyph: 'layers', label: 'Host DRAM', tags: [{ text: 'PCIe Gen5', tone: 'amber' }] }),
          nvme: db(2, 6, { r: 1.9, h: 38, glyph: 'database', label: 'NVMe Tier', tags: [{ text: 'cold prefixes', tone: 'paper' }] }),
          evict: block(13, 0, { s: 3.6, h: 38, color: 'green', glyph: 'refresh', label: ['LRU Policy', 'Tier / Drop'] }),
        },
        links: {
          gd: link('gpu', 'dram', ['gpu', 'dram'], { heads: 'both', label: 'offload' }),
          dn: link('dram', 'nvme', ['dram', 'nvme'], { heads: 'both' }),
          de: link('dram', 'evict', ['dram', 'evict']),
        },
        flows: [
          { route: ['gd'], kind: 'mine', rate: 2.0, bounce: true },
          { route: ['dn'], kind: 'write', rate: 1.2, bounce: true },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Serving physics at a glance',
      body: [
        'KV caching kills O(n²) recompute, GQA shrinks memory 8×, prefill saturates FLOPs while decode saturates HBM bandwidth, batching amortizes weight reads, and tiered offloading prevents long-context stalls.',
        'Next: scaling those physics across production fleets in <b>PagedAttention & Disaggregated GPU</b>.',
      ],
      metrics: { ttft: 340, tps: 1750, gpuUtil: 81, vram: '70 + 52 GB' },
      scene: {
        entities: {
          pre: block(-12, -5, { s: 3.8, h: 42, color: 'blue', glyph: 'flame', label: ['Prefill', 'TTFT'] }),
          dec: block(-12, 5, { s: 3.8, h: 42, color: 'green', glyph: 'waves', label: ['Batched', 'Decode'] }),
          gpu: block(1, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['2× H100', 'GQA 8×'], cpu: 0.81 }),
          kv: db(13, 0, { r: 2, h: 42, glyph: 'layers', label: 'Tiered KV', tags: [{ text: 'HBM + DRAM', tone: 'green' }] }),
        },
        links: {
          pg: link('pre', 'gpu', ['pre', 'gpu']),
          dg: link('dec', 'gpu', ['dec', 'gpu']),
          gk: link('gpu', 'kv', ['gpu', 'kv'], { heads: 'both' }),
        },
        flows: [
          { route: ['pg'], kind: 'heavy', rate: 1.8 },
          { route: ['dg'], kind: 'res', rate: 2.8 },
          { route: ['gk'], kind: 'mine', rate: 2.8, bounce: true, tag: 'KV' },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: PagedAttention & Disaggregated GPU (12 steps)
// ---------------------------------------------------------------------------
const llmServingScale = lesson(
  'llm-serving-scale',
  'PagedAttention & Disaggregated GPU',
  'Inside vLLM and SGLang: continuous batching, chunked prefill, PagedAttention, RadixAttention prefix trees, FP8/AWQ, speculative decoding, and P/D disaggregation.',
  7,
  'advanced',
  ['ttft', 'tps', 'gpuUtil', 'vram'],
  [
    ['req', 'incoming prompt'],
    ['res', 'streamed token'],
    ['heavy', 'prefill chunk'],
    ['mine', 'KV page / RDMA'],
    ['slow', 'bubble / OOM'],
  ],
  [
    { text: 'Continuous batching and chunked prefill protecting ITL', step: 2 },
    { text: 'PagedAttention virtual-memory KV blocks (<4% waste)', step: 4 },
    { text: 'Radix Tree / RadixAttention prefix caching for shared prompts', step: 5 },
    { text: 'Quantization (FP8/AWQ/Marlin) and speculative decoding', step: 7 },
    { text: 'Tensor vs pipeline parallelism and disaggregated P/D pools', step: 9 },
  ],
  [
    {
      short: 'Static batch',
      chapter: 'problem',
      title: 'Static batching wastes slots on idle finished replies',
      body: [
        'One user asks for a yes/no (2 tokens) while another requests an essay (900 tokens). Static batching locks the entire batch until the longest reply finishes — leaving fast slots emitting empty padding for 898 steps.',
        'Throughput collapses and short questions queue behind massive essays.',
      ],
      metrics: { ttft: 1480, tps: 190, gpuUtil: 38, vram: 'VRAM full' },
      scene: {
        entities: {
          users: crowd(-17, -11, -5, 5, 8, 'mixed replies'),
          batch: block(-4, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'pause', label: ['Static', 'Batch'], tags: [{ text: 'wait for 900th', tone: 'red' }] }),
          gpu: block(8, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['GPU', 'Bubbles'], cpu: 0.38, heat: 0.55, tags: [{ text: '60% idle slots', tone: 'red' }] }),
        },
        links: {
          ub: link('users', 'batch', ['users', 'batch']),
          bg: link('batch', 'gpu', ['batch', 'gpu'], { style: 'dashed', label: 'head-of-line' }),
        },
        flows: [
          { route: ['ub'], kind: 'slow', rate: 3.4 },
          { route: ['bg'], kind: 'heavy', rate: 0.5 },
        ],
      },
    },
    {
      short: 'Continuous',
      chapter: 'solution',
      title: 'Continuous batching swaps requests at every token step',
      body: [
        'Orca, vLLM, and SGLang schedule at the <b>iteration level</b>. The instant a chat emits its end-of-sequence token, the scheduler evicts its slot and injects a waiting prompt on the very next forward pass.',
        'Idle bubbles vanish and GPU utilization climbs sharply under spiky chat loads.',
      ],
      changes: ['+ Iteration-level scheduler', '~ No waiting for longest answer'],
      metrics: { ttft: 310, tps: 710, gpuUtil: 86, vram: '58 GB' },
      scene: {
        entities: {
          q: queue(-13, 0, 5, [1, 0]),
          sched: block(-2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'workflow', label: ['Continuous', 'Scheduler'], tags: [{ text: 'swap / step', tone: 'green' }] }),
          gpu: block(10, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['GPU', 'Packed Batch'], cpu: 0.86, tags: [{ text: '0 idle slots', tone: 'green' }] }),
        },
        links: {
          qs: link('q', 'sched', ['q', 'sched']),
          sg: link('sched', 'gpu', ['sched', 'gpu'], { label: 'every iteration' }),
        },
        flows: [
          { route: ['qs', 'sg'], kind: 'req', rate: 4.8 },
        ],
      },
    },
    {
      short: 'Chunk prefill',
      chapter: 'technique',
      title: 'Chunked prefill slices huge prompts to protect ITL',
      body: [
        'When a 16k-token RAG prompt enters a continuous batch, running it all at once stalls active decoding streams for hundreds of milliseconds.',
        '<span class="term">Chunked prefill</span> cuts long prompts into fixed 512–2,048-token pieces mixed with decode tokens each step — bounding ITL jitter while keeping tensor cores busy.',
      ],
      metrics: { ttft: 340, tps: 760, gpuUtil: 89, vram: '58 GB' },
      scene: {
        entities: {
          big: device(-14, -5, { label: '16k prompt', tags: [{ text: 'slice 512 tok', tone: 'amber' }] }),
          chats: crowd(-16, -12, 3, 7, 5, 'active decode'),
          mix: block(-1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'split', label: ['Chunked', 'Mixer'], tags: [{ text: 'cap tok/step', tone: 'green' }] }),
          gpu: block(11, 0, { s: 4.6, h: 50, color: 'purple', glyph: 'cpu', label: ['GPU', 'Smooth ITL'], cpu: 0.89 }),
        },
        links: {
          bm: link('big', 'mix', ['big', 'mix']),
          cm: link('chats', 'mix', ['chats', 'mix']),
          mg: link('mix', 'gpu', ['mix', 'gpu'], { label: 'mixed budget' }),
        },
        flows: [
          { route: ['bm'], kind: 'heavy', rate: 1.8 },
          { route: ['cm'], kind: 'res', rate: 3.4 },
          { route: ['mg'], kind: 'req', rate: 3.8 },
        ],
      },
    },
    {
      short: 'Fragmentation',
      chapter: 'problem',
      title: 'Contiguous KV pre-allocation wastes 60% of VRAM and OOMs',
      body: [
        'Because final reply length is unknown upfront, naive engines reserve one contiguous max-length buffer (say 8k tokens) per chat. Internal slack, external gaps, and over-reservation waste <b>over 60% of HBM</b>.',
        'You hit OOM errors long before real tokens actually fill the GPU.',
      ],
      metrics: { ttft: 920, tps: 380, gpuUtil: 44, vram: 'OOM (60% slack)' },
      scene: {
        entities: {
          reqs: crowd(-16, -10, -5, 5, 7, 'short chats'),
          slab: db(2, 0, { r: 2.3, h: 46, glyph: 'layers', label: 'Contiguous KV', heat: 0.82, tags: [{ text: '60% wasted', tone: 'red' }] }),
          oom: block(13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'ban', label: ['Queue / OOM', 'early cap'], tags: [{ text: 'false full', tone: 'red' }] }),
        },
        links: {
          rs: link('reqs', 'slab', ['reqs', 'slab'], { label: 'reserve max' }),
          so: link('slab', 'oom', ['slab', 'oom'], { style: 'dashed' }),
        },
        flows: [
          { route: ['rs'], kind: 'slow', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Paged KV',
      chapter: 'solution',
      title: 'PagedAttention brings OS virtual memory to KV blocks',
      body: [
        'Just like OS paging maps virtual addresses to scattered RAM frames, <span class="term">PagedAttention</span> slices KV cache into fixed physical blocks (typically 16 tokens each) tracked by a per-request block table.',
        'Blocks allocate on demand as tokens arrive — slashing KV memory waste from 60% down to <b>under 4%</b>.',
      ],
      changes: ['+ Logical→physical KV block table', '~ Waste drops 60% → <4%'],
      metrics: { ttft: 240, tps: 890, gpuUtil: 90, vram: '54 GB (96% fit)' },
      scene: {
        entities: {
          tbl: block(-12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'listOrdered', label: ['Block Table', 'virtual IDs'], tags: [{ text: '16 tok / blk', tone: 'green' }] }),
          gpu: block(0, 0, { s: 4.6, h: 50, color: 'purple', glyph: 'cpu', label: ['Paged', 'Attention'], cpu: 0.9, tags: [{ text: '<4% waste', tone: 'green' }] }),
          pool: db(12, 0, { r: 2.1, h: 44, glyph: 'boxes', label: 'Physical KV', tags: [{ text: 'non-contiguous', tone: 'violet' }] }),
        },
        links: {
          tg: link('tbl', 'gpu', ['tbl', 'gpu'], { label: 'lookup' }),
          gp: link('gpu', 'pool', ['gpu', 'pool'], { heads: 'both', label: 'on-demand' }),
        },
        flows: [
          { route: ['tg'], kind: 'req', rate: 3.4 },
          { route: ['gp'], kind: 'mine', rate: 4.2, bounce: true },
        ],
      },
    },
    {
      short: 'Radix tree',
      chapter: 'technique',
      title: 'RadixAttention shares KV prefixes across requests via a tree',
      body: [
        'Hundreds of chats and agent turns share identical system prompts, tool schemas, or RAG docs. SGLang’s <span class="term">RadixAttention</span> indexes cached KV blocks inside an <b>LRU radix tree</b> keyed by token sequences.',
        'New queries walk the longest matching prefix, reuse those read-only KV blocks instantly, and evict cold leaves automatically.',
      ],
      callout: {
        kind: 'insight',
        text: 'Prefix caching turns turn 8 of an agent loop from a full re-prefill into just the newest delta.',
      },
      metrics: { ttft: 95, tps: 940, gpuUtil: 87, vram: '49 GB' },
      scene: {
        entities: {
          root: block(-12, 0, { s: 3.8, h: 44, color: 'green', glyph: 'gitBranch', label: ['Root Prefix', 'sys + tools'], tags: [{ text: 'shared KV', tone: 'green' }] }),
          b1: block(0, -6, { s: 3.6, h: 38, color: 'blue', glyph: 'file', label: ['Branch A', 'RAG Doc 1'] }),
          b2: block(0, 6, { s: 3.6, h: 38, color: 'blue', glyph: 'file', label: ['Branch B', 'Agent Loop'] }),
          leaf: block(12, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'zap', label: ['New Suffix', 'prefill only'], tags: [{ text: 'TTFT −70%', tone: 'green' }] }),
          tree: panel({ x: 0, y: 0, z: 0, dx: -115, dy: -225 }, 'Radix Tree LRU Reuse', [
            'sys+tools  (100% shared)',
            '├─ RAG doc  → user Q1, Q2',
            '└─ Agent    → turn 1..8',
            '= Evict coldest leaf first',
          ]),
        },
        links: {
          r1: link('root', 'b1', ['root', 'b1']),
          r2: link('root', 'b2', ['root', 'b2']),
          l1: link('b1', 'leaf', ['b1', 'leaf']),
          l2: link('b2', 'leaf', ['b2', 'leaf']),
        },
        flows: [
          { route: ['r1', 'l1'], kind: 'mine', rate: 2.6 },
          { route: ['r2', 'l2'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Quantization',
      chapter: 'technique',
      title: 'FP8 and INT4 weights plus Marlin kernels speed up decode',
      body: [
        'Shrinking weights cuts HBM traffic proportionally. <b>FP8</b> runs natively on H100/B200 tensor cores with tiny quality loss; <b>AWQ / INT4</b> protects salient outlier channels to fit 70B models onto a single 48–80 GB GPU.',
        'Fused dequantization kernels like <b>Marlin</b> unpack INT4 on the fly inside registers so compute never stalls.',
      ],
      metrics: { ttft: 110, tps: 1320, gpuUtil: 88, vram: '38 GB' },
      scene: {
        entities: {
          fp16: block(-12, 0, { s: 4.0, h: 48, color: 'orange', glyph: 'layers', label: ['FP16', '140 GB'], tags: [{ text: '2–4 GPUs', tone: 'amber' }] }),
          quant: block(0, 0, { s: 4.2, h: 44, color: 'yellow', glyph: 'filter', label: ['FP8 / AWQ', 'Marlin'], tags: [{ text: 'keep outliers', tone: 'violet' }] }),
          fast: block(12, 0, { s: 4.2, h: 44, color: 'green', glyph: 'zap', label: ['INT4 70B', '38 GB'], tags: [{ text: '1 GPU · fast', tone: 'green' }] }),
        },
        links: {
          fq: link('fp16', 'quant', ['fp16', 'quant']),
          qf: link('quant', 'fast', ['quant', 'fast'], { label: '4× smaller' }),
        },
        flows: [
          { route: ['fq'], kind: 'heavy', rate: 1.8 },
          { route: ['qf'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Speculative',
      chapter: 'technique',
      title: 'Speculative decoding drafts fast and verifies in parallel',
      body: [
        'A tiny draft model (or EAGLE/MTP head) guesses 4–5 upcoming tokens quickly. The large target model checks all 5 in <b>one parallel forward pass</b> — reading its giant weights just once.',
        'Exact rejection sampling guarantees an <b>identical output distribution</b> while delivering <b>1.5–3× speedups</b> on code, JSON, and grounded edits.',
      ],
      metrics: { ttft: 115, tps: 1650, gpuUtil: 92, vram: '44 GB' },
      scene: {
        entities: {
          draft: block(-12, 4, { s: 3.6, h: 38, color: 'yellow', glyph: 'zap', label: ['Draft / MTP', '5 tokens'], tags: [{ text: 'cheap guesses', tone: 'amber' }] }),
          main: block(2, -2, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['Target 70B', 'verify 5×'], cpu: 0.92, tags: [{ text: '1 weight read', tone: 'green' }] }),
          out: block(13, -2, { s: 3.6, h: 40, color: 'green', glyph: 'check', label: ['Exact Dist', '2–3× faster'] }),
        },
        links: {
          dm: link('draft', 'main', ['draft', 'main'], { label: '5 candidates' }),
          mo: link('main', 'out', ['main', 'out'], { label: 'accept / fix' }),
        },
        flows: [
          { route: ['dm'], kind: 'req', rate: 3.0, tag: 'DRAFT' },
          { route: ['mo'], kind: 'res', rate: 4.2 },
        ],
      },
    },
    {
      short: 'TP vs PP',
      chapter: 'tradeoff',
      title: 'Choose tensor parallelism inside a node, replicas across nodes',
      body: [
        '<span class="term">Tensor parallelism (TP)</span> splits each layer’s matrices across NVLink-linked GPUs, firing two all-reduces per layer to shrink latency. <span class="term">Pipeline parallelism (PP)</span> splits whole layers across nodes — lower bandwidth, higher microbatch latency.',
        'Rule of thumb: use TP only inside fast NVLink domains, and scale out horizontally with data-parallel replicas.',
      ],
      metrics: { ttft: 130, tps: 2400, gpuUtil: 86, vram: '320 GB' },
      scene: {
        entities: {
          tpz: zone(-15, -2, -8, 8, 'TP · NVLINK (900 GB/s)'),
          g1: block(-9, -5, { s: 3.5, h: 38, color: 'purple', glyph: 'cpu', label: ['GPU 0', 'half layer'] }),
          g2: block(-9, 5, { s: 3.5, h: 38, color: 'purple', glyph: 'cpu', label: ['GPU 1', 'half layer'] }),
          ppz: zone(2, 15, -8, 8, 'PP · ACROSS NODES'),
          n1: block(8, -5, { s: 3.5, h: 38, color: 'blue', glyph: 'server', label: ['Node A', 'L1–L40'] }),
          n2: block(8, 5, { s: 3.5, h: 38, color: 'blue', glyph: 'server', label: ['Node B', 'L41–L80'] }),
        },
        links: {
          gg: link('g1', 'g2', ['g1', 'g2'], { heads: 'both', label: 'all-reduce' }),
          nn: link('n1', 'n2', ['n1', 'n2'], { label: 'activations' }),
        },
        flows: [
          { route: ['gg'], kind: 'mine', rate: 4.0, bounce: true },
          { route: ['nn'], kind: 'heavy', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Disaggregate',
      chapter: 'solution',
      title: 'Disaggregate prefill and decode pools with fast KV transfer',
      body: [
        'Prefill wants massive FLOPs; decode wants smooth low-jitter HBM bandwidth. <span class="term">Disaggregated P/D serving</span> separates them into independent GPU pools.',
        'After prefill finishes, engines stream finished KV pages over RDMA/NVLink using layers like <b>NIXL or Mooncake</b> directly into a decode pool — stopping long prompts from freezing live chat.',
      ],
      metrics: { ttft: 120, tps: 2850, gpuUtil: 90, vram: '320 GB' },
      scene: {
        entities: {
          rtr: block(-14, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'signpost', label: ['P/D', 'Router'] }),
          pre: block(-2, -6, { s: 4.2, h: 46, color: 'blue', glyph: 'flame', label: ['Prefill Pool', 'FLOP-heavy'], cpu: 0.92 }),
          dec: block(-2, 6, { s: 4.2, h: 46, color: 'purple', glyph: 'waves', label: ['Decode Pool', 'zero jitter'], cpu: 0.88 }),
          kv: db(12, 0, { r: 2.0, h: 42, glyph: 'share', label: 'NIXL / RDMA', tags: [{ text: 'KV transfer', tone: 'green' }] }),
          burst: ghost(12, -9, 3.6, 36, 'DECODE +2 POOL'),
        },
        links: {
          rp: link('rtr', 'pre', ['rtr', 'pre']),
          pk: link('pre', 'kv', ['pre', 'kv'], { label: 'push KV' }),
          kd: link('kv', 'dec', ['kv', 'dec'], { label: 'pull KV' }),
          dr: link('dec', 'rtr', ['dec', 'rtr'], { style: 'dashed', label: 'tokens' }),
        },
        flows: [
          { route: ['rp'], kind: 'heavy', rate: 2.4 },
          { route: ['pk', 'kd'], kind: 'mine', rate: 3.4, tag: 'KV' },
          { route: ['dr'], kind: 'res', rate: 4.4 },
        ],
      },
    },
    {
      short: 'Autoscale',
      chapter: 'technique',
      title: 'Tune gpu-memory-utilization and scale on KV pressure, not CPU',
      body: [
        'In vLLM, set <code>--gpu-memory-utilization</code> (typically <b>0.85–0.92</b>) to hand remaining HBM after weights and CUDA graphs straight to PagedAttention blocks.',
        'Autoscale on <b>KV cache utilization, running queue depth, and TTFT/ITL SLOs</b> — Kubernetes host CPU stays flat even while GPUs melt.',
      ],
      metrics: { ttft: 115, tps: 2900, gpuUtil: 88, vram: '90% target' },
      scene: {
        entities: {
          prom: block(-12, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'activity', label: ['KV & Queue', 'Metrics'], tags: [{ text: 'not host CPU!', tone: 'amber' }] }),
          hpa: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'trendingUp', label: ['Autoscaler', 'TTFT SLO'], tags: [{ text: 'scale replicas', tone: 'green' }] }),
          fleet: block(12, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'server', label: ['vLLM Fleet', 'mem=0.90'], cpu: 0.88 }),
        },
        links: {
          ph: link('prom', 'hpa', ['prom', 'hpa']),
          hf: link('hpa', 'fleet', ['hpa', 'fleet'], { label: 'add pod' }),
        },
        flows: [
          { route: ['ph'], kind: 'mine', rate: 2.4 },
          { route: ['hf'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Modern GPU serving stack end to end',
      body: [
        'Production inference pairs continuous batching and chunked prefill with PagedAttention blocks, RadixAttention prefix reuse, FP8/INT4 quantization, speculative decoding, and disaggregated prefill/decode pools scaled on KV pressure.',
        'Next: keeping token bills under control in <b>Model Routing & Token FinOps</b>.',
      ],
      metrics: { ttft: 115, tps: 2900, gpuUtil: 88, vram: '90% target' },
      scene: {
        entities: {
          rtr: block(-14, 0, { s: 3.6, h: 42, color: 'green', glyph: 'gitBranch', label: ['Radix +', 'P/D Router'] }),
          pre: block(-2, -6, { s: 3.8, h: 42, color: 'blue', glyph: 'flame', label: ['Prefill', 'Chunked'] }),
          dec: block(-2, 6, { s: 4.0, h: 44, color: 'purple', glyph: 'zap', label: ['Decode', 'FP8 + Spec'] }),
          kv: db(12, 0, { r: 2.0, h: 42, glyph: 'boxes', label: 'Paged KV', tags: [{ text: 'NIXL · <4% waste', tone: 'green' }] }),
        },
        links: {
          rp: link('rtr', 'pre', ['rtr', 'pre']),
          rd: link('rtr', 'dec', ['rtr', 'dec']),
          pk: link('pre', 'kv', ['pre', 'kv']),
          dk: link('dec', 'kv', ['dec', 'kv'], { heads: 'both' }),
        },
        flows: [
          { route: ['rp'], kind: 'heavy', rate: 2.0 },
          { route: ['rd'], kind: 'req', rate: 3.0 },
          { route: ['pk', 'dk'], kind: 'mine', rate: 3.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: Model Routing & Token FinOps (12 steps)
// ---------------------------------------------------------------------------
const aiRoutingEconomics = lesson(
  'ai-routing-economics',
  'Model Routing & Token FinOps',
  'Stop burning margin on frontier models for trivial tickets — cascading, prompt-cache economics, batch APIs, budgets, quotas, and shadow evals.',
  6,
  'intermediate',
  ['tokCost', 'costPer1k', 'ttft', 'cacheHit'],
  [
    ['req', 'cheap route'],
    ['heavy', 'frontier fallback'],
    ['res', 'cached / trimmed'],
    ['poison', 'budget burn'],
    ['write', 'async batch'],
  ],
  [
    { text: 'Input vs output cost asymmetry and cost-per-solved-task', step: 2 },
    { text: 'Model cascading and routing small-first with frontier fallback', step: 3 },
    { text: 'Prompt caching prefix stability and 50%-off batch APIs', step: 5 },
    { text: 'Context trimming, reasoning budgets, and semantic cache traps', step: 8 },
    { text: 'Per-tenant token quotas, circuit breakers, and shadow evals', step: 10 },
  ],
  [
    {
      short: 'Frontier burn',
      chapter: 'problem',
      title: 'Sending 100% of traffic to frontier models destroys margin',
      body: [
        'In real apps, 70–80% of calls are simple classification, extraction, formatting, or FAQ lookups. Routing every request to your largest flagship model pays <b>10–40× too much</b> and adds needless latency.',
        'At scale, unchecked LLM spend quietly flips SaaS gross margins negative.',
      ],
      metrics: { tokCost: '$0.55', costPer1k: '$28.00', ttft: 980, cacheHit: 0 },
      scene: {
        entities: {
          traffic: crowd(-16, -10, -5, 5, 8, '80% easy tasks'),
          big: block(5, 0, { s: 5.0, h: 54, color: 'purple', glyph: 'sparkles', label: ['Frontier', 'Model'], heat: 0.78, tags: [{ text: '100% routed here', tone: 'red' }] }),
          bill: block(14, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'dollar', label: ['COGS', 'burning'], tags: [{ text: '−margin', tone: 'red' }] }),
        },
        links: {
          tb: link('traffic', 'big', ['traffic', 'big']),
          bc: link('big', 'bill', ['big', 'bill']),
        },
        flows: [
          { route: ['tb'], kind: 'heavy', rate: 3.8 },
          { route: ['bc'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: '5–6× output',
      chapter: 'insight',
      title: 'Output tokens often cost 5–6× more than input tokens',
      body: [
        'Remember serving physics: prompt tokens batch cleanly during prefill, while output tokens trickle sequentially through decode. Providers price that gap: <b>output often costs 5–6× input</b>; check the price list.',
        'Verbose apologies, bloated JSON keys, and unrequested chain-of-thought double your bill silently.',
      ],
      metrics: { tokCost: '$0.32', costPer1k: '$16.00', ttft: 820, cacheHit: 0 },
      scene: {
        entities: {
          inp: block(-11, -5, { s: 3.8, h: 38, color: 'blue', glyph: 'file', label: ['Input Tok', '1× price'], tags: [{ text: 'parallel prefill', tone: 'green' }] }),
          out: block(-11, 5, { s: 4.2, h: 48, color: 'orange', glyph: 'flame', label: ['Output Tok', '5–6× price'], heat: 0.68, tags: [{ text: 'serial decode', tone: 'red' }] }),
          meter: block(6, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'dollar', label: ['Token Bill', 'trim prose!'], tags: [{ text: 'concise = cheap', tone: 'amber' }] }),
          mix: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -352 }, 'Unrouted Token Spend Mix', [], {
            icon: 'dollar',
            chart: 'stack',
            segments: [
              { label: 'Output (5× rate) 58%', short: '58%', value: 58, tone: 'red' },
              { label: 'Uncached prefix 23%', short: '23%', value: 23, tone: 'amber' },
              { label: 'Tool bloat 12%', short: '12%', value: 12, tone: 'violet' },
              { label: 'Fresh input 7%', short: '7%', value: 7, tone: 'blue' },
            ],
            note: 'Trim output prose + pin prefix + truncate tools',
          }),
        },
        links: {
          im: link('inp', 'meter', ['inp', 'meter']),
          om: link('out', 'meter', ['out', 'meter']),
        },
        flows: [
          { route: ['im'], kind: 'req', rate: 1.8 },
          { route: ['om'], kind: 'poison', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Cost / task',
      chapter: 'insight',
      title: 'Optimize cost-per-solved-task, not cost-per-token',
      body: [
        'A model 5× cheaper per token needs three tries: $0.018 against $0.03 for one strong try. Add a $2 human fix when it fails and it is <b>far more expensive</b>. The failure costs, not the tokens.',
        'Always divide total spend (including retries and agent loops) by <b>successfully verified tasks</b>.',
      ],
      metrics: { tokCost: '$0.18', costPer1k: '$9.50', ttft: 540, cacheHit: 0 },
      scene: {
        entities: {
          cheap: block(-10, -5, { s: 3.8, h: 40, color: 'yellow', glyph: 'refresh', label: ['Tiny Loop', '3 tries'], heat: 0.55, tags: [{ text: '$0.018 + $2 fix', tone: 'amber' }] }),
          right: block(-10, 5, { s: 3.8, h: 40, color: 'green', glyph: 'check', label: ['Right-Sized', '1-shot'], tags: [{ text: 'net $0.03/solve', tone: 'green' }] }),
          out: block(8, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'target', label: ['Solved Task', 'eval passed'], tags: [{ text: 'cost / win', tone: 'green' }] }),
          kpi: panel({ x: 6, y: 0, z: 0, dx: -115, dy: -225 }, 'True Unit Economics', [
            '$/task = total tokens + retries',
            '       ÷ tasks passed eval',
            '= Measure solve rate together',
          ]),
        },
        links: {
          ck: link('cheap', 'out', ['cheap', 'out'], { style: 'dashed', label: 'retries' }),
          rk: link('right', 'out', ['right', 'out'], { label: '1 pass' }),
        },
        flows: [
          { route: ['ck'], kind: 'slow', rate: 2.0 },
          { route: ['rk'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Model router',
      chapter: 'solution',
      title: 'Cascade rules → small model → frontier fallback',
      body: [
        '<span class="term">Model routing</span> runs a fast classifier, heuristic, or regex first. Trivial intents hit a cheap small model; only low-confidence or high-complexity tasks escalate to the frontier tier.',
        'Routing 75% of requests down a tier cuts spend <b>60–70%</b> while preserving flagship quality on hard cases.',
      ],
      changes: ['+ Classifier / confidence router', '+ Small default, frontier fallback'],
      metrics: { tokCost: '$0.03', costPer1k: '$2.40', ttft: 240, cacheHit: 0 },
      scene: {
        entities: {
          reqs: crowd(-17, -12, -5, 5, 7, 'mixed queries'),
          rtr: block(-5, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'signpost', label: ['Router', 'Rules / Clf'], tags: [{ text: 'score difficulty', tone: 'amber' }] }),
          small: block(9, -6, { s: 4.0, h: 42, color: 'green', glyph: 'zap', label: ['Small Model', '75% traffic'], tags: [{ text: '10× cheaper', tone: 'green' }] }),
          big: block(9, 6, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['Frontier', '25% fallback'], tags: [{ text: 'hard cases', tone: 'violet' }] }),
        },
        links: {
          rr: link('reqs', 'rtr', ['reqs', 'rtr']),
          rs: link('rtr', 'small', ['rtr', 'small'], { label: '75%' }),
          rb: link('rtr', 'big', ['rtr', 'big'], { label: '25%' }),
        },
        flows: [
          { route: ['rr'], kind: 'req', rate: 3.6 },
          { route: ['rs'], kind: 'res', rate: 3.2 },
          { route: ['rb'], kind: 'heavy', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Prompt cache',
      chapter: 'technique',
      title: 'Pin stable prefixes to cut repeat input cost',
      body: [
        'A repeated exact prefix (system prompt, tools, docs) costs much less to <b>read from cache</b>. A cache write can cost extra, and entries expire. A changing timestamp at token 50 busts the cache.',
        'Order prompts strictly: <b>static system → tools → reference docs → user delta</b>.',
      ],
      metrics: { tokCost: '$0.02', costPer1k: '$0.95', ttft: 140, cacheHit: 84 },
      scene: {
        entities: {
          stat: block(-12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'lock', label: ['Static Prefix', 'sys + tools'], tags: [{ text: '84% cached', tone: 'green' }] }),
          dyn: block(0, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'clock', label: ['Dynamic Tail', 'user + time'], tags: [{ text: 'always last!', tone: 'amber' }] }),
          llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'zap', label: ['Provider', 'Prefix Hit'], tags: [{ text: 'cheap reads', tone: 'green' }] }),
        },
        links: {
          sd: link('stat', 'dyn', ['stat', 'dyn']),
          dl: link('dyn', 'llm', ['dyn', 'llm'], { label: 'reuse KV' }),
        },
        flows: [
          { route: ['sd', 'dl'], kind: 'res', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Batch APIs',
      chapter: 'technique',
      title: 'Shift offline jobs onto async batch APIs for 50% off',
      body: [
        'Nightly ticket tagging, doc enrichment, eval sweeps, and translation rarely need a 300 ms reply. Submit them through provider <span class="term">Batch APIs</span> (24-hour SLA) to cut token pricing in half and avoid stealing live rate-limit headroom.',
        'Separate interactive user traffic from bulk jobs automatically at the queue.',
      ],
      metrics: { tokCost: '$0.01', costPer1k: '$0.48', ttft: 140, cacheHit: 84 },
      scene: {
        entities: {
          jobs: db(-13, 0, { r: 1.9, h: 40, glyph: 'file', label: 'Offline Jobs', tags: [{ text: 'evals / tags', tone: 'paper' }] }),
          q: queue(-2, 0, 4, [1, 0]),
          batch: block(10, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'layers', label: ['Batch API', '50% discount'], tags: [{ text: '≤ 24h SLA', tone: 'green' }] }),
        },
        links: {
          jq: link('jobs', 'q', ['jobs', 'q']),
          qb: link('q', 'batch', ['q', 'batch'], { label: 'bulk JSONL' }),
        },
        flows: [
          { route: ['jq', 'qb'], kind: 'write', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Trim context',
      chapter: 'technique',
      title: 'Truncate tool outputs and trim bloated history ruthlessly',
      body: [
        'One raw SQL dump, giant stack trace, or HTML scrape pasted into an agent loop gets <b>re-sent on every subsequent turn</b> — turning a $0.01 run into $0.80.',
        'Truncate tool payloads to top rows, strip HTML boilerplate, and summarize older turns instead of replaying raw logs.',
      ],
      metrics: { tokCost: '$0.01', costPer1k: '$0.42', ttft: 130, cacheHit: 84 },
      scene: {
        entities: {
          raw: block(-12, 0, { s: 4.0, h: 46, color: 'orange', glyph: 'file', label: ['Raw Tool Out', '40k tokens'], heat: 0.7, tags: [{ text: 'repeats/turn', tone: 'red' }] }),
          trim: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'filter', label: ['Trimmer', 'schema / cap'], tags: [{ text: 'top 20 rows', tone: 'green' }] }),
          llm: block(12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'sparkles', label: ['LLM Call', '1.2k tokens'], tags: [{ text: '−95% bloat', tone: 'green' }] }),
        },
        links: {
          rt: link('raw', 'trim', ['raw', 'trim']),
          tl: link('trim', 'llm', ['trim', 'llm']),
        },
        flows: [
          { route: ['rt'], kind: 'heavy', rate: 3.0 },
          { route: ['tl'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Think budget',
      chapter: 'tradeoff',
      title: 'Cap reasoning effort per endpoint, not globally',
      body: [
        'Reasoning models can quietly burn 10,000 hidden thinking tokens on “format this date” when left at maximum effort.',
        'Expose explicit <span class="term">reasoning-effort budgets</span> (none / low / medium / high) keyed to task risk — fast non-thinking for extraction, deeper effort only for multi-step debugging.',
      ],
      metrics: { tokCost: '$0.02', costPer1k: '$0.46', ttft: 260, cacheHit: 82 },
      scene: {
        entities: {
          low: block(-11, -5, { s: 3.6, h: 38, color: 'green', glyph: 'zap', label: ['Low Effort', '0–256 tok'], tags: [{ text: 'CRUD / format', tone: 'green' }] }),
          high: block(-11, 5, { s: 3.8, h: 44, color: 'purple', glyph: 'cpu', label: ['High Effort', '4k–16k tok'], tags: [{ text: 'code / math', tone: 'violet' }] }),
          gate: block(6, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'gauge', label: ['Budget Cap', 'max_tokens'], tags: [{ text: 'no runaway', tone: 'green' }] }),
        },
        links: {
          lg: link('low', 'gate', ['low', 'gate']),
          hg: link('high', 'gate', ['high', 'gate']),
        },
        flows: [
          { route: ['lg'], kind: 'res', rate: 2.6 },
          { route: ['hg'], kind: 'heavy', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Cache caveats',
      chapter: 'tradeoff',
      title: 'Semantic response caches save pennies — and leak wrong answers',
      body: [
        'Reusing answers when query embeddings score high cosine similarity looks clever until “refund for <b>2024</b>” matches “refund for <b>2025</b>” or “can I <b>delete</b> X?” hits “can I <b>view</b> X?”.',
        'Reuse only when IDs, numbers, dates and “not” match exactly and similarity passes a tested threshold. Scope by <b>tenant and ACL group</b>, bypass mutable queries, and set short TTLs.',
      ],
      callout: {
        kind: 'warn',
        text: 'Never cache personalized, time-sensitive, or negated answers solely on loose embedding similarity.',
      },
      metrics: { tokCost: '$0.01', costPer1k: '$0.38', ttft: 110, cacheHit: 78 },
      scene: {
        entities: {
          q: device(-13, 0, { label: 'query', tags: [{ text: '"2025 refund?"', tone: 'amber' }] }),
          cache: block(0, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'zap', label: ['Sem Cache', 'match + score'], tags: [{ text: 'ACL + TTL key', tone: 'amber' }] }),
          ok: block(12, -5, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['Safe FAQ', 'hit!'] }),
          miss: block(12, 5, { s: 3.6, h: 38, color: 'blue', glyph: 'shield', label: ['Date / Neg', 'bypass'] }),
        },
        links: {
          qc: link('q', 'cache', ['q', 'cache']),
          co: link('cache', 'ok', ['cache', 'ok']),
          cm: link('cache', 'miss', ['cache', 'miss'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qc'], kind: 'req', rate: 2.6 },
          { route: ['co'], kind: 'res', rate: 1.8 },
          { route: ['cm'], kind: 'heavy', rate: 0.9 },
        ],
      },
    },
    {
      short: 'Quotas',
      chapter: 'technique',
      title: 'Enforce per-tenant token quotas and spend circuit breakers',
      body: [
        'Traditional RPS limits miss token skew: one attacker sending 100k-token prompts costs 1,000× a normal user. Track <b>input + output tokens per minute and daily USD caps</b> per tenant at the AI gateway.',
        'When spend spikes abnormally, trip a circuit breaker that degrades gracefully to a cheaper model or returns 429.',
      ],
      metrics: { tokCost: '$0.01', costPer1k: '$0.36', ttft: 120, cacheHit: 78 },
      scene: {
        entities: {
          ten: crowd(-16, -11, -5, 5, 6, 'noisy tenant'),
          gw: block(-3, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['AI Gateway', 'Token Bucket'], tags: [{ text: '$/tenant/day', tone: 'green' }] }),
          trip: block(11, -5, { s: 3.6, h: 38, color: 'yellow', glyph: 'zap', label: ['Downgrade', 'small model'] }),
          blk: block(11, 5, { s: 3.6, h: 38, color: 'orange', glyph: 'ban', label: ['HTTP 429', 'breaker'] }),
        },
        links: {
          tg: link('ten', 'gw', ['ten', 'gw']),
          gt: link('gw', 'trip', ['gw', 'trip']),
          gb: link('gw', 'blk', ['gw', 'blk'], { style: 'dashed' }),
        },
        flows: [
          { route: ['tg'], kind: 'poison', rate: 2.4 },
          { route: ['gt'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Shadow evals',
      chapter: 'technique',
      title: 'Shadow-test cheaper models on live traffic before switching',
      body: [
        'New smaller models launch every month. Before flipping production traffic, mirror a small sample asynchronously in <span class="term">shadow mode</span> — users keep the incumbent answer while an eval harness scores quality, schema pass rate, and cost.',
        'Cut over gradually via feature flags once the cheaper model matches your baseline.',
      ],
      metrics: { tokCost: '$0.01', costPer1k: '$0.32', ttft: 110, cacheHit: 80 },
      scene: {
        entities: {
          gw: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'share', label: ['Gateway', 'Mirror 5%'] }),
          prod: block(1, -5, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['Incumbent', 'served live'] }),
          shd: block(1, 5, { s: 3.8, h: 40, color: 'blue', glyph: 'flask', label: ['Candidate', 'shadow run'], tags: [{ text: '−70% cost?', tone: 'violet' }] }),
          ev: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Eval Judge', 'quality gate'] }),
        },
        links: {
          gp: link('gw', 'prod', ['gw', 'prod']),
          gs: link('gw', 'shd', ['gw', 'shd'], { style: 'dashed', label: 'async copy' }),
          pe: link('prod', 'ev', ['prod', 'ev']),
          se: link('shd', 'ev', ['shd', 'ev']),
        },
        flows: [
          { route: ['gp'], kind: 'res', rate: 3.0 },
          { route: ['gs', 'se'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'The token FinOps control plane',
      body: [
        'Measure cost-per-solved-task, watch 5–6× output pricing, route easy traffic to small models, pin cacheable prefixes, batch offline jobs, cap tool bloat and reasoning effort, enforce per-tenant token budgets, and validate upgrades in shadow mode.',
        'Next: when prompting hits its ceiling, shape weights directly in <b>SFT, LoRA, DPO, GRPO & Data</b>.',
      ],
      metrics: { tokCost: '$0.01', costPer1k: '$0.32', ttft: 110, cacheHit: 80 },
      scene: {
        entities: {
          gw: block(-14, 0, { s: 3.8, h: 44, color: 'green', glyph: 'shield', label: ['AI Gateway', 'Quotas + Log'] }),
          rtr: block(-3, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'signpost', label: ['Router +', 'Prefix Cache'] }),
          sm: block(10, -6, { s: 3.6, h: 38, color: 'blue', glyph: 'zap', label: ['Small / Batch', '80% jobs'] }),
          big: block(10, 6, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['Frontier', '20% hard'] }),
        },
        links: {
          gr: link('gw', 'rtr', ['gw', 'rtr']),
          rs: link('rtr', 'sm', ['rtr', 'sm']),
          rb: link('rtr', 'big', ['rtr', 'big']),
        },
        flows: [
          { route: ['gr', 'rs'], kind: 'res', rate: 3.0 },
          { route: ['rb'], kind: 'heavy', rate: 1.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 5: SFT, LoRA, DPO, GRPO & Data (12 steps)
// ---------------------------------------------------------------------------
const postTrainingFinetuning = lesson(
  'post-training-finetuning',
  'SFT, LoRA, DPO, GRPO & Data',
  'Modern post-training from first principles — when to fine-tune vs RAG, LoRA/QLoRA math, RLHF vs DPO vs GRPO, synthetic distillation, data hygiene, and multi-LoRA serving.',
  7,
  'advanced',
  ['ftQuality', 'vram', 'costPer1k', 'halluc'],
  [
    ['write', 'training data'],
    ['mine', 'adapter / gradient'],
    ['res', 'eval gain'],
    ['heavy', 'RL rollout'],
    ['poison', 'forgetting / rot'],
  ],
  [
    { text: 'Prompt vs RAG vs fine-tuning decision matrix', step: 0 },
    { text: 'SFT catastrophic forgetting, LoRA math (<1%), and QLoRA', step: 2 },
    { text: 'RLHF/PPO vs DPO vs GRPO for verifiable reasoning', step: 6 },
    { text: 'Distillation, data quality hygiene, and deduplication', step: 8 },
    { text: 'Serving multi-LoRA adapters and regression eval gates', step: 10 },
  ],
  [
    {
      short: 'When to tune',
      chapter: 'setup',
      title: 'Prompt for speed, RAG for facts, fine-tune for behavior',
      body: [
        'Fine-tuning is terrible for injecting rapidly changing facts — it still hallucinates and lags behind updates. Use <b>RAG</b> for fresh private knowledge.',
        'Reach for <span class="term">fine-tuning</span> when you need consistent tone, strict format, niche domain skill, or a distilled small model matching a frontier model at 10× lower cost.',
      ],
      metrics: { ftQuality: 74, vram: '80 GB', costPer1k: '$8.00', halluc: 'medium' },
      scene: {
        entities: {
          p: block(-12, -5, { s: 3.6, h: 38, color: 'green', glyph: 'file', label: ['Prompting', 'iterate fast'] }),
          r: block(-12, 5, { s: 3.6, h: 38, color: 'blue', glyph: 'search', label: ['RAG', 'fresh facts'] }),
          ft: block(2, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'cpu', label: ['Fine-Tune', 'style & skill'], tags: [{ text: 'cost / latency ↓', tone: 'green' }] }),
          mat: panel({ x: 0, y: 0, z: 0, dx: -193, dy: -391 }, 'Prompt vs RAG vs Fine-Tune', [], {
            icon: 'target',
            chart: 'matrix',
            cols: ['Fresh Facts', 'Format/Tone', 'Unit Cost'],
            rows: [
              { label: 'Prompt', cells: [{ text: 'paste ctx', tone: 'warn' }, { text: 'good', tone: 'info' }, { text: '$$ tok/req', tone: 'warn' }] },
              { label: 'RAG', cells: [{ text: 'live + cite', tone: 'good' }, { text: 'partial', tone: 'warn' }, { text: '$ index', tone: 'good' }] },
              { label: 'Fine-Tune', cells: [{ text: 'stale/lags', tone: 'bad' }, { text: 'locked-in', tone: 'good' }, { text: '$ small mdl', tone: 'good' }] },
            ],
          }),
        },
        links: {
          pf: link('p', 'ft', ['p', 'ft'], { style: 'dashed' }),
          rf: link('r', 'ft', ['r', 'ft'], { style: 'dashed' }),
        },
        flows: [
          { route: ['pf', 'rf'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'SFT & forget',
      chapter: 'technique',
      title: 'SFT teaches input→output pairs — but risks catastrophic forgetting',
      body: [
        '<span class="term">Supervised Fine-Tuning (SFT)</span> trains on curated <code>(prompt, ideal_response)</code> pairs with cross-entropy loss, shifting a raw base model into an instruction follower.',
        'Updating 100% of weights aggressively overfits narrow datasets and causes <b>catastrophic forgetting</b> — wiping out general coding or reasoning skills learned during pretraining.',
      ],
      metrics: { ftQuality: 81, vram: 'VRAM full', costPer1k: '$2.40', halluc: 'medium' },
      scene: {
        entities: {
          data: db(-13, 0, { r: 1.9, h: 40, glyph: 'file', label: 'SFT Pairs', tags: [{ text: 'gold replies', tone: 'paper' }] }),
          base: block(0, 0, { s: 4.6, h: 50, color: 'purple', glyph: 'cpu', label: ['Full SFT', 'all weights'], heat: 0.65, tags: [{ text: 'massive VRAM', tone: 'red' }] }),
          fgt: block(13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'alert', label: ['Forgetting', 'general drop'], tags: [{ text: 'mix general data', tone: 'amber' }] }),
        },
        links: {
          db: link('data', 'base', ['data', 'base']),
          bf: link('base', 'fgt', ['base', 'fgt'], { style: 'dashed' }),
        },
        flows: [
          { route: ['db'], kind: 'write', rate: 2.6 },
          { route: ['bf'], kind: 'poison', rate: 1.4 },
        ],
      },
    },
    {
      short: 'LoRA math',
      chapter: 'solution',
      title: 'LoRA freezes the base and trains tiny low-rank A × B adapters',
      body: [
        'Fine-tuning updates turn out to be surprisingly low-rank. <span class="term">LoRA</span> freezes weight matrix <code>W</code> and attaches two tiny matrices <code>A (d×r)</code> and <code>B (r×d)</code> where rank <code>r = 8–64</code>.',
        'At <code>d = 4096, r = 16</code>, LoRA trains <b>0.78%</b> of the matrix — shrinking optimizer states dramatically and merging cleanly at zero inference cost.',
      ],
      metrics: { ftQuality: 82, vram: '32 GB', costPer1k: '$1.80', halluc: 'low' },
      scene: {
        entities: {
          base: block(-11, 0, { s: 4.4, h: 48, color: 'slab', glyph: 'lock', label: ['Frozen W', '4096 × 4096'], tags: [{ text: '16.7M frozen', tone: 'paper' }] }),
          ab: block(2, 0, { s: 3.8, h: 40, color: 'green', glyph: 'gitBranch', label: ['A × B', 'rank r = 16'], tags: [{ text: '131K params!', tone: 'green' }] }),
          out: block(13, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'merge', label: ['W + ΔW', 'adapter'], tags: [{ text: '0.78% trained', tone: 'green' }] }),
          scale: panel({ x: 0, y: 0, z: 0, dx: -154, dy: -343 }, 'LoRA Param % vs Rank r (d = 4096)', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0,
            maxX: 64,
            maxY: 4,
            yMaxLabel: '4%',
            yMinLabel: '0%',
            xMinLabel: 'r=0',
            xMaxLabel: 'r=64',
            xLabel: 'adapter rank r (vs 100% full)',
            threshold: 0.78,
            thresholdLabel: 'r=16: 0.78%',
            series: [
              { label: 'LoRA A×B %', tone: 'green', points: [[4, 0.2], [8, 0.39], [16, 0.78], [32, 1.56], [64, 3.13]] },
            ],
          }),
        },
        links: {
          bo: link('base', 'out', ['base', 'out']),
          ao: link('ab', 'out', ['ab', 'out'], { label: 'add ΔW' }),
        },
        flows: [
          { route: ['ao'], kind: 'mine', rate: 3.2 },
        ],
      },
    },
    {
      short: 'QLoRA',
      chapter: 'technique',
      title: 'QLoRA stacks BF16 adapters atop a 4-bit NF4 base model',
      body: [
        '<span class="term">QLoRA</span> quantizes frozen base weights into 4-bit <b>NormalFloat (NF4)</b> with double quantization and paged optimizers, while running forward/backward math through BF16 LoRA adapters.',
        'That lets teams fine-tune a 70B model on a single 48 GB GPU instead of a multi-node training cluster.',
      ],
      metrics: { ftQuality: 81, vram: '46 GB', costPer1k: '$1.60', halluc: 'low' },
      scene: {
        entities: {
          nf4: db(-12, 0, { r: 2.0, h: 42, glyph: 'boxes', label: '4-bit NF4', tags: [{ text: 'frozen 70B', tone: 'violet' }] }),
          bf16: block(1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['BF16 LoRA', 'compute'], tags: [{ text: 'adapters only', tone: 'green' }] }),
          gpu: block(13, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'cpu', label: ['Single GPU', '48 GB'], tags: [{ text: 'matches LoRA', tone: 'green' }] }),
        },
        links: {
          nb: link('nf4', 'bf16', ['nf4', 'bf16'], { label: 'dequant on fly' }),
          bg: link('bf16', 'gpu', ['bf16', 'gpu']),
        },
        flows: [
          { route: ['nb'], kind: 'mine', rate: 2.4 },
          { route: ['bg'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'RLHF & PPO',
      chapter: 'problem',
      title: 'Classic RLHF aligns preferences — at high engineering complexity',
      body: [
        'SFT teaches imitation, not taste. <span class="term">RLHF</span> collects human comparisons, trains a separate <b>reward model</b>, then optimizes the policy with <b>PPO</b> constrained by a KL-divergence penalty to a frozen reference model.',
        'Hosting four models simultaneously invites memory pain, hyperparameter fragility, and <b>reward hacking</b> (verbosity spam).',
      ],
      metrics: { ftQuality: 86, vram: 'VRAM full', costPer1k: '$1.40', halluc: 'low' },
      scene: {
        entities: {
          pol: block(-12, -5, { s: 3.6, h: 38, color: 'purple', glyph: 'bot', label: ['Policy', 'LLM'] }),
          ref: block(-12, 5, { s: 3.6, h: 38, color: 'slab', glyph: 'lock', label: ['Ref Model', 'KL penalty'] }),
          rm: block(1, -5, { s: 3.8, h: 40, color: 'orange', glyph: 'target', label: ['Reward', 'Model'], heat: 0.55, tags: [{ text: 'hack risk', tone: 'red' }] }),
          ppo: block(12, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'refresh', label: ['PPO + Critic', '4 models!'], tags: [{ text: 'hard to tune', tone: 'amber' }] }),
        },
        links: {
          pr: link('pol', 'rm', ['pol', 'rm']),
          rp: link('rm', 'ppo', ['rm', 'ppo']),
          fp: link('ref', 'ppo', ['ref', 'ppo'], { style: 'dashed', label: 'KL leash' }),
        },
        flows: [
          { route: ['pr', 'rp'], kind: 'heavy', rate: 2.0 },
        ],
      },
    },
    {
      short: 'DPO',
      chapter: 'solution',
      title: 'DPO trains directly on preference pairs without a reward model',
      body: [
        '<span class="term">Direct Preference Optimization (DPO)</span> derives a closed-form loss from the RLHF objective. Given <code>(prompt, chosen, rejected)</code> triples, it boosts the log-odds of <i>chosen</i> relative to <i>rejected</i> against a frozen reference copy.',
        'No reward model, no PPO rollouts — just stable offline optimization that teams actually ship.',
      ],
      metrics: { ftQuality: 87, vram: '48 GB', costPer1k: '$1.20', halluc: 'low' },
      scene: {
        entities: {
          pairs: db(-13, 0, { r: 1.9, h: 40, glyph: 'listChecks', label: 'Chosen / Rej', tags: [{ text: 'pref pairs', tone: 'paper' }] }),
          dpo: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'split', label: ['DPO Loss', 'no RM / PPO'], tags: [{ text: 'ref ratio', tone: 'green' }] }),
          pol: block(13, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'sparkles', label: ['Aligned', 'Policy'], tags: [{ text: 'stable run', tone: 'green' }] }),
        },
        links: {
          pd: link('pairs', 'dpo', ['pairs', 'dpo']),
          dp: link('dpo', 'pol', ['dpo', 'pol']),
        },
        flows: [
          { route: ['pd'], kind: 'write', rate: 2.4 },
          { route: ['dp'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'GRPO',
      chapter: 'solution',
      title: 'GRPO uses group-relative scoring for verifiable reasoning',
      body: [
        'For tasks with deterministic checks — unit tests, math answers, SQL execution — <span class="term">GRPO</span> (popularized by DeepSeek-R1-style training) samples a <b>group of G replies</b> per prompt and scores them relative to the group mean.',
        'No separate value/critic network needed: above-average verified solutions get reinforced directly.',
      ],
      callout: {
        kind: 'insight',
        text: 'Whenever you can write a fast unit-test or math verifier, RL with verifiable rewards (RLVR) scales cleanly.',
      },
      metrics: { ftQuality: 92, vram: '56 GB', costPer1k: '$0.95', halluc: 'low' },
      scene: {
        entities: {
          grp: block(-12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'share', label: ['Sample G=8', 'rollouts'] }),
          ver: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'check', label: ['Verifier', 'tests / math'], tags: [{ text: '0 or 1 reward', tone: 'green' }] }),
          adv: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'trendingUp', label: ['Group Adv', 'no critic!'], tags: [{ text: 'R1-style RL', tone: 'violet' }] }),
        },
        links: {
          gv: link('grp', 'ver', ['grp', 'ver'], { label: 'G replies' }),
          va: link('ver', 'adv', ['ver', 'adv'], { label: 'norm vs mean' }),
        },
        flows: [
          { route: ['gv'], kind: 'heavy', rate: 3.0 },
          { route: ['va'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Distillation',
      chapter: 'technique',
      title: 'Distill a frontier teacher into a fast small specialist',
      body: [
        'Generate high-quality traces and edge-case examples from a frontier teacher (checking terms of service), verify every output automatically, and SFT a 3B–8B student model.',
        '<span class="term">Synthetic distillation</span> routinely captures 95%+ of teacher accuracy on narrow tasks at <b>10–20× lower latency and cost</b>.',
      ],
      metrics: { ftQuality: 91, vram: '16 GB', costPer1k: '$0.38', halluc: 'low' },
      scene: {
        entities: {
          t: block(-12, 0, { s: 4.4, h: 50, color: 'purple', glyph: 'sparkles', label: ['Teacher', 'Frontier'] }),
          fil: block(0, 0, { s: 3.8, h: 42, color: 'green', glyph: 'filter', label: ['Verify Filter', 'keep valid'] }),
          s: block(12, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'zap', label: ['Student 8B', '15× cheaper'], tags: [{ text: '95% parity', tone: 'green' }] }),
        },
        links: {
          tf: link('t', 'fil', ['t', 'fil'], { label: 'synth traces' }),
          fs: link('fil', 's', ['fil', 's'], { label: 'SFT student' }),
        },
        flows: [
          { route: ['tf'], kind: 'write', rate: 2.4 },
          { route: ['fs'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Data hygiene',
      chapter: 'insight',
      title: 'Data quality crushes raw example count every single time',
      body: [
        'A clean 2,000-example dataset beats 200,000 noisy scraped chats. Run <b>exact & MinHash deduplication</b>, strip broken tool JSON, normalize chat templates identically to inference, and check for <b>eval contamination</b>.',
        'One formatting bug between train and serve ruins an entire run.',
      ],
      metrics: { ftQuality: 93, vram: '16 GB', costPer1k: '$0.36', halluc: 'rare' },
      scene: {
        entities: {
          raw: db(-13, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Raw Logs', tags: [{ text: 'dupes + noise', tone: 'amber' }] }),
          cln: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'scan', label: ['Dedupe +', 'Decontam'], tags: [{ text: 'MinHash + lint', tone: 'green' }] }),
          gold: db(12, 0, { r: 1.9, h: 40, glyph: 'listChecks', label: 'Gold Split', tags: [{ text: 'same template', tone: 'green' }] }),
        },
        links: {
          rc: link('raw', 'cln', ['raw', 'cln']),
          cg: link('cln', 'gold', ['cln', 'gold']),
        },
        flows: [
          { route: ['rc'], kind: 'write', rate: 2.8 },
          { route: ['cg'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Multi-LoRA',
      chapter: 'technique',
      title: 'Serve dozens of customer LoRA adapters atop one base model',
      body: [
        'Deploying 50 full fine-tuned copies wastes 50× VRAM. Engines like vLLM and LoRAX keep <b>one shared frozen base</b> in HBM and swap lightweight megabyte-scale <span class="term">LoRA adapters</span> per request inside the same continuous batch.',
        'Per-tenant customization stays cheap and fast.',
      ],
      metrics: { ftQuality: 93, vram: '22 GB (50 LoRAs)', costPer1k: '$0.34', halluc: 'rare' },
      scene: {
        entities: {
          a1: block(-13, -9, { s: 3.2, h: 32, color: 'yellow', glyph: 'key', label: ['Tenant A', '40 MB'] }),
          a2: block(-13, 0, { s: 3.2, h: 32, color: 'green', glyph: 'key', label: ['Tenant B', '40 MB'] }),
          a3: block(-13, 9, { s: 3.2, h: 32, color: 'blue', glyph: 'key', label: ['Tenant C', '40 MB'] }),
          base: block(4, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'cpu', label: ['Shared Base', 'batched'], tags: [{ text: 'swap per req', tone: 'green' }] }),
        },
        links: {
          l1: link('a1', 'base', ['a1', 'base']),
          l2: link('a2', 'base', ['a2', 'base']),
          l3: link('a3', 'base', ['a3', 'base']),
        },
        flows: [
          { route: ['l1'], kind: 'mine', rate: 1.6 },
          { route: ['l2'], kind: 'res', rate: 1.6 },
          { route: ['l3'], kind: 'req', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Eval gates',
      chapter: 'tradeoff',
      title: 'Gate every checkpoint against both target wins and base regressions',
      body: [
        'Fine-tuning that boosts invoice extraction from 72% to 94% can quietly break refusal safety or multi-turn coding. Compare every checkpoint side-by-side against the <b>untuned base</b> across target evals, general capability, and safety suites.',
        'Promote weights only when net regressions stay inside budget.',
      ],
      metrics: { ftQuality: 93, vram: '22 GB', costPer1k: '$0.34', halluc: 'rare' },
      scene: {
        entities: {
          cand: block(-12, -5, { s: 3.8, h: 40, color: 'purple', glyph: 'flask', label: ['Checkpoint', 'v3 LoRA'] }),
          base: block(-12, 5, { s: 3.8, h: 40, color: 'slab', glyph: 'server', label: ['Base Model', 'control'] }),
          suite: block(1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'listChecks', label: ['Eval Harness', 'task + safety'] }),
          ship: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Promote', 'zero reg'] }),
        },
        links: {
          cs: link('cand', 'suite', ['cand', 'suite']),
          bs: link('base', 'suite', ['base', 'suite']),
          ss: link('suite', 'ship', ['suite', 'ship']),
        },
        flows: [
          { route: ['cs'], kind: 'req', rate: 2.0 },
          { route: ['bs'], kind: 'mine', rate: 2.0 },
          { route: ['ss'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'The post-training lifecycle',
      body: [
        'Tune only after prompting and RAG plateau. Curate spotless, decontaminated data; adapt cheaply with LoRA/QLoRA; align preferences with DPO or verifiable reasoning with GRPO; distill small specialists; serve multi-LoRA batches; and gate every checkpoint against regressions.',
        'Next module: putting models to work with <b>Context Engineering & JSON Schemas</b>.',
      ],
      metrics: { ftQuality: 93, vram: '22 GB', costPer1k: '$0.34', halluc: 'rare' },
      scene: {
        entities: {
          data: db(-14, 0, { r: 1.8, h: 38, glyph: 'listChecks', label: 'Clean Data' }),
          sft: block(-4, 0, { s: 3.8, h: 42, color: 'green', glyph: 'gitBranch', label: ['SFT / QLoRA', '<1% params'] }),
          rl: block(6, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'trendingUp', label: ['DPO / GRPO', 'align + RLVR'] }),
          srv: block(15, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'server', label: ['Multi-LoRA', 'Eval gated'] }),
        },
        links: {
          ds: link('data', 'sft', ['data', 'sft']),
          sr: link('sft', 'rl', ['sft', 'rl']),
          rs: link('rl', 'srv', ['rl', 'srv']),
        },
        flows: [
          { route: ['ds'], kind: 'write', rate: 2.2 },
          { route: ['sr'], kind: 'mine', rate: 2.2 },
          { route: ['rs'], kind: 'res', rate: 2.2 },
        ],
      },
    },
  ],
);

export const AI_INFRA_LESSONS = {
  'llm-fundamentals': llmFundamentals,
  'llm-inference': llmInference,
  'llm-serving-scale': llmServingScale,
  'ai-routing-economics': aiRoutingEconomics,
  'post-training-finetuning': postTrainingFinetuning,
};
