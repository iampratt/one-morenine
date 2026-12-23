import { block, db, crowd, device, zone, queue, panel, link } from './helpers.js';

const makeLesson = (id, title, summary, minutes, level, metrics, legend, goals, steps) => ({
  id, title, summary, minutes, level, metrics, legend, goals, steps,
});

export const NET_MODULE = {
  id: 'networking',
  num: '19',
  title: 'Networking & Protocols',
  color: 'navy',
  lessons: [
    { id: 'net-tcp-udp', title: 'TCP vs UDP & Handshakes' },
    { id: 'net-http-evolution', title: 'HTTP/1.1 → HTTP/2 → HTTP/3' },
    { id: 'net-dns-tls', title: 'DNS Resolution & TLS 1.3' },
    { id: 'net-ws-grpc-sse', title: 'WebSockets, gRPC & SSE' },
    { id: 'net-l4-l7-bgp', title: 'L4 vs L7 Routing & Anycast' },
  ],
};

// ======================== MODULE 19: NETWORKING ========================

const netTcpUdp = makeLesson(
  'net-tcp-udp',
  'TCP vs UDP & Handshakes',
  'SYN/SYN-ACK/ACK, packet loss recovery, sliding windows, Slow Start, CUBIC vs BBR congestion control, TIME_WAIT, and UDP.',
  6, 'beginner', ['connect', 'p95', 'errors', 'throughput'],
  [['ping', 'handshake'], ['res', 'reliable stream'], ['slow', 'retransmit'], ['req', 'UDP datagram']],
  [
    { text: 'TCP 3-way handshake trades 1 RTT for ordered, lossless delivery', step: 0 },
    { text: 'UDP skips handshakes for voice, video, games, DNS & QUIC', step: 1 },
    { text: 'Sliding windows & BDP keep high-latency fiber pipes full', step: 5 },
    { text: 'CUBIC vs BBR congestion control and bufferbloat mitigation', step: 7 },
    { text: 'FIN/TIME_WAIT teardown and SYN-cookie DoS protection', step: 10 },
  ],
  [
    {
      short: 'TCP 3-way',
      chapter: 'setup',
      title: 'Reliable ordered streams cost 1 RTT up front',
      body: [
        'TCP opens a session with <code>SYN → SYN-ACK → ACK</code>, exchanging sequence numbers, <code>MSS ≈ 1460 B</code>, and window scaling — costing <b>1 RTT</b> before HTTP leaves.',
        'In return, every byte is ordered, acknowledged, and retransmitted if dropped.',
      ],
      callout: {
        kind: 'insight',
        text: 'TCP is a byte stream, not messages: one <code>write()</code> may arrive split across multiple <code>read()</code>s.',
      },
      metrics: { connect: 30, p95: 45, errors: 0, throughput: 8500 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'client', tags: [{ text: 'seq=1000', tone: 'paper' }] }),
          r: block(-2, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'route', label: ['Router', '30 ms RTT'] }),
          s: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'network', label: ['TCP Server', 'ordered ACK'], cpu: 0.25, tags: [{ text: 'ESTABLISHED', tone: 'green' }] }),
          card: panel({ x: 0, y: -8, z: 0, dx: -60, dy: -16 }, 'TCP 3-Way Handshake (1 RTT)', [], {
            icon: 'network',
            chart: 'seq',
            actors: ['Client', 'Server'],
            messages: [
              { from: 0, to: 1, label: 'SYN  seq=1000, MSS=1460', tone: 'blue' },
              { from: 1, to: 0, label: 'SYN-ACK  seq=5000, ack=1001', tone: 'amber' },
              { from: 0, to: 1, label: 'ACK  ack=5001 (+ data)', tone: 'green' },
              { from: 0, to: 1, label: 'HTTP GET /', tone: 'violet', dashed: true },
            ],
          }),
        },
        links: {
          cr: link('c', 'r', ['c', 'r'], { label: 'SYN / ACK', heads: 'both' }),
          rs: link('r', 's', ['r', 's'], { label: 'SYN-ACK', heads: 'both' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'ping', rate: 2.4, bounce: true, tag: 'SYN' },
        ],
      },
    },
    {
      short: 'UDP fast',
      chapter: 'technique',
      title: 'Drop old frames instead of stalling the call',
      body: [
        'Retransmitting a lost video frame 200 ms late stalls a live call — better to drop it.',
        '<b>UDP</b> sends independent datagrams with <b>0 handshake RTT</b> and no ordering/retry, powering WebRTC, DNS, NTP, games, and HTTP/3 QUIC.',
      ],
      changes: ['− 3-way handshake', '+ Zero-RTT fire-and-forget datagrams'],
      metrics: { connect: 0, p95: 14, errors: 1, throughput: 19500 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'Zoom peer', tags: [{ text: '0 ms setup', tone: 'green' }] }),
          r: block(-2, 0, { s: 3.4, h: 36, color: 'blue', glyph: 'wifi', label: ['ISP / WAN', 'best effort'] }),
          s: block(10, 0, { s: 4.2, h: 46, color: 'purple', glyph: 'video', label: ['UDP Media', 'drop stale'], cpu: 0.2, tags: [{ text: '0 handshake', tone: 'green' }] }),
          dns: block(10, -9, { s: 3.0, h: 30, color: 'yellow', glyph: 'globe', label: ['DNS', 'port 53'] }),
        },
        links: {
          cr: link('c', 'r', ['c', 'r'], { label: 'datagrams' }),
          rs: link('r', 's', ['r', 's'], { label: 'RTP audio/video' }),
          rd: link('r', 'dns', ['r', 'dns'], { style: 'dashed', label: '1-pkt query' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'req', rate: 4.6 },
          { route: ['cr', 'rd'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Headers',
      chapter: 'insight',
      title: '20-byte TCP header vs 8-byte UDP header',
      body: [
        '<b>UDP</b> packs ports, length, and checksum into <b>8 bytes</b>.',
        '<b>TCP</b> uses <b>20–60 bytes</b> for seq/ACK numbers, flags (<code>SYN/ACK/FIN/RST</code>), window size, and SACK/timestamp options.',
      ],
      metrics: { connect: 30, p95: 42, errors: 0, throughput: 12000 },
      scene: {
        entities: {
          udp: block(-10, -4, { s: 4.2, h: 32, color: 'purple', glyph: 'package', label: ['UDP Header', '8 bytes'], tags: [{ text: '4 fields', tone: 'green' }] }),
          tcp: block(-10, 5, { s: 4.2, h: 48, color: 'blue', glyph: 'layers', label: ['TCP Header', '20–60 bytes'], tags: [{ text: 'seq/ack/win', tone: 'amber' }] }),
          wire: block(9, 0, { s: 4.4, h: 42, color: 'green', glyph: 'activity', label: ['IP Payload', 'MTU 1500 B'], cpu: 0.3 }),
          card: panel({ x: 9, y: -8, z: 0, dx: 0, dy: -16 }, 'Packet Budget (MTU 1500)', [
            'IPv4 (20 B) + UDP (8 B)  = 1472 B data',
            'IPv4 (20 B) + TCP (20 B) = 1460 B data',
            '# TCP opts (timestamps) add 12 B',
          ], { glyph: 'braces' }),
        },
        links: {
          uw: link('udp', 'wire', ['udp', 'wire'], { label: 'lightweight' }),
          tw: link('tcp', 'wire', ['tcp', 'wire'], { label: 'stateful' }),
        },
        flows: [
          { route: ['uw'], kind: 'req', rate: 3.4 },
          { route: ['tw'], kind: 'res', rate: 2.6 },
        ],
      },
    },
    {
      short: 'Loss & ACK',
      chapter: 'problem',
      title: 'One dropped packet triggers duplicate ACKs and RTO stalls',
      body: [
        'Drop packet <code>#2</code> while <code>#3</code>, <code>#4</code> and <code>#5</code> arrive: the receiver keeps replying <b>ACK #2</b>. Three dup-ACKs trigger <b>Fast Retransmit</b> (~1 RTT); otherwise sender stalls for Linux’s <b>200 ms+ RTO</b> (retransmission timeout). Modern Linux (RACK-TLP) often recovers sooner.',
      ],
      callout: {
        kind: 'warn',
        text: 'Even with SACK, TCP cannot deliver #3–#5 to your app until #2 arrives.',
      },
      metrics: { connect: 30, p95: 235, errors: 0, throughput: 3100 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'sender', tags: [{ text: 'resend #2', tone: 'amber' }] }),
          r: block(-2, 0, { s: 3.6, h: 40, color: 'orange', glyph: 'alert', label: ['Lossy Hop', 'drop #2'], heat: 0.75, cpu: 0.85, tags: [{ text: '1% loss', tone: 'red' }] }),
          s: block(10, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'inbox', label: ['Receiver', 'holds #3, #4'], cpu: 0.4, tags: [{ text: 'app stalled', tone: 'red' }] }),
          q: queue(10, 9, 3, [-1, 0], { label: 'ooo buffer' }),
        },
        links: {
          cr: link('c', 'r', ['c', 'r'], { label: '#1..#4', fail: 0.25 }),
          rs: link('r', 's', ['r', 's'], { label: '3× dup ACK #2', heads: 'both' }),
          sq: link('s', 'q', ['s', 'q'], { style: 'dashed' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'slow', rate: 2.2, bounce: true, tag: 'ACK' },
          { route: ['cr'], kind: 'poison', rate: 0.9, tag: 'DROP' },
        ],
      },
    },
    {
      short: 'Sliding win',
      chapter: 'technique',
      title: 'Flow control pipelines packets without overflowing RAM',
      body: [
        'TCP pipelines up to <code>min(cwnd, rwnd)</code> bytes in flight using a <b>sliding window</b>.',
        'Every ACK advertises free socket buffer (<b><code>rwnd</code></b>) so fast servers never flood slow clients.',
      ],
      changes: ['+ Pipelined in-flight window', '+ rwnd receiver backpressure'],
      metrics: { connect: 30, p95: 55, errors: 0, throughput: 24000 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'sender', tags: [{ text: 'in-flight: 8', tone: 'green' }] }),
          q: queue(-2, 0, 5, [1, 0], { label: 'sliding window' }),
          s: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'server', label: ['Receiver', 'rwnd = 64 KB'], cpu: 0.45, tags: [{ text: 'zero drops', tone: 'green' }] }),
          buf: db(10, -9, { r: 1.7, h: 32, glyph: 'layers', label: 'recv buf' }),
        },
        links: {
          cq: link('c', 'q', ['c', 'q'], { label: 'blast window' }),
          qs: link('q', 's', ['q', 's'], { label: 'ACK + rwnd', heads: 'both' }),
          sb: link('s', 'buf', ['s', 'buf'], { style: 'dashed', label: 'app read()' }),
        },
        flows: [
          { route: ['cq', 'qs'], kind: 'res', rate: 5.0 },
          { route: ['qs'], kind: 'ping', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'BDP pipe',
      chapter: 'insight',
      title: 'Bandwidth-delay product sets the minimum window size',
      body: [
        'Filling <b>100 Mbps × 100 ms RTT</b> requires <code>BDP = 1.25 MB</code> in flight.',
        'Legacy 16-bit windows capped at <b>64 KB</b> (~5 Mbps). <b>Window Scaling (RFC 7323)</b> lifts it to 1 GB for full fiber speed.',
      ],
      metrics: { connect: 100, p95: 105, errors: 0, throughput: 95000 },
      scene: {
        entities: {
          z: zone(-15, 15, -6, 6, '100 ms TRANSOCEANIC PIPE · BDP = 1.25 MB'),
          us: block(-11, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'server', label: ['US-East', 'wscale=7'], cpu: 0.35 }),
          eu: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'server', label: ['EU-West', 'rwnd=2 MB'], cpu: 0.35 }),
          card: panel({ x: 0, y: 8, z: 0, dx: 0, dy: 8 }, 'Pipe Math (BDP)', [
            '100 Mbps × 100 ms RTT = 1.25 MB in flight',
            '! 64 KB cap → max 5.2 Mbps (5% util)',
            '= wscale (2 MB win) → 95 Mbps (full!)',
          ], { glyph: 'scale' }),
        },
        links: {
          pipe: link('us', 'eu', ['us', 'eu'], { label: '1.25 MB continuously in flight', heads: 'both' }),
        },
        flows: [
          { route: ['pipe'], kind: 'res', rate: 6.2 },
          { route: ['pipe'], kind: 'ping', rate: 1.6, bounce: true },
        ],
      },
    },
    {
      short: 'CUBIC',
      chapter: 'technique',
      title: 'Loss-based congestion control ramps up until a drop happens',
      body: [
        '<code>cwnd</code> protects the shared network. Linux’s <b>CUBIC</b> doubles every RTT in <b>Slow Start</b>, climbs a cubic curve to <code>W_max</code>, then cuts <code>cwnd × 0.7</code> on packet drop — the classic sawtooth.',
      ],
      metrics: { connect: 30, p95: 88, errors: 0, throughput: 52000 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'CUBIC sender', tags: [{ text: 'sawtooth cwnd', tone: 'amber' }] }),
          r: block(-1, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'gauge', label: ['Bottleneck', 'fills queue'], heat: 0.65, cpu: 0.8 }),
          s: block(11, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'server', label: ['Origin', 'ACK stream'], cpu: 0.4 }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -20 }, 'CUBIC Phases', [
            '1  Slow Start: double cwnd every RTT',
            '2  Congestion Avoid: climb to W_max',
            '! 3  Packet drop: cut cwnd × 0.7',
          ], { glyph: 'chartLine' }),
        },
        links: {
          cr: link('c', 'r', ['c', 'r'], { label: 'ramp → drop' }),
          rs: link('r', 's', ['r', 's'], { label: 'ACK feedback', heads: 'both' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'slow', rate: 3.4 },
          { route: ['cr'], kind: 'poison', rate: 0.6 },
        ],
      },
    },
    {
      short: 'BBR',
      chapter: 'solution',
      title: 'BBR probes bandwidth and min RTT without filling queues',
      body: [
        'Packet loss fools CUBIC on noisy Wi-Fi/5G. Google’s <b>BBR</b> measures <b>bottleneck bandwidth</b> and <b>min RTT</b>, pacing packets smoothly without filling router queues.',
      ],
      changes: ['~ Loss-based CUBIC → Model-based BBR pacing'],
      metrics: { connect: 30, p95: 34, errors: 0, throughput: 88000 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'BBR sender', tags: [{ text: 'paced at BtlBw', tone: 'green' }] }),
          r: block(-1, 0, { s: 4.0, h: 44, color: 'green', glyph: 'activity', label: ['Bottleneck', 'empty queue'], heat: 0.1, cpu: 0.45, tags: [{ text: 'min RTT', tone: 'green' }] }),
          s: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['Receiver', 'smooth flow'], cpu: 0.4 }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -20 }, 'CUBIC vs BBR', [
            'CUBIC   waits for drop (fills buffer)',
            '= BBR     tracks BtlBw × RTprop',
            '# tolerates some random loss',
          ], { glyph: 'trendingUp' }),
        },
        links: {
          cr: link('c', 'r', ['c', 'r'], { label: 'paced rate' }),
          rs: link('r', 's', ['r', 's'], { label: 'smooth pipe', heads: 'both' }),
        },
        flows: [
          { route: ['cr', 'rs'], kind: 'res', rate: 5.4 },
        ],
      },
    },
    {
      short: 'Bufferbloat',
      chapter: 'problem',
      title: 'Oversized router buffers turn 20 ms links into 450 ms lag',
      body: [
        'Loss-based TCP packs oversized router buffers solid before dropping a packet — trapping SSH and game packets behind bulk uploads (<b>bufferbloat</b>).',
        'Fix with <code>fq_codel</code>/<code>CAKE</code> smart queues and BBR pacing.',
      ],
      metrics: { connect: 30, p95: 460, errors: 0, throughput: 44000 },
      scene: {
        entities: {
          bulk: block(-12, -5, { s: 3.4, h: 36, color: 'orange', glyph: 'arrowRight', label: ['4K Upload', 'bulk TCP'] }),
          ssh: device(-12, 5, { label: 'SSH / Game' }),
          q: queue(-1, 0, 7, [1, 0], { label: 'bloated 50 MB buffer' }),
          wan: block(11, 0, { s: 4.0, h: 44, color: 'orange', glyph: 'hourglass', label: ['Home Router', '+440 ms lag'], heat: 0.9, cpu: 0.95, tags: [{ text: 'bufferbloat', tone: 'red' }] }),
        },
        links: {
          bq: link('bulk', 'q', ['bulk', 'q']),
          sq: link('ssh', 'q', ['ssh', 'q'], { label: 'stuck behind!' }),
          qw: link('q', 'wan', ['q', 'wan']),
        },
        flows: [
          { route: ['bq', 'qw'], kind: 'heavy', rate: 4.5 },
          { route: ['sq', 'qw'], kind: 'slow', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Teardown',
      chapter: 'technique',
      title: '4-way FIN close and why TIME_WAIT lingers for 2×MSL',
      body: [
        'Closing TCP uses 4 packets (<code>FIN/ACK</code> each way). The active closer lingers in <b><code>TIME_WAIT</code></b> (<code>2×MSL</code>, ~60 s) so stray packets never corrupt a reused 4-tuple.',
        'Use <b>Keep-Alive connection pools</b> to avoid exhausting ephemeral ports.',
      ],
      callout: {
        kind: 'tip',
        text: 'Seeing 30k sockets in <code>TIME_WAIT</code>? Reuse persistent connections instead of dialing per request.',
      },
      metrics: { connect: 30, p95: 48, errors: 0, throughput: 15000 },
      scene: {
        entities: {
          c: block(-11, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'timer', label: ['Active Closer', 'TIME_WAIT 60s'], tags: [{ text: 'port held', tone: 'amber' }] }),
          s: block(10, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'server', label: ['Server', 'CLOSED'], cpu: 0.2 }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -18 }, 'Why TIME_WAIT Exists', [
            '1  Ensure final ACK arrived safely',
            '2  Drain delayed duplicate segments',
            '! Bug: 1000 req/s w/o pooling → EADDRNOTAVAIL',
            '= Fix: HTTP keep-alive & conn pools',
          ], { glyph: 'clock' }),
        },
        links: {
          cs: link('c', 's', ['c', 's'], { label: 'FIN / ACK / FIN / ACK', heads: 'both', style: 'dashed' }),
        },
        flows: [
          { route: ['cs'], kind: 'ping', rate: 1.8, bounce: true },
        ],
      },
    },
    {
      short: 'SYN flood',
      chapter: 'problem',
      title: 'SYN cookies defeat half-open backlog exhaustion',
      body: [
        'Spoofed <code>SYN</code> floods exhaust the half-open queue. <b>SYN cookies</b> encode MSS and a secret hash into the <code>SYN-ACK</code> sequence number — allocating state <i>only</i> when the valid final <code>ACK</code> returns.',
      ],
      metrics: { connect: 32, p95: 50, errors: 0, throughput: 45000 },
      scene: {
        entities: {
          bots: crowd(-16, -9, 2, 10, 8, 'spoofed SYN flood'),
          users: crowd(-16, -9, -10, -2, 4, 'real clients'),
          fw: block(-1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'shield', label: ['SYN Cookie', 'stateless hash'], cpu: 0.35, tags: [{ text: '0 RAM per SYN', tone: 'green' }] }),
          srv: block(12, 0, { s: 4.2, h: 46, color: 'green', glyph: 'server', label: ['App Server', '100% healthy'], cpu: 0.28 }),
        },
        links: {
          bf: link('bots', 'fw', ['bots', 'fw'], { label: 'fake SYN', fail: 0.8 }),
          uf: link('users', 'fw', ['users', 'fw'], { label: 'SYN + valid ACK', heads: 'both' }),
          fs: link('fw', 'srv', ['fw', 'srv'], { label: 'verified TCP' }),
        },
        flows: [
          { route: ['bf'], kind: 'poison', rate: 5.0 },
          { route: ['uf', 'fs'], kind: 'res', rate: 2.2 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Choosing between TCP, UDP, and QUIC',
      body: [
        '<table class="compare"><thead><tr><th>Dimension</th><th>TCP</th><th>UDP</th></tr></thead><tbody>'
        + '<tr><td>Handshake</td><td>1 RTT (3-way SYN/ACK)</td><td>0 RTT (connectionless)</td></tr>'
        + '<tr><td>Header size</td><td>20–60 bytes</td><td>8 bytes</td></tr>'
        + '<tr><td>Order & retry</td><td>Guaranteed byte stream</td><td>Best effort (app decides)</td></tr>'
        + '<tr><td>Congestion ctrl</td><td>CUBIC / BBR in kernel</td><td>None (built by app, e.g. QUIC)</td></tr>'
        + '<tr><td>Sweet spot</td><td>HTTP/1.1–2, SQL, payments, SSH</td><td>WebRTC, DNS, games, HTTP/3 QUIC</td></tr>'
        + '</tbody></table>',
        '<b>Rule:</b> Default to <b>TCP</b> (or <b>HTTP/3 QUIC</b> at edge). Use raw <b>UDP</b> only when late data is worse than lost data.',
      ],
      metrics: { connect: 15, p95: 28, errors: 0, throughput: 88000 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'client' }),
          tcp: block(2, -6, { s: 3.8, h: 40, color: 'blue', glyph: 'lock', label: ['TCP', 'SQL · Pay · SSH'], tags: [{ text: 'exact order', tone: 'paper' }] }),
          udp: block(2, 6, { s: 3.8, h: 40, color: 'purple', glyph: 'video', label: ['UDP', 'DNS · WebRTC'], tags: [{ text: '0 handshake', tone: 'green' }] }),
          quic: block(13, 0, { s: 4.0, h: 44, color: 'green', glyph: 'zap', label: ['QUIC / H3', 'best of both'], tags: [{ text: 'reliable UDP', tone: 'green' }] }),
        },
        links: {
          ct: link('c', 'tcp', ['c', 'tcp']),
          cu: link('c', 'udp', ['c', 'udp']),
          uq: link('udp', 'quic', ['udp', 'quic'], { label: 'adds reliability' }),
        },
        flows: [
          { route: ['ct'], kind: 'res', rate: 2.6 },
          { route: ['cu', 'uq'], kind: 'req', rate: 3.2 },
        ],
      },
    },
  ],
);

