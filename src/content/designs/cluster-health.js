import { card, recap, seq, step, table, tip } from './helpers.js';

const m = (healthFind, healthTwice) => ({ healthFind, healthTwice });
export default {
  lesson: {
    title: 'Design a Cluster Health Monitor',
    summary: 'Find out which of 100 machines is dead, move its work, and stay safe when the “dead” machine wakes up.',
    level: 'advanced',
    metrics: ['healthFind', 'healthTwice'],
    legend: [['ping', 'heartbeat'], ['req', 'question to a machine'], ['msg', 'work or order'], ['push', 'alarm to a person'], ['write', 'write a file'], ['kill', 'no answer or refused'], ['poison', 'write by an old owner']],
    goals: [
      { text: 'Use heartbeats to notice a silent machine', step: 2 },
      { text: 'Explain why silent does not mean dead', step: 3 },
      { text: 'Calculate the time until the work moves', step: 6 },
      { text: 'Stop a returned machine from doing damage', step: 8 },
      { text: 'Watch the monitor itself', step: 10 },
    ],
    steps: [
      step('One silent', 'setup', '100 machines, one is silent',
        ['Sam runs 100 machines for a small film studio. They calculate the pictures of a film, piece by piece. The film must be ready at 9 in the morning.', 'At 2 in the morning, Machine 3 stops. It had one piece of the film. Who notices? Who gives the piece to another machine? And how sure can we be that Machine 3 is dead?'],
        m('—', '—'), card('What the monitor must do', ['notice a machine that stopped', 'move its work to another one', 'do not move work without need', '! never let two machines write one file'])),
      step('No check', 'problem', 'Nobody looks, and the film waits',
        ['The planner gave the piece to Machine 3 and waits for the file. It has no other news. Machine 3 cannot say “I am dead”.', 'At 8 o’clock, Sam sees that one piece is missing. The other 99 machines have been idle for hours. One hour is not enough to do it again.'],
        m('6 hours', 'no'), table('What the planner knows', ['truth', 'planner'], [['Machine 1', 'done', 'good:done'], ['Machine 2', 'done', 'good:done'], ['Machine 3', 'bad:dead', 'warn:still working']])),
      step('Heartbeat', 'solution', 'Each machine says “I am here”',
        ['Each machine sends a short message to a health center every 10 seconds. This is a <b>heartbeat</b>. The center saves the time of the last one.', 'A machine that works well is boring: a message, and another one. When the messages stop, the center has a sign. A dead machine tells us by its silence.'],
        m('under a minute', 'no'), table('Last heartbeat at 02:00:40', ['time', 'silent for'], [['Machine 1', '02:00:38', 'good:2 s'], ['Machine 2', '02:00:33', 'good:7 s'], ['Machine 3', '01:59:50', 'bad:50 s']])),
      step('Three causes', 'insight', 'Silent does not mean dead',
        ['The center hears nothing from Machine 3. Perhaps it has no power. Perhaps it is very busy and slow. Or perhaps it works well, and only the network cable is broken.', 'From outside, all three look the same. No message can tell them apart, because the message does not arrive. So the center may only say “not heard”, never “dead”.'],
        m('under a minute', 'possible'), table('Why is Machine 3 silent?', ['heard', 'still working?'], [['No power', 'bad:no', 'no'], ['Very slow', 'bad:no', 'warn:yes'], ['Cable broken', 'bad:no', 'warn:yes']])),
      step('Time limit', 'tradeoff', 'How long do you wait?',
        ['The time limit decides how fast and how sure we are. After 5 seconds, a short pause already looks like a failure. After 10 minutes, a dead machine holds its work for 10 minutes.', 'Ask what a mistake costs. Here a piece takes one hour, so moving it without need is expensive. Sam can wait some minutes.'],
        m('a few minutes', 'possible'), table('Choose the limit', ['finds it', 'false alarms'], [['5 s', 'good:very fast', 'bad:many'], ['50 s', 'good:fast', 'warn:some'], ['10 min', 'bad:slow', 'good:few']]),
        ['tip', 'A smarter detector learns the normal gap between heartbeats. It gives a level of doubt, not yes or no.']),
      step('Ask others', 'technique', 'Ask the neighbours first',
        ['If only the cable between the center and Machine 3 is bad, another machine can still reach it. So the center asks Machine 2: “Can you reach Machine 3?”', 'If Machine 2 gets an answer, Machine 3 lives, and only one path is broken. If nobody reaches it, the center marks it as <b>suspected</b>. It can still answer and clear its name.'],
        m('a few minutes', 'rare'), seq('A second path', ['Center', 'Machine 2', 'Machine 3'], ['0>2~ red are you there?', '0>1 blue can you reach 3?', '1>2 blue are you there?', '2>1 green yes', '1>0 green it lives']),
        ['insight', 'The SWIM method works like this. Each member asks a few others before it blames one.']),
      step('Two stages', 'solution', 'First “unknown”, then move the work',
        ['Do not jump from silence to action. After 50 seconds, the state becomes “unknown”. The machine gets no new work, but it keeps its piece.', 'Only after 5 more minutes does the planner give the piece to Machine 2. Most short faults are over by then. Kubernetes, which runs programs on many machines, uses these two times by default.'],
        m('350 s until the move', 'rare'), card('The sum', ['last heartbeat: 0 s', 'silent for 50 s: unknown', '+ 300 s: move the work', '= 350 s = 5 min 50 s', '# in the worst case, to the first move'])),
      step('It wakes up', 'problem', 'The “dead” machine comes back',
        ['Machine 3 was not dead. It was frozen for six minutes. It wakes up and knows nothing about the move. It finishes its piece and writes the file.', 'Machine 2 writes the same file at the same time. The picture is half from one and half from the other. The film has a broken scene, and no alarm rang.'],
        m('350 s until the move', 'yes: two writers'), seq('Two owners', ['Machine 3', 'Planner', 'Machine 2', 'File'], ['0>0 gray frozen', '1>2 blue piece 7 is yours', '2>3 green write', '0>3 red write'])),
      step('Number', 'solution', 'The file store refuses the old owner',
        ['Each time the planner gives out a piece, it adds a number that only goes up. Machine 3 got piece 7 with number 33. Machine 2 got it with 34. This is a <b>fencing token</b>.', 'The file store remembers the highest number that it saw. When Machine 3 writes with 33, the store refuses. Machine 3 then asks for its new list of work.'],
        m('350 s until the move', 'no'), table('Piece 7 at the file store', ['number', 'result'], [['Machine 2', '34', 'good:saved'], ['Machine 3', '33', 'bad:refused']]),
        ['warn', 'The store must check the number. If only the machines check it, a frozen one still writes.']),
      step('Many silent', 'problem', '60 machines are silent at once',
        ['A network switch fails. In one second, 60 of 100 machines are silent. Did 60 machines die together? Hardly. The common part broke.', 'If the planner now moves the work of 60 machines to 40, those 40 drown. So there is a brake. If more than half of a group is silent, move slowly or stop, and call Sam.'],
        m('a person decides', 'no'), table('How many are silent?', ['likely cause', 'action'], [['1 of 100', 'machine', 'good:move its work'], ['60 of 100', 'warn:network', 'warn:brake, call Sam']]),
        ['insight', 'Kubernetes also slows down when 55% or more of a zone is not healthy.']),
      step('Who watches', 'solution', 'Who watches the monitor?',
        ['The center itself stops. No more alarms come. Sam’s screen shows the last state: all green. Silence from the monitor looks like good news.', 'So the center sends its own signal every minute to an <b>outside watch</b>, in another place. If the signal stops, the outside watch calls Sam. The alarm rings because a message did not come.'],
        m('monitor watched too', 'no'), seq('The signal stops', ['Center', 'Outside watch', 'Sam'], ['0>1 green I am here', '0>1 green I am here', '0>1~ red nothing', '1>2 amber the monitor is silent']),
        ['tip', 'This is called a dead man’s switch. Trains have one: it stops the train when the driver lets go.']),
      recap([['Silent is not dead.', 'Ask others, wait in two stages, and only then move the work.'], ['Number each owner.', 'The store refuses an old number, so a machine that wakes up does no damage.'], ['Watch the group and the monitor.', 'Many silent machines mean a common fault, and an outside watch hears when the monitor stops.']],
        'Use this for a group of machines that share work. For two or three servers behind a load balancer, a simple health check is enough.', m('350 s until the move', 'no')),
    ],
  },
  story: `
a b 0,-0.2 blue server Machine 1
b b 0,1.2 blue server Machine 2
e b 0,2.6 blue server Machine 3
h b 1.8,1.2 orange heartPulse Health Center|last heartbeat of each
j b 3.3,1.2 purple clipboard Planner|gives out the work
f d 3.3,2.7 database File Store
w b 3.3,-0.2 yellow siren Outside Watch|in another place
u p 4.7,0.5 Sam
links j>a j>b j>e
1 +a +b +e +j +u
j #b film ready at 9
e !!
e #r stopped at 2:00
j>a msg 1
j>b msg 1
2
e !!
j #r waits for piece 7
a #b idle
b #b idle
u #r sees it at 8:00
j>e kill 0.6
3 +h
cut j>a j>b j>e
link a>h b>h e>h h>j
e !!
h #a Machine 3: silent 50 s
a>h ping 1
b>h ping 1
h>j msg 0.6
4
e #a power? slow? cable?
h #a only knows: not heard
a>h ping 1
b>h ping 1
e>h kill 0.8
5
h #b waits: 5 s or 10 min?
e #a a short pause
a>h ping 1
b>h ping 1
e>h ping 0.2
6
link h>b b<>e
b #g reaches Machine 3
h #g one path is broken
e #g alive
e>h kill 0.6
h>b req 1
b<>e req 1
a>h ping 1
7
cut h>b b<>e
h #a 50 s: unknown
j #g 350 s: move piece 7
b #b gets piece 7
e !!
a>h ping 1
b>h ping 1
h>j msg 0.8
8 +f -h -w
link j>b b>f e>f
e #r awake, knows nothing
b #b writes piece 7
f #r half and half
f !
j>b msg 0.6
b>f write 1.5
e>f poison 1.5
9
b #g number 34
e #r number 33
f #g refuses 33
b>f write 1.5
e>f kill 1
10 +h -f
cut j>b b>f e>f
a !!
e !!
h #r 60 of 100 are silent
j #a brake: moves slowly
u #a decides
b>h ping 1
h>j msg 0.5
11 +w
link h..w w>u
h !!
h #r stopped
w #g no signal: calls Sam
u #g wakes up
w>u push 1
a>h ping 0.5
b>h ping 0.5
12 +f
link b>f
h #g asks before it blames
j #g numbers each owner
f #g refuses old numbers
w #g hears a silent monitor
a>h ping 1
b>h ping 1
e>h ping 1
h>j msg 0.6
b>f write 0.8
h>w ping 0.4
w>u push 0.2
`,
  notes: {
    a: 'A machine that works well. It sends a heartbeat every 10 seconds.',
    b: 'A machine that helps to check others, and later takes over piece 7.',
    e: 'The machine that is silent. It can be dead, slow, or cut off from the network.',
    h: 'It saves the time of the last heartbeat of each machine. It knows silence, not death.',
    j: 'It gives pieces of the film to machines, and moves a piece with a new, higher number.',
    f: 'The place for the finished pictures. It refuses a write with an old number.',
    w: 'A small service in another place. It calls a person when the health center is silent.',
    u: 'The person who needs the film at 9 in the morning.',
  },
  tips: [
    tip('One silent', 'Clarify', 'Ask what happens after a machine is found dead. That decides how sure you must be.', 'What do you ask before you design health checks for a cluster?', 'I\'d ask what we do with the result: only an alarm, or do we move work? Moving by mistake can cost an hour, so I need more proof. I\'d measure how often machines pause today.', 'I ping all servers and restart the dead ones.', 'The action after detection sets the needed certainty.'),
    tip('No check', 'Story', 'Tell what a planner believes when nobody reports a failure.', 'Why can\'t the machine report its own failure?', 'I\'d say a dead machine can\'t send anything, so the system must notice silence. A timer on each job helps too, but it reacts late for long jobs. I\'d test it by pulling the power cable.', 'The machine sends an error before it stops.', 'Shows why detection must come from outside.'),
    tip('Heartbeat', 'Whiteboard', 'Draw a table: machine, last heartbeat, silent for.', 'How does the center know that 100 machines work?', 'I\'d let each one send a heartbeat every 10 seconds and save only the last time. That is 10 small messages a second. The risk is one center, so I\'d watch it from outside and test that.', 'The center opens a login on each machine.', 'A cheap signal and one saved time per machine.'),
    tip('Three causes', 'Trap', 'Never say “dead” in this part. Say “not heard”.', 'A machine sends no heartbeat. What do you know about it?', 'I\'d know only that I did not hear it. It can be dead, slow, or cut off, and in two of these cases it still works. The risk is two owners of one job, so I\'d test with a cut cable.', 'It is dead, so I start its work elsewhere.', 'This is the central fact of failure detection.'),
    tip('Time limit', 'Trade-off', 'Give two limits and say what each mistake costs.', 'How do you choose the time limit for a heartbeat?', 'I\'d compare two costs: a slow move and a move without need. For jobs of one hour I\'d wait some minutes. I\'d check the gaps between real heartbeats and set the limit well above them.', 'One second, because fast is always better.', 'Connects the number to the price of an error.'),
    tip('Ask others', 'Design', 'Draw the broken line and then the second path through another machine.', 'Only the center can\'t reach a machine. What do you do?', 'I\'d ask a few other machines to try. If one reaches it, only a path is broken. It costs some extra messages, and I\'d verify it by blocking one route and watching that no work moves.', 'If the center can\'t see it, nobody can.', 'Removes many false alarms with little work.'),
    tip('Two stages', 'Design', 'Say the sum: 50 seconds plus 300 seconds is 350 seconds.', 'What happens between silence and the move of the work?', 'I\'d mark the machine unknown after 50 seconds and give it no new work. After 5 more minutes I move its job. The film waits 350 seconds at most, and I\'d measure how many faults end before that.', 'I move the work as soon as one heartbeat is late.', 'A cheap action first, the expensive one later.'),
    tip('It wakes up', 'Trap', 'Ask: what does the old owner do in its first second after a long pause?', 'You moved a job, and the old machine wakes up. What can go wrong?', 'I\'d expect two writers, because the old one never heard of the move. A shorter time limit makes this worse, not better. I\'d reproduce it by freezing a process for six minutes.', 'The old machine sees that it was replaced.', 'Shows the danger that comes from a pause, not a crash.'),
    tip('Number', 'Design', 'Put the check in the store. That is the only place that sees both writers.', 'How do you stop the old owner from writing?', 'I\'d give each new owner a higher number, and the store refuses a lower one. The store must support this check, which is extra work. I\'d test a write with number 33 after 34.', 'The machine checks if it is still the owner before it writes.', 'A check before the write can be old when the write arrives.'),
    tip('Many silent', 'Scale', 'Ask if a common part can explain the silence before you move anything.', '60 of 100 machines are silent at once. What does your system do?', 'I\'d brake, because a switch is more likely than 60 dead machines. Moving all that work would overload the rest. The cost is a slower start if they are really dead, so I\'d call a person and drill it.', 'It moves all the work to the 40 good machines.', 'Stops the repair from causing the bigger outage.'),
    tip('Who watches', 'Verify', 'Say that the outside watch must not share a network or power with the center.', 'The monitor dies. How do you find out?', 'I\'d send a signal each minute to a service in another place, which calls me when it stops. It is one more part to run, so I\'d keep it very simple and stop the monitor once a month to test it.', 'The dashboard would turn red.', 'Knows that a dead monitor looks like good health.'),
    tip('Recap', 'Signal', 'Finish with the sentence “silent is not dead”, then name the freeze test.', 'Summarize your health monitor. What do you test first?', 'I\'d sum it up as heartbeats, two stages, and a number for each owner. The price is a wait of 350 seconds. First I\'d freeze a machine for six minutes and check that its late write is refused.', 'It pings machines and restarts them.', 'Names the hardest case as the first test.'),
  ],
  lens: {
    levels: ['Senior', 'Staff', 'SRE'],
    ask: 'Design a system that finds dead machines in a cluster of thousands.',
    twist: 'A machine that you replaced wakes up and goes on with its work.',
    answer: 'Use heartbeats, ask other machines, and wait in two stages before you move work. Number each owner, so the store refuses the old one. Watch the monitor from outside.',
    avoid: '"No heartbeat for 5 seconds means that the machine is dead."',
    sayInstead: '"I only know that I did not hear it. I\'d ask others, wait, then move the job with a higher number. That costs some minutes. I\'d test it with a machine that freezes and wakes up."',
    why: 'Accepts that detection is a guess and makes a wrong guess harmless.',
  },
  start: { after: ['consensus', 'redundancy'], words: [['Heartbeat', 'a short, regular message that says “I am here”'], ['Time limit', 'how long you wait before silence counts'], ['Suspected', 'silent for some time, but not yet replaced'], ['Fencing token', 'a number that rises with each new owner']] },
  check: ['A machine is silent for 6 minutes, and its job moves. Then it wakes up. What stops it from damaging the result?', 'The store refuses its lower number', 'It sees that it was replaced', 'The time limit was long enough', 'The health center deletes its file', 'The machine does not know about the move. Only the store sees both numbers and can refuse the old one.'],
  sources: [['Kubernetes: Nodes', 'https://kubernetes.io/docs/concepts/architecture/nodes/'], ['Martin Kleppmann: How to do distributed locking', 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html']],
  scenario: ['Robots stop when the radio is weak', 'A warehouse has 80 robots. Each sends a heartbeat every 2 seconds. After 4 seconds of silence, the system gives its parcel to another robot. In one hall the radio is weak, and two robots often go to one shelf.', 'What do you change?', 5, 'Ask nearby robots, and wait longer before you move a parcel', 6, 'A robot that others can reach keeps its parcel. Fewer parcels move without need.', 'Send a heartbeat 4 times each second', 5, 'One lost message matters less. A long radio gap still looks like a dead robot.', 'Give the parcel away after 2 seconds', 'Dead robots are found sooner, but the weak hall causes even more double trips.', 'A silent worker can still work. Check a second path before you replace it.'],
};
