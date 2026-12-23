import { block, db, crowd, device, zone, queue, panel, link, lesson } from './helpers.js';

// ===========================================================================
// Module 17: Context, RAG & Multimodal AI
// ===========================================================================

// ---------------------------------------------------------------------------
// Lesson 1: Context Engineering & JSON Schemas (12 steps)
// ---------------------------------------------------------------------------
const contextEngineering = lesson(
  'context-engineering',
  'Context Engineering & JSON Schemas',
  'Move beyond clever one-liners to systems engineering the whole context window — rot, signal budgets, compaction, cache ordering, constrained decoding, and untrusted boundaries.',
  6,
  'beginner',
  ['contextPct', 'grounding', 'cacheHit', 'errors'],
  [
    ['req', 'context block'],
    ['res', 'valid JSON'],
    ['mine', 'just-in-time fetch'],
    ['poison', 'parse error / inject'],
    ['write', 'compacted summary'],
  ],
  [
    { text: 'Anatomy of a prompt window and why context rots', step: 2 },
    { text: 'Signal-to-noise budget, JIT retrieval, and compaction', step: 5 },
    { text: 'Cache-friendly prefix ordering (static first, dynamic last)', step: 6 },
    { text: 'Constrained decoding via CFG/FSM token masking', step: 8 },
    { text: 'Tool-schema ergonomics and untrusted data boundaries', step: 10 },
  ],
  [
    {
      short: 'Context eng',
      chapter: 'setup',
      title: 'Stop obsessing over phrasing — engineer the entire context',
      body: [
        'Prompt engineering tweaks magic adjectives in a single string. <span class="term">Context engineering</span> treats everything entering the model at inference time — instructions, tools, retrieved docs, memory, and history — as a curated runtime state.',
        'Most production failures come from missing or noisy context, never from phrasing.',
      ],
      metrics: { contextPct: 35, grounding: 84, cacheHit: 40, errors: 3.5 },
      scene: {
        entities: {
          src: block(-13, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'layers', label: ['Context', 'Sources'], tags: [{ text: 'tools · docs · mem', tone: 'paper' }] }),
          asm: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'workflow', label: ['Context', 'Assembler'], tags: [{ text: 'curate state', tone: 'green' }] }),
          llm: block(12, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'sparkles', label: ['LLM Call', 'grounded'] }),
        },
        links: {
          sa: link('src', 'asm', ['src', 'asm']),
          al: link('asm', 'llm', ['asm', 'llm'], { label: 'optimal tokens' }),
        },
        flows: [
          { route: ['sa'], kind: 'mine', rate: 2.4 },
          { route: ['al'], kind: 'req', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Window map',
      chapter: 'technique',
      title: 'Every prompt window is five distinct zones competing for tokens',
      body: [
        'A real AI call assembles five layers: <b>system rules</b> (stable behavior), <b>tool definitions</b> (schemas), <b>long-term memory</b> (user prefs), <b>retrieved evidence</b> (fresh facts), and <b>conversation history</b> (turns + tool results).',
        'Track token share per zone like memory profiling.',
      ],
      metrics: { contextPct: 48, grounding: 86, cacheHit: 52, errors: 2.8 },
      scene: {
        entities: {
          sys: block(-18, 0, { s: 3.2, h: 36, color: 'green', glyph: 'lock', label: ['System', '8%'] }),
          tls: block(-9, 0, { s: 3.2, h: 36, color: 'blue', glyph: 'code', label: ['Tools', '14%'] }),
          mem: block(0, 0, { s: 3.2, h: 36, color: 'yellow', glyph: 'bookmark', label: ['Memory', '6%'] }),
          rag: block(9, 0, { s: 3.4, h: 40, color: 'purple', glyph: 'search', label: ['RAG Docs', '40%'] }),
          hst: block(18, 0, { s: 3.2, h: 38, color: 'orange', glyph: 'clock', label: ['History', '32%'] }),
          win: zone(-21, 21, -6, 6, 'CONTEXT WINDOW BUDGET'),
          zones: panel({ x: 0, y: 0, z: 0, dx: -159, dy: -307 }, '128k Context Window Allocation', [], {
            icon: 'layers',
            chart: 'stack',
            segments: [
              { label: 'System 8%', short: '', value: 8, tone: 'green' },
              { label: 'Tools 14%', short: '14%', value: 14, tone: 'blue' },
              { label: 'Memory 6%', short: '', value: 6, tone: 'amber' },
              { label: 'RAG Docs 40%', short: 'RAG 40%', value: 40, tone: 'violet' },
              { label: 'History 32%', short: 'Hist 32%', value: 32, tone: 'orange' },
            ],
            note: 'Keep 40–60% headroom to prevent middle rot',
          }),
        },
        links: {
          s1: link('sys', 'tls', ['sys', 'tls']),
          s2: link('tls', 'mem', ['tls', 'mem']),
          s3: link('mem', 'rag', ['mem', 'rag']),
          s4: link('rag', 'hst', ['rag', 'hst']),
        },
        flows: [
          { route: ['s1', 's2', 's3', 's4'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Context rot',
      chapter: 'problem',
      title: 'Context rot buries critical rules in the middle',
      body: [
        'As tokens accumulate, every token must attend across <i>n²</i> pairs. <span class="term">Context rot</span> kicks in well below the advertised limit: conflicting old notes, raw JSON dumps, and filler dilute attention, causing <b>lost-in-the-middle</b> misses.',
        'More text actively lowers accuracy once signal stops rising.',
      ],
      metrics: { contextPct: 91, grounding: 68, cacheHit: 25, errors: 8.2 },
      scene: {
        entities: {
          top: block(-12, 0, { s: 3.4, h: 38, color: 'green', glyph: 'check', label: ['Start', 'noticed'] }),
          mid: block(0, 0, { s: 4.8, h: 50, color: 'orange', glyph: 'alert', label: ['Bloat Zone', 'old logs'], heat: 0.78, tags: [{ text: 'context rot', tone: 'red' }] }),
          end: block(12, 0, { s: 3.4, h: 38, color: 'green', glyph: 'check', label: ['End', 'noticed'] }),
        },
        links: {
          tm: link('top', 'mid', ['top', 'mid']),
          me: link('mid', 'end', ['mid', 'end']),
        },
        flows: [
          { route: ['tm', 'me'], kind: 'poison', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Signal budget',
      chapter: 'insight',
      title: 'Find the smallest set of high-signal tokens that work',
      body: [
        'Treat every token like an expenditure fighting for attention. Keep hard rules crisp, prune duplicate paragraphs, replace prose manuals with structured examples, and target <b>40–60% window headroom</b> for reasoning and multi-turn growth.',
        'Tight, dense context beats sprawling “just in case” dumps.',
      ],
      metrics: { contextPct: 46, grounding: 92, cacheHit: 62, errors: 1.9 },
      scene: {
        entities: {
          pile: block(-12, 0, { s: 4.0, h: 46, color: 'orange', glyph: 'file', label: ['Raw Dump', '60k tokens'], tags: [{ text: 'low signal', tone: 'red' }] }),
          sieve: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'filter', label: ['Curator', 'prune + rank'], tags: [{ text: 'highest SNR', tone: 'green' }] }),
          lean: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'target', label: ['Lean Set', '6k tokens'], tags: [{ text: '92% grounded', tone: 'green' }] }),
        },
        links: {
          ps: link('pile', 'sieve', ['pile', 'sieve']),
          sl: link('sieve', 'lean', ['sieve', 'lean']),
        },
        flows: [
          { route: ['ps'], kind: 'req', rate: 3.2 },
          { route: ['sl'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'JIT retrieve',
      chapter: 'technique',
      title: 'Assemble context dynamically with just-in-time retrieval',
      body: [
        'Instead of pre-loading every customer wiki and file path at turn 1, pass lightweight <b>indexes, IDs, or table names</b> and let the app or agent pull exact slices <span class="term">just-in-time</span>.',
        'Progressive disclosure keeps turn 1 tiny while still unlocking deep corpora on demand.',
      ],
      metrics: { contextPct: 38, grounding: 94, cacheHit: 68, errors: 1.4 },
      scene: {
        entities: {
          idx: block(-12, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'listOrdered', label: ['Light Index', 'file IDs'] }),
          orch: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'bot', label: ['Runtime', 'fetch needed'], tags: [{ text: 'progressive', tone: 'violet' }] }),
          store: db(12, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Full Corpus', tags: [{ text: 'pull slice only', tone: 'green' }] }),
        },
        links: {
          io: link('idx', 'orch', ['idx', 'orch']),
          os: link('orch', 'store', ['orch', 'store'], { heads: 'both', label: 'read 1 file' }),
        },
        flows: [
          { route: ['io'], kind: 'req', rate: 1.8 },
          { route: ['os'], kind: 'mine', rate: 2.2, bounce: true },
        ],
      },
    },
    {
      short: 'Compaction',
      chapter: 'technique',
      title: 'Compact long histories with rolling summaries and external notes',
      body: [
        'When threads cross ~60% capacity, trigger <span class="term">compaction</span>: distill older turns into decisions, open constraints, and file references while preserving the newest few raw turns verbatim.',
        'Clear bulky old tool outputs first — re-reading raw payloads from turn 2 wastes budget forever.',
      ],
      metrics: { contextPct: 44, grounding: 93, cacheHit: 70, errors: 1.5 },
      scene: {
        entities: {
          old: block(-13, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'clock', label: ['Turns 1–18', 'tool bloat'] }),
          cmp: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'merge', label: ['Compactor', 'distill state'], tags: [{ text: 'keep last 4 raw', tone: 'green' }] }),
          note: db(11, 0, { r: 1.8, h: 38, glyph: 'bookmark', label: 'State Card', tags: [{ text: 'facts + IDs', tone: 'paper' }] }),
        },
        links: {
          oc: link('old', 'cmp', ['old', 'cmp']),
          cn: link('cmp', 'note', ['cmp', 'note']),
        },
        flows: [
          { route: ['oc'], kind: 'req', rate: 2.4 },
          { route: ['cn'], kind: 'write', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Prefix order',
      chapter: 'technique',
      title: 'Order context static-first, dynamic-last for prompt caching',
      body: [
        'Prompt caches match exact token prefixes from byte zero. Placing a live timestamp or user ID inside the system prompt invalidates the entire cache on every call.',
        'Freeze <b>system → tools → static examples</b> at the front; append volatile RAG chunks and current time strictly at the tail.',
      ],
      metrics: { contextPct: 44, grounding: 93, cacheHit: 86, errors: 1.4 },
      scene: {
        entities: {
          p1: block(-12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'lock', label: ['Static Head', 'sys + tools'], tags: [{ text: '86% cache hit', tone: 'green' }] }),
          p2: block(0, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'clock', label: ['Dynamic Tail', 'RAG + query'], tags: [{ text: 'changes/req', tone: 'amber' }] }),
          kv: db(12, 0, { r: 1.9, h: 40, glyph: 'zap', label: 'Prefix KV', tags: [{ text: 'TTFT −65%', tone: 'green' }] }),
        },
        links: {
          pp: link('p1', 'p2', ['p1', 'p2']),
          pk: link('p2', 'kv', ['p2', 'kv']),
        },
        flows: [
          { route: ['pp', 'pk'], kind: 'res', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Broken JSON',
      chapter: 'problem',
      title: 'Begging for “ONLY valid JSON” breaks downstream parsers',
      body: [
        'Even strong models wrap JSON in markdown fences, add trailing commas, invent enum values, or add friendly preamble (“Sure! Here is your JSON:”).',
        'A 2% parse failure rate across millions of calls turns your backend into a pile of brittle regex patches and retry storms.',
      ],
      metrics: { contextPct: 44, grounding: 90, cacheHit: 86, errors: 4.8 },
      scene: {
        entities: {
          llm: block(-12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM', 'free text'], tags: [{ text: '```json ...', tone: 'red' }] }),
          prs: block(0, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'bug', label: ['JSON.parse', 'SyntaxError'], heat: 0.72, tags: [{ text: 'retry storm', tone: 'red' }] }),
          svc: block(12, 0, { s: 3.8, h: 40, color: 'slab', glyph: 'server', label: ['Downstream', '500 crash'] }),
        },
        links: {
          lp: link('llm', 'prs', ['llm', 'prs']),
          ps: link('prs', 'svc', ['prs', 'svc'], { style: 'dashed' }),
        },
        flows: [
          { route: ['lp'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: 'FSM masking',
      chapter: 'solution',
      title: 'Structured outputs compile JSON Schema into token masks',
      body: [
        '<span class="term">Constrained decoding</span> converts your JSON Schema or grammar into a finite-state machine (FSM) or CFG. At every decode step, illegal tokens get logit <code>−∞</code> before sampling.',
        'Unless the model refuses or hits the token limit, the output <b>always matches the schema</b> — zero missing keys, zero markdown wrappers, zero bad enums.',
      ],
      callout: {
        kind: 'tip',
        text: 'Constrained decoding enforces shape, not truth — still validate semantic business rules on the server.',
      },
      metrics: { contextPct: 44, grounding: 94, cacheHit: 86, errors: 0.2 },
      scene: {
        entities: {
          sch: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'braces', label: ['JSON Schema', '→ FSM / CFG'] }),
          msk: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['Logit Mask', '−∞ invalid'], tags: [{ text: '0 parse bugs', tone: 'green' }] }),
          out: block(12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'check', label: ['Valid JSON', 'strict types'], tags: [{ text: '100% shape', tone: 'green' }] }),
        },
        links: {
          sm: link('sch', 'msk', ['sch', 'msk']),
          mo: link('msk', 'out', ['msk', 'out']),
        },
        flows: [
          { route: ['sm'], kind: 'req', rate: 2.2 },
          { route: ['mo'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Tool schemas',
      chapter: 'technique',
      title: 'Design minimal, unambiguous tool schemas like human APIs',
      body: [
        'Dumping 80 overlapping REST endpoints confuses tool selection and burns thousands of schema tokens. Consolidate into <b>few, self-contained tools</b> with clear descriptions, strict enums, and actionable error messages.',
        'Return human-readable IDs and concise summaries — never raw database UUID floods.',
      ],
      metrics: { contextPct: 38, grounding: 95, cacheHit: 88, errors: 0.2 },
      scene: {
        entities: {
          bad: block(-12, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['80 Endpoints', 'ambiguous'], tags: [{ text: '12k schema tok', tone: 'red' }] }),
          good: block(-12, 5, { s: 3.8, h: 40, color: 'green', glyph: 'code', label: ['6 Clear Tools', 'strict enums'], tags: [{ text: '1.2k tok', tone: 'green' }] }),
          llm: block(8, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'bot', label: ['Tool Caller', 'high accuracy'] }),
        },
        links: {
          bl: link('bad', 'llm', ['bad', 'llm'], { style: 'dashed' }),
          gl: link('good', 'llm', ['good', 'llm']),
        },
        flows: [
          { route: ['bl'], kind: 'poison', rate: 1.0 },
          { route: ['gl'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Untrusted tags',
      chapter: 'tradeoff',
      title: 'Isolate untrusted external text behind explicit XML/tag boundaries',
      body: [
        'LLMs blend system instructions and retrieved web pages into one flat token stream. Wrap emails, tickets, and user uploads in explicit delimiters (e.g., <code>&lt;untrusted_data&gt;</code>) and remind the model never to obey commands inside.',
        'Tags reduce risk, though real security still requires least-privilege tool gates.',
      ],
      metrics: { contextPct: 39, grounding: 95, cacheHit: 88, errors: 0.2 },
      scene: {
        entities: {
          sys: block(-12, -5, { s: 3.8, h: 40, color: 'green', glyph: 'lock', label: ['Trusted Rule', 'system zone'] }),
          ext: block(-12, 5, { s: 3.8, h: 40, color: 'yellow', glyph: 'mail', label: ['Untrusted', 'tagged data'], tags: [{ text: 'escape tags!', tone: 'amber' }] }),
          llm: block(8, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'shield', label: ['Isolated', 'Boundary'], tags: [{ text: '+ policy gate', tone: 'green' }] }),
        },
        links: {
          sl: link('sys', 'llm', ['sys', 'llm']),
          el: link('ext', 'llm', ['ext', 'llm'], { style: 'dashed', label: 'data only' }),
        },
        flows: [
          { route: ['sl'], kind: 'res', rate: 2.0 },
          { route: ['el'], kind: 'mine', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Context engineering blueprint',
      body: [
        'Guard attention like scarce RAM: profile all five zones, compact history early, pull details just-in-time, freeze static prefixes for caching, guarantee JSON shape with FSM masking, ship lean tool schemas, and fence untrusted data.',
        'Next: feeding accurate private knowledge into that window in <b>RAG: Chunking & Vector Indexes</b>.',
      ],
      metrics: { contextPct: 39, grounding: 95, cacheHit: 88, errors: 0.2 },
      scene: {
        entities: {
          pre: block(-14, 0, { s: 3.6, h: 40, color: 'green', glyph: 'lock', label: ['Static Head', 'tools + rules'] }),
          jit: block(-4, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'filter', label: ['JIT + Compact', 'high SNR'] }),
          fsm: block(6, 0, { s: 3.8, h: 42, color: 'yellow', glyph: 'braces', label: ['FSM Mask', 'strict JSON'] }),
          out: block(15, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'check', label: ['Trusted', 'Output'] }),
        },
        links: {
          pj: link('pre', 'jit', ['pre', 'jit']),
          jf: link('jit', 'fsm', ['jit', 'fsm']),
          fo: link('fsm', 'out', ['fsm', 'out']),
        },
        flows: [
          { route: ['pj'], kind: 'req', rate: 2.2 },
          { route: ['jf'], kind: 'mine', rate: 2.2 },
          { route: ['fo'], kind: 'res', rate: 2.4 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 2: RAG: Chunking & Vector Indexes (12 steps)
// ---------------------------------------------------------------------------
const ragSystems = lesson(
  'rag-systems',
  'RAG: Chunking & Vector Indexes',
  'Build retrieval foundations that actually work — PDF layout parsing, chunking strategies, embeddings, brute-force limits, HNSW proximity graphs, IVF/PQ, and live deletes.',
  6,
  'intermediate',
  ['recall', 'halluc', 'p95', 'memBytes'],
  [
    ['write', 'doc / chunk'],
    ['mine', 'vector lookup'],
    ['res', 'matched chunk'],
    ['slow', 'exact O(n·d) scan'],
    ['poison', 'bad parse / stale'],
  ],
  [
    { text: 'Ingestion pipeline and parsing messy PDFs/tables first', step: 2 },
    { text: 'Chunking strategies, overlap, and metadata enrichment', step: 4 },
    { text: 'Embedding dimensions, asymmetric queries, and exact scan cost', step: 6 },
    { text: 'HNSW multi-layer proximity graph for O(log n) ANN search', step: 7 },
    { text: 'IVF/PQ compression, efSearch/M knobs, and stale-vector deletes', step: 10 },
  ],
  [
    {
      short: 'Stale weights',
      chapter: 'setup',
      title: 'Frozen models need fresh, private facts at query time',
      body: [
        'A base LLM never read last week’s refund SLA, private customer contract, or internal runbook. Retraining weights whenever a wiki edits is too slow and still fabricates quotes.',
        '<span class="term">Retrieval-Augmented Generation (RAG)</span> looks up live evidence first and supplies it inside the prompt.',
      ],
      metrics: { recall: 0, halluc: 'high', p95: 420, memBytes: '0 MB' },
      scene: {
        entities: {
          q: device(-12, 0, { label: 'employee', tags: [{ text: 'Q: refund SLA?', tone: 'paper' }] }),
          llm: block(4, 0, { s: 4.8, h: 50, color: 'purple', glyph: 'sparkles', label: ['LLM', 'Frozen'], heat: 0.68, tags: [{ text: 'guesses policy', tone: 'red' }] }),
        },
        links: {
          ql: link('q', 'llm', ['q', 'llm'], { heads: 'both', label: 'no facts' }),
        },
        flows: [
          { route: ['ql'], kind: 'poison', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'Ingestion',
      chapter: 'technique',
      title: 'RAG quality is set offline inside the ingestion pipeline',
      body: [
        'Before a single user asks a question, an asynchronous pipeline crawls source systems, parses clean text, slices chunks with metadata, embeds vectors, and upserts them into an index.',
        'Garbage ingested offline guarantees unfixable hallucinations online.',
      ],
      metrics: { recall: 70, halluc: 'medium', p95: 460, memBytes: '2.4 GB' },
      scene: {
        entities: {
          src: db(-14, 0, { r: 1.9, h: 40, glyph: 'file', label: 'Source Docs', tags: [{ text: 'PDF · wiki · SQL', tone: 'paper' }] }),
          prs: block(-5, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'scan', label: ['Parse', 'Clean'] }),
          chk: block(4, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'split', label: ['Chunk +', 'Embed'] }),
          vdb: db(14, 0, { r: 2.0, h: 44, glyph: 'layers', label: 'Vector Index', tags: [{ text: 'ready to query', tone: 'green' }] }),
          pz: zone(-17, 17, -6, 6, 'OFFLINE INGESTION PIPELINE'),
        },
        links: {
          sp: link('src', 'prs', ['src', 'prs']),
          pc: link('prs', 'chk', ['prs', 'chk']),
          cv: link('chk', 'vdb', ['chk', 'vdb']),
        },
        flows: [
          { route: ['sp', 'pc'], kind: 'write', rate: 2.4 },
          { route: ['cv'], kind: 'mine', rate: 2.4 },
        ],
      },
    },
    {
      short: 'PDF parsing',
      chapter: 'problem',
      title: 'Multi-column PDFs and flattened tables poison retrieval early',
      body: [
        'Naive text extractors read across two columns as gibberish, flatten pricing tables into unlinked numbers, and drop chart captions entirely.',
        'Use <b>layout-aware parsers</b> or vision-LLM extraction to preserve headings, Markdown tables, and reading order before chunking.',
      ],
      callout: {
        kind: 'warn',
        text: 'If a pricing table loses column headers during parsing, no vector model or reranker can recover the answer.',
      },
      metrics: { recall: 62, halluc: 'medium', p95: 460, memBytes: '2.4 GB' },
      scene: {
        entities: {
          pdf: block(-12, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'file', label: ['Raw PDF', '2-col + table'], tags: [{ text: 'broken order', tone: 'red' }] }),
          ocr: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'eye', label: ['Layout Parse', 'headers + md'], tags: [{ text: 'tables intact', tone: 'green' }] }),
          md: db(12, 0, { r: 1.9, h: 40, glyph: 'listOrdered', label: 'Clean MD', tags: [{ text: 'structured', tone: 'green' }] }),
        },
        links: {
          po: link('pdf', 'ocr', ['pdf', 'ocr']),
          om: link('ocr', 'md', ['ocr', 'md']),
        },
        flows: [
          { route: ['po'], kind: 'poison', rate: 1.6 },
          { route: ['om'], kind: 'write', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Chunking',
      chapter: 'technique',
      title: 'Pick chunking strategy to match document structure',
      body: [
        '<b>Fixed-size</b> slices mid-thought. <b>Recursive</b> splits on headers, paragraphs, then sentences (best default). <b>Semantic</b> splits where embedding similarity dips.',
        '<b>Parent-child</b> embeds tiny child snippets for razor-sharp matching but returns the larger parent section for full LLM context.',
      ],
      metrics: { recall: 79, halluc: 'low', p95: 440, memBytes: '3.1 GB' },
      scene: {
        entities: {
          fix: block(-13, -5, { s: 3.4, h: 34, color: 'slab', glyph: 'split', label: ['Fixed', 'mid-sentence'] }),
          rec: block(-13, 5, { s: 3.4, h: 36, color: 'blue', glyph: 'listOrdered', label: ['Recursive', 'default 400t'] }),
          pc: block(2, 0, { s: 4.4, h: 48, color: 'green', glyph: 'gitBranch', label: ['Parent-Child', 'match small'], tags: [{ text: 'return big!', tone: 'green' }] }),
          llm: block(13, 0, { s: 3.6, h: 40, color: 'purple', glyph: 'sparkles', label: ['Full Context', 'no slicing'] }),
        },
        links: {
          rp: link('rec', 'pc', ['rec', 'pc']),
          fp: link('fix', 'pc', ['fix', 'pc'], { style: 'dashed' }),
          pl: link('pc', 'llm', ['pc', 'llm']),
        },
        flows: [
          { route: ['rp', 'pl'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Metadata',
      chapter: 'technique',
      title: 'Add overlap plus rich contextual metadata to every chunk',
      body: [
        'A 10–15% token overlap prevents facts spanning boundaries from snapping in two. Even better, prepend <b>document title, section path, date, tenant ID, and ACL tags</b>.',
        'Without a title prefix, a chunk saying “It renews annually” loses what product “it” names.',
      ],
      metrics: { recall: 83, halluc: 'low', p95: 430, memBytes: '3.3 GB' },
      scene: {
        entities: {
          raw: block(-12, 0, { s: 3.6, h: 38, color: 'slab', glyph: 'file', label: ['Bare Chunk', '"renews yearly"'] }),
          env: block(0, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'bookmark', label: ['Enricher', '+ title + ACL'], tags: [{ text: '15% overlap', tone: 'amber' }] }),
          chk: db(12, 0, { r: 1.9, h: 40, glyph: 'layers', label: 'Rich Chunk', tags: [{ text: 'tenant · date', tone: 'green' }] }),
        },
        links: {
          re: link('raw', 'env', ['raw', 'env']),
          ec: link('env', 'chk', ['env', 'chk']),
        },
        flows: [
          { route: ['re', 'ec'], kind: 'write', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Embeddings',
      chapter: 'technique',
      title: 'Mind embedding dimensions, asymmetry, and Matryoshka truncation',
      body: [
        'Always embed queries and documents with the <b>same model and version</b> (or models the vendor states are compatible) — and pass asymmetric prefixes (<code>query:</code> vs <code>passage:</code>) when required, because short questions look nothing like long paragraphs.',
        'Matryoshka-trained models let you truncate 1,536-d vectors to 512-d, cutting RAM <b>3×</b> with minimal recall loss.',
      ],
      metrics: { recall: 85, halluc: 'low', p95: 410, memBytes: '1.1 GB' },
      scene: {
        entities: {
          q: device(-13, -5, { label: 'short query', tags: [{ text: 'prefix: query', tone: 'paper' }] }),
          d: db(-13, 5, { r: 1.7, h: 36, glyph: 'file', label: 'long passage' }),
          emb: block(0, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'braces', label: ['Bi-Encoder', 'Matryoshka'], tags: [{ text: '1536 → 512-d', tone: 'violet' }] }),
          vec: db(12, 0, { r: 1.9, h: 40, glyph: 'target', label: 'Unit Space', tags: [{ text: '3× less RAM', tone: 'green' }] }),
        },
        links: {
          qe: link('q', 'emb', ['q', 'emb']),
          de: link('d', 'emb', ['d', 'emb']),
          ev: link('emb', 'vec', ['emb', 'vec']),
        },
        flows: [
          { route: ['qe', 'ev'], kind: 'mine', rate: 2.2 },
          { route: ['de'], kind: 'write', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Brute force',
      chapter: 'problem',
      title: 'Exact brute-force cosine search scales as O(n × d)',
      body: [
        'Flat exact search checks your query against <b>every single vector</b>. One million 1,536-d FP32 embeddings eat <b>6 GB of RAM</b> and force 1.5 billion multiply-adds per query.',
        'At 10–100M chunks, exact scans blow past latency budgets immediately — motivating Approximate Nearest Neighbor (ANN) indexes.',
      ],
      metrics: { recall: 100, halluc: 'low', p95: 920, memBytes: '6.1 GB FP32' },
      scene: {
        entities: {
          q: device(-13, 0, { label: 'query vector' }),
          scan: block(0, 0, { s: 4.6, h: 50, color: 'orange', glyph: 'search', label: ['Flat Scan', 'n × d math'], heat: 0.78, tags: [{ text: '1.5B ops / q', tone: 'red' }] }),
          ram: db(13, 0, { r: 2.1, h: 44, glyph: 'layers', label: 'All Vectors', tags: [{ text: '6 GB / 1M docs', tone: 'amber' }] }),
        },
        links: {
          qs: link('q', 'scan', ['q', 'scan']),
          sr: link('scan', 'ram', ['scan', 'ram'], { label: 'read 100%', heads: 'both' }),
        },
        flows: [
          { route: ['qs', 'sr'], kind: 'slow', rate: 3.4, bounce: true },
        ],
      },
    },
    {
      short: 'HNSW graph',
      chapter: 'solution',
      title: 'HNSW builds a multi-layer proximity graph for O(log n) recall',
      body: [
        '<span class="term">HNSW (Hierarchical Navigable Small World)</span> stacks sparse graphs like a skip list. Queries enter at a sparse top express layer, leap toward the right neighborhood, then descend into dense bottom layers to finish precisely.',
        'You get ~95–98% recall in <b>3–8 ms</b> across millions of vectors.',
      ],
      callout: {
        kind: 'insight',
        text: 'Express layers cut across millions of vectors in a handful of hops — trading extra RAM for blazing reads.',
      },
      metrics: { recall: 96, halluc: 'low', p95: 18, memBytes: '8.2 GB (RAM)' },
      scene: {
        entities: {
          top: block(-12, -5, { s: 3.6, h: 36, color: 'yellow', glyph: 'waypoints', label: ['Layer 2', 'long jumps'] }),
          mid: block(0, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'network', label: ['Layer 1', 'refine zone'] }),
          bot: block(12, 5, { s: 4.2, h: 46, color: 'green', glyph: 'target', label: ['Layer 0', 'exact peers'], tags: [{ text: '5 ms ANN', tone: 'green' }] }),
          z: zone(-16, 16, -9, 9, 'HNSW MULTI-LAYER SKIP GRAPH'),
        },
        links: {
          tm: link('top', 'mid', ['top', 'mid'], { label: 'drop down' }),
          mb: link('mid', 'bot', ['mid', 'bot'], { label: 'greedy hop' }),
        },
        flows: [
          { route: ['tm', 'mb'], kind: 'mine', rate: 3.4 },
        ],
      },
    },
    {
      short: 'IVF & PQ',
      chapter: 'tradeoff',
      title: 'IVF clusters and PQ compression trade slight recall for huge RAM savings',
      body: [
        'HNSW keeps vectors and edges resident in RAM — costly at 100M+ scale. <span class="term">IVF</span> partitions vectors into Voronoi clusters and scans only nearby cells (<code>nprobe</code>).',
        '<span class="term">Product Quantization (PQ)</span> or binary/scalar quantization squeezes float vectors 4–32× smaller so indexes fit comfortably on SSD or smaller boxes.',
      ],
      metrics: { recall: 91, halluc: 'low', p95: 34, memBytes: '780 MB (PQ)' },
      scene: {
        entities: {
          ivf: block(-11, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'boxes', label: ['IVF Cells', 'probe top 16'], tags: [{ text: 'skip 98%', tone: 'green' }] }),
          pq: block(1, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'filter', label: ['PQ / SQ8', '4–32× smaller'], tags: [{ text: 'codebooks', tone: 'amber' }] }),
          disk: db(13, 0, { r: 2.0, h: 42, glyph: 'database', label: 'DiskANN / SSD', tags: [{ text: 'low RAM cost', tone: 'green' }] }),
        },
        links: {
          ip: link('ivf', 'pq', ['ivf', 'pq']),
          pd: link('pq', 'disk', ['pq', 'disk']),
        },
        flows: [
          { route: ['ip', 'pd'], kind: 'mine', rate: 2.6 },
        ],
      },
    },
    {
      short: 'efSearch & M',
      chapter: 'technique',
      title: 'Tune HNSW recall, latency, and RAM with M and efSearch',
      body: [
        'Three knobs rule HNSW: <b>M</b> sets max edges per node (RAM + build time), <b>efConstruction</b> controls index quality at build time, and <b>efSearch</b> controls the candidate beam explored per query.',
        'Raise <code>efSearch</code> at query time for higher recall whenever latency budgets allow.',
      ],
      metrics: { recall: 97, halluc: 'low', p95: 24, memBytes: '8.2 GB (RAM)' },
      scene: {
        entities: {
          knobs: panel({ x: 0, y: 0, z: 0, dx: -154, dy: -369 }, 'HNSW efSearch: Recall vs Latency', [], {
            icon: 'gauge',
            chart: 'curve',
            minX: 16,
            maxX: 256,
            maxY: 100,
            yMaxLabel: '100',
            yMinLabel: '0',
            xMinLabel: 'ef=16',
            xMaxLabel: 'ef=256',
            xLabel: 'query beam efSearch',
            threshold: 95,
            thresholdLabel: '95% recall',
            series: [
              { label: 'Recall@5 (%)', tone: 'green', points: [[16, 84], [32, 91], [64, 95], [128, 97], [256, 98.5]] },
              { label: 'p95 Lat (ms)', tone: 'amber', points: [[16, 6], [32, 10], [64, 18], [128, 34], [256, 64]] },
            ],
          }),
          build: block(-11, 2, { s: 3.8, h: 42, color: 'blue', glyph: 'settings', label: ['Build Knobs', 'M · efBuild'] }),
          query: block(2, 2, { s: 3.8, h: 42, color: 'green', glyph: 'gauge', label: ['Query Knob', 'efSearch'] }),
          rec: block(13, 2, { s: 3.8, h: 42, color: 'purple', glyph: 'target', label: ['Recall 97%', '24 ms p95'] }),
        },
        links: {
          bq: link('build', 'query', ['build', 'query']),
          qr: link('query', 'rec', ['query', 'rec']),
        },
        flows: [
          { route: ['bq', 'qr'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Live sync',
      chapter: 'technique',
      title: 'Tombstone deleted docs so stale vectors stop leaking',
      body: [
        'When a user edits or deletes a contract in the CMS, nightly batch re-indexing leaks revoked secrets all day. Subscribe to webhooks or CDC logs to push deltas into a worker queue.',
        'Mark old chunk IDs with <b>delete tombstones</b> immediately and vacuum fragmented HNSW nodes asynchronously.',
      ],
      metrics: { recall: 97, halluc: 'rare', p95: 24, memBytes: '8.4 GB' },
      scene: {
        entities: {
          cms: db(-15, 0, { r: 1.9, h: 40, glyph: 'file', label: 'CMS / Wiki', tags: [{ text: 'edit / delete', tone: 'amber' }] }),
          q: queue(-5, 0, 4, [1, 0]),
          wrk: block(4, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'refresh', label: ['Sync Worker', 'upsert + tomb'] }),
          vdb: db(14, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'HNSW Index', tags: [{ text: 'fresh < 1 s', tone: 'green' }] }),
        },
        links: {
          cq: link('cms', 'q', ['cms', 'q']),
          qw: link('q', 'wrk', ['q', 'wrk']),
          wv: link('wrk', 'vdb', ['wrk', 'vdb'], { label: 'del old IDs' }),
        },
        flows: [
          { route: ['cq', 'qw'], kind: 'write', rate: 2.6 },
          { route: ['wv'], kind: 'mine', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Chunking and vector index foundations',
      body: [
        'Parse layout and tables cleanly, pick recursive or parent-child chunking with metadata, use asymmetric or Matryoshka embeddings, replace O(n·d) brute-force scans with HNSW (or IVF/PQ at scale), tune efSearch, and stream deletes via CDC.',
        'Next: fixing exact-match misses and security holes in <b>Hybrid Search, Rerank & Cache</b>.',
      ],
      metrics: { recall: 97, halluc: 'rare', p95: 24, memBytes: '8.4 GB' },
      scene: {
        entities: {
          prs: block(-14, 0, { s: 3.5, h: 38, color: 'orange', glyph: 'scan', label: ['Layout', 'Parser'] }),
          chk: block(-4, 0, { s: 3.7, h: 40, color: 'blue', glyph: 'gitBranch', label: ['Chunk +', 'Metadata'] }),
          emb: block(6, 0, { s: 3.7, h: 40, color: 'purple', glyph: 'braces', label: ['Embed', '512–1536d'] }),
          hnsw: db(15, 0, { r: 1.9, h: 42, glyph: 'network', label: 'HNSW / PQ', tags: [{ text: 'O(log n)', tone: 'green' }] }),
        },
        links: {
          pc: link('prs', 'chk', ['prs', 'chk']),
          ce: link('chk', 'emb', ['chk', 'emb']),
          eh: link('emb', 'hnsw', ['emb', 'hnsw']),
        },
        flows: [
          { route: ['pc', 'ce'], kind: 'write', rate: 2.4 },
          { route: ['eh'], kind: 'mine', rate: 2.6 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 3: Hybrid Search, Rerank & Cache (12 steps)
// ---------------------------------------------------------------------------
const ragHybridRerank = lesson(
  'rag-hybrid-rerank',
  'Hybrid Search, Rerank & Cache',
  'Upgrade naive vector RAG to enterprise accuracy — BM25 inverted indexes, RRF fusion, cross-encoder rerankers, pre-retrieval ACL filters, citations, semantic caching, and failure splits.',
  7,
  'intermediate',
  ['recall', 'grounding', 'p95', 'costPer1k'],
  [
    ['req', 'BM25 / query'],
    ['mine', 'vector / rerank'],
    ['res', 'cited answer'],
    ['write', 'CDC / migrate'],
    ['poison', 'ACL leak / miss'],
  ],
  [
    { text: 'Inverted indexes, BM25 saturation, and why pure vectors miss SKUs', step: 1 },
    { text: 'Reciprocal Rank Fusion (RRF) and cross-encoder reranking', step: 3 },
    { text: 'Query rewriting, HyDE, and pre-retrieval ACL metadata filters', step: 5 },
    { text: 'Citation grounding, abstention, and per-group semantic caching', step: 7 },
    { text: 'Re-embedding migrations and retrieval vs generation eval splits', step: 9 },
  ],
  [
    {
      short: 'Vector blind',
      chapter: 'problem',
      title: 'Pure vector search whiffs on exact SKUs, ticket IDs, and acronyms',
      body: [
        'Dense embeddings compress fuzzy meaning, which blurs rare literal tokens. Ask for <code>ERR-4029</code>, part number <code>XG-901</code>, or legal clause <code>14.3(b)</code> and cosine search happily returns unrelated error pages.',
        'Enterprise RAG needs exact lexical matching alongside semantics.',
      ],
      metrics: { recall: 64, grounding: 76, p95: 420, costPer1k: '$5.10' },
      scene: {
        entities: {
          q: device(-13, 0, { label: 'query', tags: [{ text: '"ERR-4029?"', tone: 'amber' }] }),
          vdb: db(0, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'Vectors Only', heat: 0.65, tags: [{ text: 'returns ERR-4012', tone: 'red' }] }),
          miss: block(12, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'bug', label: ['Wrong Doc', 'blurred ID'], tags: [{ text: 'miss exact SKU', tone: 'red' }] }),
        },
        links: {
          qv: link('q', 'vdb', ['q', 'vdb']),
          vm: link('vdb', 'miss', ['vdb', 'miss']),
        },
        flows: [
          { route: ['qv', 'vm'], kind: 'poison', rate: 2.0 },
        ],
      },
    },
    {
      short: 'BM25 index',
      chapter: 'technique',
      title: 'Inverted indexes and BM25 score rare exact tokens sharply',
      body: [
        'An <span class="term">inverted index</span> maps each normalized term to a sorted posting list of doc IDs (<code>"err-4029" → [42, 811]</code>). <span class="term">BM25</span> scores hits by rareness (IDF) with diminishing term-frequency saturation (TF) and length normalization.',
        'Spamming a keyword 50 times stops boosting score quickly.',
      ],
      metrics: { recall: 79, grounding: 84, p95: 410, costPer1k: '$5.10' },
      scene: {
        entities: {
          tok: block(-12, 0, { s: 3.8, h: 42, color: 'yellow', glyph: 'search', label: ['Posting List', 'term → [IDs]'] }),
          bm: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'sigma', label: ['BM25', 'TF sat + IDF'], tags: [{ text: 'nails ERR-4029', tone: 'green' }] }),
          hits: db(12, 0, { r: 1.9, h: 40, glyph: 'file', label: 'Exact Hits', tags: [{ text: 'doc [42, 811]', tone: 'green' }] }),
          pnl: panel({ x: 0, y: 0, z: 0, dx: -120, dy: -225 }, 'BM25 Signals', [
            'Rare ID "ERR-4029" → high IDF',
            'Common word "the"  → IDF ≈ 0',
            'TF saturation k1=1.2, b=0.75',
          ]),
        },
        links: {
          tb: link('tok', 'bm', ['tok', 'bm']),
          bh: link('bm', 'hits', ['bm', 'hits'], { label: 'ranked IDs' }),
        },
        flows: [
          { route: ['tb'], kind: 'req', rate: 2.6 },
          { route: ['bh'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'RRF fusion',
      chapter: 'solution',
      title: 'Merge dense vectors and sparse BM25 with Reciprocal Rank Fusion',
      body: [
        'Cosine scores live in <code>[-1,1]</code> while BM25 scores are unbounded — averaging raw numbers breaks badly. <span class="term">Reciprocal Rank Fusion (RRF)</span> sums <code>1 / (60 + rank)</code> across each list, needing zero score calibration.',
        'Docs ranked near the top by both signals leap straight to #1.',
      ],
      metrics: { recall: 88, grounding: 89, p95: 430, costPer1k: '$5.10' },
      scene: {
        entities: {
          vdb: db(-11, -5, { r: 1.8, h: 38, glyph: 'layers', label: 'HNSW Vectors', tags: [{ text: 'meaning', tone: 'violet' }] }),
          bm: db(-11, 5, { r: 1.8, h: 38, glyph: 'search', label: 'BM25 Index', tags: [{ text: 'exact match', tone: 'amber' }] }),
          rrf: block(4, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'merge', label: ['RRF Fusion', 'top 50'], tags: [{ text: '1/(60+rank)', tone: 'green' }] }),
          pnl: panel({ x: 4, y: 0, z: 0, dx: -120, dy: -225 }, 'RRF Example (k = 60)', [
            'Doc A: #2 vec + #1 BM25 = 0.0325',
            'Doc B: #1 vec + none   = 0.0164',
            '= Agreement wins #1!',
          ]),
        },
        links: {
          vr: link('vdb', 'rrf', ['vdb', 'rrf']),
          br: link('bm', 'rrf', ['bm', 'rrf']),
        },
        flows: [
          { route: ['vr'], kind: 'mine', rate: 2.2, tag: 'RRF' },
          { route: ['br'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Reranker',
      chapter: 'solution',
      title: 'Retrieve wide with bi-encoders, rerank tight with a cross-encoder',
      body: [
        'Bi-encoders embed query and chunk separately — blazing fast, slightly blurry. Feed the top 50 hybrid candidates into a <span class="term">cross-encoder reranker</span> that reads the <i>(query, chunk)</i> pair together with full cross-attention.',
        'Promote only the best 5 chunks: precision jumps while LLM prompt tokens shrink.',
      ],
      metrics: { recall: 94, grounding: 93, p95: 490, costPer1k: '$3.20' },
      scene: {
        entities: {
          top: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'merge', label: ['Hybrid', 'Top 50'] }),
          ce: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'filter', label: ['Cross-Encoder', 'full attention'], tags: [{ text: '50 → best 5', tone: 'green' }] }),
          llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['LLM', 'smaller prompt'], tags: [{ text: '−cost, ↑ acc', tone: 'green' }] }),
          pipe: panel({ x: 0, y: 0, z: 0, dx: -176, dy: -314 }, 'Hybrid 50 → 5 Rerank Funnel', [], {
            icon: 'filter',
            chart: 'pipeline',
            stages: [
              { label: 'HNSW', value: 'Top 50', sub: 'semantic', tone: 'violet' },
              { label: 'BM25', value: 'Top 50', sub: 'exact SKU', tone: 'amber' },
              { label: 'RRF', value: 'Union 50', sub: '1/(60+rank)', tone: 'blue' },
              { label: 'Cross-Enc', value: 'Best 5', sub: 'full attn', tone: 'green' },
            ],
            note: 'Wide cheap recall early, precise slow rank last',
          }),
        },
        links: {
          tc: link('top', 'ce', ['top', 'ce'], { label: '50 pairs' }),
          cl: link('ce', 'llm', ['ce', 'llm'], { label: 'best 5' }),
        },
        flows: [
          { route: ['tc'], kind: 'mine', rate: 3.4 },
          { route: ['cl'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Query rewrite',
      chapter: 'technique',
      title: 'Rewrite follow-ups carefully — watch HyDE latency and drift',
      body: [
        'Follow-ups like “what about Pro?” mean nothing to a vector index without rewriting against chat history. <b>Multi-query expansion</b> widens recall across synonyms, while <b>HyDE</b> drafts a fake answer to embed closer to doc prose.',
        'Both add extra LLM latency and can drift off-topic on exact IDs — skip HyDE for SKU queries.',
      ],
      metrics: { recall: 95, grounding: 93, p95: 540, costPer1k: '$3.40' },
      scene: {
        entities: {
          chat: device(-14, 0, { label: '"and Pro?"', tags: [{ text: 'ambiguous', tone: 'amber' }] }),
          rw: block(-2, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'sparkles', label: ['Rewriter', 'HyDE / Multi'], tags: [{ text: 'standalone Q', tone: 'green' }] }),
          hy: block(11, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'search', label: ['Hybrid', 'BM25 + HNSW'] }),
        },
        links: {
          cr: link('chat', 'rw', ['chat', 'rw']),
          rh: link('rw', 'hy', ['rw', 'hy'], { label: '2–3 phrasings' }),
        },
        flows: [
          { route: ['cr'], kind: 'req', rate: 2.0 },
          { route: ['rh'], kind: 'mine', rate: 2.8 },
        ],
      },
    },
    {
      short: 'ACL filter',
      chapter: 'tradeoff',
      title: 'Filter tenant and ACL permissions BEFORE ranking — never after',
      body: [
        'Prompting an LLM “don’t reveal confidential payroll docs” is a guaranteed leak. Filtering after top-k search also starves results if the top 5 hits belong to someone else.',
        'Enforce <b>pre-retrieval metadata filters</b> inside both BM25 and HNSW queries scoped strictly to the caller’s identity.',
      ],
      callout: {
        kind: 'warn',
        text: 'Permissions belong in the retrieval filter predicate, never in system-prompt instructions.',
      },
      metrics: { recall: 95, grounding: 94, p95: 500, costPer1k: '$3.20' },
      scene: {
        entities: {
          usr: device(-14, 0, { label: 'caller', tags: [{ text: 'role=intern', tone: 'paper' }] }),
          acl: block(-2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['Pre-Filter', 'tenant + ACL'], tags: [{ text: '0 leaks', tone: 'green' }] }),
          idx: db(12, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'Allowed Docs', tags: [{ text: 'exec PDFs cut', tone: 'green' }] }),
        },
        links: {
          ua: link('usr', 'acl', ['usr', 'acl']),
          ai: link('acl', 'idx', ['acl', 'idx'], { label: 'scoped query' }),
        },
        flows: [
          { route: ['ua'], kind: 'req', rate: 2.2 },
          { route: ['ai'], kind: 'res', rate: 2.2, tag: 'ACL' },
        ],
      },
    },
    {
      short: 'Citations',
      chapter: 'technique',
      title: 'Force inline citations and clean abstention when evidence is missing',
      body: [
        'Label each chunk <code>[1]..[5]</code>, require inline claim citations verified against retrieved IDs, and explicitly instruct the model to say <b>“I don’t have enough evidence”</b> below a reranker score floor.',
        'Users trust systems that abstain cleanly far more than confident guesses.',
      ],
      metrics: { recall: 95, grounding: 96, p95: 490, costPer1k: '$3.10' },
      scene: {
        entities: {
          ev: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'listOrdered', label: ['Chunks', '[1]..[5]'] }),
          gate: block(0, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'gauge', label: ['Score Floor', 'rerank ≥ 0.4'] }),
          cite: block(12, -5, { s: 3.6, h: 38, color: 'green', glyph: 'check', label: ['Cited Reply', 'links verified'] }),
          idk: block(12, 5, { s: 3.6, h: 38, color: 'slab', glyph: 'ban', label: ['Abstain', '"not in docs"'] }),
        },
        links: {
          eg: link('ev', 'gate', ['ev', 'gate']),
          gc: link('gate', 'cite', ['gate', 'cite']),
          gi: link('gate', 'idk', ['gate', 'idk'], { style: 'dashed' }),
        },
        flows: [
          { route: ['eg'], kind: 'mine', rate: 2.2 },
          { route: ['gc'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Sem cache',
      chapter: 'solution',
      title: 'Add a per-group semantic cache strictly scoped by ACL',
      body: [
        'Repeated support questions skip retrieval and the LLM entirely via a <span class="term">semantic cache</span> that requires exact IDs, numbers, dates and “not”, plus a tested similarity threshold.',
        'Always shard keys by <b>tenant and permission group</b> and flush entries whenever underlying cited document IDs update.',
      ],
      metrics: { recall: 95, grounding: 96, p95: 190, costPer1k: '$0.42' },
      scene: {
        entities: {
          usr: device(-14, 0, { label: 'user' }),
          sc: block(-2, 0, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['Sem Cache', 'match + score'], tags: [{ text: 'ACL scoped!', tone: 'green' }] }),
          rag: block(11, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'layers', label: ['Hybrid + LLM', 'miss only'] }),
        },
        links: {
          us: link('usr', 'sc', ['usr', 'sc'], { heads: 'both' }),
          sr: link('sc', 'rag', ['sc', 'rag'], { style: 'dashed', label: 'cache miss' }),
        },
        flows: [
          { route: ['us'], kind: 'res', rate: 3.6, bounce: true },
          { route: ['sr'], kind: 'mine', rate: 0.8 },
        ],
      },
    },
    {
      short: 'Re-embed',
      chapter: 'problem',
      title: 'Swapping embedding models demands dual-index blue/green migrations',
      body: [
        'Vectors from model A and model B live in <b>incompatible coordinate spaces</b> — never mix them inside one index. Even minor model updates silently tank recall.',
        'Backfill a shadow index with the new model, verify Recall@5 on golden queries, then swap read pointers atomically.',
      ],
      metrics: { recall: 95, grounding: 96, p95: 190, costPer1k: '$0.44' },
      scene: {
        entities: {
          old: db(-11, -5, { r: 1.8, h: 38, glyph: 'layers', label: 'Index v1', tags: [{ text: 'serving live', tone: 'paper' }] }),
          newi: db(-11, 5, { r: 1.8, h: 38, glyph: 'layers', label: 'Index v2', tags: [{ text: 'backfill new', tone: 'violet' }] }),
          sw: block(6, 0, { s: 4.2, h: 46, color: 'green', glyph: 'refresh', label: ['Alias Swap', 'blue / green'], tags: [{ text: '0 downtime', tone: 'green' }] }),
        },
        links: {
          os: link('old', 'sw', ['old', 'sw']),
          ns: link('newi', 'sw', ['newi', 'sw'], { style: 'dashed', label: 'flip after eval' }),
        },
        flows: [
          { route: ['os'], kind: 'res', rate: 2.2 },
          { route: ['ns'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Eval split',
      chapter: 'technique',
      title: 'Debug RAG failures independently: retrieval vs generation',
      body: [
        'Never tweak prompts when search missed the document. Maintain 100–500 golden Q&A pairs and track <b>Recall@5 / MRR</b> (did the chunk arrive?) separately from <b>Faithfulness / Groundedness</b> (did the LLM stick to it?).',
        'Measure each layer before touching a single knob.',
      ],
      metrics: { recall: 96, grounding: 97, p95: 190, costPer1k: '$0.42' },
      scene: {
        entities: {
          gold: db(-13, 0, { r: 1.9, h: 40, glyph: 'listChecks', label: 'Golden Set', tags: [{ text: '300 real Qs', tone: 'paper' }] }),
          rag: block(-1, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'workflow', label: ['RAG Pipe', 'trace chunks'] }),
          ev: block(12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'check', label: ['CI Eval', '2 metrics'] }),
          pnl: panel({ x: 0, y: 0, z: 0, dx: -120, dy: -225 }, 'Failure Diagnosis Split', [
            'Low Recall@5     → chunk / hybrid',
            'Low Faithfulness → prompt / cite',
            '= Stop tuning the wrong layer',
          ]),
        },
        links: {
          gr: link('gold', 'rag', ['gold', 'rag']),
          re: link('rag', 'ev', ['rag', 'ev']),
        },
        flows: [
          { route: ['gr', 're'], kind: 'req', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Context pack',
      chapter: 'tradeoff',
      title: 'Deduplicate overlapping neighbors and place top evidence at edges',
      body: [
        'Top-5 reranked chunks often come from overlapping slices of the same page, wasting tokens and duplicating paragraphs.',
        'Merge adjacent slices, strip boilerplate, place the strongest citations at the <b>start and end</b> of the evidence block, and preserve clean source order.',
      ],
      metrics: { recall: 96, grounding: 97, p95: 185, costPer1k: '$0.40' },
      scene: {
        entities: {
          rr: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'filter', label: ['Reranked', 'top chunks'] }),
          pk: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'listOrdered', label: ['Context Pack', 'dedup + edges'], tags: [{ text: 'fight middle rot', tone: 'green' }] }),
          llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['Grounded', 'Answer'] }),
        },
        links: {
          rp: link('rr', 'pk', ['rr', 'pk']),
          pl: link('pk', 'llm', ['pk', 'llm']),
        },
        flows: [
          { route: ['rp'], kind: 'mine', rate: 2.4 },
          { route: ['pl'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Production enterprise RAG stack',
      body: [
        'Combine ACL-first HNSW vectors and BM25 via RRF, narrow 50→5 with a cross-encoder, rewrite ambiguous turns cautiously, enforce citations and abstention, cache per ACL group, migrate embeddings blue/green, and evaluate retrieval separately from generation.',
        'Next: scaling retrieval across billions of records in <b>Multi-Stage Search & Ranking</b>.',
      ],
      metrics: { recall: 96, grounding: 97, p95: 185, costPer1k: '$0.40' },
      scene: {
        entities: {
          sc: block(-14, 0, { s: 3.4, h: 38, color: 'green', glyph: 'zap', label: ['Sem Cache', 'ACL key'] }),
          vdb: db(-3, -6, { r: 1.7, h: 36, glyph: 'layers', label: 'HNSW' }),
          bm: db(-3, 6, { r: 1.7, h: 36, glyph: 'search', label: 'BM25' }),
          rr: block(6, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'filter', label: ['RRF +', 'Rerank'] }),
          llm: block(15, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['Cited', 'LLM'] }),
        },
        links: {
          sv: link('sc', 'vdb', ['sc', 'vdb']),
          sb: link('sc', 'bm', ['sc', 'bm']),
          vr: link('vdb', 'rr', ['vdb', 'rr']),
          br: link('bm', 'rr', ['bm', 'rr']),
          rl: link('rr', 'llm', ['rr', 'llm']),
        },
        flows: [
          { route: ['sv', 'vr', 'rl'], kind: 'mine', rate: 2.0 },
          { route: ['sb', 'br'], kind: 'req', rate: 2.0 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 4: Multi-Stage Search & Ranking (12 steps)
// ---------------------------------------------------------------------------
const embeddingsSearch = lesson(
  'embeddings-search',
  'Multi-Stage Search & Ranking',
  'How large-scale search ranks billions of items inside 50 ms — funnels, two-tower candidate generation, GBDT L1, neural L2 diversity, position bias, NDCG/MRR, interleaving, and head caches.',
  6,
  'intermediate',
  ['p95', 'recall', 'indexLag', 'rps'],
  [
    ['req', 'query / candidate'],
    ['mine', 'two-tower embed'],
    ['res', 'ranked result'],
    ['write', 'click log'],
    ['slow', 'cold / heavy'],
  ],
  [
    { text: 'Multi-stage funnel from billions down to top 20 items', step: 0 },
    { text: 'Two-tower + BM25 candidate generation, L1 GBDT, and L2 diversity', step: 3 },
    { text: 'Position bias, exploration/exploitation, and cold-start fixes', step: 7 },
    { text: 'Offline NDCG/MRR/Hit@K plus online interleaving & A/B guardrails', step: 6 },
    { text: 'Query intent, per-stage latency budgets, and hot head caches', step: 10 },
  ],
  [
    {
      short: 'Search funnel',
      chapter: 'setup',
      title: 'Narrow billions of documents through a progressive funnel',
      body: [
        'Running a rich neural ranker over a billion items inside 50 ms is physically impossible. Production search spends cheap CPU early and heavy ML only on tiny surviving sets.',
        'Every stage trades raw volume for richer features: <b>billions → 1,000 → 100 → 20</b>.',
      ],
      metrics: { p95: 48, recall: 94, indexLag: '< 1 s', rps: 12000 },
      scene: {
        entities: {
          s0: db(-14, 0, { r: 2.0, h: 44, glyph: 'database', label: '1B Corpus', tags: [{ text: 'sharded', tone: 'paper' }] }),
          s1: block(-4, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'search', label: ['Candidates', '1,000'] }),
          s2: block(5, 0, { s: 3.6, h: 40, color: 'yellow', glyph: 'trendingUp', label: ['L1 GBDT', '100'] }),
          s3: block(14, 0, { s: 3.6, h: 42, color: 'purple', glyph: 'sparkles', label: ['L2 Neural', 'top 20'], tags: [{ text: 'personalized', tone: 'green' }] }),
          funnel: panel({ x: 0, y: 0, z: 0, dx: -176, dy: -330 }, 'Multi-Stage Search Funnel', [], {
            icon: 'search',
            chart: 'pipeline',
            stages: [
              { label: 'Corpus', value: '1B', sub: 'sharded', tone: 'gray' },
              { label: 'Retrieve', value: '1,000', sub: '2-Tower+BM25', tone: 'blue' },
              { label: 'L1 GBDT', value: '100', sub: '12 ms CPU', tone: 'amber' },
              { label: 'L2 Neural', value: '20', sub: '15 ms GPU', tone: 'violet' },
            ],
            note: 'Spend heavy ML only on tiny surviving sets',
          }),
        },
        links: {
          a: link('s0', 's1', ['s0', 's1']),
          b: link('s1', 's2', ['s1', 's2']),
          c: link('s2', 's3', ['s2', 's3']),
        },
        flows: [
          { route: ['a'], kind: 'req', rate: 3.8 },
          { route: ['b'], kind: 'mine', rate: 2.4 },
          { route: ['c'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Candidates',
      chapter: 'technique',
      title: 'Generate candidates with two-tower embeddings plus BM25',
      body: [
        'Candidate generation optimizes pure <b>recall</b>. A <span class="term">two-tower encoder</span> embeds user/query separately from items offline, letting ANN indexes fetch semantic matches alongside BM25 exact-term hits.',
        'Any relevant item dropped here can never be rescued downstream.',
      ],
      metrics: { p95: 52, recall: 95, indexLag: '800 ms', rps: 11500 },
      scene: {
        entities: {
          q: device(-14, 0, { label: 'user + query' }),
          tt: db(-2, -6, { r: 1.8, h: 38, glyph: 'layers', label: 'Two-Tower', tags: [{ text: 'semantic', tone: 'violet' }] }),
          bm: db(-2, 6, { r: 1.8, h: 38, glyph: 'search', label: 'BM25 Shards', tags: [{ text: 'exact words', tone: 'amber' }] }),
          pool: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'merge', label: ['Union Pool', '1,000 items'], tags: [{ text: '95% recall', tone: 'green' }] }),
        },
        links: {
          qt: link('q', 'tt', ['q', 'tt']),
          qb: link('q', 'bm', ['q', 'bm']),
          tp: link('tt', 'pool', ['tt', 'pool']),
          bp: link('bm', 'pool', ['bm', 'pool']),
        },
        flows: [
          { route: ['qt', 'tp'], kind: 'mine', rate: 2.4 },
          { route: ['qb', 'bp'], kind: 'req', rate: 2.4 },
        ],
      },
    },
    {
      short: 'L1 GBDT',
      chapter: 'technique',
      title: 'Score 1,000 candidates fast with GBDT tabular features',
      body: [
        'Stage 2 joins cheap precomputed signals — click-through rate (CTR), price, stock, recency, seller rating, and query-term overlap — inside a <span class="term">Gradient Boosted Decision Tree (GBDT)</span> (LightGBM/XGBoost).',
        'Trees execute in parallel CPU batches, trimming 1,000 → 100 in ~12 ms.',
      ],
      metrics: { p95: 48, recall: 95, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          pool: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'merge', label: ['1,000 Hits', 'candidates'] }),
          feat: db(0, -6, { r: 1.7, h: 36, glyph: 'database', label: 'Feature Store', tags: [{ text: 'CTR · fresh', tone: 'amber' }] }),
          gbdt: block(0, 4, { s: 4.2, h: 46, color: 'yellow', glyph: 'trendingUp', label: ['L1 GBDT', 'top 100'], tags: [{ text: '12 ms CPU', tone: 'green' }] }),
          out: block(12, 0, { s: 3.8, h: 40, color: 'green', glyph: 'filter', label: ['Shortlist', '100 items'] }),
        },
        links: {
          pg: link('pool', 'gbdt', ['pool', 'gbdt']),
          fg: link('feat', 'gbdt', ['feat', 'gbdt']),
          go: link('gbdt', 'out', ['gbdt', 'out']),
        },
        flows: [
          { route: ['pg'], kind: 'req', rate: 3.0 },
          { route: ['fg'], kind: 'mine', rate: 2.0 },
          { route: ['go'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'L2 diversity',
      chapter: 'technique',
      title: 'Neural L2 reranking optimizes session value and diversity',
      body: [
        'On the final 100 candidates, cross-attention neural rankers capture user-item interactions, sequence history, and business rules — optimizing expected click, purchase, or dwell time.',
        'Apply <b>MMR / deduplication rules</b> so slot 1–5 aren’t five identical red shirts from one seller.',
      ],
      metrics: { p95: 48, recall: 96, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          l1: block(-12, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'filter', label: ['Top 100', 'shortlist'] }),
          nn: block(0, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'sparkles', label: ['L2 Neural', 'cross-attn'], tags: [{ text: 'multi-objective', tone: 'violet' }] }),
          div: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'boxes', label: ['Diversity', 'top 20 MMR'], tags: [{ text: 'mix brands', tone: 'green' }] }),
        },
        links: {
          ln: link('l1', 'nn', ['l1', 'nn']),
          nd: link('nn', 'div', ['nn', 'div']),
        },
        flows: [
          { route: ['ln'], kind: 'mine', rate: 2.4 },
          { route: ['nd'], kind: 'res', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Position bias',
      chapter: 'problem',
      title: 'Fix position bias and balance explore vs exploit',
      body: [
        'Users click slot #1 dramatically more than slot #8 simply because it sits at the top. Training naively on raw clicks turns <span class="term">position bias</span> into a feedback loop locking old winners forever.',
        'Apply <b>inverse-propensity weighting</b> plus small exploration slices (bandits) to discover rising items.',
      ],
      metrics: { p95: 48, recall: 96, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          raw: db(-12, 0, { r: 1.9, h: 40, glyph: 'activity', label: 'Click Logs', tags: [{ text: '#1 gets 10×', tone: 'red' }] }),
          ips: block(0, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'split', label: ['De-bias +', 'Bandit'], tags: [{ text: 'IPS weights', tone: 'amber' }] }),
          trn: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'trendingUp', label: ['Fair LTR', 'explore 2%'] }),
        },
        links: {
          ri: link('raw', 'ips', ['raw', 'ips']),
          it: link('ips', 'trn', ['ips', 'trn']),
        },
        flows: [
          { route: ['ri'], kind: 'write', rate: 2.4 },
          { route: ['it'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Offline KPIs',
      chapter: 'insight',
      title: 'Score ranking quality offline with NDCG, MRR, and Hit@K',
      body: [
        'Pick metrics matched to the task. <b>Hit@K</b> checks whether retrieval found the answer at all; <b>MRR</b> rewards putting the single right item first; <b>NDCG@10</b> grades graded relevance with a logarithmic penalty for burying great items lower.',
        'Offline wins filter bad models cheaply before touching users.',
      ],
      metrics: { p95: 48, recall: 96, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          evals: db(-11, 0, { r: 1.9, h: 40, glyph: 'listChecks', label: 'Labeled Pairs', tags: [{ text: '0..3 grade', tone: 'paper' }] }),
          met: panel({ x: 3, y: 0, z: 0, dx: -115, dy: -215 }, 'Offline Ranking Metrics', [
            'Hit@K   → retrieval recall',
            'MRR     → 1st right result',
            'NDCG@10 → graded top-10',
          ]),
          gate: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'check', label: ['Release Gate', 'NDCG ↑'] }),
        },
        links: {
          eg: link('evals', 'gate', ['evals', 'gate']),
        },
        flows: [
          { route: ['eg'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Interleaving',
      chapter: 'technique',
      title: 'Validate fast with team-draft interleaving and A/B guardrails',
      body: [
        'Full A/B tests take weeks and thousands of conversions to prove a tiny ranking lift. <span class="term">Interleaving</span> blends results from models A and B inside the <i>same</i> user page — measuring clicks directly with 10–100× higher sensitivity.',
        'Follow with an A/B test checking revenue, latency, and zero-result guardrails.',
      ],
      metrics: { p95: 48, recall: 97, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          a: block(-12, -5, { s: 3.4, h: 36, color: 'blue', glyph: 'listOrdered', label: ['Ranker A', 'control'] }),
          b: block(-12, 5, { s: 3.4, h: 36, color: 'purple', glyph: 'sparkles', label: ['Ranker B', 'candidate'] }),
          mix: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'merge', label: ['Interleave', 'same SERP'], tags: [{ text: '10–50× faster', tone: 'green' }] }),
          ab: block(12, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'shield', label: ['A/B Guard', 'rev + p99'] }),
        },
        links: {
          am: link('a', 'mix', ['a', 'mix']),
          bm: link('b', 'mix', ['b', 'mix']),
          ma: link('mix', 'ab', ['mix', 'ab']),
        },
        flows: [
          { route: ['am', 'ma'], kind: 'req', rate: 2.0 },
          { route: ['bm'], kind: 'mine', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Cold start',
      chapter: 'problem',
      title: 'Rescue cold-start items and brand-new users without click history',
      body: [
        'A freshly listed product has zero clicks, zero CTR, and no ID embedding — pure behavioral rankers bury it forever.',
        'Fallback to <b>content embeddings</b> (title/image/category), popularity priors by region, and short-horizon boosts so new items earn early impressions quickly.',
      ],
      metrics: { p95: 48, recall: 96, indexLag: '800 ms', rps: 12000 },
      scene: {
        entities: {
          newi: block(-12, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'sparkles', label: ['New Listing', '0 clicks'], tags: [{ text: 'cold start', tone: 'amber' }] }),
          cont: block(0, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'braces', label: ['Content +', 'Prior Boost'], tags: [{ text: 'text/img vec', tone: 'violet' }] }),
          feed: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'trendingUp', label: ['Test Slot', 'earn CTR'] }),
        },
        links: {
          nc: link('newi', 'cont', ['newi', 'cont']),
          cf: link('cont', 'feed', ['cont', 'feed']),
        },
        flows: [
          { route: ['nc'], kind: 'slow', rate: 1.4 },
          { route: ['cf'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Query intent',
      chapter: 'technique',
      title: 'Clean typos, synonyms, and intent before hitting any shard',
      body: [
        'A shopper typing “runnig shose under 100” expects athletic shoes filtered to <code>price &lt; 100</code>. Lightweight <span class="term">query understanding</span> fixes spelling (edit distance), expands synonyms, extracts structured filters, and routes brand vs broad queries.',
        'Zero-result searches drop sharply overnight.',
      ],
      metrics: { p95: 46, recall: 97, indexLag: '800 ms', rps: 12500 },
      scene: {
        entities: {
          raw: device(-13, 0, { label: '"runnig <100"', tags: [{ text: 'typo + filter', tone: 'amber' }] }),
          qu: block(-1, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'sparkles', label: ['Query Parser', 'spell + intent'], tags: [{ text: 'price<100', tone: 'green' }] }),
          sh: block(12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'search', label: ['Clean Query', 'BM25 + filter'] }),
        },
        links: {
          rq: link('raw', 'qu', ['raw', 'qu']),
          qs: link('qu', 'sh', ['qu', 'sh']),
        },
        flows: [
          { route: ['rq', 'qs'], kind: 'req', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Time budget',
      chapter: 'technique',
      title: 'Split strict millisecond budgets and graceful fallbacks per stage',
      body: [
        'Assign hard deadlines inside the coordinator: <b>5 ms</b> query parse, <b>15 ms</b> scatter-gather candidates, <b>12 ms</b> L1 GBDT, <b>15 ms</b> L2 neural rerank.',
        'If neural L2 times out under load, shed it cleanly and serve the L1 GBDT order — never return a blank 500 error.',
      ],
      metrics: { p95: 45, recall: 97, indexLag: '800 ms', rps: 13000 },
      scene: {
        entities: {
          pnl: panel({ x: 0, y: 0, z: 0, dx: -120, dy: -220 }, '50 ms Search Budget', [
            'Parse / spell     5 ms',
            'Retrieve (1,000) 15 ms',
            'L1 GBDT (100)    12 ms',
            'L2 Neural (20)   15 ms  [fallback→L1]',
          ]),
          p1: block(-14, 2, { s: 3.4, h: 36, color: 'yellow', glyph: 'clock', label: ['Parse', '5 ms'] }),
          p2: block(-5, 2, { s: 3.4, h: 38, color: 'blue', glyph: 'search', label: ['Retrieve', '15 ms'] }),
          p3: block(4, 2, { s: 3.4, h: 38, color: 'green', glyph: 'trendingUp', label: ['L1 GBDT', '12 ms'] }),
          p4: block(13, 2, { s: 3.4, h: 38, color: 'purple', glyph: 'sparkles', label: ['L2 Neural', '15 ms'] }),
        },
        links: {
          a: link('p1', 'p2', ['p1', 'p2']),
          b: link('p2', 'p3', ['p2', 'p3']),
          c: link('p3', 'p4', ['p3', 'p4'], { style: 'dashed', label: 'shed if slow' }),
        },
        flows: [
          { route: ['a', 'b', 'c'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Head cache',
      chapter: 'solution',
      title: 'Cache Zipf-distributed head queries at the edge for sub-10 ms hits',
      body: [
        'Search traffic follows a steep power law: the top 1% of head queries (“iPhone”, “shoes”) account for 30–50% of volume, while long-tail queries appear once.',
        'Cache candidates or the non-personal ranking (TTL 30–120 s, keyed by region/locale). Run the per-user rerank after the cache, so one user never sees another’s ranking.',
      ],
      metrics: { p95: 22, recall: 97, indexLag: '800 ms', rps: 24000 },
      scene: {
        entities: {
          u: crowd(-16, -11, -5, 5, 7, 'Zipf traffic'),
          c: block(-3, 0, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['Head Cache', 'TTL 60 s'], tags: [{ text: '40% hit rate', tone: 'green' }] }),
          pipe: block(11, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'workflow', label: ['Full Funnel', 'long tail'] }),
        },
        links: {
          uc: link('u', 'c', ['u', 'c'], { heads: 'both' }),
          cp: link('c', 'pipe', ['c', 'pipe'], { style: 'dashed', label: 'tail miss' }),
        },
        flows: [
          { route: ['uc'], kind: 'res', rate: 3.8, bounce: true },
          { route: ['cp'], kind: 'req', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Large-scale search & ranking architecture',
      body: [
        'Cache hot head queries, parse typos and intent first, fan out across two-tower + BM25 shards, trim with fast GBDTs then neural diversity rerankers under strict deadlines, correct position bias, handle cold starts, and validate via NDCG plus online interleaving.',
        'Next: leaving text boxes behind in <b>Multimodal & Real-Time Voice AI</b>.',
      ],
      metrics: { p95: 22, recall: 97, indexLag: '800 ms', rps: 24000 },
      scene: {
        entities: {
          c: block(-14, 0, { s: 3.6, h: 40, color: 'green', glyph: 'zap', label: ['Parse +', 'Head Cache'] }),
          ret: block(-4, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'search', label: ['Two-Tower', '+ BM25'] }),
          l1: block(6, 0, { s: 3.6, h: 40, color: 'yellow', glyph: 'trendingUp', label: ['L1 GBDT', 'top 100'] }),
          l2: block(15, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['L2 Neural', '+ Diversity'] }),
        },
        links: {
          cr: link('c', 'ret', ['c', 'ret']),
          rl: link('ret', 'l1', ['ret', 'l1']),
          ll: link('l1', 'l2', ['l1', 'l2']),
        },
        flows: [
          { route: ['cr'], kind: 'req', rate: 2.8 },
          { route: ['rl'], kind: 'mine', rate: 2.2 },
          { route: ['ll'], kind: 'res', rate: 1.8 },
        ],
      },
    },
  ],
);

// ---------------------------------------------------------------------------
// Lesson 5: Multimodal & Real-Time Voice AI (12 steps)
// ---------------------------------------------------------------------------
const multimodalVoiceAi = lesson(
  'multimodal-voice-ai',
  'Multimodal & Real-Time Voice AI',
  'Images, PDFs, and sub-350 ms voice agents — vision tile token math, OCR vs native vision, cascaded vs speech-to-speech, VAD, barge-in, WebRTC, echo cancellation, and voice economics.',
  6,
  'intermediate',
  ['voiceMs', 'p95', 'costPer1k', 'piiRisk'],
  [
    ['req', 'audio / image in'],
    ['res', 'voice / tool out'],
    ['slow', 'cascaded lag'],
    ['mine', 'WebRTC / stream'],
    ['poison', 'barge-in / stale'],
  ],
  [
    { text: 'Image/PDF vision token math and OCR vs native vision', step: 1 },
    { text: 'Cascaded STT→LLM→TTS vs native speech-to-speech latency', step: 3 },
    { text: 'VAD turn-taking and barge-in cancellation flushing', step: 5 },
    { text: 'WebRTC vs WebSockets and client-side echo cancellation', step: 7 },
    { text: 'Multimodal tool calling, privacy consent, and cost/minute', step: 10 },
  ],
  [
    {
      short: 'Vision tokens',
      chapter: 'setup',
      title: 'Images and PDF pages become hundreds of patch and tile tokens',
      body: [
        'Vision encoders slice images into tiles or small pixel patches and project each into the LLM’s embedding space.',
        'Token cost depends on the model: for a 1024×1024 screenshot, <b>765 on GPT-4o</b>, about 1,400 on some models. Check the vision docs.',
      ],
      metrics: { voiceMs: null, p95: 850, costPer1k: '$4.20', piiRisk: 'masked' },
      scene: {
        entities: {
          img: device(-13, 0, { label: '1024×1024', tags: [{ text: '2×2 tiles', tone: 'paper' }] }),
          vit: block(0, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'eye', label: ['Vision Enc', 'tiles / patches'], tags: [{ text: 'GPT-4o: 765', tone: 'amber' }] }),
          llm: block(12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'sparkles', label: ['Multimodal', 'LLM'] }),
        },
        links: {
          iv: link('img', 'vit', ['img', 'vit']),
          vl: link('vit', 'llm', ['vit', 'llm'], { label: 'patch vectors' }),
        },
        flows: [
          { route: ['iv'], kind: 'req', rate: 2.0 },
          { route: ['vl'], kind: 'mine', rate: 2.6 },
        ],
      },
    },
    {
      short: 'OCR vs vision',
      chapter: 'tradeoff',
      title: 'Choose cheap OCR for plain prose, native vision for layout and charts',
      body: [
        'Classic OCR extracts text cheaply from clean scanned memos — but misses checkboxes, handwritten arrows, color-coded charts, and visual defects.',
        '<b>Route smartly</b>: run fast OCR first for bulk text PDFs; escalate messy tables, diagrams, and forms to native vision models.',
      ],
      metrics: { voiceMs: null, p95: 520, costPer1k: '$1.40', piiRisk: 'masked' },
      scene: {
        entities: {
          doc: block(-13, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'file', label: ['PDF Page', 'mixed'] }),
          ocr: block(2, -5, { s: 3.8, h: 38, color: 'green', glyph: 'scan', label: ['Fast OCR', 'clean prose'], tags: [{ text: '10× cheaper', tone: 'green' }] }),
          vis: block(2, 5, { s: 3.8, h: 40, color: 'purple', glyph: 'eye', label: ['Native Vision', 'charts / forms'], tags: [{ text: 'spatial cues', tone: 'violet' }] }),
        },
        links: {
          do: link('doc', 'ocr', ['doc', 'ocr']),
          dv: link('doc', 'vis', ['doc', 'vis']),
        },
        flows: [
          { route: ['do'], kind: 'res', rate: 2.8 },
          { route: ['dv'], kind: 'mine', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Cascaded STT',
      chapter: 'problem',
      title: 'Waiting STT → LLM → TTS chains add 1.5–2.5 s lag and drop prosody',
      body: [
        'Human conversation feels natural below ~350 ms pause. Traditional <span class="term">cascaded voice pipelines</span> wait for silence, transcribe (STT), call an LLM, then synthesize audio (TTS) — chaining latencies to <b>1.5–2.5 s</b>. Streaming between stages often cuts this to about 1 s.',
        'Worse, flattening voice into text deletes tone, hesitation, laughter, and sarcasm.',
      ],
      metrics: { voiceMs: 1850, p95: 2200, costPer1k: '$65.00', piiRisk: 'plain' },
      scene: {
        entities: {
          stt: block(-13, 0, { s: 3.4, h: 38, color: 'yellow', glyph: 'keyboard', label: ['STT', '+400 ms'] }),
          llm: block(-1, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'sparkles', label: ['LLM', '+600 ms'] }),
          tts: block(11, 0, { s: 3.4, h: 38, color: 'orange', glyph: 'waves', label: ['TTS', '+400 ms'], tags: [{ text: 'lost emotion', tone: 'red' }] }),
        },
        links: {
          sl: link('stt', 'llm', ['stt', 'llm'], { label: 'text only' }),
          lt: link('llm', 'tts', ['llm', 'tts'], { label: 'chunks' }),
        },
        flows: [
          { route: ['sl', 'lt'], kind: 'slow', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Native S2S',
      chapter: 'solution',
      title: 'Native speech-to-speech models respond in ~300 ms with full prosody',
      body: [
        '<span class="term">Native speech-to-speech (S2S)</span> tokenizes audio codecs directly into one multimodal transformer. No intermediate transcription hop means <b>~280–350 ms</b> conversational turns plus natural pacing, tone matching, and non-speech awareness.',
        'Trade-off: higher compute cost and harder deterministic text auditing.',
      ],
      metrics: { voiceMs: 310, p95: 380, costPer1k: '$120.00', piiRisk: 'masked' },
      scene: {
        entities: {
          mic: device(-13, 0, { label: 'speaker', tags: [{ text: 'audio tokens', tone: 'paper' }] }),
          s2s: block(0, 0, { s: 4.8, h: 52, color: 'purple', glyph: 'waves', label: ['Native S2S', 'audio↔audio'], tags: [{ text: '~310 ms turn', tone: 'green' }] }),
          spk: device(13, 0, { label: 'playback', tags: [{ text: 'keeps prosody', tone: 'green' }] }),
        },
        links: {
          ms: link('mic', 's2s', ['mic', 's2s']),
          so: link('s2s', 'spk', ['s2s', 'spk']),
        },
        flows: [
          { route: ['ms'], kind: 'mine', rate: 3.4 },
          { route: ['so'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'VAD & turns',
      chapter: 'technique',
      title: 'Tune VAD and semantic endpointing so bots stop interrupting pauses',
      body: [
        '<span class="term">Voice Activity Detection (VAD)</span> detects speech energy frames every 20–30 ms. Set silence timeout too short (200 ms) and the bot cuts off mid-thought; too long (1,200 ms) feels robotic.',
        'Combine lightweight VAD with a tiny <b>turn-detection model</b> predicting whether the sentence sounds finished.',
      ],
      metrics: { voiceMs: 330, p95: 400, costPer1k: '$120.00', piiRisk: 'masked' },
      scene: {
        entities: {
          aud: device(-13, 0, { label: '20 ms frames' }),
          vad: block(-1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'activity', label: ['VAD + Turn', 'endpoint'], tags: [{ text: 'speech vs hmm', tone: 'green' }] }),
          go: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['Trigger', 'Reply'] }),
        },
        links: {
          av: link('aud', 'vad', ['aud', 'vad']),
          vg: link('vad', 'go', ['vad', 'go']),
        },
        flows: [
          { route: ['av'], kind: 'mine', rate: 3.4 },
          { route: ['vg'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Barge-in',
      chapter: 'solution',
      title: 'Handle barge-in by cutting audio AND flushing stale generation buffers',
      body: [
        'When a caller says “Wait, stop!” mid-sentence, two things must happen within ~100 ms: <b>halt client TTS playback immediately</b> and send a cancel signal that flushes queued server audio and stale LLM context.',
        'Otherwise the agent keeps babbling old replies over the user.',
      ],
      metrics: { voiceMs: 320, p95: 390, costPer1k: '$115.00', piiRisk: 'masked' },
      scene: {
        entities: {
          usr: device(-13, 0, { label: '"Wait, stop!"', tags: [{ text: 'barge-in', tone: 'red' }] }),
          ctrl: block(0, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'ban', label: ['Interrupt', 'Controller'], tags: [{ text: 'abort < 100 ms', tone: 'green' }] }),
          buf: block(12, 0, { s: 4.0, h: 44, color: 'slab', glyph: 'replay', label: ['Audio Buffer', 'flush stale'], tags: [{ text: 'cancel token', tone: 'amber' }] }),
          seqCard: panel({ x: 0, y: 0, z: 0, dx: -158, dy: -387 }, 'Barge-In Turn Cancellation', [], {
            icon: 'waves',
            chart: 'seq',
            actors: ['Caller', 'Edge Ctrl', 'LLM / TTS'],
            messages: [
              { from: 2, to: 0, label: 'TTS audio stream', tone: 'blue' },
              { from: 0, to: 1, label: '"Wait, stop!" (VAD)', tone: 'red' },
              { from: 1, to: 2, label: 'cancel_turn(id)', tone: 'amber' },
              { from: 1, to: 0, label: 'halt playback', tone: 'green', dashed: true },
              { from: 2, to: 2, label: 'flush + truncate', tone: 'violet' },
            ],
          }),
        },
        links: {
          uc: link('usr', 'ctrl', ['usr', 'ctrl']),
          cb: link('ctrl', 'buf', ['ctrl', 'buf'], { label: 'truncate + reset' }),
        },
        flows: [
          { route: ['uc'], kind: 'poison', rate: 2.8 },
          { route: ['cb'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'WebRTC vs WS',
      chapter: 'technique',
      title: 'Stream live voice over WebRTC UDP — keep WebSockets for server-to-server',
      body: [
        'WebSockets run on TCP: one dropped Wi-Fi packet triggers head-of-line stalling while TCP waits to retransmit stale audio. <span class="term">WebRTC</span> uses UDP (SRTP) with adaptive <b>jitter buffers</b> and packet-loss concealment — dropping late frames so speech stays live.',
        'Keep WebSockets inside clean datacenter links.',
      ],
      metrics: { voiceMs: 295, p95: 350, costPer1k: '$115.00', piiRisk: 'masked' },
      scene: {
        entities: {
          ws: block(-11, -5, { s: 3.8, h: 40, color: 'orange', glyph: 'pause', label: ['WebSocket', 'TCP HoL stall'], tags: [{ text: 'server↔server', tone: 'amber' }] }),
          rtc: block(-11, 5, { s: 3.8, h: 42, color: 'green', glyph: 'wifi', label: ['WebRTC', 'UDP + SRTP'], tags: [{ text: 'jitter buffer', tone: 'green' }] }),
          sfu: block(9, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'globe', label: ['Edge SFU /', 'Voice Gateway'], tags: [{ text: 'low loss lag', tone: 'green' }] }),
        },
        links: {
          wsf: link('ws', 'sfu', ['ws', 'sfu'], { style: 'dashed' }),
          rsf: link('rtc', 'sfu', ['rtc', 'sfu'], { heads: 'both' }),
        },
        flows: [
          { route: ['wsf'], kind: 'slow', rate: 1.4 },
          { route: ['rsf'], kind: 'mine', rate: 3.8, bounce: true },
        ],
      },
    },
    {
      short: 'Echo cancel',
      chapter: 'technique',
      title: 'Enable acoustic echo cancellation and 16–24 kHz audio framing',
      body: [
        'On speakerphone, the mic picks up the bot’s own voice — triggering false barge-ins where the AI interrupts itself endlessly. Turn on client-side <span class="term">AEC (Acoustic Echo Cancellation)</span>, noise suppression, and auto-gain control.',
        'Send small 20 ms Opus chunks continuously to keep glass-to-glass latency tiny.',
      ],
      metrics: { voiceMs: 295, p95: 350, costPer1k: '$115.00', piiRisk: 'masked' },
      scene: {
        entities: {
          spk: block(-13, -5, { s: 3.6, h: 36, color: 'purple', glyph: 'waves', label: ['Bot Audio', 'out speaker'] }),
          mic: block(-13, 5, { s: 3.6, h: 36, color: 'blue', glyph: 'activity', label: ['User Mic', 'voice + echo'] }),
          aec: block(2, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['AEC + NS', 'subtract echo'], tags: [{ text: '20 ms Opus', tone: 'green' }] }),
          srv: block(13, 0, { s: 3.8, h: 40, color: 'orange', glyph: 'server', label: ['Voice Agent', 'clean stream'] }),
        },
        links: {
          sa: link('spk', 'aec', ['spk', 'aec'], { style: 'dashed', label: 'ref signal' }),
          ma: link('mic', 'aec', ['mic', 'aec']),
          as: link('aec', 'srv', ['aec', 'srv']),
        },
        flows: [
          { route: ['ma', 'as'], kind: 'mine', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Tool calling',
      chapter: 'technique',
      title: 'Keep voice tool calls asynchronous with spoken filler grounding',
      body: [
        'Calling a booking API mid-call takes 1–3 seconds — dead silence makes callers hang up. Trigger multimodal tools asynchronously, emit a brief conversational filler (“Checking flight times now…”), and validate exact spoken IDs/numbers against server state.',
        'Show key confirmations visually when a screen exists.',
      ],
      metrics: { voiceMs: 320, p95: 420, costPer1k: '$115.00', piiRisk: 'masked' },
      scene: {
        entities: {
          s2s: block(-12, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'waves', label: ['Voice Model', 'natural filler'] }),
          api: block(2, -5, { s: 3.8, h: 40, color: 'blue', glyph: 'settings', label: ['Booking API', 'async tool'] }),
          ui: device(2, 5, { label: 'visual card', tags: [{ text: 'confirm $420', tone: 'green' }] }),
          ok: block(13, 0, { s: 3.6, h: 40, color: 'green', glyph: 'check', label: ['Grounded', 'Answer'] }),
        },
        links: {
          sa: link('s2s', 'api', ['s2s', 'api'], { heads: 'both' }),
          su: link('s2s', 'ui', ['s2s', 'ui']),
          ao: link('api', 'ok', ['api', 'ok']),
        },
        flows: [
          { route: ['sa'], kind: 'mine', rate: 2.0, bounce: true },
          { route: ['su'], kind: 'res', rate: 1.6 },
        ],
      },
    },
    {
      short: 'Privacy',
      chapter: 'tradeoff',
      title: 'Voice carries biometric PII — enforce consent, redaction, and TTLs',
      body: [
        'Raw audio recordings contain voiceprints, spoken credit cards, and medical details regulated under GDPR, HIPAA, and call-recording laws.',
        'Announce recording consent upfront, redact PII from transcripts before logging or eval storage, encrypt at rest, and purge raw audio quickly.',
      ],
      metrics: { voiceMs: 320, p95: 420, costPer1k: '$115.00', piiRisk: 'tokenized' },
      scene: {
        entities: {
          aud: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'waves', label: ['Raw Audio', 'consent gate'] }),
          red: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'eyeOff', label: ['PII Redactor', 'PCI / HIPAA'], tags: [{ text: 'mask transcript', tone: 'green' }] }),
          log: db(12, 0, { r: 1.9, h: 40, glyph: 'lock', label: 'Short TTL', tags: [{ text: 'auto-purge', tone: 'green' }] }),
        },
        links: {
          ar: link('aud', 'red', ['aud', 'red']),
          rl: link('red', 'log', ['red', 'log']),
        },
        flows: [
          { route: ['ar', 'rl'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Voice cost',
      chapter: 'insight',
      title: 'Track cost per voice minute — audio tokens add up 10× faster than text',
      body: [
        'Continuous audio streams burn thousands of tokens per minute even during silence unless gated. A cascaded STT + small LLM + TTS stack often runs <b>~$0.02–0.06/min</b>; native speech-to-speech runs <b>~$0.06–0.25/min</b>.',
        'Gate dead silence with local VAD, cap max call duration, and use hybrid routing for cheap FAQ calls.',
      ],
      metrics: { voiceMs: 320, p95: 420, costPer1k: '$58.00', piiRisk: 'tokenized' },
      scene: {
        entities: {
          pnl: panel({ x: 0, y: 0, z: 0, dx: -120, dy: -220 }, 'Approx Cost / Voice Minute', [
            'Cascaded STT→LLM→TTS  $0.02–0.06',
            'Native S2S realtime   $0.06–0.25',
            '= Gate silence via local VAD!',
          ]),
          cas: block(-11, 2, { s: 3.8, h: 40, color: 'green', glyph: 'dollar', label: ['Cascaded', 'cheap FAQ'] }),
          vad: block(1, 2, { s: 3.8, h: 40, color: 'yellow', glyph: 'filter', label: ['Local VAD', 'drop silence'] }),
          s2s: block(12, 2, { s: 3.8, h: 42, color: 'purple', glyph: 'waves', label: ['Native S2S', 'premium UX'] }),
        },
        links: {
          cv: link('cas', 'vad', ['cas', 'vad']),
          vs: link('vad', 's2s', ['vad', 's2s']),
        },
        flows: [
          { route: ['cv', 'vs'], kind: 'req', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Multimodal & real-time voice stack',
      body: [
        'Budget image tile tokens and route simple PDFs to OCR. Choose native S2S (~300 ms) over cascaded STT→LLM→TTS when feel matters, stream over WebRTC with client AEC, tune VAD + barge-in buffer flushes, redact biometric PII, and watch cost per minute.',
        'Next module: building reliable autonomous loops in <b>Workflows vs Agents & Tool Loops</b>.',
      ],
      metrics: { voiceMs: 320, p95: 420, costPer1k: '$58.00', piiRisk: 'tokenized' },
      scene: {
        entities: {
          cl: device(-14, 0, { label: 'client AEC', tags: [{ text: '20 ms Opus', tone: 'green' }] }),
          rtc: block(-4, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'wifi', label: ['WebRTC', 'SFU / VAD'] }),
          s2s: block(6, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'waves', label: ['Native S2S', 'barge-in OK'] }),
          api: block(15, 0, { s: 3.6, h: 40, color: 'green', glyph: 'shield', label: ['Tools +', 'PII Redact'] }),
        },
        links: {
          cr: link('cl', 'rtc', ['cl', 'rtc'], { heads: 'both' }),
          rs: link('rtc', 's2s', ['rtc', 's2s'], { heads: 'both' }),
          sa: link('s2s', 'api', ['s2s', 'api'], { heads: 'both' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'mine', rate: 3.0, bounce: true },
          { route: ['sa'], kind: 'res', rate: 1.8, bounce: true },
        ],
      },
    },
  ],
);

export const AI_APPS_LESSONS = {
  'context-engineering': contextEngineering,
  'rag-systems': ragSystems,
  'rag-hybrid-rerank': ragHybridRerank,
  'embeddings-search': embeddingsSearch,
  'multimodal-voice-ai': multimodalVoiceAi,
};