const netHttpEvolution = makeLesson(
  'net-http-evolution',
  'HTTP/1.1 → HTTP/2 → HTTP/3',
  'How web protocols killed head-of-line blocking — HTTP/1.1 sockets, HTTP/2 binary frames & HPACK, and HTTP/3 QUIC over UDP.',
  6, 'intermediate', ['p95', 'connect', 'errors', 'throughput'],
  [['slow', 'HoL blocked'], ['res', 'multiplexed'], ['ping', 'handshake'], ['req', 'stream frame']],
  [
    { text: 'HTTP/1.1 serializes requests and causes app-level HoL blocking', step: 0 },
    { text: 'HTTP/2 multiplexes streams; HTTP/3 moves to UDP QUIC', step: 1 },
    { text: 'HPACK compresses repeated text headers by 80–90%', step: 6 },
    { text: 'One dropped TCP packet freezes all H2 streams, not H3', step: 8 },
    { text: 'QUIC merges handshakes (1/0-RTT) and migrates across Wi-Fi/5G', step: 10 },
  ],
  [
    {
      short: 'HTTP/1.1',
      chapter: 'problem',
      title: 'One slow request stalls everything behind it',
      body: [
        'HTTP/1.1 allows only <b>one active request per TCP socket</b>. Even when the server already has <code>logo.svg</code> ready in RAM, one slow 400 ms API call stalls every CSS, font, and image queued behind it — <b>application-layer head-of-line (HoL) blocking</b>.',
      ],
      metrics: { p95: 420, connect: 90, errors: 0, throughput: 1200 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'browser', tags: [{ text: '1 req / socket', tone: 'red' }] }),
          q: queue(-2, 0, 5, [1, 0], { label: 'HoL stall queue' }),
          s: block(10, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'globe', label: ['HTTP/1.1', 'serialized'], heat: 0.7, cpu: 0.55, tags: [{ text: 'HoL blocked', tone: 'red' }] }),
        },
        links: {
          bq: link('b', 'q', ['b', 'q'], { label: 'JS · CSS · img' }),
          qs: link('q', 's', ['q', 's'], { label: '1 at a time' }),
        },
        flows: [
          { route: ['bq', 'qs'], kind: 'slow', rate: 1.8 },
        ],
      },
    },
    {
      short: 'H2 & H3',
      chapter: 'solution',
      title: 'Multiplex streams — then fix TCP blocking with QUIC',
      body: [
        '<b>HTTP/2</b> broke the single-lane limit by multiplexing concurrent binary streams over one TCP socket with HPACK header compression.',
        '<b>HTTP/3 (QUIC)</b> runs over <b>UDP</b> instead: losing one packet pauses only <i>that single stream</i>, and the transport + TLS 1.3 handshakes merge into a <b>1-RTT handshake</b> (<b>0-RTT</b> warm resume).',
      ],
      changes: ['+ Binary multiplexing (H2)', '+ Per-stream QUIC recovery over UDP (H3)'],
      metrics: { p95: 88, connect: 15, errors: 0, throughput: 18500 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'browser', tags: [{ text: '100 streams', tone: 'green' }] }),
          h2: block(2, -5, { s: 3.8, h: 38, color: 'blue', glyph: 'layers', label: ['HTTP/2', 'TCP mux + HPACK'], cpu: 0.3 }),
          h3: block(2, 5, { s: 4.2, h: 46, color: 'green', glyph: 'zap', label: ['HTTP/3 QUIC', 'UDP mux · 0-RTT'], cpu: 0.25, tags: [{ text: 'no HoL block', tone: 'green' }] }),
          app: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'server', label: ['Edge PoP', 'sub-100 ms'], cpu: 0.3 }),
          muxSeq: panel({ x: 0, y: 0, z: 0, dx: -165, dy: -265 }, 'H1 vs H2 vs H3 Multiplexing', [], {
            icon: 'layers',
            chart: 'seq',
            actors: ['Client', 'H2 (TCP)', 'H3 (QUIC)'],
            messages: [
              { from: 0, to: 1, label: 'S1+S2 mux', tone: 'blue' },
              { from: 1, to: 0, label: 'drop → ALL pause', tone: 'red', dashed: true },
              { from: 0, to: 2, label: 'S1+S2 UDP', tone: 'green' },
              { from: 2, to: 0, label: 'S2 flows free ✓', tone: 'green' },
            ],
          }),
        },
        links: {
          bh2: link('b', 'h2', ['b', 'h2'], { heads: 'both' }),
          bh3: link('b', 'h3', ['b', 'h3'], { heads: 'both', label: '0/1-RTT' }),
          h2a: link('h2', 'app', ['h2', 'app']),
          h3a: link('h3', 'app', ['h3', 'app']),
        },
        flows: [
          { route: ['bh2', 'h2a'], kind: 'req', rate: 3.0, tag: 'ACK' },
          { route: ['bh3', 'h3a'], kind: 'res', rate: 4.8, bounce: true, tag: 'TLS' },
        ],
      },
    },
    {
      short: '6 conns',
      chapter: 'problem',
      title: 'Browsers worked around HoL with 6 TCP sockets per origin',
      body: [
        'Browsers worked around HoL blocking by opening <b>6 parallel TCP sockets per origin</b> — multiplying handshakes, TLS setups, and slow-start ramps. Engineers even invented domain sharding (<code>cdn1/cdn2</code>) and giant JS bundles to dodge HTTP/1.1’s socket cap.',
      ],
      metrics: { p95: 340, connect: 180, errors: 0, throughput: 3600 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'browser', tags: [{ text: '6× sockets', tone: 'amber' }] }),
          s1: block(-1, -9, { s: 3.2, h: 30, color: 'orange', glyph: 'network', label: ['TCP #1–2', 'JS / CSS'] }),
          s2: block(-1, 0, { s: 3.2, h: 30, color: 'orange', glyph: 'network', label: ['TCP #3–4', 'images'] }),
          s3: block(-1, 9, { s: 3.2, h: 30, color: 'orange', glyph: 'network', label: ['TCP #5–6', 'API calls'] }),
          srv: block(12, 0, { s: 4.2, h: 48, color: 'orange', glyph: 'server', label: ['Origin', '6× TLS cost'], heat: 0.55, cpu: 0.72 }),
        },
        links: {
          a1: link('b', 's1', ['b', 's1']), a2: link('b', 's2', ['b', 's2']), a3: link('b', 's3', ['b', 's3']),
          b1: link('s1', 'srv', ['s1', 'srv']), b2: link('s2', 'srv', ['s2', 'srv']), b3: link('s3', 'srv', ['s3', 'srv']),
        },
        flows: [
          { route: ['a1', 'b1'], kind: 'slow', rate: 1.8 },
          { route: ['a2', 'b2'], kind: 'slow', rate: 1.8 },
          { route: ['a3', 'b3'], kind: 'ping', rate: 1.5 },
        ],
      },
    },
    {
      short: 'Text headers',
      chapter: 'problem',
      title: 'Repeating 800-byte ASCII headers on every tiny request',
      body: [
        '100 asset requests repeat ~800 B of plain-text headers and cookies — <b>80 KB wasted</b>.',
        'Whitespace/<code>CRLF</code> parsing also enables request-smuggling bugs (<code>Content-Length</code> vs <code>Transfer-Encoding</code>).',
      ],
      metrics: { p95: 310, connect: 90, errors: 0, throughput: 4200 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'mobile client', tags: [{ text: '800 B × 100', tone: 'red' }] }),
          wire: block(-1, 0, { s: 4.0, h: 42, color: 'orange', glyph: 'mail', label: ['Plain ASCII', 'no compression'], heat: 0.6, cpu: 0.6 }),
          srv: block(11, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'server', label: ['Parser', 'CRLF risk'], cpu: 0.5 }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -18 }, 'Every HTTP/1.1 GET Repeats:', [
            '! User-Agent: Mozilla/5.0 ... (120 B)',
            '! Cookie: session=eyJhbG...   (480 B)',
            '! Accept / sec-ch-ua / etc.   (200 B)',
            '# Total: ~800 B overhead per asset!',
          ], { glyph: 'file' }),
        },
        links: {
          bw: link('b', 'wire', ['b', 'wire'], { label: 'redundant text' }),
          ws: link('wire', 'srv', ['wire', 'srv']),
        },
        flows: [
          { route: ['bw', 'ws'], kind: 'heavy', rate: 3.0 },
        ],
      },
    },
    {
      short: 'Binary framing',
      chapter: 'technique',
      title: 'HTTP/2 splits messages into tagged binary frames',
      body: [
        'HTTP/2 adds a binary framing layer between HTTP and TCP. Requests split into tagged 9-byte-header frames (<code>HEADERS</code>, <code>DATA</code>, <code>WINDOW_UPDATE</code>, <code>RST_STREAM</code>) carrying a 31-bit <b>Stream ID</b> — allowing receivers to reassemble streams independently and ending text-delimiter parsing bugs.',
      ],
      metrics: { p95: 145, connect: 60, errors: 0, throughput: 9500 },
      scene: {
        entities: {
          app: block(-12, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'code', label: ['HTTP Semantics', 'GET / POST'], cpu: 0.25 }),
          mux: block(0, 0, { s: 4.4, h: 48, color: 'blue', glyph: 'boxes', label: ['Binary Framer', 'Stream IDs'], cpu: 0.35, tags: [{ text: '9 B frame hdr', tone: 'paper' }] }),
          srv: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'server', label: ['Reassembler', 'by Stream ID'], cpu: 0.3 }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -16 }, 'Wire Frame Interleaving', [
            '[ID=1 HEADERS] [ID=3 HEADERS]',
            '[ID=3 DATA   ] [ID=1 DATA   ]',
            '= [ID=5 DATA   ]  # tiny req jumps ahead!',
          ], { glyph: 'layers' }),
        },
        links: {
          am: link('app', 'mux', ['app', 'mux'], { label: 'requests' }),
          ms: link('mux', 'srv', ['mux', 'srv'], { label: 'interleaved frames', heads: 'both' }),
        },
        flows: [
          { route: ['am', 'ms'], kind: 'req', rate: 3.8 },
          { route: ['ms'], kind: 'res', rate: 3.8, bounce: true },
        ],
      },
    },
    {
      short: 'Multiplexing',
      chapter: 'solution',
      title: 'Dozens of concurrent streams share one warm TCP pipe',
      body: [
        'One TCP socket now carries <b>100+ interleaved streams</b>: tiny JSON finishes while a 5 MB image downloads alongside it, sharing one TLS handshake and one warm congestion window.',
      ],
      metrics: { p95: 112, connect: 60, errors: 0, throughput: 14500 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'browser', tags: [{ text: '1 TCP socket', tone: 'green' }] }),
          pipe: block(-1, 0, { s: 4.4, h: 46, color: 'green', glyph: 'waypoints', label: ['Single H2 Pipe', '100 streams'], cpu: 0.3, tags: [{ text: 'warm cwnd', tone: 'green' }] }),
          api: block(12, -6, { s: 3.4, h: 36, color: 'green', glyph: 'braces', label: ['Stream #1', 'JSON 18 ms'] }),
          img: block(12, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'file', label: ['Stream #3', 'Image 5 MB'] }),
        },
        links: {
          bp: link('b', 'pipe', ['b', 'pipe'], { heads: 'both', label: '1× TLS' }),
          pa: link('pipe', 'api', ['pipe', 'api']),
          pi: link('pipe', 'img', ['pipe', 'img']),
        },
        flows: [
          { route: ['bp', 'pa'], kind: 'res', rate: 4.2 },
          { route: ['bp', 'pi'], kind: 'req', rate: 2.8 },
        ],
      },
    },
    {
      short: 'HPACK',
      chapter: 'technique',
      title: 'Static + dynamic header tables shrink headers by 85%',
      body: [
        '<b>HPACK</b> replaces repeated header names and cookies with integer indices into a 61-entry <b>static table</b> and per-connection <b>dynamic table</b>, compressing fresh strings via static Huffman coding. On request #2, an 800-byte header block shrinks to <b>~20 bytes</b>.',
      ],
      metrics: { p95: 98, connect: 60, errors: 0, throughput: 16200 },
      scene: {
        entities: {
          raw: block(-12, 0, { s: 3.8, h: 42, color: 'orange', glyph: 'file', label: ['Req #2 Headers', '800 bytes'], tags: [{ text: 'raw', tone: 'amber' }] }),
          enc: block(0, 0, { s: 4.2, h: 44, color: 'purple', glyph: 'sparkles', label: ['HPACK Encoder', 'index + Huffman'], cpu: 0.22, tags: [{ text: '-85% size', tone: 'green' }] }),
          tbl: db(0, 9, { r: 1.7, h: 30, glyph: 'book', label: 'dyn table' }),
          srv: block(12, 0, { s: 3.8, h: 42, color: 'green', glyph: 'check', label: ['HPACK Decoder', '20 bytes!'], cpu: 0.18 }),
        },
        links: {
          re: link('raw', 'enc', ['raw', 'enc'], { label: '800 B' }),
          et: link('enc', 'tbl', ['enc', 'tbl'], { heads: 'both', style: 'dashed' }),
          es: link('enc', 'srv', ['enc', 'srv'], { label: 'index #62' }),
        },
        flows: [
          { route: ['re'], kind: 'heavy', rate: 2.0 },
          { route: ['es'], kind: 'res', rate: 4.6 },
        ],
      },
    },
    {
      short: 'TCP HoL bug',
      chapter: 'problem',
      title: 'One dropped TCP packet freezes EVERY HTTP/2 stream',
      body: [
        'All 100 H2 streams share one ordered TCP byte stream — one dropped packet freezes <b>every stream</b> until retransmit (<b>TCP HoL blocking</b>).',
        'At <b>2% packet loss</b>, H2 can trail 6 separate HTTP/1.1 sockets!',
      ],
      callout: {
        kind: 'warn',
        text: 'TCP cannot tell HTML Stream #1 apart from analytics Stream #7.',
      },
      metrics: { p95: 380, connect: 60, errors: 1, throughput: 3800 },
      scene: {
        entities: {
          b: device(-13, 0, { label: '4G / Wi-Fi', tags: [{ text: '2% pkt loss', tone: 'red' }] }),
          drop: block(-1, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'ban', label: ['TCP Kernel', 'waits for pkt #9'], heat: 0.85, cpu: 0.9, tags: [{ text: 'ALL frozen', tone: 'red' }] }),
          s1: block(12, -9, { s: 3.3, h: 34, color: 'orange', glyph: 'pause', label: ['Stream #1', 'BLOCKED'] }),
          s2: block(12, 0, { s: 3.3, h: 34, color: 'orange', glyph: 'pause', label: ['Stream #3', 'BLOCKED'] }),
          s3: block(12, 9, { s: 3.3, h: 34, color: 'orange', glyph: 'pause', label: ['Stream #7', 'lost pkt #9'] }),
        },
        links: {
          bd: link('b', 'drop', ['b', 'drop'], { fail: 0.35 }),
          d1: link('drop', 's1', ['drop', 's1'], { style: 'dashed' }),
          d2: link('drop', 's2', ['drop', 's2'], { style: 'dashed' }),
          d3: link('drop', 's3', ['drop', 's3'], { style: 'dashed' }),
        },
        flows: [
          { route: ['bd'], kind: 'poison', rate: 2.2 },
          { route: ['d1'], kind: 'slow', rate: 0.6 },
        ],
      },
    },
    {
      short: 'QUIC over UDP',
      chapter: 'solution',
      title: 'HTTP/3 isolates packet loss to the single affected stream',
      body: [
        '<b>QUIC</b> moves multiplexing, flow control, reliability, and TLS 1.3 into user space on top of <b>UDP</b>. Each stream tracks its own sequence numbers, so losing packet #9 stalls only Stream #7 while Streams #1 and #3 keep rendering.',
        'Header compression switches to <b>QPACK</b> to avoid cross-stream blocking on out-of-order packets.',
      ],
      changes: ['~ TCP transport → QUIC over UDP', '+ Per-stream recovery + QPACK'],
      metrics: { p95: 94, connect: 30, errors: 0, throughput: 19800 },
      scene: {
        entities: {
          b: device(-13, 0, { label: '4G / Wi-Fi', tags: [{ text: '2% pkt loss', tone: 'amber' }] }),
          q: block(-1, 0, { s: 4.4, h: 48, color: 'green', glyph: 'zap', label: ['QUIC Engine', 'independent mux'], cpu: 0.3, tags: [{ text: 'UDP + QPACK', tone: 'green' }] }),
          s1: block(12, -9, { s: 3.3, h: 34, color: 'green', glyph: 'check', label: ['Stream #1', 'flows free!'] }),
          s2: block(12, 0, { s: 3.3, h: 34, color: 'green', glyph: 'check', label: ['Stream #3', 'flows free!'] }),
          s3: block(12, 9, { s: 3.3, h: 34, color: 'yellow', glyph: 'refresh', label: ['Stream #7', 'retries alone'] }),
        },
        links: {
          bq: link('b', 'q', ['b', 'q'], { heads: 'both' }),
          q1: link('q', 's1', ['q', 's1']),
          q2: link('q', 's2', ['q', 's2']),
          q3: link('q', 's3', ['q', 's3'], { style: 'dashed', fail: 0.3 }),
        },
        flows: [
          { route: ['bq', 'q1'], kind: 'res', rate: 3.8 },
          { route: ['bq', 'q2'], kind: 'res', rate: 3.8 },
          { route: ['bq', 'q3'], kind: 'slow', rate: 1.0 },
        ],
      },
    },
    {
      short: '0-RTT resume',
      chapter: 'technique',
      title: 'Merged TLS 1.3 cuts setup to 1 RTT cold — 0 RTT warm',
      body: [
        'TCP + TLS 1.3 burns <b>2 RTTs</b> sequentially before HTTP leaves. QUIC folds both handshakes into <b>1 RTT cold</b> — and sends encrypted early data in packet #1 (<b>0-RTT</b>) when returning with a cached session ticket.',
        'Because 0-RTT packets can be replayed by attackers, enable them <i>only</i> for idempotent <code>GET</code> requests.',
      ],
      metrics: { p95: 76, connect: 0, errors: 0, throughput: 21000 },
      scene: {
        entities: {
          b: device(-13, 0, { label: 'repeat visitor', tags: [{ text: 'ticket cached', tone: 'green' }] }),
          e: block(10, 0, { s: 4.4, h: 48, color: 'green', glyph: 'rocket', label: ['H3 Edge', '0-RTT early data'], cpu: 0.25, tags: [{ text: 'GET only!', tone: 'amber' }] }),
          card: panel({ x: 0, y: -8, z: 0, dx: -40, dy: -18 }, 'Handshake RTTs (before HTTP GET)', [
            '! TCP + TLS 1.2    3 RTTs',
            '  TCP + TLS 1.3    2 RTTs',
            '= QUIC cold        1 RTT',
            '= QUIC resume      0 RTT (replay-safe GET)',
          ], {
            icon: 'timer',
            chart: 'bars',
            bars: [
              { label: 'TCP + TLS 1.2', to: 0.96, tone: 'red', note: '3 RTT' },
              { label: 'TCP + TLS 1.3', to: 0.64, tone: 'amber', note: '2 RTT' },
              { label: 'QUIC cold', to: 0.32, tone: 'blue', note: '1 RTT' },
              { label: 'QUIC resume', to: 0.06, tone: 'green', bold: true, note: '0 RTT' },
            ],
          }),
        },
        links: {
          be: link('b', 'e', ['b', 'e'], { heads: 'both', label: 'ClientHello + GET in pkt #1' }),
        },
        flows: [
          { route: ['be'], kind: 'res', rate: 5.2, bounce: true },
        ],
      },
    },
    {
      short: 'Conn migration',
      chapter: 'insight',
      title: 'QUIC Connection IDs survive Wi-Fi → 5G handoffs',
      body: [
        'Switching Wi-Fi → 5G changes your IP, breaking TCP’s 4-tuple socket.',
        'QUIC tracks connections with <b>Connection IDs (CIDs)</b> in place of addresses, migrating seamlessly with zero dropped streams.',
      ],
      metrics: { p95: 84, connect: 0, errors: 0, throughput: 20500 },
      scene: {
        entities: {
          wifi: block(-12, -5, { s: 3.3, h: 34, color: 'yellow', glyph: 'wifi', label: ['Home Wi-Fi', 'IP 1.2.3.4 (gone)'], tags: [{ text: 'left range', tone: 'gray' }] }),
          cell: block(-12, 5, { s: 3.5, h: 38, color: 'green', glyph: 'signal', label: ['5G Tower', 'IP 9.8.7.6'], tags: [{ text: 'same CID!', tone: 'green' }] }),
          edge: block(10, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['QUIC Server', 'CID 0x9f3a…'], cpu: 0.25, tags: [{ text: '0 drops', tone: 'green' }] }),
        },
        links: {
          we: link('wifi', 'edge', ['wifi', 'edge'], { style: 'off', label: 'old IP' }),
          ce: link('cell', 'edge', ['cell', 'edge'], { heads: 'both', label: 'CID 0x9f3a seamless!' }),
        },
        flows: [
          { route: ['ce'], kind: 'res', rate: 4.8, bounce: true },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'HTTP/1.1 vs HTTP/2 vs HTTP/3 at a glance',
      body: [
        '<table class="compare"><thead><tr><th>Feature</th><th>HTTP/1.1</th><th>HTTP/2</th><th>HTTP/3 (QUIC)</th></tr></thead><tbody>'
        + '<tr><td>Transport</td><td>TCP (6 conns/host)</td><td>TCP (1 conn)</td><td>UDP + QUIC (1 conn)</td></tr>'
        + '<tr><td>Multiplexing</td><td>No (app HoL)</td><td>Yes (TCP HoL!)</td><td>Yes (no HoL!)</td></tr>'
        + '<tr><td>Header comp.</td><td>None (ASCII)</td><td>HPACK</td><td>QPACK</td></tr>'
        + '<tr><td>Setup RTT</td><td>1–3 RTT</td><td>2–3 RTT</td><td>1 RTT (0-RTT resume)</td></tr>'
        + '<tr><td>IP migration</td><td>Drops socket</td><td>Drops socket</td><td>Seamless via CID</td></tr>'
        + '</tbody></table>',
        '<b>Production:</b> Terminate <b>HTTP/3</b> at the CDN edge (<code>Alt-Svc</code>); forward pooled <b>H2/H1</b> inside datacenter fiber.',
      ],
      metrics: { p95: 80, connect: 0, errors: 0, throughput: 21000 },
      scene: {
        entities: {
          u: crowd(-16, -9, -6, 6, 6, 'mobile & web'),
          cdn: block(0, 0, { s: 4.4, h: 48, color: 'green', glyph: 'zap', label: ['Edge / CDN', 'HTTP/3 QUIC'], cpu: 0.3, tags: [{ text: 'Alt-Svc: h3', tone: 'green' }] }),
          orig: block(12, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'server', label: ['Origin Fleet', 'H2 / pooled H1'], cpu: 0.35 }),
        },
        links: {
          uc: link('u', 'cdn', ['u', 'cdn'], { label: 'H3 over WAN', heads: 'both' }),
          co: link('cdn', 'orig', ['cdn', 'orig'], { label: 'H2 over fiber' }),
        },
        flows: [
          { route: ['uc'], kind: 'res', rate: 4.6 },
          { route: ['co'], kind: 'req', rate: 3.4 },
        ],
      },
    },
  ],
);

