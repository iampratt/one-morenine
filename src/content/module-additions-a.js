import { panel } from './helpers.js';

const makeLesson = (id, title, summary, minutes, level, metrics, legend, goals, steps) => ({
  id, title, summary, minutes, level, metrics, legend, goals, steps,
});
// The story of each lesson (stories/additions-a.js) draws the diagram. A step here holds only its card.
const s = (short, chapter, title, body, metrics, more = {}) => {
  const { card, note, ...rest } = more;
  return {
    short, chapter, title, body, metrics, ...rest,
    scene: { entities: card ? { card: panel({ x: 0, y: 0, z: 0, dx: 0, dy: -260 }, card[0], card[1]) } : {}, links: {}, flows: [] },
  };
};
const tip = (text) => ({ kind: 'tip', text });
const warn = (text) => ({ kind: 'warn', text });
const goals = (...list) => list.map(([text, step]) => ({ text, step }));

// ======================== NETWORKING ========================

const netIpNat = makeLesson(
  'net-ip-nat',
  'IP Addresses, Subnets & NAT',
  'IP addresses, ports, private ranges, CIDR arithmetic, routes and the default gateway, NAT and its port limit, IPv6, and how to debug "cannot connect".',
  6, "beginner", ['connect', 'errors', 'conns'],
  [['req', 'packet out'], ['res', 'reply'], ['poison', 'dropped packet'], ['slow', 'waiting packet'], ['ping', 'test']],
  goals(['An IP address picks the machine, a port picks the program', 1], ['CIDR: a /n prefix leaves 32 − n bits for hosts', 3], ['NAT shares one public address, and its ports can run out', 6], ['Two private machines need help to connect', 9], ['Debug "cannot connect" one layer at a time', 10]),
  [
    s('Address', 'setup', 'Every packet needs a destination address', [
      'Your laptop wants a page from a server. The network moves data in small pieces called <b>packets</b>.',
      'Each packet carries a source and a destination <b>IP address</b>. An IPv4 address is <b>32 bits</b>, written as four numbers from 0 to 255, such as <code>203.0.113.10</code>.',
    ], { connect: 30, errors: 0, conns: '1' }),
    s('Ports', 'technique', 'A port picks the program on the machine', [
      'One server runs a web server and a database. The IP address finds the machine. A <b>port</b>, a number from 0 to 65,535, finds the program.',
      'A <b>connection</b> is identified by the protocol, both addresses and both ports. So one browser can open many connections to port 443.',
    ], { connect: 30, errors: 0, conns: '3' }, { card: ['One connection, five values', ['protocol: TCP', 'from 192.168.1.20 : 51000', 'to   203.0.113.10 : 443']] }),
    s('Private', 'technique', 'Private addresses work only inside one network', [
      'IPv4 has about 4.3 billion addresses (2<sup>32</sup>). That is too few for every device.',
      'So three ranges are <b>private</b>: <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> and <code>192.168.0.0/16</code>. Any network may use them again. Internet routers do not carry traffic to them.',
    ], { connect: 1, errors: 0, conns: '2' }, { card: ['Private ranges (RFC 1918)', ['10.0.0.0/8      16,777,216 addresses', '172.16.0.0/12    1,048,576 addresses', '192.168.0.0/16      65,536 addresses']] }),
    s('CIDR', 'insight', 'A subnet is a block of addresses with one prefix', [
      'A <b>subnet</b> is a range of addresses that can reach each other directly. <b>CIDR</b> notation writes it as <code>address/n</code>: the first <code>n</code> bits are fixed.',
      'A <code>/24</code> leaves 8 bits, so 2<sup>8</sup> = 256 addresses. In a normal IPv4 subnet, 2 are reserved, which leaves 254 for machines.',
    ], { connect: 1, errors: 0, conns: '2' }, { card: ['CIDR arithmetic: 2^(32 − n)', ['/16 → 2^16 = 65,536 addresses', '/24 → 2^8  = 256 addresses', '/26 → 2^6  = 64 addresses', '# minus 2 reserved in a normal subnet']], callout: tip('Cloud providers often reserve more than 2 addresses in each subnet. Read their limit before you plan a small one.') }),
    s('Gateway', 'technique', 'The default gateway carries traffic that leaves', [
      'Is the destination in my subnet? If yes, the laptop sends to it directly.',
      'If no, it sends the packet to the <b>default gateway</b>: a router that knows the next step. The destination IP address stays the same. Each router only chooses where the packet goes next.',
    ], { connect: 30, errors: 0, conns: '1' }),
    s('Routes', 'insight', 'The route table picks the most specific match', [
      'A <b>route table</b> is a list of rules: for this range, send that way. <code>0.0.0.0/0</code> matches every IPv4 address, so it is the default route.',
      'If several rules match, the <b>longest prefix</b> wins. A rule for <code>10.1.0.0/16</code> beats the default.',
    ], { connect: 5, errors: 0, conns: '2' }, { card: ['A route table', ['192.168.1.0/24 → local network', '10.1.0.0/16    → VPN', '0.0.0.0/0      → gateway 192.168.1.1', '= 10.1.4.7 matches two rules. /16 wins.']] }),
    s('NAT', 'solution', 'NAT shares one public address', [
      'A private address cannot receive replies from the internet. <b>NAT</b> (network address translation) on the router fixes this.',
      'On the way out, it replaces your private address and port with its public address and a free port. It records the pair in a table. On the way back, it reverses the change.',
    ], { connect: 30, errors: 0, conns: '2' }, { card: ['NAT table', ['192.168.1.20:51000 ⇄ 203.0.113.5:40001', '192.168.1.21:51000 ⇄ 203.0.113.5:40002', '= same inside port, different public port']] }),
    s('Port limit', 'problem', 'A NAT can run out of ports', [
      'A port is 16 bits. With ports 1024–65535, one public address has <b>64,512</b> ports.',
      'So a simple NAT can hold about that many connections to <b>one destination address and port</b>. Many private servers that call one busy API can fill it. New connections then fail.',
    ], { connect: 3000, errors: 12, conns: '64,512 (full)' }, { card: ['Port budget for one destination', ['65,535 − 1,024 + 1 = 64,512', '! 70,000 open connections do not fit', '= more public IPs, or reuse connections']] }),
    s('IPv6', 'solution', 'IPv6 has enough addresses for every device', [
      '<b>IPv6</b> addresses are <b>128 bits</b>, such as <code>2001:db8::10</code>. The <code>::</code> stands for a run of zeros. Every device can have a public address, so address sharing is not necessary.',
      'A public address is not open access: a <b>firewall</b> must still decide what may come in.',
    ], { connect: 30, errors: 0, conns: '2' }, { callout: warn('IPv4 and IPv6 are separate. An IPv6-only client needs a translator or a proxy to reach an IPv4-only server.') }),
    s('Two NATs', 'problem', 'Two private machines cannot simply call each other', [
      'Ana and Ben are each behind a NAT. Ana knows only Ben’s public address. Ben’s NAT has no table entry for Ana, so it usually drops her first packet.',
      'Fixes: a <b>port forward</b>, a technique that makes both sides send first (hole punching), or a <b>relay</b> server in the middle.',
    ], { connect: 3000, errors: 100, conns: '0' }, { callout: tip('Hole punching does not work with every NAT type. Calls and games keep a relay as the fallback.') }),
    s('Debug', 'technique', 'Debug "cannot connect" one layer at a time', [
      'Ask in order. Does the name give an address? Is there a route? Does the port answer? Does a program listen on the right address?',
      '"Connection refused" usually means the machine answered, but nothing accepts that port. A <b>timeout</b> usually means packets are lost or dropped, often by a firewall.',
    ], { connect: 3000, errors: 100, conns: '0' }, { card: ['Check in this order (Linux)', ['1 dig api.example.com', '2 ip route get 203.0.113.10', '3 nc -vz 203.0.113.10 443', '4 ss -ltnp  (on the server)', '! 127.0.0.1 accepts local calls only']] }),
    s('Recap', 'recap', 'From address to working connection', [
      'The address picks the machine and the port picks the program. CIDR describes ranges. Routes choose the next step, and NAT shares a public address.',
      'When a connection fails, find the first layer that does not work. Then change only that layer.',
    ], { connect: 30, errors: 0, conns: '3' }, { card: ['Remember', ['/n → 2^(32 − n) IPv4 addresses', 'longest prefix wins', 'NAT ports are a limited resource', 'refused ≠ timeout']] }),
  ],
);

