import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (gcMemory, gcPause) => ({ gcMemory, gcPause });
export default {
  lesson: {
    title: 'Memory: Stack, Heap & Garbage Collection',
    summary: 'Find out why a photo service dies each night, how a program frees memory, and why it stops for a moment.',
    level: 'intermediate',
    metrics: ['gcMemory', 'gcPause'],
    legend: [['req', 'photo'], ['write', 'new object'], ['ping', 'follow a reference'], ['mine', 'memory freed'], ['heavy', 'memory grows'], ['slow', 'pause']],
    goals: [
      { text: 'Tell the stack from the heap', step: 2 },
      { text: 'Explain how a collector finds dead objects', step: 4 },
      { text: 'Calculate the time between two collections', step: 7 },
      { text: 'Find a memory leak with two snapshots', step: 9 },
    ],
    steps: [
      step('Night crash', 'setup', 'It dies each night at three',
        ['Aiko runs a small service for a print shop in Osaka. It takes a photo and makes it smaller. By day, all is well. Each night at three, the service stops and starts again.', 'The log says only: “Killed”. No error, no line number. The graph shows one thing: the memory goes up all day and falls to zero at three.'],
        m('grows all day', '—'), chart('curve', 'Memory of the service', { series: [{ label: 'used', tone: 'red', points: [[0, 200], [6, 480], [12, 900], [18, 1400], [23, 1950], [24, 200]] }], maxX: 24, minY: 0, maxY: 2000, xLabel: 'hours since the start', yMaxLabel: '2,000 MB', yMinLabel: '0' })),
      step('Restart', 'problem', 'More memory only moves the crash',
        ['Aiko doubles the memory of the server. Now the service dies after two days in place of one. It costs more, and the fault is still there.', 'When the memory is full, the operating system must save itself. It chooses a program and ends it. To repair the service, Aiko must know who uses the memory, and why nobody gives it back.'],
        m('grows all day', '—'), table('Buy more memory?', ['dies after', 'cost'], [['2 GB', '1 day', '1×'], ['4 GB', 'warn:2 days', 'bad:2×'], ['8 GB', 'warn:4 days', 'bad:4×']])),
      step('Two places', 'technique', 'The stack and the heap',
        ['A program keeps data in two places. Each function gets a piece of the <b>stack</b> for its small values. When the function ends, its piece is free at once. Nobody must clean.', 'Data that must live longer goes to the <b>heap</b>, for example the photo that a function returns. When is it free? No end of a function tells us. That is the hard question of this lesson.'],
        m('grows all day', '—'), table('Stack or heap?', ['lives', 'freed by'], [['Stack', 'until the function ends', 'good:itself'], ['Heap', 'as long as needed', 'warn:somebody must decide']]),
        ['insight', 'Both are normal memory. The stack is faster because it needs so little work.']),
      step('Too deep', 'problem', 'A function that calls itself too often',
        ['The stack is small, often a few megabytes. Aiko’s program walks through folders. For each folder inside, the function calls itself, and each call takes a new piece.', 'A customer sends 50,000 folders, one inside the other. The stack is full, and the program stops with “stack overflow”. The repair: a loop with its own list of open folders, and a limit for the depth.'],
        m('grows all day', '—'), card('The stack grows', ['walk(folder 1)', '· walk(folder 2)', '· · walk(folder 3)', '! … 50,000 calls: stack overflow', '= use a loop and a limit'])),
      step('Who is alive', 'solution', 'Follow the references',
        ['On the heap, a <b>garbage collector</b> does the cleaning. It starts at the things that the program uses right now, such as the values on the stack. From there it follows each reference to the next object.', 'What it can reach is alive. All the rest is garbage, because the program has no way to reach it. The collector gives that memory back.'],
        m('goes up and down', 'a pause now and then'), table('Can the program reach it?', ['reached from', 'result'], [['Photo 9', 'the running function', 'good:stays'], ['Small copy 9', 'photo 9', 'good:stays'], ['Photo 8', 'bad:nothing', 'freed']])),
      step('Counting', 'tradeoff', 'Or count who holds an object',
        ['There is another way. Each object counts how many others hold it. At zero, it is freed at once. Python works like this.', 'The gain: memory comes back early. The cost: each new reference changes a counter. And two objects that hold each other never reach zero, even if nobody else needs them. So Python also has a small collector for such rings.'],
        m('goes up and down', 'a pause now and then'), table('Two ways to clean', ['freed', 'a ring of two'], [['Follow references', 'some time later', 'good:freed'], ['Count holders', 'good:at once', 'bad:stays for ever']])),
      step('Young', 'technique', 'Most objects die young',
        ['For each photo, the service makes hundreds of small objects. A moment later, nearly all are garbage. Only a few, such as the settings, live for days.', 'So many collectors split the heap. New objects go in a small <b>young</b> area that is cleaned often and fast. What stays alive for some rounds moves to the <b>old</b> area, which is cleaned seldom.'],
        m('goes up and down', 'short'), table('Two areas', ['size', 'cleaned'], [['Young', 'small', 'good:often, fast'], ['Old', 'large', 'warn:seldom, slower']])),
      step('How often', 'technique', 'Memory against work',
        ['After a cleaning, 200 MB are alive. Go, for example, waits by default until the heap has doubled: 400 MB. The service makes 100 MB of new objects each second. So the next cleaning comes after 2 seconds.', 'Allow 600 MB, and it comes after 4 seconds. Half of the cleaning work, for more memory. You can choose.'],
        m('200 to 400 MB', 'short'), card('The sum', ['alive: 200 MB, new: 100 MB a second', 'limit 400: (400 − 200) ÷ 100 = 2 s', 'limit 600: (600 − 200) ÷ 100 = 4 s', '= twice the room, half the work'])),
      step('Pause', 'problem', 'The whole program stands still',
        ['While a simple collector works, the program must not change the references. So it stops everything. For a large heap, that can take a second. A customer who sends a photo at that moment waits.', 'Newer collectors do most of the work beside the program and stop it only for a very short time. That costs some processor time all the time. A bank may want that. A night job does not need it.'],
        m('200 to 400 MB', '1 s: too long'), seq('A photo during the pause', ['Customer', 'Program', 'Collector'], ['2>1 red stop!', '0>1 blue small photo please', '2>1 green go on', '1>0 amber 1 second late'])),
      step('The leak', 'insight', 'Alive, but nobody needs it',
        ['Why does Aiko’s memory still grow? She takes a <b>snapshot</b> of the heap, waits an hour and takes another one. She compares: which kind of object has grown?', '180,000 finished photos sit in a map with the name “results”. The program saves each one there, and never removes any. The map is in use, so all of them can be reached. For the collector, they are alive.'],
        m('grows all day', 'short'), table('Two snapshots', ['10:00', '11:00'], [['Photos in work', '12', 'good:11'], ['Settings', '1', 'good:1'], ['Entries in “results”', '165,000', 'bad:180,000']]),
        ['warn', 'A garbage collector does not save you from a leak. It frees only what nobody can reach.']),
      step('Limit', 'solution', 'Each cache needs an end',
        ['The map was a <b>cache</b>: it keeps results for the next time. That is a good idea with a limit. Now it holds at most 500 photos. When a new one comes, the oldest one goes.', 'The collector finds the old photo without a reference and frees it. The memory goes up and down like a saw, and stays below 400 MB. At three in the morning, nothing happens.'],
        m('200 to 400 MB', 'short'), chart('curve', 'Memory after the repair', { series: [{ label: 'used', tone: 'green', points: [[0, 200], [2, 400], [2.05, 200], [4, 400], [4.05, 200], [6, 400], [6.05, 200], [8, 400]] }], maxX: 8, minY: 0, maxY: 2000, xLabel: 'seconds', yMaxLabel: '2,000 MB', yMinLabel: '0' })),
      recap([['The stack cleans itself.', 'The heap needs a rule: follow references, or count them.'], ['More memory means less cleaning.', 'Calculate the time between two collections.'], ['Reachable is not the same as needed.', 'Give each cache a limit, and compare two snapshots.']],
        'Use this when memory grows for hours, or when a fast service is slow for a moment. In C or Rust, the program decides itself when to free.', m('200 to 400 MB', 'short')),
    ],
  },
  story: `
c p 0,1.2 Print Shop
s b 1.6,1.2 blue server Photo Service
k b 1.6,-0.3 green layers Stack|small, cleans itself
h b 3.2,1.2 orange box Heap|photos live here
g b 3.2,2.7 purple refresh Garbage Collector
y b 4.7,0.4 green sparkles Young Area
o b 4.7,2 yellow clock Old Area
r d 3.2,-0.3 layers Results Map
links c<>s s<>h
1 +c +s +h
s #r killed at 3:00
h #r grows all day
c<>s req 1.4
s<>h heavy 1.4
2
h #r full after 2 days
s #a 4 GB, still dies
h !
c<>s req 1.4
s<>h heavy 1.8
3 +k
link s<>k
k #g free when it returns
h #a free when?
s<>k write 1.4
s<>h write 1
4
k #r 50,000 calls deep
k !
s #r stack overflow
s<>k heavy 2.4
5 +g
link g<>h
g #g follows references
h #b photo 8: no reference
s<>h write 1
g<>h ping 1.4
g<>h mine 0.6
6
h #b each object counts
g #a finds the rings
s<>h write 1.2
g<>h mine 0.8
7 +y +o
link h>y h>o
y #g cleaned often
o #b cleaned seldom
s<>h write 1.4
h>y write 1.4
h>o write 0.3
g<>h mine 1
8 -y -o
cut h>y h>o
h #b 200 to 400 MB
g #g each 2 seconds
s<>h write 1.6
g<>h mine 1
9
s #r stands still
c #r waits 1 second
g #a works alone
c<>s slow 0.6
g<>h ping 2
10 +r
link s>r r>h
r #r 180,000 entries
g #a all can be reached
h #r grows again
c<>s req 1
s>r write 1.2
r>h heavy 1
g<>h ping 1
11
r #g at most 500
g #g frees the oldest
h #g below 400 MB
c<>s req 1.2
s>r write 1
r>h write 0.6
g<>h mine 1.2
12
k #g cleans itself
g #g follows references
r #g has a limit
c<>s req 1.4
s<>k write 0.8
s<>h write 0.8
g<>h mine 1
s>r write 0.5
`,
  notes: {
    c: 'The customers. Each one sends a photo and waits for the small copy.',
    s: 'The program that makes photos smaller. It makes many short-lived objects for each one.',
    k: 'A small memory for running functions. When a function ends, its part is free at once.',
    h: 'The large memory for data that lives longer than one function.',
    g: 'It finds objects that the program can no longer reach and gives their memory back.',
    y: 'New objects start here. Most of them die here too, so to clean it is cheap.',
    o: 'Objects that stayed alive for some rounds. It is large and is cleaned seldom.',
    r: 'A map with finished photos. Without a limit it holds them all, and none is ever freed.',
  },
  tips: [
    tip('Night crash', 'Clarify', 'Ask for the memory graph before you read any code.', 'A service restarts each night. What do you ask first?', 'I\'d ask for the memory graph and the last log line. A slow climb means a leak, a sudden jump one large job. I could be wrong and it is a planned restart, so I\'d check the scheduler too.', 'I\'d set up a restart each evening.', 'The shape of the graph cuts the search in half.'),
    tip('Restart', 'Trade-off', 'Say when more memory is right: when use is high but level.', 'Would you give the service more memory?', 'I\'d do it for one day to win time, not as a repair. With a leak it only moves the crash and costs more. I\'d compare the slope of the graph before and after.', 'Yes, memory is cheap.', 'Knows the difference between time and a cure.'),
    tip('Two places', 'Whiteboard', 'Draw a pile for the stack and a cloud for the heap.', 'What is the difference between stack and heap?', 'I\'d say the stack holds the values of running functions and cleans itself. The heap holds what must live longer, so somebody must decide its end. The compiler may choose, so I\'d check its report.', 'The stack is a faster kind of memory.', 'Both are the same memory with different rules.'),
    tip('Too deep', 'Trap', 'Ask how deep the data can be, not how large it is.', 'When is a function that calls itself dangerous?', 'I\'d worry when the depth comes from user data, such as folders. A loop with an own list is longer to read, but it can\'t break the stack. I\'d test with 50,000 folders in each other.', 'Never, modern computers have enough memory.', 'The stack is small, even on a large server.'),
    tip('Who is alive', 'Whiteboard', 'Draw arrows from the stack. Cross out what has no arrow.', 'How does a garbage collector know what it can free?', 'I\'d start at the running functions and follow all references. What I can\'t reach is garbage. It costs time in relation to the live data, so I\'d keep the live set small and measure it.', 'It frees objects that are old.', 'Reach is the rule, not age or use.'),
    tip('Counting', 'Trade-off', 'Draw two objects that point at each other. Their count stays at one.', 'Why does Python need a collector if it counts references?', 'I\'d show a ring of two objects: both counts stay at one, so they are never freed. A second collector looks for such rings. It costs time, and I\'d test a program with many parent links.', 'Because counting is too slow.', 'Finds the one case that counting cannot see.'),
    tip('Young', 'Scale', 'Say the idea in four words: most objects die young.', 'Why do collectors split the heap in two?', 'I\'d say new objects mostly die at once, so a small young area is cheap to clean. If too many survive, they fill the old area and long pauses come back. I\'d watch how much moves to it.', 'So that two threads can clean.', 'Connects the design to how programs behave.'),
    tip('How often', 'Scale', 'Do the sum: free room divided by new data each second.', 'How often does the collector run?', 'I\'d divide the room by the speed: 200 MB at 100 MB a second gives 2 seconds. Twice the room gives half the runs but costs memory. I\'d change the setting on one server and compare processor time.', 'When the memory is full.', 'A simple sum shows the trade.'),
    tip('Pause', 'Debug', 'Compare the time of slow requests with the log of the collector.', 'One in a thousand requests takes a second. Why?', 'I\'d suspect a pause of the collector and compare its log with the slow requests. A newer collector gives short pauses for more processor time. If the times don\'t match, I\'d look at the disk.', 'The network is slow at times.', 'Proves the cause with two time lines.'),
    tip('The leak', 'Debug', 'Take two snapshots. Look at what grew, not at what is large.', 'How do you find a memory leak in a language with a garbage collector?', 'I\'d take two snapshots an hour apart and compare the counts. The kind that only grows is my suspect, and I ask who holds it. A snapshot can stop the service, so I\'d use one server without customers.', 'Such languages have no memory leaks.', 'Knows that a leak is a reference that nobody needs.'),
    tip('Limit', 'Design', 'Ask of each cache: how many, how long, and who goes first?', 'How do you repair a cache that grows without end?', 'I\'d set a highest number and remove the oldest. Some photos are then calculated again, which costs a little time. I\'d watch the hit rate and run a full day of traffic to see the level.', 'I empty it each night.', 'A limit works at all times, not once a day.'),
    tip('Recap', 'Signal', 'Finish with the difference between reachable and needed.', 'What should a developer know about memory in Java, Go or Python?', 'I\'d say that the collector frees what nobody can reach, so my job is to let go. More room means less cleaning. I\'d prove a healthy service with a graph that is level after a day.', 'Nothing, the language does it.', 'States the part that stays with the developer.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'A service grows in memory until it is killed. Explain why, and repair it.',
    twist: 'The language has a garbage collector, so “there can be no leak”.',
    answer: 'The collector frees only what nobody can reach. A map without a limit holds each result. Compare two snapshots, find what grows, and give it a limit.',
    avoid: '"I add memory and restart the service each night."',
    sayInstead: '"I\'d compare two heap snapshots and see which kind of object only grows. A cache without a limit is my first guess. A limit means that some work is done again. I\'d run a full day to see that the memory stays level."',
    why: 'Finds the holder of the memory and does not blame the collector.',
  },
  start: { after: ['os-processes-threads', 'os-virtual-memory'], words: [['Object', 'one piece of data that a program made'], ['Reference', 'a value that says where an object is in memory'], ['Garbage', 'an object that the program cannot reach any more'], ['Leak', 'memory that is held but not needed']] },
  check: ['A program adds each finished order to a list and never reads the list again. What does the garbage collector do?', 'It keeps them, because the list holds them', 'It frees the orders, because nobody reads them', 'It moves the orders to the stack', 'It frees the oldest half of the list', 'The collector asks only: can the program reach it? The list is still in use, so each order in it counts as alive.'],
  sources: [['Go: A guide to the garbage collector', 'https://go.dev/doc/gc-guide'], ['V8: Trash talk, the garbage collector', 'https://v8.dev/blog/trash-talk']],
  scenario: ['The game that gets slower', 'A web game runs well for ten minutes. Then it begins to jerk. The memory has grown from 80 to 900 MB. Each enemy that dies is taken off the screen, but the list “allEnemies” keeps it.', 'What do you change?', 2, 'Remove dead enemies from the list', 11, 'Nobody holds them now. The collector frees them, and the memory stays level.', 'Give the game more memory', 8, 'The collector runs less often at first. After some more minutes, the game jerks again.', 'Start the collector by hand each second', 'It finds the enemies in the list, keeps them all, and stops the game each second.', 'The collector frees only what you let go.'],
};
