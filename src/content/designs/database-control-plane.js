import { card, recap, seq, step, table, tip } from './helpers.js';

const m = (cpWish, cpHurt) => ({ cpWish, cpHurt });
export default {
  lesson: {
    title: 'Design a Database Control Plane',
    summary: 'Create, repair and update ten thousand databases with a loop that compares the wish with reality.',
    level: 'advanced',
    metrics: ['cpWish', 'cpHurt'],
    legend: [['req', 'question of the app'], ['write', 'saved wish'], ['msg', 'task for a worker'], ['ping', 'health check'], ['push', 'change to a database'], ['kill', 'step that breaks'], ['slow', 'slow answer'], ['mine', 'work of a neighbour']],
    goals: [
      { text: 'Save a wish and not a list of commands', step: 2 },
      { text: 'Find the difference with a loop', step: 3 },
      { text: 'Make each step safe to repeat', step: 5 },
      { text: 'Keep databases alive when the control part is down', step: 6 },
      { text: 'Update ten thousand databases in waves', step: 10 },
    ],
    steps: [
      step('One button', 'setup', 'Ines presses “create database”',
        ['Ines writes a booking app for a small clinic in Porto. She needs a database, but she does not want to look after servers. She opens our website, chooses “small, with a copy”, and presses a button.', 'Ten thousand customers do the same. Behind the button, somebody must find a server and install the database. They must also make copies and backups, and keep it all alive for years.'],
        m('no database', '—'), card('Work behind one button', ['find a machine, add a disk', 'install and start the database', 'make a copy on a second machine', '! and do it again when one breaks'])),
      step('One script', 'problem', 'The script stops in the middle',
        ['The first version is a script with nine steps. It runs when Ines presses the button. At step 4, the network is gone for a moment, and the script stops.', 'Now there is a machine and a disk, but no database. Ines sees “error”. Nobody remembers how far the script came. If we start it again, it makes a second machine. The first one costs money until somebody finds it.'],
        m('stopped at step 4', 'one customer'), table('The script', ['state'], [['1 to 3: machine, disk, network', 'good:done'], ['4: install', 'bad:failed'], ['5 to 9: start, copy, backup …', 'never ran']])),
      step('The wish', 'technique', 'Save what should be true',
        ['We turn it around. The button does not start commands. It saves a wish: “db-42 should exist, small, with one copy”. This is the <b>desired state</b>.', 'Ines gets an answer at once: “we are on it”. The wish is safe in a table. If she wants a larger one next month, she changes the wish from small to large. The same machinery takes care of it. To delete it, she wishes that it is gone.'],
        m('wish: 1, real: 0', 'one customer'), table('db-42', ['wish', 'reality'], [['Exists', 'yes', 'bad:no'], ['Size', 'small', '—'], ['Copies', '1', 'bad:0']])),
      step('The loop', 'solution', 'Compare, do one step, compare again',
        ['A program takes one database after the other. It compares the wish with reality. If they differ, it does the next step. Then it comes back later and looks again. This is a <b>control loop</b>, and it never ends.', 'We look at each of the 10,000 databases once a minute. That is 167 checks a second. If a machine burns in two years, the loop sees “copies: 0, wish: 1” and makes a new one. Creation and repair are the same work.'],
        m('wish = reality', 'one customer'), card('The loop for db-42', ['minute 1: no machine → make one', 'minute 2: no database → install it', 'minute 3: no copy → make one', '= minute 4: no difference → do nothing']),
        ['insight', 'Kubernetes works like this. Each controller moves reality a little closer to the wish.']),
      step('Two machines', 'problem', 'The worker dies after step 1',
        ['A worker asks the cloud for a machine. The cloud makes it. Before the worker can write “done”, it crashes.', 'The next worker looks into our notes: no machine. So it asks the cloud for one. Now db-42 has two machines, and we pay for both. The step was done, but the note was missing. There will always be such a moment between doing and writing.'],
        m('wish: 1, real: 2', 'one customer'), seq('Done, but not written', ['Worker 1', 'Cloud', 'Worker 2'], ['0>1 blue make a machine', '1>0 green machine A', '0>0 red crashes', '2>1 blue make a machine', '1>2 red machine B'])),
      step('Same name', 'solution', 'Make each step safe to repeat',
        ['We give each thing a fixed name before we make it: “machine for db-42, number 1”. The worker says: “This machine should exist.” If it is there, the cloud answers “it is there”. If not, the cloud makes it.', 'Now a step can run twice and the result is the same. Such a step is called <b>idempotent</b>. A worker can die at any moment. The next one repeats the last step and does no harm.'],
        m('wish = reality', 'one customer'), seq('The same crash', ['Worker 1', 'Cloud', 'Worker 2'], ['0>1 blue db-42-1 should exist', '1>0 green made', '0>0 red crashes', '2>1 blue db-42-1 should exist', '1>2 green it is there'])),
      step('Two parts', 'technique', 'The clinic must not need us',
        ['On Monday, our website and the loop are down for an hour. What happens at the clinic? Nothing. Patients book as always.', 'We keep two parts apart. The <b>control plane</b> makes changes: create, resize, repair. The <b>data plane</b> does the daily work: it reads and writes bookings. A database never asks the control plane in order to answer a question. In this hour, nobody can create a new one, and that is all.'],
        m('unknown for 1 hour', 'nobody'), table('The control part is down', ['works?'], [['Patients book', 'good:yes'], ['Doctors read', 'good:yes'], ['Create a database', 'bad:wait an hour'], ['Make it larger', 'bad:wait an hour']])),
      step('Dead server', 'solution', 'The copy takes over in two minutes',
        ['On Thursday, the machine of db-42 dies. The clinic cannot wait for a person, and also not for the loop. Beside each database runs a small watcher. It sees the silence and makes the copy the new main database.', 'The name “db-42” then points to the other machine. That takes one to two minutes. Open connections break, so the app of Ines must connect again. Later, the loop sees that a copy is missing, and makes one.'],
        m('copy missing, then made', 'clinic: 2 minutes'), seq('Thursday, 11:20', ['App of Ines', 'Main', 'Copy'], ['0>1 blue save booking', '1>1 red dead', '2>2 green I am the main now', '0>2 green connects again, saves']),
        ['warn', 'A copy is not a backup. If Ines deletes all bookings by mistake, the copy deletes them too.']),
      step('Neighbour', 'problem', 'A game takes all of the disk',
        ['Small databases share a machine, because a full one for each would be expensive. Next to the clinic lives the database of a game. On Friday, the game gets famous.', 'It reads so much that the disk has no time for others. A booking takes 6 seconds and not 20 milliseconds. Ines changed nothing. So we give each database a fixed share of the processor and the disk. If the game needs more, it gets its own machine.'],
        m('wish = reality', 'the neighbours'), table('Friday, one machine', ['no limits', 'with shares'], [['Game', 'takes all', '40% at most'], ['Clinic', 'bad:6 seconds', 'good:20 ms']])),
      step('All at once', 'problem', 'The update breaks ten thousand',
        ['A new version of the database comes out, with a repair for a security hole. We change the wish for all: “version 16.3”. The loop is fast and does a good job. In one hour, it updates all 10,000.', 'But version 16.3 has a fault with an old type of index. Clinics, shops and schools stop at the same time. The machine that repairs all can also break all.'],
        m('wish = reality, but broken', 'all 10,000'), card('One hour', ['wish for all: version 16.3', 'loop: 10,000 updates, no error', '! 10,000 databases with the fault', '# reality = wish does not mean “good”'])),
      step('Waves', 'solution', 'First one hundred, then wait',
        ['Now we update in waves. The first wave is 1%, only 100 databases. Then we wait a day and look: errors, speed, restarts. Only if all is well, the next wave starts: 900, then 4,000, then 5,000.', 'Before each update, we save a snapshot, so we can go back. The fault now hits 100 databases, and the loop stops by itself. That is still bad for these 100. So our own test databases are always in the first wave.'],
        m('wish changes in waves', '100, not 10,000'), table('Version 16.3', ['databases', 'then'], [['Wave 1', '100', 'wait 1 day, check'], ['Wave 2', '900', 'wait 1 day, check'], ['Wave 3', '4,000', 'check'], ['Wave 4', '5,000', 'done']])),
      recap([['Save the wish.', 'A loop compares it with reality and does one step at a time.'], ['Steps can repeat.', 'Fixed names make a second try harmless.'], ['Limit the harm.', 'Daily work does not need the control plane, and updates go in waves.']],
        'Use this when you look after many things of the same kind for years. For three databases, a checklist is enough.', m('wish = reality', '100, not 10,000')),
    ],
  },
  story: `
i p 0,-0.3 Ines
w d 1.6,-0.3 clipboard Wishes
l b 3.1,-0.3 orange refresh Loop
k b 4.6,-0.3 purple hammer Worker
a b 0,1.9 yellow heartPulse Clinic App
m d 2.3,1.9 database db-42
c d 3.8,1.9 database Copy
n d 2.3,3 database Game Database
links i>w
1 +i +w
i #b small, with a copy
w = Website
w #b create db-42
i>w write 1
2 +k +m
link w>k k>m
w = Website
k = One Script|nine steps
k #r stops at step 4
m = Empty Machine
m #a costs money
i>w write 0.6
w>k msg 1
k>m kill 0.7
3 -m -k
w #g db-42: small, 1 copy
i #g “we are on it”
i>w write 1
4 +l +k +m +c
cut w>k
link w>l l>k k>c m>c
l #g 167 checks a second
k #b one step at a time
m #g exists
c #g exists
w>l req 1
l>k msg 1
k>m push 0.8
k>c push 0.8
5
k !!
k #r made it, did not write it
c = Second Machine
c #r nobody wanted it
cut m>c
w>l req 1
l>k msg 1
k>c push 0.7
6
k #g “db-42-1 should exist”
m #g it is there
c = Copy
c #g one, not two
w>l req 1
l>k msg 1
k>m push 1
k>c push 0.5
7 +a
link a<>m m>c
l !!
l #r down for an hour
a #g patients book
m #g needs nobody
a<>m req 2
m>c write 1
8
link a<>c
cut a<>m
a @0,2.9
c @3.8,2.9
m !!
c = New Main
c #g takes over in 2 min
a #a connects again
w>l req 1
l>k msg 1
a<>c req 1.5
9 -c +n
cut a<>c
link a<>m n<>m
a @0,1.9
m = Shared Machine
n #r takes all of the disk
a #r 6 seconds
m !
n<>m mine 5
a<>m slow 0.6
10 -n +c
link m>c
c @3.8,1.9
w #r all: version 16.3
m = 10,000 Databases
m #r an old index fails
a #r cannot book
w>l req 2
l>k msg 5
k>m push 5
a<>m kill 0.6
11
w #g wave 1: only 100
m = Wave 1
c = Waves 2 to 4
c #g not touched
l #g stops by itself
w>l req 1
l>k msg 0.7
k>m push 0.7
a<>m req 1
12
w #g the wish
l #g compares, never ends
k #g steps can repeat
a #g needs only db-42
w>l req 1
l>k msg 1
k>m push 0.7
k>c push 0.7
a<>m req 2
m>c write 1
`,
  notes: {
    i: 'She writes the booking app. She says what she wants and does not care about machines.',
    w: { 1: 'The website with the button. It takes the order of Ines.', 3: 'A table with the desired state of each database: size, version and number of copies.' },
    l: 'It compares the wish with reality for each database, once a minute, for ever.',
    k: { 2: 'A script that does nine steps in a row and forgets where it was.', 4: 'It does the next step: make a machine, install, copy. It may die at any moment.' },
    a: 'The booking app of the clinic. It talks only to its database.',
    m: { 2: 'A machine without a database. Nobody uses it, but it costs money.', 4: 'The database of the clinic. It answers questions without the control part.', 9: 'One machine with several small databases that share its disk.', 10: 'All databases of all customers. They get the same update.', 11: 'The first 100 databases with the new version.', 12: 'The database of the clinic. It answers questions without the control part.' },
    c: { 4: 'The same data on a second machine. It takes over when the first one dies.', 5: 'A machine that a second worker made, because the first one left no note.', 6: 'The same data on a second machine. It takes over when the first one dies.', 10: 'The same data on a second machine. It takes over when the first one dies.', 11: 'The other 9,900 databases. They wait until the first wave is healthy.', 12: 'The same data on a second machine. It takes over when the first one dies.' },
    n: 'The database of a game on the same machine. It is suddenly very busy.',
  },
  tips: [
    tip('One button', 'Clarify', 'Ask what happens after the creation. Most work is in the years after it.', 'What do you ask before you design a managed database?', 'I\'d ask how many databases, which failures we repair alone and how long a clinic can wait. Creating is one minute, and looking after it is years. I\'d test the design with a machine that dies.', 'I ask which database engine is the fastest.', 'Sees the long life and not only the first minute.'),
    tip('One script', 'Trap', 'Stop the script at each step in your head and ask what is left.', 'Why not one script that does all steps?', 'I\'d say it cannot continue after a stop. It leaves half-made machines, and a new start makes more. I\'d test it by stopping the script after each step and counting what is left.', 'It is fine with good error messages.', 'Plans for a stop at the worst place.'),
    tip('The wish', 'Design', 'Write two columns: wish and reality.', 'What does the button save?', 'I\'d save the desired state: small, one copy, version 16. The customer gets an answer at once, before the work is done. So the page must show the progress. I\'d test two quick changes of the wish.', 'It calls the cloud and waits.', 'One model covers create, change and delete.'),
    tip('The loop', 'Whiteboard', 'Draw a circle: read the wish, look, do one step, again.', 'How does the system reach the desired state?', 'I\'d run a loop that compares wish and reality and does one step. 10,000 databases each minute are 167 checks a second. It reacts up to a minute late, and I\'d test it by deleting a copy by hand.', 'Each change starts its own program.', 'Creation and repair become the same code.'),
    tip('Two machines', 'Debug', 'Search for the moment between “done” and “written”.', 'Sometimes a database gets two machines. Why?', 'I\'d look for a worker that crashed after the cloud call and before its note. The next worker repeats the step. No log shows an error, which is the trap. I\'d test a crash at exactly that moment.', 'Two customers pressed the same button.', 'Knows that doing and noting can never be one moment.'),
    tip('Same name', 'Design', 'Say “should exist” and not “create”.', 'How do you make a step safe to repeat?', 'I\'d choose the name first and ask for “db-42-1 should exist”. A second try finds it. An old thing with the same name is the risk, so I check the owner. I\'d kill workers at random in a test.', 'I check my notes before each step.', 'Moves the safety into the step itself.'),
    tip('Two parts', 'Signal', 'Draw a line between “makes changes” and “does the daily work”.', 'The control plane is down. What do customers notice?', 'I\'d want them to notice only that nothing new can be made. Reads and writes must never ask the control plane. A hidden need, such as a password check, is the risk. I\'d drill it by turning the control plane off.', 'All databases stop until it is back.', 'Keeps the daily path free from the complex part.'),
    tip('Dead server', 'Trade-off', 'Say one to two minutes, and that open connections break.', 'The main database dies. What happens next?', 'I\'d let a watcher near the database promote the copy, in one to two minutes. Connections break, so the app must connect again. A copy also repeats mistakes, so I keep backups and test a restore.', 'The users notice nothing.', 'Honest about the gap and about copies.'),
    tip('Neighbour', 'Debug', 'Look at the machine, not only at the slow database.', 'One customer is slow and changed nothing. What do you check?', 'I\'d look at the other databases on that machine. One busy neighbour can take the disk. Fixed shares stop that, but free power stays unused. I\'d load test one database and measure the one beside it.', 'The customer needs a larger plan.', 'Finds a cause outside of the slow part.'),
    tip('All at once', 'Trap', 'Say that the loop also spreads mistakes at full speed.', 'The loop updated all databases without an error. Is that good?', 'I\'d not say so. The loop proves that the version is there, not that it works. A fault then hits 10,000 customers in one hour. I\'d check the health after each group and stop on errors.', 'Yes, all have the security repair now.', 'Knows that a wish can be wrong.'),
    tip('Waves', 'Scale', 'Give the four numbers: 100, 900, 4,000, 5,000.', 'How do you update ten thousand databases safely?', 'I\'d go in waves of 100, 900, 4,000 and 5,000, with a day between and a snapshot before. A security hole stays open some days longer, which is the cost. I\'d put our own databases in wave 1.', 'At night, when nobody works.', 'Limits the number of people who meet a fault.'),
    tip('Recap', 'Story', 'Follow db-42: wish, loop, crash, dead machine, wave.', 'Summarize the control plane with one database.', 'I\'d follow db-42: a wish, a loop, a crash that does no harm, a copy that takes over. The loop is strong, so it also needs brakes. I\'d test it by killing workers and machines each week.', 'It is a website that starts servers.', 'Shows the full life of one database.'),
  ],
  lens: {
    levels: ['Senior', 'Staff'],
    ask: 'Design a service where a customer gets a database with one click.',
    twist: 'A worker crashes after it made the server, before it wrote that down.',
    answer: 'Save the desired state and let a loop compare it with reality. Each step uses a fixed name, so that it can run twice. Databases work without the control plane, and updates go in waves.',
    avoid: '"The button starts a script that creates the server."',
    sayInstead: '"I\'d save the wish, and a loop does one step at a time. Steps have fixed names, so a crash does no harm. Databases never need the control plane to answer. Updates go in waves of 100 first, which is slower. I\'d test it by killing workers."',
    why: 'Handles crashes, repair and updates with one simple idea.',
  },
  start: { after: ['containers-k8s', 'disaster-recovery'], words: [['Desired state', 'what should be true'], ['Control loop', 'a program that compares and corrects, for ever'], ['Idempotent', 'safe to do twice'], ['Snapshot', 'a picture of all data at one moment']] },
  check: ['The control plane is down for an hour. What can the clinic still do?', 'Read and save bookings', 'Create a second database for tests', 'Nothing, until the control plane is back', 'Only read, because saving needs a check', 'The daily work does not ask the control plane. Only changes must wait.'],
  sources: [['Kubernetes: Controllers', 'https://kubernetes.io/docs/concepts/architecture/controller/'], ['AWS: Static stability using Availability Zones', 'https://aws.amazon.com/builders-library/static-stability-using-availability-zones/']],
  scenario: ['Two phone numbers', 'A phone company gives new customers a number. A worker reserves a number, then crashes before it saves the note. The next worker reserves another one. Now some customers have two.', 'What do you change?', 5, 'Reserve with a fixed name: “number 1 of customer 71”', 6, 'The second try finds the first number. The customer has one.', 'Give out numbers in waves', 11, 'Fewer customers are hurt at once. Each crash still makes a second number.', 'Write the note before the reservation', 'If the worker crashes now, the note says yes, but there is no number.', 'A crash between doing and writing will come. Make the step safe to repeat.'],
};
