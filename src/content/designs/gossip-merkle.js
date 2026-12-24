import { bars, card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (gossipKnow, merkleWork) => ({ gossipKnow, merkleWork });
export default {
  lesson: {
    title: 'Gossip & Merkle Trees',
    summary: 'Let 1,000 servers share news without a boss, and find one wrong row in a million with 41 checks.',
    level: 'advanced',
    metrics: ['gossipKnow', 'merkleWork'],
    legend: [['msg', 'news'], ['ping', 'are you there?'], ['req', 'compare a hash'], ['write', 'send rows'], ['kill', 'no answer'], ['heavy', 'all rows']],
    goals: [
      { text: 'Explain how gossip spreads news', step: 2 },
      { text: 'Calculate the smallest number of rounds', step: 3 },
      { text: 'Avoid a false alarm about a slow server', step: 5 },
      { text: 'Find a difference with a tree of hashes', step: 8 },
      { text: 'Say what gossip must not be used for', step: 10 },
    ],
    steps: [
      step('1,000 servers', 'setup', 'Who tells 1,000 servers?',
        ['Marta looks after 1,000 servers of a video company in Madrid. Each server must know which others are alive, so that it can ask them for films.', 'At night, server 412 dies. All others should hear of it soon. There is also a second problem. Some servers have copies of the same data, and one copy missed a few changes. How do they find out?'],
        m('nobody yet', '—'), card('Two problems', ['news must reach 1,000 servers', 'two copies must become equal', '# without one server that does it all'])),
      step('One boss', 'problem', 'A central server, or all to all?',
        ['The first idea is one central server that tells all others. If it dies, nobody hears anything. And it must send each message 1,000 times.', 'The second idea: each server asks all others each second. That makes 999 messages for each server and almost a million a second in total. The network is busy with “are you there?” and not with films.'],
        m('all, if the boss lives', '—'), table('Messages each second', ['one server', 'all'], [['Central server', 'warn:1,000', '1,000, one weak point'], ['All ask all', 'bad:999', 'bad:999,000'], ['We want', 'good:a few', 'good:some thousand']])),
      step('Tell one', 'solution', 'Each server tells one other',
        ['People in a village do it better. One hears news and tells a neighbour. Then two people know it, and each tells one more. This is <b>gossip</b>.', 'Here, each server chooses one other at random, once a second. They exchange what they know: who is alive, and since when. No list, no boss. If a server dies, the news finds another way.'],
        m('more each second', '—'), seq('The news travels', ['Server A', 'Server B', 'Server C', 'Server D'], ['0>1 green 412 is silent', '0>2 green 412 is silent', '1>3 green 412 is silent'])),
      step('Rounds', 'technique', 'Ten rounds at least',
        ['In each round, the number of servers that know can at best double: 1, 2, 4, 8. After 10 rounds it could be 1,024. So 1,000 servers need at least 10 rounds.', 'In real life it takes some more, because two servers may tell the same third one. With one round each second, all know it after some 15 to 20 seconds. And each server sends only one message a second.'],
        m('all, in about 20 s', '—'), chart('curve', 'Servers that could know', { series: [{ label: 'best case', tone: 'green', points: [[0, 1], [4, 16], [6, 64], [7, 128], [8, 256], [9, 512], [10, 1000]] }], maxX: 10, minY: 0, maxY: 1000, xLabel: 'rounds', yMaxLabel: '1,000', yMinLabel: '0' })),
      step('Wrong news', 'problem', 'A slow server is called dead',
        ['Server B asks server 77: “Are you there?” 77 is busy and answers too late. B tells the others: “77 is dead.” Bad news travels as fast as good news.', 'After 20 seconds, all servers have taken 77 off their list. But 77 works well. Its films must now come from other servers, which become slow too. One false word caused all of that.'],
        m('all know a wrong thing', '—'), seq('One late answer', ['Server B', 'Server 77', 'All others'], ['0>1 blue are you there?', '1>0~ red yes, but too late', '0>2 red 77 is dead!'])),
      step('Ask friends', 'solution', 'First ask others, then suspect',
        ['B now asks three other servers: “Can you reach 77?” If one of them gets an answer, all is fine. Perhaps only the line between B and 77 was bad.', 'If nobody gets an answer, B says “77 is <b>suspected</b>”, not “dead”. This news travels too. When 77 hears it, it says: “I am alive!” Only after some more seconds without a word is it called dead. The method SWIM works like this.'],
        m('all, few false alarms', '—'), table('What do we say about 77?', ['news', 'work goes to 77?'], [['No answer to B', 'nothing yet', 'good:yes'], ['No answer to three others', 'warn:suspected', 'warn:yes'], ['Silent for more seconds', 'bad:dead', 'bad:no']])),
      step('Two copies', 'problem', 'Two copies, one million rows',
        ['Now the second problem. Two servers hold the same table with a million rows. One was down for five minutes and missed some changes. Which rows are different?', 'The simple way: send all rows and compare. With 1 KB for each row, that is 1 GB, only to find perhaps one wrong row. And this must happen each day, for each pair of copies.'],
        m('all, few false alarms', '1 GB'), card('Compare all', ['1,048,576 rows × 1 KB', '= about 1 GB over the network', '! to find one wrong row', '# each day, for each pair'])),
      step('Hash', 'technique', 'One short number for many rows',
        ['A <b>hash</b> is a short number that is calculated from data. If one letter changes, the number is a different one. So two servers can compare one hash for the full table. Equal? Then all rows are equal.', 'Not equal? Then something is different, but where? One hash cannot say. We need hashes for halves, for quarters, and so on, down to single rows.'],
        m('all, few false alarms', '1 GB if different'), table('One hash for all rows', ['server 1', 'server 2'], [['Yesterday', 'a81f', 'good:a81f, equal'], ['Today', 'a81f', 'bad:c920, but where?']])),
      step('Tree', 'solution', 'Follow the difference down',
        ['A <b>Merkle tree</b> has a hash for each row at the bottom. Two hashes together make the one above, up to a single hash at the top. Both servers have such a tree.', 'They compare the top: different. Then the two below: the left is equal, so half of the rows need no look. They go down on the right. After 20 levels, they stand at the wrong row. That makes 41 comparisons in place of a million.'],
        m('all, few false alarms', '41 hashes, 1 row'), card('The sum', ['1,048,576 rows = 2 to the power of 20', 'top: 1 hash', '+ 20 levels × 2 hashes = 40', '= 41 comparisons, then 1 row'])),
      step('Which one', 'insight', 'The tree finds it. Who is right?',
        ['The tree shows that row 700,001 is different. It does not say which copy is right. For that, each row has a version number, and the higher one wins.', 'There is also a price. Each change of a row changes 20 hashes above it. So a database such as Cassandra builds the tree only when it starts a repair. It also uses groups of rows at the bottom, to keep the tree small.'],
        m('all, few false alarms', '41 hashes, 1 row'), table('Row 700,001', ['value', 'version'], [['Copy 1', 'warn:old title', 'warn:6'], ['Copy 2', 'good:new title', 'good:7 wins']]),
        ['tip', 'Git uses the same idea. Two folders with the same hash are equal, so it need not look inside.']),
      step('Not for all', 'tradeoff', 'Do not choose a boss by gossip',
        ['Gossip brings news to all, but not at the same moment. For some seconds, one half knows it and the other does not. For “who is alive?”, that is fine.', 'But for “who may write?”, it is not. For some seconds, two servers could both think that they are the boss. That needs a real vote, with a majority. Use gossip for news and a vote for decisions.'],
        m('all, few false alarms', '41 hashes, 1 row'), table('Gossip or vote?', ['some seconds late?', 'use'], [['Who is alive?', 'good:fine', 'gossip'], ['How full is a disk?', 'good:fine', 'gossip'], ['Who may write?', 'bad:dangerous', 'vote (consensus)']])),
      recap([['Gossip: tell one other each second.', 'News reaches 1,000 servers in some 20 seconds, without a boss.'], ['Suspect before you say “dead”.', 'Let others ask first, and let the server answer.'], ['Merkle tree: compare from the top.', 'Equal hashes need no more look. So one wrong row costs 41 checks.']],
        'Use these for large groups of equal servers. For five servers, a simple list and a full compare are enough.', m('all, few false alarms', '41 hashes, 1 row')),
    ],
  },
  story: `
a b 0,0.2 blue server Server A
b b 0,2.2 blue server Server B
c b 1.6,1.2 blue server Server C
d b 1.6,-0.4 blue server Server D
e b 1.6,2.8 yellow server Server 77
k b 3.2,1.2 orange building Central Server
x d 3.2,0.2 database Copy 1
y d 3.2,2.4 database Copy 2
r b 4.7,-0.3 purple hash Top Hash
l b 4,1.2 green hash Left Half
z b 4.7,2.7 orange hash Right Half
links a<>c
1 +a +b +c +d +e
a #b who is alive?
c #b who is alive?
a<>c msg 0.6
2 +k
cut a>c
link k>a k>b k>c k>d k>e
k #r one weak point
k !
k>a msg 1.4
k>b msg 1.4
k>c msg 1.4
k>d msg 1.4
k>e msg 1.4
3 -k
cut k>a k>b k>c k>d k>e
link a<>c a<>b a<>d c<>e
a #g tells one
c #g tells one more
a<>c msg 1
a<>b msg 1
4
a #b round 1
c #b round 2
e #b round 3
a<>c msg 1.4
a<>d msg 1.4
c<>e msg 1.4
5
link b<>e
e #a busy, answers late
b #r says: 77 is dead
a #r believes it
b<>e ping 1
b<>e kill 0.6
a<>b msg 1.4
6
b #a suspected, not dead
c #g reaches 77
e #g I am alive!
a<>b msg 1
c<>e ping 1.4
a<>c msg 1
7 -a -b -c -d -e +x +y
cut a>c a>b a>d c>e b>e
link x<>y
x #b complete?
y #r down for 5 minutes
x<>y heavy 2.4
8 +r
link x>r y>r
r #r not equal, but where?
x #b a81f
y #a c920
x>r req 1
y>r req 1
9 +l +z
cut x>r y>r x>y
link r>l r>z x..l y..z
r #r different
l #g equal: stop here
z #r different: go down
r>l req 1
r>z req 1.4
10 -r -l -z
cut r>l r>z x>l y>z
link x<>y
x #a row 700,001: version 6
y #g row 700,001: version 7
x<>y write 0.8
11 -x -y +a +b +c +d
cut x>y
link a<>c a<>b a<>d
a #a I am the boss
c #a no, I am
b #g who is alive? fine
a<>c msg 1
a<>b msg 1
a<>d msg 1
12 +x +y
link x<>y
a #g tells one other
b #g suspects first
x #g compares the top
y #g gets one row
a<>c msg 1
a<>b msg 1
a<>d msg 1
x<>y req 1
`,
  notes: {
    a: 'One of 1,000 equal servers. Once a second it tells one other what it knows.',
    b: 'The server that asked 77 and got no answer in time.',
    c: 'A server that has another way to 77. It can ask for server B.',
    d: 'One more server of the group. News reaches it after a few rounds.',
    e: 'A server that works, but is slow for a moment.',
    k: 'One server that tells all others. If it stops, no news travels.',
    x: 'One copy of the table with a million rows.',
    y: 'The other copy. This server and copy 1 must hold the same rows.',
    r: 'One short number for the full table. If it is equal on both sides, all rows are equal.',
    l: 'The hash of the first half of the rows.',
    z: 'The hash of the second half. Here the two servers differ.',
  },
  tips: [
    tip('1,000 servers', 'Clarify', 'Ask how late the news may be. The answer opens the door for gossip.', 'How should 1,000 servers learn that one has died?', 'I\'d ask how many seconds late is fine. If 20 seconds are, gossip works without a central part. For five servers I\'d keep a plain list. I\'d measure how long news takes in a test group.', 'Each server checks all others.', 'A soft time limit makes a simple design possible.'),
    tip('One boss', 'Scale', 'Multiply: 1,000 servers times 999 others.', 'Why not let each server ask all others?', 'I\'d count 999,000 messages a second for 1,000 servers, and four times as many for 2,000. For ten servers it\'s fine and very fast. I\'d state the group size where I\'d change.', 'The messages are small, so it is no problem.', 'The square hides behind small numbers.'),
    tip('Tell one', 'Whiteboard', 'Draw four points. Add one arrow for each point in each round.', 'How does gossip work?', 'I\'d say each server picks one other at random each second and both share what they know. It needs no boss, but nobody knows when all have heard. I\'d log one test message and see its path.', 'One server sends the news to all.', 'A simple rule for each server gives a strong whole.'),
    tip('Rounds', 'Scale', 'Double until you pass the group size. Then say “at least”.', 'How long until 1,000 servers know the news?', 'I\'d double: 10 rounds at the very least, as two to the power of 10 is 1,024. Random picks repeat, so I\'d plan for about twice that. I\'d measure it for the slowest server, not for the average.', 'Exactly 10 seconds.', 'A lower limit is honest, an exact number is not.'),
    tip('Wrong news', 'Trap', 'Say that false news travels as fast as true news.', 'What is the worst thing that gossip can spread?', 'I\'d say a false death. A busy server is taken off all lists, and its work falls on others, who get slow too. I\'d slow one server down on purpose and count how many call it dead.', 'It uses too much network.', 'Looks at wrong data and not only at load.'),
    tip('Ask friends', 'Design', 'Name the three states: alive, suspected, dead.', 'How do you stop a false alarm?', 'I\'d ask a few others to try, then say “suspected” and give it time to answer. A truly dead server is then found some seconds later. I\'d tune that time with real pauses from our logs.', 'I\'d wait one minute before each alarm.', 'A second path first, then a chance to answer.'),
    tip('Two copies', 'Scale', 'Say the waste: 1 GB to find one row.', 'How do you check that two copies are equal?', 'I\'d not send all rows: a million of 1 KB is 1 GB for each check. For a small table that\'s fine and simple. For large ones I\'d compare hashes, and test with one row that I change by hand.', 'I\'d compare the number of rows.', 'An equal count does not mean equal rows.'),
    tip('Hash', 'Whiteboard', 'Show two hashes: equal means stop, different means look.', 'What can one hash of a table tell you, and what not?', 'I\'d say if all rows are equal, but not where they differ. Both sides must read rows in the same order, or the hash is always different. I\'d test that with two equal tables first.', 'It shows which row is wrong.', 'Knows the limit that leads to the tree.'),
    tip('Tree', 'Whiteboard', 'Walk down one path aloud and count two hashes for each level.', 'How does a Merkle tree find one wrong row in a million?', 'I\'d compare the top, then go down only where hashes differ: 1 plus 2 times 20 is 41. If many rows differ, the gain gets smaller. I\'d count the hashes in a test with one and with 1,000 wrong rows.', 'It sorts the rows and does a binary search.', 'Can explain the number and when it no longer holds.'),
    tip('Which one', 'Trap', 'Separate two questions: where is the difference, and who is right?', 'The tree shows a different row. Which copy do you keep?', 'I\'d look at the version of the row, because the tree knows only that they differ. A deleted row is a special case: without a mark, the repair brings it back. I\'d test exactly that.', 'The copy on the first server.', 'Remembers deleted rows, the classic mistake.'),
    tip('Not for all', 'Trade-off', 'Ask: what happens if two servers believe different things for ten seconds?', 'Can you choose a leader with gossip?', 'I\'d say no. For some seconds two servers could both think they lead, and both would write. A vote with a majority costs more messages, but gives one answer. I\'d cut the network in half as a test.', 'Yes, in the end all agree.', 'Knows the difference between news and a decision.'),
    tip('Recap', 'Signal', 'Finish with one line for each: news without a boss, differences without all rows.', 'Where would you use gossip and Merkle trees?', 'I\'d use gossip for “who is alive” in large groups, and Merkle trees to repair copies. Both are too much for five servers. I\'d first look if our database has them already, as Cassandra does.', 'In each distributed system.', 'Fits the tool to the size of the group.'),
  ],
  lens: {
    levels: ['Senior', 'Staff'],
    ask: 'How do 1,000 servers know who is alive, and how do two copies find their differences?',
    twist: 'A busy server answers late, and all others call it dead.',
    answer: 'Each server tells one other each second. Before “dead”, others ask too and the server may answer. Two copies compare hashes from the top of a tree and send only the wrong rows.',
    avoid: '"A master server checks all others each second."',
    sayInstead: '"I\'d use gossip, with a suspected state before dead. News is some 20 seconds late, so I\'d never choose a leader this way. For copies I\'d compare a hash tree. I\'d test with one slow server and one changed row."',
    why: 'Knows how it scales, where it fails and what it must not decide.',
  },
  start: { after: ['consistent-hashing', 'consensus'], words: [['Round', 'one time that each server talks to one other'], ['Suspected', 'silent, but not yet called dead'], ['Hash', 'a short number that is calculated from data'], ['Copy', 'the same data on a second server']] },
  check: ['Two copies of a table compare their Merkle trees. The hash at the top is equal. What must they do next?', 'Nothing, all rows are equal', 'Compare the two halves below the top', 'Send the newest rows to be safe', 'Compare the version of each row', 'The top hash is calculated from all rows. If it is equal on both sides, nothing below can be different.'],
  sources: [['SWIM: Group membership that scales (paper)', 'https://www.cs.cornell.edu/projects/Quicksilver/public_pdfs/SWIM.pdf'], ['Dynamo: Amazon’s key-value store (paper)', 'https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf']],
  scenario: ['The backup takes the full night', 'A company has two copies of 4 million documents in two cities. Each night, the program sends all of them to compare. The line is full until morning. Usually, only ten documents are different.', 'What do you change?', 7, 'Compare a tree of hashes from the top', 9, 'Equal branches need no more look. Only some hundred hashes and ten documents travel.', 'Compare one hash for all documents', 8, 'On a quiet day, that saves all the work. After one change, it cannot say where to look.', 'Buy a line with twice the speed', 'It ends at 3 in the morning now. Next year, with more documents, the problem is back.', 'Do not send what is equal. Let short numbers show the difference.'],
};