// ======================== OPERATING SYSTEMS ========================

const osCpuScheduling = makeLesson(
  'os-cpu-scheduling',
  'CPU Scheduling & Container Limits',
  'Run queues, time slices, preemption, CFS and EEVDF, load average, container CPU requests and limits, quota throttling, p99, and pool sizes.',
  6, "intermediate", ['p99', 'util', 'throughput'],
  [['req', 'runnable work'], ['res', 'finished work'], ['slow', 'waiting'], ['ping', 'timer tick']],
  goals(['Threads wait in a run queue for a CPU', 1], ['EEVDF replaces CFS since kernel 6.6, step by step', 3], ['Load average is not CPU use', 5], ['A CPU limit throttles, and p99 pays', 8], ['Size pools from cores and wait time', 10]),
  [
    s('More work', 'setup', 'More threads than CPUs', [
      'A server has 4 CPU cores and 200 threads. A core runs only one thread at a time.',
      'The <b>scheduler</b>, a part of the operating system, decides which thread runs on each core and for how long. Its choices decide how long a request waits.',
    ], { p99: 40, util: 50, throughput: 2000 }),
    s('Run queue', 'technique', 'Ready threads wait in a run queue', [
      'A thread is <b>runnable</b> when it can use a CPU now. It waits in the <b>run queue</b> of one core.',
      'A thread that waits for disk or network is asleep. It is not in the queue and uses no CPU. When the data arrives, it becomes runnable again.',
    ], { p99: 60, util: 75, throughput: 3000 }),
    s('Preemption', 'technique', 'A time slice stops one thread from taking all', [
      'A running thread gets a short turn, a <b>time slice</b>, usually a few milliseconds. Then the scheduler can stop it and run another. This forced stop is <b>preemption</b>.',
      'Each change is a <b>context switch</b>. It costs a little CPU time, and the new thread often finds cold caches.',
    ], { p99: 60, util: 80, throughput: 3000 }),
    s('CFS, EEVDF', 'insight', 'Linux shares the CPU fairly', [
      'For years, Linux used <b>CFS</b>: run the thread that has had the least weighted CPU time.',
      'Since kernel 6.6, Linux moves to <b>EEVDF</b>. Among threads that are still owed CPU time, it runs the one with the earliest virtual deadline. A thread that asks for short slices can run sooner.',
    ], { p99: 55, util: 80, throughput: 3000 }, { card: ['Two ideas, one goal: fair shares', ['CFS: least virtual runtime runs next', 'EEVDF: eligible + earliest deadline', '# weight (nice value) sets the share']] }),
    s('CPU or I/O', 'insight', 'Know what your work waits for', [
      '<b>CPU-bound</b> work computes: image resize, compression. <b>I/O-bound</b> work mostly waits: database calls, other services.',
      'More threads help I/O-bound work, because a sleeping thread frees the core. For CPU-bound work, more threads than cores only add switching.',
    ], { p99: 90, util: 90, throughput: 3000 }),
    s('Load', 'problem', 'Load average is not CPU use', [
      '<b>Load average</b> counts threads that run or wait to run. On Linux, it also counts threads in <b>uninterruptible sleep</b>, often disk I/O.',
      'So a load of 12 on 4 cores can mean a long CPU queue, or a slow disk with idle cores. Check CPU use and I/O before you decide.',
    ], { p99: 800, util: 30, throughput: 900 }, { card: ['Load 12 on 4 cores', ['CPU 100% → threads queue for a core', 'CPU 30%  → look for blocked I/O', '# averages over 1, 5 and 15 minutes']] }),
    s('Request', 'technique', 'A CPU request reserves a share', [
      'In Kubernetes, a container runs beside others on one machine. Its <b>CPU request</b> is used to place it: the sum of requests must fit the node.',
      'When the CPU is busy, the request also sets the weight. A container that requests 1 CPU gets about twice the time of one that requests 0.5.',
    ], { p99: 60, util: 80, throughput: 3000 }),
    s('Limit', 'technique', 'A CPU limit is a quota for each period', [
      'A <b>CPU limit</b> is a hard cap. Linux gives the container a <b>quota</b> of CPU time in each <b>period</b>, 100 ms by default.',
      'A limit of 500m (half a CPU) means 50 ms of CPU time per 100 ms. When it is used, all its threads stop until the next period. This is <b>throttling</b>.',
    ], { p99: 90, util: 50, throughput: 2500 }, { card: ['Limit 500m, one request: 80 ms CPU', ['run 50 ms → quota used', '! wait 50 ms for the next period', 'run 30 ms → done', '! 130 ms instead of 80 ms']] }),
    s('Throttle p99', 'problem', 'Throttling hurts p99 on an idle machine', [
      'Limit 1 CPU gives 100 ms per period. 4 threads on 4 cores use it in <b>25 ms</b>. Then they wait 75 ms.',
      'A request that needs 4 × 50 ms of CPU takes <b>125 ms</b> and not 50. Average CPU use can look low, while the slowest requests (<b>p99</b>) get slow.',
    ], { p99: 125, util: 35, throughput: 2000 }, { card: ['4 threads, limit 1 CPU', ['0–25 ms: run, quota used', '! 25–100 ms: throttled', '100–125 ms: run, done']], callout: tip('Look at nr_throttled in the cgroup file cpu.stat. It counts the periods in which the group was stopped.') }),
    s('Fix limits', 'tradeoff', 'Raise the limit, or use fewer threads', [
      'Options: raise the limit, remove it, or make the program run only as many busy threads as the quota.',
      'No limit means no throttling, and the request still protects the share of each neighbour. But speed then changes with free CPU, and some teams need the limit for cost or isolation.',
    ], { p99: 50, util: 60, throughput: 3000 }),
    s('Pool size', 'technique', 'Size the pool from cores and waiting', [
      'For CPU-bound work, start near the number of CPUs that you may use.',
      'For I/O-bound work, a start value is cores × (1 + wait time ÷ compute time). With 4 cores, 90 ms wait and 10 ms compute: 4 × 10 = <b>40 threads</b>. Then measure.',
    ], { p99: 100, util: 80, throughput: 400 }, { card: ['Start value for an I/O pool', ['4 × (1 + 90 ÷ 10) = 40 threads', '40 threads ÷ 0.1 s = 400 req/s', '! a database that allows 20 connections wins']], callout: warn('The formula aims at full CPU use. A downstream limit, such as database connections, can need a smaller pool.') }),
    s('Recap', 'recap', 'Find the queue before you add threads', [
      'Slow requests can wait for a core, for a quota or for I/O. Each has a different fix.',
      'Check CPU use, load and throttle counts. Then change the pool, the request or the limit, and measure p99 again.',
    ], { p99: 50, util: 65, throughput: 3000 }, { card: ['Symptom → first check', ['high load, high CPU → run queue', 'high load, low CPU → blocked I/O', 'low CPU, slow p99 → throttling']] }),
  ],
);