const netDnsTls = makeLesson(
  'net-dns-tls',
  'DNS Resolution & TLS 1.3',
  'Recursive DNS lookups, TTLs, DNSSEC/DoH, cert chains, TLS 1.3 1-RTT/0-RTT ECDHE, AES-GCM, and mTLS.',
  6, 'beginner', ['dns', 'connect', 'inTransit', 'errors'],
  [['ping', 'DNS / TLS'], ['res', 'verified OK'], ['slow', 'cache miss'], ['poison', 'MITM / attack']],
  [
    { text: 'Root → TLD → Authoritative DNS recursion and caching layers', step: 0 },
    { text: 'TTL balancing (failover speed vs query load) & negative caching', step: 4 },
    { text: 'DNSSEC signing & DoH/DoT encrypt lookup privacy', step: 5 },
    { text: 'Certificate trust chains defend against cafe-Wi-Fi MITM', step: 7 },
    { text: 'TLS 1.3 1-RTT/0-RTT ECDHE, AES-GCM & mTLS identity', step: 9 },
  ],
  [
    {
      short: 'DNS tree',
      chapter: 'setup',
      title: 'Root → .com TLD → Authoritative nameserver',
      body: [
        'On a cache miss, your recursive resolver (<code>1.1.1.1</code> / <code>8.8.8.8</code>) walks right-to-left: <b>Root (.)</b> (13 logical clusters) → <b><code>.com</code> TLD</b> → <b>Authoritative DNS</b>.',
        'The returned record is cached at the resolver for its <b>TTL</b> so the next million requests skip the hierarchy completely.',
      ],
      metrics: { dns: 42, connect: 30, inTransit: 'no', errors: 0 },
      scene: {
        entities: {
          res: block(-13, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'globe', label: ['Resolver', '1.1.1.1'], cpu: 0.25 }),
          root: block(-2, -6, { s: 3.4, h: 36, color: 'yellow', glyph: 'flag', label: ['Root (.)', 'knows .com'] }),
          tld: block(-2, 6, { s: 3.4, h: 36, color: 'yellow', glyph: 'search', label: ['.com TLD', 'knows acme'] }),
          auth: block(11, 0, { s: 4.0, h: 44, color: 'green', glyph: 'server', label: ['Auth DNS', 'A: 93.184…'], tags: [{ text: 'TTL 300s', tone: 'green' }] }),
        },
        links: {
          rr: link('res', 'root', ['res', 'root'], { heads: 'both', label: '1. .com?' }),
          rt: link('res', 'tld', ['res', 'tld'], { heads: 'both', label: '2. acme.com?' }),
          ta: link('res', 'auth', ['res', 'auth'], { heads: 'both', label: '3. api IP?' }),
        },
        flows: [
          { route: ['rr'], kind: 'ping', rate: 1.5, bounce: true },
          { route: ['rt'], kind: 'ping', rate: 1.5, bounce: true },
          { route: ['ta'], kind: 'res', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'OS cache',
      chapter: 'technique',
      title: 'Four cache layers short-circuit 99% of lookups',
      body: [
        'Every lookup checks 4 caches in order: <b>Browser DNS cache → OS stub / <code>/etc/hosts</code> → VPC / K8s CoreDNS → ISP resolver</b>.',
        'Steady-state DNS takes <b>0–2 ms</b> — watch Kubernetes <code>ndots:5</code> silently firing 5× wasted search queries per external hostname.',
      ],
      metrics: { dns: 2, connect: 30, inTransit: 'no', errors: 0 },
      scene: {
        entities: {
          app: device(-14, 0, { label: 'browser', tags: [{ text: '1. app cache', tone: 'green' }] }),
          os: block(-3, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'settings', label: ['OS Stub', '/etc/hosts'], cpu: 0.15 }),
          isp: block(9, 0, { s: 4.0, h: 42, color: 'green', glyph: 'layers', label: ['VPC / ISP', 'hot cache'], cpu: 0.25, tags: [{ text: '99% hit', tone: 'green' }] }),
          auth: block(9, -9, { s: 3.0, h: 30, color: 'slab', glyph: 'server', label: ['Auth DNS', 'rare miss'] }),
        },
        links: {
          ao: link('app', 'os', ['app', 'os'], { label: 'miss' }),
          oi: link('os', 'isp', ['os', 'isp'], { label: '2 ms hit', heads: 'both' }),
          ia: link('isp', 'auth', ['isp', 'auth'], { style: 'off', label: '1% miss' }),
        },
        flows: [
          { route: ['ao', 'oi'], kind: 'res', rate: 3.8, bounce: true },
        ],
      },
    },
    {
      short: 'Record types',
      chapter: 'insight',
      title: 'A, AAAA, CNAME chains, ALIAS, TXT & SRV records',
      body: [
        'Key records: <b><code>A/AAAA</code></b> (IPv4/6), <b><code>CNAME</code></b> (alias), <b><code>MX</code></b> (mail), <b><code>TXT</code></b> (SPF/DKIM), and <b><code>SRV</code></b> (service+port).',
        'Avoid long CNAME chains; at zone apex use flattened <b><code>ALIAS/ANAME</code></b>.',
      ],
      metrics: { dns: 18, connect: 30, inTransit: 'no', errors: 0 },
      scene: {
        entities: {
          q: device(-13, 0, { label: 'query' }),
          cn: block(-2, -4, { s: 3.6, h: 36, color: 'purple', glyph: 'gitBranch', label: ['CNAME', 'api → lb.aws'] }),
          a: block(10, -4, { s: 3.6, h: 36, color: 'green', glyph: 'hash', label: ['A / AAAA', 'IPv4 / IPv6'] }),
          txt: block(-2, 5, { s: 3.6, h: 36, color: 'blue', glyph: 'file', label: ['TXT / MX', 'SPF · mail'] }),
          card: panel({ x: 10, y: 5, z: 0, dx: 0, dy: 4 }, 'Common Records', [
            '= A / AAAA   name → IP address',
            '  CNAME      name → name (no apex)',
            '  ALIAS      flattened apex CNAME',
            '# TXT        SPF, DKIM, domain proof (ACME)',
            '# NS         who is authoritative',
          ], { glyph: 'listOrdered' }),
        },
        links: {
          qc: link('q', 'cn', ['q', 'cn']),
          ca: link('cn', 'a', ['cn', 'a'], { label: 'extra hop' }),
          qt: link('q', 'txt', ['q', 'txt'], { style: 'dashed' }),
        },
        flows: [
          { route: ['qc', 'ca'], kind: 'ping', rate: 2.2 },
          { route: ['qt'], kind: 'res', rate: 1.4 },
        ],
      },
    },
    {
      short: 'TTL & lag',
      chapter: 'tradeoff',
      title: 'High TTL saves queries; low TTL speeds failover',
      body: [
        '<b>TTL 86,400 s</b> slashes query load and hides brief DNS blips, but strands users on a dead IP for up to 24 h during a regional outage.',
        'Run normal records at <b>TTL 60–300 s</b>; lower to 30 s a day before planned migrations (note some ISPs ignore TTLs &lt;60 s).',
      ],
      metrics: { dns: 12, connect: 30, inTransit: 'no', errors: 1 },
      scene: {
        entities: {
          res: block(-12, 0, { s: 4.0, h: 42, color: 'yellow', glyph: 'clock', label: ['ISP Cache', 'stale 24 h!'], tags: [{ text: 'TTL 86400s', tone: 'red' }] }),
          dead: block(8, -6, { s: 3.8, h: 40, color: 'orange', glyph: 'skull', label: ['Old DC', 'DOWN'], heat: 0.9, cpu: 0, tags: [{ text: 'blackhole', tone: 'red' }] }),
          live: block(8, 6, { s: 3.8, h: 40, color: 'green', glyph: 'check', label: ['New DC', 'healthy'], cpu: 0.2 }),
        },
        links: {
          rd: link('res', 'dead', ['res', 'dead'], { label: 'cached old IP!', fail: 0.7 }),
          rl: link('res', 'live', ['res', 'live'], { style: 'dashed', label: 'TTL 60s finds it' }),
        },
        flows: [
          { route: ['rd'], kind: 'poison', rate: 3.0 },
          { route: ['rl'], kind: 'res', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Neg cache',
      chapter: 'problem',
      title: 'NXDOMAIN negative caching traps premature deploys',
      body: [
        'DNS caches <code>NXDOMAIN</code> (“doesn’t exist”) for the zone’s <b>SOA Minimum TTL</b> (15–60 min).',
        'Hitting a hostname before Terraform creates it leaves laptops failing even after the record goes live.',
      ],
      metrics: { dns: 4, connect: 0, inTransit: 'no', errors: 100 },
      scene: {
        entities: {
          dev: device(-13, 0, { label: 'dev laptop', tags: [{ text: 'NXDOMAIN', tone: 'red' }] }),
          res: block(-1, 0, { s: 4.2, h: 44, color: 'orange', glyph: 'ban', label: ['Resolver Cache', 'SOA min 1800s'], heat: 0.65, tags: [{ text: 'neg cached', tone: 'red' }] }),
          auth: block(12, 0, { s: 3.8, h: 40, color: 'green', glyph: 'check', label: ['Auth DNS', 'record NOW live'], cpu: 0.1 }),
        },
        links: {
          dr: link('dev', 'res', ['dev', 'res'], { label: 'cached miss!', heads: 'both' }),
          ra: link('res', 'auth', ['res', 'auth'], { style: 'off', label: 'never asked for 30m' }),
        },
        flows: [
          { route: ['dr'], kind: 'slow', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'DNSSEC & DoH',
      chapter: 'solution',
      title: 'DNSSEC signs answers; DoH hides your DNS lookups',
      body: [
        'UDP port 53 is plaintext — rogue Wi-Fi can sniff or poison replies.',
        '<b>DNSSEC</b> cryptographically signs answers; <b>DoH (:443) / DoT (:853)</b> wrap queries in TLS. The network still sees the IP address and usually the server name (SNI).',
      ],
      metrics: { dns: 18, connect: 30, inTransit: 'DoH (TLS)', errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'browser', tags: [{ text: 'DoH :443', tone: 'green' }] }),
          spy: block(-2, 7, { s: 3.2, h: 32, color: 'slab', glyph: 'eyeOff', label: ['ISP / Wi-Fi', 'sees IP + SNI'] }),
          res: block(-2, -4, { s: 4.0, h: 42, color: 'green', glyph: 'lock', label: ['1.1.1.1 DoH', 'TLS wrapped'], cpu: 0.25 }),
          auth: block(11, -4, { s: 4.0, h: 42, color: 'green', glyph: 'shield', label: ['DNSSEC Auth', 'RRSIG valid'], tags: [{ text: 'signed', tone: 'green' }] }),
        },
        links: {
          cr: link('c', 'res', ['c', 'res'], { heads: 'both', label: 'HTTPS :443' }),
          ra: link('res', 'auth', ['res', 'auth'], { heads: 'both', label: 'verify sig' }),
          rs: link('res', 'spy', ['res', 'spy'], { style: 'off', label: 'blocked' }),
        },
        flows: [
          { route: ['cr', 'ra'], kind: 'res', rate: 3.0, bounce: true },
        ],
      },
    },
    {
      short: 'MITM risk',
      chapter: 'problem',
      title: 'Plain HTTP exposes passwords and JWTs on every hop',
      body: [
        'Over plain HTTP, any of 10–20 intermediate routers can read cookies or inject code.',
        'TLS provides <b>confidentiality</b>, <b>integrity</b>, and <b>authentication</b>.',
      ],
      metrics: { dns: 0, connect: 30, inTransit: 'plaintext!', errors: 1 },
      scene: {
        entities: {
          u: device(-13, 0, { label: 'cafe laptop' }),
          mitm: block(-1, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'skull', label: ['Rogue Wi-Fi', 'reads + alters'], heat: 0.9, cpu: 0.85, tags: [{ text: 'MITM sniff', tone: 'red' }] }),
          bank: block(12, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'building', label: ['bank.com', 'HTTP :80'] }),
        },
        links: {
          um: link('u', 'mitm', ['u', 'mitm'], { label: 'Cookie + pass' }),
          mb: link('mitm', 'bank', ['mitm', 'bank'], { label: 'tampered req' }),
        },
        flows: [
          { route: ['um', 'mb'], kind: 'poison', rate: 3.4 },
        ],
      },
    },
    {
      short: 'Cert chain',
      chapter: 'technique',
      title: 'Certificate trust chains prove the server owns its domain',
      body: [
        'Servers present an X.509 <b>leaf cert</b> signed by an <b>Intermediate CA</b> → trusted <b>Root CA</b> in your OS store.',
        'Browsers verify signatures, expiry (200 days max now, 100 from March 2027, 47 from March 2029: automate renewal), and <b>SAN</b> hostname match.',
      ],
      metrics: { dns: 0, connect: 45, inTransit: 'verifying', errors: 0 },
      scene: {
        entities: {
          leaf: block(-12, 0, { s: 3.6, h: 38, color: 'blue', glyph: 'fileKey', label: ['Leaf Cert', 'api.acme.com'], tags: [{ text: 'SAN match', tone: 'green' }] }),
          inter: block(0, 0, { s: 3.8, h: 40, color: 'purple', glyph: 'idCard', label: ['Intermediate CA', 'Let’s Encrypt'] }),
          root: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'shield', label: ['Root CA', 'in OS store'], tags: [{ text: 'trusted', tone: 'green' }] }),
        },
        links: {
          li: link('leaf', 'inter', ['leaf', 'inter'], { label: 'signed by' }),
          ir: link('inter', 'root', ['inter', 'root'], { label: 'signed by' }),
        },
        flows: [
          { route: ['li', 'ir'], kind: 'ping', rate: 2.2 },
        ],
      },
    },
    {
      short: 'TLS 1.2 vs 1.3',
      chapter: 'solution',
      title: 'TLS 1.3 cuts handshakes to 1 RTT and enforces forward secrecy',
      body: [
        'TLS 1.2 spent <b>2 RTTs</b> negotiating ciphers and allowed static RSA (stealing the private key later decrypted past captures).',
        '<b>TLS 1.3</b> deletes weak ciphers, mandates ephemeral <b>ECDHE</b> (Perfect Forward Secrecy), and sends the client key share in <code>ClientHello</code> — completing in <b>1 RTT</b> (<b>0-RTT</b> warm resume).',
      ],
      changes: ['− Obsolete ciphers & static RSA', '+ Mandatory ECDHE PFS in 1 RTT'],
      metrics: { dns: 0, connect: 30, inTransit: 'yes (TLS 1.3)', errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'browser', tags: [{ text: 'ClientHello + key', tone: 'green' }] }),
          s: block(9, 0, { s: 4.4, h: 48, color: 'green', glyph: 'lock', label: ['TLS 1.3 Server', 'ECDHE + Cert'], cpu: 0.25, tags: [{ text: '1-RTT PFS', tone: 'green' }] }),
          card: panel({ x: 0, y: -8, z: 0, dx: -50, dy: -18 }, 'TLS 1.3 Handshake (1 RTT / 0-RTT)', [], {
            icon: 'key',
            chart: 'seq',
            actors: ['Client', 'Server'],
            messages: [
              { from: 0, to: 1, label: 'ClientHello + key_share', tone: 'blue' },
              { from: 1, to: 0, label: 'ServerHello + Cert + Fin', tone: 'amber' },
              { from: 0, to: 1, label: 'Finished + HTTP GET', tone: 'green' },
              { from: 0, to: 1, label: '0-RTT PSK (GET only)', tone: 'violet', dashed: true },
            ],
          }),
        },
        links: {
          cs: link('c', 's', ['c', 's'], { heads: 'both', label: 'X25519 ECDHE' }),
        },
        flows: [
          { route: ['cs'], kind: 'res', rate: 3.4, bounce: true, tag: 'TLS' },
        ],
      },
    },
    {
      short: 'AES-GCM',
      chapter: 'technique',
      title: 'Asymmetric crypto agrees on a key; symmetric AES moves bytes',
      body: [
        'Asymmetric crypto (ECDSA/ECDHE) is <b>1,000× slower</b> — used only to authenticate and derive a session key.',
        'Bulk HTTP flows through hardware-accelerated <b>AES-256-GCM</b> or <b>ChaCha20-Poly1305</b> at 10+ Gbps.',
      ],
      metrics: { dns: 0, connect: 30, inTransit: 'yes (AES-GCM)', errors: 0 },
      scene: {
        entities: {
          asym: block(-11, -5, { s: 3.8, h: 38, color: 'purple', glyph: 'key', label: ['ECDHE / ECDSA', 'handshake only'], tags: [{ text: '1000× slower', tone: 'amber' }] }),
          sym: block(-11, 5, { s: 4.0, h: 42, color: 'green', glyph: 'zap', label: ['AES-256-GCM', 'bulk payload'], tags: [{ text: 'AES-NI line rate', tone: 'green' }] }),
          pipe: block(10, 0, { s: 4.4, h: 48, color: 'green', glyph: 'shield', label: ['Encrypted Wire', 'AEAD auth+enc'], cpu: 0.2 }),
        },
        links: {
          ap: link('asym', 'pipe', ['asym', 'pipe'], { style: 'dashed', label: 'session key' }),
          sp: link('sym', 'pipe', ['sym', 'pipe'], { label: '10+ Gbps HTTP' }),
        },
        flows: [
          { route: ['ap'], kind: 'ping', rate: 1.0 },
          { route: ['sp'], kind: 'res', rate: 5.0 },
        ],
      },
    },
    {
      short: '0-RTT & mTLS',
      chapter: 'insight',
      title: 'OCSP stapling, 0-RTT tickets & mutual TLS (mTLS)',
      body: [
        '<b>OCSP stapling</b> lets servers attach signed CA revocation proof directly inside the handshake instead of making browsers phone the CA. (Let’s Encrypt ended OCSP in 2025: it uses CRLs and short-lived certificates.) Returning clients reuse encrypted <b>PSK session tickets</b> for <b>0-RTT</b> early data (allow only for idempotent <code>GET</code>s to prevent replay).',
        'Inside service meshes (Envoy / SPIFFE), <b>mTLS</b> verifies <i>both</i> client and server X.509 certificates — giving cryptographic east-west workload identity on zero-trust networks.',
      ],
      metrics: { dns: 0, connect: 12, inTransit: 'yes (resumed)', errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'returning client', tags: [{ text: 'PSK ticket', tone: 'green' }] }),
          s: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'ticket', label: ['TLS Edge', 'OCSP stapled'], cpu: 0.2 }),
          ca: block(12, 0, { s: 3.4, h: 34, color: 'slab', glyph: 'building', label: ['CA OCSP', 'cached hourly'] }),
        },
        links: {
          cs: link('c', 's', ['c', 's'], { heads: 'both', label: 'resume 0-RTT' }),
          sc: link('s', 'ca', ['s', 'ca'], { style: 'dashed', label: 'bg refresh' }),
        },
        flows: [
          { route: ['cs'], kind: 'res', rate: 4.0, bounce: true },
          { route: ['sc'], kind: 'ping', rate: 0.8 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Complete DNS + TCP + TLS 1.3 first-request budget',
      body: [
        '<table class="compare"><thead><tr><th>Phase</th><th>Cold Visit</th><th>Warm / Cached</th><th>Gotcha to Watch</th></tr></thead><tbody>'
        + '<tr><td>DNS lookup</td><td>20–80 ms</td><td>0–2 ms</td><td>High TTL stalls failover; NXDOMAIN</td></tr>'
        + '<tr><td>TCP 3-way</td><td>1 RTT (30 ms)</td><td>0 ms (keep-alive)</td><td>TIME_WAIT port exhaustion</td></tr>'
        + '<tr><td>TLS 1.3</td><td>1 RTT (30 ms)</td><td>0 RTT (ticket)</td><td>Expired cert / missing intermediate</td></tr>'
        + '<tr><td>HTTP/3 QUIC</td><td>1 RTT combined</td><td>0 RTT combined</td><td>UDP :443 blocked on strict corp nets</td></tr>'
        + '</tbody></table>',
        '<b>Checklist:</b> Auto-renew certs (alert &lt;30 d), TTL 60–300 s, short-lived certs, DNSSEC, TLS 1.3 + HSTS, and <b>mTLS</b> east-west.',
      ],
      metrics: { dns: 2, connect: 15, inTransit: 'yes (TLS 1.3)', errors: 0 },
      scene: {
        entities: {
          u: device(-14, 0, { label: 'client' }),
          dns: block(-4, -6, { s: 3.4, h: 36, color: 'yellow', glyph: 'globe', label: ['DNS', 'DoH · 2 ms'] }),
          tls: block(-4, 6, { s: 3.4, h: 36, color: 'green', glyph: 'lock', label: ['TLS 1.3', '1-RTT · PFS'] }),
          api: block(10, 0, { s: 4.4, h: 48, color: 'green', glyph: 'server', label: ['API Edge', 'AES-256-GCM'], cpu: 0.25, tags: [{ text: 'HSTS on', tone: 'green' }] }),
        },
        links: {
          ud: link('u', 'dns', ['u', 'dns'], { heads: 'both' }),
          ut: link('u', 'tls', ['u', 'tls'], { heads: 'both' }),
          ta: link('tls', 'api', ['tls', 'api'], { label: 'encrypted HTTP' }),
        },
        flows: [
          { route: ['ud'], kind: 'ping', rate: 1.6, bounce: true },
          { route: ['ut', 'ta'], kind: 'res', rate: 4.0 },
        ],
      },
    },
  ],
);

