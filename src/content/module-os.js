import { block, db, crowd, device, zone, queue, panel, link } from './helpers.js';

const makeLesson = (id, title, summary, minutes, level, metrics, legend, goals, steps) => ({
  id, title, summary, minutes, level, metrics, legend, goals, steps,
});

export const OS_MODULE = {
  id: 'os-concurrency',
  num: '18',
  title: 'OS, Concurrency & Memory',
  color: 'sea',
  lessons: [
    { id: 'os-processes-threads', title: 'Processes, Threads & Context' },
    { id: 'os-locks-deadlocks', title: 'Mutexes, Deadlocks & Atomics' },
    { id: 'os-event-loop-async', title: 'Event Loops & Async I/O' },
    { id: 'os-virtual-memory', title: 'Virtual Memory & CPU Caches' },
    { id: 'os-filesystems-io', title: 'File Systems & Zero-Copy I/O' },
  ],
};

// ======================== MODULE 18: OS & CONCURRENCY ========================
const osProcessesThreads = makeLesson(
  'os-processes-threads',
  'Processes, Threads & Context',
  'Virtual address layout, ring 3 ↔ ring 0 syscalls, context-switch cache costs, and picking processes, OS threads, or M:N green threads.',
  6, 'beginner', ['p95', 'isolation', 'throughput', 'errors'],
  [['req', 'work / syscall'], ['res', 'ready / reply'], ['ping', 'context switch'], ['slow', 'thrashing']],
  [
    { text: 'Processes isolate virtual memory; threads share the heap', step: 0 },
    { text: 'Goroutines and virtual threads use ~2 KB stacks for massive scale', step: 2 },
    { text: 'User space vs kernel space traps cost 100–500 ns per syscall', step: 4 },
    { text: 'Context switching pollutes L1/L2/TLB caches and stalls CPUs', step: 7 },
    { text: 'Match multi-process, thread pools, or M:N schedulers to workload', step: 10 },
  ],
  [
    {
      short: 'Proc vs Thr', chapter: 'setup', title: 'Separate address spaces vs shared heap',
      body: [
        'A <b>Process</b> isolates virtual memory, file descriptors, and credentials — if one worker crashes, siblings survive.',
        'A <b>Thread</b> shares heap, globals, and sockets inside a process: nanosecond pointer sharing, but one bad write can corrupt everything.',
      ],
      callout: { kind: 'insight', text: 'Share memory for speed (threads); isolate memory for safety (processes).' },
      metrics: { p95: 12, isolation: 'strict', throughput: 4800, errors: 0 },
      scene: {
        entities: {
          z1: zone(-17, -4, -8, 8, 'PROCESS A · ISOLATED'),
          z2: zone(4, 17, -8, 10, 'PROCESS B · SHARED HEAP'),
          p1: block(-10, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'box', label: ['Process A', 'own heap'], tags: [{ text: 'crash safe', tone: 'green' }] }),
          p2: block(10, -2, { s: 4.0, h: 44, color: 'green', glyph: 'layers', label: ['Thread 1 & 2', 'shared heap'], tags: [{ text: 'fast RAM share', tone: 'amber' }] }),
          heap: db(10, 7, { r: 1.6, h: 28, glyph: 'database', label: 'heap' }),
        },
        links: {
          pp: link('p1', 'p2', ['p1', 'p2'], { style: 'dashed', heads: 'both', label: 'IPC pipe' }),
          ph: link('p2', 'heap', ['p2', 'heap'], { heads: 'both' }),
        },
        flows: [
          { route: ['pp'], kind: 'ping', rate: 1.2, bounce: true },
          { route: ['ph'], kind: 'req', rate: 2.4, bounce: true },
        ],
      },
    },
    {
      short: 'Memory map', chapter: 'technique', title: 'Inside one process: stack vs heap layout',
      body: [
        'A process maps <b>Text</b> (code), <b>Data/BSS</b> (globals), upward-growing <b>Heap</b> (<code>brk</code>/<code>mmap</code>), shared libs, and downward-growing thread <b>Stacks</b>.',
        'Stacks are L1-hot O(1) bump allocations; an unmapped <b>guard page</b> traps stack overflow cleanly with <code>SIGSEGV</code>.',
      ],
      metrics: { p95: 8, isolation: 'strict', throughput: 9200, errors: 0 },
      scene: {
        entities: {
          zProc: zone(-17, 17, -9, 9, 'VIRTUAL ADDRESS SPACE (64-BIT)'),
          text: block(-13, 0, { s: 3.6, h: 40, color: 'slab', glyph: 'code', label: ['Text & Data', 'RX / globals'] }),
          heap: db(-2, -1, { r: 1.9, h: 42, glyph: 'layers', label: 'Heap (malloc ↑)' }),
          stacks: block(11, -3, { s: 3.8, h: 46, color: 'purple', glyph: 'listOrdered', label: ['Thread Stacks', '1–8 MB each ↓'], tags: [{ text: 'guard page', tone: 'red' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -225 }, 'Stack vs Heap', [
            'Stack   ~1 ns   LIFO, fixed size',
            'Heap   ~50 ns   malloc/GC, shared',
            '= Guard page traps stack overflow',
          ], { icon: 'layers' }),
        },
        links: {
          th: link('text', 'heap', ['text', 'heap'], { style: 'dashed' }),
          hs: link('heap', 'stacks', ['heap', 'stacks'], { style: 'dashed', heads: 'both', label: 'unmapped gap' }),
        },
        flows: [
          { route: ['th'], kind: 'req', rate: 1.6 },
          { route: ['hs'], kind: 'ping', rate: 0.9, bounce: true },
        ],
      },
    },
    {
      short: 'Proc vs green', chapter: 'insight', title: 'Process vs OS thread vs green thread (2 KB stack)',
      body: [
        'OS threads each reserve <b>1–8 MB</b> of address space for a stack. RAM is used only for touched pages, but 100k threads still strain memory, thread limits and the scheduler.',
        '<b>Goroutines</b> and virtual threads use small growable stacks (~2 KB at start); async tasks keep only their saved state. Many tasks share a few OS threads (M:N).',
      ],
      callout: { kind: 'tip', text: '100k goroutines × 2 KB ≈ 200 MB. 100k OS threads × 2 MB reserve ≈ 200 GB of address space, not RAM.' },
      changes: ['+ M:N user-space scheduler', '~ Reserved stack: 2 MB → 2 KB (1,000× smaller)'],
      metrics: { p95: 10, isolation: 'scoped', throughput: 42000, errors: 0 },
      scene: {
        entities: {
          zUser: zone(-18, 6, -9, 9, 'USER SPACE · M:N RUNTIME'),
          zKern: zone(8, 18, -9, 9, 'OS CORES'),
          tasks: crowd(-16, -7, -6, 6, 12, '100k goroutines'),
          sched: block(1, 0, { s: 4.0, h: 46, color: 'green', glyph: 'workflow', label: ['M:N Scheduler', 'work-stealing'], tags: [{ text: '2 KB stack', tone: 'green' }] }),
          cores: block(13, 0, { s: 4.0, h: 46, color: 'blue', glyph: 'cpu', label: ['4 OS Threads', 'on 4 cores'], cpu: 0.74 }),
          card: panel({ x: 0, y: 0, z: 0, dx: -400, dy: -220 }, 'Scale Comparison', [
            'Process    ~1 ms spawn · isolated',
            'OS Thread  ~50 µs spawn · 1–8 MB',
            '= Goroutine  ~2 µs spawn · 2 KB',
          ], { icon: 'scale' }),
        },
        links: {
          ts: link('tasks', 'sched', ['tasks', 'sched']),
          sc: link('sched', 'cores', ['sched', 'cores'], { label: 'multiplex' }),
        },
        flows: [
          { route: ['ts', 'sc'], kind: 'res', rate: 4.0 },
        ],
      },
    },
    {
      short: 'PCB & TCB', chapter: 'technique', title: 'What the kernel tracks: PCB vs TCB',
      body: [
        'The <b>PCB (Process Control Block)</b> stores PID, page-table root (<code>CR3</code>), open FDs, and UID/GID.',
        'Each lighter <b>TCB (Thread Control Block)</b> points to its PCB and saves only TID, registers (<code>RIP</code>, <code>RSP</code>), priority, and TLS.',
      ],
      metrics: { p95: 9, isolation: 'strict', throughput: 12000, errors: 0 },
      scene: {
        entities: {
          zKern: zone(-17, 17, -9, 9, 'KERNEL MEMORY · TASK STRUCTS'),
          pcb: block(-10, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'idCard', label: ['PCB', 'PID · CR3 · FDs'], tags: [{ text: 'heavy state', tone: 'paper' }] }),
          tcb1: block(5, -6, { s: 3.6, h: 36, color: 'green', glyph: 'activity', label: ['TCB #1', 'RSP · RIP · regs'] }),
          tcb2: block(5, 6, { s: 3.6, h: 36, color: 'green', glyph: 'activity', label: ['TCB #2', 'RSP · RIP · regs'] }),
          fds: db(14, 0, { r: 1.6, h: 34, glyph: 'file', label: 'open FDs' }),
        },
        links: {
          p1: link('pcb', 'tcb1', ['pcb', 'tcb1']),
          p2: link('pcb', 'tcb2', ['pcb', 'tcb2']),
          t1f: link('tcb1', 'fds', ['tcb1', 'fds'], { style: 'dashed' }),
          t2f: link('tcb2', 'fds', ['tcb2', 'fds'], { style: 'dashed' }),
        },
        flows: [
          { route: ['p1'], kind: 'req', rate: 1.6 },
          { route: ['p2'], kind: 'req', rate: 1.6 },
          { route: ['t1f'], kind: 'res', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Syscall trap', chapter: 'technique', title: 'User space (ring 3) vs Kernel space (ring 0)',
      body: [
        'Apps run in <b>user space (ring 3)</b>; sockets, files, and memory mapping (<code>mmap</code>) need a <code>syscall</code> into <b>kernel space (ring 0)</b>.',
        'A function call takes <b>~1–2 ns</b> vs <b>~100–500 ns</b> for a syscall trap (saving registers, validating pointers, KPTI). Batch syscalls whenever possible.',
      ],
      callout: { kind: 'warn', text: 'Linux vDSO maps clock_gettime() into user space to avoid ring 0 traps in hot loops.' },
      metrics: { p95: 14, isolation: 'strict', throughput: 18000, errors: 0 },
      scene: {
        entities: {
          zUser: zone(-17, -2, -8, 8, 'USER SPACE · RING 3'),
          zKern: zone(2, 17, -8, 8, 'KERNEL SPACE · RING 0'),
          app: block(-10, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'window', label: ['App Code', 'unprivileged'], tags: [{ text: 'fn call: ~1 ns', tone: 'green' }] }),
          gate: block(0, 0, { s: 3.0, h: 48, color: 'yellow', glyph: 'shield', label: ['SYSCALL', 'trap gate'], tags: [{ text: '100–500 ns', tone: 'amber' }] }),
          kern: block(10, 0, { s: 4.2, h: 48, color: 'orange', glyph: 'settings', label: ['Kernel', 'hardware access'], cpu: 0.48 }),
        },
        links: {
          ag: link('app', 'gate', ['app', 'gate'], { label: 'trap' }),
          gk: link('gate', 'kern', ['gate', 'kern'], { heads: 'both', label: 'sysret' }),
        },
        flows: [
          { route: ['ag', 'gk'], kind: 'ping', rate: 2.2, bounce: true },
        ],
      },
    },
    {
      short: 'fork & CoW', chapter: 'technique', title: 'How fork() stays fast with Copy-on-Write',
      body: [
        '<b>Copy-on-Write (CoW)</b> keeps <code>fork()</code> fast for small processes: it copies only page tables and marks memory <b>read-only</b>. For a big heap, fork itself pauses (about 10 ms per GB).',
        'Both processes read shared RAM until one writes, triggering a minor fault that copies just that <b>4 KB page</b>.',
      ],
      changes: ['+ Read-only shared pages on fork()', '~ Copy only modified 4 KB pages'],
      metrics: { p95: 11, isolation: 'strict', throughput: 15000, errors: 0 },
      scene: {
        entities: {
          parent: block(-11, -5, { s: 3.8, h: 40, color: 'blue', glyph: 'box', label: ['Parent PID 10', 'writes page #7'] }),
          child: block(-11, 5, { s: 3.8, h: 40, color: 'green', glyph: 'gitBranch', label: ['Child PID 11', 'reads shared'] }),
          shared: db(3, -3, { r: 1.9, h: 40, glyph: 'layers', label: 'Shared RAM (RO)' }),
          copy: db(12, 5, { r: 1.6, h: 32, glyph: 'file', label: '4 KB CoW Copy', tags: [{ text: 'on write only', tone: 'amber' }] }),
        },
        links: {
          ps: link('parent', 'shared', ['parent', 'shared']),
          cs: link('child', 'shared', ['child', 'shared']),
          sc: link('shared', 'copy', ['shared', 'copy'], { style: 'dashed', label: 'minor fault' }),
        },
        flows: [
          { route: ['cs'], kind: 'res', rate: 1.8 },
          { route: ['ps', 'sc'], kind: 'write', rate: 1.4 },
        ],
      },
    },
    {
      short: 'IPC channels', chapter: 'technique', title: 'How isolated processes talk (IPC)',
      body: [
        'Isolated processes talk via <b>IPC</b>: <b>pipes</b>, <b>Unix domain sockets</b> (no TCP stack, ~2–10 µs kernel copy), or <b>POSIX shared memory</b>.',
        '<code>shm_open</code> + <code>mmap</code> maps identical frames into both processes for zero-copy sub-microsecond speed — bring your own lock or ring buffer.',
      ],
      metrics: { p95: 6, isolation: 'strict', throughput: 38000, errors: 0 },
      scene: {
        entities: {
          p1: block(-12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'box', label: ['Producer', 'Process A'] }),
          pipe: block(0, -6, { s: 3.6, h: 32, color: 'yellow', glyph: 'arrowRight', label: ['Pipe / UDS', '2 copies · ~5 µs'] }),
          shm: db(0, 6, { r: 1.8, h: 34, glyph: 'zap', label: 'Shared Mem (0-copy)', tags: [{ text: '< 500 ns', tone: 'green' }] }),
          p2: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'box', label: ['Consumer', 'Process B'] }),
        },
        links: {
          ap: link('p1', 'pipe', ['p1', 'pipe'], { style: 'dashed' }),
          pb: link('pipe', 'p2', ['pipe', 'p2'], { style: 'dashed' }),
          as: link('p1', 'shm', ['p1', 'shm']),
          sb: link('shm', 'p2', ['shm', 'p2']),
        },
        flows: [
          { route: ['ap', 'pb'], kind: 'ping', rate: 1.2 },
          { route: ['as', 'sb'], kind: 'res', rate: 3.6 },
        ],
      },
    },
    {
      short: 'Context switch', chapter: 'problem', title: 'Hidden cost of preemption: cold L1/L2 & TLB',
      body: [
        'Direct <b>context-switch</b> register save/restore costs <b>1–10 µs</b>.',
        'The hidden tax is <b>indirect</b>: process switches reload <code>CR3</code>/TLB, and thread switches evict warm L1/L2 cache lines and branch predictors — stalling work for tens to hundreds of µs.',
      ],
      callout: { kind: 'insight', text: 'Thread switches stay cheaper because siblings share one page table (no TLB flush).' },
      metrics: { p95: 85, isolation: 'shared', throughput: 4100, errors: 0 },
      scene: {
        entities: {
          t1: block(-12, -5, { s: 3.6, h: 38, color: 'blue', glyph: 'play', label: ['Thread A', 'preempted'] }),
          t2: block(-12, 5, { s: 3.6, h: 38, color: 'purple', glyph: 'pause', label: ['Thread B', 'resuming'] }),
          sched: block(0, 0, { s: 4.0, h: 46, color: 'yellow', glyph: 'refresh', label: ['Scheduler', 'save/load regs'], tags: [{ text: '1–10 µs direct', tone: 'amber' }], cpu: 0.65 }),
          cache: db(12, 0, { r: 2.0, h: 44, glyph: 'flame', label: 'Cold L1/L2/TLB', tags: [{ text: 'cache evicted!', tone: 'red' }], heat: 0.72 }),
        },
        links: {
          a1: link('t1', 'sched', ['t1', 'sched']),
          a2: link('t2', 'sched', ['t2', 'sched']),
          sc: link('sched', 'cache', ['sched', 'cache'], { style: 'cut', label: 'evict lines' }),
        },
        flows: [
          { route: ['a1', 'sc'], kind: 'ping', rate: 2.2 },
          { route: ['a2', 'sc'], kind: 'slow', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Thrashing', chapter: 'problem', title: '10,000 runnable threads queue up and lose their cache',
      body: [
        '10,000 runnable OS threads on 4 cores reserve <b>10–80 GB</b> of address space for stacks and pack the run queue.',
        'The CPU looks busy at <b>96%</b>, but each thread waits long for its turn, and cache misses eat much of each time slice. Throughput collapses.',
      ],
      changes: ['− 10k runnable threads on 4 cores', '− Tail latency explodes 50×'],
      metrics: { p95: 620, isolation: 'shared', throughput: 600, errors: 4 },
      scene: {
        entities: {
          t: crowd(-16, -7, -6, 6, 12, '10k OS threads'),
          q: queue(-2, 0, 6, [1, 0], { gap: 1.1 }),
          cpu: block(10, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'cpu', label: ['4 CPU Cores', 'cache misses'], cpu: 0.96, heat: 0.9, tags: [{ text: 'long waits!', tone: 'red' }] }),
        },
        links: {
          tq: link('t', 'q', ['t', 'q']),
          qc: link('q', 'cpu', ['q', 'cpu'], { label: 'swap storm' }),
        },
        flows: [
          { route: ['tq', 'qc'], kind: 'slow', rate: 4.4 },
        ],
      },
    },
    {
      short: 'Thread pool', chapter: 'solution', title: 'Bound concurrency with a sized thread pool',
      body: [
        'Feed tasks through a bounded queue into a fixed pool. For <b>CPU-bound</b> work, size to <code>num_cores</code> (+1) to avoid context switches.',
        'For blocking <b>I/O</b>, this rule guides sizing: <code>cores × (1 + wait/compute)</code>. Bounded queues shed load instead of OOMing.',
      ],
      changes: ['+ Fixed pool ≈ num_cores (CPU work)', '+ Bounded queue applies backpressure'],
      metrics: { p95: 14, isolation: 'scoped', throughput: 24000, errors: 0 },
      scene: {
        entities: {
          req: crowd(-16, -9, -5, 5, 8, 'burst traffic'),
          q: queue(-4, 0, 4, [1, 0], { gap: 1.1 }),
          pool: block(5, 0, { s: 4.2, h: 46, color: 'green', glyph: 'layers', label: ['Thread Pool', 'size = 4 cores'], tags: [{ text: 'bounded', tone: 'green' }] }),
          cpu: block(14, 0, { s: 3.6, h: 42, color: 'blue', glyph: 'cpu', label: ['4 Cores', 'warm cache ✓'], cpu: 0.78 }),
        },
        links: {
          rq: link('req', 'q', ['req', 'q']),
          qp: link('q', 'pool', ['q', 'pool']),
          pc: link('pool', 'cpu', ['pool', 'cpu']),
        },
        flows: [
          { route: ['rq', 'qp', 'pc'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Trade-offs', chapter: 'tradeoff', title: 'Interview matrix: picking the right concurrency model',
      body: [
        'Match model to isolation and I/O shape: <b>Multi-process</b> for crash isolation (Chrome, Nginx, Postgres); <b>thread pool</b> for CPU-bound math (JVM, encoders); <b>M:N / async</b> for massive idle sockets (Go, Tokio, Node, Redis).',
      ],
      metrics: { p95: 11, isolation: 'strict', throughput: 38000, errors: 0 },
      scene: {
        entities: {
          chrome: block(-12, -5, { s: 3.8, h: 40, color: 'blue', glyph: 'shield', label: ['Multi-Process', 'Chrome · Postgres'], tags: [{ text: 'max isolation', tone: 'green' }] }),
          jvm: block(0, 5, { s: 3.8, h: 40, color: 'yellow', glyph: 'cpu', label: ['Thread Pool', 'CPU-bound jobs'], tags: [{ text: 'pool = cores', tone: 'paper' }] }),
          go: block(12, -5, { s: 3.8, h: 40, color: 'green', glyph: 'workflow', label: ['M:N / Async', 'Go · Tokio · Nginx'], tags: [{ text: '100k+ conns', tone: 'violet' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -225 }, 'Decision Guide', [
            'Crash isolation needed? → Process',
            'Heavy CPU math?         → N-core Pool',
            '= High I/O concurrency? → Async / Go',
          ], { icon: 'route' }),
        },
        links: {
          cj: link('chrome', 'jvm', ['chrome', 'jvm'], { style: 'dashed', heads: 'none' }),
          jg: link('jvm', 'go', ['jvm', 'go'], { style: 'dashed', heads: 'none' }),
        },
        flows: [
          { route: ['cj', 'jg'], kind: 'ping', rate: 1.0, bounce: true },
        ],
      },
    },
    {
      short: 'Recap', chapter: 'recap', title: 'Recap',
      body: [
        `<ul class="takeaways">
          <li><b>Processes</b> isolate memory; <b>threads</b> share the heap (fast, race-prone).</li>
          <li><b>Syscalls</b> cost ~100–500 ns; <code>fork()</code> stays fast via <b>Copy-on-Write</b>.</li>
          <li><b>Context switches</b> add cold <b>L1/L2/TLB</b> misses beyond 1–10 µs direct cost.</li>
          <li>Size CPU pools to <b>num_cores</b>; use <b>2 KB goroutines</b> for high I/O concurrency.</li>
        </ul>`,
      ],
      callout: { kind: 'next', text: 'Next: <b>Mutexes, Deadlocks & Atomics</b>.' },
      metrics: { p95: 10, isolation: 'scoped', throughput: 42000, errors: 0 },
      scene: {
        entities: {
          p: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'box', label: ['Process', 'isolated VM'] }),
          t: block(0, 0, { s: 3.8, h: 42, color: 'green', glyph: 'workflow', label: ['M:N Scheduler', '2 KB tasks'] }),
          c: block(12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'cpu', label: ['CPU Cores', 'warm caches ✓'], cpu: 0.72 }),
        },
        links: {
          pt: link('p', 't', ['p', 't'], { style: 'dashed', label: 'IPC / spawn' }),
          tc: link('t', 'c', ['t', 'c'], { label: 'bounded run' }),
        },
        flows: [
          { route: ['pt', 'tc'], kind: 'res', rate: 2.8 },
        ],
      },
    },
  ],
);

const osLocksDeadlocks = makeLesson(
  'os-locks-deadlocks',
  'Mutexes, Deadlocks & Atomics',
  'Fix race conditions, break all 4 Coffman deadlock conditions, tune lock granularity, and avoid ABA bugs in CAS atomics.',
  7, 'intermediate', ['lockWait', 'errors', 'throughput', 'p95'],
  [['req', 'thread access'], ['poison', 'deadlock / race'], ['res', 'safe acquire'], ['write', 'atomic CAS']],
  [
    { text: 'Unsynchronized read-modify-write races silently lose updates', step: 0 },
    { text: 'Global lock ordering mathematically eliminates circular wait', step: 1 },
    { text: 'Choose spinlock, futex mutex, RWLock, or striping by hold time', step: 4 },
    { text: 'Avoid ABA bugs and cache-line bouncing in lock-free CAS code', step: 9 },
  ],
  [
    {
      short: 'Race & bug', chapter: 'problem', title: 'Check-then-act races lose updates silently',
      body: [
        '<code>balance -= 100</code> compiles to <b>Load → Subtract → Store</b>. If two threads interleave, both read <code>$500</code> and write <code>$400</code> — $100 vanishes silently.',
        'Unsynchronized check-then-act logic creates non-deterministic <b>race conditions</b> that pass unit tests and corrupt prod.',
      ],
      callout: { kind: 'warn', text: 'Unsynchronized, non-atomic access with at least one write (a data race) is undefined behavior in C, C++ and unsafe Rust.' },
      metrics: { lockWait: 0, errors: 50, throughput: 12000, p95: 8 },
      scene: {
        entities: {
          t1: block(-11, -5, { s: 3.8, h: 40, color: 'orange', glyph: 'alert', label: ['Thread 1', 'read $500 → $400'], heat: 0.7 }),
          t2: block(-11, 5, { s: 3.8, h: 40, color: 'orange', glyph: 'alert', label: ['Thread 2', 'read $500 → $400'], heat: 0.7 }),
          mem: db(8, 0, { r: 2.1, h: 44, glyph: 'database', label: 'balance = $400 (!)', tags: [{ text: '$100 lost!', tone: 'red' }], heat: 0.85 }),
        },
        links: {
          a: link('t1', 'mem', ['t1', 'mem'], { style: 'cut', label: 'overwrite' }),
          b: link('t2', 'mem', ['t2', 'mem'], { style: 'cut', label: 'overwrite' }),
        },
        flows: [
          { route: ['a'], kind: 'poison', rate: 2.2 },
          { route: ['b'], kind: 'poison', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Lock order', chapter: 'solution', title: 'Break circular wait: always lock lower ID first',
      body: [
        'Locking <code>from</code> then <code>to</code> invites deadlock. Enforce a <b>global lock order</b>: always acquire <code>min(A, B)</code> then <code>max(A, B)</code> so cycles become impossible.',
        'Keep critical sections tiny — never run network RPC or disk I/O while holding a mutex.',
      ],
      callout: { kind: 'tip', text: 'For dynamic graphs without static IDs, use try_lock() with jittered backoff.' },
      changes: ['+ Canonical lock order: min(id) → max(id)', '− Circular wait deadlock eliminated'],
      metrics: { lockWait: 4, errors: 0, throughput: 8600, p95: 16 },
      scene: {
        entities: {
          t: crowd(-16, -9, -5, 5, 6, 'workers'),
          a: block(-1, 0, { s: 3.8, h: 42, color: 'green', glyph: 'lock', label: ['Lock A (id 1)', 'always 1st'], tags: [{ text: 'strict order', tone: 'green' }] }),
          b: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'lock', label: ['Lock B (id 2)', 'always 2nd'] }),
        },
        links: {
          ta: link('t', 'a', ['t', 'a']),
          ab: link('a', 'b', ['a', 'b'], { label: 'id 1 → id 2' }),
        },
        flows: [
          { route: ['ta', 'ab'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Deadlock', chapter: 'problem', title: 'AB-BA deadlock: Thread 1 holds A wanting B',
      body: [
        'Thread 1 holds A wanting B; Thread 2 holds B wanting A. Neither yields — both sleep forever.',
        'A <b>deadlock</b> freezes throughput at 0% CPU until a watchdog kills the process.',
      ],
      metrics: { lockWait: 9999, errors: 100, throughput: 0, p95: 9999 },
      scene: {
        entities: {
          zDead: zone(-15, 15, -7, 7, 'WAIT-FOR CYCLE · FROZEN'),
          t1: block(-9, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'lock', label: ['Thread 1', 'holds A'], heat: 0.92, tags: [{ text: 'blocked', tone: 'red' }] }),
          t2: block(9, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'lock', label: ['Thread 2', 'holds B'], heat: 0.92, tags: [{ text: 'blocked', tone: 'red' }] }),
        },
        links: {
          a: link('t1', 't2', ['t1', 't2'], { style: 'cut', label: 'wants B' }),
          b: link('t2', 't1', ['t2', 't1'], { style: 'cut', label: 'wants A' }),
        },
        flows: [
          { route: ['a'], kind: 'poison', rate: 1.5 },
          { route: ['b'], kind: 'poison', rate: 1.5 },
        ],
      },
    },
    {
      short: '4 Coffman', chapter: 'technique', title: 'Kill any ONE of the 4 Coffman conditions',
      body: [
        'Deadlock needs ALL four <b>Coffman conditions</b>: <b>Mutual Exclusion</b>, <b>Hold &amp; Wait</b>, <b>No Preemption</b>, and <b>Circular Wait</b>.',
        'Break any one: use atomics/MVCC, acquire all locks together, add <code>try_lock</code> timeouts, or enforce global lock ordering.',
      ],
      metrics: { lockWait: 3, errors: 0, throughput: 10400, p95: 14 },
      scene: {
        entities: {
          c1: block(-12, -5, { s: 3.6, h: 36, color: 'blue', glyph: 'lock', label: ['1. Mutual Excl', 'fix: atomics/MVCC'] }),
          c2: block(12, -5, { s: 3.6, h: 36, color: 'yellow', glyph: 'hourglass', label: ['2. Hold & Wait', 'fix: grab all once'] }),
          c3: block(-12, 5, { s: 3.6, h: 36, color: 'purple', glyph: 'timer', label: ['3. No Preempt', 'fix: try_lock+TTL'] }),
          c4: block(12, 5, { s: 3.6, h: 36, color: 'green', glyph: 'route', label: ['4. Circular Wait', 'fix: lock order ✓'] }),
          core: block(0, 0, { s: 3.2, h: 38, color: 'slab', glyph: 'shield', label: ['Break 1', 'safe'] }),
        },
        links: {
          l1: link('c1', 'core', ['c1', 'core'], { style: 'dashed' }),
          l2: link('c2', 'core', ['c2', 'core'], { style: 'dashed' }),
          l3: link('c3', 'core', ['c3', 'core'], { style: 'dashed' }),
          l4: link('c4', 'core', ['c4', 'core']),
        },
        flows: [
          { route: ['l4'], kind: 'res', rate: 2.4 },
        ],
      },
    },
    {
      short: 'Spin vs futex', chapter: 'technique', title: 'Spinlocks vs sleeping mutexes (Linux futex)',
      body: [
        '<b>Spinlocks</b> busy-wait (~20 ns uncontended) — great for tiny kernel locks, terrible if the holder is preempted.',
        'Linux <b>futex</b> mutexes take one user-space atomic (~15–30 ns, zero syscall!) when free, and sleep in the kernel (~1–5 µs) only on contention.',
      ],
      metrics: { lockWait: 2, errors: 0, throughput: 28000, p95: 6 },
      scene: {
        entities: {
          zFast: zone(-16, -2, -9, 9, 'USER SPACE · UNCONTENDED'),
          zSlow: zone(2, 18, -9, 9, 'CONTENDED WAIT QUEUE'),
          t: block(-10, -5, { s: 3.6, h: 36, color: 'green', glyph: 'zap', label: ['Fast Path', '1 atomic · ~20 ns'] }),
          spin: block(-10, 5, { s: 3.6, h: 36, color: 'yellow', glyph: 'refresh', label: ['Spinlock', 'busy-wait CPU'], cpu: 0.92 }),
          q: queue(4, 0, 4, [1, 0], { gap: 1.0 }),
          futex: block(13, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'pause', label: ['futex_wait', 'sleep · 1–5 µs'] }),
        },
        links: {
          tf: link('t', 'q', ['t', 'q'], { style: 'dashed', label: 'if held' }),
          qf: link('q', 'futex', ['q', 'futex']),
        },
        flows: [
          { route: ['tf', 'qf'], kind: 'req', rate: 1.8 },
        ],
      },
    },
    {
      short: 'Granularity', chapter: 'technique', title: 'Coarse lock vs fine lock vs lock striping',
      body: [
        'One global lock serializes every core; per-key locks bloat RAM. <b>Lock striping</b> (e.g., Guava’s <code>Striped</code>) hashes keys across 16–64 locks — cutting contention 16–64× cheaply.',
      ],
      changes: ['+ 16–64 striped bucket locks', '~ Throughput scales across CPU cores'],
      metrics: { lockWait: 1, errors: 0, throughput: 36000, p95: 5 },
      scene: {
        entities: {
          t: crowd(-16, -9, -6, 6, 8, '16 threads'),
          s1: block(-1, -9, { s: 3.4, h: 34, color: 'green', glyph: 'lock', label: ['Stripe 0–3'] }),
          s2: block(-1, 0, { s: 3.4, h: 34, color: 'green', glyph: 'lock', label: ['Stripe 4–7'] }),
          s3: block(-1, 9, { s: 3.4, h: 34, color: 'green', glyph: 'lock', label: ['Stripe 8–15'] }),
          map: db(12, 0, { r: 2.0, h: 46, glyph: 'database', label: 'Sharded HashMap' }),
        },
        links: {
          l1: link('t', 's1', ['t', 's1']),
          l2: link('t', 's2', ['t', 's2']),
          l3: link('t', 's3', ['t', 's3']),
          m1: link('s1', 'map', ['s1', 'map']),
          m2: link('s2', 'map', ['s2', 'map']),
          m3: link('s3', 'map', ['s3', 'map']),
        },
        flows: [
          { route: ['l1', 'm1'], kind: 'res', rate: 2.2 },
          { route: ['l2', 'm2'], kind: 'res', rate: 2.2 },
          { route: ['l3', 'm3'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'RWLock', chapter: 'tradeoff', title: 'RWLock speeds reads — beware writer starvation',
      body: [
        '<b>RWLock</b> allows parallel readers and exclusive writers — ideal for 95%+ read tables like configs or routes.',
        'Watch two traps: continuous readers can <b>starve writers</b>, and bouncing the shared reader counter across cores can make a plain mutex faster.',
      ],
      metrics: { lockWait: 8, errors: 0, throughput: 24000, p95: 9 },
      scene: {
        entities: {
          readers: crowd(-16, -9, -7, -1, 8, '95% readers'),
          writer: block(-12, 6, { s: 3.6, h: 38, color: 'yellow', glyph: 'hammer', label: ['Writer', 'starving?'], tags: [{ text: 'waits on R', tone: 'amber' }] }),
          rw: block(1, 0, { s: 4.0, h: 46, color: 'purple', glyph: 'shield', label: ['RWLock', 'shared R / excl W'] }),
          cfg: db(13, 0, { r: 1.9, h: 42, glyph: 'settings', label: 'Config Cache' }),
        },
        links: {
          rc: link('readers', 'rw', ['readers', 'rw']),
          wc: link('writer', 'rw', ['writer', 'rw'], { style: 'dashed', label: 'blocked' }),
          rd: link('rw', 'cfg', ['rw', 'cfg']),
        },
        flows: [
          { route: ['rc', 'rd'], kind: 'res', rate: 3.8 },
          { route: ['wc'], kind: 'slow', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Condvars', chapter: 'technique', title: 'Condition variables & spurious wakeups',
      body: [
        'Pair a mutex with a <b>condition variable</b> instead of polling loops: consumers sleep until producers call <code>signal()</code>.',
        'Always check inside <b><code>while (!ready)</code></b>, never <code>if</code> — kernels allow <b>spurious wakeups</b> and another thread may steal the item.',
      ],
      callout: { kind: 'insight', text: 'Pattern: lock → while (!cond) cv.wait(lock) → consume → unlock.' },
      metrics: { lockWait: 2, errors: 0, throughput: 22000, p95: 7 },
      scene: {
        entities: {
          prod: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'send', label: ['Producer', 'push + signal()'] }),
          q: queue(-2, 0, 4, [1, 0], { gap: 1.1 }),
          cv: block(6, -9, { s: 3.4, h: 32, color: 'green', glyph: 'bell', label: ['CondVar', 'while (!empty)'] }),
          cons: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'inbox', label: ['Consumer', 'sleeps until wake'] }),
        },
        links: {
          pq: link('prod', 'q', ['prod', 'q']),
          pc: link('prod', 'cv', ['prod', 'cv'], { style: 'dashed', label: 'signal()' }),
          cvc: link('cv', 'cons', ['cv', 'cons'], { style: 'dashed', label: 'wakeup' }),
          qc: link('q', 'cons', ['q', 'cons']),
        },
        flows: [
          { route: ['pq', 'qc'], kind: 'req', rate: 2.4 },
          { route: ['pc', 'cvc'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Atomics CAS', chapter: 'technique', title: 'Compare-And-Swap (CAS) beats mutexes for counters',
      body: [
        'For flags and counters, hardware <b>Compare-And-Swap (CAS)</b> (<code>LOCK CMPXCHG</code>) swaps memory in one atomic ~10–30 ns step — zero kernel sleep queues, zero deadlocks.',
      ],
      changes: ['+ Hardware LOCK CMPXCHG', '~ Zero kernel sleeping for counters'],
      metrics: { lockWait: 0, errors: 0, throughput: 52000, p95: 2 },
      scene: {
        entities: {
          t: crowd(-15, -8, -5, 5, 8, '16 threads'),
          cas: block(4, 0, { s: 4.4, h: 48, color: 'purple', glyph: 'zap', label: ['Atomic CAS', 'lock-free · ~20 ns'], tags: [{ text: 'no syscall', tone: 'green' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -390, dy: -220 }, 'CAS Pseudocode', [
            'do {',
            '  old = count;',
            '} while (!CAS(&count, old, old+1));',
            '= Retry only on exact collision',
          ], { icon: 'code' }),
        },
        links: { tc: link('t', 'cas', ['t', 'cas']) },
        flows: [{ route: ['tc'], kind: 'write', rate: 4.2, tag: 'CAS' }],
      },
    },
    {
      short: 'ABA problem', chapter: 'problem', title: 'Lock-free trap: the ABA problem',
      body: [
        'CAS only checks value equality (<code>head == A</code>), not history. Thread 1 sees <code>A → B</code>; Thread 2 pops <b>A, B</b> and pushes <b>A</b> back. Thread 1’s CAS succeeds and links to freed <b>B</b>!',
        'Fix with <b>tagged pointers</b> (ptr + monotonic version) or epoch-based reclamation.',
      ],
      callout: { kind: 'warn', text: 'Never write lock-free pointer stacks without a generation tag or epoch reclamation.' },
      metrics: { lockWait: 0, errors: 12, throughput: 19000, p95: 18 },
      scene: {
        entities: {
          t1: block(-12, -5, { s: 3.6, h: 38, color: 'orange', glyph: 'alert', label: ['Thread 1', 'saw head=A v1'], heat: 0.8 }),
          t2: block(-12, 5, { s: 3.6, h: 38, color: 'purple', glyph: 'refresh', label: ['Thread 2', 'pop A, B · push A'] }),
          head: block(4, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'bug', label: ['head = A (v3)', 'looks like A!'], tags: [{ text: 'corrupt next!', tone: 'red' }], heat: 0.85 }),
          fix: block(14, 0, { s: 3.6, h: 38, color: 'green', glyph: 'fingerprint', label: ['Tagged Ptr', 'ptr + version'], tags: [{ text: 'v1 != v3 ✓', tone: 'green' }] }),
        },
        links: {
          l1: link('t1', 'head', ['t1', 'head'], { style: 'cut', label: 'stale CAS' }),
          l2: link('t2', 'head', ['t2', 'head'], { label: 'A → B → A' }),
          hf: link('head', 'fix', ['head', 'fix'], { style: 'dashed', label: 'add tag' }),
        },
        flows: [
          { route: ['l1'], kind: 'poison', rate: 1.8 },
          { route: ['hf'], kind: 'res', rate: 1.2 },
        ],
      },
    },
    {
      short: 'Contention', chapter: 'tradeoff', title: 'When lock-free is SLOWER than sharded counters',
      body: [
        '64 cores hammering one <code>atomic.Add()</code> bounce that single <b>64-byte cache line</b> across the MESI bus — slowing throughput as cores grow.',
        'Use <b>per-core / thread-local shards</b>: each core increments its own L1 slot (~1 ns) and readers sum all slots.',
      ],
      metrics: { lockWait: 0, errors: 0, throughput: 120000, p95: 1 },
      scene: {
        entities: {
          c1: block(-12, -6, { s: 3.4, h: 34, color: 'green', glyph: 'cpu', label: ['Core 0', 'slot[0] · L1'], cpu: 0.7 }),
          c2: block(-12, 6, { s: 3.4, h: 34, color: 'green', glyph: 'cpu', label: ['Core 1', 'slot[1] · L1'], cpu: 0.7 }),
          hot: block(0, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'flame', label: ['1 Shared Atomic', 'cache bounce'], heat: 0.8 }),
          agg: db(12, 0, { r: 1.9, h: 40, glyph: 'sigma', label: 'Sum on read', tags: [{ text: 'linear scale', tone: 'green' }] }),
        },
        links: {
          l1: link('c1', 'agg', ['c1', 'agg']),
          l2: link('c2', 'agg', ['c2', 'agg']),
          xh: link('c1', 'hot', ['c1', 'hot'], { style: 'cut', heads: 'none' }),
        },
        flows: [
          { route: ['l1'], kind: 'res', rate: 3.4 },
          { route: ['l2'], kind: 'res', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Recap', chapter: 'recap', title: 'Recap',
      body: [
        `<ul class="takeaways">
          <li>Never assume <code>x++</code> is atomic; keep critical sections free of network/disk I/O.</li>
          <li>Global <b>lock ordering</b> (<code>min → max</code>) prevents circular-wait deadlocks.</li>
          <li>Guard condvars with <code>while (!ready)</code>; avoid writer starvation on RWLocks.</li>
          <li>Use <b>striped locks</b>, <b>CAS + version tags</b> (ABA), and <b>per-core counters</b>.</li>
        </ul>`,
      ],
      callout: { kind: 'next', text: 'Next: <b>Event Loops & Async I/O</b>.' },
      metrics: { lockWait: 0, errors: 0, throughput: 52000, p95: 2 },
      scene: {
        entities: {
          ord: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'lock', label: ['Lock Order', 'no deadlocks'] }),
          str: block(0, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'layers', label: ['Lock Striping', 'low contention'] }),
          cas: block(12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'zap', label: ['CAS / Shards', 'lock-free'] }),
        },
        links: {
          a: link('ord', 'str', ['ord', 'str'], { style: 'dashed' }),
          b: link('str', 'cas', ['str', 'cas'], { style: 'dashed' }),
        },
        flows: [{ route: ['a', 'b'], kind: 'res', rate: 2.8 }],
      },
    },
  ],
);

const osEventLoopAsync = makeLesson(
  'os-event-loop-async',
  'Event Loops & Async I/O',
  'Serve 50,000+ sockets on one thread using non-blocking I/O, epoll/kqueue, worker offloads, and io_uring.',
  6, 'intermediate', ['conns', 'p95', 'throughput', 'errors'],
  [['req', 'socket event'], ['res', 'ready callback'], ['heavy', 'CPU offload'], ['slow', 'loop stall']],
  [
    { text: 'Thread-per-connection hits RAM and scheduler limits at C10K', step: 0 },
    { text: 'epoll / kqueue monitor 50k+ sockets in O(1) readiness time', step: 3 },
    { text: 'One blocking CPU task freezes every concurrent connection', step: 6 },
    { text: 'io_uring eliminates syscalls via shared SQ/CQ ring buffers', step: 8 },
  ],
  [
    {
      short: 'C10K wall', chapter: 'problem', title: 'Thread-per-connection collapses at 10,000 sockets',
      body: [
        'In the classic blocking model, every accepted TCP socket gets its own OS thread parked inside <code>read()</code> waiting on slow mobile clients.',
        'At 10k idle sockets (the <b>C10K problem</b>), 2 MB thread stacks reserve ~20 GB of address space. Real RAM is the touched pages plus a kernel stack per thread. The scheduler still struggles even though 99% of sockets sit completely silent.',
      ],
      metrics: { conns: 10000, p95: 480, throughput: 1200, errors: 6 },
      scene: {
        entities: {
          sock: crowd(-16, -8, -6, 6, 12, '10k idle clients'),
          thr: block(1, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'layers', label: ['10k Blocked Threads', '~20 GB reserved'], heat: 0.82, tags: [{ text: '99% idle', tone: 'red' }] }),
          cpu: block(12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'cpu', label: ['CPU Cores', 'context churn'], cpu: 0.88 }),
        },
        links: {
          st: link('sock', 'thr', ['sock', 'thr']),
          tc: link('thr', 'cpu', ['thr', 'cpu']),
        },
        flows: [{ route: ['st', 'tc'], kind: 'slow', rate: 3.0 }],
      },
    },
    {
      short: 'Non-blocking', chapter: 'technique', title: 'O_NONBLOCK returns EAGAIN instead of sleeping',
      body: [
        '<code>O_NONBLOCK</code> returns buffered bytes immediately or <code>EAGAIN</code> in ~200 ns instead of sleeping.',
        'Naive polling wastes <b>100% CPU</b> asking “ready yet?” — we need kernel-pushed readiness events.',
      ],
      metrics: { conns: 10000, p95: 35, throughput: 8400, errors: 0 },
      scene: {
        entities: {
          app: block(-10, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'refresh', label: ['Busy Poll Loop', '100% CPU waste'], cpu: 0.99, heat: 0.7 }),
          kern: block(8, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'inbox', label: ['Kernel Buffers', 'returns EAGAIN'], tags: [{ text: 'no data yet', tone: 'amber' }] }),
        },
        links: {
          ak: link('app', 'kern', ['app', 'kern'], { heads: 'both', label: 'read()? EAGAIN' }),
        },
        flows: [{ route: ['ak'], kind: 'slow', rate: 4.2, bounce: true }],
      },
    },
    {
      short: 'select / poll', chapter: 'problem', title: 'Why select() and poll() slow down at scale',
      body: [
        '<code>select()</code> and <code>poll()</code> are <b>O(N)</b>: every call copies the full FD array into the kernel and scans all 50k sockets to find 3 active ones.',
        'Legacy <code>select()</code> also caps at <b>1,024 FDs</b> (<code>FD_SETSIZE</code>).',
      ],
      metrics: { conns: 10000, p95: 190, throughput: 4100, errors: 1 },
      scene: {
        entities: {
          sock: crowd(-16, -8, -5, 5, 10, '50k sockets'),
          scan: block(1, 0, { s: 4.4, h: 46, color: 'orange', glyph: 'search', label: ['select() / poll()', 'O(N) full scan'], cpu: 0.85, heat: 0.65, tags: [{ text: 'FD cap: 1024', tone: 'red' }] }),
          loop: block(13, 0, { s: 3.6, h: 40, color: 'blue', glyph: 'refresh', label: ['Event Loop', '3 ready'] }),
        },
        links: {
          ss: link('sock', 'scan', ['sock', 'scan'], { label: 'copy all FDs' }),
          sl: link('scan', 'loop', ['scan', 'loop']),
        },
        flows: [{ route: ['ss'], kind: 'slow', rate: 3.2 }, { route: ['sl'], kind: 'res', rate: 0.8 }],
      },
    },
    {
      short: 'epoll loop', chapter: 'solution', title: 'epoll / kqueue watch 50,000 sockets in O(1)',
      body: [
        '<b>epoll</b> (Linux) and <b>kqueue</b> (BSD/macOS) register sockets once in a kernel interest list. When the NIC fires an interrupt, the kernel appends ready sockets to a small linked list.',
        '<code>epoll_wait()</code> sleeps at 0% CPU and returns <b>only active sockets in O(1)</b> — powering 50k–1M connections per box.',
      ],
      changes: ['+ Kernel ready list (O(1) wake)', '− Full 50k FD array copy removed'],
      metrics: { conns: 50000, p95: 12, throughput: 36000, errors: 0 },
      scene: {
        entities: {
          zKern: zone(-6, 7, -8, 8, 'KERNEL · EPOLL'),
          sock: crowd(-16, -9, -6, 6, 12, '50k sockets'),
          ep: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'radio', label: ['epoll / kqueue', 'O(1) ready list'], tags: [{ text: 'only active', tone: 'green' }] }),
          loop: block(13, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'refresh', label: ['Event Loop', '1 thread'], cpu: 0.42 }),
        },
        links: {
          se: link('sock', 'ep', ['sock', 'ep'], { style: 'dashed', label: 'NIC IRQ' }),
          el: link('ep', 'loop', ['ep', 'loop'], { label: '3 ready FDs' }),
        },
        flows: [{ route: ['se', 'el'], kind: 'res', rate: 3.8 }],
      },
    },
    {
      short: 'LT vs ET', chapter: 'technique', title: 'Level-Triggered vs Edge-Triggered epoll',
      body: [
        '<b>Level-Triggered (LT, default)</b> repeats notifications while unread bytes remain.',
        '<b>Edge-Triggered (ET, <code>EPOLLET</code>)</b> notifies <b>once</b> per arrival — fewer wakeups, but you MUST drain <code>read()</code> until <code>EAGAIN</code>.',
      ],
      metrics: { conns: 50000, p95: 9, throughput: 44000, errors: 0 },
      scene: {
        entities: {
          lt: block(-10, -4, { s: 4.0, h: 40, color: 'blue', glyph: 'waves', label: ['Level-Triggered', 'repeat while data'], tags: [{ text: 'safer default', tone: 'green' }] }),
          et: block(-10, 5, { s: 4.0, h: 40, color: 'purple', glyph: 'zap', label: ['Edge-Triggered', 'notify once'], tags: [{ text: 'drain to EAGAIN', tone: 'amber' }] }),
          loop: block(9, 0, { s: 4.2, h: 46, color: 'green', glyph: 'refresh', label: ['Read Handler', 'drain buffer'], cpu: 0.52 }),
        },
        links: {
          ll: link('lt', 'loop', ['lt', 'loop']),
          el: link('et', 'loop', ['et', 'loop']),
        },
        flows: [
          { route: ['ll'], kind: 'req', rate: 2.2 },
          { route: ['el'], kind: 'res', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Loop anatomy', chapter: 'technique', title: 'Inside the loop: microtasks can starve I/O',
      body: [
        'In Node.js the loop cycles: <b>Timers → <code>epoll_wait</code> → I/O Callbacks → Check/Close</b>.',
        '<b>Microtasks</b> (<code>Promise.then</code>, <code>nextTick</code>) drain fully between callbacks — recursive microtasks starve network I/O.',
      ],
      callout: { kind: 'warn', text: 'Yield with setImmediate() in heavy async recursion so epoll I/O can run.' },
      metrics: { conns: 50000, p95: 11, throughput: 34000, errors: 0 },
      scene: {
        entities: {
          micro: queue(-12, -5, 4, [1, 0], { gap: 1.0 }),
          timers: queue(-12, 5, 3, [1, 0], { gap: 1.0 }),
          loop: block(1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'refresh', label: ['Call Stack', '1 tick at a time'], tags: [{ text: 'microtasks 1st', tone: 'violet' }] }),
          ep: block(13, 0, { s: 3.8, h: 40, color: 'green', glyph: 'radio', label: ['epoll_wait', 'next I/O'] }),
        },
        links: {
          ml: link('micro', 'loop', ['micro', 'loop'], { label: 'drain all' }),
          tl: link('timers', 'loop', ['timers', 'loop'], { style: 'dashed' }),
          le: link('loop', 'ep', ['loop', 'ep'], { heads: 'both' }),
        },
        flows: [
          { route: ['ml'], kind: 'res', rate: 3.4 },
          { route: ['tl'], kind: 'req', rate: 1.4 },
          { route: ['le'], kind: 'req', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'Dont block', chapter: 'problem', title: 'One sync CPU job freezes all 50,000 users',
      body: [
        'One thread runs every callback: a 200 MB <code>JSON.parse()</code>, sync <code>bcrypt</code>, or ReDoS regex stalls all 50,000 users for <b>3.8 s</b>.',
        'Health probes fail, pods restart, and the retry hits the next pod.',
      ],
      changes: ['− 3.8 s sync CPU task blocks event loop', '− All 50,000 sockets stall together'],
      metrics: { conns: 50000, p95: 3800, throughput: 400, errors: 9 },
      scene: {
        entities: {
          sock: crowd(-16, -9, -5, 5, 10, '50k waiting'),
          loop: block(1, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'alert', label: ['Blocked Loop', '3.8 s freeze!'], cpu: 1.0, heat: 0.95, tags: [{ text: 'JSON / bcrypt', tone: 'red' }] }),
          err: block(13, 0, { s: 3.6, h: 38, color: 'orange', glyph: 'skull', label: ['504 Timeouts', 'health fail'], heat: 0.7 }),
        },
        links: {
          sl: link('sock', 'loop', ['sock', 'loop']),
          le: link('loop', 'err', ['loop', 'err'], { style: 'cut', label: 'stall' }),
        },
        flows: [{ route: ['sl'], kind: 'slow', rate: 3.6 }, { route: ['le'], kind: 'poison', rate: 2.0 }],
      },
    },
    {
      short: 'Offload pool', chapter: 'solution', title: 'Offload CPU work to a bounded worker pool',
      body: [
        'Keep the loop for fast I/O dispatch; move bcrypt, PDFs, or big JSON to bounded <b>worker pools</b> (<code>worker_threads</code>, Tokio <code>spawn_blocking</code>).',
        'Node’s <b>libuv</b> uses a hidden 4-thread pool for file I/O and <code>getaddrinfo</code> (DNS lookup), which both block, and for some crypto and zlib work.',
      ],
      changes: ['+ CPU jobs routed to worker_threads', '~ Event loop stays < 5 ms p95'],
      metrics: { conns: 50000, p95: 13, throughput: 35000, errors: 0 },
      scene: {
        entities: {
          sock: crowd(-16, -9, -5, 5, 10, '50k sockets'),
          loop: block(-1, -2, { s: 4.0, h: 44, color: 'green', glyph: 'refresh', label: ['Event Loop', 'non-blocking ✓'], cpu: 0.38 }),
          pool: block(11, 5, { s: 4.0, h: 44, color: 'purple', glyph: 'cpu', label: ['Worker Pool', 'bcrypt / JSON'], cpu: 0.82, tags: [{ text: 'isolated CPU', tone: 'violet' }] }),
          fast: block(12, -5, { s: 3.6, h: 36, color: 'blue', glyph: 'zap', label: ['Fast I/O Replies', '< 5 ms'] }),
        },
        links: {
          sl: link('sock', 'loop', ['sock', 'loop']),
          lf: link('loop', 'fast', ['loop', 'fast']),
          lp: link('loop', 'pool', ['loop', 'pool'], { style: 'dashed', heads: 'both', label: 'offload heavy' }),
        },
        flows: [
          { route: ['sl', 'lf'], kind: 'res', rate: 3.6 },
          { route: ['lp'], kind: 'heavy', rate: 1.4, bounce: true },
        ],
      },
    },
    {
      short: 'io_uring', chapter: 'technique', title: 'io_uring: shared ring buffers eliminate syscalls',
      body: [
        'Linux <b>io_uring</b> maps two lock-free circular ring buffers between user and kernel space: a <b>Submission Queue (SQ)</b> and <b>Completion Queue (CQ)</b>.',
        'Your app pushes 64 network or disk ops straight into the SQ in user space and reaps completions from the CQ — unifying async I/O with near-zero syscalls (or zero in <code>SQPOLL</code> mode).',
      ],
      metrics: { conns: 100000, p95: 4, throughput: 82000, errors: 0 },
      scene: {
        entities: {
          zRing: zone(-7, 7, -8, 8, 'SHARED USER/KERNEL MEMORY'),
          app: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'code', label: ['App', 'push SQ / pop CQ'] }),
          sq: queue(-2, -4, 4, [1, 0], { gap: 1.0 }),
          cq: queue(2, 4, 4, [-1, 0], { gap: 1.0 }),
          kern: block(13, 0, { s: 4.0, h: 46, color: 'green', glyph: 'zap', label: ['Kernel Worker', 'net + disk async'], tags: [{ text: '0-syscall batch', tone: 'green' }], cpu: 0.44 }),
        },
        links: {
          as: link('app', 'sq', ['app', 'sq'], { label: 'submit SQ' }),
          sk: link('sq', 'kern', ['sq', 'kern']),
          kc: link('kern', 'cq', ['kern', 'cq'], { label: 'complete CQ' }),
          ca: link('cq', 'app', ['cq', 'app']),
        },
        flows: [
          { route: ['as', 'sk'], kind: 'req', rate: 3.8, tag: 'SQ/CQ' },
          { route: ['kc', 'ca'], kind: 'res', rate: 3.8 },
        ],
      },
    },
    {
      short: 'Backpressure', chapter: 'tradeoff', title: 'Backpressure stops slow clients from OOMing you',
      body: [
        'A 100 MB/s upstream flooding a 100 KB/s client swells outbound buffers until the <b>OOM killer</b> strikes.',
        'Enforce <b>backpressure</b>: cap write buffers (e.g. 64 KB), pause reading until <code>drain</code>, or shed stale frames.',
      ],
      metrics: { conns: 50000, p95: 15, throughput: 31000, errors: 0 },
      scene: {
        entities: {
          up: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Fast Producer', '100 MB/s'] }),
          buf: queue(-4, 0, 5, [1, 0], { gap: 1.0 }),
          gate: block(5, 0, { s: 3.4, h: 38, color: 'yellow', glyph: 'filter', label: ['High-Water', '64 KB cap'], tags: [{ text: 'pause() / drain', tone: 'amber' }] }),
          slow: device(14, 0, { label: 'slow 3G client', tags: [{ text: '100 KB/s', tone: 'red' }] }),
        },
        links: {
          ub: link('up', 'buf', ['up', 'buf'], { style: 'dashed', label: 'pause!' }),
          bg: link('buf', 'gate', ['buf', 'gate']),
          gs: link('gate', 'slow', ['gate', 'slow']),
        },
        flows: [
          { route: ['ub'], kind: 'req', rate: 1.6 },
          { route: ['bg', 'gs'], kind: 'slow', rate: 0.9 },
        ],
      },
    },
    {
      short: 'Real systems', chapter: 'tradeoff', title: 'How production servers scale event loops across cores',
      body: [
        'One loop uses one CPU core. Scale horizontally with <b>multi-reactor</b> loops, often one per core, via <code>SO_REUSEPORT</code> so the kernel distributes accepts with zero lock contention.',
        '<b>Nginx</b> runs 1 worker process per core. <b>Redis</b> keeps commands single-threaded with I/O threads for parsing. <b>Tokio</b> runs N worker threads with work stealing; <b>Netty</b> runs several event loops.',
      ],
      metrics: { conns: 200000, p95: 8, throughput: 110000, errors: 0 },
      scene: {
        entities: {
          nic: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'network', label: ['SO_REUSEPORT', 'kernel balance'] }),
          w1: block(2, -9, { s: 3.8, h: 36, color: 'green', glyph: 'refresh', label: ['Loop 0 · Core 0'], cpu: 0.68 }),
          w2: block(2, 0, { s: 3.8, h: 36, color: 'green', glyph: 'refresh', label: ['Loop 1 · Core 1'], cpu: 0.66 }),
          w3: block(2, 9, { s: 3.8, h: 36, color: 'green', glyph: 'refresh', label: ['Loop N · Core N'], cpu: 0.69 }),
          card: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -225 }, 'Multi-Reactor', [
            'Nginx   1 proc/core + epoll',
            'Redis   1 cmd core + I/O threads',
            '= Tokio   N workers + stealing',
          ], { icon: 'server' }),
        },
        links: {
          l1: link('nic', 'w1', ['nic', 'w1']),
          l2: link('nic', 'w2', ['nic', 'w2']),
          l3: link('nic', 'w3', ['nic', 'w3']),
        },
        flows: [
          { route: ['l1'], kind: 'res', rate: 2.6 },
          { route: ['l2'], kind: 'res', rate: 2.6 },
          { route: ['l3'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Recap', chapter: 'recap', title: 'Recap',
      body: [
        `<ul class="takeaways">
          <li><b>epoll / kqueue</b> monitor 50k+ sockets in O(1) vs O(N) <code>select</code>.</li>
          <li>Offload sync CPU work to <b>worker pools</b>; never starve I/O with microtasks.</li>
          <li><b>io_uring</b> unifies async net + disk via shared SQ/CQ ring buffers.</li>
          <li>Cap buffers with <b>backpressure</b> and scale across cores via <b>SO_REUSEPORT</b>.</li>
        </ul>`,
      ],
      callout: { kind: 'next', text: 'Next: <b>Virtual Memory & CPU Caches</b>.' },
      metrics: { conns: 200000, p95: 8, throughput: 110000, errors: 0 },
      scene: {
        entities: {
          sock: crowd(-15, -8, -5, 5, 10, '200k sockets'),
          ep: block(-1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'radio', label: ['epoll / io_uring', 'O(1) ready'] }),
          pool: block(12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'cpu', label: ['Loop + Workers', 'all cores ✓'], cpu: 0.72 }),
        },
        links: {
          se: link('sock', 'ep', ['sock', 'ep']),
          ep: link('ep', 'pool', ['ep', 'pool']),
        },
        flows: [{ route: ['se', 'ep'], kind: 'res', rate: 3.8 }],
      },
    },
  ],
);

const osVirtualMemory = makeLesson(
  'os-virtual-memory',
  'Virtual Memory & CPU Caches',
  'Memory latency ladder (1 ns → 150 ms), 64-byte cache lines, false sharing, TLB misses, CoW faults, and OOM kills.',
  6, 'intermediate', ['p95', 'hitRate', 'storage', 'errors'],
  [['res', 'cache / TLB hit'], ['slow', 'RAM / page fault'], ['write', 'CoW / dirty'], ['poison', 'OOM / thrash']],
  [
    { text: 'Latency jumps 100× from L1 (1 ns) to RAM (100 ns) to NVMe (100 µs)', step: 0 },
    { text: '64-byte cache lines and false sharing dictate multi-core speed', step: 3 },
    { text: 'TLB + multi-level page tables translate virtual to physical RAM', step: 5 },
    { text: 'Major page faults and CoW spikes explain sudden latency cliffs', step: 7 },
    { text: 'Track RSS, page cache, and cgroup limits to stop OOM kills', step: 10 },
  ],
  [
    {
      short: 'Hierarchy', chapter: 'setup', title: 'Latency ladder: L1 (1 ns) → RAM (100 ns) → SSD (100 µs)',
      body: [
        'Memorize the ladder: <b>L1 ~1 ns</b>, <b>L2 ~4 ns</b>, <b>L3 ~20 ns</b>, <b>RAM ~100 ns</b>, <b>NVMe ~100 µs</b>, <b>HDD ~10 ms</b>, <b>global RTT ~150 ms</b>.',
        'RAM is a walk across the room; NVMe is across town; cross-ocean RTT is another continent.',
      ],
      callout: { kind: 'insight', text: 'One DRAM cache miss stalls a 3 GHz CPU for ~300 cycles.' },
      metrics: { p95: 1, hitRate: 97, storage: 'L1/L2/RAM', errors: 0 },
      scene: {
        entities: {
          cpu: block(-13, 0, { s: 4.0, h: 46, color: 'green', glyph: 'cpu', label: ['CPU + L1/L2', '1–4 ns'] }),
          ram: db(0, 0, { r: 1.9, h: 40, glyph: 'zap', label: 'RAM (100 ns)' }),
          ssd: db(13, 0, { r: 2.0, h: 44, glyph: 'database', label: 'NVMe (100 µs)' }),
          card: panel({ x: 0, y: 0, z: 0, dx: -170, dy: -230 }, 'Latency Numbers', [
            'L1 / L2 cache    1 / 4 ns',
            'L3 / RAM         20 / 100 ns',
            'NVMe SSD         100 µs (1,000×)',
            '= Global RTT     150 ms',
          ], { icon: 'timer' }),
        },
        links: {
          cr: link('cpu', 'ram', ['cpu', 'ram'], { heads: 'both', label: '100× slower' }),
          rs: link('ram', 'ssd', ['ram', 'ssd'], { style: 'dashed', heads: 'both', label: '1,000× slower' }),
        },
        flows: [
          { route: ['cr'], kind: 'res', rate: 3.8, bounce: true },
          { route: ['rs'], kind: 'slow', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Locality', chapter: 'technique', title: '64-byte cache lines make arrays 20× faster than lists',
      body: [
        'CPUs fetch contiguous <b>64-byte cache lines</b>, never single bytes. Array scans pull 16 ints per miss and trigger hardware prefetching.',
        'Linked-list pointer chasing incurs a 100 ns DRAM stall per hop — arrays beat lists <b>10–20×</b> at identical Big-O.',
      ],
      metrics: { p95: 1, hitRate: 98, storage: '64 B lines', errors: 0 },
      scene: {
        entities: {
          arr: block(-11, -5, { s: 4.0, h: 40, color: 'green', glyph: 'layers', label: ['Contiguous Array', 'prefetch ✓'], tags: [{ text: '1 ns L1 hit', tone: 'green' }] }),
          list: block(-11, 5, { s: 4.0, h: 40, color: 'orange', glyph: 'gitBranch', label: ['Linked List', 'random hops'], tags: [{ text: '100 ns stall', tone: 'red' }], heat: 0.7 }),
          l1: db(10, 0, { r: 2.0, h: 44, glyph: 'zap', label: 'L1 · 64 B lines' }),
          cliff: panel({ x: 0, y: 0, z: 0, dx: -160, dy: -245 }, 'Working Set vs Latency', [], {
            icon: 'trendingUp',
            chart: 'curve',
            minX: 0, maxX: 100, minY: 0, maxY: 110,
            xMinLabel: '32 KB (L1)', xMaxLabel: '128 MB (RAM)',
            yMinLabel: '1 ns', yMaxLabel: '100 ns',
            threshold: 64, thresholdLabel: 'L3 spill',
            series: [
              { label: 'Contiguous array', tone: 'green', points: [[0, 2], [30, 5], [60, 12], [100, 19]] },
              { label: 'Linked list chase', tone: 'red', points: [[0, 2], [22, 8], [45, 24], [68, 72], [84, 98], [100, 105]] },
            ],
          }),
        },
        links: {
          al: link('arr', 'l1', ['arr', 'l1'], { label: '16 ints / fetch' }),
          ll: link('list', 'l1', ['list', 'l1'], { style: 'dashed', label: 'pointer chase' }),
        },
        flows: [
          { route: ['al'], kind: 'res', rate: 4.0 },
          { route: ['ll'], kind: 'slow', rate: 0.9 },
        ],
      },
    },
    {
      short: 'MESI L1-L3', chapter: 'technique', title: 'Per-core L1/L2, shared L3, and MESI coherence',
      body: [
        'Each core owns private <b>L1</b> (32–64 KB) and <b>L2</b> (256 KB–1 MB) caches, sharing a larger <b>L3</b>.',
        'Hardware <b>MESI coherence</b> invalidates sibling cores’ cached copies whenever a core modifies a shared address.',
      ],
      metrics: { p95: 4, hitRate: 95, storage: 'L1/L2/L3', errors: 0 },
      scene: {
        entities: {
          zDie: zone(-16, 16, -8, 8, 'MULTI-CORE CPU PACKAGE'),
          c0: block(-11, -3, { s: 3.8, h: 40, color: 'blue', glyph: 'cpu', label: ['Core 0', 'L1/L2 (M)'], cpu: 0.65 }),
          c1: block(11, -3, { s: 3.8, h: 40, color: 'purple', glyph: 'cpu', label: ['Core 1', 'L1/L2 (I)'], cpu: 0.55 }),
          l3: db(0, 5, { r: 2.2, h: 38, glyph: 'layers', label: 'Shared L3 Cache', tags: [{ text: 'MESI bus', tone: 'violet' }] }),
        },
        links: {
          a: link('c0', 'l3', ['c0', 'l3'], { heads: 'both' }),
          b: link('c1', 'l3', ['c1', 'l3'], { heads: 'both' }),
          m: link('c0', 'c1', ['c0', 'c1'], { style: 'dashed', label: 'invalidate line' }),
        },
        flows: [
          { route: ['a'], kind: 'res', rate: 2.8 },
          { route: ['m'], kind: 'write', rate: 1.6 },
        ],
      },
    },
    {
      short: 'False share', chapter: 'problem', title: 'False sharing turns 1 ns L1 writes into cache ping-pong',
      body: [
        'Core 0 increments <code>reads</code> while Core 1 increments <code>writes</code> — if both sit inside the same <b>64-byte cache line</b>, MESI bounces the entire line between cores on every write.',
        'Throughput drops 5–10×. Fix by padding hot per-thread fields to <b>64 bytes</b> (<code>alignas(64)</code>).',
      ],
      callout: { kind: 'tip', text: 'Run perf c2c on Linux to spot false sharing hotspots.' },
      metrics: { p95: 75, hitRate: 42, storage: '64 B bounce', errors: 0 },
      scene: {
        entities: {
          c0: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'cpu', label: ['Core 0', 'stats.reads++'], heat: 0.78, cpu: 0.85 }),
          line: block(0, 0, { s: 4.2, h: 36, color: 'yellow', glyph: 'flame', label: ['SAME 64 B LINE', 'R | W adjacent'], tags: [{ text: 'pad to 64 B!', tone: 'green' }], heat: 0.85 }),
          c1: block(12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'cpu', label: ['Core 1', 'stats.writes++'], heat: 0.78, cpu: 0.85 }),
        },
        links: {
          a: link('c0', 'line', ['c0', 'line'], { style: 'cut', heads: 'both', label: 'invalidate!' }),
          b: link('line', 'c1', ['line', 'c1'], { style: 'cut', heads: 'both', label: 'invalidate!' }),
        },
        flows: [
          { route: ['a'], kind: 'poison', rate: 3.2, bounce: true },
          { route: ['b'], kind: 'poison', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'Virtual RAM', chapter: 'setup', title: 'Every process thinks it owns contiguous RAM from 0x0',
      body: [
        '<b>Virtual memory</b> gives every process its own isolated address space (128 TB user half on 48-bit x86-64).',
        'Physical frames can live anywhere, be swapped out, or be shared read-only — the MMU hides the mapping.',
      ],
      metrics: { p95: 4, hitRate: 99, storage: '48-bit VA', errors: 0 },
      scene: {
        entities: {
          p1: block(-12, -5, { s: 3.8, h: 38, color: 'blue', glyph: 'braces', label: ['Process A', '0x1000 → Frame 9'] }),
          p2: block(-12, 5, { s: 3.8, h: 38, color: 'purple', glyph: 'braces', label: ['Process B', '0x1000 → Frame 3'] }),
          mmu: block(0, 0, { s: 3.8, h: 44, color: 'green', glyph: 'shield', label: ['MMU Isolation', 'enforced in HW'] }),
          ram: db(12, 0, { r: 2.0, h: 44, glyph: 'layers', label: 'Physical RAM' }),
        },
        links: {
          a: link('p1', 'mmu', ['p1', 'mmu']),
          b: link('p2', 'mmu', ['p2', 'mmu']),
          mr: link('mmu', 'ram', ['mmu', 'ram']),
        },
        flows: [
          { route: ['a', 'mr'], kind: 'res', rate: 2.2 },
          { route: ['b', 'mr'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Page tables', chapter: 'technique', title: '4-level page tables, 4 KB pages, and Huge Pages',
      body: [
        '4-level page tables map <b>4 KB pages</b> to frames with <b>R/W/X</b> flags. A 100 GB heap needs ~26M entries.',
        '<b>Huge Pages (2 MB / 1 GB)</b> cut table size and TLB pressure by <b>512×</b> — standard for Postgres and large JVMs.',
      ],
      metrics: { p95: 3, hitRate: 99, storage: '4 KB / 2 MB', errors: 0 },
      scene: {
        entities: {
          va: block(-13, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'braces', label: ['Virtual Addr', 'PGD→PUD→PMD→PTE'] }),
          pt: block(0, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'listOrdered', label: ['Page Table', 'RWX + present'], tags: [{ text: '2 MB Huge Page', tone: 'green' }] }),
          pa: db(13, 0, { r: 2.0, h: 44, glyph: 'layers', label: 'Physical Frame' }),
        },
        links: {
          vp: link('va', 'pt', ['va', 'pt'], { label: '4-level walk' }),
          pp: link('pt', 'pa', ['pt', 'pa'], { label: 'check RWX' }),
        },
        flows: [{ route: ['vp', 'pp'], kind: 'res', rate: 2.6 }],
      },
    },
    {
      short: 'TLB & MMU', chapter: 'technique', title: 'TLB caches translations so RAM reads aren’t 5× slower',
      body: [
        'A 4-level page-table walk in DRAM costs <b>~400 ns</b> per access. The MMU’s <b>TLB</b> caches hot translations for <b>~1 ns hits</b> (99%+).',
        '<b>TLB misses</b> spike on random jumps across huge heaps — shrink working sets or enable <b>2 MB Huge Pages</b>.',
      ],
      metrics: { p95: 2, hitRate: 99, storage: '4 KB pages', errors: 0 },
      scene: {
        entities: {
          va: block(-13, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'braces', label: ['Virtual Addr', 'every load/store'] }),
          tlb: block(0, -3, { s: 4.2, h: 44, color: 'green', glyph: 'zap', label: ['TLB + MMU', 'hit ~1 ns (99%)'], tags: [{ text: 'fast path', tone: 'green' }] }),
          walk: block(0, 6, { s: 3.8, h: 32, color: 'yellow', glyph: 'search', label: ['Page Walk', 'miss ~400 ns'] }),
          pa: db(13, 0, { r: 2.0, h: 42, glyph: 'layers', label: 'Physical RAM' }),
        },
        links: {
          vt: link('va', 'tlb', ['va', 'tlb']),
          tp: link('tlb', 'pa', ['tlb', 'pa']),
          tw: link('tlb', 'walk', ['tlb', 'walk'], { style: 'dashed', label: '1% miss' }),
          wp: link('walk', 'pa', ['walk', 'pa'], { style: 'dashed' }),
        },
        flows: [
          { route: ['vt', 'tp'], kind: 'res', rate: 4.0 },
          { route: ['tw', 'wp'], kind: 'slow', rate: 0.7 },
        ],
      },
    },
    {
      short: 'Page faults', chapter: 'problem', title: 'Minor faults (~2 µs) vs major faults (swap cliff)',
      body: [
        'Demand paging allocates frames only on first touch. <b>Minor faults</b> map RAM pages (~2 µs); <b>major faults</b> fetch from SSD/swap (<b>100 µs–10 ms</b>).',
        'Exceeding RAM triggers <b>swap thrashing</b> and brutal p99 cliffs.',
      ],
      metrics: { p95: 850, hitRate: 64, storage: 'swap active', errors: 3 },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'alert', label: ['App Process', 'touch unmapped'], heat: 0.75 }),
          minor: db(1, -5, { r: 1.7, h: 34, glyph: 'zap', label: 'Minor (~2 µs)', tags: [{ text: 'in RAM', tone: 'green' }] }),
          major: db(1, 5, { r: 1.8, h: 36, glyph: 'database', label: 'Major (10 ms)', tags: [{ text: 'swap thrash!', tone: 'red' }], heat: 0.88 }),
          cpu: block(12, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'hourglass', label: ['Stalled CPU', 'iowait spike'], cpu: 0.35 }),
        },
        links: {
          am: link('app', 'minor', ['app', 'minor']),
          aM: link('app', 'major', ['app', 'major'], { style: 'cut', label: 'disk fetch' }),
          mc: link('major', 'cpu', ['major', 'cpu']),
        },
        flows: [
          { route: ['am'], kind: 'res', rate: 1.4 },
          { route: ['aM', 'mc'], kind: 'poison', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Redis CoW', chapter: 'technique', title: 'Case: Redis BGSAVE fork() & CoW RAM spikes',
      body: [
        'Redis snapshots 40 GB via <code>fork()</code> + shared pages. Heavy writes during <code>BGSAVE</code> trigger <b>CoW copies</b> of dirty 4 KB pages — spiking RAM up to <b>2× (80 GB)</b>.',
        'Always provision headroom for fork-based snapshots.',
      ],
      metrics: { p95: 9, hitRate: 96, storage: '40→80 GB CoW', errors: 0 },
      scene: {
        entities: {
          parent: block(-11, -5, { s: 3.8, h: 40, color: 'blue', glyph: 'zap', label: ['Redis Parent', 'live writes'] }),
          child: block(-11, 5, { s: 3.8, h: 40, color: 'green', glyph: 'file', label: ['BGSAVE Child', 'write RDB'] }),
          ram: db(2, 0, { r: 2.1, h: 44, glyph: 'layers', label: 'RAM + CoW Pages', tags: [{ text: 'up to 2× RAM', tone: 'amber' }] }),
          disk: db(13, 5, { r: 1.8, h: 38, glyph: 'database', label: 'dump.rdb' }),
        },
        links: {
          pr: link('parent', 'ram', ['parent', 'ram'], { label: 'dirty 4 KB' }),
          cr: link('child', 'ram', ['child', 'ram']),
          cd: link('ram', 'disk', ['ram', 'disk'], { style: 'dashed' }),
        },
        flows: [
          { route: ['pr'], kind: 'write', rate: 2.8 },
          { route: ['cr', 'cd'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'mmap files', chapter: 'technique', title: 'mmap: map disk files directly into virtual memory',
      body: [
        '<code>mmap()</code> maps files directly into virtual memory (Kafka index, LMDB) for zero <code>read()</code> copies via the page cache.',
        'Trade-off: cold touches cause blocking <b>major page faults</b> inside your thread.',
      ],
      metrics: { p95: 12, hitRate: 92, storage: 'mmap cache', errors: 0 },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'code', label: ['App Pointer', 'file[offset]'] }),
          pc: db(0, 0, { r: 1.9, h: 40, glyph: 'zap', label: 'OS Page Cache', tags: [{ text: '0 read() copy', tone: 'green' }] }),
          disk: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'File on NVMe' }),
        },
        links: {
          ap: link('app', 'pc', ['app', 'pc'], { heads: 'both', label: 'direct ptr' }),
          pd: link('pc', 'disk', ['pc', 'disk'], { style: 'dashed', label: 'fault on miss' }),
        },
        flows: [
          { route: ['ap'], kind: 'res', rate: 3.4, bounce: true },
          { route: ['pd'], kind: 'slow', rate: 0.9 },
        ],
      },
    },
    {
      short: 'OOM killer', chapter: 'problem', title: 'VSS vs RSS vs cgroup limit — meet the OOM killer',
      body: [
        'Track <b>VSS</b> (reserved), <b>RSS</b> (physical RAM), and <b>cgroup limit</b> (container RSS + page cache).',
        'At the limit the kernel drops page cache first. If that is not enough, the <b>OOM killer</b> sends an uncatchable <code>SIGKILL</code> (<b>exit 137</b>).',
      ],
      callout: { kind: 'warn', text: 'Cap JVM/Go heaps at ~70–80% of container memory for stacks and page cache.' },
      metrics: { p95: 9999, hitRate: 0, storage: 'EXIT 137', errors: 100 },
      scene: {
        entities: {
          zPod: zone(-15, 7, -8, 8, 'CONTAINER · 4 GB CGROUP LIMIT'),
          rss: block(-9, -3, { s: 3.8, h: 42, color: 'orange', glyph: 'layers', label: ['App RSS', '3.4 GB heap'], heat: 0.9 }),
          pc: db(1, 4, { r: 1.6, h: 32, glyph: 'file', label: 'Page Cache (0.7 GB)' }),
          oom: block(13, 0, { s: 4.0, h: 46, color: 'orange', glyph: 'skull', label: ['OOM Killer', 'SIGKILL (137)'], heat: 0.95, tags: [{ text: 'over 4 GB!', tone: 'red' }] }),
        },
        links: {
          ro: link('rss', 'oom', ['rss', 'oom'], { style: 'cut', label: 'kill' }),
          po: link('pc', 'oom', ['pc', 'oom'], { style: 'dashed' }),
        },
        flows: [{ route: ['ro'], kind: 'poison', rate: 2.6 }],
      },
    },
    {
      short: 'Recap', chapter: 'recap', title: 'Recap',
      body: [
        `<ul class="takeaways">
          <li><b>L1 1 ns → RAM 100 ns → NVMe 100 µs → RTT 150 ms</b>.</li>
          <li><b>64-byte cache lines</b>: prefer contiguous layouts and pad hot fields to avoid <b>false sharing</b>.</li>
          <li><b>TLB misses</b> hurt random huge-heap access; use <b>2 MB Huge Pages</b>.</li>
          <li>Watch <b>major faults</b>, <b>CoW spikes</b>, and container <b>cgroup OOM (137)</b>.</li>
        </ul>`,
      ],
      callout: { kind: 'next', text: 'Next: <b>File Systems & Zero-Copy I/O</b>.' },
      metrics: { p95: 2, hitRate: 98, storage: 'L1/TLB warm', errors: 0 },
      scene: {
        entities: {
          cpu: block(-12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'cpu', label: ['L1/L2 + TLB', '1 ns hit'] }),
          ram: db(0, 0, { r: 1.9, h: 40, glyph: 'zap', label: 'Physical RAM' }),
          disk: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'NVMe / Swap' }),
        },
        links: {
          cr: link('cpu', 'ram', ['cpu', 'ram'], { heads: 'both' }),
          rd: link('ram', 'disk', ['ram', 'disk'], { style: 'dashed', heads: 'both' }),
        },
        flows: [{ route: ['cr'], kind: 'res', rate: 3.6, bounce: true }],
      },
    },
  ],
);

const osFilesystemsIo = makeLesson(
  'os-filesystems-io',
  'File Systems & Zero-Copy I/O',
  'Page cache, fsync durability, WAL group commit, ring buffers (io_uring & logging), O_DIRECT, and sendfile() zero-copy DMA.',
  7, 'advanced', ['diskPattern', 'throughput', 'p95', 'errors'],
  [['write', 'page cache / WAL'], ['res', 'zero-copy DMA'], ['slow', 'random / copy'], ['poison', 'data loss']],
  [
    { text: 'write() hits RAM page cache — only fsync() commits to NAND', step: 0 },
    { text: 'sendfile() DMA zero-copy skips user space and cuts CPU 70%+', step: 1 },
    { text: 'Sequential WAL + group commit amortize fsync() 100×', step: 5 },
    { text: 'Ring buffers power lock-free io_uring queues & low-latency logs', step: 9 },
  ],
  [
    {
      short: 'Page cache', chapter: 'setup', title: 'write() hits RAM first — fsync() hits the actual disk',
      body: [
        '<code>write()</code> copies bytes into kernel RAM (the <b>page cache</b>, ~1 µs) and marks them dirty — power loss wipes un-flushed data seconds later.',
        'Durable databases call <b><code>fsync()</code></b> (or <b><code>fdatasync()</code></b> skipping non-essential inode timestamps) so the SSD controller flushes bytes straight to persistent NAND.',
      ],
      callout: { kind: 'warn', text: 'Consumer SSDs without power-loss caps can lie about volatile DRAM write caches on fsync().' },
      metrics: { diskPattern: 'sequential', throughput: 45000, p95: 4, errors: 0 },
      scene: {
        entities: {
          app: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['DB Engine', 'write() · 1 µs'] }),
          pc: db(0, 0, { r: 1.9, h: 40, glyph: 'zap', label: 'OS Page Cache', tags: [{ text: 'dirty in RAM', tone: 'amber' }] }),
          disk: db(13, 0, { r: 2.0, h: 44, glyph: 'database', label: 'NVMe SSD', tags: [{ text: 'fsync durable', tone: 'green' }] }),
        },
        links: {
          ap: link('app', 'pc', ['app', 'pc'], { label: 'write()' }),
          pd: link('pc', 'disk', ['pc', 'disk'], { label: 'fsync()' }),
        },
        flows: [{ route: ['ap', 'pd'], kind: 'write', rate: 3.2 }],
      },
    },
    {
      short: 'Zero-copy', chapter: 'solution', title: 'Kafka flies using sendfile() DMA zero-copy',
      body: [
        'Naive file serving copies bytes <b>4 times</b> (Disk → Kernel → User → Socket → NIC) wasting CPU and cache.',
        '<b><code>sendfile()</code></b> uses <b>DMA</b> to stream straight from <b>page cache → NIC</b>, skipping user space and cutting CPU <b>70%+</b>.',
      ],
      callout: { kind: 'insight', text: 'Without TLS (or, for Nginx, with kernel TLS), Kafka and Nginx can fill 100 Gbps network cards on modest CPUs via sendfile().' },
      changes: ['+ sendfile() DMA: Page Cache → NIC', '− 2 CPU copies & 2 context switches gone'],
      metrics: { diskPattern: 'DMA direct', throughput: 120000, p95: 2, errors: 0 },
      scene: {
        entities: {
          zKern: zone(-16, 16, -7, 7, 'KERNEL DMA FAST PATH · SKIP USER SPACE'),
          disk: db(-12, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Kafka Log' }),
          k: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['Kernel DMA', 'sendfile()'], tags: [{ text: '0 CPU copies', tone: 'green' }], cpu: 0.24 }),
          nic: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'network', label: ['Network NIC', '100 Gbps'] }),
          copies: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -230 }, 'Copies Eliminated (sendfile)', [], {
            icon: 'zap',
            chart: 'stack',
            note: 'sendfile() DMA removes both user-space CPU copies & 2 ctx switches',
            segments: [
              { label: 'DMA kept (Disk→PC→NIC)', short: '2 DMA', value: 2, tone: 'green' },
              { label: 'CPU copies cut (PC↔User)', short: '2 cut', value: 2, tone: 'red' },
            ],
          }),
        },
        links: {
          dk: link('disk', 'k', ['disk', 'k'], { label: 'DMA read' }),
          kn: link('k', 'nic', ['k', 'nic'], { label: 'DMA send' }),
        },
        flows: [{ route: ['dk', 'kn'], kind: 'res', rate: 4.4 }],
      },
    },
    {
      short: '4-copy path', chapter: 'problem', title: 'Why naive read() + write() burns CPU and cache',
      body: [
        '<code>read() + write()</code> runs: DMA Disk → Page Cache, <b>CPU copy</b> → User, <b>CPU copy</b> → Socket, DMA → NIC.',
        'Besides bandwidth, shuffling gigabytes through user space <b>evicts hot L1/L2 cache lines</b>.',
      ],
      metrics: { diskPattern: '4-copy path', throughput: 28000, p95: 19, errors: 0 },
      scene: {
        entities: {
          zUser: zone(-7, 7, -10, -3, 'USER SPACE (WASTED BOUNCE)'),
          disk: db(-13, 4, { r: 1.8, h: 38, glyph: 'database', label: 'Disk' }),
          pc: db(-4, 4, { r: 1.6, h: 32, glyph: 'layers', label: 'Page Cache' }),
          app: block(0, -7, { s: 3.8, h: 38, color: 'orange', glyph: 'cpu', label: ['User Buffer', '2 CPU copies!'], cpu: 0.92, heat: 0.8 }),
          sock: db(5, 4, { r: 1.6, h: 32, glyph: 'inbox', label: 'Socket Buf' }),
          nic: block(14, 4, { s: 3.6, h: 38, color: 'blue', glyph: 'network', label: ['NIC'] }),
        },
        links: {
          a: link('disk', 'pc', ['disk', 'pc']),
          b: link('pc', 'app', ['pc', 'app'], { style: 'cut', label: 'copy 1' }),
          c: link('app', 'sock', ['app', 'sock'], { style: 'cut', label: 'copy 2' }),
          d: link('sock', 'nic', ['sock', 'nic']),
        },
        flows: [{ route: ['a', 'b', 'c', 'd'], kind: 'slow', rate: 2.2 }],
      },
    },
    {
      short: 'splice & kTLS', chapter: 'technique', title: 'splice(), MSG_ZEROCOPY, and the TLS catch',
      body: [
        'For socket → socket proxies, use <b><code>splice()</code></b> (through a kernel pipe). For large sends from your own buffers, use <b><code>MSG_ZEROCOPY</code></b>.',
        'User-space TLS (OpenSSL) breaks zero-copy; <b>kTLS</b> offloads AES-GCM encryption into the kernel or smartNIC.',
      ],
      metrics: { diskPattern: 'kTLS zero-copy', throughput: 95000, p95: 3, errors: 0 },
      scene: {
        entities: {
          log: db(-12, 0, { r: 1.9, h: 40, glyph: 'database', label: 'Page Cache' }),
          ktls: block(0, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'lock', label: ['kTLS + splice()', 'in-kernel AES'], tags: [{ text: 'HTTPS zero-copy', tone: 'green' }], cpu: 0.35 }),
          nic: block(12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'shield', label: ['TLS Socket', 'encrypted wire'] }),
        },
        links: {
          lk: link('log', 'ktls', ['log', 'ktls']),
          kn: link('ktls', 'nic', ['ktls', 'nic']),
        },
        flows: [{ route: ['lk', 'kn'], kind: 'res', rate: 4.0 }],
      },
    },
    {
      short: 'Seq vs random', chapter: 'technique', title: 'Why sequential writes crush random seeks',
      body: [
        'HDD random seeks hit <b>~100 IOPS</b> (5–10 ms) vs <b>200 MB/s</b> sequential.',
        'Even NVMe SSDs favor sequential appends: aligned erase blocks cut <b>write amplification</b> and maximize parallelism.',
      ],
      metrics: { diskPattern: 'seq vs rand', throughput: 85000, p95: 3, errors: 0 },
      scene: {
        entities: {
          seq: block(-11, -5, { s: 4.0, h: 40, color: 'green', glyph: 'arrowRight', label: ['Sequential', 'append-only'], tags: [{ text: '2–7 GB/s NVMe', tone: 'green' }] }),
          rnd: block(-11, 5, { s: 4.0, h: 40, color: 'orange', glyph: 'waypoints', label: ['Random 4 KB', 'seek / GC amp'], tags: [{ text: '100 IOPS HDD', tone: 'red' }], heat: 0.65 }),
          card: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -220 }, 'HDD vs NVMe', [], {
            icon: 'trendingUp', chart: 'bars',
            bars: [
              { label: 'HDD rand', to: 0.08, tone: 'red', note: '100 IOPS' },
              { label: 'HDD seq', to: 0.35, tone: 'amber', note: '200 MB/s' },
              { label: 'NVMe seq', to: 0.96, tone: 'green', note: '5 GB/s' },
            ],
          }),
          disk: db(10, 0, { r: 2.0, h: 44, glyph: 'database', label: 'Storage Media' }),
        },
        links: {
          sd: link('seq', 'disk', ['seq', 'disk']),
          rd: link('rnd', 'disk', ['rnd', 'disk'], { style: 'dashed' }),
        },
        flows: [
          { route: ['sd'], kind: 'write', rate: 4.0 },
          { route: ['rd'], kind: 'slow', rate: 0.8 },
        ],
      },
    },
    {
      short: 'WAL & batch', chapter: 'solution', title: 'WAL + group commit turn 1k tx/s into 50k+ tx/s',
      body: [
        'Databases append sequentially to a <b>WAL</b> before updating B-tree pages asynchronously.',
        'One <code>fsync()</code>/tx caps at ~1k tx/s. <b>Group commit</b> batches 50–200 tx over ~0.5 ms into <b>one <code>fdatasync()</code></b> — hitting 50k+ durable tx/s.',
      ],
      changes: ['+ Sequential WAL append', '+ Group commit amortizes fsync() 100×'],
      metrics: { diskPattern: 'WAL group', throughput: 64000, p95: 5, errors: 0 },
      scene: {
        entities: {
          tx: crowd(-16, -9, -5, 5, 10, '100 tx batch'),
          q: queue(-4, 0, 5, [1, 0], { gap: 1.0 }),
          wal: block(5, 0, { s: 4.0, h: 44, color: 'green', glyph: 'scroll', label: ['WAL Group Commit', '1 fdatasync()'], tags: [{ text: 'durable ✓', tone: 'green' }] }),
          disk: db(14, 0, { r: 1.9, h: 42, glyph: 'database', label: 'wal.log' }),
        },
        links: {
          tq: link('tx', 'q', ['tx', 'q']),
          qw: link('q', 'wal', ['q', 'wal']),
          wd: link('wal', 'disk', ['wal', 'disk'], { label: '1 sequential flush' }),
        },
        flows: [{ route: ['tq', 'qw', 'wd'], kind: 'write', rate: 3.8, tag: 'WAL' }],
      },
    },
    {
      short: 'Inodes & VFS', chapter: 'technique', title: 'Inodes separate filenames from file data',
      body: [
        'Linux <b>VFS</b> directories map names → <b>inode numbers</b> (dentry cache); the <b>inode</b> holds permissions, size, and block extents.',
        '<b>Hard links</b> share an inode; <b>symlinks</b> store a path string and break if moved.',
      ],
      metrics: { diskPattern: 'VFS lookup', throughput: 72000, p95: 2, errors: 0 },
      scene: {
        entities: {
          dir: block(-12, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'book', label: ['Dentry Cache', 'name → inode #42'] }),
          inode: block(0, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'idCard', label: ['Inode #42', 'mode · size · ptrs'] }),
          blocks: db(12, 0, { r: 2.0, h: 42, glyph: 'database', label: 'Data Blocks' }),
        },
        links: {
          di: link('dir', 'inode', ['dir', 'inode'], { label: 'hard link' }),
          ib: link('inode', 'blocks', ['inode', 'blocks'], { label: 'extents' }),
        },
        flows: [{ route: ['di', 'ib'], kind: 'req', rate: 2.8 }],
      },
    },
    {
      short: 'Journaling', chapter: 'technique', title: 'Crash consistency: journaling & atomic rename',
      body: [
        '<b>ext4 journaling</b> logs metadata before commit; CoW filesystems (<b>ZFS, APFS</b>) swap root pointers atomically.',
        'Safe file writes: <b>write temp → <code>fsync(temp)</code> → <code>rename()</code> → <code>fsync(dir)</code></b>.',
      ],
      metrics: { diskPattern: 'journal / CoW', throughput: 48000, p95: 6, errors: 0 },
      scene: {
        entities: {
          tmp: block(-12, 0, { s: 3.8, h: 40, color: 'yellow', glyph: 'file', label: ['config.tmp', 'write + fsync()'] }),
          ren: block(0, 0, { s: 4.0, h: 44, color: 'green', glyph: 'gitCommit', label: ['Atomic rename()', 'swap inode ptr'], tags: [{ text: 'crash-safe', tone: 'green' }] }),
          dir: db(12, 0, { r: 1.9, h: 42, glyph: 'database', label: 'fsync(dir)', tags: [{ text: 'durable link', tone: 'green' }] }),
        },
        links: {
          tr: link('tmp', 'ren', ['tmp', 'ren']),
          rd: link('ren', 'dir', ['ren', 'dir']),
        },
        flows: [{ route: ['tr', 'rd'], kind: 'write', rate: 2.6 }],
      },
    },
    {
      short: 'O_DIRECT', chapter: 'tradeoff', title: 'Bypassing the page cache: O_DIRECT vs double buffering',
      body: [
        'DBs with their own buffer pool (<b>InnoDB</b>) waste RAM via <b>double buffering</b> in the OS page cache.',
        '<b><code>O_DIRECT</code></b> bypasses it via aligned DMA. <b>Postgres</b> keeps <code>shared_buffers</code> (~25% RAM) and shares Linux’s page cache.',
      ],
      metrics: { diskPattern: 'O_DIRECT', throughput: 78000, p95: 4, errors: 0 },
      scene: {
        entities: {
          pool: block(-12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'layers', label: ['InnoDB Buffer Pool', 'own eviction'] }),
          pc: block(0, -6, { s: 3.6, h: 30, color: 'slab', glyph: 'ban', label: ['OS Page Cache', 'skipped!'] }),
          disk: db(12, 0, { r: 2.0, h: 44, glyph: 'database', label: 'NVMe SSD', tags: [{ text: 'no double buf', tone: 'green' }] }),
        },
        links: {
          skip: link('pool', 'pc', ['pool', 'pc'], { style: 'cut', label: 'bypass' }),
          dir: link('pool', 'disk', ['pool', 'disk'], { heads: 'both', label: 'O_DIRECT DMA' }),
        },
        flows: [{ route: ['dir'], kind: 'res', rate: 3.6, bounce: true }],
      },
    },
    {
      short: 'Ring buffers', chapter: 'technique', title: 'Ring buffers power io_uring queues & low-latency logs',
      body: [
        'A <b>ring buffer</b> (circular buffer) is a fixed power-of-two array with atomic <code>head</code> and <code>tail</code> indices wrapping via bitwise mask (<code>idx &amp; (N-1)</code>) — giving <b>zero malloc/GC</b>, bounded memory, and lock-free single-producer/single-consumer handoff.',
        'In Linux <b><code>io_uring</code></b>, shared SQ/CQ ring buffers let DBs (RocksDB, ScyllaDB, Postgres 18 with <code>io_method = io_uring</code>) keep 64+ async NVMe reads in flight with near-zero syscalls — the exact same design behind LMAX Disruptor and ultra-low-latency telemetry/WAL loggers that never stall on heap allocations.',
      ],
      metrics: { diskPattern: 'io_uring ring', throughput: 140000, p95: 2, errors: 0 },
      scene: {
        entities: {
          dbeng: block(-13, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'zap', label: ['Producer', 'tail & (N-1)'] }),
          ring: queue(-4, 0, 5, [1, 0], { gap: 1.0 }),
          kern: block(5, 0, { s: 3.8, h: 42, color: 'green', glyph: 'workflow', label: ['io_uring SQ/CQ', '0-malloc ring'] }),
          nvme: db(14, 0, { r: 1.9, h: 42, glyph: 'database', label: 'NVMe / Log', tags: [{ text: '1M+ IOPS', tone: 'green' }] }),
          card: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -225 }, 'Ring Buffer Mechanics', [
            'Fixed array  size = 2^k (zero GC)',
            'Wrap index   idx & (size - 1)',
            'Lock-free    atomic head / tail',
            '= Powers io_uring SQ/CQ & fast logs',
          ], { icon: 'refresh' }),
        },
        links: {
          dr: link('dbeng', 'ring', ['dbeng', 'ring']),
          rk: link('ring', 'kern', ['ring', 'kern']),
          kn: link('kern', 'nvme', ['kern', 'nvme'], { heads: 'both' }),
        },
        flows: [{ route: ['dr', 'rk', 'kn'], kind: 'res', rate: 4.4, tag: 'SQ/CQ' }],
      },
    },
    {
      short: 'SSD & TRIM', chapter: 'tradeoff', title: 'SSD internals: 4 KB pages, 4 MB erase blocks & TRIM',
      body: [
        'SSDs overwrite <b>4 KB pages</b> only after erasing entire <b>2–4 MB blocks</b> via the Flash Translation Layer (FTL) garbage collector.',
        'Run <b><code>TRIM</code></b> on a schedule (<code>fstrim.timer</code>, weekly) and keep ~20% free space so deleted blocks are reclaimed early, not during sudden GC latency cliffs.',
      ],
      metrics: { diskPattern: 'FTL + TRIM', throughput: 92000, p95: 4, errors: 0 },
      scene: {
        entities: {
          os: block(-12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'settings', label: ['File System', 'sends TRIM'] }),
          ftl: block(0, 0, { s: 4.0, h: 44, color: 'yellow', glyph: 'route', label: ['SSD FTL', 'wear leveling + GC'], tags: [{ text: 'keep 20% free', tone: 'amber' }] }),
          nand: db(12, 0, { r: 2.0, h: 44, glyph: 'layers', label: 'NAND Blocks', tags: [{ text: '4 MB erase', tone: 'paper' }] }),
        },
        links: {
          of: link('os', 'ftl', ['os', 'ftl'], { label: 'TRIM dead pages' }),
          fn: link('ftl', 'nand', ['ftl', 'nand'], { label: 'GC reclaim' }),
        },
        flows: [{ route: ['of', 'fn'], kind: 'write', rate: 2.8 }],
      },
    },
    {
      short: 'Recap', chapter: 'recap', title: 'Recap',
      body: [
        `<ul class="takeaways">
          <li><code>write()</code> hits RAM <b>page cache</b>; call <code>fsync()</code> / <code>fdatasync()</code> for durability.</li>
          <li><b><code>sendfile()</code> DMA</b> cuts CPU 70%+ skipping user-space copies.</li>
          <li><b>WAL + group commit</b> amortize <code>fsync()</code> across many concurrent transactions.</li>
          <li><b>Ring buffers</b> power lock-free <code>io_uring</code> SQ/CQ queues &amp; low-latency logs.</li>
        </ul>`,
      ],
      callout: { kind: 'next', text: 'Next module: <b>Networking & Protocols</b>.' },
      metrics: { diskPattern: 'DMA + WAL', throughput: 140000, p95: 2, errors: 0 },
      scene: {
        entities: {
          wal: db(-12, 0, { r: 1.9, h: 40, glyph: 'scroll', label: 'WAL (fsync)' }),
          dma: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['Zero-Copy / ring', 'sendfile · io_uring'], tags: [{ text: 'Module 18 ✓', tone: 'green' }] }),
          nic: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'network', label: ['NIC / NVMe', 'saturated ✓'] }),
        },
        links: {
          wd: link('wal', 'dma', ['wal', 'dma']),
          dn: link('dma', 'nic', ['dma', 'nic']),
        },
        flows: [{ route: ['wd', 'dn'], kind: 'res', rate: 4.2 }],
      },
    },
  ],
);

export const OS_LESSONS = {
  [osProcessesThreads.id]: osProcessesThreads,
  [osLocksDeadlocks.id]: osLocksDeadlocks,
  [osEventLoopAsync.id]: osEventLoopAsync,
  [osVirtualMemory.id]: osVirtualMemory,
  [osFilesystemsIo.id]: osFilesystemsIo,
};
