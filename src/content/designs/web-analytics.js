import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (waCount, waReads) => ({ waCount, waReads });
export default {
  lesson: {
    title: 'Design Web Analytics',
    summary: 'Count views and visitors for many websites, answer in a second, and keep no names.',
    level: 'advanced',
    metrics: ['waCount', 'waReads'],
    legend: [['req', 'page view'], ['msg', 'event'], ['write', 'saved rows'], ['push', 'totals'], ['res', 'answer to Noor'], ['mine', 'views of a robot'], ['kill', 'lost event'], ['slow', 'slow question']],
    goals: [
      { text: 'Send an event without a delay for the reader', step: 4 },
      { text: 'Read only the columns that a question needs', step: 5 },
      { text: 'Count visitors with very little memory', step: 6 },
      { text: 'Repair totals after bad data', step: 9 },
      { text: 'Count people without a cookie', step: 10 },
    ],
    steps: [
      step('Viral recipe', 'setup', 'A lentil soup gets famous',
        ['Noor writes a recipe blog in Cairo. This morning a famous cook shared her lentil soup, and thousands of people come. Noor wants to know how many, from where, and if they read to the end.', 'We build a service for her and for a hundred thousand other sites. Together they send one billion events a day. That is 11,574 each second.'],
        m('unknown', '—'), card('What Noor wants to see', ['views: how often a page was opened', 'visitors: how many people', 'time: how long they stay', '= 1,000,000,000 ÷ 86,400 = 11,574 a second'])),
      step('One number', 'problem', 'A single number answers one question',
        ['The first idea is a counter for each page. Each view adds one. At noon, the soup shows 40,000.', 'Then Noor asks: “How many came from Egypt? How many on a phone?” The counter cannot tell. It kept the sum and forgot the views. We could add a counter for each question, but we do not know tomorrow’s questions.'],
        m('views only', 'one number'), card('Counter of the soup page', ['12:00 → 40,000', '! from which country?', '! phone or computer?', '! how many different people?'])),
      step('Events', 'technique', 'Write down each view',
        ['We save what happened, not only the sum. For each view, a small script in the page sends an <b>event</b>. It has the time, the page, the country and the type of device.', 'The events first go into a queue. A busy hour makes the queue longer, but the reader never waits for our database. Later we can count the events in any way that we like.'],
        m('views, countries, devices', 'all rows'), card('One event', ['site: noor-cooks, page: /lentil-soup', 'time: 12:03:07', 'country: EG, device: phone', 'came from: a video site'])),
      step('Last event', 'problem', 'The reading time is missing',
        ['To know how long people read, the script sends one more event at the end. It waits for the page to close.', 'On phones, this event often never comes. People do not close a page. They go to another app, and later the phone removes the page without a word. So Noor sees reading times for computers and almost none for phones.'],
        m('phones are missing', 'all rows'), seq('A reader on a phone', ['Reader', 'Page', 'Collector'], ['0>1 blue opens the soup', '1>2 blue view', '0>1 gray changes to another app', '1>2~ red “closed” never sent'])),
      step('Hidden page', 'solution', 'Send when the page is hidden',
        ['The browser tells the page when it goes out of sight. That is the last safe moment, on a phone too. We send the reading time then.', 'A normal request could hold up the next page. The browser has a call for this, <b>sendBeacon</b>. It takes a small message and sends it in the background. If the reader comes back, we send again, and the later time counts.'],
        m('views, visitors, time', 'all rows'), seq('The same reader', ['Reader', 'Page', 'Collector'], ['0>1 blue opens the soup', '1>2 blue view', '0>1 gray changes to another app', '1>2 green hidden, read 95 seconds']),
        ['tip', 'A beacon can hold at most 64 KB. Send a few numbers, not the full page.']),
      step('Columns', 'technique', 'Read two columns, not twelve',
        ['Noor asks for views by country. A normal database keeps each row together. To read the country, it must also read the page, the device and nine more fields.', 'A <b>column store</b> keeps all countries together, and all pages together. For this question, it reads 2 of 12 columns. Equal values stand side by side, so they also get very small on the disk.'],
        m('views, visitors, time', '2 of 12 columns'), table('Views by country, 12 columns', ['must read', 'good for'], [['Rows together', 'bad:all 12', 'one full event'], ['Columns together', 'good:2', 'sums over many events']])),
      step('Visitors', 'technique', 'Count ten million people in 12 KB',
        ['Views are easy to add. Visitors are not, because one person opens many pages. To count each person once, we must remember who was there. Ten million ids of 16 bytes need 160 MB, for one large site.', '<b>HyperLogLog</b> is a trick that counts without a list. It keeps only a pattern of the ids, at most 12 KB. The price is a small error of about 0.81%.'],
        m('visitors ± 0.81%', '12 KB, not 160 MB'), card('Ten million visitors', ['list of ids: 10,000,000 × 16 B = 160 MB', 'HyperLogLog: 12 KB', 'error: 0.81% of 10,000,000 = 81,000', '# good for a chart, not for a bill'])),
      step('Totals', 'solution', 'Prepare the totals for each hour',
        ['Noor opens her page twenty times a day. It would be a waste to read all events each time. So we make a small table with totals for each page and hour, while events arrive.', 'Views of the hours can be added. Visitors cannot: a person at 9 and at 10 is one person. We keep a HyperLogLog for each hour and join the patterns. The joined pattern counts that person once.'],
        m('visitors ± 0.81%', '24 rows'), table('The soup, 9:00 to 11:00', ['views', 'visitors'], [['9 to 10', '6,000', '4,000'], ['10 to 11', '5,000', '3,500'], ['Added', 'good:11,000', 'bad:7,500'], ['Joined', '11,000', 'good:6,200']])),
      step('Robot', 'problem', 'At night, the views are three times higher',
        ['Noor wakes up and sees 120,000 views for the night, from 40 visitors. They opened each recipe again and again, two pages each second.', 'It was a robot that copies websites. It runs our script like a normal browser, so it sends normal events. The totals already contain them. A total has no names, so we cannot take the robot out of it.'],
        m('wrong: a robot', '24 rows'), chart('bars', 'Views in the night', { bars: [{ label: 'last week', from: 0, to: 40, note: '40,000', tone: 'green' }, { label: 'people', from: 0, to: 40, note: '40,000', tone: 'green' }, { label: 'counted', from: 0, to: 120, note: '120,000', tone: 'red' }] })),
      step('Count again', 'solution', 'Mark the robot and count again',
        ['We kept the single events for 30 days. That helps now. We mark the events of the robot and calculate the totals of the night again.', 'For the next time, we check each event before it counts. We compare the name of the browser with a public list of robots. We also look for a speed that no person has. The robot events stay saved, only marked, because a rule can be wrong.'],
        m('people only', '24 rows'), card('Is it a person?', ['on the list of known robots: no', 'more than 1 page a second for a minute: no', 'else: count it', '# keep the raw events, repair the totals'])),
      step('No names', 'solution', 'Count people without knowing them',
        ['To count visitors, we need something that is the same for one person. A cookie works, but it follows people, and in many countries they must agree first.', 'We make a hash from four things: network address, browser name, site and a random text of the day. We save only the hash. The random text is deleted each night. So nobody can find the person later. The cost: the same reader is a new visitor tomorrow.'],
        m('visitors of one day', '24 rows'), card('Visitor id for today', ['hash(text of the day + site + address + browser)', '→ 7c1e…', 'midnight: the text of the day is deleted', '! visitors of a week: not exact any more']),
        ['warn', 'The network address is personal data while you handle it. Do not write it to a log.']),
      recap([['Keep events, show totals.', 'Totals answer fast, and raw events can repair them.'], ['Count visitors with a pattern.', 'HyperLogLog needs 12 KB and has a small error. Join it, never add it.'], ['Send early, keep little.', 'Send when the page is hidden, and save no names.']],
        'Use this when many small events must become a few numbers. For money, count each event exactly.', m('visitors of one day', '24 rows')),
    ],
  },
  story: `
u p 0,0.2 Readers
g b 0,2.4 yellow bot Robot
c b 1.5,1 blue inbox Collector
q q 2.6,1 5 Events
w b 3.5,1 orange filter Checker
d d 3.5,2.6 layers Event Store
t b 4.7,-0.3 purple sigma Hourly Totals
n p 2.4,-0.5 Noor
links u>c
1 +u +n +c
u #b lentil soup
n #b how many?
c #b 11,574 a second
u>c req 5
2 +t
t = Counter|one number
link c>t t>n
t #a 40,000
n #r from Egypt? on phones?
u>c req 4
c>t msg 3
t>n res 0.6
3 -t +q +w +d
cut c>t
link c>q q>w w>d
d #g each view is a row
w = Writer|many rows at once
u>c req 4
c>q msg 4
q>w msg 3
w>d write 1
4
u #r goes to another app
d #r no reading time
u>c kill 0.8
c>q msg 1
q>w msg 1
w>d write 0.5
5
u #g page hidden: send
d #g read 95 seconds
u>c req 3
c>q msg 3
q>w msg 3
w>d write 1
6
link d>n
n @4.9,1.4
d #g reads 2 of 12 columns
n #g views by country
q>w msg 2
w>d write 1
d>n res 1
7
d #g 12 KB, not 160 MB
n #a 0.81% error
q>w msg 2
w>d write 1
d>n res 1
8 +t
cut d>n
n @2.4,-0.5
link w>t t>n
t #g one row for each hour
n #g opens at once
q>w msg 2
w>d write 0.8
w>t write 0.8
t>n res 1
9 +g
link g>c
g #r 2 pages a second
t #r 120,000, not 40,000
c !
u>c req 1
g>c mine 6
c>q msg 6
q>w msg 4
w>t write 2
10
w = Checker|person or robot?
w #g marks the robot
d #g 30 days of events
t #g counted again
u>c req 2
g>c mine 3
c>q msg 4
q>w msg 3
w>d write 1
w>t write 1
11 -g
c #g hash, text of the day
d #g no names
t #a a day, not a week
u>c req 2
c>q msg 2
q>w msg 2
w>d write 1
w>t write 1
12
d #g can repair the totals
t #g fast answers
c #g keeps no address
u>c req 2
c>q msg 2
q>w msg 2
w>d write 1
w>t write 1
t>n res 1
`,
  notes: {
    u: 'People who open pages on Noor’s blog. They must not wait for our counting.',
    g: 'A program that opens page after page. It looks like a very fast reader.',
    c: 'It takes the events from all sites, removes the network address and passes them on.',
    q: 'Events wait here in a busy hour, so the database gets a steady load.',
    w: { 3: 'It takes events from the queue and saves many rows at once.', 10: 'It decides if an event is from a person. It writes the event and the hourly totals.' },
    d: 'Each event for 30 days, stored column by column. The totals can be made again from it.',
    t: { 2: 'One counter for each page. It knows the sum and nothing else.', 8: 'Views and a visitor pattern for each page and hour. Noor’s page reads only this.' },
    n: 'She writes the recipes and asks new questions each day.',
  },
  tips: [
    tip('Viral recipe', 'Clarify', 'Ask if the numbers must be exact or only good enough for a chart.', 'What do you ask before you design web analytics?', 'I\'d ask for the number of sites, the questions on the page and how exact they must be. A small error saves a lot of memory. I\'d size it for a billion events a day and test with a peak hour.', 'I count each view in a database row.', 'Exact or almost exact changes the whole design.'),
    tip('One number', 'Trap', 'Ask the counter a second question and show that it cannot answer.', 'Why is a counter for each page not enough?', 'I\'d keep the events, because a counter forgets country and device. Events cost more space, so I\'d delete them after 30 days. I\'d test the design with a question that nobody planned.', 'I add one counter for each question.', 'Keeps the facts, so new questions stay possible.'),
    tip('Events', 'Design', 'Draw page, collector, queue, database. The reader waits only for the first arrow.', 'How does an event get from the page to the database?', 'I\'d accept it quickly, put it in a queue and write many rows together. If the database is slow, the numbers are late but the reader sees nothing. I\'d test with the database off for an hour.', 'The page writes to the database.', 'Protects the reader from a slow database.'),
    tip('Last event', 'Debug', 'Split the missing events by device.', 'Reading time exists for computers but not for phones. Why?', 'I\'d compare phones and computers. Phones remove a page without a close signal, so an event at the end is lost. The risk is a wrong average, so I\'d test it on a real phone by changing the app.', 'Phone users do not read long.', 'Doubts the measurement before the people.'),
    tip('Hidden page', 'Design', 'Say when you send: at the change to hidden, not at the close.', 'How do you send the last event safely?', 'I\'d send it when the page becomes hidden, with sendBeacon, so the next page does not wait. A reader can come back, so the server keeps the later time. I\'d test it with an app change on a phone.', 'I send it when the window closes.', 'Knows the last moment that a browser guarantees.'),
    tip('Columns', 'Whiteboard', 'Draw a table and mark only the two columns that the question reads.', 'Which database do you use for a billion events a day?', 'I\'d take a column store, since each question reads few columns of many rows. It is weak at changing one row, so I only add. I\'d measure one real question on both kinds.', 'A normal database with more indexes.', 'Fits the storage to the shape of the question.'),
    tip('Visitors', 'Trade-off', 'Give both sizes: 160 MB exact, 12 KB with 0.81% error.', 'How do you count unique visitors of a very large site?', 'I\'d use HyperLogLog: 12 KB and about 0.81% error. For a chart that is fine, for a bill it is not. I\'d check it against an exact count on one normal site.', 'I keep all ids in memory.', 'Pays with a small error for a very large saving.'),
    tip('Totals', 'Trap', 'Use one person at 9 and at 10 as the example.', 'Can you add the visitors of 24 hours to get the day?', 'I\'d not add them, because one person can be in many hours. I join the HyperLogLog patterns of the hours, which counts each person once. I\'d test it with one reader who comes back each hour.', 'Yes, the day is the sum of its hours.', 'Knows which numbers can be added and which cannot.'),
    tip('Robot', 'Debug', 'Compare views with visitors. A strange ratio shows the robot.', 'Views tripled at night. What do you check?', 'I\'d divide views by visitors. 120,000 views from 40 visitors is no crowd. The risk is that robots look like normal browsers, so I\'d check the speed and the list of pages too.', 'The recipe is popular in America.', 'Finds a pattern that no human crowd makes.'),
    tip('Count again', 'Verify', 'Say which data is the truth: the raw events. Totals can be made again.', 'The totals are wrong since midnight. How do you repair them?', 'I\'d mark the robot events and make the totals of those hours again from the raw events. That works only for 30 days, which is the limit. I\'d test the repair on a copy and compare a normal hour.', 'I subtract 80,000 from the total.', 'Keeps a source from which each total can be built again.'),
    tip('No names', 'Trade-off', 'Say what you lose: the same reader is new tomorrow.', 'How do you count visitors without a cookie?', 'I\'d hash the address, browser and site with a random text, and delete the text each night. I lose exact weekly visitors. The address is still personal data on its way, so I\'d test that no log has it.', 'I save the network address of each reader.', 'Gives up one number to protect the reader.'),
    tip('Recap', 'Signal', 'Finish with events, totals and patterns. Then name the repair test.', 'Summarize your analytics design. What is its weak point?', 'I\'d sum it up as events in a column store, hourly totals and visitor patterns. The weak point is robots that act like people. I\'d test the repair path each month with a marked fake robot.', 'It counts each page view in real time.', 'Names a real weakness and a test for the repair.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a service that counts views and visitors for 100,000 websites.',
    twist: 'A robot tripled last night’s views, and the totals already contain it.',
    answer: 'Collect events through a queue into a column store. Make hourly totals with a HyperLogLog for visitors. Keep raw events for 30 days, so that totals can be made again.',
    avoid: '"A counter for each page, and a list of visitor ids."',
    sayInstead: '"I\'d keep raw events for 30 days and show hourly totals. Visitors are a 12 KB pattern with 0.81% error, which is fine for a chart. If a robot comes, I mark it and count again. I\'d test that repair."',
    why: 'Combines fast answers with a way to correct them.',
  },
  start: { after: ['batch-stream', 'db-other-kinds'], words: [['Event', 'a small record of one thing that happened'], ['Column store', 'a database that keeps each column together'], ['HyperLogLog', 'a small pattern that counts different ids'], ['Beacon', 'a small message that the browser sends in the background']] },
  check: ['A page had 300 visitors on 9 to 10 and 200 on 10 to 11. How many different visitors did it have from 9 to 11?', 'Between 300 and 500', 'Exactly 500, because hours can be added', 'Exactly 300, the larger number', 'Exactly 250, the average of both', 'Some people came in both hours. You must join the patterns to know the number.'],
  sources: [['MDN: Navigator.sendBeacon', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'], ['Plausible: Data policy', 'https://plausible.io/data-policy']],
  scenario: ['The museum counts double', 'A museum counts its online visitors. Since Sunday, a school test tool opens each page every minute. The totals of three days are wrong. The single events are still there.', 'How do you get the right totals?', 9, 'Mark the tool’s events, then make the totals again', 10, 'The raw events are the truth. New totals from them have only people.', 'Join the visitor patterns of the days', 8, 'That counts each visitor once. The tool is still one of the visitors, and its views stay.', 'Reduce each total by one third', 'You guess. Some hours had many people and some had none.', 'Keep the events for some time. Then a wrong total can be repaired.'],
};
