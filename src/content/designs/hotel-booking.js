import { card, chart, recap, step } from './helpers.js';

const nights = ['30 Dec', '31 Dec', '1 Jan'];
const row = (label, cells, tones = []) => ({ label, cells: cells.map((text, i) => ({ text: String(text), tone: tones[i] || 'neutral' })) });

export default {
  lesson: {
    title: 'Design a Hotel Booking System',
    summary: 'Sell each room for each night only once, also when two guests want the same dates and one of them taps Pay twice.',
    level: 'intermediate',
    metrics: ['stayOversold', 'stayWait'],
    legend: [['req', 'request'], ['write', 'change of stock'], ['slow', 'waiting or repeated request'], ['ping', 'hold'], ['msg', 'message'], ['push', 'copy for search'], ['poison', 'wrong write']],
    goals: [
      { text: 'Turn a stay into nights and find the free rooms', step: 3 },
      { text: 'Book all nights or none, with two guests at once', step: 5 },
      { text: 'Prevent two bookings that wait for each other', step: 7 },
      { text: 'Hold a room while the guest pays, and charge once', step: 9 },
      { text: 'Choose what may be out of date and what must be exact', step: 10 },
    ],
    steps: [
      step('Two guests', 'setup', 'Two guests want the last room',
        ['Sofia wants a sea-view double room in Goa, from 30 December to 2 January. Ken wants the same nights. For 31 December, the hotel has <b>one free room</b>.', 'Both tap “Book” in the same second. If the site says yes to both, one of them has no bed on New Year’s Eve.'],
        { stayOversold: 'possible', stayWait: '—' }, card('What the system must do', ['show free rooms for some dates', 'sell each room-night only once', 'charge each guest only once', '! two people, one room, one second'])),
      step('Count rooms', 'technique', 'Count the rooms of a type',
        ['On a plane, you choose seat 12A. In most hotels, you choose a <b>room type</b>, such as “sea-view double”. The hotel has 20 of them, and they are all equal for the guest.', 'So the system does not look for a room number. It keeps a <b>count</b> for each type. The front desk gives you a room number when you arrive.'],
        { stayOversold: 'possible', stayWait: '—' }, card('Two ways to sell', ['seat 12A: each seat is different', 'sea-view double: 20 equal rooms', '= store a count, not a room number'])),
      step('Nights', 'technique', 'A stay is a list of nights',
        ['Sofia arrives on 30 December and leaves on 2 January. She sleeps there for <b>three nights</b>: the 30th, the 31st and the 1st. The day when she leaves is not a night.', 'So the hotel can sell the night of 2 January to another guest. The system keeps one row of stock for each room type and each night.'],
        { stayOversold: 'possible', stayWait: '—' }, chart('matrix', 'Sofia: 30 Dec to 2 Jan', { cols: [...nights, '2 Jan'], rows: [row('Sofia', ['sleeps', 'sleeps', 'sleeps', 'leaves'], ['good', 'good', 'good'])] }),
        ['tip', 'Store the first night and the day of departure. The number of nights is the difference between them.']),
      step('Free rooms', 'insight', 'The fullest night decides',
        ['How many rooms can you sell for the full stay? Calculate each night: <b>rooms − booked − held</b>. The result is 2, 1 and 4.', 'Sofia needs all three nights. So the <b>smallest</b> number decides: one room is free for this stay. The four free rooms on 1 January do not help.'],
        { stayOversold: 'possible', stayWait: '—' }, chart('matrix', 'Free = rooms − booked − held', { cols: nights, rows: [row('Rooms', [20, 20, 20]), row('Booked', [17, 18, 16]), row('Held', [1, 1, 0]), row('Free', [2, 1, 4], ['good', 'warn', 'good'])] })),
      step('Lost check', 'problem', 'Check first, write later: both guests win',
        ['The simple program reads the stock, sees one free room, and then writes the booking. But Ken’s request reads the stock <b>between</b> Sofia’s read and Sofia’s write.', 'Both requests see 1. Both write a booking. With the held room, the hotel has now promised 21 rooms, but it has 20.'],
        { stayOversold: 'yes', stayWait: 'none' }, chart('seq', 'Both read before anyone writes', { actors: ['Sofia', 'Stock', 'Ken'], messages: [{ from: 1, to: 0, label: '1 free', tone: 'blue' }, { from: 1, to: 2, label: '1 free', tone: 'blue' }, { from: 0, to: 1, label: 'book', tone: 'green' }, { from: 2, to: 1, label: 'book', tone: 'red' }] }),
        ['warn', 'A transaction alone does not stop this. In the usual setting of PostgreSQL, both transactions can read the same old value.']),
      step('Lock nights', 'solution', 'Lock the nights, then check, then write',
        ['Do all the work in one <b>transaction</b>. First <b>lock</b> the three rows. Then check that each night has a free room. Then change all three rows, or none of them.', 'Ken’s request must wait until Sofia’s transaction ends. Then it reads the new number, 0, and Ken sees “sold out”.'],
        { stayOversold: 'no', stayWait: 'milliseconds' }, card('One transaction', ['SELECT … ORDER BY night FOR UPDATE', 'every night has 1 free room?', '= yes: change all 3 rows, COMMIT', '! no: ROLLBACK, nothing changes']),
        ['insight', 'People who only look at rooms do not wait. In PostgreSQL, a row lock stops other writers, not normal reads.']),
      step('Deadlock', 'problem', 'Two bookings wait for each other',
        ['Sofia’s request locks 30 December first and then wants 31 December. Ken comes from a different page of the site. Its code locks 31 December first and then wants the 30th.', 'Now each one waits for a lock that the other one has. This is a <b>deadlock</b>. The database finds it and stops one of the two.'],
        { stayOversold: 'no', stayWait: 'stuck' }, chart('seq', 'Each waits for the other', { actors: ['Sofia', '30 Dec', '31 Dec', 'Ken'], messages: [{ from: 0, to: 1, label: 'lock', tone: 'green' }, { from: 3, to: 2, label: 'lock', tone: 'green' }, { from: 0, to: 2, label: 'waits', tone: 'red', dashed: true }, { from: 3, to: 1, label: 'waits', tone: 'red', dashed: true }] })),
      step('Lock order', 'solution', 'Everyone locks the earliest night first',
        ['Make one rule for all code: lock the nights in <b>date order</b>. Now Ken’s request also starts with 30 December. That row is locked, so it waits there and has no other lock.', 'Sofia’s request gets all three nights and ends. Then Ken’s request continues. Nobody waits in a circle.'],
        { stayOversold: 'no', stayWait: 'milliseconds' }, card('The rule', ['sort the nights by date', 'lock in that order, in every program', '= the second request waits its turn', '# still retry a stopped transaction']),
        ['tip', 'Some locks can still collide in code that you did not expect. So retry a transaction that the database stopped.']),
      step('Hold', 'technique', 'Hold the room while the guest pays',
        ['Sofia needs a few minutes to type her card number. A database lock for that long would block everyone. So make a <b>hold</b>: add 1 to “held” for each night, and save an end time.', 'We choose 10 minutes. If she pays in time, “held” becomes “booked”. If not, a job gives the rooms back.'],
        { stayOversold: 'no', stayWait: 'milliseconds' }, card('A hold has an end', ['hold: held + 1, ends at 10:10', 'paid: held − 1, booked + 1', 'too late: held − 1', '= the lock lasts milliseconds, the hold minutes']),
        ['warn', 'Check the end time again in the transaction that confirms the booking. The payment can arrive after the hold ends.']),
      step('Pay twice', 'solution', 'A second tap must not pay again',
        ['Sofia taps Pay. The network fails before the answer comes, so she taps again. The server now has two equal requests.', 'The app gives each booking attempt one <b>idempotency key</b>, and sends the same key both times. The server knows the key, so it returns the first answer. It does not charge the card again.'],
        { stayOversold: 'no', stayWait: 'milliseconds' }, card('Same key, same answer', ['tap 1: key 7F3 → pays, answer lost', 'tap 2: key 7F3 → the saved answer', '= one booking, one payment', '! a new key for each tap pays twice'])),
      step('Search copy', 'tradeoff', 'Search may be late, booking may not',
        ['Thousands of guests look at dates, and few of them book. So search reads a <b>copy</b> of the stock that can be some seconds old. It may show a room that is already gone. The booking transaction checks the real stock and decides.', 'The hotel can also set a <b>sell limit</b>. Some guests cancel, so it may choose to sell 21 of 20 rooms. That is a business risk, not an error in the code.'],
        { stayOversold: 'only by choice', stayWait: 'milliseconds' }, card('A sell limit of 105%', ['20 rooms × 1.05 = 21', 'free = 21 − booked − held', '31 Dec: 21 − 18 − 1 = 2', '! too many guests arrive: find them a room']),
        ['insight', 'Ask this question about each screen: what happens if this number is ten seconds old?']),
      recap([['Count by night.', 'Keep one row for each room type and night. The night with the fewest free rooms decides.'], ['Lock, check, write.', 'Change all nights in one transaction, and always lock them in date order.'], ['Hold, then pay once.', 'A hold has an end time, and a repeated payment uses the same key.']],
        'Use this for anything that you sell by the day, such as rooms, cars or tools. For numbered seats, a unique rule on each seat is simpler.', { stayOversold: 'no', stayWait: 'milliseconds' }),
    ],
  },

  story: `
s p 0,-0.3 Sofia
k p 0,2.3 Ken
a b 1.4,1 blue server Booking API|checks and writes
r b 2.9,1 yellow hotel Last Room|31 December
t d 2.9,1 hotel 20 sea-view doubles
f b 4.4,1 orange key Front Desk|gives a room number
n1 b 3.2,-0.4 green moon 30 December|2 rooms free
n2 b 3.2,1 green moon 31 December|1 room free
n3 b 3.2,2.4 green moon 1 January|4 rooms free
x b 1.5,-0.3 blue server Sofia's Booking|transaction 1
y b 1.5,2.3 purple server Ken's Booking|transaction 2
d d 2.9,1 moon Night Stock
p b 1.4,2.6 yellow creditCard Payment|charges the card
j b 2.9,-0.5 purple clock Hold Timer|gives rooms back
g c 4.3,2.7 12 people who search
c b 2.9,2.6 green search Search Copy|some seconds old
links s<>a k<>a a>r a>t t>f a>n1 a>n2 a>n3
1 +s +k +a +r
r #r one room, two guests
r !
s>a>r req 2
k>a>r req 2
2 -r +t +f
t #g one count for all 20
f #a room number on arrival
s>a>t req 1.5
t>f msg 0.8
3 -t -f -k +n1 +n2 +n3
n1 #g night 1
n2 #g night 2
n3 #g night 3
s>a>n1 req 1
a>n2 req 1
a>n3 req 1
4
n1 #g 2 free
n2 #a 1 free: this decides
n3 #g 4 free
s>a>n1 req 1
a>n2 req 1
a>n3 req 1
5 +k -n1 -n3
n2 = 31 December|21 of 20 promised
a #r both saw 1 free
n2 #r one booking too many
n2 !
s>a>n2 write 1.5
k>a>n2 poison 1.5
6 +n1 +n3
n1 = 30 December|1 room free
n2 = 31 December|0 rooms free
n3 = 1 January|3 rooms free
n2 #g sold once
k #a waits, then: sold out
s>a write 1.5
a>n1 write 1
a>n2 write 1
a>n3 write 1
k>a slow 1
7 -a -n3 +x +y
link s>x k>y x>n1 y>n2 x..n2 y..n1
x #r waits for the 31st
y #r waits for the 30th
x !
y !
x>n1 write 0.8
y>n2 write 0.8
x>n2 slow 0.8
y>n1 slow 0.8
8
cut x..n2 y>n2 y..n1
link x>n2 y..n1
n1 #a everyone starts here
x #g gets both nights
y #a waits, holds no lock
x>n1 write 1.5
x>n2 write 1.5
y>n1 slow 0.8
9 -x -y -n1 -n2 +a +d +j
link a>d j>d
d #a held for 10 minutes
j #g frees old holds
s>a>d ping 1.5
j>d write 0.6
10 -j +p -k
link a>p
a #g key 7F3: seen before
p #g charged once
s>a slow 2
a>p write 0.7
a>d write 0.7
11 -p +g +c
link d>c g>c
c #a may be late
d #g always exact
g>c req 5
d>c push 1
s>a>d write 1
12 +p +j +k
d #g decides
s>a>d write 1
k>a slow 0.7
a>p write 0.7
g>c req 4
d>c push 1
j>d write 0.5
`,

  notes: {
    s: 'A guest who wants three nights: 30 December, 31 December and 1 January. Sofia leaves on 2 January.',
    k: 'A second guest who wants the same nights in the same second.',
    a: 'The server that takes booking requests. It locks the nights, checks the stock and writes the booking in one transaction.',
    r: 'The last free sea-view double for 31 December. Only one of the two guests can have it.',
    t: 'The number of rooms of one type. All 20 are equal for the guest, so the system stores a count.',
    f: 'The people at the hotel who choose the real room number when the guest arrives.',
    n1: 'The stock row for the night of 30 December: total rooms, booked rooms and held rooms.',
    n2: 'The stock row for the night of 31 December. It has the fewest free rooms, so it decides for the full stay.',
    n3: 'The stock row for the night of 1 January. Free rooms here do not help when the night before is full.',
    x: 'The database transaction for Sofia. It needs a lock on each night of the stay.',
    y: 'The database transaction for Ken. It needs a lock on the same nights.',
    d: 'The table with one row for each room type and night. This is the only place that decides if a room is free.',
    p: 'The payment service. It charges once for each key, also when the same request comes again.',
    j: 'A job that looks for holds past their end time and gives those rooms back.',
    g: 'Many people who look at dates and prices. Few of them book.',
    c: 'A copy of the stock for search. It can be some seconds late, because the booking checks the real stock again.',
  },

  tips: [
    { s: 'Two guests', tag: 'Clarify', tip: 'Say the promise first: one room-night is sold once. Then ask how large the hotel chain is.', ask: 'What must never go wrong in a hotel booking system?', say: '"I\'d protect one rule: we never sell a room-night twice by accident. Search can be a little old, and that trade lets me keep search fast. I\'d test the rule with two bookings for the last room at the same moment."', avoid: '"Everything must be exact and real time, including search."', why: 'Puts the strict promise in one place and keeps the rest simple.' },
    { s: 'Count rooms', tag: 'Design', tip: 'Compare rooms with seats. Equal rooms need a count, numbered seats need one row each.', ask: 'Do you store each physical room or a number for each room type?', say: '"I\'d store a count for each room type, because guests buy a type and not room 304. The cost is that the front desk must assign rooms later. I\'d confirm with you that guests can\'t choose a room number."', avoid: '"I lock room 304 as soon as the guest opens the page."', why: 'Shows that the data model follows what the guest really buys.' },
    { s: 'Nights', tag: 'Whiteboard', tip: 'Draw the nights as boxes. Leave the day of departure out.', ask: 'Which rows does a stay from 30 December to 2 January touch?', say: '"I\'d count three nights: the 30th, the 31st and the 1st. We don\'t count the day of departure, or we lose a sale each time. I\'d test stays of one night and stays over a new year."', avoid: '"That is four days, so I reserve four rows."', why: 'Avoids the most common off-by-one error in date ranges.' },
    { s: 'Free rooms', tag: 'Whiteboard', tip: 'Calculate free rooms for each night, then take the smallest number.', ask: 'Free rooms per night are 2, 1 and 4. How many stays can you sell?', say: '"I\'d take the minimum, so we can sell one stay. An average would sell rooms that don\'t exist. When a guest gives up one night, the answer can change, and I\'d check each night again."', avoid: '"The average is more than two, so two stays are fine."', why: 'Explains in one sentence why each night must have a free room.' },
    { s: 'Lost check', tag: 'Trap', tip: 'Walk through the two reads before the two writes. Use the number 1.', ask: 'Your code reads "1 free" and then inserts a booking. What can break?', say: '"I\'d expect two requests to read 1 before either one writes, and then we promise 21 of 20 rooms. A plain transaction doesn\'t stop it at the default level. I\'d prove it with a test that runs both at once."', avoid: '"It is inside a transaction, so it is safe."', why: 'Shows the exact order of events that breaks simple code.' },
    { s: 'Lock nights', tag: 'Design', tip: 'Say the order: lock, check, write, commit. Keep payment outside.', ask: 'How do you book three nights so that you never get only two of them?', say: '"I\'d lock the three rows, check each one, and change all of them in one transaction. The cost is a short wait for the second guest. I\'d keep the payment call outside, and measure how long we hold the locks."', avoid: '"I book night by night and delete the first ones if a later one fails."', why: 'Gives an all-or-nothing booking and names what it costs.' },
    { s: 'Deadlock', tag: 'Trap', tip: 'Draw two arrows that form a circle. Then name it.', ask: 'Two bookings for the same nights both stop. What happened?', say: '"I\'d suspect a deadlock: each one holds a night that the other one needs. The database stops one of them, so we risk an error for a real guest. I\'d check the database log for the two statements."', avoid: '"The database is slow, so I raise the timeout."', why: 'Finds the cause from the pattern of waits, not from a guess.' },
    { s: 'Lock order', tag: 'Design', tip: 'Give the rule in five words: always lock in date order.', ask: 'How do you make this deadlock impossible in your booking code?', say: '"I\'d sort the nights by date and lock them in that order in each program. It costs a rule that every team must follow. I\'d still retry a stopped transaction, and alert if the number of retries grows."', avoid: '"I add a random wait and hope that they miss each other."', why: 'Removes the circle and keeps a retry for the cases that remain.' },
    { s: 'Hold', tag: 'Trade-off', tip: 'Separate two times: a lock lasts milliseconds, a hold lasts minutes.', ask: 'The guest needs five minutes to pay. What do you do with the room?', say: '"I\'d save a hold with an end time instead of a database lock. A long hold is kind to the guest but it hides a room from others. I\'d start with 10 minutes and measure how many holds end without a payment."', avoid: '"I keep the transaction open until the payment is complete."', why: 'Keeps the database free while the guest types a card number.' },
    { s: 'Pay twice', tag: 'Debug', tip: 'Make the key once for each booking attempt, not once for each tap.', ask: 'The guest taps Pay twice on a bad network. Why is there only one charge?', say: '"I\'d create one idempotency key for the attempt and send it with each retry. The server saves the result with the key, which costs some storage. I\'d test it: lose the first answer, retry, and check for one charge."', avoid: '"I disable the button after the first tap, so it cannot happen."', why: 'Moves the protection to the server, where a lost answer is normal.' },
    { s: 'Search copy', tag: 'Trade-off', tip: 'Name the one number that must be exact. Everything else may be late.', ask: 'Search shows a room that is already sold. Is that a bug?', say: '"I\'d accept it, because search reads a copy and the booking checks the real stock. The price is that a few guests see \'sold out\' at the last step. I\'d monitor how often that happens and refresh the copy faster if it grows."', avoid: '"Search must lock the rows too, so that it is always right."', why: 'Accepts a small, visible delay to keep the booking path fast.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with the three ideas, then offer one failure to discuss.', ask: 'Summarize your hotel design. What would you test first?', say: '"I\'d sum it up as a count for each night, one transaction with ordered locks, and a hold before payment. The main cost is a short wait on popular nights. First I\'d test two guests and one room, with the payment answer lost."', avoid: '"It is a normal shop with a calendar."', why: 'Ends with a test that proves the most important promise.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design a booking system for a hotel chain.',
    twist: 'Two guests want the last room for three nights, and one of them taps Pay twice.',
    answer: 'Keep a stock count for each room type and night. Lock the nights in date order, check all, and change all in one transaction. Use a hold with an end time, and one key for each payment.',
    avoid: '"Read the free rooms, and if there is one, insert the booking."',
    sayInstead: '"I\'d lock the stock rows of all nights in date order, check each night, and change all or none. The second guest waits for some milliseconds, which is the cost. I\'d test two bookings for the last room at the same time."',
    why: 'Shows the race, the repair and the price of the repair in three sentences.',
  },

  start: { after: ['db-mvcc-isolation', 'design-ticket-booking'], words: [['Room type', 'a group of equal rooms, such as sea-view doubles'], ['Transaction', 'database steps that all happen or none happen'], ['Lock', 'a sign on a row that makes other writers wait'], ['Hold', 'a room kept for one guest for a short time']] },
  check: ['A guest wants three nights. The free rooms are 5, 1 and 8. How many of these stays can you sell?', '1', '5', '8', '4, because the average is above 4', 'The guest needs a room on each night, so the night with the fewest free rooms decides.'],
  sources: [['PostgreSQL: Row locks and deadlocks', 'https://www.postgresql.org/docs/current/explicit-locking.html'], ['Expedia: Hold a booking and resume it', 'https://developers.expediagroup.com/rapid/lodging/booking/hold-resume']],
  scenario: ['Three nights, but only two are booked', 'A guest books three nights. The code books one night after the other. The third night is full, and the program stops with an error. The first two nights stay booked.', 'What do you change?', 5, 'Lock and check all nights, then book all or none', 6, 'The booking changes only when each night has a free room. An error leaves nothing behind.', 'A job each hour that deletes incomplete bookings', 9, 'The rooms come back, but up to an hour too late. Other guests see “sold out” until then.', 'Try the third night again until it works', 'The night is full. The guest waits, and two nights stay blocked.', 'A stay is one unit: all nights or none.'],
};