// ======================== DATA MODELING ========================

const dataModeling = makeLesson(
  'data-modeling',
  'Data Modeling for an Online Shop',
  'Entities, keys, one-to-many and many-to-many, normal forms up to 3NF, constraints, denormalisation, access patterns and safe schema change.',
  6, "beginner", ['rows', 'p95', 'conflicts'],
  [['req', 'query'], ['res', 'rows returned'], ['write', 'write'], ['slow', 'slow query'], ['poison', 'rejected write']],
  goals(['Name the entities and give each row a key', 2], ['Many-to-many needs a table in the middle', 4], ['3NF stores each fact one time', 6], ['Constraints stop bad data', 7], ['Model from the queries, then change the schema safely', 10]),
  [
    s('One sheet', 'problem', 'One big table repeats the same facts', [
      'A shop keeps one table: each line holds the order, the customer name, the email and the product.',
      'Mia orders 3 times, so her email is stored 3 times. She changes it, and the code updates only one line. Now the shop has two answers.',
    ], { rows: 3, p95: 40, conflicts: 2 }, { card: ['orders_sheet', ['1001 | Mia | mia@old.test | Lamp', '1002 | Mia | mia@old.test | Desk', '! 1003 | Mia | mia@new.test | Chair']] }),
    s('Entities', 'technique', 'Name the things that the shop knows', [
      'An <b>entity</b> is a thing that you store facts about: customer, order, product.',
      'Each entity gets its own <b>table</b>. A <b>row</b> is one item, and a <b>column</b> is one fact about it. An email is now in one place.',
    ], { rows: 1, p95: 10, conflicts: 0 }),
    s('Keys', 'technique', 'A key names exactly one row', [
      'A <b>primary key</b> is a column, or a set of columns, that is unique and never empty. <code>customer.id</code> is one.',
      'Names and emails can change, so many designs use a generated id as the key. A <b>unique</b> rule on the email still stops two accounts with one address.',
    ], { rows: 1, p95: 5, conflicts: 0 }),
    s('One-many', 'technique', 'One customer has many orders', [
      'This is a <b>one-to-many</b> relationship. Put the key of the “one” side on each row of the “many” side.',
      '<code>orders.customer_id</code> holds the id of a customer. It is a <b>foreign key</b>: a value that must point to a row that exists.',
    ], { rows: 4, p95: 10, conflicts: 0 }, { card: ['orders', ['id | customer_id | created_at', '1001 | 7 | 2 May', '1002 | 7 | 9 May']] }),
    s('Many-many', 'technique', 'Orders and products need a middle table', [
      'One order has many products, and one product is in many orders: <b>many-to-many</b>.',
      'A list in one cell is hard to search and check. Add a table <code>order_item</code> with one row for each pair. Its key is (order_id, product_id), and it holds the quantity.',
    ], { rows: 3, p95: 10, conflicts: 0 }, { card: ['order_item', ['order_id | product_id | qty | unit_price', '1001 | 11 | 1 | 30', '1001 | 12 | 2 | 15', '= unit_price: the price on that day']] }),
    s('1NF, 2NF', 'insight', 'One value per cell, about the whole key', [
      '<b>Normalisation</b> is a set of rules that removes repeated facts. <b>1NF</b>: each cell holds one value, not a list.',
      '<b>2NF</b>: each non-key column depends on the whole key. In <code>order_item</code>, a product name depends only on product_id, so it belongs in <code>product</code>.',
    ], { rows: 3, p95: 10, conflicts: 0 }),
    s('3NF', 'insight', 'No column may depend on another plain column', [
      '<b>3NF</b>: a non-key column must depend on the key, not on another non-key column.',
      'Do not put <code>customer_email</code> in <code>orders</code>. It depends on <code>customer_id</code>, not on the order. Keep it in <code>customer</code> and join: a <b>join</b> combines rows of two tables by a key.',
    ], { rows: 2, p95: 12, conflicts: 0 }, { card: ['Where does a fact live?', ['email      → customer', 'created_at → orders', 'name       → product', 'quantity   → order_item']] }),
    s('Constraints', 'solution', 'Let the database refuse bad data', [
      'A <b>constraint</b> is a rule that the database checks on each write: <code>NOT NULL</code>, <code>UNIQUE</code>, <code>FOREIGN KEY</code>, <code>CHECK (qty > 0)</code>.',
      'Application code can have bugs, and two requests can run at once. A constraint still holds for every writer.',
    ], { rows: 1, p95: 10, conflicts: 0 }, { callout: warn('PostgreSQL does not create an index on a foreign key column for you. Add one when you search or join by it.') }),
    s('Patterns', 'technique', 'List the queries, then design for them', [
      'An <b>access pattern</b> is a question that the app asks often, such as “the last 20 orders of this customer”.',
      'An <b>index</b> is a sorted lookup structure. An index on (customer_id, created_at) finds those 20 rows without a read of all 10 million orders.',
    ], { rows: 20, p95: 8, conflicts: 0 }, { card: ['Last 20 orders of customer 7', ['! no index: read 10,000,000 rows', '= index (customer_id, created_at): 20']] }),
    s('Denormalise', 'tradeoff', 'Copy a value only for a measured reason', [
      'The product page shows the number of reviews. To count 50,000 rows on each view is slow.',
      'Store <code>review_count</code> on the product. This is <b>denormalisation</b>: a planned copy. Reads get fast. Each write must now update the copy, in the same transaction or with a repair job.',
    ], { rows: 1, p95: 6, conflicts: 0 }, { card: ['Cost of the copy', ['before: count 50,000 rows per view', '= after: read 1 row', '! each new review: 2 writes']] }),
    s('Change', 'technique', 'Change the schema in small safe steps', [
      'You must split <code>name</code> into two columns while the app runs. Old and new code run together during a release.',
      'First <b>add</b> the new columns. Write both. Copy old rows in batches. Move reads. Remove the old column last. This is <b>expand and contract</b>.',
    ], { rows: 1000, p95: 15, conflicts: 0 }, { card: ['Order of work', ['1 add columns', '2 write old + new', '3 backfill in batches', '4 read new', '5 drop old']] }),
    s('Recap', 'recap', 'Facts once, then copies on purpose', [
      'Name entities and keys. Use a middle table for many-to-many. Aim at 3NF and add constraints.',
      'Then check your main queries. Add indexes first. Denormalise only when a measurement shows the need.',
    ], { rows: 20, p95: 8, conflicts: 0 }, { card: ['Shop model', ['customer 1 → N orders', 'orders   1 → N order_item', 'product  1 → N order_item']] }),
  ],
);

