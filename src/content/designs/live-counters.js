import { card, chart, recap, step } from './helpers.js';

const row = (label, cells, tones = []) => ({ label, cells: cells.map((text, i) => ({ text: String(text), tone: tones[i] || 'neutral' })) });

export default {
  lesson: {
    title: 'Design Live Like and Viewer Counts',
    summary: 'Count likes and live viewers for a busy stream, when taps repeat, phones go silent and one counter row is too slow.',
    level: 'intermediate',
    metrics: ['likeWait', 'countError'],
    legend: [['req', 'request'], ['write', 'like'], ['slow', 'repeated or waiting like'], ['kill', 'unlike'], ['push', 'sum of likes'], ['ping', 'sign of life'], ['msg', 'recount']],
    goals: [
      { text: 'Count each like once, also after a second tap', step: 2 },
      { text: 'Calculate how many parts a busy counter needs', step: 4 },
      { text: 'Count viewers who leave without saying goodbye', step: 8 },
      { text: 'Count different viewers with very little memory', step: 9 },
      { text: 'Repair a count that became wrong', step: 10 },
    ],
    steps: [
      step('Two numbers', 'setup', 'Two live numbers on one stream page',
        ['Mira, a singer, starts a live stream. The page shows two numbers: <b>likes</b> and <b>watching now</b>. Thousands of fans arrive in the first minute.', 'Anil is one of them. He taps the heart and expects the number to go up. Mira watches both numbers, and both change all the time.'],
        { likeWait: '—', countError: '—' }, card('What the system must do', ['count one like for each fan', 'let a fan remove the like', 'show who is watching now', '! thousands of taps each second'])),
      step('Like state', 'technique', 'A like is a fact about one fan',
        ['The simple program adds 1 at each tap. Anil’s network is slow, so he taps twice. Now one fan counts as two likes.', 'So save a <b>like row</b> instead: “Anil likes this stream”. The database allows only one row for each fan and stream. The second tap finds the row and changes nothing.'],
        { likeWait: 'none', countError: 'none' }, chart('matrix', 'Anil taps twice', { cols: ['Tap 1', 'Tap 2'], rows: [row('Add 1 each tap', ['1', '2'], ['good', 'bad']), row('Like row', ['1', '1'], ['good', 'good'])] })),
      step('Count changes', 'technique', 'Change the count only when the row changes',
        ['Counting all like rows at each view is too slow. So also keep a total. The server saves the row first. Only when the database <b>really added</b> a row does it add 1.', 'When Anil removes the like, the server deletes the row, then takes 1 away. Both changes happen in one transaction, so both happen or neither does.'],
        { likeWait: 'none', countError: 'none' }, card('The rule', ['new row added: total + 1', 'row already there: total + 0', 'row deleted: total − 1', 'no row to delete: total + 0']),
        ['tip', 'In PostgreSQL, ON CONFLICT DO NOTHING with RETURNING tells you whether a row was really added.']),
      step('Hot row', 'problem', 'All likes wait for one row',
        ['The total is one row. A transaction <b>locks</b> it, and the next one must wait. In our example, each transaction holds the lock for 5 ms.', 'So one row takes 1,000 ÷ 5 = <b>200 updates a second</b>. Fans send 2,000 likes a second. Each second, 1,800 more likes join the line. Anil’s heart spins.'],
        { likeWait: 'grows', countError: 'small' }, chart('curve', 'Likes that wait for the row', { series: [{ label: 'waiting', tone: 'red', points: [[0, 0], [10, 18000]] }], maxX: 10, maxY: 20000, xLabel: 'seconds', yMaxLabel: '20,000' })),
      step('Split counter', 'solution', 'Split the total into 20 rows',
        ['Keep the total in many rows, called parts. Each like adds 1 to one random part. Likes on different parts do not wait for each other.', '2,000 likes ÷ 200 for each part = <b>10 parts</b>. We take twice as many, 20, so a busy moment fits too. To show the total, add up the 20 parts.'],
        { likeWait: 'few', countError: 'small' }, card('The sum (example numbers)', ['one part: 1,000 ms ÷ 5 ms = 200 a second', '2,000 ÷ 200 = 10 parts', 'with spare room: 10 × 2 = 20', '= total = part 1 + … + part 20']),
        ['insight', 'Writes got faster and reads got more work. Keep the sum for one second, so that viewers do not add up 20 rows each.']),
      step('Instant heart', 'insight', 'Show Anil’s own like at once',
        ['Anil does not know the exact total. He does know that he tapped. So the app turns the heart red and adds 1 <b>on his screen</b> at once.', 'The server answer comes later. If the server refuses the like, the heart turns grey again. Other fans may see the new total a moment later.'],
        { likeWait: 'none', countError: 'small' }, chart('seq', 'The screen does not wait', { actors: ['Anil', 'App', 'Server'], messages: [{ from: 0, to: 1, label: 'tap', tone: 'blue' }, { from: 1, to: 0, label: 'red heart', tone: 'green' }, { from: 1, to: 2, label: 'like', tone: 'blue' }, { from: 2, to: 1, label: 'saved', tone: 'green', dashed: true }] })),
      step('Batches', 'tradeoff', 'Add up likes for one second',
        ['The like rows are all different, so fans do not wait for each other there. The total is the busy part. Each server collects its +1s for a second and writes one sum, such as +200.', 'This is a <b>batch</b>. If a server crashes, the sum in its memory is lost. The total is then too low, but the like rows are safe.'],
        { likeWait: 'few', countError: 'up to 1 s lost' }, card('Ten servers (example)', ['without batches: 2,000 updates a second', 'with 1 s batches: 10 updates a second', '= fewer parts are then enough', '! a crash loses the sum in memory']),
        ['insight', 'Reddit has described the same idea for view counts: one write for each post every 10 seconds.']),
      step('Heartbeats', 'technique', 'Each phone says “I am still here”',
        ['“Watching now” is not a list of likes. It changes when people come and go. So each phone sends a small <b>heartbeat</b> every 30 seconds: a message that says it is still watching.', 'A fast store keeps one entry for each viewer. With 90,000 viewers, it gets 90,000 ÷ 30 = <b>3,000 heartbeats a second</b>.'],
        { likeWait: 'few', countError: 'small' }, card('Watching now', ['each viewer: one entry with an end time', 'each heartbeat moves the end time', 'count = entries that have not ended', '= 90,000 ÷ 30 s = 3,000 a second']),
        ['tip', 'Start each phone’s timer at a random moment. Then the heartbeats do not all arrive together.']),
      step('Lost phone', 'problem', 'A lost phone never says goodbye',
        ['Anil goes into a tunnel. His phone has no signal, so it cannot say “I left”. The server hears nothing.', 'So do not wait for a goodbye. Each entry ends <b>90 seconds</b> after the last heartbeat. That is three missed messages. Anil stays in the count for a short time, then drops out without any action.'],
        { likeWait: 'few', countError: 'up to 90 s late' }, chart('matrix', 'Anil’s phone goes silent at 0:00', { cols: ['0:00', '0:30', '1:00', '1:30'], rows: [row('Heartbeat', ['yes', 'none', 'none', 'none'], ['good', 'warn', 'warn', 'bad']), row('Counted', ['yes', 'yes', 'yes', 'no'], ['good', 'warn', 'warn', 'good'])] }),
        ['warn', 'A short time limit removes people with a slow network. A long one counts people who left.']),
      step('Unique viewers', 'tradeoff', 'Count different viewers in 12 KB',
        ['Mira also asks: how many <b>different</b> people watched? A list of 1 million fan IDs is large and keeps growing.', '<b>HyperLogLog</b> is a small summary that estimates this number. It uses at most 12 KB. Its typical error is 0.81%, about 8,000 in a million. Anil counts once, however often he comes back.'],
        { likeWait: 'few', countError: 'about 0.81%' }, chart('bars', 'Memory for 1 million viewers (Reddit’s figures)', { bars: [{ label: 'ID list', from: 0, to: 1, note: '8 MB', tone: 'red' }, { label: 'HLL', from: 0, to: 0.03, note: '12 KB', tone: 'green' }] }),
        ['warn', '0.81% is a typical error, not a limit. And it cannot remove one person, or tell whether Anil watched.']),
      step('Recount', 'solution', 'Count the like rows again',
        ['After a crash or a repeated +1, the total can be wrong. A counter alone cannot tell you by how much.', 'But the like rows still hold the truth: one row for each like. A job counts them and writes the correct total. We choose to run it after the stream ends, when no new likes arrive.'],
        { likeWait: 'none', countError: 'corrected' }, card('Truth and copy', ['like rows: the truth', 'total in parts: a fast copy', 'recount: rows → total', '# during a stream, likes move under the count']),
        ['warn', 'Do not simply send a lost +1 again. After a timeout, you do not know if it was already added.']),
      recap([['Save the state.', 'One row for each fan makes a second tap harmless, and only a real change moves the total.'], ['Split and batch.', 'Spread a busy total over parts, and repair it from the rows.'], ['Expire silent viewers.', 'Heartbeats keep them counted, and a time limit removes them.']],
        'Use this for counts that many people change at once, such as likes, views or live viewers. For a quiet page, one row and a simple count are enough.', { likeWait: 'none', countError: 'corrected' }),
    ],
  },

  story: `
u p 0,0.8 Anil
m c 0,2.6 9 fans
a b 1.4,0.8 blue server Stream API|takes likes
k b 2.9,0.8 green sigma Like Total|one row
l d 1.4,2.7 database Like Rows
q q 2.6,0.8 4 waiting likes
k1 b 4.3,0 green sigma Total Part 1|one row
k2 b 4.3,1.8 green sigma Total Part 20|one row
b b 2.8,0.8 orange layers Batch|adds for 1 s
p b 2.9,-0.5 purple heartPulse Who Watches|ends after 90 s
h b 4.3,-0.5 yellow filter Unique Count|HyperLogLog
j b 2.9,2.7 orange refresh Recount Job|rows to total
links u<>a m>a a>k a>p
1 +u +m +a +k +p
k #b likes
p = Watching Now|second number
p #v viewers
u>a write 1
m>a write 4
2 -p +l
link a>l
l #g one row per fan
u>a>l write 1 tap 1
u>a slow 1 tap 2
3
k #g +1 only for new row
u>a>l write 1.2
a>k write 1.2
u>a>k kill 0.5
4 +q
cut a>k
link a>q q>k
k @4.3,0.8
k #r 200 done, 1,800 wait
k !
m>a>q write 5
q>k slow 1
a>l write 3
5 -q -k +k1 +k2
link a>k1 a>k2
k1 #g takes 1 in 20
k2 #g takes 1 in 20
m>a>k1 write 3
a>k2 write 3
a>l write 3
6
u #r heart red at once
u<>a write 1.5
a>k1 write 1.5
a>k2 write 1.5
a>l write 1.5
7 +b
cut a>k1 a>k2
link a>b b>k1 b>k2
b #a writes one sum, +200
m>a>b write 4
b>k1 push 0.6
b>k2 push 0.6
a>l write 3
8 -b -k1 -k2 -l +p
p #g 90,000 viewers
u>a>p ping 1
m>a>p ping 4
9
u #r in a tunnel
u !!
cut u>a
p #a Anil ends after 90 s
m>a>p ping 4
10 +h
link a>h u<>a
h #g at most 12 KB
m>a>p ping 3
a>h write 1.5
u>a>h slow 0.6
11 -p -h +l +k1 +k2 +j
link l>j j>k1 j>k2 a>k1 a>k2
j #g counts the rows
k1 #a was too low
k2 #a was too low
l>j msg 2
j>k1 msg 1
j>k2 msg 1
12 -k2 +p +h +b
link b>k1 a>b
cut a>k1
k1 = Like Total|20 parts
k1 @4.3,0.8
m>a>l write 2
a>b>k1 push 1
u<>a write 1
a>p ping 2
a>h write 1
l>j>k1 msg 0.5
`,

  notes: {
    u: 'A fan who watches the stream on a phone. Anil taps the heart and later loses the signal.',
    m: 'All other fans. They watch, send heartbeats and tap the heart, often at the same moment.',
    a: 'The server that takes likes and heartbeats and sends the two numbers back to the page.',
    k: 'One row with the total number of likes. All transactions that change it must wait for each other.',
    l: 'One row for each fan who likes the stream. These rows are the truth about likes.',
    q: 'Likes that wait until the lock on the total row is free.',
    k1: 'A part of the total. A like changes only one part, and the total is the sum of all parts.',
    k2: 'Another part of the total. Likes on different parts do not wait for each other.',
    b: 'It collects the +1s for one second and writes them as one sum. A crash loses what it holds.',
    p: 'A store with one entry for each viewer. An entry ends if no heartbeat renews it.',
    h: 'A small HyperLogLog summary that estimates how many different people watched.',
    j: 'A job that counts the like rows and writes the correct total.',
  },

  tips: [
    { s: 'Two numbers', tag: 'Clarify', tip: 'Ask how exact and how fresh each number must be. They are two different numbers.', ask: 'What do you ask before you design like and viewer counts for a stream?', say: '"I\'d ask how late each number may be and what error users notice. Likes come from saved facts, and viewers come and go. I\'d test them apart, because exact numbers for both cost much more."', avoid: '"I add two counter columns and increase them."', why: 'Separates a stored fact from a live presence before any design.' },
    { s: 'Like state', tag: 'Design', tip: 'Model the like as a row with a unique key of fan and stream.', ask: 'A fan taps like twice on a slow network. How many likes do you count?', say: '"I\'d count one, because I store who likes what with a unique rule. A second tap changes nothing. The cost is one row for each like. I\'d test it by sending the same request two times."', avoid: '"I disable the button after the first tap."', why: 'Makes repeats harmless on the server, where they can be trusted.' },
    { s: 'Count changes', tag: 'Design', tip: 'Add to the total only when the insert or delete changed a row.', ask: 'How do you keep the total in step with the like rows?', say: '"I\'d change the total only when a row was really added or removed, inside one transaction. It costs a second write for each like. I\'d check it by comparing the total with a count of the rows."', avoid: '"I add 1 for each like request that arrives."', why: 'Ties the fast number to real changes and not to requests.' },
    { s: 'Hot row', tag: 'Scale', tip: 'Divide one second by the lock time. That is the limit of one row.', ask: 'Why do likes slow down when the database still has free CPU?', say: '"I\'d look at the one total row: every like waits for its lock. With 5 ms each, the limit is 200 a second. I\'d measure lock waits before I blame the machine or buy a larger one."', avoid: '"The database is small, so I upgrade it."', why: 'Finds the limit of one row, which a larger machine does not remove.' },
    { s: 'Split counter', tag: 'Trade-off', tip: 'Calculate the parts, then add spare room. Say what reads pay.', ask: 'How many parts do you need for 2,000 likes a second?', say: '"I\'d need 10 at 200 updates each, and I\'d take 20 for spare room. The cost is that a read adds up 20 rows, so I\'d keep the sum for a second. I\'d test with real lock times."', avoid: '"I use 1,000 parts so that it is surely enough."', why: 'Shows the sum behind the number and the price on the read side.' },
    { s: 'Instant heart', tag: 'Design', tip: 'Separate what the fan did from what everyone has counted.', ask: 'How can the heart react at once if the total is updated later?', say: '"I\'d show the fan\'s own like on the screen right away and send it in the background. The risk is that the server refuses it, so we undo the heart then. I\'d test a failed request on a slow phone."', avoid: '"The app waits until the total includes my like."', why: 'Gives a fast screen without asking the counter to be instant.' },
    { s: 'Batches', tag: 'Trade-off', tip: 'State the gain and the loss together: fewer writes, some counts lost in a crash.', ask: 'Can you write the total less often? What can go wrong?', say: '"I\'d collect the +1s for one second and write one sum. It cuts writes a lot, but a crash loses what sits in memory. I\'d accept that for a total, keep the like rows safe, and recount later."', avoid: '"Batching is free, so I collect for an hour."', why: 'Names exactly which data a crash can lose and how to get it back.' },
    { s: 'Heartbeats', tag: 'Whiteboard', tip: 'Draw one phone, a heartbeat every 30 seconds and an end time that moves.', ask: 'How do you know how many people watch right now?', say: '"I\'d let each phone send a heartbeat every 30 seconds and count entries that have not ended. The cost is 3,000 messages a second for 90,000 viewers. I\'d monitor that rate as the audience grows."', avoid: '"I add 1 on join and take 1 away on leave."', why: 'Builds the count from recent proof of life, not from two events.' },
    { s: 'Lost phone', tag: 'Debug', tip: 'Ask what happens when no leave message arrives.', ask: 'The viewer count stays high after many people left. Why?', say: '"I\'d suspect that we wait for a leave message that lost phones never send. I\'d let entries end 90 seconds after the last heartbeat. The trade-off is that the count lags, and I\'d test it by cutting the network."', avoid: '"Every app sends a goodbye when it closes."', why: 'Plans for the silent failure that mobile networks cause all the time.' },
    { s: 'Unique viewers', tag: 'Trade-off', tip: 'Say "typical error", and name what the summary cannot do.', ask: 'How do you count different viewers without keeping every ID?', say: '"I\'d use HyperLogLog, which needs at most 12 KB. The price is a typical error of 0.81%, and it can\'t remove or look up a person. I\'d compare it with an exact count on one stream."', avoid: '"It is never wrong by more than 0.81%."', why: 'States the error correctly and the two things the summary cannot do.' },
    { s: 'Recount', tag: 'Verify', tip: 'Name the source of truth and the copy. Repair the copy from the truth.', ask: 'The like total is wrong. How do you fix it without guessing?', say: '"I\'d count the like rows and write that as the total. That query costs time on a big stream, so we run it when likes are quiet. I\'d also log how far off the total was, to find the cause."', avoid: '"I add the missing likes by hand."', why: 'Treats the counter as a copy that can always be built again.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with the three ideas, then name one failure to test.', ask: 'Summarize your live counter design. What would you test first?', say: '"I\'d sum it up as one row for each like, a split total and heartbeats that expire. The main cost is that both numbers can lag a little. First I\'d test a double tap and a phone that loses signal."', avoid: '"It is just two counters that go up and down."', why: 'Ends with tests for the two failures that users would see.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design the like count and viewer count of a live stream.',
    twist: 'Fans tap twice, and phones lose signal without saying goodbye.',
    answer: 'Store one row for each like, change a split total only when a row changes, and repair it from the rows. Count viewers by heartbeats that expire, and unique viewers with HyperLogLog.',
    avoid: '"Increase a counter on like and on join, and decrease it on leave."',
    sayInstead: '"I\'d store each like once, so a second tap is harmless, and I\'d split the busy total. Viewers expire without heartbeats, so the count can lag. I\'d test a double tap and a silent phone."',
    why: 'Handles repeats and silent phones, and admits that the live numbers can lag.',
  },

  start: { after: ['sharding', 'realtime'], words: [['Like row', 'a saved fact that one fan likes one stream'], ['Lock', 'a sign on a row that makes other writers wait'], ['Part', 'one of many rows that together hold a total'], ['Heartbeat', 'a small message that says a phone is still there']] },
  check: ['A viewer’s phone loses signal and sends no leave message. How does the viewer leave the count?', 'The entry ends after missed heartbeats', 'The phone sends a leave message later', 'The server notices at once that it is gone', 'A recount of like rows removes the viewer', 'Silence is the only sign, so each entry needs a time limit that heartbeats renew.'],
  sources: [['Google Firestore: Distributed counters', 'https://firebase.google.com/docs/firestore/solutions/counters'], ['Redis: HyperLogLog', 'https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/']],
  scenario: ['The follower count keeps growing', 'A sports app counts followers of a team in one number. When a request times out, the app sends it again. After a week, the team page shows more followers than there are follow rows.', 'What do you change?', 4, 'Add 1 only when a new follow row is saved', 3, 'A repeated request finds the row and changes nothing. A recount repairs the old number.', 'Recount the follow rows every night', 11, 'The number is right each morning. It grows wrong again during the day.', 'Stop all retries in the app', 'Some follows are now lost when the network fails, and users must tap again.', 'Count changes in the data, not requests that arrive.'],
};
