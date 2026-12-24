import { card, chart, recap, step } from './helpers.js';

const row = (label, cells, tones = []) => ({ label, cells: cells.map((text, i) => ({ text, tone: tones[i] || 'neutral' })) });
const bar = (label, to, note, tone) => ({ label, from: 0, to, note, tone });

export default {
  lesson: {
    title: 'Design Price Alerts',
    summary: 'Tell each user once when a price reaches their target, without reading millions of rules at every price change.',
    level: 'intermediate',
    metrics: ['alertRead', 'alertRepeat'],
    legend: [['write', 'save or update'], ['push', 'price or alert'], ['req', 'search for rules'], ['msg', 'request to send'], ['heavy', 'reading many rules'], ['poison', 'old price, late']],
    goals: [
      { text: 'Find only the rules that a price change reaches', step: 3 },
      { text: 'Tell a price below the target from a price that crosses it', step: 4 },
      { text: 'Send one message while the price wobbles', step: 6 },
      { text: 'Survive late prices and crashes without repeats', step: 8 },
      { text: 'Split the work by product', step: 9 },
    ],
    steps: [
      step('One wish', 'setup', 'One wish, millions of rules',
        ['A game console costs $650. Aisha asks for one message when it costs $640 or less. Then she closes the app and goes to work.', 'Say 200,000 people left such a rule on this console, and the shop changes prices often. Nobody keeps checking by hand. The system must watch for all of them, and stay quiet until it matters.'],
        { alertRead: '—', alertRepeat: '—' }, card('What the system must do', ['save one rule: console, $640 or less', 'watch each new price', 'send Aisha one message', '! 200,000 rules on one product (example)'])),
      step('Read all', 'problem', 'Reading every rule for every price',
        ['The first idea: when a new price arrives, read all the rules for the console and test each one. The price moves from $650 to $640.', 'The program reads 200,000 rules to find the few that matter. The next price change costs the same again. Prices arrive faster than the work ends, so Aisha’s message comes late.'],
        { alertRead: '200,000', alertRepeat: '—' }, chart('bars', 'One price change', { bars: [bar('Rules read', 1, '200,000', 'red'), bar('Targets $640 to $649', 0.05, '10,000', 'green')] })),
      step('Sort rules', 'technique', 'Keep the rules sorted by price',
        ['Sort the console’s rules by target price, like names in a phone book. Such a sorted structure is an <b>index</b>. A database finds a range of values in it fast.', 'Rules that wait for a fall go in one index. Rules that wait for a rise, such as “tell me above $700”, go in a second one.'],
        { alertRead: '—', alertRepeat: '—' }, chart('matrix', 'Falling-price index of the console', { cols: ['target', 'user'], rows: [row('…', ['$638', 'Ken']), row('…', ['$640', 'Aisha'], ['info', 'info']), row('…', ['$645', 'Mira']), row('…', ['$660', 'Leo'])] }),
        ['tip', 'A B-tree index or a sorted set in Redis can do this.']),
      step('Crossed range', 'solution', 'Read only what the price passed',
        ['The price falls from $650 to $640. A rule is reached now only if its target lies between: from $640, and below $650. We read that slice of the index.', 'Say targets spread evenly from $500 to $700. That is 200,000 ÷ 200 = 1,000 rules for each dollar. The fall covers 10 dollars, so we read 10,000 rules.'],
        { alertRead: '10,000', alertRepeat: '—' }, card('The sum', ['200,000 rules ÷ 200 dollars', '= 1,000 rules per dollar', '650 − 640 = 10 dollars', '= 10,000 rules, not 200,000', 'finding the start: about 18 halvings']),
        ['insight', 'The work now grows with the size of the price move, not with all the rules.']),
      step('Below or crossed', 'technique', '“Below” is not the same as “crossed”',
        ['A tempting query is “all targets at or above $640”. It means “the price is below my target”. That gives 60 dollars of rules: 60,000.', 'Most of them matched before, so they would get a message again at each update. We want the moment of <b>crossing</b>: the old price was above the target, and the new one is not.'],
        { alertRead: '60,000 with “below”', alertRepeat: 'many with “below”' }, chart('bars', '$650 to $640', { bars: [bar('All rules', 1, '200,000', 'gray'), bar('Price below target', 0.3, '60,000', 'red'), bar('Crossed now', 0.05, '10,000', 'green')] }),
        ['warn', 'Mira saves “$660 or less” while it costs $650. No crossing will come. We choose to send at once.']),
      step('Wobble', 'problem', 'A wobbling price sends again and again',
        ['The price reaches $640, and Aisha gets her message. Then it goes to $641 and back to $639, all in one minute.', 'The drop from $641 to $639 crosses $640 again. Aisha gets a second message, and then more with each wobble. After a few, she turns off all alerts.'],
        { alertRead: '10,000', alertRepeat: 'yes: each dip' }, chart('curve', 'Price in one minute', { series: [{ label: 'price', tone: 'blue', points: [[0, 650], [1, 640], [2, 641], [3, 639], [4, 641], [5, 639]] }], maxX: 5, minY: 630, maxY: 660, xLabel: 'updates', yMaxLabel: '$660', yMinLabel: '$630', threshold: 640, thresholdLabel: '$640' })),
      step('Armed or fired', 'solution', 'Remember that the rule already fired',
        ['Give each rule a state. <b>ARMED</b> means ready to send. After the message, it becomes FIRED, and a FIRED rule sends nothing.', 'We arm it again only when the price climbs clearly away, say to $660. So $641 changes nothing. Change ARMED to FIRED only if it is still ARMED, so two workers cannot both win.'],
        { alertRead: '10,000', alertRepeat: 'none' }, chart('matrix', 'Aisha’s rule: send at $640, arm at $660', { cols: ['state after', 'message'], rows: [row('$650', ['ARMED', 'no']), row('$640', ['FIRED', 'yes'], ['warn', 'good']), row('$641', ['FIRED', 'no'], ['warn']), row('$639', ['FIRED', 'no'], ['warn']), row('$660', ['ARMED', 'no'], ['good'])] })),
      step('Late price', 'problem', 'An old price arrives late',
        ['A message with the old price, $660, was stuck in the network. It arrives after $639. The system would arm Aisha’s rule again, and the next $639 would message her.', 'So the shop numbers its prices. This <b>version</b> only goes up. We keep the newest version for each product and drop any price that is not newer. $660 is version 41, and we hold 45.'],
        { alertRead: '10,000', alertRepeat: 'none' }, chart('matrix', 'Keep only newer versions', { cols: ['price', 'version', 'use it?'], rows: [row('first', ['$641', '44', 'yes'], ['', '', 'good']), row('next', ['$639', '45', 'yes'], ['', '', 'good']), row('late', ['$660', '41', 'drop'], ['bad', 'bad', 'bad'])] }),
        ['warn', 'Do not order prices by the time they arrive. Order them by the source’s number.']),
      step('Crash', 'solution', 'A crash must not send twice',
        ['The matcher asks for Aisha’s message and crashes before it saves FIRED. After the restart, it reads the same price again and asks again.', 'So each request carries a key: her rule plus its <b>round number</b>, which goes up at each new arming. The sending service remembers keys and drops the repeat.'],
        { alertRead: '10,000', alertRepeat: 'none' }, chart('seq', 'Same key, one message', { actors: ['Matcher', 'Sender'], messages: [{ from: 0, to: 1, label: 'rule 7, round 1', tone: 'green' }, { from: 0, to: 0, label: 'crash', tone: 'red' }, { from: 0, to: 1, label: 'same key', tone: 'amber' }, { from: 1, to: 0, label: 'seen', tone: 'gray', dashed: true }] }),
        ['tip', 'Ask first. Then save FIRED and the price version together. The other order can lose the alert.']),
      step('Lanes', 'technique', 'One product, one lane',
        ['Prices of one product must be handled in order. So all prices of the console go to the same <b>partition</b>, a lane that one worker reads in sequence.', 'Other products use other lanes and run side by side. A very popular product is too much for one worker. Then split its rules into two groups. Each group receives every price of that product.'],
        { alertRead: '5,000 per worker', alertRepeat: 'none' }, card('Split by product, then by rules', ['console prices → lane 1, in order', 'headphone prices → lane 2', 'console too busy?', '= rules in 2 groups, both see every price', '10,000 crossed → about 5,000 each'])),
      step('Live screen', 'tradeoff', 'The screen may skip, alerts may not',
        ['Aisha opens the app and watches the price live. A slow phone only needs the newest price. Older ones can be thrown away.', 'The matcher must not do that. Say the price drops to $638 and returns to $655 within a second. A screen may never show it, but the price did cross $640. Delivery is its own job; see the notification lesson.'],
        { alertRead: '10,000', alertRepeat: 'none' }, chart('matrix', 'Three quick prices', { cols: ['$652', '$638', '$655'], rows: [row('Screen', ['skip', 'skip', 'show'], ['', '', 'good']), row('Matcher', ['check', 'FIRE', 'check'], ['good', 'good', 'good'])] })),
      recap([['Read the slice.', 'Sort rules by target, and read only the range that the price crossed.'], ['Fire once.', 'Keep ARMED or FIRED, and arm again only at a clear distance.'], ['Trust order and keys.', 'Drop old versions, and give each message a key that survives a retry.']],
        'Use this to watch a value against many limits, such as prices or sensor readings. For a few hundred rules, checking them all is fine.', { alertRead: '10,000', alertRepeat: 'none' }),
    ],
  },

  story: `
a p 0,0 Aisha
sh b 0,2.6 purple cart Shop|sends prices
m b 1.6,1.3 blue workflow Matcher|checks prices
r d 3,1.3 database Rule Store
i b 3,-0.4 yellow listOrdered Price Index|targets in order
n b 1.6,-0.4 orange bell Alert Sender
m2 b 3,2.6 green workflow Second Matcher|half of the rules
sc p 1.6,2.6 Live Screen
links a>r sh>m r>m
1 +a +sh +m +r
a #b wants $640 or less
r #a 200,000 console rules
a>r write 0.8
sh>m push 1
2
cut a>r
m #r reads all 200,000
m !
sh>m push 1.5
r>m heavy 8
3 +i
link r>i m<>i
cut r>m
link m>r
i #g sorted by target
r>i write 2
sh>m push 1
4
m #g asks for 640 to 650
i #g returns 10,000
sh>m push 1
m<>i req 1.5
5 +n
link m>n n>a
m #r below: 60,000 again
n !
a #a same message again
m<>i req 2
m>n msg 5
n>a push 5
6
m #a crossed again
sh #a 640, 641, 639
a #r second message
sh>m push 2.5
m<>i req 2
m>n msg 2.5
n>a push 2.5
7
r #g Aisha: FIRED
m #g 641: nothing to do
a #g one message
sh>m push 2
m>r write 1
m>n msg 0.4
n>a push 0.4
8
sh #r late 660, version 41
m #g drops it: 45 is newer
r #g stays FIRED
sh>m poison 1.5
9
m #r crashed, reads again
m !
n #g key seen: drop
a #g still one message
sh>m push 1
m>n msg 2
n>a push 0.4
m>r write 1
10 -i -sc +m2
cut m<>i r>i
link sh>m2 r>m2 m2>n
m #b group 1, all prices
m2 #g group 2, all prices
sh>m push 2
sh>m2 push 2
r>m2 req 1
m>n msg 0.5
m2>n msg 0.5
11 -m2 -n -a +sc
sc = Aisha's Screen
cut sh>m2 r>m2 m2>n n>a
link sh>sc
sc #a newest price only
m #g checks every price
sh>sc push 1
sh>m push 4
m>r write 0.6
12 +i +n +a
sc = Live Screen
link a>r r>i m<>i n>a
r #g ARMED or FIRED
i #g read the slice
m #g newer versions only
n #g one key, one message
a>r write 0.6
sh>m push 1.5
m<>i req 1
m>n msg 0.6
n>a push 0.6
sh>sc push 1
`,

  notes: {
    a: 'She wants one message when the console costs $640 or less.',
    sh: 'The source of prices. It gives each price a version number that only goes up.',
    m: 'The worker that takes each new price, finds the rules that it crossed and asks for messages.',
    r: 'The database of all rules, with the state of each: ARMED or FIRED.',
    i: 'The same rules kept in order of target price, so that a price range can be read at once.',
    n: 'The service that delivers messages. It remembers each key, so a repeated request is dropped.',
    m2: 'A second worker for a very popular product. It holds half of the rules and sees every price.',
    sc: 'The price on an open app. It may skip prices, because only the newest one matters to the eye.',
  },

  tips: [
    { s: 'One wish', tag: 'Clarify', tip: 'Ask what “once” means: once ever, or once each time the price returns.', ask: 'What do you ask before you design price alerts?', say: '"I\'d ask how many rules one product has, how often prices change and whether an alert repeats. A wrong guess either spams or misses people. I\'d write one price sequence and agree on the messages it should send."', avoid: '"I send an email when the price is low."', why: 'Fixes the meaning of one message before any code.' },
    { s: 'Read all', tag: 'Scale', tip: 'Multiply rules by price updates per second. That is your work.', ask: 'Why not check every rule on each price change?', say: '"I\'d work out rules times updates first: 200,000 rules at each change is too much work for a busy product, and alerts would lag. It\'s fine for a few hundred rules. I\'d measure the age of the oldest price."', avoid: '"A faster server will solve it."', why: 'Puts a number on the cost and names when the simple way works.' },
    { s: 'Sort rules', tag: 'Design', tip: 'Say which column is sorted: product first, then target price.', ask: 'How do you find the rules that care about a price?', say: '"I\'d index them by product and target, with separate sets for falling and rising rules. An index costs memory and slows writes a little. I\'d check the query plan shows a range read, not a full scan."', avoid: '"I index the user id, and that is enough."', why: 'Matches the index to the question that each price asks.' },
    { s: 'Crossed range', tag: 'Whiteboard', tip: 'Draw a number line with the old and new price. Shade the gap.', ask: 'The price falls from 650 to 640. Which rules do you read?', say: '"I\'d read targets from 640 up to, but not including, 650. With even targets that\'s 10,000 of 200,000. A big jump still reads a lot, which is a risk, so I\'d test a crash from 700 to 500."', avoid: '"All rules with a target above 640."', why: 'Gets both ends of the range right and finds the worst case.' },
    { s: 'Below or crossed', tag: 'Trap', tip: 'Ask what happens at the second update at the same price.', ask: 'Your query returns targets above the new price. What goes wrong?', say: '"I\'d expect the same users to match again at every update, so they get spammed. Crossing needs the old price as well. I\'d also decide what a rule does when the price already passed it, and test that case."', avoid: '"Nothing, because below is below."', why: 'Separates a state that lasts from a moment that happens once.' },
    { s: 'Wobble', tag: 'Debug', tip: 'Plot the price around the target. Count how often it crosses.', ask: 'A user got 20 alerts in one minute for one rule. Why?', say: '"I\'d look at the price history and expect it to wobble around the target, crossing many times. Without state, each crossing sends. The risk is that users switch alerts off. I\'d check the log per rule id."', avoid: '"The phone repeats the push by mistake."', why: 'Finds the pattern in the data before blaming delivery.' },
    { s: 'Armed or fired', tag: 'Design', tip: 'Draw two states and two arrows: fire at 640, arm again at 660.', ask: 'How do you send one message while the price moves around 640?', say: '"I\'d keep ARMED or FIRED per rule and re-arm only past a margin. The cost is that a dip inside the margin stays silent. I\'d let a conditional update claim the rule and test two workers at once."', avoid: '"I wait ten minutes and then send again."', why: 'Uses state and a price margin, and names what gets lost.' },
    { s: 'Late price', tag: 'Verify', tip: 'Replay an old price after a new one in a test.', ask: 'How do you protect alerts from prices that arrive out of order?', say: '"I\'d take a version from the source and drop any price that isn\'t newer for that product. It costs one stored number per product, and a source that resets its count is a risk. I\'d test a replayed old price."', avoid: '"I use the time when my server received it."', why: 'Orders prices by their source, not by network luck.' },
    { s: 'Crash', tag: 'Trap', tip: 'Ask what happens if the process dies between two lines.', ask: 'The worker dies after it asked to send but before it saved. What then?', say: '"I\'d expect the price to be read again, so the request repeats. A key from the rule id and round lets the sender drop it. The price is a store of seen keys. I\'d kill the worker in a test at that point."', avoid: '"The queue gives exactly-once, so it can\'t happen."', why: 'Accepts repeats as normal and makes them harmless.' },
    { s: 'Lanes', tag: 'Scale', tip: 'Partition by product for order. Split rules only for the hot one.', ask: 'One console gets far more rules than all other products. What now?', say: '"I\'d keep one lane per product for order and split the hot product\'s rules into groups that each read all its prices. The cost is that prices are read twice. I\'d watch the lag of each group."', avoid: '"I send its prices to any free worker."', why: 'Spreads the load without losing the order of prices.' },
    { s: 'Live screen', tag: 'Trade-off', tip: 'Say which consumer may skip values and which may not.', ask: 'Can the matcher keep only the newest price when it is behind?', say: '"I\'d say no: a dip that goes back up would vanish, and the user misses an alert. For the screen it\'s fine and saves traffic. The cost is two paths. I\'d test a fast dip and check that it still fires."', avoid: '"Yes, only the newest price matters everywhere."', why: 'Shows that the same stream has two different rules.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with range read, state and order, then offer a failure.', ask: 'Summarize your alert design. What do you test first?', say: '"I\'d sum it up as a range read over sorted targets, a fired state with a margin, and versions plus keys. The cost is more state per rule. First I\'d replay a wobbling price and count the messages."', avoid: '"It is a cron job that checks prices."', why: 'Ends with a test that proves one message per wish.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design price alerts for an online shop.',
    twist: 'One console has 200,000 alert rules, and its price wobbles around a popular target.',
    answer: 'Keep rules sorted by target and read only the crossed range. Keep ARMED or FIRED with a re-arm margin. Drop old versions and give each message a key.',
    avoid: '"On each price, check all rules and message everyone below."',
    sayInstead: '"I\'d read only the targets that the price crossed and fire each armed rule once. It costs state per rule. I\'d test a wobbling price and a late old price."',
    why: 'Answers speed, spam and late data in three sentences.',
  },

  start: { after: ['indexes', 'design-notifications'], words: [['Index', 'a sorted structure that finds a range fast'], ['Crossing', 'the moment the price passes a target'], ['Version', 'a number from the source that only goes up'], ['Partition', 'a lane that one worker reads in order']] },
  check: ['There are 1,000 rules for each dollar. The price falls from $620 to $615. How many falling-price rules did it cross?', '5,000', '85,000, all targets above $615', '200,000', '1,000', 'The fall passes 5 dollars of targets: 5 × 1,000 = 5,000. The others were passed earlier or are not reached.'],
  sources: [['Redis: read a range of a sorted set', 'https://redis.io/docs/latest/commands/zrangebyscore/'], ['Apache Flink: event time and late events', 'https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/']],
  scenario: ['A new rule never fires', 'A console costs $650. Leo saves “tell me at $660 or less” and waits for weeks. The price stays near $650. No message comes.', 'What do you change?', 4, 'Check the current price when a rule is saved, and send if it already matches', 5, 'The rule is true at once, and no crossing will ever come. Then mark it FIRED as usual.', 'Test all rules against the price once an hour', 2, 'Leo would hear within an hour, but the hourly job reads all rules again.', 'Send on every price below the target', 'Leo gets a message at each update, and so do thousands of others.', 'A rule that waits for a crossing needs a check on the day it is born.'],
};
