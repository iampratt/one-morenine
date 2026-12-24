import { card, chart, recap, step } from './helpers.js';

const msgs = ['0', '1', '2', '3', '4', '5'];
const reader = (label, done) => ({ label, cells: msgs.map((_, i) => (i < done ? { text: 'read', tone: 'good' } : { text: i === done ? 'next' : 'waits', tone: i === done ? 'info' : 'neutral' })) });

export default {
  lesson: {
    title: 'Design a Message Queue',
    summary: 'Build the server in the middle that keeps “order paid” messages safe while a reader is down, crashes or falls behind.',
    level: 'advanced',
    metrics: ['logWaiting', 'logWrong'],
    legend: [['msg', 'message'], ['push', 'copy of a message'], ['write', 'saved place'], ['ping', 'answer “saved”'], ['kill', 'lost or deleted message'], ['empty', 'copy that is too late'], ['poison', 'repeated email']],
    goals: [
      { text: 'Keep messages in a log while a reader is down', step: 2 },
      { text: 'Keep order with partitions and share the work', step: 4 },
      { text: 'Choose when the broker may answer “saved”', step: 6 },
      { text: 'Stop a repeated message from sending a second email', step: 8 },
      { text: 'Size the disk and compare a log with a queue', step: 10 },
    ],
    steps: [
      step('Email down', 'setup', 'Email is down, but packing must go on',
        ['Ravi pays for their food order. The order service must tell two others “order paid”: the email service and the warehouse, which packs the food.', 'Today it calls both directly. The email service is down for one hour. The calls to it fail, and those emails are never sent. The warehouse must go on, and no order may be lost.'],
        { logWaiting: 'none', logWrong: 'lost' }, card('What the shop needs', ['warehouse keeps working', 'email can catch up later', 'no order message is lost', '! a direct call to a dead service fails'])),
      step('Log', 'technique', 'Put a log in the middle',
        ['The order service now sends each message to a middle server, the <b>broker</b>. The broker adds it to the end of a list on disk, called a <b>log</b>.', 'The warehouse reads from the log. So can email, when it returns. Reading removes nothing. During the outage, the unread messages for email simply grow.'],
        { logWaiting: 'grows', logWrong: 'none' }, card('A log', ['new messages go only at the end', 'old messages do not change', 'reading does not delete', '= a slow reader costs disk, not orders']),
        ['insight', 'Adding at the end is fast on a disk. Kafka, a well-known log, does not force each message to disk. Copies on other servers protect it.']),
      step('Places', 'technique', 'Each reader keeps its own place',
        ['If reading removes nothing, how does a reader know what is new? The broker saves one number for each reader: the next message to read. This is the <b>offset</b>.', 'The warehouse is at 5. Email stopped at 2. When email returns, it starts at 2 and catches up. The two do not affect each other.'],
        { logWaiting: 'grows', logWrong: 'none' }, chart('matrix', 'One log, two places', { cols: msgs, rows: [reader('Warehouse', 5), reader('Email', 2)] })),
      step('Partitions', 'technique', 'Cut the log into lanes',
        ['One log on one server can take only so many orders. So cut it into several logs on several servers. Each one is a <b>partition</b>.', 'Order now holds only inside one partition. Order 742 is paid and then cancelled. Both messages carry the key 742, so both go to the same partition, in that order.'],
        { logWaiting: 'few', logWrong: 'none' }, card('The key picks the lane', ['lane = hash(order id) over 3 lanes', 'order 742: always the same lane', 'order 743: maybe another lane', '! between lanes there is no order']),
        ['warn', 'More partitions later means keys move to new lanes. Plan the number early.']),
      step('Groups', 'technique', 'Share the lanes among the readers',
        ['Email has too much work for one program, so the shop runs four. Together they form a <b>consumer group</b>, a team that shares one job.', 'Each partition goes to exactly one member. With 3 partitions, the fourth program gets nothing to do. If a member stops, another one takes its partition.'],
        { logWaiting: 'few', logWrong: 'none' }, chart('matrix', 'One reader for each lane', { cols: ['Lane 0', 'Lane 1', 'Lane 2'], rows: [1, 2, 3, 4].map((n) => ({ label: `Email ${n}`, cells: [0, 1, 2].map((l) => (l === n - 1 ? { text: 'reads', tone: 'good' } : { text: '—', tone: 'neutral' })) })) }),
        ['tip', 'The number of partitions is the most readers that one group can use.']),
      step('Leader dies', 'problem', 'The broker said “saved”, then died',
        ['Each partition has one <b>leader</b> broker that takes the writes. Two other brokers copy from it a moment later.', 'In the fast setting, the leader answers before they copy. It says “saved” for Ravi’s order and dies. A copy takes over, but it never got the message. The order is gone.'],
        { logWaiting: 'few', logWrong: 'lost' }, chart('seq', 'Answer first, copy later', { actors: ['Orders', 'Leader', 'Copy 2', 'Copy 3'], messages: [{ from: 0, to: 1, label: 'order 742', tone: 'blue' }, { from: 1, to: 0, label: 'saved', tone: 'green' }, { from: 1, to: 2, label: 'copy: too late', tone: 'red', dashed: true }, { from: 0, to: 2, label: 'next orders', tone: 'blue' }] })),
      step('Wait for copies', 'solution', 'Answer only after the copies have it',
        ['Now the leader waits until every copy that is up to date has the message. These are the <b>in-sync replicas</b>. A lagging copy drops out of this group.', 'Kafka calls this setting <code>acks=all</code>. The group can shrink to the leader alone. So also require at least 2 members, or the leader refuses the write.'],
        { logWaiting: 'few', logWrong: 'none' }, chart('seq', 'Copy first, answer later', { actors: ['Orders', 'Leader', 'Copy 2', 'Copy 3'], messages: [{ from: 0, to: 1, label: 'order 742', tone: 'blue' }, { from: 1, to: 2, label: 'copy', tone: 'violet' }, { from: 1, to: 3, label: 'copy', tone: 'violet' }, { from: 2, to: 1, label: 'have it', tone: 'green', dashed: true }, { from: 3, to: 1, label: 'have it', tone: 'green', dashed: true }, { from: 1, to: 0, label: 'saved', tone: 'green' }] }),
        ['warn', 'The price: each write waits longer. With too few copies in sync, the shop cannot write at all.']),
      step('Twice', 'problem', 'Ravi gets two emails',
        ['Email reads order 742 and sends the mail. It crashes before it saves its new offset at the broker.', 'The new copy of the service asks where to start. The saved number still points at 742. It sends the mail again. The broker promises delivery <b>at least once</b>, so repeats can happen.'],
        { logWaiting: 'few', logWrong: 'repeated' }, chart('seq', 'Crash between the two', { actors: ['Log', 'Email', 'Ravi'], messages: [{ from: 0, to: 1, label: '742', tone: 'blue' }, { from: 1, to: 2, label: 'email', tone: 'green' }, { from: 1, to: 0, label: 'no save: crash', tone: 'red', dashed: true }, { from: 0, to: 1, label: '742 again', tone: 'blue' }, { from: 1, to: 2, label: 'email 2', tone: 'red' }] })),
      step('Check id', 'solution', 'Check the order id before you send',
        ['The broker cannot take an email back. So the email service must protect itself. It keeps a list of order ids for which it has sent mail.', 'Before it sends, it looks for 742. If the id is there, it skips the send and saves the offset. A crash between send and record can still repeat one mail.'],
        { logWaiting: 'few', logWrong: 'rare' }, card('The safe order', ['1. is 742 in the sent list? then skip', '2. send the email', '3. write 742 in the sent list', '4. save the offset', '! crash between 2 and 3: one repeat']),
        ['insight', 'Saving the offset before the send stops repeats, but a crash then loses the email.']),
      step('Disk', 'tradeoff', 'How long should the log keep messages?',
        ['A log cannot grow for ever, so the broker removes old messages after a set time, called <b>retention</b>. Kafka’s default is 7 days.', 'Take a big day with 5,000 orders each second. Seven days in three copies need about 9.1 TB of disk. A reader that stays away longer than 7 days loses messages.'],
        { logWaiting: 'few', logWrong: 'possible' }, card('Disk and lanes (example numbers)', ['5,000 × 1 KB = 5 MB each second', '5 MB × 86,400 s = 432 GB each day', '432 GB × 7 days = 3,024 GB', '× 3 copies = 9,072 GB ≈ 9.1 TB', '1 reader does 500 a second', '= 5,000 ÷ 500 = 10 readers, 10 lanes']),
        ['tip', 'These sums leave out compression and index files.']),
      step('Queue', 'tradeoff', 'The other design: delete after the answer',
        ['A classic queue, as in RabbitMQ, works in another way. Email gets a message and answers “done”, an <b>acknowledgement</b>. Then the broker deletes it.', 'Here each service has its own queue, with its own copy. An unanswered message goes back if the reader’s connection closes. Both products now offer both styles, so choose by the need.'],
        { logWaiting: 'few', logWrong: 'possible' }, chart('matrix', 'Log or queue', { cols: ['Log', 'Queue'], rows: [['After reading', 'stays', 'deleted'], ['Read again', 'yes', 'no'], ['Who tracks', 'a number', 'each message']].map(([label, a, b]) => ({ label, cells: [{ text: a, tone: 'info' }, { text: b, tone: 'neutral' }] })) }),
        ['insight', 'Pick a log when old messages may be read again. Pick a queue for jobs done once.']),
      recap([['A log in the middle.', 'Readers keep their own place, so a dead reader can catch up later.'], ['Lanes share the work.', 'Order holds only inside one lane, and each lane has one reader in a group.'], ['Choose your promises.', 'Wait for in-sync copies, and make each reader safe against repeats.']],
        'Use this when a sender must not wait for slow or dead readers. Do not use it when the sender needs the result at once, such as a card payment.', { logWaiting: 'few', logWrong: 'rare' }),
    ],
  },

  story: `
o b 0,1.1 orange cart Order Service
e b 3.4,0 blue mail Email Service
w b 3.4,2.4 green package Warehouse
k q 1.7,1.1 5 Order Log
p0 q 1.7,-0.4 3 Lane 0
p1 q 1.7,1.1 3 Lane 1
p2 q 1.7,2.6 3 Lane 2
e1 b 3.4,-0.4 blue mail Email 1
e2 b 3.4,1.1 blue mail Email 2
e3 b 3.4,2.6 blue mail Email 3
e4 b 4.8,1.9 purple mail Email 4
l b 1.7,1.1 yellow server Broker 1|leader
f1 b 3.4,0.2 green server Broker 2|copy
f2 b 3.4,2.2 green server Broker 3|copy
u p 4.8,0 Ravi
s d 3.4,1.6 listChecks Sent List
x b 0.1,2.7 purple hourglass Day 8|too old
eq q 1.7,0 3 Email Queue
wq q 1.7,2.4 3 Warehouse Queue
links o>e o>w
1 +o +e +w
e !!
e #r down for 1 hour
w #g still packing
o>w msg 1.5
o>e kill 1.5
2 +k
cut o>e o>w
link o>k k>e k>w
e !!
k n9
k = Order Log: email waits
o>k msg 2
k>w msg 1.5
3
e !!
e #r stopped at 2
w #g next: 5
k n9
o>k msg 1
k>w msg 1.5
4 -k +p0 +p1 +p2
link o>p0 o>p1 o>p2 p0>e p1>e p2>e p0>w p1>w p2>w
p1 = Lane 1: 742 paid, cancelled
o>p0 msg 0.7
o>p1 msg 1.5
o>p2 msg 0.7
p0>w msg 0.7
p1>w msg 0.7
p2>w msg 0.7
p1>e msg 0.7
5 -w -e +e1 +e2 +e3 +e4
link p0>e1 p1>e2 p2>e3
e4 #a no lane, no work
p0>e1 msg 1.2
p1>e2 msg 1.2
p2>e3 msg 1.2
o>p0 msg 0.7
o>p1 msg 0.7
o>p2 msg 0.7
6 -p0 -p1 -p2 -e1 -e2 -e3 -e4 +l +f1 +f2
link o>l l>f1 l>f2
l !!
l #r said “saved”, died
f1 #a new leader, no 742
f2 #a no 742
o>l kill 1
l>f1 empty 0.4
7
f1 = Broker 2|copy
l #g in sync
f1 #g in sync
f2 #g in sync
o>l msg 1
l>f1 push 1.5
l>f2 push 1.5
o<>l ping 0.5
8 -l -f1 -f2 +k +e +u
link k>e e>u
e #r restarted
k = Order Log: email at 742
u #r two emails
k>e msg 1.5
e>u poison 1.5
9 +s
link e>s
e #g 742 is there: skip
s #g has 742
k>e msg 1.5
e<>s write 1.5
10 -u -s -e +f1 +f2 +x
link k>f1 k>f2 k>x
x #a deleted
k>x kill 0.8
k = Order Log: 7 days
k n12
f1 #a 3,024 GB
f2 #a 3,024 GB
o>k msg 1.5
k>f1 push 1
k>f2 push 1
11 -k -f1 -f2 -x +eq +wq +e +w
link o>eq o>wq eq>e wq>w
eq n1
wq n1
e #g done: delete it
o>eq msg 1
o>wq msg 1
eq<>e msg 1.5
wq<>w msg 1.5
12 -eq -wq +k +f1 +f2 +s
k = Order Log in lanes
k n6
f1 #g copy
f1 @1.7,-0.5
f2 @1.7,2.7
s @4.7,0.7
f2 #g copy
e #g skips repeats
w #g reads at its pace
o>k msg 1.2
k>f1 push 0.7
k>f2 push 0.7
k>e msg 1
k>w msg 1
e<>s write 0.6
`,

  notes: {
    x: 'Messages that are older than 7 days. The broker deletes them, also when a slow reader has not read them.',
    o: 'The service that takes payments for orders. It only has to hand each message to the broker.',
    e: 'The service that sends the receipt email. In this story it goes down and it crashes.',
    w: 'The service that tells the kitchen staff what to pack. It must not wait for email.',
    k: 'The log on the broker. New messages go at the end and reading removes nothing.',
    p0: 'The first partition: its own log with its own order.',
    p1: 'The second partition. Both messages of order 742 are here.',
    p2: 'The third partition.',
    e1: 'A member of the email group. It reads one partition.',
    e2: 'A member of the email group. It reads one partition.',
    e3: 'A member of the email group. It reads one partition.',
    e4: 'A fourth member. There are only three partitions, so it waits as a spare.',
    l: 'The broker that takes the writes for this partition.',
    f1: 'A second broker with a copy of the partition. It can become the leader.',
    f2: 'A third broker with a copy of the partition.',
    u: 'The customer who paid for the order and expects one receipt.',
    s: 'The order ids for which an email has been sent. The email service checks it before each send.',
    eq: 'A queue for email only. A message leaves it after the answer.',
    wq: 'A queue for the warehouse, with its own copy of each message.',
  },

  tips: [
    { s: 'Email down', tag: 'Clarify', tip: 'Ask which reader may be late and which message may never be lost.', ask: 'What happens to orders while the email service is down?', say: '"I\'d let the email be late and never lose the order. The price is a server in the middle that we must run. I\'d confirm the longest outage to survive, then test it by stopping email."', avoid: '"I retry the call to email until it works, inside the order request."', why: 'Separates the slow reader from the path that takes orders.' },
    { s: 'Log', tag: 'Design', tip: 'Draw one long strip. Writes go at the right end, nothing is removed.', ask: 'Why does the broker not delete a message after one service reads it?', say: '"I\'d keep an append-only log, so a second service can read the same message later. It costs disk. I\'d watch how much disk is used and set a time limit for old messages."', avoid: '"The first reader takes the message and it is gone."', why: 'Lets many readers work at their own speed from one copy.' },
    { s: 'Places', tag: 'Whiteboard', tip: 'Draw two arrows on one log, one for each reader, at different places.', ask: 'How does the broker know what the email service has read?', say: '"I\'d store one offset for each group and partition: the next message to read. That is tiny, but a reader that saves it at the wrong time repeats or skips. I\'d test by killing it mid-batch."', avoid: '"I mark each message as read with a flag."', why: 'One number replaces a flag on each message for each reader.' },
    { s: 'Partitions', tag: 'Trade-off', tip: 'Say which order matters, then choose the key that keeps it.', ask: 'Do you need all messages in one global order?', say: '"I\'d only keep order for one order id, and use it as the key. We give up order between lanes to get more throughput. I\'d check that no single key is much busier than the others."', avoid: '"Kafka keeps all messages of a topic in order."', why: 'Buys scale by giving up only the order that nobody needs.' },
    { s: 'Groups', tag: 'Scale', tip: 'Count lanes before you add readers.', ask: 'The backlog grows. You double the readers and nothing changes. Why?', say: '"I\'d check the partition count, because each partition has one reader in a group. Extra readers sit idle. Adding lanes costs us a reshuffle of keys, so I\'d size them early and measure the lag."', avoid: '"More consumers always means more speed."', why: 'Knows the limit that makes extra readers useless.' },
    { s: 'Leader dies', tag: 'Trap', tip: 'Draw “saved” going back before the copy arrows. That gap is the loss.', ask: 'The producer got an OK, but the message is gone. How?', say: '"I\'d suspect the leader answered before the followers copied, then died. That setting buys speed at the risk of loss. I\'d check the producer\'s acks setting and kill a leader in a test."', avoid: '"If the broker said OK, the message is safe."', why: 'Shows what an acknowledgement does and does not promise.' },
    { s: 'Wait for copies', tag: 'Design', tip: 'Say both settings together: wait for in-sync copies and require two.', ask: 'Which settings protect an order message from a broker crash?', say: '"I\'d use acks=all with 3 copies and require 2 in sync. Writes get slower and can be refused when copies lag. I\'d measure the write time and alert when a copy drops out."', avoid: '"acks=all means that all three copies always have it."', why: 'Gets the in-sync detail right, which is where many answers fail.' },
    { s: 'Twice', tag: 'Debug', tip: 'Find the two actions that cannot happen together: the email and the saved offset.', ask: 'A customer got the same receipt twice. Where do you look?', say: '"I\'d look for a consumer that crashed after sending and before saving its offset. At-least-once delivery allows that repeat. I\'d compare the logs of the restart with the send times."', avoid: '"The broker is broken, it sent the message twice."', why: 'Finds the repeat in the gap between two separate actions.' },
    { s: 'Check id', tag: 'Design', tip: 'Give the order of four actions, then name the gap that remains.', ask: 'How do you avoid a second email when a message repeats?', say: '"I\'d record each order id after sending and check the list first. A crash between send and record can still repeat one mail, and I accept that risk. I\'d test it by killing the service there."', avoid: '"I turn on exactly-once in the broker, so emails cannot repeat."', why: 'Honest about the gap that no broker setting can close.' },
    { s: 'Disk', tag: 'Scale', tip: 'Multiply rate, size, seconds, days and copies, in that order.', ask: 'How much disk do you need for 7 days of messages?', say: '"I\'d estimate 5 MB per second, so 432 GB a day and about 9.1 TB with 3 copies. Longer retention costs disk. I\'d measure real message size and compression before buying."', avoid: '"Disk is cheap, so I keep everything for ever."', why: 'Turns the retention choice into a number that can be checked.' },
    { s: 'Queue', tag: 'Trade-off', tip: 'Compare by one question: may anybody need the message again?', ask: 'When would you choose RabbitMQ over a Kafka log?', say: '"I\'d pick a queue for jobs done once, and a log when others may replay. A queue loses that history, a log costs disk. Both products now have both modes, so I\'d test the one my team runs."', avoid: '"Kafka cannot work as a queue."', why: 'Chooses by need and avoids an old claim about either product.' },
    { s: 'Recap', tag: 'Signal', tip: 'Three ideas in one breath, then offer a failure.', ask: 'Summarize your design. What would you break first?', say: '"I\'d describe a log in lanes, copies that are in sync, and readers that skip repeats. The cost is slower writes and more disk. First I\'d kill a leader and a consumer and count the emails."', avoid: '"It is just a queue, nothing can go wrong."', why: 'Ends with the two crashes that test the two promises.' },
  ],

  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a message queue for order events.',
    twist: 'The email reader is down for an hour, and a broker dies just after it says “saved”.',
    answer: 'Keep an append-only log, split into partitions by order id. Each group keeps its own offset. The leader answers only when in-sync copies have the message, and readers skip repeated ids.',
    avoid: '"Each message is delivered exactly once, so readers need no checks."',
    sayInstead: '"I\'d promise at least once: wait for in-sync copies, and let each reader skip order ids it has handled. The cost is slower writes. I\'d test it by killing a leader and a reader."',
    why: 'States a promise that the design can keep, with its cost and a test.',
  },

  start: { after: ['queues', 'pubsub'], words: [['Broker', 'the server that receives and keeps the messages'], ['Log', 'a list that only grows at the end'], ['Offset', 'the number of the next message to read'], ['Partition', 'one of the separate lanes of a log']] },
  check: ['A log has 3 partitions. One consumer group has 5 readers. How many readers get messages?', '3', '5', '1', '15', 'Each partition goes to exactly one reader in the group, so two of the five readers wait without work.'],
  sources: [['Apache Kafka: Design', 'https://kafka.apache.org/41/design/design/'], ['RabbitMQ: Consumer acknowledgements and publisher confirms', 'https://www.rabbitmq.com/docs/confirms']],
  scenario: ['Parcel scans go missing', 'A parcel company loses a few scan messages each time a broker crashes. The sender gets “saved” for every one. Each partition has 3 copies and the sender uses acks=1.', 'What do you change?', 6, 'Set acks=all and require at least 2 copies in sync', 7, 'The answer comes only when two or more copies have the scan.', 'Set acks=all and keep the minimum at 1', 6, 'Healthy copies now get it first. If they all lag, the leader alone still answers.', 'Add more partitions to each topic', 'More lanes share the work. They do not add copies before the answer.', '“Saved” is only as safe as the copies behind it.'],
};
