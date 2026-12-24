import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (fsTime, fsRare) => ({ fsTime, fsRare });
export default {
  lesson: {
    title: 'Design BitTorrent',
    summary: 'Send one large file to many computers by letting each one pass on the pieces that it has.',
    level: 'advanced',
    metrics: ['fsTime', 'fsRare'],
    legend: [['req', '“who has the file?”'], ['res', 'addresses'], ['write', 'a piece of the file'], ['push', 'piece for piece'], ['ping', '“I have these pieces”'], ['poison', 'a false piece'], ['kill', 'refused'], ['empty', 'no answer']],
    goals: [
      { text: 'Calculate why one server is slow for many', step: 1 },
      { text: 'Use the upload of each computer', step: 3 },
      { text: 'Check a piece from a stranger', step: 6 },
      { text: 'Choose which piece to load next', step: 8 },
      { text: 'Reward those who give', step: 9 },
    ],
    steps: [
      step('100 computers', 'setup', 'One file for a hundred computers',
        ['Tendai looks after the computers of a college in Harare. The class starts at ten. Until then, each of the 100 computers needs a new system, a file of 4 GB.', 'The file is free, and one server has it. All computers want exactly the same bytes at the same time. That looks like the hard part. In this lesson, it becomes the answer.'],
        m('unknown', '1'), card('The task', ['file: 4 GB', 'computers: 100', 'server line: 1 Gbit a second', '! ready before ten'])),
      step('One server', 'problem', 'The server needs 57 minutes',
        ['Each computer loads the file from the server. The server sends the same 4 GB a hundred times. Its line can send 1 Gbit a second, and all 100 share it.', 'That takes 3,436 seconds, or 57 minutes. With 200 computers, it takes twice as long. Each computer also has a line of its own that could send. During this hour, those 100 lines do nothing.'],
        m('57 minutes', '1'), card('The sum', ['100 × 4 GB = 3,436 Gbit', '÷ 1 Gbit a second', '= 3,436 seconds, 57 minutes', '# twice the computers, twice the time'])),
      step('Pieces', 'technique', 'Cut the file into pieces',
        ['A computer with half of a file cannot use it. But it can already give something to others, if we cut the file into numbered pieces.', 'We choose 256 KB for each piece. That makes 16,384 pieces. A computer can load them in any order, from anybody, and put them in the right place. A computer with 1% of the file has 164 pieces that others may still need.'],
        m('57 minutes', '1'), card('The file in pieces', ['4 GB ÷ 256 KB = 16,384 pieces', 'piece 0, piece 1, … piece 16,383', 'any order, from anybody', '= after 1%: 164 pieces to give'])),
      step('Swarm', 'solution', 'Each computer also gives',
        ['Now the server sends different pieces to different computers. Computer 1 gets piece 7, computer 2 gets piece 90. Then they swap. Such a group is called a <b>swarm</b>, and each computer in it is a <b>peer</b>.', 'If each peer sends 20 Mbit a second, the 100 peers add 2 Gbit. With the server, that is 3 Gbit. The class is ready after 19 minutes, at best. More computers now bring more speed.'],
        m('19 minutes at best', '1 and growing'), chart('bars', 'Minutes until all have the file', { bars: [{ label: 'server only', from: 0, to: 57, note: '57', tone: 'red' }, { label: 'swarm', from: 0, to: 19, note: '19', tone: 'green' }] })),
      step('Tracker', 'technique', 'Who else has this file?',
        ['A new computer knows nobody. It asks a <b>tracker</b>, a small server with a list. The tracker answers: “these 50 computers are in the swarm”. It never sends a piece of the file.', 'The computer calls some of them. Each one says which pieces it has. From now on, they talk without the tracker. When a peer gets a new piece, it tells its neighbours in a few bytes.'],
        m('19 minutes at best', 'growing'), seq('A new computer', ['New', 'Tracker', 'Peer 12'], ['0>1 blue who has file 5a9c?', '1>0 green 50 addresses', '0>2 blue hello, what do you have?', '2>0 green pieces 7, 90, 412'])),
      step('False piece', 'problem', 'A stranger sends false bytes',
        ['Tendai opens the swarm to other colleges. One computer out there has a broken disk, or bad plans. It sends piece 412 with wrong bytes.', 'Computer 8 puts it in place and passes it on. Now several copies of the file are damaged. The system starts and crashes, and nobody knows why. We trust strangers with a file that will run on each computer of the college.'],
        m('19 minutes, but broken', 'growing'), seq('A bad piece travels', ['Stranger', 'Computer 8', 'Computer 9'], ['0>1 red piece 412, wrong', '1>2 red piece 412, wrong', '2>2 red system crashes'])),
      step('Check it', 'solution', 'A short number for each piece',
        ['The maker of the file calculates a <b>hash</b> for each piece, a short number that changes with each byte. All hashes go into a small torrent file, 320 KB for our 4 GB. Tendai gets it from the site that he trusts.', 'Each computer checks a piece before it uses it or offers it. If the hash is wrong, the piece is thrown away and loaded from another peer. So the bytes can come from anybody.'],
        m('19 minutes at best', 'growing'), card('Piece 412', ['torrent file says: 9b3e…', 'from the stranger: 11d0… → away', 'from peer 12: 9b3e… → good', '= 16,384 hashes × 20 bytes = 320 KB']),
        ['insight', 'Trust one small file, and you can take the large one from strangers.']),
      step('Last piece', 'problem', 'All stop at 99.99%',
        ['The computers take the pieces in order: 0, 1, 2 and so on. So everybody has the beginning, and the end is only on the server.', 'At 9:40, the server goes down. All 100 computers have the pieces 0 to 16,382. Nobody has the last one. They can swap as much as they want, but one piece does not exist in the swarm. Nobody has a complete file.'],
        m('never: 1 piece missing', '0'), table('9:40, the server is gone', ['in how many computers'], [['Piece 0', 'good:100'], ['Piece 16,382', 'good:100'], ['Piece 16,383', 'bad:0']])),
      step('Rarest first', 'solution', 'Take the rarest piece first',
        ['Each computer knows what its neighbours have. It counts the copies of each piece and loads the one with the fewest. This is called <b>rarest first</b>.', 'A rare piece gets copies quickly, so it is soon not rare. The copies of all pieces grow at the same speed. If the server leaves early, there is a good chance that the swarm has everything. It also means that neighbours have different pieces to swap.'],
        m('19 minutes at best', '9 and growing'), table('What does computer 8 load next?', ['copies near it', 'order'], [['Piece 7', '41', 'later'], ['Piece 90', '12', 'later'], ['Piece 16,383', 'bad:1', 'good:now']])),
      step('Fair swap', 'technique', 'Give to those who give',
        ['Some computers only take. If all did this, we would have only the server again. So each peer prefers those who send it the most.', 'Every ten seconds, it looks at who gave most, and sends to these few. To the others, it says “not now”. One place is free for a random peer, and it changes every 30 seconds. So a new computer without pieces gets its first ones, and good partners can be found.'],
        m('19 minutes at best', 'growing'), table('Computer 8, the last ten seconds', ['gave me', 'gets'], [['Peer 12', '4 MB', 'good:yes'], ['Peer 30', '3 MB', 'good:yes'], ['Peer 55', 'bad:0', 'not now'], ['Peer 71 (new)', '0', 'good:yes, by chance']])),
      step('No tracker', 'solution', 'The list moves into the swarm',
        ['The tracker is small, but it is one machine. If it is down, new computers find nobody. So the peers keep the list themselves. Each one holds a small part of it.', 'Files and peers get numbers from the same range. The peers with numbers close to the number of a file keep its list. To find them, you ask someone closer, and they name someone closer still. This is a <b>distributed hash table</b>. Each question about halves the distance.'],
        m('19 minutes at best', 'growing'), seq('Find the list for file 5a9c', ['Computer 8', 'Peer 1f…', 'Peer 5a…'], ['0>1 blue who is close to 5a9c?', '1>0 green ask 5a…', '0>2 blue who has 5a9c?', '2>0 green these 50 computers']),
        ['tip', 'One known peer is enough to get in. Programs keep a few addresses from the last time.']),
      recap([['More takers, more givers.', 'Cut the file into pieces, and each computer passes them on.'], ['Check each piece.', 'The hash from a trusted small file makes strangers safe.'], ['Keep all pieces alive.', 'Take the rarest first, and give to those who give.']],
        'Use this for one large file and many computers at the same time. For a small file or few users, a normal server is simpler.', m('19 minutes at best', 'growing')),
    ],
  },
  story: `
o b 1.6,-0.4 blue server Server|has the full file
t b 0,-0.4 purple listOrdered Tracker|only a list
a b 0,1.1 orange cpu Computer 1
b b 1.6,1.1 orange cpu Computer 2
c b 3.2,1.1 orange cpu Computer 3
e b 1.6,2.6 orange cpu Computer 4
x b 4.6,1.1 yellow user Stranger
h b 3.2,-0.4 green fileKey Torrent File|320 KB
links o>a o>b o>c
1 +o +a +b +c
o #b 4 GB
b #b 100 computers wait
o>a write 1
o>b write 1
o>c write 1
2
o #r sends it 100 times
o !
b #a own line does nothing
o>a write 2
o>b write 2
o>c write 2
3
o #b 16,384 pieces
a #b piece 7
b #b piece 90
c #b piece 412
o>a write 1
o>b write 1
o>c write 1
4 +e
link a<>b b<>c b<>e
a #g gives 7
b #g gives 90
c #g gives 412
e #g gets all three
o>a write 1
o>c write 1
a<>b push 2
b<>c push 2
b<>e push 2
5 +t
link a<>t
t #g 50 addresses
a = Computer 101|new here
a #b who has the file?
a<>t res 1
a<>b ping 1
b<>c push 1.5
b<>e push 1.5
6 -t +x
link x>c
x #r false piece 412
c #r passes it on
e #r crashes
x>c poison 1.5
b<>c poison 1
b<>e poison 1
a<>b push 1
7 +h
link h>c
h #g hash for each piece
c #g wrong hash: away
x #a not used any more
h>c res 0.6
x>c kill 1
b<>c push 1.5
a<>b push 1.5
b<>e push 1.5
8 -x -h
o !!
o #r had the last piece
a #a all but one
b #a all but one
c #a all but one
e #a all but one
a<>b ping 1
b<>c ping 1
b<>e ping 1
9
b #g the rarest is next
c #g piece 16,383
a #g piece 90
o>c write 1
o>a write 1
a<>b push 1.5
b<>c push 1.5
b<>e push 1.5
10
a #g gives much, gets much
c #g gives much, gets much
e #a only takes: not now
b<>e kill 0.6
a<>b push 2
b<>c push 2
o>b write 0.7
11
a #g keeps a part of the list
c #g keeps a part of the list
b #b asks someone closer
a<>b res 1
b<>c res 1
b<>e push 1
12 +h
link h>c
h #g trust this small file
b #g takes the rarest
a #g gives while it takes
h>c res 0.4
o>a write 0.7
a<>b push 2
b<>c push 2
b<>e push 2
`,
  notes: {
    o: 'The first computer with the full file. It needs to send each piece at least once.',
    t: 'It knows which computers want the same file. It never sends a piece.',
    a: 'One of the 100 computers in the class. It loads pieces and passes them on.',
    b: 'A computer in the middle of the swarm. It talks with several neighbours.',
    c: 'A computer that checks each piece before it uses it or offers it.',
    e: 'A computer that gets its pieces only from others, not from the server.',
    x: 'A computer that nobody knows. Its pieces can be good or false.',
    h: 'A small file with the hash of each piece. It must come from a site that you trust.',
  },
  tips: [
    tip('100 computers', 'Clarify', 'Ask if all want the same file at the same time. That is the key.', 'What do you ask before you send a file to a hundred computers?', 'I\'d ask for the size, the number of computers, the time limit and if they can talk to each other. Some networks block that, which would end the idea. I\'d test two computers first.', 'I ask for a faster server.', 'Finds the fact that changes the design.'),
    tip('One server', 'Whiteboard', 'Divide the full amount by the line: 3,436 Gbit by 1 Gbit a second.', 'How long does one server need for 100 copies of 4 GB?', 'I\'d calculate 100 × 4 GB ÷ 1 Gbit a second, about 57 minutes. The time grows with each computer. The upload of the clients is not used, so I\'d measure how fast they can send.', 'As long as one copy, because they load at once.', 'Shows the limit with one short sum.'),
    tip('Pieces', 'Trade-off', 'Compare small and large pieces: more hashes, or more lost work.', 'How large do you make a piece?', 'I\'d take 256 KB, so 16,384 pieces. Smaller ones need a larger list of hashes, and larger ones waste more when a piece is bad. I\'d test two sizes on the real network.', 'One piece for each computer.', 'Sees that the size pays in two directions.'),
    tip('Swarm', 'Scale', 'Say what each new computer adds: work and also speed.', 'What happens when 1,000 computers come and not 100?', 'I\'d expect about the same time, because each one also sends. With one server, it would be ten times longer. Home lines send slowly, so I\'d measure the upload and not trust the best case.', 'The server gets ten times slower.', 'Understands that the capacity grows with the demand.'),
    tip('Tracker', 'Trap', 'Say it clearly: the tracker sends addresses, never the file.', 'What does the tracker do?', 'I\'d say it keeps the list of computers for one file. It is small and cheap, but new computers need it. I\'d test the swarm with the tracker off: those inside go on, new ones cannot join.', 'It stores the file and sends it.', 'Separates finding a partner from moving the data.'),
    tip('False piece', 'Trap', 'Ask how a computer knows that a piece is right.', 'You load a file from strangers. What can go wrong?', 'I\'d expect wrong bytes, by accident or on purpose, and they spread when a peer passes them on. A check at the end finds it too late. I\'d test with one peer that sends random bytes.', 'Nothing, the network checks the bytes.', 'Doubts the data and not only the connection.'),
    tip('Check it', 'Design', 'Draw the small trusted file and the large file from strangers.', 'How can you trust a piece from a stranger?', 'I\'d compare its hash with the torrent file, which comes from a trusted site. If it is wrong, I drop it and load it elsewhere. All trust is in that small file, so I\'d protect it and test a false piece.', 'I load only from known computers.', 'Makes the trust small and easy to protect.'),
    tip('Last piece', 'Debug', 'Count the copies of each piece, not the percent of each computer.', 'All computers stop at 99.99%. Why?', 'I\'d count the copies of each piece. If one has zero copies, no swap can help. Loading in order causes that, because the end stays rare. I\'d test by stopping the server at 90%.', 'The network is too slow at the end.', 'Looks at the swarm, not at one computer.'),
    tip('Rarest first', 'Design', 'Say the rule in four words: fewest copies go first.', 'Which piece does a computer load next?', 'I\'d take the piece with the fewest copies among my neighbours. That keeps all pieces alive if a peer leaves. For a video that plays now, the order matters more. I\'d test both with a server that stops.', 'The next one in the file.', 'Protects the whole swarm with a local rule.'),
    tip('Fair swap', 'Trade-off', 'Name both rules: give to those who give, and one place by chance.', 'Why would anybody upload?', 'I\'d send to the few who gave me most in the last ten seconds. One place goes to a random peer, so newcomers can start. Slow lines get less, which is the cost. I\'d test a peer that only takes.', 'The program forces them to upload.', 'Makes sharing the best plan for each one.'),
    tip('No tracker', 'Scale', 'Say that each peer keeps a small part of the list.', 'The tracker is down. How do new computers join?', 'I\'d use a distributed hash table: the peers whose numbers are near the file number keep its list. Each question comes closer. Finding takes longer than one server, so I\'d measure the time of the first join.', 'They wait until the tracker is back.', 'Removes the last single machine from the design.'),
    tip('Recap', 'Signal', 'Finish with pieces, hashes and rarest first. Then say when not to use it.', 'When do you not use a swarm?', 'I\'d not use it for small files, few users or data that not all may see. A normal server is simpler there. For 100 computers and one file, I\'d use it, and test with a server that stops early.', 'I always use it, because it is faster.', 'Knows the limits of the pattern.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a system that sends a 4 GB file to many computers without a large server.',
    twist: 'The only computer with the last piece goes offline.',
    answer: 'Cut the file into pieces with a hash for each. Each computer passes on what it has. Load the rarest piece first, give to those who give, and find partners with a tracker or a distributed table.',
    avoid: '"Put the file on a CDN and hope that it is fast."',
    sayInstead: '"I\'d cut the file into pieces, check each with a hash, and let each computer pass them on. Rarest first keeps all pieces alive. It depends on the upload of the peers, so the 19 minutes are a best case. I\'d test it with a server that stops early."',
    why: 'Uses the demand itself as capacity and plans for loss.',
  },
  start: { after: ['cdn', 'gossip-merkle'], words: [['Peer', 'a computer that takes and gives'], ['Swarm', 'all peers of one file'], ['Hash', 'a short number that changes with each byte'], ['Tracker', 'a server that knows who is in the swarm']] },
  check: ['Your neighbours have piece 5 thirty times, piece 9 eight times and piece 2 once. Which one do you load first?', 'Piece 2, it is the rarest', 'Piece 5, because many can send it', 'Piece 9, in the middle of the two', 'Piece 2 last, because only one has it', 'If the one owner leaves, piece 2 is gone. A second copy makes the swarm safe.'],
  sources: [['BEP 3: The BitTorrent protocol', 'https://www.bittorrent.org/beps/bep_0003.html'], ['Bram Cohen: Incentives build robustness in BitTorrent', 'https://bittorrent.org/bittorrentecon.pdf']],
  scenario: ['The update for the trams', 'A city sends an update to 300 trams at night. The trams swap pieces in the depot, each from the first to the last. At 4:00, the server fails. All trams miss the same last piece.', 'What do you change for the next update?', 8, 'Let each tram load the rarest piece first', 9, 'All pieces get copies early. When the server fails, the trams have them all.', 'Check each piece with a hash', 7, 'That finds false pieces. The missing piece is still missing.', 'Make the last piece smaller', 'It is still only on the server.', 'Do not let one piece stay rare. Copy the rarest first.'],
};
