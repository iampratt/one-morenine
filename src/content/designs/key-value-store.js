import { card, chart, recap, step } from './helpers.js';

const items = ['book', 'pen', 'lamp', 'mug'];
const cart = (label, has, tone = 'good') => ({ label, cells: items.map((x) => (has.includes(x) ? { text: 'in', tone } : { text: '—', tone: 'neutral' })) });
const copies = ['A', 'B', 'C', 'E'];
const asked = (label, yes, text, tone) => ({ label, cells: copies.map((x) => (yes.includes(x) ? { text, tone } : { text: '—', tone: 'neutral' })) });

export default {
  lesson: {
    title: 'Design a Key-Value Store',
    summary: 'Keep a shopping cart that accepts changes when servers fail, and learn what that promise costs when you read it back.',
    level: 'advanced',
    metrics: ['kvAnswers', 'kvOld'],
    legend: [['req', 'read'], ['write', 'write'], ['kill', 'lost write'], ['slow', 'late answer'], ['msg', 'write with a note'], ['ping', 'compare hashes'], ['poison', 'deleted item returns']],
    goals: [
      { text: 'Keep three copies and wait for two answers', step: 3 },
      { text: 'Accept a write when a server is down', step: 5 },
      { text: 'Explain how a read can still miss a write', step: 6 },
      { text: 'Choose what to do with two versions of one cart', step: 7 },
      { text: 'Repair copies, and keep deleted items deleted', step: 10 },
    ],
    steps: [
      step('Cart', 'setup', 'A cart that must never say no',
        ['Asha adds a book to their cart. The shop saves it in a <b>key-value store</b>: a database that keeps one value under one name. Here the name is “cart:asha”.', 'The cart is on one server, A. Server A stops, and the write fails. The book is gone, and Asha may not buy it. The shop wants a cart that always accepts a change.'],
        { kvAnswers: 'fails', kvOld: 'lost' }, card('What the store must do', ['save a value under a key', 'read the value by its key', 'accept a write when a server is down', '! one server cannot do this'])),
      step('Three copies', 'technique', 'Keep three copies of each key',
        ['One copy dies with its server. So the shop saves each cart on <b>three different servers</b>, A, B and C. Each copy is called a <b>replica</b>.', 'Which three servers? A hash ring picks them from the key. The lesson on consistent hashing shows how. The three must be different machines.'],
        { kvAnswers: '—', kvOld: 'no' }, card('One key, three homes', ['key: cart:asha', 'copies on A, B and C', '= one server can die, two copies remain', '! three copies on one machine are one copy'])),
      step('Coordinator', 'technique', 'Any server can take the request',
        ['If Asha’s phone always talks to Server A, then A is still a single point of failure. So the phone can send its request to <b>any server</b>.', 'Here it picks Server D. D sends the write to A, B and C and collects their answers. The server that does this job is the <b>coordinator</b>.'],
        { kvAnswers: '—', kvOld: 'no' }, chart('seq', 'D works for this one request', { actors: ['Phone', 'D', 'A', 'B', 'C'], messages: [{ from: 0, to: 1, label: 'write', tone: 'blue' }, { from: 1, to: 2, label: 'write', tone: 'blue' }, { from: 1, to: 3, label: 'write', tone: 'blue' }, { from: 1, to: 4, label: 'write', tone: 'blue' }] })),
      step('Two of three', 'insight', 'Wait for two answers, not three',
        ['Should D wait for all three? Then one slow server makes Asha wait, and one dead server stops the cart.', 'So D waits for <b>2 answers</b> to save and asks 2 servers to read. This minimum number is a <b>quorum</b>. Two plus two is more than three, so one server is in both groups.'],
        { kvAnswers: '2 of 3', kvOld: 'no' }, chart('seq', 'C is slow, Asha does not wait', { actors: ['D', 'A', 'B', 'C'], messages: [{ from: 0, to: 1, label: 'write', tone: 'blue' }, { from: 0, to: 2, label: 'write', tone: 'blue' }, { from: 0, to: 3, label: 'write', tone: 'blue' }, { from: 1, to: 0, label: 'ok', tone: 'green' }, { from: 2, to: 0, label: 'ok: done', tone: 'green' }, { from: 3, to: 0, label: 'late ok', tone: 'gray', dashed: true }] }),
        ['tip', 'The request is only as fast as the slowest answer that it waits for.']),
      step('Down server', 'problem', 'Server C is down',
        ['C does not answer D. A and B do, so the write succeeds. But C does not have the change now.', 'The servers tell each other which ones are silent. Each second, each one talks to a random other one. This is <b>gossip</b>. If B also stops, only A answers, and the cart says no.'],
        { kvAnswers: '2 of 3', kvOld: 'possible' }, chart('matrix', 'Who has the new cart?', { cols: ['A', 'B', 'C'], rows: [{ label: 'New change', cells: [{ text: 'yes', tone: 'good' }, { text: 'yes', tone: 'good' }, { text: 'no', tone: 'bad' }] }] })),
      step('Handoff', 'solution', 'A neighbour keeps a note for C',
        ['Server E is next to C on the ring. While C is away, E takes C’s writes. It stores each one with a note: “this is for C”.', 'When C returns, E sends the writes to C and deletes them. This is <b>hinted handoff</b>. Now three servers hold each new change. But how much must E store, if C is away for long?'],
        { kvAnswers: '2 of 3', kvOld: 'possible' }, card('C away for 2 hours (example numbers)', ['writes for C: 2,000 each second, 1 KB each', '2 hours = 7,200 seconds', '7,200 × 2,000 = 14.4 million writes', '14.4 million × 1 KB = 14.4 GB', 'sent back at 5 MB/s: 14,400 ÷ 5 = 2,880 s', '= C has them after 48 minutes']),
        ['warn', 'A note is a best effort, not a promise. Cassandra, a popular store, keeps notes for 3 hours by default.']),
      step('Stand-ins', 'problem', 'Stand-ins can hide a write',
        ['A network fault now hides B and C. Asha adds a pen. A and the stand-in E say yes: two answers, so the write succeeds. Counting a stand-in like this is a <b>sloppy quorum</b>.', 'B and C come back. Before E passes on the pen, Asha’s laptop reads from B and C. Neither one has the pen.'],
        { kvAnswers: '2 of 3', kvOld: 'yes' }, chart('matrix', 'No server is in both rows', { cols: copies, rows: [asked('Write got ok from', ['A', 'E'], 'pen', 'good'), asked('Read asked', ['B', 'C'], 'old', 'bad')] }),
        ['warn', 'The rule “2 + 2 is more than 3” helps only when both groups come from the same three servers.']),
      step('Two versions', 'tradeoff', 'One cart, two different versions',
        ['The cart has a book and a pen. A fault splits the network. The phone adds a lamp through A. The laptop removes the pen and adds a mug through C.', 'Neither version saw the other one. They are <b>concurrent</b> versions. A store can keep both, and the shop merges them. Or the change with the later clock time wins.'],
        { kvAnswers: '2 of 3', kvOld: 'possible' }, chart('matrix', 'Two ways to end the fight', { cols: items, rows: [cart('Phone', ['book', 'pen', 'lamp']), cart('Laptop', ['book', 'mug']), cart('Merge both', items, 'warn'), cart('Last write wins', ['book', 'mug'], 'bad')] }),
        ['insight', 'We choose to merge for a cart. No added item is lost, but the removed pen comes back.']),
      step('Read repair', 'solution', 'A read can fix an old copy',
        ['The shop merges the two versions and saves the result on A and B. C still has an old cart.', 'Later the laptop reads from B and C. D sees that the two answers differ. It gives Asha the newer cart and writes it back to C. This is <b>read repair</b>.'],
        { kvAnswers: '2 of 3', kvOld: 'repaired' }, card('One read, two jobs', ['ask B and C', 'answers differ? pick the newer', 'write it to the old copy', '= Asha gets the new cart', '! a key that nobody reads stays old']),
        ['insight', 'Cassandra fixes the old copy before it answers, by default. This costs time on that read.']),
      step('Hash tree', 'technique', 'Compare copies without sending them',
        ['Some carts are not read for weeks. A background job must compare the copies. Sending all the data each time is too expensive.', 'A <b>hash</b> is a short fingerprint of data. Each server builds a tree of hashes over its keys, called a <b>Merkle tree</b>. Equal top hashes mean equal data. Else they follow only the different branch.'],
        { kvAnswers: '2 of 3', kvOld: 'repaired' }, chart('seq', 'Example: 8 groups of keys, 1 differs', { actors: ['A', 'C'], messages: [{ from: 0, to: 1, label: 'top hash', tone: 'blue' }, { from: 1, to: 0, label: 'differs', tone: 'red', dashed: true }, { from: 0, to: 1, label: '2 halves', tone: 'blue' }, { from: 1, to: 0, label: 'left differs', tone: 'red', dashed: true }, { from: 0, to: 1, label: 'go deeper', tone: 'blue' }, { from: 0, to: 1, label: 'send 1 group', tone: 'green' }] })),
      step('Deletes', 'problem', 'A deleted item comes back',
        ['Asha removes the pen while C is down. A delete writes a marker, a <b>tombstone</b>. Cassandra keeps it for 10 days by default, then removes it.', 'C returns after 12 days and still has the pen. A and B have no marker, so repair copies the pen back to them. Repair each server inside the 10 days. A longer absence: we empty C first.'],
        { kvAnswers: '2 of 3', kvOld: 'returns' }, card('Why the pen returns', ['day 0: C goes down, the pen is removed', 'day 10: the markers on A and B are dropped', 'day 12: C returns with the pen', '! no marker says “deleted”', '= repair in time, or wipe C before it joins']),
        ['warn', 'The notes from hinted handoff do not help here. They end long before day 10.']),
      recap([['Three copies, two answers.', 'Any server can coordinate, and one slow or dead copy does not stop the cart.'], ['Stand-ins keep writes.', 'They also let a read miss a new write, and two versions can appear.'], ['Repair all the time.', 'Fix copies on reads and with hash trees, before delete markers expire.']],
        'Use this for data with one key that must accept writes, such as a cart. Do not use it when only one of two writes may win, such as the last hotel room.', { kvAnswers: '2 of 3', kvOld: 'repaired' }),
    ],
  },

  story: `
p b 0,0.2 yellow smartphone Asha's Phone
l p 0,2.4 Asha's Laptop
d b 1.5,1.1 orange signpost Server D|coordinator
a b 3,-0.4 green server Server A|copy 1
b b 4.3,0.7 green server Server B|copy 2
c b 3,2.5 green server Server C|copy 3
e b 4.5,2.2 purple inbox Server E|neighbour
t b 1.5,1.05 purple hash Top Hash|A and C differ
h b 0,0.1 orange hash Left Half|differs: look inside
y b 0,2.1 green hash Right Half|equal: skip it
links p>a
1 +p +a
a = Server A|has the cart
a !!
a #r down
p #r book not saved
p>a kill 1.5
2 +b +c
link p>b p>c
a #g copy 1
b #g copy 2
c #g copy 3
p>a write 1.2
p>b write 1.2
p>c write 1.2
3 +d
cut p>a p>b p>c
link p>d d>a d>b d>c
d #a sends to all three
p>d write 1.5
d>a write 1
d>b write 1
d>c write 1
4
a #g yes
b #g yes
c #a slow
d #g 2 answers: done
p<>d write 1.5
d<>a write 1.5
d<>b write 1.5
d>c slow 0.6
5
c !!
c #r down
d #a learns: C is silent
b #g has the change
p>d write 1.5
d<>a write 1.5
d<>b write 1.5
6 +e
link d>e e..c
e #v note: for C
c !!
c #r still down
p>d write 1
d>a write 1
d>b write 1
d>e msg 1.2
7 +l
link l>d e..b
b #r no pen
c #r no pen
e #v holds the pen
a #g has the pen
l #r pen is missing
l<>d req 1.5
d<>b req 1.2
d<>c req 1.2
8 -d -e -b
link p>a l>c a..c
a..c ~ cut off
a #a book, pen, lamp
c #v book, mug
p>a write 1.5
l>c write 1.5
9 +d +b
cut p>a l>c a..c
b #g merged cart
c #r old cart
d #a answers differ
l<>d req 1.2
d<>b req 1.2
d<>c req 1.2
d>c write 1
10 -p -l -d -b +t +h +y
link a>c a>t c>t t>h t..y
t #a not equal: go down
h #r one group differs
y #g no data sent
a>t ping 1.2
c>t ping 1.2
t>h ping 1.2
a>c write 0.6
11 +b -t -h -y
cut a>c
link c>a c>b
a #r marker dropped
b #r marker dropped
c #r back with the pen
c>a poison 1.5
c>b poison 1.5
12 +p +l +d +e
cut c>a c>b
link p>d l>d d>a d>b d>c d>e e..c a..c
d #a coordinates
e #v keeps notes
c #g repaired
p>d write 1
d>a write 0.8
d>b write 0.8
d>c write 0.8
d>e msg 0.4
l<>d req 0.8
a<>c ping 0.4
`,

  notes: {
    t: 'One hash over all the keys. When it is equal on two servers, their data is equal and the work is done.',
    h: 'The hash of one half of the keys. It differs, so the servers look inside this half until they find the group.',
    y: 'The hash of the other half of the keys. It is equal on both servers, so nothing in this half is sent.',
    p: 'Asha’s phone. It sends changes to the cart and can use any server.',
    l: 'Asha’s laptop. It reads and changes the same cart.',
    d: 'The server that takes this request. It sends it to the copies and counts their answers. Another request can use another server.',
    a: 'The first copy of Asha’s cart.',
    b: 'The second copy of the cart, on a different machine.',
    c: 'The third copy of the cart. It goes down or loses its network in several steps.',
    e: 'A neighbour on the hash ring. It takes writes for a server that is away, and passes them on later.',
  },

  tips: [
    { s: 'Cart', tag: 'Clarify', tip: 'Ask first what must survive a failure: writes, reads or both. Then ask how old a read may be.', ask: 'What must never happen to a shopping cart?', say: '"I\'d say a change must never be refused or lost. The price is that a read can be old for a moment. I\'d confirm that with you, then test it by stopping a server while I add an item."', avoid: '"I use a database, and the database is reliable."', why: 'Names the promise that drives each later choice.' },
    { s: 'Three copies', tag: 'Design', tip: 'Say the number of copies and say that they sit on different machines.', ask: 'How many copies do you keep of each cart, and where?', say: '"I\'d keep three copies on three different machines, picked by a hash ring. It costs three times the storage. I\'d check that no key has two copies on one machine."', avoid: '"I make a backup each night."', why: 'A nightly backup loses every change made since the night before.' },
    { s: 'Coordinator', tag: 'Whiteboard', tip: 'Draw the request entering at any server, then three arrows out.', ask: 'Which server does the phone talk to?', say: '"I\'d let any server coordinate a request, so there is no special server to lose. The cost is one extra network hop. I\'d measure that hop, and let the client pick a replica directly if it matters."', avoid: '"All requests go through one master."', why: 'Shows that the design has no single server that everything depends on.' },
    { s: 'Two of three', tag: 'Trade-off', tip: 'Write N, W and R with numbers, then show that W plus R is larger than N.', ask: 'Why wait for two copies and not for all three?', say: '"I\'d use 3 copies, write to 2 and read from 2. One slow server then doesn\'t block the user. The risk is that the third copy lags. I\'d measure the slowest of the two answers."', avoid: '"Waiting for all three is safer, so I always do that."', why: 'Links the numbers to what the user waits for.' },
    { s: 'Down server', tag: 'Debug', tip: 'Count the answers that are left after each failure.', ask: 'Server C is down. Do reads and writes still work?', say: '"I\'d still get 2 answers from A and B, so both work. The risk is a second failure, which leaves 1 and stops the cart. I\'d alert on the first server that stays down."', avoid: '"One server is down, so the store is down."', why: 'Reasons from the count, not from a feeling about failures.' },
    { s: 'Handoff', tag: 'Scale', tip: 'Size the notes: writes per second times size times seconds away.', ask: 'A server is away for two hours. What must the neighbour store?', say: '"I\'d store a note for each missed write: 2,000 per second for 2 hours is 14.4 GB. That costs disk and replay time. I\'d limit how long we keep notes, and test a replay at 5 MB per second."', avoid: '"The neighbour keeps everything until the server returns, however long."', why: 'Puts a number on the repair and sets a limit on it.' },
    { s: 'Stand-ins', tag: 'Trap', tip: 'Draw the write set and the read set. Show that they share no server.', ask: 'W plus R is more than N. Can a read still miss a write?', say: '"I\'d answer yes, if stand-ins count. The write reaches A and E, and the read asks B and C. That risk buys us writes during faults. I\'d reproduce it by cutting B and C off, then reading."', avoid: '"No. With 2 plus 2 over 3, reads are always the newest."', why: 'Knows the condition behind the rule, which many answers miss.' },
    { s: 'Two versions', tag: 'Trade-off', tip: 'Compare merge with last write wins on the same small cart.', ask: 'Two devices changed one cart during a fault. Which change do you keep?', say: '"I\'d merge both for a cart, so we don\'t lose an added item. The cost is that a removed item can return. Last write wins is simpler but drops a change. I\'d test both changes during a split."', avoid: '"Take the newest one. The clock tells which is newest."', why: 'Shows what each choice loses, and picks one for this product.' },
    { s: 'Read repair', tag: 'Design', tip: 'Say what happens when two answers differ, and who writes the fix.', ask: 'A read finds one old copy. What do you do?', say: '"I\'d return the newer value and write it back to the old copy. It costs extra time on that read. It only fixes keys that somebody reads, so I\'d also run a background comparison."', avoid: '"I return the first answer that arrives."', why: 'Uses the read to heal, and sees what reads alone miss.' },
    { s: 'Hash tree', tag: 'Scale', tip: 'Explain it as compare the top, then go down only where hashes differ.', ask: 'How do two servers find the keys that differ?', say: '"I\'d compare trees of hashes, from the top down. Only different branches are sent, which saves network. Building the trees costs disk and CPU, so I\'d schedule it and measure the load."', avoid: '"They send each other all keys every night."', why: 'Finds differences with little data moved.' },
    { s: 'Deletes', tag: 'Trap', tip: 'A delete is a write of a marker. Then ask when the marker goes away.', ask: 'A deleted item reappears two weeks later. How is that possible?', say: '"I\'d suspect a server that was away longer than the marker lives. It brings the item back. I\'d repair inside that period, at the cost of regular load, and check how long each server was down."', avoid: '"Deleted data is gone, so the client must have added it again."', why: 'Explains a strange bug with the life of one marker.' },
    { s: 'Recap', tag: 'Signal', tip: 'End with the promise and its price in one breath.', ask: 'Summarize your store. When would you not use it?', say: '"I\'d sum it up as three copies, two answers, stand-ins and repair. The price is that reads can be old, so I wouldn\'t use it for the last hotel room. I\'d first test a write during a network split."', avoid: '"It is good for every kind of data."', why: 'States the limit of the design without being asked twice.' },
  ],

  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a key-value store for shopping carts.',
    twist: 'A server is down, the network splits, and the cart must still accept each change.',
    answer: 'Keep three copies on a hash ring and let any server coordinate. Write and read with two answers. Use stand-ins for dead servers, merge concurrent carts, and repair with reads and hash trees.',
    avoid: '"I use a quorum, so reads are always correct."',
    sayInstead: '"I\'d write to 2 of 3 and let a stand-in take over for a dead server. The cost is that a read can miss a new write until the note arrives. I\'d test that with a split network."',
    why: 'Gives the design, then the honest price and a way to check it.',
  },

  start: { after: ['consistent-hashing', 'cap'], words: [['Key', 'the name that you use to find a value'], ['Replica', 'one of several copies of the same data'], ['Coordinator', 'the server that runs one request for the client'], ['Quorum', 'how many copies must answer before you continue']] },
  check: ['There are 3 copies. A write needs 2 answers and a read asks 1. Can the read be old?', 'Yes, it can ask the one old copy', 'No, because 2 of the 3 copies have the write', 'No, because the coordinator knows the newest one', 'Only when all three servers are down', 'One plus two is not more than three, so the single copy that you read may have missed the write.'],
  sources: [['Amazon: Dynamo, a highly available key-value store', 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf'], ['Apache Cassandra: Tombstones', 'https://cassandra.apache.org/doc/latest/cassandra/managing/operating/compaction/tombstones.html']],
  scenario: ['Old items after a long outage', 'A game server store had one copy down for 6 hours. It is back, but some players sometimes see an old list of items. Hints are kept for 3 hours.', 'What do you do?', 7, 'Run a repair that compares the copies with hash trees', 10, 'It finds each different range, also for players who do not log in.', 'Let reads fix old copies as players log in', 9, 'Active players get fixed. Lists that nobody reads stay old.', 'Wait for the hints to deliver the missing writes', 'The hints stopped after 3 hours. Half of the outage has no notes at all.', 'Hints cover short outages. A long one needs a repair.'],
};
