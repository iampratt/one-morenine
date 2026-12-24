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
  "Learn how processes and threads differ, what each one costs, and which model fits your program.",
  6, "beginner", ['p95', 'isolation', 'throughput', 'errors'],
  [['req', 'work / syscall'], ['res', 'ready / reply'], ['ping', 'context switch'], ['slow', 'thrashing']],
  [
    { text: "What processes keep private and what threads share", step: 0 },
    { text: "Why goroutines and virtual threads are so light", step: 2 },
    { text: "Why asking the operating system for help has a cost", step: 4 },
    { text: "Why switching between threads slows the processor", step: 7 },
    { text: "How to choose processes, threads or async for a job", step: 10 },
  ],
  [
    {
      short: 'Proc vs Thr', chapter: 'setup', title: "Processes are separate, threads share memory",
      body: ["A developer's web server does two jobs at once. It can use two <span class=\"term\">processes</span>. Each has private memory and files, so a crash in one leaves the other alive.", "Or it can use two <b>threads</b> in one process. They share memory and connections, so passing data is very fast. But one bad write can damage everything."],
      callout: { kind: 'insight', text: "Use threads when speed matters. Use processes when safety matters." },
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
      short: 'Memory map', chapter: 'technique', title: "Each process has a stack and a heap",
      body: ["The developer's process has several areas of memory. One holds the code and one the global values. The <b>heap</b> holds data that lives as long as the program needs it.", "Each thread also has a <span class=\"term\">stack</span> for the values of its running functions. It is very fast. A protected page at its end stops the program cleanly when the stack grows too far."],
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
      short: 'Proc vs green', chapter: 'insight', title: "Light threads let you run many more tasks",
      body: ["The developer's server now has 100k users, one thread for each. A normal thread from the operating system reserves <b>1–8 MB</b> of address space for its stack. Real memory is used only for touched pages, but this many threads still strain the machine.", "Go has <span class=\"term\">goroutines</span>, and Java has virtual threads. They start with about <b>2 KB</b>. Many of them share a few real threads."],
      callout: { kind: 'tip', text: "100k goroutines × 2 KB is about 200 MB. 100k threads × 2 MB reserve about 200 GB of address space, not RAM." },
      changes: ["+ A scheduler in the program itself","~ Reserved stack: 2 MB → 2 KB (1,000× smaller)"],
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
      short: 'PCB & TCB', chapter: 'technique', title: "The kernel keeps a record for each",
      body: ["The kernel must remember what it was doing with the developer's server. For each process, it keeps one record: its number, its memory map, its open files and its owner.", "For each thread, it keeps a smaller record. It holds the thread number, the values inside the processor and the priority. It points to the process record."],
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
      short: 'Syscall trap', chapter: 'technique', title: "Asking the kernel for help costs time",
      body: ["The developer's code cannot touch files or the network directly. It runs in a limited mode called <b>user space</b>. It must ask the kernel with a <span class=\"term\">system call</span>.", "A normal function call takes about 1–2 ns. A system call takes about <b>100–500 ns</b>, because the processor must change mode and check the request. So ask fewer times, for more data each time."],
      callout: { kind: 'warn', text: "Linux answers the question \"what time is it\" without this switch." },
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
      short: 'fork & CoW', chapter: 'technique', title: "Copying a process is cheap until someone writes",
      body: ["The developer's server calls <code>fork()</code> to make a copy of itself. Linux does not copy the data. Both processes read the same memory, marked as <b>read-only</b>.", "When one of them writes, only that <b>4 KB page</b> is copied. This is <span class=\"term\">copy-on-write</span>. A very large heap still makes <code>fork()</code> pause, about 10 ms for each GB."],
      changes: ["+ Read-only shared pages on fork()","~ Copy only the changed 4 KB pages"],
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
      short: 'IPC channels', chapter: 'technique', title: "Separate processes need a way to talk",
      body: ["The developer's two processes cannot see each other's memory. To send data, they use a <b>pipe</b>, or a local socket, which costs about 2–10 µs.", "The fastest way is <span class=\"term\">shared memory</span>: both map the same memory area. It takes less than a microsecond. But the developer must then control who writes and when."],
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
      short: 'Context switch', chapter: 'problem', title: "Switching threads also empties the fast memory",
      body: ["The processor stops one thread and starts another. This is a <span class=\"term\">context switch</span>. Saving and loading its values costs <b>1–10 µs</b>.", "The larger cost comes after. The new thread does not find its data in the small, fast memories. It waits tens to hundreds of µs. Between threads of one process, this costs less than between processes."],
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
      short: 'Thrashing', chapter: 'problem', title: "Ten thousand busy threads slow everything",
      body: ["The developer starts 10,000 threads that all want to run, on 4 cores. Their stacks reserve <b>10–80 GB</b> of address space, and a long line waits for the processor.", "The processor shows <b>96%</b> busy. But each thread waits long for its turn, and then reloads its data. Very little real work finishes."],
      changes: ["− 10k threads that want to run on 4 cores","− The slowest requests become 50× slower"],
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
      short: 'Thread pool', chapter: 'solution', title: "Use a fixed group of threads",
      body: ["The developer puts tasks in a line with a limit. A fixed set of threads takes tasks from it. This is a <span class=\"term\">thread pool</span>.", "For heavy calculation, use about one thread for each core. For work that mostly waits, start from <code>cores × (1 + wait/compute)</code>. When the line is full, refuse new work, so that memory does not run out."],
      changes: ["+ A fixed pool of about one thread for each core","+ A limit on the line of tasks"],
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
      short: 'Trade-offs', chapter: 'tradeoff', title: "Choose by crash safety and type of work",
      body: ["Use <b>many processes</b> when one crash must not stop the others, as in Chrome, Nginx and Postgres. Use a <b>thread pool</b> for heavy calculation, such as video coding.", "For very many connections that mostly wait, use light threads or <b>async</b> code, where one thread serves many tasks. Go, Node and Redis work this way."],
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
      short: 'Recap', chapter: 'recap', title: "Remember this",
      body: ["<ul><li><b>Two kinds.</b> Processes keep memory private, and threads share it and can damage it.</li><li><b>Hidden costs.</b> System calls take about 100–500 ns, and switches also empty the fast memory.</li><li><b>Choose by work.</b> One thread for each core for calculation, and light tasks for much waiting.</li></ul>", "Use this when you design how a server handles many users. A small script that does one job needs none of it."],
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
  "Learn how two threads can damage shared data, how locks prevent it, and how to stop locks from freezing.",
  7, "intermediate", ['lockWait', 'errors', 'throughput', 'p95'],
  [['req', 'thread access'], ['poison', 'deadlock / race'], ['res', 'safe acquire'], ['write', 'atomic CAS']],
  [
    { text: "Why two threads can lose an update without any error", step: 0 },
    { text: "How one fixed order of locks prevents deadlock", step: 1 },
    { text: "Which kind of lock fits a short or a long wait", step: 4 },
    { text: "Traps in code that works without locks", step: 9 },
  ],
  [
    {
      short: 'Race & bug', chapter: 'problem', title: "Two threads can lose money without an error",
      body: ["A bank account holds <code>$500</code>. Two threads each run <code>balance -= 100</code>. This looks like one step, but it is three: read, subtract and write.", "Both threads read <code>$500</code>. Both write <code>$400</code>. One withdrawal is lost, and no error appears. This is a <span class=\"term\">race condition</span>. Tests often pass, and the fault shows later in real use."],
      callout: { kind: 'warn', text: "In C, C++ and unsafe Rust, such unprotected writes make the whole program's behaviour undefined." },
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
      short: 'Lock order', chapter: 'solution', title: "Always lock the lower number first",
      body: ["The bank moves money between two accounts, so a thread must lock both. A <span class=\"term\">lock</span> lets only one thread use an account at a time.", "Make one rule for all threads: lock the account with the <b>lower number first</b>. Then two threads can never wait in a circle. Hold locks for a short time. Do not wait for the network or disk inside them."],
      callout: { kind: 'tip', text: "Without stable numbers, try the lock, give up, wait a random time and try again." },
      changes: ["+ One lock order: lower id, then higher id","− The circle of waiting is gone"],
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
      short: 'Deadlock', chapter: 'problem', title: "Two threads can wait for each other for ever",
      body: ["Without that rule, thread 1 locks account A and wants B. Thread 2 locks B and wants A. Neither gives up its lock, so both sleep for ever.", "This is a <span class=\"term\">deadlock</span>. The processor shows 0% work for them, no error appears, and the requests hang until something stops the process."],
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
      short: '4 Coffman', chapter: 'technique', title: "A deadlock needs four things at once",
      body: ["A deadlock happens only when all four are true. A lock has one owner. A thread holds one lock and waits for another. Nobody can take a lock away. The waiting forms a circle.", "The bank needs to remove just <b>one</b>. It can take both locks together, give up after a time limit, or use the fixed order."],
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
      short: 'Spin vs futex', chapter: 'technique', title: "Some locks spin and some locks sleep",
      body: ["A waiting thread has two choices. It can ask again and again in a loop. This is a <span class=\"term\">spinlock</span>: good for very short waits, about 20 ns, and bad when the owner is paused.", "Or it can sleep. On Linux, a <b>mutex</b> takes a free lock in about 15–30 ns without the kernel. Only when the lock is busy does it sleep, about 1–5 µs."],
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
      short: 'Granularity', chapter: 'technique', title: "Use several locks instead of one",
      body: ["The bank protects all accounts with one lock, so only one thread works at a time. A separate lock for each account uses much memory.", "A middle way is to have 16–64 locks. A calculation on the account number picks one. Threads that pick different locks work together. This is <span class=\"term\">lock striping</span>."],
      changes: ["+ 16–64 locks, each for a group of accounts","~ More threads work at the same time"],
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
      short: 'RWLock', chapter: 'tradeoff', title: "Let many readers in together",
      body: ["A table of settings is read in 95% of the calls and changed rarely. A <span class=\"term\">read-write lock</span> lets many readers in together, but a writer works alone.", "Watch for two problems. If readers never stop, a writer can wait for ever. And for very short work, the lock's own counting can make a simple lock faster."],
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
      short: 'Condvars', chapter: 'technique', title: "Let a waiting thread sleep until called",
      body: ["One thread adds jobs to a list, and another takes them. The second should not check the list in a loop. It sleeps on a <span class=\"term\">condition variable</span> until the first one signals.", "After waking, check again, in a <code>while</code> loop and not an <code>if</code>. A thread can wake without a reason, or another thread may have taken the job."],
      callout: { kind: 'insight', text: "Order: lock, wait while the list is empty, take the job, unlock." },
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
      short: 'Atomics CAS', chapter: 'technique', title: "Count without a lock using one instruction",
      body: ["The bank wants to count transfers. A lock is heavy for adding one. The processor has an instruction that writes a new value only if the old value did not change.", "It is called <span class=\"term\">compare-and-swap</span>, or CAS. It takes about 10–30 ns. No thread sleeps, so no deadlock is possible. If the value changed, the thread reads it and tries again."],
      changes: ["+ One processor instruction","~ No thread sleeps to count"],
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
      short: 'ABA problem', chapter: 'problem', title: "An unchanged value can still hide changes",
      body: ["Thread 1 reads the top of a list: item A. Before it writes, thread 2 removes A and B and then puts A back. Thread 1 still sees A, so its CAS succeeds. But it now points to B, which is gone.", "This is the <b>ABA problem</b>. Store a <span class=\"term\">version number</span> beside the value and raise it at each change. Then the old view does not match."],
      callout: { kind: 'warn', text: "Do not write such lists without a version number or another safe way to free memory." },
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
      short: 'Contention', chapter: 'tradeoff', title: "One shared counter can be slower than many",
      body: ["The bank's 64 cores all add to one counter. The counter sits in one 64-byte block of fast memory. Each write moves the block to another core, so more cores make it slower.", "Give <b>each core its own counter</b>, at about 1 ns for each addition. A reader adds all of them together."],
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
      short: 'Semaphore', chapter: 'technique', title: "Let only three in at the same time",
      body: ["The bank asks a card company about each payment. That company allows three calls at the same time. A lock would let in only one thread. Without a lock, all 64 would call.", "A <b>semaphore</b> counts free places, here 3. A thread takes a place before the call and gives it back after it. At zero, the next thread sleeps. Give the place back after an error too, or the places run out."],
      metrics: { lockWait: 5, errors: 0, throughput: 60, p95: 60 },
      scene: { entities: { side: panel({}, 'Three places', ['3 free: thread 1 goes in', '2 free: thread 2 goes in', '1 free: thread 3 goes in', '! 0 free: thread 4 sleeps', '= one comes out, thread 4 goes in'], { icon: 'ticket' }) }, links: {}, flows: [] },
    },
    {
      short: 'Recap', chapter: 'recap', title: "Remember this",
      body: ["<ul><li><b>Protect shared data.</b> An update such as <code>x++</code> is not one step.</li><li><b>Fixed lock order.</b> Lock the lower number first, and do no network or disk work while you hold it.</li><li><b>Fit the tool to the load.</b> Use several locks, one CAS or one counter for each core.</li></ul>", "Use this whenever threads change the same data. When each thread has its own data, you need no lock."],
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
  "Learn how one thread can serve 50,000 connections, and what can freeze all of them at once.",
  6, "intermediate", ['conns', 'p95', 'throughput', 'errors'],
  [['req', 'socket event'], ['res', 'ready callback'], ['heavy', 'CPU offload'], ['slow', 'loop stall']],
  [
    { text: "Why one thread for each connection fails at large numbers", step: 0 },
    { text: "How the kernel tells a program which connections are ready", step: 3 },
    { text: "Why one heavy task freezes every connection", step: 6 },
    { text: "How io_uring avoids most requests to the kernel", step: 8 },
  ],
  [
    {
      short: 'C10K wall', chapter: 'problem', title: "One thread for each user does not scale",
      body: ["A chat server gives each user's connection its own thread. The thread sleeps until the phone sends something.", "With 10k quiet users, the stacks reserve about <b>20 GB</b> of address space. Real memory is only the touched pages, but the kernel must still manage every thread. Yet 99% of the connections send nothing. This is the <b>C10K problem</b>."],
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
      short: 'Non-blocking', chapter: 'technique', title: "Ask without waiting, but not all the time",
      body: ["The server can ask a connection not to wait. With the setting <code>O_NONBLOCK</code>, a read returns at once, with data or with \"nothing yet\".", "Now one thread can check many connections. But if it asks in a loop, it uses <b>100%</b> of the processor to hear \"nothing yet\". The kernel should tell the server when data arrives."],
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
      short: 'select / poll', chapter: 'problem', title: "Old methods check every connection each time",
      body: ["The server can give the kernel a list and ask which connections are ready, with <code>select()</code> or <code>poll()</code>.", "But each call copies the whole list, and the kernel checks all <b>50k</b> entries to find 3 ready ones. The work grows with the list. The older <code>select()</code> also stops at 1,024 connections."],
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
      short: 'epoll loop', chapter: 'solution', title: "Register once, then get only ready connections",
      body: ["The server tells the kernel about each connection <b>once</b>. When data arrives, the kernel adds that connection to a short ready list.", "On Linux this is <span class=\"term\">epoll</span>, and on macOS <code>kqueue</code>. The server sleeps, then receives only the ready ones. One machine can hold 50k to 1M connections."],
      changes: ["+ The kernel keeps a ready list","− The full list is no longer copied each time"],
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
      short: 'LT vs ET', chapter: 'technique', title: "Choose how often the kernel reminds you",
      body: ["Some data of one user is still unread. By default, epoll tells the server again and again until it reads all. This is called level-triggered.", "The other setting tells the server <b>once</b> for each arrival. It wakes less often. But the server must then read until nothing is left, or the rest waits."],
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
      short: 'Loop anatomy', chapter: 'technique', title: "Some small tasks can block the network",
      body: ["In Node.js, one loop runs timers and then network events, again and again. Between callbacks, it first finishes all small follow-up tasks, such as <code>Promise.then</code>.", "If each such task creates another, the loop <b>never returns to the network</b>. These are called microtasks. Long chains should pause with <code>setImmediate()</code>."],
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
      short: 'Dont block', chapter: 'problem', title: "One heavy task freezes all users",
      body: ["The chat server has one thread. One user uploads a 200 MB file of JSON, and the server parses it. A slow password check or a bad regular expression does the same.", "For <b>3.8 s</b>, all 50,000 users get nothing. Health checks fail, the server restarts, and the retried request freezes the next one."],
      changes: ["− A 3.8 s calculation blocks the loop","− All 50,000 connections stop together"],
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
      short: 'Offload pool', chapter: 'solution', title: "Give heavy work to other threads",
      body: ["The loop should only receive and send. Password checks, PDF files and large JSON go to a small, fixed group of <span class=\"term\">worker threads</span>. The loop gets the result later.", "Node already uses 4 hidden threads for file access, name lookups and some encryption and compression."],
      changes: ["+ Heavy jobs run on worker threads","~ The loop stays below 5 ms for 95 of 100 runs"],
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
      short: 'io_uring', chapter: 'technique', title: "Share two queues with the kernel",
      body: ["Each request to the kernel still costs time. Linux <span class=\"term\">io_uring</span> gives the server two queues in memory that both sides can see.", "The server writes 64 network or disk tasks into one queue. It reads finished results from the other. It needs very few calls to the kernel, or none in a special polling mode."],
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
      short: 'Backpressure', chapter: 'tradeoff', title: "Slow readers can fill the memory",
      body: ["The server receives 100 MB each second for a phone that accepts 100 KB. Unsent data piles up until the system kills the server.", "Set a limit, for example 64 KB for each connection. When it is full, stop reading from the source, or drop old messages. This is <span class=\"term\">backpressure</span>."],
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
      short: 'Real systems', chapter: 'tradeoff', title: "Run one loop on each core",
      body: ["One loop uses only one core. So servers often run one loop for each core, and the kernel shares new connections between them.", "<b>Nginx</b> runs one process for each core. <b>Redis</b> runs commands on one thread, with extra threads for network data. <b>Tokio</b> and <b>Netty</b> run several loops."],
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
      short: 'Recap', chapter: 'recap', title: "Remember this",
      body: ["<ul><li><b>Wait for events.</b> epoll and kqueue return only ready connections, so one thread serves thousands.</li><li><b>Never block the loop.</b> Send heavy calculation to worker threads.</li><li><b>Limit the data.</b> Stop reading when a slow user cannot keep up, and use more loops for more cores.</li></ul>", "Use this for many connections that mostly wait. For heavy calculation, an event loop gives no gain."],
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
  6, "intermediate", ['p95', 'hitRate', 'storage', 'errors'],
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
  "Learn when written data is really safe, and how to move files with less copying and less waiting.",
  7, "advanced", ['diskPattern', 'throughput', 'p95', 'errors'],
  [['write', 'page cache / WAL'], ['res', 'zero-copy DMA'], ['slow', 'random / copy'], ['poison', 'data loss']],
  [
    { text: "Why written data is not safe until fsync", step: 0 },
    { text: "How sendfile serves files with fewer copies", step: 1 },
    { text: "How one log and grouped commits make writes faster", step: 5 },
    { text: "How a ring buffer passes work without new memory", step: 9 },
  ],
  [
    {
      short: 'Page cache', chapter: 'setup', title: "A write is first only in memory",
      body: ["A shop saves an order with <code>write()</code>. The call returns in about 1 µs. But the data is only in the kernel's memory, called the <span class=\"term\">page cache</span>. If power fails now, the order is lost.", "A database therefore calls <code>fsync()</code> or <code>fdatasync()</code>. They force the data to the drive. The second one skips some file details that are not needed."],
      callout: { kind: 'warn', text: "Some home SSDs without power protection keep data in their own memory even after fsync." },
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
      short: 'Zero-copy', chapter: 'solution', title: "Send a file without passing through your program",
      body: ["The shop also sends large files to many customers. Copying each file through the program wastes processor time.", "With <code>sendfile()</code>, the data goes from the page cache to the <b>network card</b> without entering the program. Hardware does the moving. This can cut processor use by <b>70% or more</b>. Kafka and Nginx use it."],
      callout: { kind: 'insight', text: "Without encryption, or for Nginx with encryption in the kernel, this can fill a 100 Gbps card with a modest processor." },
      changes: ["+ sendfile(): page cache → network card","− 2 copies by the processor and 2 mode switches"],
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
      short: '4-copy path', chapter: 'problem', title: "The simple way copies the data four times",
      body: ["The simple program reads the file and writes it to the connection. The data moves from disk to page cache, then into the program. Then it moves to the socket's memory and to the network card.", "Two of these four copies use the processor. They also push useful data out of its small, fast memory."],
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
      short: 'splice & kTLS', chapter: 'technique', title: "Other cases need other tools",
      body: ["The shop's proxy only passes data from one connection to another. It can use <code>splice()</code>, which moves data inside the kernel. A program that sends from its own memory can use <code>MSG_ZEROCOPY</code>.", "Encryption in the program stops these tricks, because the program must touch the data. <b>Kernel TLS</b> moves the encryption into the kernel or the network card."],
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
      short: 'Seq vs random', chapter: 'technique', title: "Writing in order is much faster",
      body: ["The shop's old spinning disk manages about <b>100 random jumps</b> each second, at 5–10 ms each. Writing in order, it moves 200 MB each second.", "An SSD also prefers new data added at the end. It then does less hidden rewriting inside, which is called <span class=\"term\">write amplification</span>."],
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
      short: 'WAL & batch', chapter: 'solution', title: "Save many orders with one disk flush",
      body: ["The database first adds each change to the end of a log, and updates its main files later. This is a <span class=\"term\">write-ahead log</span>.", "One <code>fsync()</code> for each order allows about 1k orders a second. So it waits about 0.5 ms, collects 50–200 orders and flushes them <b>once</b>. This is group commit, and it reaches 50k+ safe orders a second."],
      changes: ["+ Changes added to the end of a log","+ One flush for many orders"],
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
      short: 'Inodes & VFS', chapter: 'technique', title: "A file name and file data are separate",
      body: ["The shop's folder is a list of names, and each name points to a number. That number is an <span class=\"term\">inode</span>. The inode holds the size, the permissions and where the data is.", "So two names can point to the same inode: a hard link. A symbolic link stores a path as text, and breaks when the target moves."],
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
      short: 'Journaling', chapter: 'technique', title: "Replace a file without leaving it broken",
      body: ["The shop updates its settings file, and power fails in the middle. File systems protect their own records, but your file needs care.", "Write a new temporary file. Call <code>fsync()</code> on it. <b>Rename</b> it over the old file. Then call <code>fsync()</code> on the folder. Readers see the old file or the new one, never half."],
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
      short: 'O_DIRECT', chapter: 'tradeoff', title: "Some databases avoid the second cache",
      body: ["MySQL's engine <b>InnoDB</b> keeps its own cache of data. The page cache then holds the same data again, which wastes memory.", "The option <code>O_DIRECT</code> skips the page cache. <b>Postgres</b> works differently: it keeps a smaller cache of its own, about 25% of memory, and also uses the page cache."],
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
      short: 'Ring buffers', chapter: 'technique', title: "A circle of slots passes work quickly",
      body: ["One part of the database produces tasks and another takes them. They use a fixed array, where writing returns to the start after the end. This is a <span class=\"term\">ring buffer</span>.", "It needs no new memory while running, and its size never grows. With one writer and one reader, it needs no lock. Linux <code>io_uring</code> uses two of them to keep many disk reads running."],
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
      short: 'SSD & TRIM', chapter: 'tradeoff', title: "An SSD cannot simply overwrite old data",
      body: ["An SSD writes pages of <b>4 KB</b>. But it can erase only whole blocks of <b>2–4 MB</b>. So it moves good data away before it erases a block.", "Run <code>TRIM</code> on a schedule, such as weekly, to tell the drive which data was deleted. Keep about 20% of the space free. Then cleanup does not cause sudden slow moments."],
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
      short: 'Recap', chapter: 'recap', title: "Remember this",
      body: ["<ul><li><b>Safe means flushed.</b> <code>write()</code> reaches memory, and only <code>fsync()</code> or <code>fdatasync()</code> makes it durable.</li><li><b>Copy less.</b> <code>sendfile()</code> sends files without passing through your program.</li><li><b>Write in order, in groups.</b> A log with group commit shares one flush between many transactions.</li></ul>", "Use this when you work on databases, message brokers or file servers. A normal web application leaves these details to them."],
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
