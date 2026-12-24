import { card, chart, recap, step } from './helpers.js';

const cells = (label, list) => ({ label, cells: list.map(([text, tone = 'neutral']) => ({ text, tone })) });

export default {
  lesson: {
    title: 'Design Live Comments',
    summary: 'Bring one comment to a million screens in about a second, and stay calm when thousands of people type at once.',
    level: 'intermediate',
    metrics: ['commentLoad', 'commentDelay'],
    legend: [['req', 'request from a phone'], ['write', 'save'], ['msg', 'one comment, one copy'], ['push', 'sent to phones'], ['heavy', 'flood of comments']],
    goals: [
      { text: 'Send a comment to phones without asking each second', step: 2 },
      { text: 'Fan out through gateways and watch only the videos in use', step: 5 },
      { text: 'Choose and batch comments when too many arrive', step: 8 },
      { text: 'Survive a dead gateway and continue without gaps', step: 10 },
    ],
    steps: [
      step('One comment', 'setup', 'One comment, a million screens',
        ['Meera streams the last over of a cricket final. One million people watch. Arjun types “what a catch!” and taps Send.', 'The other viewers must see it in about a second. A comment that comes a minute late talks about an old ball. How does one line of text reach a million phones so fast?'],
        { commentLoad: '—', commentDelay: '—' }, card('What the system must do', ['take a comment from any viewer', 'show it to the others in about a second', 'keep it for later', '! 1,000,000 people watch at once'])),
      step('Polling', 'problem', 'Each phone asks again and again',
        ['The first idea: each phone asks the server each second, “any new comments?”. This is <b>polling</b>. Most of the time, the answer is “no”.', 'With a million phones, that is a million questions each second. The server is busy saying “no”. Arjun’s comment can still wait almost a second for the next question.'],
        { commentLoad: 'polls all at once', commentDelay: 'late: up to 1 s more' }, chart('seq', 'Most questions find nothing', { actors: ['Phone', 'Server'], messages: [{ from: 0, to: 1, label: 'new?', tone: 'blue' }, { from: 1, to: 0, label: 'no', tone: 'gray', dashed: true }, { from: 0, to: 1, label: 'new?', tone: 'blue' }, { from: 1, to: 0, label: 'no', tone: 'gray', dashed: true }, { from: 0, to: 1, label: 'new?', tone: 'blue' }, { from: 1, to: 0, label: '1 new', tone: 'green' }] })),
      step('Open line', 'solution', 'Keep a line open and send',
        ['Turn it around. Each phone opens one connection and leaves it open. When a comment arrives, the server sends it down that line. Nobody has to ask.', 'A simple way is <b>Server-Sent Events</b> (SSE): the server keeps writing into one long web response. Arjun sends his comment with a normal request.'],
        { commentLoad: 'one for each viewer', commentDelay: 'at once' }, card('Two directions', ['up: Arjun posts a normal request', 'down: the server pushes on the open line', '= no empty questions']),
        ['insight', 'LinkedIn chose SSE for its instant messages, because it works over normal web traffic.']),
      step('Gateways', 'technique', 'One server cannot hold every line',
        ['Each open line uses memory and other limited parts of a server. So we add servers whose only job is to hold lines. Such a server is a <b>gateway</b>.', 'Say one gateway holds 100,000 lines. Then 1,000,000 ÷ 100,000 = 10 gateways. The diagram shows the first and the last one. Arjun’s comment must now reach all ten.'],
        { commentLoad: 'split over 10', commentDelay: 'at once' }, card('How many gateways', ['1,000,000 viewers', '÷ 100,000 lines on one gateway', '= 10 gateways', '# add spare room on top']),
        ['tip', 'LinkedIn reported 100,000 open connections on each of its machines. Measure your own limit.']),
      step('Fan-out', 'solution', 'One copy to each gateway',
        ['The comment server should not know a million phones. It hands each comment to a <b>dispatcher</b>, a server that only knows the gateways.', 'The dispatcher sends one copy to each gateway: 10 copies for Arjun’s comment. Each gateway then makes the copies for its own phones. The work spreads in two steps, like a tree.'],
        { commentLoad: '10 copies, then phones', commentDelay: 'at once' }, chart('matrix', 'Who makes which copies', { cols: ['sends to', 'copies'], rows: [cells('Dispatcher', [['10 gateways'], ['10', 'good']]), cells('Each gateway', [['its phones'], ['100,000', 'info']])] })),
      step('Subscribe', 'technique', 'Send only where someone watches',
        ['The site has many live videos, not only the match. A gateway tells the dispatcher which videos its phones watch. We say that the gateway <b>subscribes</b> to those videos.', 'A comment on a chess stream that nobody watches stops at the dispatcher. No gateway gets it. The gateway keeps its own list: this line watches this video.'],
        { commentLoad: 'watched videos only', commentDelay: 'at once' }, card('Two small lists', ['dispatcher: video → gateways', 'gateway: video → open lines', 'cricket: Gateway 1, Gateway 10', 'chess: nobody → send nothing'])),
      step('Save first', 'technique', 'Save the comment, then send it',
        ['A phone can be in a tunnel when Arjun’s comment passes. So the comment server first saves the comment, and only then gives it to the dispatcher.', 'Each comment gets an id number that only goes up for this video. Phones sort by the id. A small difference in order between two viewers does no harm.'],
        { commentLoad: 'watched videos only', commentDelay: 'at once' }, card('One saved comment', ['video: cricket final', 'id: 812', 'author: Arjun', 'text: what a catch!', '# save, then fan out']),
        ['warn', 'If you send first and the save fails, people saw a comment that no longer exists.']),
      step('Comment flood', 'problem', 'Thousands of people type at once',
        ['A wicket falls. Now the audience types 5,000 comments each second. Send each one to each viewer: 5,000 × 1,000,000 = 5 billion deliveries each second.', 'The gateways fall behind, and Arjun sees comments about an old ball. And nobody can read 5,000 lines a second. The system works hard for text that flies past.'],
        { commentLoad: '5 billion', commentDelay: 'late: queues fill' }, card('If everyone gets everything', ['5,000 comments/s', '× 1,000,000 viewers', '! = 5,000,000,000 deliveries/s', 'a person reads only a few lines a second'])),
      step('Pick ten', 'solution', 'Show ten, send them together',
        ['Each gateway picks at most 10 comments each second and sends them in one <b>batch</b>, one message with many comments. All comments stay saved.', 'A price is different: the newest price replaces the old ones. A comment replaces nothing, so “latest only” loses whole voices. We choose what to skip on purpose. Arjun always sees his own comment.'],
        { commentLoad: '1 million batches', commentDelay: 'about 1 s' }, card('The sum (200 bytes a comment)', ['all: 5,000 × 200 B = 1 MB/s = 8 Mbit/s', '× 1,000,000 viewers = 8 Tbit/s', 'ten: 10 × 200 B = 2,000 B/s = 16 kbit/s', '× 1,000,000 viewers = 16 Gbit/s', '= 500 times less']),
        ['tip', 'The 200 bytes and the 10 comments are example inputs. Headers are not counted.']),
      step('Gateway dies', 'problem', 'A hundred thousand phones return at once',
        ['Gateway 1 stops. Its 100,000 phones lose their line. Each one tries to connect again in the same moment. This is a <b>reconnect storm</b>.', 'The other gateways may already be full. The new connections push them over, and then their phones reconnect too. Arjun’s screen stops in the middle of the over.'],
        { commentLoad: 'reconnects all at once', commentDelay: 'lost for some viewers' }, card('One failure spreads', ['1 gateway dies', '100,000 phones connect again, together', 'the other 9 take about 11,000 more each', '! full gateways fail next']),
        ['warn', 'Test this on purpose. Stop a gateway during a load test and watch the others.']),
      step('Come back', 'solution', 'Wait a random time, then continue',
        ['Each phone waits a random time, for example 0 to 5 seconds. After a failed try, it waits longer. This is <b>backoff</b>. A spare gateway has room for them.', 'Arjun’s phone says, “My last comment was 812.” The new gateway takes the newer comments from the store and sends them. The browser can send that id by itself, but the server must still keep the comments.'],
        { commentLoad: 'spread over seconds', commentDelay: 'short pause' }, chart('seq', 'Continue from the last id', { actors: ['Phone', 'Spare gateway'], messages: [{ from: 0, to: 1, label: 'after 812', tone: 'blue' }, { from: 1, to: 0, label: '813', tone: 'green' }, { from: 1, to: 0, label: '814', tone: 'green' }, { from: 1, to: 0, label: 'live again', tone: 'green', dashed: true }] }),
        ['insight', 'Plan the room before the failure: with 11 gateways, 10 can still hold all 1,000,000 phones.']),
      recap([['Push, in a tree.', 'One copy goes to each gateway that watches the video, and the gateway copies it to its phones.'], ['Save all, show some.', 'In a flood, send a few comments in a batch. Your own comment always shows.'], ['Expect them back.', 'Phones wait a random time and continue from the last comment id.']],
        'Use this when many people watch one fast stream. For a small private chat, deliver every message and drop none.', { commentLoad: '1 million batches', commentDelay: 'about 1 s' }),
    ],
  },

  story: `
m p 1.5,-0.4 Meera
a p 0,0 Arjun
all c 3.2,1.3 12 1,000,000 viewers
s b 0,1.3 blue server Comment API|takes comments
d d 0,2.8 database Comment Store
f b 1.5,1.3 purple share Dispatcher|knows the gateways
e p 1.5,-0.4 Chess Player
g1 b 3,0 orange radio Gateway 1|holds open lines
g2 b 3,2.6 orange radio Gateway 10|holds open lines
g3 b 3,1.3 green radio Spare Gateway|has free room
v1 c 4.4,0 7 Phones on 1
v2 c 4.4,2.6 7 Phones on 10
links m>all a..all a>s all>s
1 +m +a +all
a #b what a catch!
all = must see it in 1 s
m>all push 1.5
a>all msg 0.8
2 -m +s
cut m>all a>all
all = 1,000,000 viewers
s #r busy saying no
s !
all #a asks each second
a>s write 0.8
all<>s req 6
3
cut all>s
link s>all
s #g sends when there is news
all #g line stays open
a>s write 0.8
s>all push 1.5
4 -all +g1 +g2 +v1 +v2
link s>g1 s>g2 g1>v1 g2>v2
g1 #g 100,000 lines
g2 #g 100,000 lines
s #a must reach all ten
a>s write 0.8
s>g1 msg 0.8
s>g2 msg 0.8
g1>v1 push 2
g2>v2 push 2
5 +f
cut s>g1 s>g2
link s>f f>g1 f>g2
f #g 10 copies, not a million
g1 #b copies for its phones
a>s>f msg 0.8
f>g1 msg 0.8
f>g2 msg 0.8
g1>v1 push 2.5
g2>v2 push 2.5
6 +e
link e>f
e #a comments on chess
f #g chess: no viewers, stop
g1 #b asked for cricket only
g2 #b asked for cricket only
e>f msg 1.2
a>s>f msg 0.8
f>g1 msg 0.8
f>g2 msg 0.8
g1>v1 push 2
g2>v2 push 2
7 -e +d
link s>d
d #g comment 812 saved
s #a save, then send
a>s write 1
s>d write 1
s>f msg 1
f>g1 msg 0.8
f>g2 msg 0.8
g1>v1 push 2
g2>v2 push 2
8
s #a 5,000 comments a second
f !
g1 !
g2 !
g1 #r falls behind
g2 #r falls behind
v1 = 5,000 lines a second
a>s heavy 5
s>f heavy 5
f>g1 heavy 5
f>g2 heavy 5
g1>v1 heavy 7
g2>v2 heavy 7
s>d write 3
9
g1 #g picks 10 a second
g2 #g picks 10 a second
v1 = 1 batch a second
v2 = 1 batch each, too
a #b own comment shows
d #g keeps all 5,000
a>s write 3
s>d write 3
s>f msg 3
f>g1 msg 3
f>g2 msg 3
g1>v1 push 1
g2>v2 push 1
10
cut f>g1 g1>v1
v2 = Phones on 10
link v1..g2
g1 !!
g1 #r stopped
v1 = 100,000 reconnect now
g2 !
g2 #r too many at once
v1>g2 req 8
f>g2 msg 1
g2>v2 push 0.8
11 -g1 +g3
cut v1..g2
link f>g3 v1<>g3 d>g3
d>g3 msg 1
v1 = wait 0 to 5 s, then join
g3 #a sends 813 onward
g3 #g room for them
g2 #g stays calm
v1<>g3 req 1.5
f>g3 msg 1
f>g2 msg 1
g2>v2 push 1
12 -g3 +g1
v1 = Phones on 1
cut v1<>g3 d>g3
link f>g1 g1>v1
d #g every comment
f #g one copy per gateway
g1 #b batches of 10
g2 #b batches of 10
a>s write 1
s>d write 1
s>f msg 1
f>g1 msg 1
f>g2 msg 1
g1>v1 push 1
g2>v2 push 1
`,

  notes: {
    m: 'The person who streams the cricket match. A million people watch the stream.',
    a: 'A viewer who writes one comment, “what a catch!”. We follow it to the other screens.',
    all: 'The phones and browsers of all viewers. Each one must get new comments in about a second.',
    s: 'The server that takes a new comment, checks it, saves it and passes it on.',
    d: 'The database with every comment of the video. Viewers who come late or reconnect can read from it.',
    f: 'A server that knows which gateways watch which video. It sends one copy to each of them.',
    e: 'A person who comments on a chess stream that no viewer is watching at this moment.',
    g1: 'A server that holds 100,000 open lines. It copies each comment to its phones.',
    g2: 'The tenth gateway. Gateways 2 to 9 do the same work and are not drawn.',
    g3: 'A gateway with free room. It can take the phones of a gateway that stops.',
    v1: 'The 100,000 phones that are connected to Gateway 1.',
    v2: 'The 100,000 phones that are connected to Gateway 10.',
  },

  tips: [
    { s: 'One comment', tag: 'Clarify', tip: 'Ask about the biggest audience, the accepted delay and whether every viewer must see every comment.', ask: 'What do you ask before you design live comments?', say: '"I\'d ask how many watch one video, how fast comments arrive and how late they may be. I\'d also ask if each viewer needs each comment, because that changes the cost a lot. I\'d measure delay from send to screen."', avoid: '"Comments are just chat messages, so I use my chat design."', why: 'Finds the two numbers that decide the whole design: audience and rate.' },
    { s: 'Polling', tag: 'Trap', tip: 'Multiply viewers by questions per second before you accept polling.', ask: 'Why not let each phone ask for new comments each second?', say: '"I\'d count the requests first: a million viewers make a million polls a second, mostly empty. A longer interval saves load but adds delay. It\'s fine for a small audience, and I\'d check the share of empty answers."', avoid: '"Polling is always wrong, so nobody uses it."', why: 'Replaces a slogan with a sum and names when polling is still fine.' },
    { s: 'Open line', tag: 'Design', tip: 'Say which direction needs push. Here it is mostly server to phone.', ask: 'Would you use SSE or WebSockets for the viewers?', say: '"I\'d use SSE, because viewers mostly receive and comments go up as normal requests. The price is one open connection for each viewer. I\'d pick WebSockets if we needed much two-way traffic, and I\'d test it through real proxies."', avoid: '"WebSockets, because they are faster."', why: 'Ties the choice to the direction of traffic, not to fashion.' },
    { s: 'Gateways', tag: 'Scale', tip: 'State your lines per gateway as an assumption, then divide.', ask: 'How many servers do you need to hold one million open connections?', say: '"I\'d assume 100,000 lines on one gateway, so 10 gateways plus spare room. The limit can be memory or file handles, so it\'s a risk to guess. I\'d load test one gateway and measure where delay starts to grow."', avoid: '"One server holds at most 65,535 connections."', why: 'Shows a simple estimate and how to check the assumed number.' },
    { s: 'Fan-out', tag: 'Whiteboard', tip: 'Draw a tree: one comment, ten gateways, many phones.', ask: 'How does one comment reach a million phones?', say: '"I\'d publish it once to a dispatcher, which sends 10 copies, one per gateway. Each gateway sends to its own phones. The cost is one extra hop, and I\'d measure the delay at each level of the tree."', avoid: '"The API server loops over all one million viewers."', why: 'Splits a huge send into two levels that different servers do.' },
    { s: 'Subscribe', tag: 'Design', tip: 'Keep two lists: gateways per video, and lines per video inside each gateway.', ask: 'The site has thousands of live videos. Which gateways get a comment?', say: '"I\'d send it only to gateways that subscribed to that video. The broker tracks gateways, and each gateway tracks its viewers. The risk is a stale list, so I\'d let entries expire and test a gateway restart."', avoid: '"I send all comments to all gateways and let them filter."', why: 'Keeps the shared list small and stops useless traffic early.' },
    { s: 'Save first', tag: 'Whiteboard', tip: 'Draw save before send, and give each comment a rising id per video.', ask: 'Do you save a comment before or after you send it?', say: '"I\'d save it first and then fan out. That adds a little delay, but a phone that reconnects can still get it. One writer per video gives rising ids, and I\'d test what happens when the save fails."', avoid: '"I send it first and save it later if there is time."', why: 'Protects history and resume, and shows where order comes from.' },
    { s: 'Comment flood', tag: 'Scale', tip: 'Multiply comments per second by viewers. Then ask how much a person can read.', ask: 'What happens when comments arrive at 5,000 per second?', say: '"I\'d see 5 billion deliveries a second if everyone got everything. That risks late comments for all, and nobody can read them. So I\'d limit what we show, and watch the age of the oldest waiting comment."', avoid: '"I add more gateways until it fits."', why: 'Shows that the limit is the reader, so more servers is the wrong answer.' },
    { s: 'Pick ten', tag: 'Trade-off', tip: 'Say what you drop, what you keep, and who never notices a loss.', ask: 'You cannot send all comments. What do you drop?', say: '"I\'d store all of them and show each viewer at most 10 a second in one batch. The cost is that viewers see different comments. I\'d always show your own, keep the streamer\'s, and measure delay after batching."', avoid: '"I keep only the newest comment, like a stock price."', why: 'Makes dropping a product choice and protects what people notice.' },
    { s: 'Gateway dies', tag: 'Debug', tip: 'Look at what the other servers receive in the seconds after one dies.', ask: 'One gateway dies and soon three more are slow. Why?', say: '"I\'d suspect a reconnect storm: 100,000 phones came back at once. Full gateways then fail too, which is the real risk. I\'d check the rate of new connections on each gateway against the time of the first failure."', avoid: '"It is bad luck that several servers are slow."', why: 'Connects the first failure to the next ones through the reconnects.' },
    { s: 'Come back', tag: 'Verify', tip: 'Test three things: random delay, spare room and resume from the last id.', ask: 'How do you know that a reconnecting viewer misses nothing?', say: '"I\'d have the phone send its last comment id, and the gateway replays what came after. Replay adds reads in a storm, so I\'d keep a recent list in memory. I\'d test it: cut a line, post three comments, reconnect and count them."', avoid: '"The browser reconnects by itself, so nothing is lost."', why: 'Shows that reconnecting and replaying are two separate jobs.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with the tree, the drop rule and the return plan.', ask: 'Summarize your design in three sentences. What do you test first?', say: '"I\'d fan out through gateways, save everything but show a few in a flood, and resume from the last id. The cost is that viewers see different comments. First I\'d stop one gateway under load and measure the storm."', avoid: '"I use a message queue, and that solves it."', why: 'Ends with the failure that hurts most and a way to prove the repair.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design live comments for a video site.',
    twist: 'One video has a million viewers who type 5,000 comments a second, and then a gateway dies.',
    answer: 'Push over open connections held by gateways. Send one copy to each gateway that watches the video. Save all comments, show a few in batches, and resume from the last id.',
    avoid: '"Every phone polls, and every viewer gets every comment."',
    sayInstead: '"I\'d fan out in two levels and show at most about 10 comments a second to each viewer. The cost is that two viewers see different comments. I\'d test a gateway failure under load."',
    why: 'Names the tree, the choice to drop and the test for the hardest failure.',
  },

  start: { after: ['realtime', 'design-chat'], words: [['Gateway', 'a server that holds many open connections'], ['Dispatcher', 'a server that sends one copy to each gateway'], ['Fan-out', 'turning one message into many copies'], ['Batch', 'one message that carries many comments']] },
  check: ['A dispatcher gets 100 comments a second for one video. 10 gateways watch it. How many copies does it send each second?', '1,000', '100', '10', '1,000,000, one for each phone', 'The dispatcher sends one copy of each comment to each gateway: 100 × 10 = 1,000. The gateways make the copies for the phones.'],
  sources: [['LinkedIn: real-time delivery with Play and Akka', 'https://www.infoq.com/presentations/linkedin-play-akka-distributed-systems'], ['Slack: real-time messaging', 'https://slack.engineering/real-time-messaging/']],
  scenario: ['A quiet stream looks dead to new viewers', 'Fans join a small music stream and see an empty comment box for minutes. They think that comments are broken. Older viewers see the chat well.', 'What do you change?', 3, 'Send the recent saved comments when a phone connects', 7, 'Comments are saved before they are sent. A new viewer gets the last ones and then the live ones.', 'Ask for new comments each second', 2, 'It adds many requests. It still shows nothing old if it asks only for new comments.', 'Add more gateways', 'The gateways are not busy. A new line still starts empty.', 'Live delivery shows only the future. History must come from the store.'],
};
