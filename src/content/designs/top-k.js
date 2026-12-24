import { card, chart, recap, step } from './helpers.js';

const row = (label, cells, tones = []) => ({ label, cells: cells.map((text, i) => ({ text: String(text), tone: tones[i] || 'neutral' })) });
const bar = (label, to, note, tone) => ({ label, from: 0, to, note, tone });

export default {
  lesson: {
    title: 'Design a Top Songs List (Top K)',
    summary: 'Show the 10 most played songs of the last hour, day and month, without counting all the plays again each time.',
    level: 'intermediate',
    metrics: ['topMemory', 'topWrong'],
    legend: [['req', 'request for a list'], ['write', 'a play'], ['push', 'counts that move on'], ['msg', 'a short list'], ['kill', 'old minute leaves'], ['poison', 'fake play']],
    goals: [
      { text: 'Prepare a list before people ask for it', step: 2 },
      { text: 'Make hour, day and month lists from small counts', step: 5 },
      { text: 'Explain why joining short lists can lose the winner', step: 7 },
      { text: 'Trade a little accuracy for much less memory', step: 9 },
      { text: 'Keep fake plays out of the list', step: 10 },
    ],
    steps: [
      step('Three lists', 'setup', 'Three top 10 lists on one screen',
        ['Nisha opens a music app. The home screen shows the <b>top 10 songs</b> of the last hour, the last day and the last month.', 'Dev released a song called “Monsoon” today, and many people play it. Dev expects to see it in the hour list. In the busiest hour, the app gets 100 million plays (an example number).'],
        { topMemory: '—', topWrong: '—' }, card('What the system must do', ['count each play of each song', 'show three top 10 lists', 'follow new songs within a minute', '! 100 million plays in one hour'])),
      step('Count on view', 'problem', 'Counting at each page view is too slow',
        ['The simple design saves one row for each play. When Nisha opens the screen, the database counts all the plays of the last hour. Then it sorts the songs.', 'The answer is correct. But it reads up to 100 million rows, and each listener asks for the same work again. Nisha waits, and the database cannot keep up.'],
        { topMemory: 'every play', topWrong: 'yes, but slow' }, card('One home screen view', ['read 100,000,000 play rows', 'group them by song', 'sort all the songs', '! the next viewer repeats all of it'])),
      step('Prepared list', 'solution', 'Make the list before people ask',
        ['Count each play when it arrives. A counter keeps one number for each song. Every few seconds it writes the 10 highest songs to a small <b>stored list</b>.', 'Nisha’s screen only reads that list. It reads 10 lines, not 100 million rows. The list can be a few seconds old, and nobody notices that.'],
        { topMemory: 'one count a song', topWrong: 'yes, seconds old' }, card('Two separate jobs', ['a play arrives: add 1 to its song', 'every few seconds: save the top 10', 'a view: read 10 lines', '= views no longer cause counting']),
        ['tip', 'In Redis, a sorted set can do this. It keeps songs in order of their score.']),
      step('Minute buckets', 'technique', 'Keep one count for each minute',
        ['One total for each song only grows. After two hours, it cannot say which plays belong to the <b>last</b> hour.', 'So keep a count for each song and each minute. Such a small count is a <b>bucket</b>. The plays of “Monsoon” in the last hour are the sum of its 60 newest buckets.'],
        { topMemory: '60 counts a song', topWrong: 'yes' }, chart('bars', 'Plays of “Monsoon” each minute', { bars: [bar('14:01', 0.2, '100', 'gray'), bar('14:02', 0.35, '180', 'blue'), bar('…', 0.5, '…', 'blue'), bar('15:00', 0.6, '300', 'green')] })),
      step('Sliding hour', 'technique', 'Add the new minute, remove the old one',
        ['Adding 60 buckets for each song, again and again, is still much work. Keep the hour total, and change it once a minute.', 'At 15:00, the minute 15:00 enters and the minute 14:00 leaves. This is a <b>sliding window</b>: a time range that moves. “Monsoon” had 9,000. It gets 300 and loses 100, so it now has 9,200.'],
        { topMemory: '60 counts a song', topWrong: 'yes' }, card('One minute passes', ['old total: 9,000', '+ new minute 15:00: 300', '− old minute 14:00: 100', '= new total: 9,200'])),
      step('Bigger buckets', 'technique', 'Join minutes into hours and days',
        ['A month has 43,200 minutes. That is too many buckets to keep for each song.', 'When an hour ends, add its 60 minute buckets into one <b>hour bucket</b>. The day list uses 24 hour buckets. The month list uses 30 day buckets. The longer the list, the larger its steps.'],
        { topMemory: 'about 114 counts a song', topWrong: 'yes' }, card('Buckets for one song', ['hour list: 60 minute buckets', 'day list: 24 hour buckets', 'month list: 30 day buckets', '= 60 + 24 + 30 = 114, not 43,200']),
        ['insight', 'The cost: the day list forgets a whole hour at once. For a month list, nobody sees that.']),
      step('Shards', 'problem', 'One counter is not enough',
        ['100 million plays in an hour are about 28,000 each second. Suppose one counter machine cannot do that. Then split the work over two machines, called <b>shards</b>.', 'We first choose to split by listener. Each shard counts its own listeners and sends its top songs. A third part joins those short lists. It looks easy.'],
        { topMemory: 'split in two', topWrong: 'not sure' }, card('Split by listener', ['Nisha’s plays go to shard 1', 'other listeners go to shard 2', 'each shard sends its own top list', '? is the joined list correct'])),
      step('Lost winner', 'problem', 'The joined list loses the best song',
        ['Look at a top 2. “Monsoon” has 80 plays on each shard, so it is third on both. Neither shard sends it.', 'In total, it has <b>160 plays</b>, more than any other song. But the joined list shows song A with 100 and song D with 95. Dev’s song is the real number one, and Nisha never sees it.'],
        { topMemory: 'split in two', topWrong: 'no' }, chart('matrix', 'Plays on each shard (top 2 is sent)', { cols: ['Shard 1', 'Shard 2', 'Total'], rows: [row('Monsoon', [80, 80, 160], ['bad', 'bad', 'warn']), row('Song A', [100, 0, 100], ['good']), row('Song B', [90, 0, 90], ['good']), row('Song D', [0, 95, 95], ['neutral', 'good']), row('Song E', [0, 85, 85], ['neutral', 'good'])] }),
        ['warn', 'Sending more than 10 songs from each shard lowers the error. It does not remove it.']),
      step('Split by song', 'solution', 'All plays of one song go to one shard',
        ['Choose the shard by the <b>song</b>, not by the listener. Now all plays of “Monsoon” meet on shard 1, so shard 1 knows that it has 160.', 'A song in the top 2 of all songs is also in the top 2 of its own shard. So the joined list is correct: “Monsoon” 160, then song A with 100.'],
        { topMemory: 'split in two', topWrong: 'yes' }, chart('matrix', 'Each song lives on one shard', { cols: ['Shard 1', 'Shard 2'], rows: [row('Monsoon', [160, '—'], ['good']), row('Song A', [100, '—'], ['good']), row('Song B', ['—', 90], ['neutral', 'warn']), row('Song D', ['—', 95], ['neutral', 'warn']), row('Song E', [85, '—'])] }),
        ['warn', 'One very popular song can overload its shard. Then split only that song, add its parts first, and rank after.']),
      step('Sketch', 'tradeoff', 'Count millions of songs in little memory',
        ['Exact counts need a place for each song. A <b>count-min sketch</b> is a fixed table of counters that many songs share. It never counts too low, but it can count too high.', 'Our table has 5 rows of 27,183 cells, with 4 bytes each: <b>0.54 MB</b>. With 100 million plays, the extra is at most 10,000, in 99% of cases. Big hits still rank well, but small songs may not.'],
        { topMemory: '0.54 MB a table', topWrong: 'nearly' }, card('The sum (error 0.01%, sure 99%)', ['cells a row: 2.718 ÷ 0.0001 → 27,183', 'rows: ln(100) = 4.6 → 5', '27,183 × 5 × 4 B = 543,660 B', '! extra ≤ 0.0001 × 100M = 10,000']),
        ['insight', 'Tables of one size add up cell by cell, so buckets still work: 60 minute tables take about 33 MB. A table cannot list songs, so also keep the leading names.']),
      step('Fake plays', 'solution', 'Stop fake plays from buying a place',
        ['A program plays one song 50,000 times, to push it above “Monsoon”. The counter cannot see who asked.', 'So put a filter before the shards. We choose a limit: one listener adds at most 10 plays for a song each hour. Also keep the <b>raw plays</b>. When the rules change, you can count them again.'],
        { topMemory: 'small, plus raw file', topWrong: 'yes, with rules' }, card('One account, 50,000 plays', ['limit: 10 per song per hour', 'counted: 10', 'ignored: 49,990', '# the raw file keeps all 50,000'])),
      recap([['Prepare the list.', 'Count plays as they arrive, and let each screen read a small stored list.'], ['Count in buckets.', 'Add the new bucket, remove the old one, and join small buckets into larger ones.'], ['Split by item.', 'Keep each song on one shard, or the joined list can lose the winner.']],
        'Use this for any “most popular” list, such as songs, searches or products. For a few thousand items with little traffic, one database query is enough.', { topMemory: 'small buckets', topWrong: 'yes' }),
    ],
  },

  story: `
n p 0,-0.4 Nisha
a b 1.4,-0.4 blue server Music API|home screen
m c 0,2.2 9 listeners
d d 2.9,2.4 database Play Rows
k b 2.9,1.1 green sigma Counter|adds plays
t b 2.9,-0.4 yellow listOrdered Top 10 List|ready to read
b d 4.4,1.1 clock Minute Buckets
w b 4.4,-0.1 green clock Minute 15:00|enters
o b 4.4,2.4 purple clock Minute 14:00|leaves
h d 2.9,2.6 clock Hour Buckets
y d 4.4,2.6 clock Day Buckets
x b 2.9,1 green sigma Shard 1|counts
z b 2.9,2.6 green sigma Shard 2|counts
g b 4.4,0.8 orange merge Joiner|joins lists
f b 1.4,1.4 purple filter Play Filter|limit per user
r b 1.4,2.8 blue file Raw Plays|kept for recount
links n<>a m>a
1 +n +a +m
a #a 3 top 10 lists
n<>a req 1
m>a write 3 Monsoon
2 +d
link a>d
d #r 100M rows an hour
d !
m>a>d write 4
n<>a>d req 2
3 -d +k +t
cut m>a
link m>k k>t a>t
t #g 10 lines, ready
k #g counts on arrival
m>k write 3
k>t push 0.8
n<>a<>t req 2
4 +b
link k>b
k>b push 2
m>k write 3
n<>a<>t req 1
5 -b +w +o
link w>k k>o
w #g +300 plays
o #a −100 plays
k #g 9,200 this hour
w>k push 2
k>o kill 1.5
k>t push 0.8
n<>a<>t req 1
6 -w -o +b +h +y
link b>h h>y
b #g 60 minutes
h #g 24 hours
y #g 30 days
k>b push 2
b>h push 1
h>y push 0.7
7 -b -h -y -k +x +z +g
cut m>k k>t
link m>x m>z x>g z>g g>t
x #a half the listeners
z #a half the listeners
m>x write 3
m>z write 3
x>g msg 0.8
z>g msg 0.8
g>t push 0.8
8
x #r Monsoon 80: not sent
z #r Monsoon 80: not sent
g #r A 100, D 95
x>g msg 1 A, B
z>g msg 1 D, E
g>t push 0.8
t #r Monsoon is missing
t !
9
x #g Monsoon 160, A 100
z #b D 95, B 90
g #g first: Monsoon 160
x>g msg 1
z>g msg 1
g>t push 0.8
m>x write 3
m>z write 3
10
x = Shard 1|sketch table
z = Shard 2|sketch table
x #v 0.54 MB, fixed
z #v shared counters
m>x write 4
m>z write 4
x>g msg 0.8
z>g msg 0.8
g>t push 0.8
11 +f +r
cut m>x m>z
link m>f f>x f>z f>r
f #r 49,990 fakes ignored
r #b all 50,000 kept
m>f poison 4
f>x write 0.8
f>z write 0.8
f>r push 1.5
12
t #g ready in advance
m>f>x write 2
m>f>z write 2
f>r push 1
x>g msg 0.8
z>g msg 0.8
g>t push 0.8
n<>a<>t req 1.5
`,

  notes: {
    n: 'A listener who opens the home screen and looks at the three top 10 lists.',
    a: 'The server that answers the app. For a top list, it only reads a list that is ready.',
    m: 'All listeners. Each time one of them plays a song, a small play event goes into the system.',
    d: 'A table with one row for each play. Counting it again at each view is far too slow.',
    k: 'It adds each play to the count of its song, and saves the 10 highest songs again and again.',
    t: 'A small stored list of 10 songs for each time range. Screens read this and nothing else.',
    b: 'One small count for each song and minute. The hour total is the sum of the 60 newest ones.',
    w: 'The newest minute. Its plays are added to the hour total.',
    o: 'The minute that is now more than an hour old. Its plays are taken off the hour total.',
    h: 'One count for each song and hour. The day list adds the 24 newest ones.',
    y: 'One count for each song and day. The month list adds the 30 newest ones.',
    x: 'A machine that counts a part of the songs. All plays of one song go to the same shard.',
    z: 'The second counting machine. It owns the other songs.',
    g: 'It takes the short list of each shard and makes one top list. This is correct only when no song is split.',
    f: 'It drops plays over the limit for one listener, before they reach a counter.',
    r: 'A file of all plays as they arrived. You can count it again after a rule change or an error.',
  },

  tips: [
    { s: 'Three lists', tag: 'Clarify', tip: 'Ask which time ranges, how fresh, and whether the list must be exact.', ask: 'What do you ask before you design a top 10 songs list?', say: '"I\'d ask how old the list may be and whether it must be exact. A few seconds of delay and a small error cost little here and save a lot. I\'d check that against a payment report, where an error isn\'t acceptable."', avoid: '"I start with a database and add the top 10 query."', why: 'Fresh and exact are choices, and they decide the whole design.' },
    { s: 'Count on view', tag: 'Trap', tip: 'Multiply the rows read by the number of views. Say the result out loud.', ask: 'Why not run GROUP BY and ORDER BY when the home screen opens?', say: '"I wouldn\'t, because each view repeats a count over millions of rows. The cost grows with plays and with viewers together. I\'d measure the query on a full hour of data to show it."', avoid: '"An index makes the query fast enough."', why: 'Shows that repeated work, not one slow query, is the real problem.' },
    { s: 'Prepared list', tag: 'Design', tip: 'Split the write path from the read path, then draw the small list between them.', ask: 'How can a home screen show a top list in a few milliseconds?', say: '"I\'d count plays as they arrive and save the top 10 every few seconds. Screens read that stored list. The price is a list that is a few seconds old, and I\'d monitor that age."', avoid: '"I cache the slow query for a day."', why: 'Moves the work to write time and keeps each view cheap.' },
    { s: 'Minute buckets', tag: 'Whiteboard', tip: 'Draw a row of small boxes, one for each minute, and circle the newest 60.', ask: 'How do you know the plays of one song in the last hour only?', say: '"I\'d keep a count for each song and minute, and add the newest 60. It costs more memory than one total, but a total can\'t forget old plays. I\'d test a song that stopped an hour ago."', avoid: '"I reset all counters at the start of each hour."', why: 'Small time buckets make any recent range possible.' },
    { s: 'Sliding hour', tag: 'Design', tip: 'Say it as one line: add the new bucket, subtract the old one.', ask: 'The hour window moves by one minute. What work do you do?', say: '"I\'d add the new minute to the total and subtract the minute that left. That is two operations, not 60. The list moves in one-minute steps, which is the trade-off. I\'d verify totals against a full recount."', avoid: '"I add all 60 buckets again for every view."', why: 'Keeps the cost of a moving window small and constant.' },
    { s: 'Bigger buckets', tag: 'Trade-off', tip: 'Count the buckets: 114 a song against 43,200 a song.', ask: 'The list covers 30 days. Do you keep every minute?', say: '"I\'d join minutes into hours, and hours into days. We keep about 114 counts a song instead of 43,200. The cost is that long lists move in larger steps. I\'d check that users don\'t notice."', avoid: '"I keep all minutes for a month, to be exact."', why: 'Uses fine steps only where a user can see them.' },
    { s: 'Shards', tag: 'Scale', tip: 'Say plays each second first. Then say what you split by.', ask: 'One machine cannot count all plays. How do you split the work?', say: '"I\'d split the plays over shards and join their short lists. Before I pick the split key, I\'d check one risk: a song spread over many shards. I\'d walk through a small example with two shards."', avoid: '"I add machines behind a load balancer and join the results."', why: 'Names the split key as the decision that can break the answer.' },
    { s: 'Lost winner', tag: 'Trap', tip: 'Use the two-shard example: third on both, first in total.', ask: 'Each shard sends its top 10. Is the joined top 10 always right?', say: '"I\'d answer no, when one song is spread over shards. It can be 11th on each shard and first in total. Asking each shard for more lowers the risk only. I\'d test it with an example that hides the winner."', avoid: '"Yes, the best songs are always in some top 10."', why: 'This is the classic error of a split top list.' },
    { s: 'Split by song', tag: 'Design', tip: 'Name the new risk in the same answer: one hot song.', ask: 'How do you make the joined top list correct?', say: '"I\'d send all plays of one song to one shard, so each shard has full totals. The price is that a very popular song can overload its shard. I\'d watch the load and split only that song, with a sum before ranking."', avoid: '"I split by listener, because the load is even."', why: 'Gives the correct merge and admits the hot key that it creates.' },
    { s: 'Sketch', tag: 'Trade-off', tip: 'Say what the error is relative to: all plays, not the plays of one song.', ask: 'There are far too many songs for exact counts in memory. What now?', say: '"I\'d use a count-min sketch: 0.54 MB, with an extra of at most 10,000 plays in 100 million. That error is fine for hits but not for small songs, which is the trade. I\'d compare it with exact counts on one hour."', avoid: '"The sketch is wrong by 0.01% for each song."', why: 'Shows the memory, the error and who suffers from it.' },
    { s: 'Fake plays', tag: 'Verify', tip: 'Keep the raw data. It lets you change a rule and count again.', ask: 'A program plays one song all night to reach the top. What do you do?', say: '"I\'d limit how many plays one listener adds for a song each hour. A real fan who repeats a song pays that price. I\'d keep raw plays, so we can audit them and recount when a rule changes."', avoid: '"I block every account that plays a song twice."', why: 'Limits the damage without losing the original data.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with the three ideas, then name the two-shard trap.', ask: 'Summarize your top songs design. What would you test first?', say: '"I\'d sum it up as prepared lists, time buckets and a split by song. The main cost is a small delay and some error if we use a sketch. First I\'d test a winner that is third on two shards."', avoid: '"It is a sorted list in a database."', why: 'Ends with a test that catches the most likely wrong design.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design the top 10 songs of the last hour, day and month.',
    twist: 'A song is third on every shard but first in total.',
    answer: 'Count plays in minute buckets, join them into hours and days, keep each song on one shard, and save the top 10 lists in advance. Use a sketch only when a small error is acceptable.',
    avoid: '"Each shard sends its top 10, and I join the lists."',
    sayInstead: '"I\'d send each song to one shard, so each shard has full totals, then join their lists. The risk is a hot song, so I\'d watch shard load. I\'d test it with a winner that is spread over two shards."',
    why: 'Avoids the wrong merge and names the hot song that the repair can create.',
  },

  start: { after: ['sharding', 'batch-stream'], words: [['Play', 'one event: a listener played one song'], ['Bucket', 'the count of one song in one short time range'], ['Window', 'the time range that a list covers'], ['Shard', 'one machine that counts a part of the songs']] },
  check: ['Each of two shards sends its top 2, and plays are split by listener. Can the best song be missing?', 'Yes, it can be third on both shards', 'No, the best song is in some top 2', 'Only if one shard stops working', 'No, because the joiner adds all the counts', 'A song with 80 plays on each shard has 160 in total, but neither shard sends it.'],
  sources: [['Redis: Count-min sketch', 'https://redis.io/docs/latest/develop/data-types/probabilistic/count-min-sketch/'], ['Elasticsearch: Why term counts are approximate', 'https://www.elastic.co/docs/reference/aggregations/search-aggregations-bucket-terms-aggregation']],
  scenario: ['The “most read today” list is empty at midnight', 'A news app counts reads in one total for each article and day. At 00:00 all totals start again. For an hour, the “most read” list shows random articles with two or three reads.', 'What do you change?', 4, 'Add up the newest 24 hour buckets', 6, 'The list always covers a full day. It moves each hour and never starts from zero.', 'Show yesterday’s list until 01:00', 3, 'The screen looks normal for one hour. But new stories stay hidden during that time.', 'Count all read events again at each page view', 'The list is full, but each view reads millions of rows, and the database slows down.', 'A moving window drops old data a little at a time, not all at once.'],
};