// ======================== INTERVIEW METHOD ========================

const interviewMethod = makeLesson(
  'interview-method',
  'How to Run a System Design Interview',
  'Requirements, numbers, estimates, entities, API, data flow, high-level design, deep dives, trade-offs and a 45-minute plan, with one photo-share app.',
  6, "beginner", ['interviewMin', 'output'],
  [['req', 'request'], ['res', 'response'], ['write', 'upload'], ['msg', 'job'], ['ping', 'question']],
  goals(['Agree on what the system must do', 1], ['Put numbers on the quality goals', 2], ['Estimate only to make a decision', 3], ['Build a simple design before the deep dives', 7], ['Keep a time plan for 45 minutes', 10]),
  [
    s('Open', 'problem', '“Design a photo-share app” is not yet a problem', [
      'The interviewer gives one sentence. If you draw boxes now, you may solve the wrong system.',
      'Lead the talk in steps: what it must do, how well, what data it has, how parts talk, and where it is hard.',
    ], { interviewMin: 1, output: 'one sentence' }),
    s('Features', 'technique', 'Choose a few functional requirements', [
      'A <b>functional requirement</b> is something a user can do. Pick three: upload a photo, follow a person, see a feed of new photos.',
      'Say what is out of scope: comments, filters, messages. Ask if the interviewer agrees.',
    ], { interviewMin: 3, output: '3 features' }, { card: ['Scope', ['= upload a photo', '= follow a user', '= view the feed', '# out: comments, filters, chat']] }),
    s('Qualities', 'technique', 'Give each quality goal a number', [
      'A <b>non-functional requirement</b> says how well the system works. “Fast” cannot be tested.',
      'Say: the feed loads in under 500 ms for 95% of requests (<b>p95</b>). An upload is never lost. A new photo can show a few seconds late.',
    ], { interviewMin: 5, output: 'quality goals' }, { card: ['Targets to agree', ['10 million daily users', 'feed p95 < 500 ms', 'no lost uploads', 'a few seconds of delay is fine']] }),
    s('Estimate', 'insight', 'Estimate only what changes a decision', [
      'Assume 10 million users a day, each with 50 photo views and 0.1 uploads. Views: 500 million ÷ 86,400 ≈ <b>5,800 per second</b>, about 17,400 at a 3× peak. Uploads: about 12 per second.',
      'At 2 MB each, photos add 2 TB a day. So: cache the reads, and keep files out of the database.',
    ], { interviewMin: 8, output: '2 decisions' }, { card: ['The arithmetic', ['10M × 50 = 500M views a day', '500M ÷ 86,400 ≈ 5,800 /s', '10M × 0.1 = 1M uploads ≈ 12 /s', '1M × 2 MB = 2 TB a day']] }),
    s('Entities', 'technique', 'Name the core entities', [
      'An <b>entity</b> is a thing the system stores: <b>User</b>, <b>Photo</b>, <b>Follow</b>.',
      'Write the few fields that matter. Photo has an id, an owner, a file address and a time. You can add fields later. A full schema now costs time.',
    ], { interviewMin: 10, output: '3 entities' }, { card: ['Entities', ['User(id, name)', 'Photo(id, owner_id, url, created_at)', 'Follow(follower_id, followee_id)']] }),
    s('API', 'technique', 'Write the API from the features', [
      'An <b>API</b> is the set of calls that the app can make. Write one call for each feature.',
      'Take the user from the login token, not from the request body. Return the feed in pages with a <b>cursor</b>: a mark that says where the next page starts.',
    ], { interviewMin: 13, output: '3 calls' }, { card: ['Calls', ['POST /photos → upload address', 'POST /follows {userId}', 'GET /feed?cursor=…']] }),
    s('Data flow', 'technique', 'Follow one photo through the system', [
      'Say the path in words before you draw: the app asks to upload, sends the file to storage, then confirms. A job adds the photo to the feeds of followers.',
      'A <b>job</b> is work that runs later, so the user does not wait for it.',
    ], { interviewMin: 16, output: '1 data flow' }),
    s('High level', 'solution', 'Draw the simplest design that works', [
      'An API server, a database for facts, <b>object storage</b> (a service for large files) for photos, a queue for jobs, a worker that builds feeds.',
      'A <b>CDN</b>, a set of caches near users, serves the photos. Walk through each of the three features on the drawing.',
    ], { interviewMin: 25, output: 'working design' }),
    s('Deep dive', 'technique', 'Go deep where the numbers hurt', [
      'Now pick one or two hard parts. Here: the feed. A copy to each follower at upload time makes reads fast.',
      'For a user with 5 million followers, that is 5 million writes for one photo. Merge such users’ photos at read time instead.',
    ], { interviewMin: 38, output: '1 hard part solved' }, { card: ['Feed: two ways', ['write time: fast read, costly stars', 'read time: cheap post, slower read', '= mix: by follower count']] }),
    s('Trade-off', 'tradeoff', 'Say what each choice costs', [
      'Do not say only “I add a cache”. Say: a cache cuts database reads, but a deleted photo can stay visible until the cache entry ends.',
      'Then say what you would choose, why, and what would change your mind.',
    ], { interviewMin: 40, output: 'choice + cost' }, { card: ['One trade-off, out loud', ['1 choice: cache the feed', '2 gain: fewer database reads', '! 3 cost: stale for up to 60 s', '4 change if: deletes must be instant']] }),
    s('45 minutes', 'insight', 'Keep a time plan', [
      'A plan for 45 minutes: requirements 5, estimates 3, entities and API 5, flow and design 12, deep dives 15, wrap-up 5.',
      'It is a guide, not a rule. If the interviewer steers you, follow them.',
    ], { interviewMin: 45, output: 'full answer' }, { card: ['Clock', ['0–5   requirements', '5–8   estimates', '8–13  entities, API', '13–25 flow, design', '25–40 deep dives', '40–45 wrap-up']] }),
    s('Recap', 'recap', 'Common ways to fail', [
      'Frequent faults: draw before the scope is clear, calculate for ten minutes, name products with no reason, stay silent, ignore hints, or never finish a working design.',
      'Get a complete simple answer first. Then make it better where it matters.',
    ], { interviewMin: 45, output: 'full answer' }, { card: ['Self-check', ['Do all 3 features work?', 'Did a number drive a choice?', 'Did I name a cost?']] }),
  ],
);

export const ADDITIONS_A_LESSONS = {
  'net-ip-nat': netIpNat,
  'os-cpu-scheduling': osCpuScheduling,
  'data-modeling': dataModeling,
  'interview-method': interviewMethod,
};
