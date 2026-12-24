import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (raidDisks, raidData) => ({ raidDisks, raidData });
export default {
  lesson: {
    title: 'Storage: Disks, RAID & Object Stores',
    summary: 'Keep the files of a small clinic when a disk dies, when a second one dies, and when a person deletes the wrong folder.',
    level: 'intermediate',
    metrics: ['raidDisks', 'raidData'],
    legend: [['write', 'write'], ['req', 'read'], ['msg', 'copy'], ['heavy', 'rebuild'], ['kill', 'lost'], ['poison', 'wrong delete']],
    goals: [
      { text: 'Choose between block, file and object storage', step: 1 },
      { text: 'Compare RAID 0, 10, 5 and 6 by space and safety', step: 4 },
      { text: 'Calculate how long a rebuild takes', step: 6 },
      { text: 'Explain why RAID is not a backup', step: 9 },
    ],
    steps: [
      step('One disk', 'setup', 'All files on one disk',
        ['Rosa looks after the computer of a small clinic in Valparaíso. Patient files, X-ray pictures and the database are all on one server with one disk.', 'Each disk dies one day. Nobody knows the day. If it is tomorrow, the clinic loses ten years of work. Rosa has money for three more disks. What is the best way to use them?'],
        m('0 may fail', 'one copy'), card('What Rosa must protect', ['the database, small changes all day', 'X-ray pictures, large, never changed', 'shared letters and forms', '! one disk holds it all'])),
      step('Three kinds', 'technique', 'Three ways to store data',
        ['<b>Block storage</b> is a raw disk for one server. A database likes it, because it can change a small piece. <b>File storage</b> is a shared folder for many computers.', '<b>Object storage</b> keeps whole files, each under one name, and you reach it over the network. You cannot change a piece in the middle. For pictures, that does not matter, and it is cheap.'],
        m('0 may fail', 'one copy'), table('What goes where?', ['good for', 'at the clinic'], [['Block', 'small changes', 'database'], ['File', 'many computers', 'letters, forms'], ['Object', 'large, never changed', 'X-ray pictures']])),
      step('Stripe', 'problem', 'Four disks, four times the risk',
        ['Rosa could spread each file over four disks. All four work at the same time, so it is fast, and the full 16 TB can be used. This is called <b>RAID 0</b>.', 'But now each file has a piece on each disk. If one of the four dies, all files are broken. With more disks, one of them fails sooner. RAID 0 is good for data that you can make again.'],
        m('0 may fail', 'one copy'), table('RAID 0 with four disks of 4 TB', ['value'], [['Space', 'good:16 TB'], ['Speed', 'good:up to 4×'], ['Disks that may fail', 'bad:0']])),
      step('Mirror', 'solution', 'Two disks with the same data',
        ['A <b>mirror</b> writes each piece to two disks. If one dies, the other goes on, and nobody in the clinic notices. This is RAID 1. With four disks, take two pairs and spread the files over them: RAID 10.', 'It costs half of the space: 8 TB of 16. One disk may fail for sure. A second one may also fail, if it is in the other pair.'],
        m('1 may fail', 'two copies'), table('RAID 10 with four disks', ['value'], [['Space', 'warn:8 TB'], ['Speed of a small write', 'good:fast'], ['Disks that may fail', 'good:1, at best 2']])),
      step('Parity', 'technique', 'Save space with a sum',
        ['Instead of a copy, we can store a sum. Three disks hold 5, 3 and 4. The fourth holds 12. If the disk with the 3 dies, we calculate: 12 − 5 − 4 = 3. This sum is called <b>parity</b>.', 'RAID 5 has one sum and gives 12 TB. RAID 6 has two different sums and gives 8 TB, but any two disks may fail. Real systems use another kind of sum, with the same idea.'],
        m('1 may fail', 'can be calculated'), table('Four disks of 4 TB', ['space', 'may fail'], [['RAID 0', 'good:16 TB', 'bad:0'], ['RAID 10', '8 TB', 'good:1, at best 2'], ['RAID 5', 'good:12 TB', 'warn:1'], ['RAID 6', '8 TB', 'good:any 2']])),
      step('Small write', 'tradeoff', 'The sum makes small writes slow',
        ['Rosa takes RAID 5, for the space. The database changes one small piece. Now the sum is wrong. So the system reads the old piece and the old sum. Then it writes the new piece and the new sum.', 'One small write became four operations. A mirror needs only two. That is why many databases sit on RAID 10, and large files on RAID 5 or 6.'],
        m('1 may fail', 'can be calculated'), bars('Disk operations for one small write', [['RAID 0', 0.25, '1', 'gray'], ['RAID 10', 0.5, '2', 'green'], ['RAID 5', 1, '4', 'amber']])),
      step('Rebuild', 'problem', 'Eleven hours without a net',
        ['On Tuesday, disk 3 dies. Nothing is lost. Rosa puts in a new one. The system reads all other disks and calculates 4 TB again. At 100 MB a second, that takes 40,000 seconds: eleven hours.', 'In these hours, no other disk may fail. But all four were bought on the same day and now work hard. At night, disk 1 dies too. RAID 5 cannot calculate two missing pieces.'],
        m('0 left: second one died', 'lost'), card('The sum', ['4 TB = 4,000,000 MB', '÷ 100 MB a second', '= 40,000 s = 11.1 hours', '! RAID 5: no second failure in that time'])),
      step('Two sums', 'solution', 'RAID 6, a spare and a weekly check',
        ['Rosa builds it again with RAID 6. Now a second disk may die during a rebuild. A <b>spare disk</b> waits in the server, so a rebuild starts at once and not on Monday.', 'Each week, the system reads all disks from start to end. This check is called a <b>scrub</b>. It finds a bad spot early, while the other disks can still repair it.'],
        m('any 2 may fail', 'can be calculated'), table('Disk 3 dies on Friday night', ['RAID 5', 'RAID 6 + spare'], [['Rebuild starts', 'bad:Monday', 'good:at once'], ['Second disk dies', 'bad:all lost', 'good:still fine'], ['Bad spot', 'bad:found too late', 'good:found by the scrub']])),
      step('Flash', 'insight', 'An SSD cannot write over old data',
        ['The new disks are SSDs, without moving parts. They write in small pages, but they can only erase a large block with many pages. So a change goes to a fresh page, and the old one waits.', 'Later, the disk copies the good pages of a block to another place and erases it. So one small write causes more writes inside. A block can be erased only so many times, and then the disk is worn out.'],
        m('any 2 may fail', 'can be calculated'), table('One page changes', ['what the SSD does'], [['1', 'write the new page in a free place'], ['2', 'mark the old page as dead'], ['3', 'later: copy the good pages away'], ['4', 'warn:erase the full block']])),
      step('Wrong folder', 'problem', 'All disks delete it at the same time',
        ['On Thursday, a tired colleague deletes the folder “Patients A–F”. RAID does its work well: it deletes it on all disks, in the same second.', 'No disk is broken. There is nothing to calculate. RAID protects from a dead disk. It does not protect from a wrong hand, a bad program, a thief or a fire. All copies are in the same server and do the same thing.'],
        m('any 2 may fail', 'deleted on all'), table('Does RAID help?', ['RAID', 'backup'], [['A disk dies', 'good:yes, no stop', 'yes, but slow'], ['Wrong delete', 'bad:no', 'good:yes'], ['Fire, theft', 'bad:no', 'good:if in another place']])),
      step('Backup', 'solution', 'Old versions in another place',
        ['Each night, the server sends its changes to an object store in another city. The store keeps the old versions for 30 days, and the server has no right to delete them.', 'Rosa brings back “Patients A–F” from last night. The work of Thursday is lost, but ten years are not. Each month she restores one folder as a test. A backup that nobody has tested is only a hope.'],
        m('any 2 may fail', 'versions, 30 days'), seq('Thursday, 15:00', ['Rosa', 'Server', 'Object store'], ['1>2 blue Wednesday night: changes', '0>2 violet Patients A–F, please', '2>1 green version of Wednesday', '1>0 green all there'])),
      recap([['Fit the storage to the data.', 'Block for the database, file for sharing, object for pictures.'], ['RAID keeps the server running.', 'Count the disks that may fail, and calculate the rebuild.'], ['A backup keeps the past.', 'Old versions, another place, and a test each month.']],
        'In the cloud, the provider handles the disks for you. The wrong delete is still your problem, so keep the backup.', m('any 2 may fail', 'versions, 30 days')),
    ],
  },
  story: `
u p 0,1.2 Clinic
s b 1.5,1.2 blue server Server
a d 3.1,-0.3 database Disk 1
b d 4.5,-0.3 database Disk 2
c d 3.1,1.2 database Disk 3
d d 4.5,1.2 database Disk 4
f b 3.1,-0.3 yellow inbox Shared Folder|file storage
o b 1.5,2.7 green package Object Store|in another city
e d 4.5,2.7 database Spare Disk
links u<>s s<>c
1 +u +s +c
c = The Only Disk
c #r one copy of it all
u<>s write 1
s<>c write 1
2 +f +o
link s<>f s<>o
c = Raw Disk
c #b database
f #b letters, forms
o #b X-ray pictures
s<>c write 1
s<>f write 0.8
s<>o write 0.8
3 -f -o +a +b +d
cut s>f s>o
link s<>a a<>b c<>d
a #r piece 1
b #r piece 2
c #r piece 3
d #r piece 4
u<>s write 1
s<>a write 1.2
s<>c write 1.2
4
a #g pair 1
b #g pair 1
c #g pair 2
d #g pair 2
s<>a write 1
a<>b msg 1
s<>c write 1
c<>d msg 1
5
a #b 5
b #b 3
c #b 4
d #g sum: 12
s<>a write 1
s<>c write 1
c<>d msg 1
6
a #a read, write
d #a read, write
s #a 4 steps for 1 write
u<>s write 0.8
s<>a write 2
s<>c write 2
7
a !!
a #r dies at night
c #a new, 11 hours
s #r cannot calculate
s<>c heavy 1.4
s<>a kill 0.8
8 +e
link d<>e
d #g two sums now
e #g starts at once
s #g reads all each week
s<>a req 1
s<>c write 1
d<>e msg 1
9
a = SSD 1
b = SSD 2
c = SSD 3
d = SSD 4
c #a erases full blocks
s #b one small write
s<>c write 1.2
s<>a write 1
10
a #r deleted
b #r deleted
c #r deleted
d #r deleted
u<>s poison 1
s<>a poison 1
s<>c poison 1
11 +o
link s<>o
o #g versions, 30 days
s #g gets the folder back
s<>o msg 1.4
s<>a write 0.6
s<>c write 0.6
12
o #g keeps the past
e #g ready for a failure
s #g keeps running
u<>s write 1
s<>a write 1
s<>c write 1
s<>o msg 0.8
`,
  notes: {
    u: 'The people of the clinic. They read and write files all day.',
    s: 'The server. It spreads the data over the disks and calculates the sums.',
    a: 'One of four disks. The other disks can replace it, if the RAID type allows it.',
    b: 'One of four disks. In a mirror, it holds the same data as disk 1.',
    c: 'One of four disks. In the story, this one dies first.',
    d: 'One of four disks. In the picture it holds the sum. In real systems, the sums are spread over all disks.',
    e: 'An empty disk that waits. When one dies, the rebuild starts here without a person.',
    f: 'A folder that many computers can open at the same time.',
    o: 'It keeps whole files by name, with old versions. The server may add files but not delete them.',
  },
  tips: [
    tip('One disk', 'Clarify', 'Ask two questions: how much may be lost, and how long may it stand still?', 'A small clinic asks you for safe storage. What do you ask?', 'I\'d ask how much work they may lose and how long they may stop. RAID answers the second, a backup the first. I\'d also ask who can delete files. Then I\'d test one restore with them.', 'I buy a better disk.', 'Two different needs, two different tools.'),
    tip('Three kinds', 'Whiteboard', 'Match by the change: small piece, shared file, whole object.', 'When do you use block, file or object storage?', 'I\'d put a database on block, a shared folder on file, and pictures on object storage. Objects are cheap but slower for each access and can\'t change in part. I\'d measure with real file sizes.', 'Object storage for all, because it is cheap.', 'The way data changes decides the place.'),
    tip('Stripe', 'Trap', 'Say the 0 in RAID 0: zero disks may fail.', 'Is RAID 0 a good idea for a database?', 'I\'d say no, because one dead disk of four breaks all. It suits a cache or temporary files that I can make again. I\'d write that down, so nobody stores real data there later.', 'Yes, it is the fastest.', 'Sees the risk that grows with each disk.'),
    tip('Mirror', 'Design', 'Say “one for sure, two with luck”.', 'How many disks may fail in RAID 10 with four disks?', 'I\'d say one for sure. A second one only if it is in the other pair. It costs half of the space, but the rebuild is a simple copy. I\'d pull one disk in a test and watch the speed.', 'Two, because half of the disks are copies.', 'Exact about luck and guarantee.'),
    tip('Parity', 'Whiteboard', 'Show it with small numbers: 5, 3, 4 and the sum 12.', 'How can one extra disk protect three others?', 'I\'d store a sum. If one value is missing, I calculate it from the others. With two missing, one sum is not enough, so RAID 6 has two. I\'d show it with small numbers and then name the space.', 'It holds a compressed copy of all.', 'An example that anyone can check.'),
    tip('Small write', 'Trade-off', 'Count: read two, write two.', 'Why do many databases avoid RAID 5?', 'I\'d count four operations for one small change: read the old data and sum, write both new. RAID 10 needs two. A cache in the controller can hide some of it, so I\'d measure with real writes.', 'Because RAID 5 is old.', 'A count is a better reason than a rule.'),
    tip('Rebuild', 'Scale', 'Divide the disk size by the speed. The result is hours, not minutes.', 'How long is a RAID 5 with 4 TB disks at risk after one failure?', 'I\'d divide 4 TB by 100 MB a second: about 11 hours, and longer when users work. Disks of the same age tend to fail close together. I\'d take RAID 6 and test a rebuild under load.', 'A few minutes, the disks are fast.', 'Turns a feeling of safety into a number.'),
    tip('Two sums', 'Design', 'Name three things: second sum, spare disk, weekly read.', 'How do you make the time after a disk failure safer?', 'I\'d use RAID 6, so a second failure is fine, and a spare that starts at once. A weekly scrub finds bad spots early. It costs space and some load at night. I\'d alert if a scrub finds errors.', 'I check the lights on the server each week.', 'Removes the weekend from the risk.'),
    tip('Flash', 'Scale', 'Say: small writes, large erases.', 'Why can a small write cost an SSD much more?', 'I\'d say it writes pages but erases large blocks, so it must copy good pages first. A nearly full disk suffers most. I\'d leave free space and watch the wear value that the disk reports.', 'SSDs have no moving parts, so they do not wear.', 'Knows the inside of the disk well enough to plan.'),
    tip('Wrong folder', 'Trap', 'Ask: does the copy follow each command? Then it is no backup.', 'We have RAID 6. Do we still need a backup?', 'I\'d say yes. RAID follows each command, also a wrong delete. It only covers dead disks. A backup in another place covers people, programs and fire. I\'d prove it with one deleted test folder.', 'No, two disks may fail.', 'The most important sentence of this topic.'),
    tip('Backup', 'Verify', 'Ask for the date of the last restore test.', 'What makes a backup good?', 'I\'d want old versions, another place, and no right to delete from the server. It costs storage each month. The only proof is a restore, so I\'d bring back one folder each month and compare it.', 'It runs each night without an error.', 'A green job is no proof, a restored file is.'),
    tip('Recap', 'Signal', 'Finish with two sentences: RAID keeps us open, backup keeps the past.', 'Summarize how you protect the data of a small company.', 'I\'d put each kind of data on fitting storage, use RAID 6 or 10 with a spare, and send versions to another place. It costs half of the disk space. My first test is a restore, not a pulled disk.', 'RAID 5 and good disks.', 'Covers both the machine and the person.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'SRE'],
    ask: 'Compare RAID 0, 10, 5 and 6. Which one do you choose, and why?',
    twist: 'All disks are healthy, but a person deleted the wrong folder.',
    answer: 'RAID 0 has no safety, 10 is fast and costs half, 5 allows one failure, 6 any two. A rebuild takes hours. RAID is no backup, so keep versions in another place.',
    avoid: '"We have RAID, so the data is safe."',
    sayInstead: '"I\'d take RAID 10 for the database and RAID 6 for large files. A rebuild of 4 TB takes about 11 hours. A wrong delete goes to all disks, so I also keep versions elsewhere. That costs storage. I\'d test a restore each month."',
    why: 'Counts failures and hours, and keeps RAID and backup apart.',
  },
  start: { after: ['os-filesystems-io', 'hardware-numbers'], words: [['RAID', 'several disks that work together as one'], ['Mirror', 'two disks with the same data'], ['Parity', 'a stored sum that can replace a lost part'], ['Rebuild', 'to fill a new disk from the other ones']] },
  check: ['A server has RAID 6 with four healthy disks. A program with a fault writes nonsense over all invoices. What helps?', 'A backup from before the fault', 'The second parity sum of RAID 6', 'A rebuild on the spare disk', 'A scrub of all four disks', 'RAID stored the nonsense correctly on all disks. Only an older version has the good invoices.'],
  sources: [['Linux manual: md, the RAID driver', 'https://man7.org/linux/man-pages/man4/md.4.html'], ['OSTEP: Operating Systems, RAID and SSDs', 'https://pages.cs.wisc.edu/~remzi/OSTEP/']],
  scenario: ['The film studio on Monday', 'A studio has five disks in RAID 5. On Friday night, one dies. Nobody sees it. On Sunday, a second one dies. On Monday, all films are gone.', 'What do you change?', 6, 'Two sums, a spare disk and an alarm', 8, 'The rebuild starts on Friday night. Even a second failure is fine.', 'A backup in another place each night', 11, 'The films come back, but the studio stands still for a day or more.', 'Larger and faster disks in RAID 5', 'A larger disk takes longer to rebuild. The risk grows.', 'After the first failure, time is the danger. Start at once, and have a second sum.'],
};
