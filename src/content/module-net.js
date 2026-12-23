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
  "Learn how TCP delivers every byte in order, when UDP is better, and how to choose between them.",
  6, "beginner", ['connect', 'p95', 'errors', 'throughput'],
  [['ping', 'handshake'], ['res', 'reliable stream'], ['slow', 'retransmit'], ['req', 'UDP datagram']],
  [
    { text: "How TCP opens a connection and what you get for it", step: 0 },
    { text: "Why calls, games and video often use UDP", step: 1 },
    { text: "How sending many packets at once fills a long line", step: 5 },
    { text: "How TCP decides how fast to send", step: 7 },
    { text: "How a connection closes and how servers resist fake opens", step: 10 },
  ],
  [
    {
      short: 'TCP 3-way',
      chapter: 'setup',
      title: "TCP first agrees to talk, then sends",
      body: ["A shop's customer presses \"Pay\". Before the order goes, the browser and server exchange three messages: <code>SYN</code>, <code>SYN-ACK</code> and <code>ACK</code>. This costs one <span class=\"term\">round trip</span> of waiting.", "In return, TCP delivers every byte, in order, and sends lost ones again. The order cannot arrive half or mixed up."],
      callout: {
        kind: 'insight',
        text: "TCP sends a stream of bytes, not messages. One <code>write()</code> can arrive as several <code>read()</code>s.",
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
      title: "A late video picture is useless",
      body: ["The shop now offers a video call with support. One picture is lost. Sending it again 200 ms later would stop the live call.", "<span class=\"term\">UDP</span> sends each message alone, with no opening exchange and no repeat. The app decides what to do. Voice calls, games, DNS and HTTP/3 are built on it."],
      changes: ["− The opening exchange of three messages","+ Messages sent at once, with no promise"],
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
      title: "UDP adds less to each packet",
      body: ["Each packet carries a short label in front of the data. For <b>UDP</b> it is only <b>8 bytes</b>: the ports, the length and a check for damage.", "For <b>TCP</b> it is <b>20–60 bytes</b>. It also needs numbers to keep the order, replies that confirm arrival and the free space of the receiver."],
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
      title: "One lost packet holds back the next ones",
      body: ["The shop sends packets 1 to 5, and number 2 is lost. The receiver keeps asking for 2. After three repeated requests, the sender sends it again, after about one round trip.", "Without them, the sender waits for a timer, often <b>200 ms or more</b> on Linux. Newer Linux often recovers sooner. Packets 3–5 wait until 2 arrives."],
      callout: {
        kind: 'warn',
        text: "Your program cannot read packets 3–5 before packet 2, even though they are there.",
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
      title: "Send many packets before the first reply",
      body: ["Waiting for a reply after every packet would be very slow. So TCP sends many at once, up to a limit. The limit moves forward as replies arrive. This is the <span class=\"term\">sliding window</span>.", "The receiver reports its free space in each reply. So a fast server does not flood a slow phone."],
      changes: ["+ Many packets on the way at once","+ The receiver can slow the sender"],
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
      title: "A long line needs a large window",
      body: ["The shop sends a big file over a line of <b>100 Mbps</b> with a round trip of 100 ms. To keep it full, <b>1.25 MB</b> must be on the way at once.", "Old TCP allowed only <b>64 KB</b>, which gives about 5 Mbps. An option called window scaling raises the limit to 1 GB."],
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
      title: "TCP speeds up until packets are lost",
      body: ["The network is shared, so TCP must guess how much it can send. A common method in Linux, <span class=\"term\">CUBIC</span>, doubles the amount each round trip at the start. Then it grows more carefully.", "When a packet is lost, it cuts the amount to <b>0.7</b> of the value, and grows again. The speed goes up and down."],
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
      title: "BBR measures the line instead",
      body: ["On Wi-Fi or mobile, packets are often lost by radio noise, not by a full line. CUBIC then slows down for no reason.", "Google's <span class=\"term\">BBR</span> measures how fast the slowest part delivers and the shortest round trip. It sends at that pace, so queues in routers stay short."],
      changes: ["~ From reacting to loss to measuring speed and delay"],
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
      title: "Large router memories can cause long delays",
      body: ["A customer uploads a large video while also playing a game. The home router stores a huge queue of packets before it drops any. The game packets wait behind the upload.", "A 20 ms line can feel like 450 ms. This is <span class=\"term\">bufferbloat</span>. Smarter queues, such as <code>fq_codel</code> or <code>CAKE</code>, and BBR help."],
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
      title: "A closed connection is remembered for a while",
      body: ["Both sides close with four packets. The side that closed first then keeps the connection in <code>TIME_WAIT</code> for about <b>60 s</b>. Late packets then cannot damage a new connection.", "The shop's server opens a new connection for each request and runs short of ports. It should <b>reuse connections</b>."],
      callout: {
        kind: 'tip',
        text: "Many sockets in <code>TIME_WAIT</code>? Keep connections open instead of dialing for each request.",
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
      title: "SYN cookies stop floods of fake opens",
      body: ["An attacker sends many <code>SYN</code> messages with false addresses. The server saves each half-open connection, and its waiting list fills up.", "With <span class=\"term\">SYN cookies</span>, it saves nothing. It hides the needed facts in the number of its reply. It creates the connection only when the correct final <code>ACK</code> returns."],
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
      title: "Remember this",
      body: ["<ul><li><b>TCP for correct data.</b> One round trip to start, then every byte arrives in order.</li><li><b>UDP when late is worse than lost.</b> Calls, games and DNS use it.</li><li><b>Reuse connections.</b> A kept connection avoids new handshakes and ports stuck in <code>TIME_WAIT</code>.</li></ul>", "Use TCP, or HTTP/3 near the user, by default. Use plain UDP only when old data has no value."],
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
  "Learn why one slow request could block a web page, and how HTTP/2 and HTTP/3 fixed this.",
  6, "intermediate", ['p95', 'connect', 'errors', 'throughput'],
  [['slow', 'HoL blocked'], ['res', 'multiplexed'], ['ping', 'handshake'], ['req', 'stream frame']],
  [
    { text: "Why one slow request blocks others in HTTP/1.1", step: 0 },
    { text: "How HTTP/2 and HTTP/3 send many requests together", step: 1 },
    { text: "How repeated headers are made much smaller", step: 6 },
    { text: "Why one lost packet stops HTTP/2 but not HTTP/3", step: 8 },
    { text: "How HTTP/3 starts faster and survives a network change", step: 10 },
  ],
  [
    {
      short: 'HTTP/1.1',
      chapter: 'problem',
      title: "One slow request blocks all behind it",
      body: ["A shop page needs a logo, styles and a price list. HTTP/1.1 allows only <b>one request at a time</b> on each connection.", "The logo is ready in memory. But the price call ahead of it takes 400 ms, so everything waits. This is called <span class=\"term\">head-of-line blocking</span>."],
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
      title: "Send many requests at once on one connection",
      body: ["The fix is to mix the answers, so that a slow one does not hold back the others.", "<b>HTTP/2</b> does this on one TCP connection. <b>HTTP/3</b> goes further: it runs over UDP, so a lost packet stops only one answer."],
      changes: ["+ Many mixed requests on one connection (HTTP/2)","+ Each stream recovers on its own (HTTP/3)"],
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
      title: "Browsers opened several connections to cope",
      body: ["While only HTTP/1.1 existed, browsers opened <b>6 connections</b> to each site. Each one needed its own setup and started slowly.", "The shop's developers also used tricks: extra host names and one huge script file, to get around the limit."],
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
      title: "The same text is sent again and again",
      body: ["The shop page makes 100 requests. Each sends the same headers and cookies as plain text, about <b>800 bytes</b>. That is 80 KB of waste.", "Plain text also has a risk: two servers can disagree where a request ends. Attackers use this to hide one request inside another."],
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
      title: "HTTP/2 cuts messages into labelled pieces",
      body: ["HTTP/2 cuts each request and answer into small binary pieces, called <span class=\"term\">frames</span>. Each frame carries a <b>stream number</b>.", "The receiver sorts the pieces by number. So pieces of the logo and of the price list can travel mixed. No more guessing where a text message ends."],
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
      title: "One connection carries over a hundred streams",
      body: ["The shop page now uses <b>one connection</b> with 100 or more streams. A tiny price answer arrives while a 5 MB picture is still loading.", "There is only one secure setup, and the connection has already reached a good speed."],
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
      title: "Repeated headers become small numbers",
      body: ["The shop's browser sends the same headers each time. Both sides keep a table of them. Instead of the text, the browser sends the <b>number</b> in the table.", "This method is <span class=\"term\">HPACK</span>. On the second request, 800 bytes of headers shrink to about 20 bytes."],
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
      title: "One lost packet stops every HTTP/2 stream",
      body: ["All streams of the shop page travel inside one TCP connection. TCP delivers bytes strictly in order.", "One packet of the video is lost. TCP holds back <b>everything</b> after it until it arrives again, also the price list. At <b>2% packet loss</b>, HTTP/2 can be slower than 6 HTTP/1.1 connections."],
      callout: {
        kind: 'warn',
        text: "TCP cannot see which stream a byte belongs to.",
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
      title: "HTTP/3 delays only the damaged stream",
      body: ["HTTP/3 runs on <span class=\"term\">QUIC</span>, which uses UDP and handles order and resending itself. QUIC knows the streams.", "A lost video packet now delays only the video. The price list keeps arriving. Header compression changes to QPACK, so that headers also do not wait for each other."],
      changes: ["~ From TCP to QUIC over UDP","+ Recovery for each stream, and QPACK"],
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
      title: "HTTP/3 sets up in fewer round trips",
      body: ["TCP setup and then TLS 1.3 cost <b>two round trips</b> before the first request. QUIC does both together in <b>one</b>.", "A returning visitor with a saved ticket can send the request at once, called 0-RTT. An attacker can repeat such data, so allow it only for safe <code>GET</code> requests."],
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
      title: "The connection survives a change of network",
      body: ["The customer leaves home, and the phone moves from Wi-Fi to 5G. Its address changes. A TCP connection is tied to the address, so it breaks.", "QUIC names each connection with its own <b>ID number</b>. The server recognizes it from the new address, and loading continues."],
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
      title: "Remember this",
      body: ["<ul><li><b>HTTP/1.1.</b> One request at a time on each connection, with up to 6 connections.</li><li><b>HTTP/2.</b> Many streams and small headers, but one lost packet delays all.</li><li><b>HTTP/3.</b> Loss delays only one stream, setup is faster, and network changes survive.</li></ul>", "Use HTTP/3 between users and your CDN, the network of servers near users. Inside the data centre, HTTP/2 or HTTP/1.1 is enough."],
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
  "Follow how a name becomes an address and how TLS proves who you talk to and hides the data.",
  6, "beginner", ['dns', 'connect', 'inTransit', 'errors'],
  [['ping', 'DNS / TLS'], ['res', 'verified OK'], ['slow', 'cache miss'], ['poison', 'MITM / attack']],
  [
    { text: "How a name is looked up and where answers are saved", step: 0 },
    { text: "How long to keep an answer, and saved \"no\" answers", step: 4 },
    { text: "How lookups can be signed and hidden", step: 5 },
    { text: "How certificates stop someone on café Wi-Fi from pretending", step: 7 },
    { text: "How TLS 1.3 sets up a secure connection quickly", step: 9 },
  ],
  [
    {
      short: 'DNS tree',
      chapter: 'setup',
      title: "The name is looked up from right to left",
      body: ["A customer in a café opens a shop's website. The browser needs a number address for the name. It asks a helper server, the <span class=\"term\">resolver</span>, such as <code>1.1.1.1</code>.", "The resolver asks a <b>root server</b>, then the server for <code>.com</code>, then the shop's own name server. It saves the answer for a set time, so later users skip these steps."],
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
      title: "Saved answers make most lookups instant",
      body: ["Asking all those servers every time would be slow. So copies are saved in four places: the browser, the operating system, the company or cluster network, and the provider's resolver.", "A saved answer takes <b>0–2 ms</b>. In Kubernetes, watch the setting <code>ndots:5</code>. It can cause about 5 extra useless questions for each outside name."],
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
      title: "Different records answer different questions",
      body: ["The shop's name server holds several kinds of records. <code>A</code> and <code>AAAA</code> give an address. <code>CNAME</code> says \"this name means that name\". <code>MX</code> is for mail, <code>TXT</code> for checks and <code>SRV</code> for a service and port.", "Keep chains of <code>CNAME</code> short. For the bare domain, use <code>ALIAS</code>, which gives the address directly."],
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
      title: "Choose how long answers stay saved",
      body: ["The time that a copy is kept is the <span class=\"term\">TTL</span>. With <b>86,400 s</b>, few questions reach your server. But if the shop's server dies, some users keep the old address for up to 24 hours.", "Use <b>60–300 s</b> normally. Lower it to 30 s a day before a planned move. Some providers ignore values below 60 s."],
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
      title: "A \"no such name\" answer is saved too",
      body: ["A developer visits <code>new.shop.com</code> before the record exists. The answer \"it does not exist\", called <code>NXDOMAIN</code>, is <b>saved</b> for 15–60 minutes.", "Then the record is created, but the developer's laptop still fails. So create the record first, and test the name after."],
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
      title: "Sign answers, and hide your questions",
      body: ["Plain lookups on UDP port 53 are readable. A bad Wi-Fi network can watch them or send false answers.", "<span class=\"term\">DNSSEC</span> signs answers, so false ones are detected. <b>DoH</b> or <b>DoT</b> encrypts the question. The network still sees the server's address and usually its name."],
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
      title: "Plain HTTP lets anyone on the path read",
      body: ["The café network is one of 10–20 devices between the customer and the shop. With plain HTTP, any of them can read the password and login cookie, or change the page.", "<span class=\"term\">TLS</span> gives three protections: nobody can read the data, nobody can change it unseen, and the server proves who it is."],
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
      title: "A certificate proves who the server is",
      body: ["How does the browser know that the server is really the shop? The server shows a <span class=\"term\">certificate</span>. A trusted authority has signed it, through a chain that ends at a root your system trusts.", "The browser checks signatures, date and name. Certificates may now live at most 200 days, 100 from March 2027 and 47 from March 2029. So renew automatically."],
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
      title: "TLS 1.3 sets up in one round trip",
      body: ["TLS 1.2 needed two round trips. It also allowed a method where a stolen server key later opened old recorded traffic.", "<b>TLS 1.3</b> removes weak methods. It makes a fresh key for each connection, so old traffic stays secret. It needs <b>one round trip</b>. A returning visitor can send data with no wait, called 0-RTT."],
      changes: ["− Old weak methods and fixed keys","+ A fresh key each time, in 1 round trip"],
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
      title: "Slow math agrees a key, fast math sends data",
      body: ["The first kind of encryption uses a public and a private key. It is about <b>1,000 times slower</b>. TLS uses it only to prove identity and agree on a shared secret key.", "Then one shared key encrypts all the shop's pages, with <b>AES-256-GCM</b> or <b>ChaCha20-Poly1305</b>. Processors do this very fast."],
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
      title: "Three extra features of TLS",
      body: ["Servers could attach a signed proof that a certificate was not cancelled. Let's Encrypt ended this in 2025 and uses lists and short-lived certificates.", "A returning visitor can use a saved ticket to send data at once. Allow this only for safe <code>GET</code> requests, because an attacker can send them again. With <b>mutual TLS</b>, both sides show certificates, often between the shop's own services."],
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
      title: "Remember this",
      body: ["<ul><li><b>Lookups are saved.</b> A TTL of 60–300 s gives quick changes without too many questions.</li><li><b>Certificates expire.</b> Renew them automatically and warn when fewer than 30 days remain.</li><li><b>Use TLS 1.3.</b> It needs one round trip, or none for a returning visitor.</li></ul>", "Use TLS for all traffic, also between your own services. Use mutual TLS when a service must prove who is calling."],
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
  "Choose between REST, gRPC, SSE, WebSockets and WebRTC by who sends data and how fast it must arrive.",
  6, "intermediate", ['p95', 'conns', 'throughput', 'errors'],
  [['push', 'SSE / WS'], ['req', 'gRPC binary'], ['res', 'REST / JSON'], ['slow', 'polling']],
  [
    { text: "When SSE is better than WebSockets", step: 0 },
    { text: "How many open connections work across several servers", step: 4 },
    { text: "Why gRPC and Protobuf make internal messages smaller", step: 7 },
    { text: "The four gRPC styles and how to change message formats", step: 9 },
    { text: "When live media needs UDP and WebRTC", step: 10 },
  ],
  [
    {
      short: 'SSE vs WS',
      chapter: 'technique',
      title: "Choose by who needs to speak",
      body: ["A company builds a chat app with an AI helper. The helper's answer arrives word by word, only from server to browser.", "<span class=\"term\">Server-Sent Events</span> (SSE) does this over plain HTTP and reconnects by itself. Turn off buffering in proxies. For people chatting, where <b>both sides</b> speak at any time, use <b>WebSockets</b>."],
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
      title: "Asking again and again wastes much work",
      body: ["The first version of the chat asks for new messages every 2 s. With 100k open tabs, that is <b>50k requests each second</b>. 99% answer \"nothing new\".", "<b>Long polling</b> keeps the request open until something arrives. It wastes less, but each message still needs a whole new request."],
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
      title: "SSE keeps one answer open",
      body: ["With SSE, the server never ends the answer. It writes lines of text, each event with a number such as <code>id: 42</code>.", "If the line drops, the browser reconnects and says \"my last was 42\". The server can send what was missed, if it stored it. This works for <code>GET</code>. With <code>POST</code>, write the reconnect yourself."],
      changes: ["− Asking in a loop","+ One open answer that remembers the position"],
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
      title: "WebSockets let both sides send at any time",
      body: ["The browser starts with a normal request that asks to <b>upgrade</b>. The server replies <code>101 Switching Protocols</code>.", "From then on, both sides send small messages over the same connection, with a label of only <b>2–14 bytes</b>. No new request is needed for each chat line."],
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
      title: "Open connections tie users to one server",
      body: ["Each open connection uses <b>5–30 KB</b> of memory. 1M of them need about 5–30 GB.", "Alice is connected to server 1 and Bob to server 2. Server 1 cannot reach Bob's connection. So servers share a message channel, such as Redis, NATS or Kafka. This is <span class=\"term\">publish and subscribe</span>."],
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
      title: "Check that the other side is still there",
      body: ["Bob drives into a tunnel. No closing message is sent, so the server thinks Bob is still there.", "Send a <b>ping</b> every 20–30 s and drop users who do not answer. When a server restarts, clients should wait longer after each try, with a random part. Otherwise all return at once."],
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
      title: "REST with JSON still suits public APIs",
      body: ["Outside programmers use the company's public API. <b>REST with JSON</b> works with every tool, can be tested with <code>curl</code>, and its <code>GET</code> answers can be saved near users.", "Between internal services, repeating long field names in text wastes processor time, and nothing strictly checks the format."],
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
      title: "gRPC sends compact binary messages between services",
      body: ["One click in the app can cause 15 calls between services. <span class=\"term\">gRPC</span> sends them over HTTP/2 in a binary format, <b>Protobuf</b>.", "It sends a number for each field instead of its name. Messages are <b>3–7 times</b> smaller. Code for Go, Java, Python and other languages is generated from one description."],
      changes: ["~ From JSON text to binary messages over HTTP/2"],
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
      title: "One gRPC connection offers four styles",
      body: ["The company's services can use gRPC in four ways. One request, one answer. One request, many answers. Many requests, one answer. Or both sides send many.", "A call can also carry a <b>deadline</b>. The services further down then know when to give up."],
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
      title: "Two traps when you use gRPC",
      body: ["Delete a field, and mark its number <code>reserved</code>. Never use it again, or old programs read the wrong data.", "Browsers cannot speak gRPC directly, so they need a proxy. A load balancer that shares out only connections sends all calls to one server. Use one that shares each <b>call</b>, such as Envoy."],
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
      title: "Live voice and video need UDP",
      body: ["The company adds video calls. TCP resends lost data, and the call stops while waiting.", "<span class=\"term\">WebRTC</span> sends encrypted media over <b>UDP</b>, often directly between the two people. A WebSocket can exchange the setup details. A <b>STUN</b> server helps find a path, and a <b>TURN</b> server relays when firewalls block it."],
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
      title: "Remember this",
      body: ["<ul><li><b>REST and gRPC.</b> REST for public APIs, gRPC for calls between your own services.</li><li><b>SSE and WebSockets.</b> SSE when only the server streams, WebSockets when both sides speak.</li><li><b>WebRTC.</b> Use it for live voice and video, where late data is useless.</li></ul>", "Pick the simplest choice that matches the direction of the data. Do not open a WebSocket when a normal request is enough."],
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
  "Learn how a request finds its way to a server, and which decisions each network layer can make.",
  7, "advanced", ['p95', 'throughput', 'avail', 'errors'],
  [['req', 'packet / req'], ['res', 'nearest PoP'], ['poison', 'DDoS flood'], ['ping', 'BGP / health']],
  [
    { text: "What L4 and L7 balancers can see and what they cost", step: 1 },
    { text: "How large answers can skip the load balancer", step: 3 },
    { text: "How layers of balancers carry very large traffic", step: 5 },
    { text: "How a router finds the best matching route quickly", step: 6 },
    { text: "How one address brings users and attacks to near sites", step: 8 },
  ],
  [
    {
      short: 'OSI split',
      chapter: 'setup',
      title: "Smarter routing costs more processor time",
      body: ["A video company receives millions of requests. Each machine on the way can look at a different amount. A router looks at the <b>IP address</b> (L3). A balancer can also look at the port (<span class=\"term\">L4</span>).", "Or it can open the encryption and read the request (L7). The more it reads, the smarter it chooses, and the more work it costs."],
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
      title: "Use each level for what it does best",
      body: ["The company needs both speed and smart choices. So it uses a fast, simple balancer first and a smart one behind it.", "Near the users, many sites announce the <b>same address</b>, so each user reaches a near one. This is called Anycast. The next steps show each part."],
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
      title: "L4 forwards packets without reading them",
      body: ["The company's first balancer does not open the encryption. It chooses a server from the addresses and ports. It notes the choice in a table, so later packets go to the same server.", "This handles millions of packets each second. If the balancer makes a new connection instead, it can pass the client's address with the <b>PROXY protocol</b>."],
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
      title: "Large answers can skip the balancer",
      body: ["A request of 500 bytes can cause a video answer of 50 MB. Sending all answers back through the balancer would overload it.", "With <span class=\"term\">Direct Server Return</span>, only requests pass through the balancer. The video server answers the user <b>directly</b>."],
      changes: ["− Answers passing back through the balancer","+ Answers going straight to the user"],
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
      title: "L7 can read the request and decide",
      body: ["The company wants 1% of users to try a new version. The first balancer cannot do this, because it reads no requests.", "An <b>L7</b> proxy such as <span class=\"term\">Envoy</span> opens the encryption. It can route by address path, send 1% to the new version, share each gRPC call, limit rates and check login tokens."],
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
      title: "Put fast balancers in front of smart ones",
      body: ["Encryption and attack filters cost <b>10–50 times more</b> processor time than plain forwarding. One layer of smart proxies would be overloaded.", "So large companies use three layers. Routers split traffic over several L4 balancers. These split it over many Envoy servers, and more Envoy servers start when traffic grows."],
      changes: ["+ Routers, then L4, then L7 layers"],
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
      title: "A tree finds the longest matching route",
      body: ["A router has over 900k address ranges. Checking them one by one for each packet would be too slow.", "It stores them in a tree where shared starts are stored once. This is a <span class=\"term\">radix trie</span>. It finds the <b>longest match</b> by following the bits of the address. Web routers match paths such as <code>/api/v2/users/:id</code> the same way."],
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
      title: "One distant server makes users wait long",
      body: ["The company has one address in Virginia. Every request from Mumbai crosses the ocean, about <b>220 ms</b> for a round trip.", "Lookup, connection and encryption need several trips, about <b>700 ms</b> before the page starts. The company should answer the connection closer to the user."],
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
      title: "One address can live in many cities",
      body: ["Networks such as Cloudflare announce the same address from over 300 cities. <span class=\"term\">BGP</span> takes each user to one site, usually a near one, but not always.", "The connection ends there, often only about <b>10 ms</b> away. The site then reaches the main server over the provider's own fast network."],
      changes: ["~ From one data centre to over 300 edge sites"],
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
      title: "Attacks are split between many sites",
      body: ["Attackers send <b>1 Tbps</b> of junk traffic. One data centre would be overloaded.", "With the shared address, the traffic <b>splits</b> between about 300 sites, and each drops its share early. Also use a firewall so that only the edge sites can reach your main server."],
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
      title: "A route change can break long connections",
      body: ["During a long video download, internet routes change. The user's packets now reach another site, which knows nothing about the connection. It answers \"reset\", and the download breaks.", "Routes can also take seconds to minutes to change after a failure. Sign routes to stop false ones (RPKI). Drain a site slowly before maintenance. Inside a site, forward packets to the server that holds the connection."],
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
      title: "Remember this",
      body: ["<ul><li><b>Anycast brings users close.</b> The same address in many cities also splits attacks.</li><li><b>L4 for volume.</b> It forwards by address and port, and large answers can bypass it.</li><li><b>L7 for decisions.</b> It reads requests to route, limit and check them.</li></ul>", "Use all these layers for global services with much traffic. A small application needs one load balancer."],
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
