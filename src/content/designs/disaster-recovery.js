import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (drTime, drData) => ({ drTime, drData });
export default {
  lesson: {
    title: 'Disaster Recovery: RTO, RPO & Failover',
    summary: 'The server room of a ferry company is under water. Decide how fast it must be back and how much data may be lost.',
    level: 'intermediate',
    metrics: ['drTime', 'drData'],
    legend: [['req', 'booking'], ['write', 'saved'], ['msg', 'copy'], ['heavy', 'restore'], ['kill', 'lost'], ['poison', 'write in the wrong place']],
    goals: [
      { text: 'Explain RTO and RPO with one time line', step: 1 },
      { text: 'Calculate the loss of a nightly backup', step: 2 },
      { text: 'Test if a backup is worth anything', step: 4 },
      { text: 'Choose between four kinds of standby', step: 5 },
      { text: 'Avoid two main servers at the same time', step: 8 },
    ],
    steps: [
      step('Flood', 'setup', 'The server room is under water',
        ['Ibrahim looks after the booking system of a ferry company in Zanzibar. At 17:00, heavy rain floods the server room. All servers are dead. They will not come back this week.', 'The next ferry leaves at 18:30 with 400 people. The staff has no list. Ibrahim cannot stop the rain. But long before this day, he could decide what happens in the next hour.'],
        m('—', '—'), card('17:00', ['all servers: dead', 'bookings of today: ?', 'next ferry: 18:30', '! the decision was made months ago'])),
      step('Two numbers', 'technique', 'How long, and how much?',
        ['Two questions decide the plan. How long may the system be away? This is the <b>RTO</b>, the time to recover. How much data may be lost? This is the <b>RPO</b>. It looks back: from the failure to the last safe copy.', 'The two are not the same. You can be back in five minutes and have lost a full day. The owner answers them, not the technician, because each smaller number costs money.'],
        m('goal: 1 hour', 'goal: 1 minute'), table('On the time line', ['looks', 'the ferry company'], [['RPO', '← back to the last copy', '1 minute'], ['Failure', '17:00', '—'], ['RTO', 'forward to “it works” →', '1 hour']])),
      step('Nightly copy', 'problem', 'Fifteen hours are gone',
        ['Today the company makes one backup each night at 02:00. The failure is at 17:00. So the last copy is 15 hours old. All bookings of today are lost.', 'And the restore takes time. 600 GB at 100 MB a second are 6,000 seconds, or 100 minutes. Before that, somebody must find a server and set it up. The ferry has left by then.'],
        m('100 min and more', '15 hours lost'), card('The sum', ['02:00 to 17:00 = 15 hours lost', '600 GB = 600,000 MB', '÷ 100 MB a second = 6,000 s', '= 100 minutes, without the setup'])),
      step('Empty backup', 'problem', 'The backup file is empty',
        ['Ibrahim opens the backup of last night. It has 0 bytes. A password was changed three weeks ago. Since then, the job starts, fails and writes an empty file. Nobody looked.', 'This happens to good teams too. In 2017, GitLab lost about 6 hours of data. After a wrong delete, several of their backup methods turned out not to work.'],
        m('unknown', '3 weeks lost'), table('The last backups', ['size', 'usable?'], [['3 weeks ago', '598 GB', 'good:yes'], ['Last week', 'bad:0', 'bad:no'], ['Last night', 'bad:0', 'bad:no']])),
      step('Restore test', 'solution', 'Only a restore is a proof',
        ['Now a job restores the newest backup on a spare server each week. Then it counts. How many bookings are there? How old is the newest one? If a number is wrong, Ibrahim gets a message.', 'The same job measures the time. So the 100 minutes are not a hope but a result of last Sunday. And one copy is in another city, because water does not stop at the door of the backup room.'],
        m('100 min, measured', '15 hours lost'), table('The test of last Sunday', ['result'], [['File size', 'good:601 GB'], ['Bookings', 'good:2,310,402'], ['Newest booking', 'good:01:59'], ['Time', 'warn:100 minutes']])),
      step('Four ways', 'tradeoff', 'Pay more, wait less',
        ['A backup alone is cheap and slow. There are three more ways. <b>Pilot light</b>: a copy of the database runs in another city, all other servers are off. <b>Warm standby</b>: a small but complete system runs there.', '<b>Active-active</b>: both cities serve customers all the time. Each way costs more than the one before. The ferry company needs one hour, so a pilot light is enough.'],
        m('choose by the goal', 'choose by the goal'), table('Four ways (rough values)', ['back in', 'cost'], [['Backup only', 'bad:hours', 'good:low'], ['Pilot light', 'warn:some 10 minutes', 'warn:some'], ['Warm standby', 'good:minutes', 'warn:more'], ['Active-active', 'good:seconds', 'bad:about double']])),
      step('Live copy', 'solution', 'A second database in another city',
        ['The main database now sends each change at once to a copy in Dar es Salaam. The copy is some 2 seconds behind. If the main one dies, these 2 seconds are lost. With 5 bookings a second at the busiest time, that is 10 bookings.', 'The main one could also wait until the copy has each booking. Then nothing is lost, but each booking is slower. And if the line breaks, all bookings stop.'],
        m('some 10 minutes', '2 seconds lost'), bars('What is lost at 17:00', [['Nightly backup', 1, '15 hours', 'red'], ['Live copy', 0.01, '2 seconds', 'green']])),
      step('Not a backup', 'insight', 'The copy also copies the mistake',
        ['On another day, a program deletes all bookings of March. Two seconds later, they are gone in Dar es Salaam too. The copy did its work.', 'So the company needs both. The live copy helps when a machine or a building dies. The backup with old versions helps when a person or a program destroys data. One cannot replace the other.'],
        m('some 10 minutes', '2 seconds lost'), table('What helps?', ['live copy', 'old backups'], [['Flood, fire', 'good:yes', 'yes, but slow'], ['Wrong delete', 'bad:no, copied', 'good:yes'], ['Blackmail program', 'bad:no, copied', 'good:if it cannot reach them']])),
      step('Two mains', 'problem', 'Suddenly there are two main servers',
        ['One day, only the cable between the two cities breaks. Dar es Salaam hears nothing and thinks: the main one is dead. It takes over. But in Zanzibar, all is well, and the ticket office still sells.', 'Now both write. Seat 12 is sold two times. This is called <b>split brain</b>. In 2018, a break of 43 seconds led to writes on two sides at GitHub. The repair took them 24 hours.'],
        m('some 10 minutes', 'two truths'), seq('Only the cable is broken', ['Zanzibar', 'Dar es Salaam', 'Ticket office'], ['0>1~ red no signal', '2>0 red sell seat 12', '2>1 red sell seat 12'])),
      step('One decides', 'solution', 'A third place decides, the old one stops',
        ['A small <b>witness</b> in a third city helps to decide. Who can still talk to the witness has two votes of three and may be the main one. The other side must stop. With two cities alone, nobody can know who is cut off.', 'Then the order counts. First stop the old one for sure, then start the new one. If the old one comes back, it may not write. It must first become a copy.'],
        m('some 10 minutes', '2 seconds lost'), card('The change-over, step by step', ['1. two of three agree: Zanzibar is away', '2. lock the old one, no more writes', '3. make the copy the main one', '4. start the servers, move the address'])),
      step('Practice', 'technique', 'Practise it on a calm day',
        ['The first try takes 3 hours. A password is missing, one address is wrong, and only Ibrahim knows the steps. Better today than in the rain.', 'Now the steps are on paper, and a script does most of them. Twice a year, the team moves the system to Dar es Salaam on a quiet morning. A colleague does it, and Ibrahim only watches. The last time it took 25 minutes.'],
        m('25 min, measured', '2 seconds lost'), table('Three practice days', ['time', 'problem'], [['March', 'bad:3 hours', 'missing password'], ['September', 'warn:55 min', 'old address'], ['March', 'good:25 min', 'good:none']])),
      recap([['Decide two numbers first.', 'RTO: how long may it be away? RPO: how much may be lost?'], ['Live copy and old backups.', 'One for a dead building, the other for a wrong delete.'], ['One main server, and practice.', 'A third place decides, the old one is stopped, and the team does it twice a year.']],
        'Use this for each system that people need. For a small hobby page, a tested backup is enough.', m('25 min, measured', '2 seconds lost')),
    ],
  },
  story: `
o p 0,1.2 Ticket Office
s b 1.5,0.2 blue server Zanzibar|servers
d d 3,0.2 database Main Database
b d 4.5,-0.4 package Night Backup
t b 1.5,2.4 green server Dar es Salaam|servers, off
c d 3,2.4 database Live Copy
v b 4.6,1.3 orange clipboard Restore Test|each week
w b 4.6,1.3 purple scale Witness|third city
links o<>s s<>d
1 +o +s +d
s !!
d !!
o #r no list for 18:30
s #r under water
o<>s kill 1
2
o #b back in 1 hour?
d #b lose 1 minute?
o<>s req 1
s<>d write 1
3 +b
link d>b
s !!
d !!
b #a from 02:00
o #r 15 hours are lost
b #a 100 minutes to load
o<>s kill 0.6
4
b #r 0 bytes, 3 weeks
b !
o #b all looks fine
o<>s req 1
s<>d write 1
d>b msg 0.4
5 +v
link b>v
v #g 2,310,402 bookings
b #g 601 GB
o<>s req 1
s<>d write 1
d>b msg 0.6
b>v heavy 1
6 -v
cut b>v
b #a hours
o #b which way?
s #b two places cost more
o<>s req 1
s<>d write 1
d>b msg 0.6
7 +c +t
link d>c t<>c
c #g 2 s behind
t #b off, ready to start
o<>s req 1
s<>d write 1
d>c msg 1.4
d>b msg 0.4
8
d #r March is deleted
c #r deleted too
b #g still has March
s<>d write 0.6
d>c msg 1.4
d>b msg 0.3
9 -b
cut d>b d>c
link o<>t d..c
d #r sells seat 12
c #r sells seat 12
o #r two answers
o<>s poison 1
o<>t poison 1
s<>d write 1
t<>c write 1
d..c kill 0.8
10 +w
cut d>c
link w>d w<>c
w #g 2 of 3 votes
s #a locked, no writes
c #g new main database
s !!
o<>t req 1
t<>c write 1
w<>c msg 1
11
t = Dar es Salaam|servers, on
t #g 25 minutes
o #g all bookings here
s #b calm day
o<>t req 1.4
t<>c write 1.4
w<>c msg 0.6
12 +b
cut w>d
link d>c d>b
d #g one main database
c #g 2 s behind
b #g old versions
w #g decides
o<>s req 1.4
s<>d write 1.4
d>c msg 1
d>b msg 0.4
w<>c msg 0.4
`,
  notes: {
    o: 'The people who sell tickets and need the list of passengers.',
    s: 'The servers of the main place. They are close to the sea.',
    d: 'The database that takes all bookings. Only one database may do this at a time.',
    b: 'A copy of all data from 02:00. It keeps old versions and is stored in another city.',
    t: 'Servers in a second city. They are off until they are needed, so they cost little.',
    c: 'It gets each change from the main database, about 2 seconds later.',
    v: 'A job that loads the newest backup on a spare server and counts the bookings.',
    w: 'A small server in a third city. Its vote decides which side may write.',
  },
  tips: [
    tip('Flood', 'Clarify', 'Ask what the business loses in the first hour.', 'Our data centre may fail. What do you ask first?', 'I\'d ask what must work in the first hour and what can wait a day. A ferry needs its passenger list, not its reports. A plan for all at once costs too much. I\'d check the list with the staff.', 'Which cloud do we use?', 'Starts from people and not from machines.'),
    tip('Two numbers', 'Whiteboard', 'Draw a line with the failure in the middle: RPO to the left, RTO to the right.', 'What is the difference between RTO and RPO?', 'I\'d draw a time line. RPO looks back: how much data is lost. RTO looks forward: how long until it works. Smaller numbers cost more, so the owner decides. I\'d measure both in a test.', 'Both say how long the system is down.', 'One drawing ends the usual mix-up.'),
    tip('Nightly copy', 'Scale', 'Do two sums: hours since the backup, and size divided by speed.', 'We make a backup each night. What do we lose at 17:00?', 'I\'d say 15 hours of data if it ran at 02:00, and 100 minutes to load 600 GB. Server setup comes on top. I\'d time a real restore, because the disk is often slower than hoped.', 'Nothing, we have a backup.', 'Turns a feeling of safety into two numbers.'),
    tip('Empty backup', 'Debug', 'Ask for the size of the last file, not for the colour of the job.', 'The backup job has been green for a year. Is that enough?', 'I\'d say no. A job can finish and write an empty file. I\'d look at size, age and content, and alert when the size drops. The true test is a restore, so I\'d do one this week.', 'Yes, green means that it works.', 'Does not trust a sign that nobody has tested.'),
    tip('Restore test', 'Verify', 'Say when the last restore was and how long it took.', 'How do you know that a backup works?', 'I\'d restore it each week on a spare server and count the rows and the newest date. That costs some machine time. It also gives me the real time to recover, which I\'d compare with the goal.', 'I open the file and look at it.', 'The only proof is a system that runs from it.'),
    tip('Four ways', 'Trade-off', 'Put the four in a row, from cheap and slow to dear and fast.', 'Which kind of standby do you choose?', 'I\'d take the cheapest one that meets the goal. For one hour, a pilot light is enough. Active-active is fast, but each write in two places brings conflicts. I\'d check the choice with a timed test.', 'Active-active, because it is the best.', 'Pays for the goal and not for pride.'),
    tip('Live copy', 'Trade-off', 'Multiply the delay by the writes for each second.', 'Should the copy be written before the customer gets an answer?', 'I\'d compare: with 2 seconds of delay and 5 bookings a second, we risk 10. To wait loses none but slows each booking, and a broken line stops sales. I\'d ask the owner and measure the delay.', 'Yes, always, data must be safe.', 'Shows both prices and lets the owner choose.'),
    tip('Not a backup', 'Trap', 'Say it in one sentence: a copy follows, a backup remembers.', 'We have a live copy in another region. Do we need backups?', 'I\'d say yes. A wrong delete reaches the copy in 2 seconds. Only old versions help, and the main system must have no right to delete them. I\'d test with one table that we drop on purpose.', 'No, we have the data two times.', 'Separates two dangers that look alike.'),
    tip('Two mains', 'Trap', 'Ask: how do you know that the other side is dead and not only silent?', 'The standby hears nothing from the main server. Should it take over?', 'I\'d say not alone, as perhaps only the cable is broken. Then both would write, and the repair takes days. I\'d need a third opinion. In a test, I\'d cut just the cable between them.', 'Yes, as fast as possible.', 'Knows that a fast take-over can do more harm.'),
    tip('One decides', 'Design', 'Say the order: agree, lock the old one, then start the new one.', 'How do you make sure that only one side writes?', 'I\'d put a small witness in a third place, so one side has two votes of three. The old side is locked before the new one starts. That costs some minutes. I\'d test what happens when the old one returns.', 'The faster one wins.', 'First stop the old one, then start the new one.'),
    tip('Practice', 'Verify', 'Ask who does it when the expert is on holiday.', 'How do you know that your plan works?', 'I\'d do it for real twice a year, on a calm morning, with a person who did not write the plan. It is some risk, so we tell users before. I\'d write down the time and each surprise.', 'The plan is in our wiki.', 'A plan that was never tried is a guess.'),
    tip('Recap', 'Signal', 'Finish with your last measured time. A number is better than a promise.', 'Tell me your disaster plan in one minute.', 'I\'d name the two goals, the live copy for a lost building, old backups for a wrong delete, and a witness. It costs a second place. Then I\'d give the time of our last practice: 25 minutes.', 'Our cloud provider handles that.', 'Goals, means and a proof.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'SRE'],
    ask: 'Your main data centre is gone. How do you recover, and what do you lose?',
    twist: 'Only the cable between the two places is broken, and both sides think that they are the main one.',
    answer: 'Agree on RTO and RPO first. Keep a live copy in another city and old backups that nobody can delete. A third place decides who is the main one. Test the restore and the change-over.',
    avoid: '"We have a replica in another region, so we are safe."',
    sayInstead: '"I\'d ask how long and how much, then take the cheapest standby that fits. A live copy loses some seconds and also copies a wrong delete, so I keep versions. A witness stops two mains. I\'d practise it twice a year."',
    why: 'Joins business goals, failure cases and proof.',
  },
  start: { after: ['redundancy', 'replication'], words: [['RTO', 'the longest time that the system may be away'], ['RPO', 'the most data that may be lost, as a time'], ['Standby', 'a second system that waits'], ['Failover', 'to move the work to the second system']] },
  check: ['A shop makes a backup at midnight. At noon the database is destroyed. At 14:00 the shop runs again. What are the real numbers?', '12 hours of data lost, 2 hours away', '2 hours of data lost, 12 hours away', '14 hours of data lost, 2 hours away', 'No data lost, 14 hours away', 'From midnight to noon are 12 hours of lost data. From noon to 14:00 the shop was away for 2 hours.'],
  sources: [['AWS: Disaster recovery options in the cloud', 'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html'], ['GitLab: Postmortem of the database outage of January 31', 'https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/']],
  scenario: ['The dentist and the wrong button', 'A group of dentists has a live copy of its database in a second city. A new colleague deletes all appointments of next week. In the copy, they are gone too.', 'What helps?', 8, 'Backups with old versions', 5, 'The version from last night still has the appointments. A test has shown that a restore works.', 'A second live copy in a third city', 7, 'The delete reaches this copy too, two seconds later.', 'A faster line to the second city', 'The wrong delete arrives even sooner.', 'A copy follows each change. Only an old version remembers.'],
};
