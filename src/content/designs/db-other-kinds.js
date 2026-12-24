import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (kindsFit, kindsCopies) => ({ kindsFit, kindsCopies });
export default {
  lesson: {
    title: 'Time, Graph, Search & Vector Databases',
    summary: 'A bike-share company meets new questions. See which ones the first database can answer, and when a second one is worth it.',
    level: 'intermediate',
    metrics: ['kindsFit', 'kindsCopies'],
    legend: [['req', 'question'], ['write', 'write'], ['msg', 'change goes to the copy'], ['heavy', 'much data'], ['slow', 'slow or lost']],
    goals: [
      { text: 'Start from the question, not from the product', step: 1 },
      { text: 'Calculate what a time-series store saves', step: 3 },
      { text: 'Say what graph, search and vector stores do', step: 6 },
      { text: 'Decide if a second database is worth its cost', step: 8 },
      { text: 'Keep a copy fresh and safe', step: 10 },
    ],
    steps: [
      step('Bikes', 'setup', 'One database, many new questions',
        ['Priya writes the software of a bike-share company in Bengaluru. All data is in one relational database: riders, bikes, docks and payments. It works well.', 'Now people ask new things. Where was bike 77 yesterday? Which dock is near “the old temple”? Which complaints sound the same? Priya reads about ten new databases. Does she need them?'],
        m('riders, payments', 'one'), card('The new questions', ['10,000 bikes report each 10 seconds', 'which stations are linked by rides?', 'find a dock by some words', 'find similar complaints'])),
      step('Strong side', 'insight', 'What does a relational database do well?',
        ['It keeps facts that belong together: a rider, a ride, a payment. It changes all of them or none. For money, that is what Priya needs.', 'It can also do more than most people think. PostgreSQL, for example, can store JSON, search text and follow links. So the first question is not “which new database?” but “which question is too slow today?”'],
        m('riders, payments', 'one'), table('Start with the question', ['today', 'result'], [['Who paid?', '2 ms', 'good:leave it'], ['Rides of one rider', '5 ms', 'good:leave it'], ['Bike 77 yesterday', '30 s', 'bad:too slow']])),
      step('Positions', 'problem', '86 million rows each day',
        ['10,000 bikes send a position every 10 seconds. That is 1,000 rows a second, or 86.4 million rows a day. After a month, the table has 2.6 billion rows.', 'The index no longer fits in memory. Each new row must also change it. The payments, in the same database, become slow too. And nobody ever changes an old position. This data has another shape.'],
        m('positions too slow', 'one'), card('The sum', ['10,000 bikes ÷ 10 s = 1,000 a second', '× 86,400 s = 86.4 million a day', '× 30 days = 2.6 billion', '! payments wait behind positions'])),
      step('Time series', 'solution', 'Neighbours are almost the same',
        ['A <b>time-series</b> database is made for numbers with a time. New ones come only at the end. It keeps the values of one bike together. Two neighbours are nearly equal, so it stores only the small difference.', 'Facebook reported 1.37 bytes for a point, not 16. A day then needs 0.12 GB and not 1.4 GB. Old days can be deleted as one block.'],
        m('positions, payments', 'two'), bars('One day of positions', [['16 bytes each', 1, '1.4 GB', 'red'], ['1.37 bytes each', 0.086, '0.12 GB', 'green']]),
        ['warn', 'Do not use the rider as a label here. Each new label value starts a new series.']),
      step('Links', 'technique', 'Questions about paths',
        ['“Which stations can you reach with three rides?” One row for each ride does not say that. A relational database must join the table with itself, three times. For many steps, the joins grow very large.', 'A <b>graph</b> database stores points and links. It stands on a point and walks along its links. For two or three steps, SQL is still good. For long paths, a graph store wins.'],
        m('positions, paths', 'two'), table('Follow the links', ['SQL', 'graph store'], [['1 step', 'good:fast', 'good:fast'], ['3 steps', 'warn:fine', 'good:fast'], ['10 steps', 'bad:very slow', 'good:walks']])),
      step('Words', 'technique', 'Find a dock by its words',
        ['A rider types “old temple gate”. The dock is called “Temple Street, near the Old Gate”. A normal index helps only from the first letter on. So the database reads all names.', 'A <b>search engine</b> has a list for each word: “temple” is in docks 4, 9 and 31. It takes the lists of all three words and finds the dock that is in each. It also sorts by how well it fits.'],
        m('positions, words', 'two'), table('The list of words', ['docks'], [['temple', '4, 9, 31'], ['old', '9, 12'], ['gate', '9, 40'], ['In all three', 'good:9']])),
      step('Meaning', 'technique', 'Find what means the same',
        ['“The brake does not work” and “Bike would not stop”: no word is the same, but the problem is. A word list cannot see that.', 'A model turns each text into a long list of numbers, a <b>vector</b>. Texts with the same meaning get numbers that are close. A vector store finds the nearest ones. To be fast, it may miss some. That is fine for complaints, but not for payments.'],
        m('words, meaning', 'two'), table('How far from “the brake does not work”?', ['same words', 'distance (example)'], [['Bike would not stop', 'bad:“not” only', 'good:0.12'], ['The brake is red', 'warn:the, brake', 'warn:0.55'], ['I paid two times', 'bad:none', 'bad:0.91']])),
      step('Documents', 'technique', 'Read together, stored together',
        ['The settings of each dock type look different. Some docks have a screen, others a solar panel. A <b>document</b> store keeps one dock as one text with all its parts. You read it in one step.', 'A <b>wide-column</b> store goes another way: one table for each question, spread over many machines. Both are good when you know the questions before. Both are weak for a new question that needs a join.'],
        m('fits each shape', 'two'), table('Two more kinds', ['strong', 'weak'], [['Document', 'good:one thing at once', 'bad:joins'], ['Wide-column', 'good:very many writes', 'bad:new questions']])),
      step('Too many', 'tradeoff', 'What does a second database cost?',
        ['Now Priya could run five databases. Each one needs backups, updates, alarms and a person who knows it at night. And a dock is now in three places. Which one is right?', 'So she makes a rule. A new store must answer a question that is important, measured and too slow. Only the positions pass. For words and complaints, PostgreSQL is good enough today.'],
        m('fits each shape', 'five: too many'), table('Is it worth it?', ['today', 'decision'], [['Positions', 'bad:30 s', 'time-series store'], ['Search for a dock', 'good:40 ms', 'stay'], ['Similar complaints', 'good:80 ms', 'stay'], ['Long paths', 'asked once a year', 'stay']])),
      step('Old copy', 'problem', 'The search shows a dock that is gone',
        ['A year later, there are many cities, and the word search gets its own store. The program writes each change in both places. One day, the second write fails.', 'The dock at the market is removed in the database but not in the search. Riders walk there and find nothing. The two stores disagree, and no rule says which one is right.'],
        m('fits each shape', 'three, not the same'), seq('Two writes, one fails', ['Program', 'Database', 'Search'], ['0>1 green remove dock 9', '0>2~ red remove dock 9: failed', '2>0 red dock 9 is here!'])),
      step('One source', 'solution', 'One is right, the others are copies',
        ['Priya makes a rule: the relational database is the <b>source of truth</b>. The program writes only there. A small job reads the list of changes and brings each one to the search. If it fails, it tries again.', 'The search is some seconds late. Before a booking, the program asks the database. And if the copy is broken, Priya deletes it and builds it again.'],
        m('fits each shape', 'three, seconds late'), seq('One write, one follower', ['Program', 'Database', 'Change job', 'Search'], ['0>1 green remove dock 9', '1>2 violet change 5,021', '2>3 violet remove dock 9', '0>1 blue is it free? then book'])),
      recap([['Start with one relational database.', 'It can do more than most people think.'], ['Let a measured question decide.', 'Time series, graph, words, meaning: each kind has one strong side.'], ['Only one store is right.', 'The others are copies that you can build again.']],
        'Use this when somebody says “we need a new database”. Ask which question is too slow, and measure it.', m('fits each shape', 'three, seconds late')),
    ],
  },
  story: `
b b 0,2.6 yellow route Bikes|10,000 of them
u p 0,0.4 Riders
s b 1.5,1.2 blue server Bike Server
d d 3.1,1.2 database Main Database
t d 3.1,2.7 clock Position Store
g b 3.1,-0.4 purple gitBranch Graph Store|stations and rides
f b 4.7,1.2 green search Search Store|lists of words
v b 4.7,-0.4 orange target Vector Store|similar meaning
o d 4.7,2.7 file Document Store
j b 3.1,-0.4 orange workflow Change Job|tries again
links u<>s b>s s<>d
1 +u +b +s +d
d #b all data is here
u<>s req 1
b>s write 1
s<>d write 1
2
d #g rides, payments: 2 ms
u #b who paid?
u<>s req 1.4
s<>d req 1.4
3
b #a each 10 seconds
d #r 86 million rows a day
d !
b>s heavy 3
s<>d heavy 3
u<>s slow 0.6
4 +t
link s>t
t #g 0.12 GB a day
d #g fast again
b>s write 3
s>t write 3
u<>s req 1
s<>d req 1
5 +g
link s<>g
g #g walks along the links
u #b three rides away?
u<>s req 1
s<>g req 1.2
b>s write 1
s>t write 1
6 -g +f
cut s>g
link d>f
f #g “temple”: 4, 9, 31
u #b old temple gate
u<>s req 1
s<>d req 1
d>f msg 1
7 +v
link d>v
v #g close in meaning
f #a no same word
d>v msg 1
d>f msg 0.6
u<>s req 1
8 -v -f +o
cut d>v d>f
link d>o
o #b one dock, one text
s<>d req 1
d>o msg 0.8
u<>s req 1
9 +g +f +v
link s<>g d>f d>v
t #g worth it
d #a five to look after
g #a not needed now
v #a not needed now
f #a not needed now
u<>s req 1
s<>d req 1
s>t write 1
10 -g -v -o
cut s>g d>v d>o d>f
link s..f
f @4.7,-0.3
d #g dock 9: removed
f #r dock 9: here
u #r finds no dock
u<>s req 1
s<>d write 1
s..f slow 0.8
11 +j
cut s>f
link d>j j>f
d #g source of truth
j #g brings each change
f #a seconds late
u<>s req 1
s<>d write 1
d>j msg 1
j>f msg 1
12
d #g the one that is right
t #g numbers with a time
f #g a copy for words
u<>s req 1.4
b>s write 1.4
s<>d write 1
s>t write 1.4
d>j msg 0.8
j>f msg 0.8
`,
  notes: {
    b: 'Each bike sends its position every 10 seconds. An old position never changes.',
    u: 'People who rent bikes, search for docks and write complaints.',
    s: 'The program. It decides which store gets a question.',
    d: 'The relational database. It holds riders, docks and payments, and it is the one that is right.',
    t: 'A time-series database. It takes numbers with a time and stores only small differences.',
    g: 'It stores points and links, and walks from one to the next.',
    f: 'For each word it has a list of the docks with this word.',
    v: 'It holds a list of numbers for each text. Close numbers mean a similar text.',
    o: 'It keeps one thing with all its parts in one text.',
    j: 'It reads the list of changes from the main database and brings each one to the copy.',
  },
  tips: [
    tip('Bikes', 'Clarify', 'Ask for the slowest question and how often people ask it.', 'We have many new kinds of data. Which databases do we need?', 'I\'d ask for the questions, how often they come and how fast the answer must be. A new store adds work each day, so I\'d want a measured reason. I\'d first time the slow one on real data.', 'One database for each kind of data.', 'Needs come before products.'),
    tip('Strong side', 'Trade-off', 'Name three things that the first database can do already.', 'When is a relational database the wrong choice?', 'I\'d say when one measured question stays too slow after a good index. Until then it gives me joins and safe changes in one place. I\'d test its text search and JSON before I add a store.', 'When the data gets big.', 'Size alone is no reason, a slow question is.'),
    tip('Positions', 'Scale', 'Do the sum: devices, interval, seconds of a day.', '10,000 devices send a value each 10 seconds. How many rows a day?', 'I\'d calculate 1,000 a second, so 86.4 million a day. The index would outgrow the memory and slow the payments. I\'d load a month of test data and watch the insert time.', 'Some thousand, that is no problem.', 'A one-line sum shows the coming trouble.'),
    tip('Time series', 'Design', 'Say why it is small: neighbours are nearly equal.', 'What makes a time-series database better for sensor data?', 'I\'d say it adds only at the end, stores small differences and drops old days as blocks. It is weak at changing old rows. I\'d keep labels few and test the size with one week of real values.', 'It is faster because it is NoSQL.', 'Explains the gain by the shape of the data.'),
    tip('Links', 'Whiteboard', 'Count the steps of the path. Two or three need no graph store.', 'Do we need a graph database for friends of friends?', 'I\'d say not for two steps, because SQL does that well with an index. For long paths of unknown length, a graph store helps. It is one more system to run, so I\'d time both on our data.', 'Yes, because friends are a graph.', 'The length of the path decides.'),
    tip('Words', 'Whiteboard', 'Draw three words with their lists and mark the common number.', 'How does a search engine find a text so fast?', 'I\'d show the list for each word and take what is in all lists. New texts need an update of many lists, so search is a bit late. I\'d test with typing errors and other word forms.', 'It scans all texts on many servers.', 'The simple idea behind each search box.'),
    tip('Meaning', 'Trap', 'Say that the fast way may miss a match. Then say where that is not allowed.', 'When would you use a vector store?', 'I\'d use it to find similar texts or pictures. The fast index is not exact, so some matches are missing. For payments that is not allowed. I\'d compare it with an exact search on 1,000 samples.', 'For all searches, because it understands language.', 'Knows that near is not the same as right.'),
    tip('Documents', 'Trade-off', 'Ask if the data is read as one thing, or joined in new ways each month.', 'Document store or relational tables for product data?', 'I\'d choose a document if we always read one product with all parts. New questions across products are then harder. PostgreSQL can hold JSON too, so I\'d try that first and measure.', 'Document, because there is no schema to plan.', 'The schema is still there, only in the program.'),
    tip('Too many', 'Trade-off', 'Count the work: backup, update, alarm, a person at night.', 'What does an extra database really cost?', 'I\'d count backups, updates, alarms and knowledge, and a copy that can be wrong. So I\'d ask for a measured gain first. I\'d write the reason down and look at it again after six months.', 'Only the price of the server.', 'Sees the cost of people, not only of machines.'),
    tip('Old copy', 'Debug', 'Look for a program that writes the same fact in two places.', 'Search shows an item that was deleted. How can that be?', 'I\'d look for two writes in the program. If the second fails, the stores differ, and no error shows it. I\'d compare the counts of both stores each night to find the size of the damage.', 'The search engine has a bug.', 'Finds the cause in the design and not in the tool.'),
    tip('One source', 'Design', 'Say which one is right. Then say how to build the other one again.', 'How do you keep a search index equal to the database?', 'I\'d write only to the database and let a job carry the changes over. It can be some seconds late, so a booking asks the database. I\'d delete the index in a test and build it again.', 'I write to both in the same function.', 'A copy that can be rebuilt is no danger.'),
    tip('Recap', 'Signal', 'Close with the rule: one source, copies for measured needs.', 'How do you choose a database for a new product?', 'I\'d start with one relational database and measure. A second one must earn its place with one slow, important question. The price is a late copy. I\'d prove that the copy can be rebuilt in an hour.', 'I take the one that large companies use.', 'Calm judgement in a field full of fashion.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'When do you add a time-series, graph, search or vector database?',
    twist: 'The search still shows an item that was deleted from the main database.',
    answer: 'Start with one relational database. Add a store only for a measured, important question. The main database stays the source of truth, and a job brings changes to the copies.',
    avoid: '"We use the best database for each kind of data."',
    sayInstead: '"I\'d stay with one database until a measured question is too slow. A second store costs backups and nights. It is a copy that is some seconds late, so I check the main one before a booking. I\'d test that I can rebuild it."',
    why: 'Knows the strong side of each kind and the price of each copy.',
  },
  start: { after: ['sql-nosql', 'indexes'], words: [['Relational', 'data in tables that you can join'], ['Series', 'the values of one thing, in time order'], ['Source of truth', 'the one place that is right when copies differ'], ['Vector', 'a list of numbers that stands for a meaning']] },
  check: ['A shop has one relational database. The word search takes 40 ms, and nobody complains. A colleague wants a search engine. What do you say?', 'Stay, and measure again when it grows', 'Add it now, because shops need a search engine', 'Replace the relational database with it', 'Write to both from now on', 'A new store must answer an important question that is too slow. At 40 ms, it only adds work and a copy that can be wrong.'],
  sources: [['AWS: Purpose-built databases', 'https://aws.amazon.com/products/databases/'], ['PostgreSQL: Full text search', 'https://www.postgresql.org/docs/current/textsearch-intro.html']],
  scenario: ['The power company drowns in numbers', 'A power company reads 200,000 meters each minute. All values go in the same database as the bills. Bills now take a minute to open. Old values are never changed, only read by day.', 'What do you change?', 3, 'Move the meter values to a time-series store', 4, 'It is made for numbers with a time. The bills have their database for themselves again.', 'Put the meter values in a graph database', 5, 'A graph is good for paths. Here nobody asks for a path, only for values by time.', 'Add one more index to the big table', 'Each new value must now change one more index. The bills get even slower.', 'Look at the shape of the data: numbers with a time, only added, never changed.'],
};
