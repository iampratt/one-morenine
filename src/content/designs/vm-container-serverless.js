import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (runCost, runWork) => ({ runCost, runWork });
export default {
  lesson: {
    title: 'Virtual Machine, Container or Serverless?',
    summary: 'A poster shop is quiet for weeks and then very busy. Compare four ways to run its program, with their price and limits.',
    level: 'beginner',
    metrics: ['runCost', 'runWork'],
    legend: [['req', 'customer'], ['write', 'database'], ['msg', 'job'], ['slow', 'slow start'], ['kill', 'refused']],
    goals: [
      { text: 'Say what a virtual machine and a container share', step: 3 },
      { text: 'Explain a cold start', step: 6 },
      { text: 'Calculate the price of a serverless function', step: 7 },
      { text: 'Protect a database from too many functions', step: 9 },
      { text: 'Choose a way to run a program', step: 10 },
    ],
    steps: [
      step('Poster shop', 'setup', 'Quiet for weeks, then a famous band',
        ['Chiara sells concert posters on the web from a small shop in Bologna. On a normal day, 200 people come. When a famous band plays, 5,000 come in one hour.', 'Her program must run somewhere. She does not want to pay for a large machine that sleeps for weeks. And she does not want to repair machines at night. What are her choices?'],
        m('—', '—'), card('What Chiara wants', ['cheap on a quiet day', 'fast on a busy day', 'little work at night', '# one program, one database'])),
      step('Own machine', 'problem', 'One computer under the desk',
        ['She could buy a computer. It costs 1,500 euros, and all of it is hers. But she must do everything: updates, a new disk, a second line, and somebody who looks when it is silent.', 'It has one size. On a quiet day, it does nothing for 99% of the time. When the band plays, it is too small. A second one takes a week to arrive.'],
        m('same each day', 'everything'), table('One machine', ['needs', 'has'], [['Quiet day', '1%', 'warn:100%'], ['Band day', 'bad:300%', '100%']])),
      step('Virtual', 'technique', 'Rent a slice of a big computer',
        ['A cloud company has huge computers. A program, the <b>hypervisor</b>, cuts one into slices. Each slice acts like a full computer with its own operating system. This is a <b>virtual machine</b>, or VM.', 'Chiara gets one in a minute and gives it back when she likes. Her neighbour on the same computer cannot see her data. The updates of the operating system are still her work.'],
        m('per hour', 'system and program'), table('Who does the work?', ['own machine', 'VM'], [['Disk, power, line', 'bad:Chiara', 'good:cloud'], ['Operating system', 'bad:Chiara', 'bad:Chiara'], ['Program', 'Chiara', 'Chiara']])),
      step('Container', 'technique', 'Pack the program with all that it needs',
        ['On her laptop the program runs, on the VM it does not: a library has another version. A <b>container</b> solves this. It is a package with the program and its files. It runs in the same way everywhere.', 'A container has no operating system of its own. All containers on one machine share its <b>kernel</b>, the core of the system. So it is small and starts in about a second.'],
        m('per hour', 'program and package'), table('VM or container?', ['VM', 'container'], [['Own kernel', 'good:yes', 'no, shared'], ['Start', 'warn:about a minute', 'good:about a second'], ['Size', 'warn:gigabytes', 'good:megabytes']]),
        ['insight', 'The start times are rough values. They depend on the program.']),
      step('The wall', 'tradeoff', 'How thick is the wall between two tenants?',
        ['Containers share one kernel. A fault in the kernel could let a program look into the next container. For the programs of one company, that is fine. For strangers side by side, cloud companies want a thicker wall.', 'So they put very small VMs around the containers. Firecracker, a tool by Amazon, starts one in about 125 milliseconds. You get a thick wall and a fast start.'],
        m('per hour', 'program and package'), table('Who may sit side by side?', ['wall', 'good for'], [['Containers', 'warn:shared kernel', 'your own programs'], ['VMs', 'good:own kernel', 'strangers'], ['Small VMs', 'good:own kernel', 'strangers, fast start']])),
      step('Function', 'solution', 'Give the cloud only a function',
        ['Now Chiara goes one step further. She gives the cloud only her code: “when an order comes, run this”. The cloud finds a machine, starts it, and stops it later. This is <b>serverless</b>. There are servers, but she never sees them.', 'When 300 orders come at once, 300 copies run. When nobody comes, nothing runs, and she pays nothing for the function.'],
        m('per order', 'only the program'), table('Who does the work?', ['container', 'function'], [['Operating system', 'warn:shared', 'good:cloud'], ['How many copies', 'bad:Chiara', 'good:cloud'], ['Program', 'Chiara', 'Chiara']])),
      step('Cold start', 'problem', 'The first customer waits',
        ['It is 7 in the morning, and nobody has come for hours. A customer orders. The cloud must find a place, load the code and start it. That can take a second or more. This is a <b>cold start</b>.', 'The next customer is lucky: the copy is still there and answers at once. You can make cold starts shorter with less code, or pay to keep some copies warm.'],
        m('per order', 'only the program'), seq('Two customers', ['Customer', 'Cloud', 'Function'], ['0>1 blue order, 7:00', '1>2 amber find, load, start', '2>0 amber answer after 1.2 s', '0>1 blue order, 7:01', '2>0 green answer after 0.1 s'])),
      step('Price', 'technique', 'One million calls for two dollars',
        ['The price has two parts: the number of calls, and the memory for the time it runs. One million calls of 0.2 seconds with 0.5 GB are 100,000 GB-seconds. With our example prices, that is 1.87 dollars.', 'For a billion calls, it is 1,870 dollars. If the traffic is high all day, a few machines that always run can be cheaper. Serverless is good for up and down, not always for a lot.'],
        m('$1.87 a million', 'only the program'), card('The sum (example prices)', ['1,000,000 × 0.2 s × 0.5 GB', '= 100,000 GB-s × $0.0000166667', '= $1.67, + $0.20 for the calls', '= $1.87, × 1,000 = $1,870'])),
      step('Too long', 'problem', 'The video does not get ready',
        ['Chiara wants to make a small video for each concert. It takes 25 minutes. After 15 minutes, the cloud stops the function. That is the limit of this service. The video is lost, and the next try stops too.', 'Functions are for short work. For long jobs, use a container that takes jobs from a queue and runs as long as it needs. Or cut the video into parts of one minute.'],
        m('per order', 'only the program'), table('Which place for which job?', ['time', 'place'], [['Save an order', '0.2 s', 'good:function'], ['Small picture', '2 s', 'good:function'], ['Video', '25 min', 'container with a queue']])),
      step('800 copies', 'problem', '800 functions, one small database',
        ['The band is here. 800 orders come at once, so the cloud starts 800 copies. Each opens its own line to the database. The database can hold 200 lines. It refuses the rest, and even good orders fail.', 'The function grows without end, but the database does not. So put a <b>pool</b> between them: it keeps 50 lines open and lends them. And set a highest number of copies.'],
        m('per order', 'only the program'), table('Lines to the database', ['wants', 'may have'], [['Without a pool', 'bad:800', '200'], ['With a pool', 'good:50', '200']])),
      step('Choose', 'solution', 'Start simple, move when it hurts',
        ['Chiara takes functions for the orders, a container for the videos and a database that the cloud runs for her. On quiet days she pays little, and at night she sleeps.', 'Her friend has a chat program with 10,000 open lines all day. For her, containers fit better. A bank with an old program takes a VM. There is no best one. Ask: how long, how often, how even, and who gets up at night?'],
        m('fits the traffic', 'only the program'), table('Ask four questions', ['answer', 'choose'], [['Short work, up and down', 'orders', 'good:function'], ['Long or even work', 'chat, video', 'good:container'], ['Own kernel or old program', 'bank', 'good:VM']])),
      recap([['Each step gives away work.', 'Own machine, VM, container, function: less to repair, more limits.'], ['A container shares the kernel, a VM does not.', 'So a container is small and fast, and its wall is thinner.'], ['Functions grow fast.', 'Protect the database, and calculate the price for even traffic.']],
        'Use functions for short and uneven work. Use containers when the work is long, even, or needs open lines.', m('fits the traffic', 'only the program')),
    ],
  },
  story: `
c p 0,1.2 Customers
o b 1.6,1.2 yellow cpu Own Machine|under the desk
h b 1.6,2.7 purple layers Hypervisor|cuts it in slices
v b 1.6,1.2 blue server Poster VM|own system
n b 3.2,2.7 blue server Neighbour VM|own system
k b 1.6,1.2 green box Poster Container|shares the kernel
x b 3.2,2.7 orange box Other Container|shares the kernel
f b 1.6,1.2 orange zap Order Function|runs on demand
q q 3.2,-0.3 3 Video Jobs
w b 4.7,-0.3 green video Video Container
p b 3.2,1.2 purple merge Pool|50 lines
d d 4.7,1.2 database Orders
links c>o o>d
1 +c +o +d
c #b 200 a day, or 5,000 an hour
o #b runs the shop
c>o req 1
o>d write 1
2
o #r too small today
c #r wait
o !
c>o req 4
o>d write 1
3 -o +v +h +n
cut c>o o>d
link c>v v>d h>v h>n
v #g ready in a minute
h #b a wall between them
c>v req 1.4
v>d write 1
4 -v -h -n +k
cut c>v v>d h>v h>n
link c>k k>d
k #g same everywhere
c>k req 1.4
k>d write 1
5 +x
link x..k
k #a one kernel for both
x #a a stranger?
c>k req 1.4
k>d write 1
6 -k -x +f
cut c>k k>d x>k
link c<>f f>d
f #g 300 orders, 300 copies
c<>f req 3
f>d write 2
7
f #a asleep: starts first
c #r waits 1.2 s
c<>f slow 0.8
f>d write 0.4
8
f #g $1.87 for a million
c #b pays for each call
c<>f req 2
f>d write 1.4
9 +q +w
link f>q q>w w>d
f #r stops after 15 min
w #g runs 25 minutes
c<>f req 1
f>q msg 1
q>w msg 1
w>d write 0.4
10 +p
cut f>d
link f>p p>d
f #a 800 copies
p #g lends 50 lines
d #g 200 at most
c<>f req 4
f>p write 4
p>d write 1.4
11
f #g short, up and down
w #g long work
d #g the cloud runs it
c<>f req 2
f>p write 1.4
p>d write 1.4
f>q msg 0.6
q>w msg 0.6
w>d write 0.4
12
f #g grows by itself
p #g protects the database
w #g no time limit
c<>f req 2
f>p write 1.4
p>d write 1.4
f>q msg 0.6
q>w msg 0.6
w>d write 0.4
`,
  notes: {
    c: 'People who buy posters. Some days there are few, and on others thousands.',
    o: 'A computer that Chiara owns. She does all the work, and it has only one size.',
    h: 'A program that cuts a large computer into slices and keeps them apart.',
    v: 'A slice of a large computer. It acts like a full computer with its own system.',
    n: 'The slice of another customer on the same computer. It cannot see the first one.',
    k: 'The program with all its files in one package. It uses the kernel of the machine.',
    x: 'Another package on the same machine. Both use the same kernel.',
    f: 'Code that runs when an order comes. The cloud starts as many copies as it needs.',
    q: 'Long jobs wait here until a worker has time.',
    w: 'A container that makes videos. It has no limit of 15 minutes.',
    p: 'It keeps some lines to the database open and lends them to the functions.',
    d: 'The database with all orders. It can hold only 200 lines at the same time.',
  },
  tips: [
    tip('Poster shop', 'Clarify', 'Ask how the traffic looks over a week, not only the average.', 'Where should we run our new program?', 'I\'d ask for the traffic over a week, how long one request takes and who is on call. A number for the average hides the peaks. I\'d start with the simplest one and measure for a month.', 'On Kubernetes, like everyone.', 'The shape of the traffic decides.'),
    tip('Own machine', 'Trade-off', 'Add the work hours to the price of the machine.', 'When does an own machine make sense?', 'I\'d say with even load, special hardware or strict rules for data. The machine is cheap, the care is not. I\'d count the hours for updates and repairs of one year before I decide.', 'Never, the cloud is always cheaper.', 'Sees people as part of the cost.'),
    tip('Virtual', 'Whiteboard', 'Draw one large box, cut it, and write “own system” in each slice.', 'What is a virtual machine?', 'I\'d say a slice of a large computer that acts like a full one, with its own operating system. The wall is thick, but I must update the system. I\'d check who does that before I choose it.', 'A program that runs in the cloud.', 'Clear about the wall and about the duty.'),
    tip('Container', 'Trap', 'Do not say “a small VM”. Say “a process in its own room”.', 'What is the difference between a container and a VM?', 'I\'d say a container shares the kernel of its machine, a VM has its own. So a container is small and quick, with a thinner wall. I\'d show it: a process list on the host shows the container\'s programs.', 'A container is a light VM.', 'One precise word, the kernel, shows that you know.'),
    tip('The wall', 'Trade-off', 'Ask who the neighbour is: a colleague or a stranger.', 'Would you run code of strangers in containers?', 'I\'d not trust a shared kernel alone for strangers. I\'d put each in a small VM, which costs a bit of start time and memory. For our own services, containers are fine. I\'d have the setup tested by a security team.', 'Yes, containers are isolated.', 'Fits the wall to the risk.'),
    tip('Function', 'Whiteboard', 'Say what goes away: size, number of copies, updates.', 'What does serverless mean?', 'I\'d say that I give only code, and the cloud decides where and how often it runs. There are still servers. I lose some control, such as run time and local files. I\'d test with a sudden peak.', 'There are no servers.', 'Knows what you give away and what you lose.'),
    tip('Cold start', 'Debug', 'Compare the time of the first call with the second.', 'Some calls take a second longer than others. Why?', 'I\'d look if they are the first after a pause: a cold start. Less code helps, or some warm copies that cost money all day. I\'d measure how many customers really feel it before I pay.', 'The cloud is slow today.', 'Looks at the pattern and then at the price of the cure.'),
    tip('Price', 'Scale', 'Do the sum for a million calls, then for a billion.', 'Is serverless cheaper?', 'I\'d calculate: a million short calls cost about 2 dollars, a billion about 1,870. For even, high load, machines that always run can win. I\'d put our real numbers in and add the hours of work that we save.', 'Yes, you pay only for what you use.', 'A sum in place of a belief.'),
    tip('Too long', 'Trap', 'Know the time limit before you choose.', 'Can we convert videos in a function?', 'I\'d ask how long the longest one takes. Over 15 minutes, this service stops it. A container with a queue has no such limit, but it runs and costs longer. I\'d test with the largest video that we have.', 'Yes, we give it more memory.', 'Checks the limit first and not after the launch.'),
    tip('800 copies', 'Scale', 'Ask what stands behind the function and how much it can take.', 'We moved to functions, and now the database fails on busy days. Why?', 'I\'d count the lines: each copy opens its own, so 800 copies want 800. A pool lends 50 of them, and a limit holds the copies back. Some customers wait a little. I\'d repeat the peak in a test.', 'We need a larger database.', 'The part that grows can crush the part that does not.'),
    tip('Choose', 'Trade-off', 'Ask four things: how long, how often, how even, who gets up?', 'VM, container or function: what do you recommend for a chat program?', 'I\'d take containers, because lines stay open all day and the load is even. Functions are for short work. We must then plan the number of copies. I\'d test how many open lines one container can hold.', 'Functions, because they are modern.', 'A choice with reasons for this one case.'),
    tip('Recap', 'Signal', 'Finish with the ladder: less work at each step, and more limits.', 'Explain the ways to run a program to a new colleague.', 'I\'d draw a ladder: own machine, VM, container, function. With each step I do less and may do less. I\'d start high on the ladder and go down only when a limit hurts, and I\'d write the reason down.', 'They are all the same in the end.', 'One picture that holds all four.'),
  ],
  lens: {
    levels: ['Junior', 'SDE-1', 'SDE-2'],
    ask: 'Compare a virtual machine, a container and a serverless function.',
    twist: 'On a busy day, 800 functions open 800 lines to a small database.',
    answer: 'A VM has its own kernel. A container shares one, so it is small and fast. A function runs only when called. Choose by run time, traffic and work. Protect the database with a pool.',
    avoid: '"Serverless is best, because it scales by itself."',
    sayInstead: '"I\'d use functions for short, uneven work and containers for long or even work. A function has a cold start and a time limit. The database does not grow with it, so I put a pool before it and test a peak of 800 orders."',
    why: 'Compares by need, with a price and a limit for each.',
  },
  start: { after: ['cicd', 'os-processes-threads'], words: [['Kernel', 'the core of an operating system'], ['Container', 'a program packed with all the files that it needs'], ['Cold start', 'the wait while a new copy starts'], ['Pool', 'some open lines that are lent out again and again']] },
  check: ['A program makes reports. Each one runs for 40 minutes, all day long, one after the other. Which place fits best?', 'A container that runs all the time', 'A function for each report', 'A function with a warm copy', 'A new virtual machine for each report', 'The work is long and even. A function would be stopped by its time limit, and a new machine each time only adds waiting.'],
  sources: [['Docker: What is a container?', 'https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/'], ['AWS: Lambda execution environment', 'https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html']],
  scenario: ['The school results are out', 'A school page runs as functions. For most of the year, it is quiet. On the day of the results, 6,000 parents open it in one minute. The functions start, but the small database refuses most of them.', 'What do you change?', 6, 'Put a pool before the database and limit the copies', 10, 'The functions share some open lines. Some parents wait a second, but all get an answer.', 'Keep 6,000 copies warm', 7, 'No cold starts now. But all copies still want their own line to the database.', 'Move the page to one virtual machine', 'It sleeps all year, and on this one day it is too small.', 'What grows by itself can crush what does not. Look at the part behind it.'],
};
