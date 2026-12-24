import { bars, card, chart, recap, step, table, tip } from './helpers.js';

const m = (oFind, oOrder) => ({ oFind, oOrder });
export default {
  lesson: {
    title: 'Big O and Four Data Structures',
    summary: 'Keep one million parcels so that you find one at once, list them by time, and serve the most urgent first.',
    level: 'beginner',
    metrics: ['oFind', 'oOrder'],
    legend: [['req', 'question'], ['res', 'answer'], ['write', 'new parcel'], ['slow', 'many checks'], ['poison', 'bad codes']],
    goals: [
      { text: 'Explain Big O without a formula', step: 2 },
      { text: 'Calculate the checks of a binary search', step: 3 },
      { text: 'Say when a hash table is fast and when not', step: 5 },
      { text: 'Choose a tree when you need an order', step: 7 },
      { text: 'Use a heap for the most urgent item', step: 8 },
    ],
    steps: [
      step('Post room', 'setup', 'One million parcels',
        ['Kofi writes the program for a large parcel centre in Accra. It holds one million parcels. People ask three kinds of questions.', '“Where is parcel GH-7781?” “Which parcels came between 9 and 10?” “Which one must leave next?” The answers must come at once. The way that Kofi stores the list decides which question is easy.'],
        m('—', '—'), card('Three questions', ['find one by its code', 'list by time', 'take the most urgent', '# one list, three needs'])),
      step('Look at all', 'problem', 'Look at one after the other',
        ['Kofi starts with a plain list. To find GH-7781, the program looks at the first parcel, then at the second, and so on. If the parcel is the last one, that is a million checks.', 'With 100 parcels, nobody noticed. The program did not change. The number of parcels did. At the counter, people now wait in a line.'],
        m('1,000,000 checks', 'by scan'), table('How many checks at most?', ['parcels', 'checks'], [['First week', '100', 'good:100'], ['First year', '10,000', 'warn:10,000'], ['Today', '1,000,000', 'bad:1,000,000']])),
      step('Big O', 'insight', 'How does the work grow?',
        ['<b>Big O</b> answers one question: if there is ten times more data, how much more work is it? For the plain list, ten times more. We write O(n).', 'If the work stays the same, we write O(1). If it grows by only a few steps, O(log n). Big O says nothing about seconds. It tells you what will hurt when the data grows.'],
        m('1,000,000 checks', 'by scan'), table('Ten times more data', ['name', 'work'], [['One jump', 'O(1)', 'good:the same'], ['Cut in half', 'O(log n)', 'good:3 or 4 steps more'], ['Look at all', 'O(n)', 'warn:10 times'], ['Each with each', 'O(n²)', 'bad:100 times']])),
      step('Cut in half', 'technique', 'Twenty checks for a million',
        ['Kofi sorts the list by code. Now the program looks at the middle. Is GH-7781 before or after it? Half of the list falls away. Then it looks at the middle of the rest.', 'After 20 cuts, one parcel is left, because 2 × 2 × 2, twenty times, is 1,048,576. This is a <b>binary search</b>. It needs a sorted list.'],
        m('20 checks', 'by scan'), chart('curve', 'Parcels that are left', { series: [{ label: 'left', tone: 'green', points: [[0, 1000], [1, 500], [2, 250], [3, 125], [4, 62], [5, 31], [6, 16], [8, 4], [10, 1]] }], maxX: 10, minY: 0, maxY: 1000, xLabel: 'checks (first 10 of 20)', yMaxLabel: '1,000,000', yMinLabel: '1,000' })),
      step('New parcel', 'tradeoff', 'A new parcel moves half of the list',
        ['The sorted list sits in memory as one long row, an <b>array</b>. A new parcel must go in its right place, so all parcels after it move by one. That is up to a million moves.', 'New ones at the end are cheap. In the middle, they cost O(n). So a sorted array is good when you read often and add seldom. Kofi gets 50 parcels a second.'],
        m('20 checks', 'by scan'), table('A sorted array', ['cost', 'at 1,000,000'], [['Find', 'O(log n)', 'good:20'], ['Add at the end', 'O(1)', 'good:1'], ['Add in the middle', 'O(n)', 'bad:up to 1,000,000']])),
      step('Hash table', 'solution', 'Calculate the place from the code',
        ['A <b>hash table</b> does not search. It calculates a number from the code, for example 7781 → box 3. It goes to that box, and the parcel is there. One step, for 100 parcels or for a million.', 'Two codes can lead to the same box. Then the box holds a short list. When the boxes get too full, the table takes twice as many boxes and sorts all in again.'],
        m('about 1 check', 'no order'), card('Find GH-7781', ['hash(GH-7781) = 5,203', '5,203 mod 8 boxes = box 3', 'box 3: GH-7781, GH-0412', '= 1 or 2 checks, on average'])),
      step('Bad codes', 'problem', 'All parcels land in one box',
        ['The table is fast only if the codes spread well. Suppose that somebody sends thousands of codes that all lead to box 3. Then box 3 is a plain list again, and each search looks at all of it.', 'Attackers have done this to web servers. So many languages now mix a secret number into the calculation. Say “O(1) on average”, not “always”.'],
        m('all checks again', 'no order'), bars('Parcels in each box', [['Box 1', 0.02, '0', 'gray'], ['Box 2', 0.02, '0', 'gray'], ['Box 3', 1, '5,000', 'red'], ['Box 4', 0.02, '0', 'gray']])),
      step('Tree', 'solution', 'A tree keeps the order',
        ['“Which parcels came between 9 and 10?” The hash table cannot say. It put them in boxes without order. It would look at all.', 'A <b>tree</b> keeps things sorted and still takes new ones fast. Each point says: smaller to the left, larger to the right. To find 9 o’clock takes about 20 steps. From there, the program walks to 10 o’clock. A database index works in a similar way.'],
        m('about 1 check', '20 steps, sorted'), table('Which one for which question?', ['find by code', 'from 9 to 10'], [['Hash table', 'good:1 step', 'bad:look at all'], ['Tree', 'good:20 steps', 'good:20, then walk']])),
      step('Heap', 'solution', 'Always take the most urgent',
        ['“Which one must leave next?” Kofi does not need all parcels sorted. He needs only the first. A <b>heap</b> keeps the most urgent one on top.', 'When you take it, the heap brings the next one up in about 20 steps. A new parcel also takes about 20. The rest is only half sorted, and that is the trick: less order, less work.'],
        m('about 1 check', '20 steps, sorted'), table('The most urgent parcel', ['look', 'take or add'], [['Plain list', 'bad:1,000,000', 'good:1'], ['Sorted array', 'good:1', 'bad:1,000,000'], ['Heap', 'good:1', 'good:20']])),
      step('Real machine', 'insight', 'Why is a plain array often faster?',
        ['Big O counts steps, but not all steps cost the same. The processor reads memory in blocks of 64 bytes. An array of numbers with 8 bytes gives eight at a time.', 'In a linked list, each item sits somewhere else, and the processor waits for each one. So for 50 items, a plain array often wins, even if Big O says something else. First choose by Big O, then measure.'],
        m('about 1 check', '20 steps, sorted'), bars('Waits for memory, 800 numbers', [['Linked list', 1, 'up to 800', 'red'], ['Array', 0.125, '100', 'green']])),
      step('Together', 'tradeoff', 'Three structures for one list',
        ['Kofi uses all three. The hash table finds a code, the tree lists by time, and the heap has the next one. Each question is fast now.', 'The price: each new parcel goes in three places. If the program forgets one of them, the answers no longer agree. So one function adds a parcel, and nothing else may write. A database does the same with its indexes.'],
        m('about 1 check', '20 steps, sorted'), table('Cost of a new parcel', ['steps', 'answers'], [['Hash table', 'about 1', 'where is it?'], ['Tree', 'about 20', 'from 9 to 10?'], ['Heap', 'about 20', 'which is next?'], ['Sum', 'warn:about 41', 'good:all three']])),
      recap([['Big O tells how the work grows.', 'It does not tell seconds. Measure for those.'], ['Start with the question.', 'Hash table to find, tree for an order, heap for the next one, array for a plain row.'], ['Nothing is free.', 'Each extra structure makes a new item more work.']],
        'Use this when a list grows or a page becomes slow. For some hundred items, a plain array is good enough.', m('about 1 check', '20 steps, sorted')),
    ],
  },
  story: `
k p 0,1.2 Kofi
s b 1.6,1.2 blue code Parcel Program
a b 3.2,1.2 orange layers Plain List|one long row
h b 3.2,-0.3 green box Hash Table|code to box
t b 4.7,1.2 purple gitBranch Tree|sorted by time
p b 3.2,2.7 yellow flag Heap|most urgent on top
links k<>s s<>a
1 +k +s +a
k #b where is GH-7781?
a #b 1,000,000 parcels
k<>s req 1
2
a #r 1,000,000 checks
k #r waits
a !
k<>s req 1
s<>a slow 2
3
s #b ten times more data?
a #a ten times more work
k<>s req 1
s<>a slow 1.6
4
a = Sorted List|by code
a #g 20 checks
s #b looks at the middle
k<>s req 1
s<>a req 1.4
5
a = Sorted List|by code
a #r all others move
s #b 50 new each second
s<>a write 2.4
k<>s req 0.6
6 +h -a
cut s>a
link s<>h
s #b calculates the box
h #g one step
k<>s req 1.4
s<>h req 1.4
7
h #r all in box 3
h !
s #a bad codes arrive
k<>s poison 1.2
s<>h slow 1.4
8 +t
link s<>t
t #g from 9 to 10 o'clock
h #a has no order
k<>s req 1.2
s<>t req 1.2
9 +p
link s<>p
p #g next: GH-0093
k<>s req 1.2
s<>p req 1.2
10 +a -h -t -p
cut s>h s>t s>p
link s<>a
a = Small Array|50 items
a #g 8 numbers at a time
s #b measures it
k<>s req 1.2
s<>a res 2
11 -a +h +t +p
cut s>a
link s<>h s<>t s<>p
s #a writes in three places
h #g by code
t #g by time
p #g the next one
k<>s write 1
s<>h write 1
s<>t write 1
s<>p write 1
12
h #g find: 1 step
t #g order: 20 steps
p #g next: 1 look
k<>s req 1.4
s<>h req 1
s<>t req 0.8
s<>p req 0.8
`,
  notes: {
    k: 'The person who writes the program and hears the questions of the people at the counter.',
    s: 'It gets a question and asks the structure that fits it.',
    a: 'Items in one long row. Good to read from start to end, slow to search when it is not sorted.',
    h: 'It calculates the box from the code. Very fast for one item, but it knows no order.',
    t: 'It keeps all parcels sorted by time and takes new ones in about 20 steps.',
    p: 'It keeps the most urgent parcel on top and sorts the rest only a little.',
  },
  tips: [
    tip('Post room', 'Clarify', 'Write down the questions before you choose a structure.', 'Which data structure would you use for a million parcels?', 'I\'d ask first how people search: by code, by time or by urgency. I\'d also ask how often new ones arrive, because a fast search can make adding slow. Then I\'d test with real numbers.', 'A hash table, because it is the fastest.', 'The question decides, not a favourite structure.'),
    tip('Look at all', 'Debug', 'Ask how much data there was when the program was still fast.', 'A page was fast last year and is slow now. The code did not change. Why?', 'I\'d look for a loop over all items. With 100 items nobody sees it, with a million it hurts. I may be wrong and it is the network, so I\'d measure with half of the data.', 'The server is old.', 'Knows that growth can break code that never changed.'),
    tip('Big O', 'Whiteboard', 'Use one test: ten times more data, how much more work?', 'Explain Big O to somebody who does not write code.', 'I\'d ask how the work grows when the list gets ten times longer: not at all, a little, ten times or a hundred times. It hides the size of one step, so I\'d still measure real seconds.', 'It is the time that a program needs.', 'Growth, not seconds, in one sentence.'),
    tip('Cut in half', 'Whiteboard', 'Count the halves on the board until one item is left.', 'How many checks does a binary search need for a million items?', 'I\'d say 20, because two to the power of 20 is a bit more than a million. The list must be sorted, which costs time at first. I\'d test the first, the last and a missing item.', 'About a thousand.', 'A number that you can derive, not remember.'),
    tip('New parcel', 'Trade-off', 'Ask for the ratio: how many reads for each new item?', 'When is a sorted array a bad choice?', 'I\'d avoid it when many new items land in the middle, because all later ones move. For data that changes once a day it is great and small. I\'d count reads and writes for an hour before I decide.', 'Never, because binary search is fast.', 'Looks at the writes and not only at the reads.'),
    tip('Hash table', 'Whiteboard', 'Draw eight boxes and put two codes in the same one.', 'How does a hash table find an item in one step?', 'I\'d calculate a box from the key and look only there. Two keys can share a box, and a full table must grow, which makes one insert slow. I\'d measure the longest insert, not only the average.', 'It remembers where each item is.', 'Names the two costs behind the fast average.'),
    tip('Bad codes', 'Trap', 'Say “on average”. Then name the worst case and its cause.', 'Is a hash table always O(1)?', 'I\'d say on average, if the keys spread well. With chosen keys, all fall in one box and it is a list again. Modern languages mix in a secret. I\'d test an own hash function with real keys.', 'Yes, that is why everybody uses it.', 'One small word shows that you know the worst case.'),
    tip('Tree', 'Design', 'Listen for words such as between, first, last and sorted.', 'You need all orders from 9 to 10. Is a hash table right?', 'I\'d take a tree or a sorted index, because a hash table has no order. One lookup is slower, some 20 steps and not one. I\'d check if the list by time is asked often enough to pay for it.', 'Yes, I loop over all keys and filter.', 'The word “between” points to an ordered structure.'),
    tip('Heap', 'Design', 'Say what a heap does not do: it is not a sorted list.', 'How do you always serve the most urgent job first?', 'I\'d use a heap: the top is ready, and each change takes some 20 steps for a million. It can\'t list all jobs in order. Jobs with low urgency may wait for ever, so I\'d raise their rank with time.', 'I sort the full list after each new job.', 'Does only the work that the question needs.'),
    tip('Real machine', 'Verify', 'Say the block size: 64 bytes, eight numbers.', 'Big O says that the linked list is better here. Why is the array faster?', 'I\'d point at memory: the array gets eight numbers with one read, the list waits for each one. Big O hides that. For small sizes I\'d take the array and prove it with a measurement on real data.', 'The measurement must be wrong.', 'Joins theory with the machine.'),
    tip('Together', 'Trade-off', 'Name the one function that writes in all places.', 'What is the price of three structures for the same data?', 'I\'d say three writes for each new item, more memory and the risk that they disagree. So only one function may change them. I\'d test that a removed parcel is gone from all three.', 'There is none, because all are fast.', 'The same trade-off as indexes in a database.'),
    tip('Recap', 'Signal', 'Finish with the order: question, structure, measurement.', 'How do you choose a data structure at work?', 'I\'d start with the questions, pick the simplest structure that answers them, and measure with real sizes. A clever one costs care. Often a database index does it already, so I\'d check that first.', 'I look up which one has the best Big O.', 'Shows judgement and not only memory.'),
  ],
  lens: {
    levels: ['Junior', 'SDE-1', 'SDE-2'],
    ask: 'Find one item in a million, list items by time, and always serve the most urgent.',
    twist: 'Somebody sends keys that all land in the same box.',
    answer: 'A hash table finds by key in one step on average. A tree keeps the order for ranges. A heap has the most urgent on top. Each extra structure costs more work for new items.',
    avoid: '"I use a hash map, because it is O(1)."',
    sayInstead: '"I\'d take a hash table for the code, a tree for the time and a heap for the next one. A new item is then written three times. One function does it, and I\'d test that all three agree."',
    why: 'Starts from the questions and names the cost of each choice.',
  },
  start: { after: ['napkin-math'], words: [['Array', 'items side by side in one long row'], ['Hash', 'a number that is calculated from a text'], ['Sorted', 'in a fixed order, such as from small to large'], ['Index', 'an extra structure that makes a search fast']] },
  check: ['You must show all payments between Monday and Wednesday, and new ones arrive all the time. Which structure fits best?', 'A tree sorted by date', 'A hash table with the payment number', 'A heap with the largest payment on top', 'A plain list, new ones at the front', 'A tree keeps the dates in order and takes new items fast. A hash table and a heap cannot walk from one date to the next.'],
  sources: [['Python wiki: Time complexity', 'https://wiki.python.org/moin/TimeComplexity'], ['Open Data Structures (free book)', 'https://opendatastructures.org/']],
  scenario: ['The guest list at the door', 'A festival app checks each ticket at the door. It looks through a plain list of 80,000 tickets. In the test with 200 tickets it was instant. Now each check takes seconds, and the line is long.', 'What do you change?', 2, 'Put the ticket codes in a hash table', 6, 'The app calculates the box and looks once, for 200 or for 80,000 tickets.', 'Sort the list and cut it in half at each step', 4, 'Some 17 checks and not 80,000. That is good too, but a new ticket must be sorted in.', 'Buy faster phones for the door', 'Each check is a little faster. With twice as many tickets, it is slow again.', 'When the data grows, change how the work grows.'],
};