const netWsGrpcSse = makeLesson(
  'net-ws-grpc-sse',
  'WebSockets, gRPC & SSE',
  'Pick the right protocol: REST for public APIs, gRPC + Protobuf for meshes, SSE for LLM streams, WebSockets for chat, WebRTC for live media.',
  6, 'intermediate', ['p95', 'conns', 'throughput', 'errors'],
  [['push', 'SSE / WS'], ['req', 'gRPC binary'], ['res', 'REST / JSON'], ['slow', 'polling']],
  [
    { text: 'SSE beats WebSockets for 1-way LLM token & ticker streams', step: 0 },
    { text: 'Scaling stateful WebSockets requires Pub/Sub fanout & heartbeats', step: 4 },
    { text: 'gRPC + Protobuf cuts payload size 3–7× inside microservice meshes', step: 7 },
    { text: 'Four gRPC streaming modes and schema evolution rules', step: 9 },
    { text: 'WebRTC uses UDP P2P when TCP real-time latency is too high', step: 10 },
  ],
  [
    {
      short: 'SSE vs WS',
      chapter: 'technique',
      title: 'Streaming LLM tokens? Prefer SSE over WebSockets',
      body: [
        '<b>Server-Sent Events (SSE)</b> ride plain HTTP (<code>text/event-stream</code>) with built-in auto-reconnect for GET streams. Turn off proxy buffering. Good for LLM token streaming, build logs, and stock tickers.',
        'Save stateful full-duplex <b>WebSockets</b> for bidirectional chat, multiplayer games, and collaborative cursors.',
      ],
      metrics: { p95: 25, conns: 100000, throughput: 15000, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'browser' }),
          sse: block(2, -6, { s: 4.2, h: 44, color: 'green', glyph: 'arrowRight', label: ['SSE (1-way)', 'LLM tokens'], cpu: 0.25, tags: [{ text: 'plain HTTP', tone: 'green' }] }),
          ws: block(2, 6, { s: 4.2, h: 44, color: 'blue', glyph: 'wifi', label: ['WebSocket', '2-way chat'], cpu: 0.35, tags: [{ text: 'full duplex', tone: 'paper' }] }),
          ai: block(13, -6, { s: 3.4, h: 36, color: 'purple', glyph: 'sparkles', label: ['LLM API', 'token stream'] }),
          chat: block(13, 6, { s: 3.4, h: 36, color: 'blue', glyph: 'message', label: ['Chat Hub', 'Pub/Sub'] }),
        },
        links: {
          cs: link('c', 'sse', ['c', 'sse']),
          sa: link('ai', 'sse', ['ai', 'sse']),
          cw: link('c', 'ws', ['c', 'ws'], { heads: 'both' }),
          wc: link('ws', 'chat', ['ws', 'chat'], { heads: 'both' }),
        },
        flows: [
          { route: ['sa', 'cs'], kind: 'push', rate: 3.6 },
          { route: ['cw', 'wc'], kind: 'req', rate: 2.8, bounce: true },
        ],
      },
    },
    {
      short: 'Polling waste',
      chapter: 'problem',
      title: 'Short polling burns QPS; long polling clogs threads',
      body: [
        '100k tabs polling <code>GET /messages</code> every 2 s hammer APIs with <b>50k req/s</b> (99% empty).',
        '<b>Long polling</b> cuts empty hits but still pays full HTTP overhead after every message.',
      ],
      metrics: { p95: 1200, conns: 100000, throughput: 50000, errors: 2 },
      scene: {
        entities: {
          u: crowd(-16, -9, -6, 6, 8, '100k idle tabs'),
          api: block(2, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'refresh', label: ['REST API', '50k empty req/s'], heat: 0.85, cpu: 0.92, tags: [{ text: '99% wasted', tone: 'red' }] }),
          db1: db(13, 0, { r: 1.9, h: 38, glyph: 'database', label: 'DB', cpu: 0.78 }),
        },
        links: {
          ua: link('u', 'api', ['u', 'api'], { label: 'GET every 2s', heads: 'both' }),
          ad: link('api', 'db1', ['api', 'db1'], { label: 'empty SELECT' }),
        },
        flows: [
          { route: ['ua'], kind: 'slow', rate: 5.5, bounce: true },
          { route: ['ad'], kind: 'heavy', rate: 4.0 },
        ],
      },
    },
    {
      short: 'SSE mechanics',
      chapter: 'solution',
      title: 'Chunked HTTP + Last-Event-ID gives auto-reconnect free',
      body: [
        'An SSE response keeps a plain HTTP stream open, emitting UTF-8 lines like <code>id: 42</code> and <code>data: {...}</code> separated by blank lines. On a drop, native <code>EventSource</code> reconnects and sends <b><code>Last-Event-ID: 42</code></b> so a server that stored the events can replay the missed ones. It only sends GET: with POST + <code>fetch</code>, you write reconnect yourself.',
        'Over <b>HTTP/2</b>, one browser tab shares dozens of SSE streams across a single TCP socket.',
      ],
      changes: ['− Polling loop', '+ Single open HTTP/2 stream w/ cursor'],
      metrics: { p95: 32, conns: 100000, throughput: 14000, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'EventSource', tags: [{ text: 'Last-Event-ID: 42', tone: 'green' }] }),
          s: block(0, 0, { s: 4.2, h: 46, color: 'green', glyph: 'radio', label: ['SSE Gateway', 'text/event-stream'], cpu: 0.25 }),
          log: db(12, 0, { r: 1.9, h: 38, glyph: 'scroll', label: 'replay ring' }),
          card: panel({ x: 0, y: -8, z: 0, dx: 0, dy: -16 }, 'Wire Format (SSE)', [
            'id: 43',
            'event: token',
            '= data: {"text":"world"}',
            '# blank line flushes event to client',
          ], { glyph: 'code' }),
        },
        links: {
          sc: link('s', 'c', ['s', 'c'], { label: 'push stream' }),
          ls: link('log', 's', ['log', 's'], { label: 'from id 43' }),
        },
        flows: [
          { route: ['ls', 'sc'], kind: 'push', rate: 3.8 },
        ],
      },
    },
    {
      short: 'WS upgrade',
      chapter: 'technique',
      title: '101 Switching Protocols turns HTTP into a 2-way frame pipe',
      body: [
        'WebSockets open as an HTTP/1.1 <code>GET</code> with <code>Upgrade: websocket</code>. Once the server replies <b><code>101 Switching Protocols</code></b>, both peers swap tiny binary/text frames (<b>2–14 byte header</b>) bidirectionally over that raw TCP socket with zero HTTP overhead.',
      ],
      metrics: { p95: 14, conns: 100000, throughput: 32000, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'client', tags: [{ text: '2 B frame hdr', tone: 'green' }] }),
          lb: block(-1, 0, { s: 3.8, h: 40, color: 'blue', glyph: 'signpost', label: ['Proxy / L7', 'pass Upgrade'], cpu: 0.22 }),
          ws: block(11, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'wifi', label: ['WS Server', '101 Upgraded'], cpu: 0.35, tags: [{ text: 'full duplex', tone: 'green' }] }),
        },
        links: {
          cl: link('c', 'lb', ['c', 'lb'], { heads: 'both', label: 'GET → 101' }),
          lw: link('lb', 'ws', ['lb', 'ws'], { heads: 'both', label: 'raw TCP frames' }),
        },
        flows: [
          { route: ['cl', 'lw'], kind: 'push', rate: 3.6, bounce: true },
        ],
      },
    },
    {
      short: 'WS scaling',
      chapter: 'problem',
      title: 'Stateful sockets break naive horizontal scaling',
      body: [
        'Each idle socket pins <b>5–30 KB</b> of server RAM (1M sockets ≈ 5–30 GB plus raised <code>ulimit -n</code>). When Alice sits on Pod #1 and Bob sits on Pod #2, pods cannot reach each other’s sockets directly — add a shared <b>Pub/Sub backplane</b> (Redis, NATS, or Kafka) to route messages across pods.',
      ],
      metrics: { p95: 22, conns: 500000, throughput: 60000, errors: 0 },
      scene: {
        entities: {
          alice: device(-14, -6, { label: 'Alice' }),
          bob: device(-14, 6, { label: 'Bob' }),
          p1: block(-1, -6, { s: 3.6, h: 38, color: 'blue', glyph: 'server', label: ['WS Pod #1', 'holds Alice'], cpu: 0.4 }),
          p2: block(-1, 6, { s: 3.6, h: 38, color: 'blue', glyph: 'server', label: ['WS Pod #2', 'holds Bob'], cpu: 0.4 }),
          bus: db(11, 0, { r: 2.1, h: 44, glyph: 'share', label: 'Redis Pub/Sub', tags: [{ text: 'cross-pod fanout', tone: 'green' }] }),
        },
        links: {
          ap1: link('alice', 'p1', ['alice', 'p1'], { heads: 'both' }),
          bp2: link('bob', 'p2', ['bob', 'p2'], { heads: 'both' }),
          p1b: link('p1', 'bus', ['p1', 'bus'], { label: 'PUB room:9', heads: 'both' }),
          bp: link('bus', 'p2', ['bus', 'p2'], { label: 'SUB room:9', heads: 'both' }),
        },
        flows: [
          { route: ['ap1', 'p1b', 'bp', 'bp2'], kind: 'push', rate: 3.2 },
        ],
      },
    },
    {
      short: 'Heartbeats',
      chapter: 'technique',
      title: 'PING/PONG detects silent drops; jitter stops reconnect storms',
      body: [
        'Tunnel drops send no TCP <code>FIN</code>. Send <b><code>PING/PONG</code></b> every 20–30 s to evict ghosts.',
        'Reconnect with <b>exponential backoff + jitter</b> to prevent restart self-DDoS.',
      ],
      metrics: { p95: 20, conns: 500000, throughput: 58000, errors: 0 },
      scene: {
        entities: {
          u: crowd(-16, -9, -6, 6, 8, '50k mobile clients'),
          gw: block(1, 0, { s: 4.2, h: 46, color: 'green', glyph: 'heartPulse', label: ['WS Gateway', 'PING every 25s'], cpu: 0.35, tags: [{ text: 'jittered retry', tone: 'green' }] }),
          dead: block(13, 0, { s: 3.4, h: 34, color: 'slab', glyph: 'unplug', label: ['Ghost Sock', 'evicted'] }),
        },
        links: {
          ug: link('u', 'gw', ['u', 'gw'], { heads: 'both', label: 'backoff + jitter' }),
          gd: link('gw', 'dead', ['gw', 'dead'], { style: 'dashed', label: 'no PONG → close' }),
        },
        flows: [
          { route: ['ug'], kind: 'ping', rate: 2.8, bounce: true },
        ],
      },
    },
    {
      short: 'REST baseline',
      chapter: 'setup',
      title: 'REST + JSON still wins for public APIs and CDN caching',
      body: [
        '<b>REST + JSON</b> dominates public APIs: universal clients, CDN-cacheable <code>GET</code>s, OpenAPI, and <code>curl</code>.',
        'Inside hot meshes, repeated JSON keys and text parsing waste CPU and lack strict contracts.',
      ],
      metrics: { p95: 42, conns: 10000, throughput: 12000, errors: 0 },
      scene: {
        entities: {
          ext: crowd(-16, -9, -6, 6, 6, 'public devs'),
          cdn: block(-2, 0, { s: 3.8, h: 40, color: 'green', glyph: 'globe', label: ['CDN Edge', 'caches GET'], cpu: 0.2 }),
          api: block(11, 0, { s: 4.2, h: 46, color: 'orange', glyph: 'braces', label: ['REST API', 'JSON text'], cpu: 0.48, tags: [{ text: 'easy curl', tone: 'green' }] }),
        },
        links: {
          ec: link('ext', 'cdn', ['ext', 'cdn'], { label: 'GET /items', heads: 'both' }),
          ca: link('cdn', 'api', ['cdn', 'api'], { label: 'JSON HTTP', heads: 'both' }),
        },
        flows: [
          { route: ['ec', 'ca'], kind: 'res', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'gRPC + PB',
      chapter: 'solution',
      title: 'Internal microservices love gRPC + binary Protobuf',
      body: [
        'Inside hot meshes where one user click triggers 15 RPC hops, text JSON wastes CPU. <b>gRPC</b> pairs <b>HTTP/2 multiplexing</b> with binary <b>Protobuf</b>, sending numeric field tags instead of repeated string keys — shrinking payloads <b>3–7×</b> with fast typed stubs in Go, Rust, Python, Java, and TypeScript.',
      ],
      changes: ['~ REST/JSON → gRPC binary over HTTP/2'],
      metrics: { p95: 8, conns: 10000, throughput: 48000, errors: 0 },
      scene: {
        entities: {
          ord: block(-12, 0, { s: 4.0, h: 44, color: 'purple', glyph: 'braces', label: ['Order Svc', '.proto stub'], cpu: 0.22, tags: [{ text: '5× smaller', tone: 'green' }] }),
          pay: block(1, -5, { s: 3.8, h: 40, color: 'green', glyph: 'creditCard', label: ['Pay Svc', 'HTTP/2 bin'], cpu: 0.2 }),
          inv: block(1, 5, { s: 3.8, h: 40, color: 'green', glyph: 'boxes', label: ['Inventory Svc', 'HTTP/2 bin'], cpu: 0.2 }),
          card: panel({ x: 12, y: 0, z: 0, dx: 0, dy: 0 }, 'JSON vs Protobuf', [
            'JSON  {"user_id":12345}  17 bytes',
            '= PB    08 B9 60           3 bytes',
            '# strict types + deadlines built in',
          ], { glyph: 'zap' }),
        },
        links: {
          op: link('ord', 'pay', ['ord', 'pay'], { heads: 'both', label: 'gRPC bin' }),
          oi: link('ord', 'inv', ['ord', 'inv'], { heads: 'both', label: 'gRPC bin' }),
        },
        flows: [
          { route: ['op'], kind: 'req', rate: 4.4, bounce: true },
          { route: ['oi'], kind: 'req', rate: 4.4, bounce: true },
        ],
      },
    },
    {
      short: '4 RPC modes',
      chapter: 'insight',
      title: 'One gRPC connection supports four streaming patterns',
      body: [
        'gRPC gives 4 HTTP/2 modes plus native <b>deadline propagation</b>: <b>Unary</b> (1→1), <b>Server stream</b> (1→N), <b>Client stream</b> (N→1), and <b>Bidirectional</b> (N⇄N).',
      ],
      metrics: { p95: 9, conns: 10000, throughput: 52000, errors: 0 },
      scene: {
        entities: {
          u: block(-12, -5, { s: 3.5, h: 36, color: 'blue', glyph: 'arrowRight', label: ['Unary', '1 req → 1 res'] }),
          ss: block(1, -5, { s: 3.5, h: 36, color: 'green', glyph: 'trendingUp', label: ['Server Stream', '1 → N events'] }),
          cs: block(-12, 5, { s: 3.5, h: 36, color: 'purple', glyph: 'layers', label: ['Client Stream', 'N chunks → 1'] }),
          bi: block(1, 5, { s: 3.5, h: 36, color: 'yellow', glyph: 'waypoints', label: ['Bidi Stream', 'N ⇄ N live'] }),
          gw: block(12, 0, { s: 4.0, h: 46, color: 'green', glyph: 'zap', label: ['1× HTTP/2', 'shared socket'], cpu: 0.28 }),
        },
        links: {
          ug: link('u', 'gw', ['u', 'gw'], { heads: 'both' }),
          sg: link('ss', 'gw', ['ss', 'gw']),
          cg: link('cs', 'gw', ['cs', 'gw']),
          bg: link('bi', 'gw', ['bi', 'gw'], { heads: 'both' }),
        },
        flows: [
          { route: ['ug'], kind: 'req', rate: 2.0 },
          { route: ['sg'], kind: 'push', rate: 3.0 },
          { route: ['cg'], kind: 'write', rate: 2.6 },
          { route: ['bg'], kind: 'res', rate: 3.4, bounce: true },
        ],
      },
    },
    {
      short: 'PB pitfalls',
      chapter: 'tradeoff',
      title: 'Never reuse field numbers — and watch L4 load balancers',
      body: [
        'Never reuse deleted Protobuf field numbers — mark them <b><code>reserved</code></b> so old clients never misread new fields.',
        'Two ops gotchas: browsers cannot speak raw gRPC directly (use a <b>gRPC-Web / Connect</b> proxy), and a naive <b>L4 LB</b> pins all RPCs onto one HTTP/2 socket — balance per-RPC with <b>L7 Envoy</b>.',
      ],
      metrics: { p95: 12, conns: 10000, throughput: 45000, errors: 0 },
      scene: {
        entities: {
          web: device(-13, 0, { label: 'browser' }),
          envoy: block(-1, 0, { s: 4.2, h: 46, color: 'yellow', glyph: 'balancer', label: ['Envoy L7', 'gRPC-Web + mux'], cpu: 0.3, tags: [{ text: 'per-RPC LB', tone: 'green' }] }),
          p1: block(12, -5, { s: 3.4, h: 36, color: 'green', glyph: 'server', label: ['Pod #1', '50% RPCs'] }),
          p2: block(12, 5, { s: 3.4, h: 36, color: 'green', glyph: 'server', label: ['Pod #2', '50% RPCs'] }),
        },
        links: {
          we: link('web', 'envoy', ['web', 'envoy'], { label: 'gRPC-Web' }),
          ep1: link('envoy', 'p1', ['envoy', 'p1']),
          ep2: link('envoy', 'p2', ['envoy', 'p2']),
        },
        flows: [
          { route: ['we', 'ep1'], kind: 'req', rate: 2.8 },
          { route: ['we', 'ep2'], kind: 'req', rate: 2.8 },
        ],
      },
    },
    {
      short: 'WebRTC',
      chapter: 'technique',
      title: 'When even WebSocket TCP is too slow, use UDP WebRTC',
      body: [
        'For live voice, video, and cloud gaming, WebSocket TCP retries stall calls. <b>WebRTC</b> connects peers directly over encrypted <b>UDP (SRTP)</b>.',
        'It uses WebSockets for <b>signaling</b>, <b>STUN</b> for NAT discovery, and <b>TURN</b> relays behind strict firewalls.',
      ],
      metrics: { p95: 18, conns: 200000, throughput: 64000, errors: 0 },
      scene: {
        entities: {
          a: device(-13, 0, { label: 'Peer A', tags: [{ text: 'SRTP / UDP', tone: 'green' }] }),
          b: device(12, 0, { label: 'Peer B', tags: [{ text: 'SRTP / UDP', tone: 'green' }] }),
          sig: block(0, -7, { s: 3.4, h: 34, color: 'blue', glyph: 'signpost', label: ['WS Signaling', 'SDP + ICE'] }),
          turn: block(0, 7, { s: 3.4, h: 34, color: 'yellow', glyph: 'route', label: ['STUN / TURN', 'NAT fallback'] }),
        },
        links: {
          ab: link('a', 'b', ['a', 'b'], { heads: 'both', label: 'direct UDP media (18 ms)' }),
          as: link('a', 'sig', ['a', 'sig'], { style: 'dashed' }),
          bs: link('b', 'sig', ['b', 'sig'], { style: 'dashed' }),
          at: link('a', 'turn', ['a', 'turn'], { style: 'off', label: 'firewall only' }),
        },
        flows: [
          { route: ['ab'], kind: 'push', rate: 5.0, bounce: true },
          { route: ['as', 'bs'], kind: 'ping', rate: 1.0 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Protocol picker: REST vs gRPC vs SSE vs WS vs WebRTC',
      body: [
        '<table class="compare"><thead><tr><th>Protocol</th><th>Direction</th><th>Transport / Format</th><th>Best For</th></tr></thead><tbody>'
        + '<tr><td>REST</td><td>Req / Res</td><td>HTTP / JSON</td><td>Public APIs, CRUD, CDN caching</td></tr>'
        + '<tr><td>gRPC</td><td>All 4 modes</td><td>HTTP/2 / Protobuf</td><td>Fast internal microservices</td></tr>'
        + '<tr><td>SSE</td><td>1-way (S→C)</td><td>HTTP / text stream</td><td>LLM tokens, tickers, notifications</td></tr>'
        + '<tr><td>WebSocket</td><td>2-way duplex</td><td>TCP upgraded frames</td><td>Chat, live cursors, turn-based games</td></tr>'
        + '<tr><td>WebRTC</td><td>2-way P2P</td><td>UDP / SRTP</td><td>Voice/video calls, cloud gaming</td></tr>'
        + '</tbody></table>',
        '<b>Rule:</b> Pick the simplest transport matching direction — SSE for 1-way AI streams, gRPC inside meshes, WebSockets for chat, WebRTC for live media.',
      ],
      metrics: { p95: 14, conns: 100000, throughput: 52000, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'clients' }),
          rest: block(2, -9, { s: 3.4, h: 34, color: 'orange', glyph: 'globe', label: ['REST', 'public API'] }),
          sse: block(2, 0, { s: 3.4, h: 34, color: 'green', glyph: 'arrowRight', label: ['SSE / WS', 'real-time web'] }),
          rtc: block(2, 9, { s: 3.4, h: 34, color: 'purple', glyph: 'video', label: ['WebRTC', 'UDP media'] }),
          grpc: block(13, 0, { s: 3.8, h: 42, color: 'green', glyph: 'zap', label: ['gRPC Mesh', 'internal RPC'], cpu: 0.25 }),
          protoMat: panel({ x: 0, y: 0, z: 0, dx: -195, dy: -265 }, 'Protocol Choice Matrix', [], {
            icon: 'scale',
            chart: 'matrix',
            cols: ['Direction', 'Transport', 'Sweet Spot'],
            rows: [
              { label: 'gRPC', cells: [{ text: 'All 4 modes', tone: 'good' }, { text: 'H2 + PB', tone: 'info' }, { text: 'Microservices', tone: 'good' }] },
              { label: 'WebSocket', cells: [{ text: '2-way', tone: 'info' }, { text: 'TCP frames', tone: 'warn' }, { text: 'Chat / Cursors', tone: 'info' }] },
              { label: 'SSE', cells: [{ text: '1-way S→C', tone: 'good' }, { text: 'Plain HTTP', tone: 'good' }, { text: 'LLM Tokens', tone: 'violet' }] },
              { label: 'WebRTC', cells: [{ text: '2-way P2P', tone: 'violet' }, { text: 'UDP SRTP', tone: 'good' }, { text: 'Live A/V', tone: 'good' }] },
            ],
          }),
        },
        links: {
          cr: link('c', 'rest', ['c', 'rest']),
          cs: link('c', 'sse', ['c', 'sse'], { heads: 'both' }),
          cw: link('c', 'rtc', ['c', 'rtc'], { heads: 'both' }),
          rg: link('rest', 'grpc', ['rest', 'grpc']),
          sg: link('sse', 'grpc', ['sse', 'grpc']),
        },
        flows: [
          { route: ['cr', 'rg'], kind: 'res', rate: 2.6 },
          { route: ['cs', 'sg'], kind: 'push', rate: 3.0 },
          { route: ['cw'], kind: 'req', rate: 3.0 },
        ],
      },
    },
  ],
);

const netL4L7Bgp = makeLesson(
  'net-l4-l7-bgp',
  'L4 vs L7 Routing & Anycast',
  'L4 NAT & DSR vs L7 Envoy, two-tier ECMP/NLB fleets, Radix/Patricia Trie LPM routing, Anycast BGP, DDoS scrubbing, and route flaps.',
  7, 'advanced', ['p95', 'throughput', 'avail', 'errors'],
  [['req', 'packet / req'], ['res', 'nearest PoP'], ['poison', 'DDoS flood'], ['ping', 'BGP / health']],
  [
    { text: 'L4 forwards IP+Port at millions of req/s; L7 inspects URLs & JWTs', step: 1 },
    { text: 'DSR skips the load balancer on huge outbound responses', step: 3 },
    { text: 'ECMP + L4 NLB/Maglev feed elastic L7 Envoy fleets', step: 5 },
    { text: 'Radix / Patricia Tries power longest-prefix IP & HTTP route lookup', step: 6 },
    { text: 'Anycast BGP pulls users & DDoS floods to nearest PoP', step: 8 },
  ],
  [
    {
      short: 'OSI split',
      chapter: 'setup',
      title: 'Higher layers buy smarter routing at the cost of CPU',
      body: [
        '<b>L3 (IP)</b> steers prefixes globally (BGP/ECMP); <b>L4 (TCP/UDP)</b> forwards <code>IP+Port</code>; <b>L7 (HTTP/gRPC)</b> terminates TLS to inspect URLs, headers, and JWTs — trading CPU for intelligence.',
      ],
      metrics: { p95: 10, throughput: 2000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          l3: block(-12, 0, { s: 3.8, h: 34, color: 'purple', glyph: 'globe', label: ['L3 · IP / BGP', '10M+ pkt/s'], tags: [{ text: 'IP only', tone: 'paper' }] }),
          l4: block(0, 0, { s: 4.0, h: 42, color: 'blue', glyph: 'zap', label: ['L4 · TCP/UDP', 'IP + Port'], tags: [{ text: 'no TLS key', tone: 'green' }] }),
          l7: block(12, 0, { s: 4.2, h: 50, color: 'green', glyph: 'signpost', label: ['L7 · HTTP/gRPC', 'URL · JWT · mTLS'], tags: [{ text: 'full inspect', tone: 'amber' }] }),
          pipe: panel({ x: 0, y: 0, z: 0, dx: -175, dy: -225 }, 'Edge Packet Pipeline', [], {
            icon: 'workflow',
            chart: 'pipeline',
            stages: [
              { label: 'L3 BGP', value: 'Anycast', sub: 'nearest PoP', tone: 'violet' },
              { label: 'L4 NLB', value: 'IP+Port', sub: 'DSR / ECMP', tone: 'blue' },
              { label: 'L7 Envoy', value: 'TLS/JWT', sub: 'canary/gRPC', tone: 'green' },
              { label: 'App Pod', value: 'mTLS', sub: 'business', tone: 'amber' },
            ],
          }),
        },
        links: {
          a: link('l3', 'l4', ['l3', 'l4'], { label: 'route pkt' }),
          b: link('l4', 'l7', ['l4', 'l7'], { label: 'terminate TLS' }),
        },
        flows: [
          { route: ['a', 'b'], kind: 'req', rate: 4.2 },
        ],
      },
    },
    {
      short: 'L4 vs L7',
      chapter: 'technique',
      title: 'Use L4 for raw throughput, L7 for smart routing & Anycast at edge',
      body: [
        '<b>L4</b> (NLB, IPVS, Maglev) forwards packets by IP+Port with zero TLS decryption at millions of req/s. <b>L7</b> (Envoy, ALB, Nginx) terminates TLS to inspect URLs, headers, JWT claims, and balance gRPC per RPC.',
        'At global edge, <b>Anycast BGP</b> announces the same IP from 300+ PoPs so users land at their nearest L4→L7 stack automatically.',
      ],
      metrics: { p95: 12, throughput: 1000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          u: crowd(-16, -9, -6, 6, 6, 'global traffic'),
          l4: block(-2, 0, { s: 4.0, h: 44, color: 'blue', glyph: 'zap', label: ['L4 NLB', 'IP + Port'], cpu: 0.15, tags: [{ text: '1M+ req/s', tone: 'green' }] }),
          l7: block(10, 0, { s: 4.2, h: 46, color: 'green', glyph: 'signpost', label: ['L7 Envoy', 'URL + JWT'], cpu: 0.42, tags: [{ text: 'smart route', tone: 'green' }] }),
        },
        links: {
          ul: link('u', 'l4', ['u', 'l4'], { label: 'Anycast IP' }),
          ll: link('l4', 'l7', ['l4', 'l7'], { label: 'TCP passthrough' }),
        },
        flows: [
          { route: ['ul', 'll'], kind: 'req', rate: 4.4 },
        ],
      },
    },
    {
      short: 'L4 NAT',
      chapter: 'technique',
      title: 'L4 packet forwarding stays blazing fast with conntrack',
      body: [
        'L4 NAT hashes the 4-tuple into an eBPF/kernel <b>conntrack table</b> — no HTTP buffering, millions of packets/sec. NAT keeps the client IP. If the balancer proxies the connection instead, pass the IP with <b>PROXY protocol</b>.',
      ],
      metrics: { p95: 8, throughput: 2500000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'client 1.2.3.4' }),
          nlb: block(-1, 0, { s: 4.2, h: 46, color: 'blue', glyph: 'zap', label: ['L4 NAT (eBPF)', 'conntrack hash'], cpu: 0.18, tags: [{ text: 'no TLS keys', tone: 'green' }] }),
          b1: block(12, -5, { s: 3.4, h: 36, color: 'green', glyph: 'server', label: ['TLS Pod #1', '10.0.1.1'] }),
          b2: block(12, 5, { s: 3.4, h: 36, color: 'green', glyph: 'server', label: ['TLS Pod #2', '10.0.1.2'] }),
        },
        links: {
          cn: link('c', 'nlb', ['c', 'nlb'], { heads: 'both', label: 'raw TCP' }),
          n1: link('nlb', 'b1', ['nlb', 'b1'], { heads: 'both', label: 'DNAT' }),
          n2: link('nlb', 'b2', ['nlb', 'b2'], { heads: 'both', label: 'DNAT' }),
        },
        flows: [
          { route: ['cn', 'n1'], kind: 'req', rate: 3.2, bounce: true },
          { route: ['cn', 'n2'], kind: 'req', rate: 3.2, bounce: true },
        ],
      },
    },
    {
      short: 'L4 DSR',
      chapter: 'solution',
      title: 'Direct Server Return bypasses the LB on huge replies',
      body: [
        'A 500 B request can trigger a 50 MB video reply. <b>DSR</b> forwards only inbound packets (VIP on backend loopback via IPIP/L2), letting backends egress replies <b>directly to clients</b>.',
      ],
      changes: ['− Reply hairpin through LB', '+ Asymmetric direct egress'],
      metrics: { p95: 7, throughput: 8000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'viewer', tags: [{ text: '50 MB/s video', tone: 'green' }] }),
          lb: block(-1, -6, { s: 3.8, h: 40, color: 'blue', glyph: 'balancer', label: ['L4 DSR LB', '500 B in only'], cpu: 0.12 }),
          vid: block(11, 2, { s: 4.2, h: 46, color: 'green', glyph: 'video', label: ['Media Node', 'VIP loopback'], cpu: 0.45, tags: [{ text: 'direct reply', tone: 'green' }] }),
        },
        links: {
          cl: link('c', 'lb', ['c', 'lb'], { label: '500 B GET' }),
          lv: link('lb', 'vid', ['lb', 'vid'], { label: 'IPIP encap' }),
          vc: link('vid', 'c', ['vid', 'c'], { label: '50 MB DIRECT reply (skips LB!)' }),
        },
        flows: [
          { route: ['cl', 'lv'], kind: 'ping', rate: 1.4 },
          { route: ['vc'], kind: 'res', rate: 6.2 },
        ],
      },
    },
    {
      short: 'L7 Envoy',
      chapter: 'solution',
      title: 'L7 Envoy unlocks canary splits, gRPC, mTLS & JWT auth',
      body: [
        'Terminating TLS in <b>L7 Envoy</b> unlocks <b>path routing</b>, <b>99/1 canaries</b>, <b>per-RPC gRPC balancing</b>, circuit breakers, rate limits, and JWT/mTLS checks.',
      ],
      metrics: { p95: 16, throughput: 400000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          c: device(-13, 0, { label: 'client' }),
          ev: block(-1, 0, { s: 4.4, h: 48, color: 'green', glyph: 'signpost', label: ['Envoy L7', 'TLS · JWT · 99/1'], cpu: 0.52, tags: [{ text: 'per-RPC LB', tone: 'green' }] }),
          v1: block(12, -9, { s: 3.4, h: 36, color: 'blue', glyph: 'server', label: ['API v1', '99% traffic'] }),
          v2: block(12, 0, { s: 3.4, h: 36, color: 'purple', glyph: 'flask', label: ['Canary v2', '1% header'] }),
          img: block(12, 9, { s: 3.4, h: 36, color: 'yellow', glyph: 'file', label: ['Static S3', '/assets/*'] }),
        },
        links: {
          ce: link('c', 'ev', ['c', 'ev'], { label: 'HTTPS / gRPC' }),
          e1: link('ev', 'v1', ['ev', 'v1'], { label: '99%' }),
          e2: link('ev', 'v2', ['ev', 'v2'], { label: '1%' }),
          ei: link('ev', 'img', ['ev', 'img'], { label: '/static' }),
        },
        flows: [
          { route: ['ce', 'e1'], kind: 'req', rate: 3.8 },
          { route: ['ce', 'e2'], kind: 'ping', rate: 0.8 },
          { route: ['ce', 'ei'], kind: 'res', rate: 2.0 },
        ],
      },
    },
    {
      short: 'Two-tier LB',
      chapter: 'solution',
      title: 'Stack ECMP + L4 Maglev/NLB in front of elastic L7 Envoy',
      body: [
        'TLS handshakes and WAF regex cost <b>10–50× more CPU</b> than L4 forwarding, so solo L7 fleets choke fast.',
        'Hyperscalers pair <b>Tier 0 ECMP BGP</b> → <b>Tier 1 L4</b> (Maglev, Katran, NLB) → autoscaled <b>Tier 2 L7 Envoy pods</b> for line-rate steering plus smart routing.',
      ],
      changes: ['+ ECMP → L4 Katran/NLB → L7 Envoy tiering'],
      metrics: { p95: 13, throughput: 4500000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          z: zone(-5, 16, -12, 12, 'TWO-TIER EDGE CLUSTER'),
          u: crowd(-16, -9, -6, 6, 7, 'inbound'),
          ecmp: block(-2, 0, { s: 3.6, h: 38, color: 'purple', glyph: 'split', label: ['L3/L4 ECMP', 'NLB / Maglev'], cpu: 0.2 }),
          e1: block(8, -9, { s: 3.4, h: 36, color: 'green', glyph: 'signpost', label: ['Envoy #1', 'TLS + WAF'], cpu: 0.35 }),
          e2: block(8, 0, { s: 3.4, h: 36, color: 'green', glyph: 'signpost', label: ['Envoy #2', 'TLS + WAF'], cpu: 0.35 }),
          e3: block(8, 9, { s: 3.4, h: 36, color: 'green', glyph: 'signpost', label: ['Envoy #3', 'autoscale'], cpu: 0.35 }),
        },
        links: {
          ue: link('u', 'ecmp', ['u', 'ecmp']),
          c1: link('ecmp', 'e1', ['ecmp', 'e1']),
          c2: link('ecmp', 'e2', ['ecmp', 'e2']),
          c3: link('ecmp', 'e3', ['ecmp', 'e3']),
        },
        flows: [
          { route: ['ue', 'c1'], kind: 'res', rate: 2.8 },
          { route: ['ue', 'c2'], kind: 'res', rate: 2.8 },
          { route: ['ue', 'c3'], kind: 'res', rate: 2.8 },
        ],
      },
    },
    {
      short: 'Radix trie',
      chapter: 'technique',
      title: 'Radix / Patricia Trie powers longest-prefix IP & HTTP routes',
      body: [
        'IP routers match destination packets against 900k+ BGP CIDR prefixes; L7 gateways match URLs like <code>/api/v2/users/:id</code>. Linear scans would stall every packet.',
        'A compressed <b>Radix / Patricia Trie</b> merges single-child chains into shared bit or path prefixes — resolving the <b>longest-prefix match (LPM)</b> in <b>O(key bits)</b> with tiny memory. It powers Linux kernel FIB routing tables, and zero-alloc Go routers (<code>httprouter</code>/Chi).',
      ],
      metrics: { p95: 1, throughput: 10000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          ip: device(-14, 0, { label: 'dst 10.2.1.44' }),
          root: block(-4, 0, { s: 3.8, h: 42, color: 'purple', glyph: 'gitBranch', label: ['10.0.0.0/8', 'match · default'] }),
          mid: block(4, -7, { s: 3.8, h: 40, color: 'blue', glyph: 'split', label: ['10.2.0.0/16', 'longer match'] }),
          best: block(13, -7, { s: 3.8, h: 44, color: 'green', glyph: 'target', label: ['10.2.1.0/24', 'LPM winner ✓'], tags: [{ text: 'O(k) lookup', tone: 'green' }] }),
          alt: block(4, 6, { s: 3.4, h: 32, color: 'slab', glyph: 'route', label: ['10.9.0.0/16', 'pruned'] }),
        },
        links: {
          ir: link('ip', 'root', ['ip', 'root']),
          rm: link('root', 'mid', ['root', 'mid'], { label: '10.2.*' }),
          mb: link('mid', 'best', ['mid', 'best'], { label: '10.2.1.*' }),
          ra: link('root', 'alt', ['root', 'alt'], { style: 'dashed' }),
        },
        flows: [
          { route: ['ir', 'rm', 'mb'], kind: 'res', rate: 3.8, tag: 'CIDR' },
        ],
      },
    },
    {
      short: 'Unicast pain',
      chapter: 'problem',
      title: 'One unicast IP forces Mumbai users across the ocean',
      body: [
        'With one <b>Unicast</b> IP in Virginia, Mumbai users pay <b>~220 ms fiber RTT</b> — DNS + TCP + TLS eat ~700 ms before HTML starts. Move termination closer to users.',
      ],
      metrics: { p95: 720, throughput: 200000, avail: 99.9, errors: 0 },
      scene: {
        entities: {
          in1: device(-14, -4, { label: 'Mumbai user', tags: [{ text: '220 ms RTT!', tone: 'red' }] }),
          uk: device(-14, 5, { label: 'London user', tags: [{ text: '90 ms RTT', tone: 'amber' }] }),
          us: block(11, 0, { s: 4.4, h: 48, color: 'orange', glyph: 'building', label: ['Single Origin', 'us-east-1 VA'], heat: 0.65, cpu: 0.72, tags: [{ text: '1 IP worldwide', tone: 'red' }] }),
        },
        links: {
          iu: link('in1', 'us', ['in1', 'us'], { label: '13,000 km fiber', heads: 'both' }),
          uu: link('uk', 'us', ['uk', 'us'], { label: '6,000 km fiber', heads: 'both' }),
        },
        flows: [
          { route: ['iu'], kind: 'slow', rate: 1.4, bounce: true },
          { route: ['uu'], kind: 'slow', rate: 2.0, bounce: true },
        ],
      },
    },
    {
      short: 'Anycast BGP',
      chapter: 'solution',
      title: 'One IP address living in 300+ cities at once',
      body: [
        'With <b>Anycast BGP</b>, networks like Cloudflare announce the exact same IP prefix (<code>/24</code> IPv4, <code>/48</code> IPv6) across 300+ edge cities. BGP (Border Gateway Protocol) policy sends each user to a PoP (edge site), usually but not always a near one — ending TCP/TLS there, often in <b>~10 ms</b>, before riding warm private backbone tunnels to origin.',
      ],
      changes: ['~ Single unicast DC → 300+ Anycast BGP edge PoPs'],
      metrics: { p95: 18, throughput: 5000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          u1: crowd(-16, -10, -9, -3, 4, 'Mumbai users'),
          u2: crowd(-16, -10, 3, 9, 4, 'London users'),
          p1: block(0, -6, { s: 3.8, h: 40, color: 'green', glyph: 'globe', label: ['PoP Mumbai', '1.1.1.1 · 12ms'], cpu: 0.25, tags: [{ text: 'same IP', tone: 'green' }] }),
          p2: block(0, 6, { s: 3.8, h: 40, color: 'green', glyph: 'globe', label: ['PoP London', '1.1.1.1 · 14ms'], cpu: 0.25, tags: [{ text: 'same IP', tone: 'green' }] }),
          orig: block(12, 0, { s: 3.8, h: 42, color: 'blue', glyph: 'server', label: ['Origin DC', 'warm backbone'], cpu: 0.2 }),
        },
        links: {
          a: link('u1', 'p1', ['u1', 'p1'], { label: 'BGP nearest', heads: 'both' }),
          b: link('u2', 'p2', ['u2', 'p2'], { label: 'BGP nearest', heads: 'both' }),
          o1: link('p1', 'orig', ['p1', 'orig'], { style: 'dashed' }),
          o2: link('p2', 'orig', ['p2', 'orig'], { style: 'dashed' }),
        },
        flows: [
          { route: ['a'], kind: 'res', rate: 3.2, bounce: true },
          { route: ['b'], kind: 'res', rate: 3.2, bounce: true },
          { route: ['o1'], kind: 'ping', rate: 1.0 },
        ],
      },
    },
    {
      short: 'DDoS absorb',
      chapter: 'solution',
      title: 'Anycast traps volumetric DDoS floods at local edge PoPs',
      body: [
        'A 1 Tbps botnet flood swamps one datacenter. With <b>Anycast</b>, bots spread across 300 scrubbing sites and are dropped early in the edge kernel (XDP). Also firewall the origin so only the edge reaches it.',
      ],
      metrics: { p95: 22, throughput: 12000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          bots: crowd(-16, -9, 2, 10, 9, 'global botnet'),
          users: crowd(-16, -9, -10, -2, 4, 'real users'),
          p1: block(0, -6, { s: 3.8, h: 40, color: 'green', glyph: 'shield', label: ['PoP Clean', 'serves users'], cpu: 0.25 }),
          p2: block(0, 6, { s: 3.8, h: 40, color: 'yellow', glyph: 'filter', label: ['PoP Scrub', 'drops XDP'], heat: 0.5, cpu: 0.6, tags: [{ text: 'flood trapped', tone: 'green' }] }),
          orig: block(12, 0, { s: 4.0, h: 44, color: 'green', glyph: 'server', label: ['Origin', '0 DDoS hit'], cpu: 0.2, tags: [{ text: '100% up', tone: 'green' }] }),
        },
        links: {
          up: link('users', 'p1', ['users', 'p1']),
          bp: link('bots', 'p2', ['bots', 'p2'], { fail: 0.85, label: 'scrubbed locally' }),
          po: link('p1', 'orig', ['p1', 'orig'], { label: 'clean only' }),
        },
        flows: [
          { route: ['up', 'po'], kind: 'res', rate: 3.0 },
          { route: ['bp'], kind: 'poison', rate: 5.4 },
        ],
      },
    },
    {
      short: 'BGP pitfalls',
      chapter: 'tradeoff',
      title: 'BGP route flaps can reset stateful TCP connections',
      body: [
        'Mid-download BGP route flaps can suddenly shift a user’s packets to a different PoP with no TCP state, firing <b><code>RST</code></b> and killing long transfers. BGP withdrawal also takes seconds to minutes during outages.',
        'Defend with <b>RPKI route signing</b> against AS hijacks, graceful BGP drain, and <b>consistent-hash tunnels</b> inside PoPs.',
      ],
      metrics: { p95: 38, throughput: 4500000, avail: 99.95, errors: 1 },
      scene: {
        entities: {
          u: device(-13, 0, { label: 'mid-download' }),
          oldp: block(0, -6, { s: 3.6, h: 38, color: 'blue', glyph: 'network', label: ['PoP London', 'has TCP state'], tags: [{ text: 'old path', tone: 'gray' }] }),
          newp: block(0, 6, { s: 3.8, h: 40, color: 'orange', glyph: 'alert', label: ['PoP Frankfurt', 'no state → RST!'], heat: 0.65, tags: [{ text: 'route flap', tone: 'red' }] }),
          rpki: block(12, 0, { s: 3.8, h: 40, color: 'green', glyph: 'key', label: ['RPKI / Drain', 'safe BGP'], tags: [{ text: 'signed AS', tone: 'green' }] }),
        },
        links: {
          uo: link('u', 'oldp', ['u', 'oldp'], { style: 'off', label: 'shifted away' }),
          un: link('u', 'newp', ['u', 'newp'], { label: 'RST drop!', fail: 0.4 }),
          nr: link('newp', 'rpki', ['newp', 'rpki'], { style: 'dashed' }),
        },
        flows: [
          { route: ['un'], kind: 'poison', rate: 2.2 },
          { route: ['nr'], kind: 'ping', rate: 1.4 },
        ],
      },
    },
    {
      short: 'Recap',
      chapter: 'recap',
      title: 'Full edge-to-pod production packet journey',
      body: [
        '<table class="compare"><thead><tr><th>Layer</th><th>Tech Examples</th><th>Sees</th><th>Primary Job</th></tr></thead><tbody>'
        + '<tr><td>Global L3</td><td>Anycast BGP / ECMP</td><td>IP prefix</td><td>Nearest PoP, DDoS absorb</td></tr>'
        + '<tr><td>Tier-1 L4</td><td>NLB / Maglev / Katran / DSR</td><td>IP + Port</td><td>Line-rate steering, no TLS</td></tr>'
        + '<tr><td>Tier-2 L7</td><td>Envoy / ALB / Nginx</td><td>URL, JWT, gRPC</td><td>TLS, WAF, canary, retries</td></tr>'
        + '<tr><td>Lookup</td><td>Radix / Patricia Trie</td><td>CIDR / URL</td><td>O(k) longest-prefix match</td></tr>'
        + '</tbody></table>',
        '<b>Takeaway:</b> <b>Anycast BGP</b> pulls traffic close, <b>L4 DSR/ECMP</b> absorbs volume, <b>Radix Tries</b> steer prefixes, and <b>L7 Envoy</b> enforces app routing.',
      ],
      metrics: { p95: 14, throughput: 5000000, avail: 99.99, errors: 0 },
      scene: {
        entities: {
          u: crowd(-17, -13, -5, 5, 5, 'users'),
          bgp: block(-10, 0, { s: 3.4, h: 36, color: 'purple', glyph: 'globe', label: ['Anycast', 'nearest PoP'] }),
          l4: block(-1, 0, { s: 3.4, h: 38, color: 'blue', glyph: 'zap', label: ['L4 NLB', 'ECMP / DSR'] }),
          l7: block(8, 0, { s: 3.6, h: 42, color: 'green', glyph: 'signpost', label: ['L7 Envoy', 'TLS · gRPC'] }),
          pod: block(17, 0, { s: 3.0, h: 34, color: 'green', glyph: 'container', label: ['App', 'pods'] }),
        },
        links: {
          a: link('u', 'bgp', ['u', 'bgp']),
          b: link('bgp', 'l4', ['bgp', 'l4']),
          c: link('l4', 'l7', ['l4', 'l7']),
          d: link('l7', 'pod', ['l7', 'pod']),
        },
        flows: [
          { route: ['a', 'b', 'c', 'd'], kind: 'res', rate: 4.4 },
        ],
      },
    },
  ],
);

export const NET_LESSONS = {
  [netTcpUdp.id]: netTcpUdp,
  [netHttpEvolution.id]: netHttpEvolution,
  [netDnsTls.id]: netDnsTls,
  [netWsGrpcSse.id]: netWsGrpcSse,
  [netL4L7Bgp.id]: netL4L7Bgp,
};
