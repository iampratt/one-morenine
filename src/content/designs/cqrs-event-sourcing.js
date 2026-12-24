import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (esWhy, esFresh) => ({ esWhy, esFresh });
export default {
  lesson: {
    title: 'Event Sourcing & CQRS',
    summary: 'Keep each thing that happened, answer “why?”, and build a fast list from it. Also learn when not to do this.',
    level: 'advanced',
    metrics: ['esWhy', 'esFresh'],
    legend: [['write', 'new event'], ['req', 'question'], ['msg', 'event to the list'], ['push', 'email'], ['slow', 'long replay'], ['poison', 'sent again']],
    goals: [
      { text: 'Store events and calculate the state from them', step: 2 },
      { text: 'Build a list for reading from the events', step: 4 },
      { text: 'Show people their own change at once', step: 6 },
      { text: 'Calculate how much a snapshot saves', step: 8 },
      { text: 'Decide when not to use these patterns', step: 10 },
    ],
    steps: [
      step('Tool library', 'setup', 'Why do I owe four pounds?',
        ['Nadia writes the program of a tool library in Manchester. People lend a drill, bring it back, and pay a fine when they are late.', 'A member, Owen, calls: “Your page says that I owe four pounds. Why?” Nadia looks in the database. There is one row: Owen, 4 pounds. How it became 4, the database does not know.'],
        m('no answer', 'at once'), card('What Nadia finds', ['member: Owen', 'fine: 4 pounds', 'last change: Monday', '! no word about the reason'])),
      step('Overwrite', 'problem', 'The new value erases the old story',
        ['Most programs save the <b>state</b>: how things are now. The fine was 0, then 6, then 4. Each new number wrote over the old one.', 'Was it a late drill? A mistake that somebody corrected? A payment? All of these end in the same 4. A log file may help, but it is a second truth, and nobody checks that it is complete.'],
        m('no answer', 'at once'), table('One row, three stories', ['what happened', 'fine'], [['Story 1', '6 late, 2 paid', '4'], ['Story 2', '4 late', '4'], ['Story 3', '9 late, 5 forgiven', '4']])),
      step('Events', 'solution', 'Write down what happened',
        ['Now the program saves each thing that happened, one below the other, and never changes a line. Drill lent. Drill came back late: 6 pounds. Owen paid 2. These lines are <b>events</b>.', 'The fine is not saved. The program calculates it: 6 minus 2 is 4. This is <b>event sourcing</b>. Now Nadia can read the answer to Owen, line by line.'],
        m('each step is there', 'at once'), table('Events of Owen', ['event', 'fine'], [['1', 'drill lent', '0'], ['2', 'came back 3 days late', '6'], ['3', 'paid 2', 'good:4']])),
      step('Mistake', 'technique', 'You cannot erase, only correct',
        ['Owen was not late. The library was closed. Nadia must repair the fine. But an event is a fact of the past, and nobody changes it.', 'So she adds a new event: “4 pounds forgiven, library was closed”. The fine is 0, and the story is still true. A bank does the same: it never erases a booking, it adds a second one in the other direction.'],
        m('each step is there', 'at once'), table('The repair is an event too', ['event', 'fine'], [['2', 'came back 3 days late', '6'], ['3', 'paid 2', '4'], ['4', 'good:4 forgiven: was closed', 'good:0']])),
      step('Slow list', 'problem', 'Who has a drill now?',
        ['“Which tools are out at the moment?” With one row for each tool, that was easy. Now the program must read all events of all tools and calculate. For 300,000 events, that takes too long for a page.', 'Events are good to write and good for “why?”. They are bad for lists and for search. One form cannot be the best for both.'],
        m('each step is there', 'list takes 30 s'), table('Two needs', ['one row', 'events'], [['Why is it 4?', 'bad:unknown', 'good:easy'], ['What is out now?', 'good:easy', 'bad:read all']])),
      step('Second model', 'solution', 'A list that is made for reading',
        ['A small program reads each new event and keeps a simple list: tool, who has it, since when. This list is a <b>projection</b>. The page reads only this list, and it is fast.', 'So there is one model to write and another one to read. This split has a name: <b>CQRS</b>. You can use it without events, and events without it. If the list is broken, delete it and build it again from the events.'],
        m('each step is there', 'some seconds late'), seq('Write here, read there', ['Page', 'Events', 'List maker', 'List'], ['0>1 blue drill came back', '1>2 violet event 5', '2>3 violet drill is free', '0>3 green what is free?'])),
      step('My change', 'problem', 'Owen brings it back, and it is still out',
        ['Owen brings back a drill and presses “Returned”. He looks at the list: “Drill: Owen”. He presses again. Now there are two events.', 'The list is some seconds late. For other people, nobody notices. For the person who made the change, it looks like a fault. The repair: the answer to his click has the event number 5. The page waits until the list has reached 5, or shows his own change at once.'],
        m('each step is there', 'own change at once'), table('Owen looks at the list', ['list has', 'he sees'], [['Without repair', 'bad:event 4', 'bad:“Drill: Owen”'], ['Page waits for 5', 'good:event 5', 'good:“Drill: free”']])),
      step('Second mail', 'problem', '4,000 old emails go out again',
        ['Nadia changes the list and builds it again. The program reads all events from the start. For each “came back late”, it sends a reminder by email. That was right three years ago.', '4,000 people get an old email. The rule: to replay events must only calculate. What touches the outside, such as email or money, sits in its own part. That part remembers what it did, and it is off during a replay.'],
        m('each step is there', 'own change at once'), table('During a replay', ['allowed?'], [['Calculate the list', 'good:yes'], ['Send an email', 'bad:no'], ['Take money', 'bad:no']])),
      step('Snapshot', 'technique', 'Start in the middle, not at the start',
        ['One member is a school, with 50,000 events. The program can replay 10,000 a second. So it takes 5 seconds to know the fine of the school.', 'So the program saves the result after each 1,000 events, a <b>snapshot</b>. To know the fine now, it takes the last snapshot and replays the rest. That is at most 999 events, a tenth of a second. The events stay. A snapshot is only a shortcut.'],
        m('each step is there', 'own change at once'), bars('Time to know the fine', [['All 50,000 events', 1, '5 s', 'red'], ['Snapshot + 999', 0.02, '0.1 s', 'green']])),
      step('Old and private', 'tradeoff', 'What is hard: old shapes, private data',
        ['An event from three years ago has other fields than today. It will never change, so the program must read the old shape for ever. Plan a version number for each kind of event.', 'And a member may ask: “Delete my data.” But events are never deleted. So keep names in a normal table, with only a number in the event. Then you can delete the name. Ask a lawyer if that is enough.'],
        m('each step is there', 'own change at once'), card('Event 2, version 1', ['kind: tool_returned, version 1', 'member: 8812, not “Owen”', 'days late: 3', '# name and email are in another table'])),
      step('When not', 'tradeoff', 'Most programs do not need this',
        ['Nadia looks at the rest of the program. Opening hours: nobody asks why. Photos of the tools: one row is enough. For these, events are only more work: more parts, late lists, replays.', 'She uses events only for lending and fines, where “why?” is a real question. Martin Fowler, who wrote much about these patterns, warns of the same: for most systems, they add risk.'],
        m('where it counts', 'own change at once'), table('Events or one row?', ['do people ask “why?”', 'choice'], [['Fines', 'good:often', 'events'], ['Who had the drill?', 'good:yes', 'events'], ['Opening hours', 'no', 'one row'], ['Photos', 'no', 'one row']])),
      recap([['Save what happened.', 'The state is the sum of the events, and a mistake gets a new event.'], ['Read from a list that is made for it.', 'It is some seconds late, so show people their own change.'], ['A replay only calculates.', 'No email, no money. Snapshots keep it short.']],
        'Use this for money, contracts and stock, where the past counts. For all other data, one row and a good backup are enough.', m('where it counts', 'own change at once')),
    ],
  },
  story: `
o p 0,1.2 Owen
s b 1.6,1.2 blue server Library Program
d d 3.2,1.2 database Fines
e b 3.2,1.2 orange listOrdered Events|never changed
p b 4.7,0.4 purple workflow List Maker
l d 3.2,-0.4 file Reading List
m b 4.7,2.2 yellow mail Email Sender
n d 3.2,2.7 layers Snapshots
k d 1.6,2.7 users Names Table
links o<>s s<>d
1 +o +s +d
o #a why 4 pounds?
d #r only: 4 pounds
o<>s req 1
s<>d req 1
2
d #r 0, 6, 4: only the 4 stays
s #a writes over it
o<>s req 0.6
s<>d write 1.6
3 -d +e
cut s>d
link s<>e
e #g lent, late 6, paid 2
s #b 6 - 2 = 4
o<>s req 1
s<>e write 1.2
4
e #g + 4 forgiven
s #b fine is 0
o<>s req 0.8
s<>e write 1
5
o #r what is out now?
s #r reads 300,000 events
s !
o<>s req 1
s<>e slow 2.4
6 +p +l
link e>p p>l l<>s
p #g reads each event
l #g drill: free
o<>s req 1.4
s<>e write 1
e>p msg 1
p>l msg 1
l<>s req 1.4
7
o #g waits for event 5
e #b event 5
l #a now at event 4
o<>s req 1
s<>e write 1
e>p msg 1
p>l msg 0.6
l<>s req 1
8 +m
link e>m
p #g only calculates
m #r 4,000 old emails
m !
e>p msg 2.4
p>l msg 2.4
e>m poison 2
9 +n
link e<>n
n #g after each 1,000
s #g 0.1 s, not 5 s
m #g off in a replay
s<>e req 1
e<>n write 1
10 -n +k
cut e>n
link s<>k
k #g name can be deleted
e #b member 8812, version 1
s<>k write 0.8
s<>e write 1
11 -m
cut e>m
k #b photos, hours: one row
e #g only lending and fines
s<>k write 1
s<>e write 1
12 +n
link e<>n
e #g what happened
l #g made for reading
n #g a shortcut
o<>s req 1.4
s<>e write 1
e>p msg 1
p>l msg 1
l<>s req 1.4
`,
  notes: {
    o: 'A member of the tool library who wants to know the reason for a fine.',
    s: 'The program. It writes events and reads from the list.',
    d: 'One row for each member with the present fine. Each change writes over the last value.',
    e: 'All things that happened, in order. New ones come at the end, and old ones never change.',
    p: 'It reads each new event and changes the reading list. It does nothing outside.',
    l: 'A simple table that is made for the page. It can be deleted and built again.',
    m: 'It sends reminders. It remembers what it has sent, and it is off during a replay.',
    n: 'The saved result after each 1,000 events, so that a replay starts near the end.',
    k: 'Names, emails and other simple data that can be changed or deleted.',
  },
  tips: [
    tip('Tool library', 'Clarify', 'Ask who will ask “why?” and how far back.', 'When does a system need its full history?', 'I\'d ask who needs it: customers, the law, the support team. Without such a person, a history is only cost. I\'d collect ten real questions and see how many our tables can answer today.', 'Always, storage is cheap.', 'Looks for a real reader of the past.'),
    tip('Overwrite', 'Story', 'Tell three stories that end in the same number.', 'What is lost when you save only the present state?', 'I\'d say the reason. Different stories end in the same row, and nobody can tell them apart. A log file helps, but it can have gaps. I\'d test if the log alone can give the present number.', 'Nothing, the row is correct.', 'Shows a loss that no error reports.'),
    tip('Events', 'Whiteboard', 'Write three events and calculate the state beside them.', 'What is event sourcing?', 'I\'d say we save each change as a fact and calculate the state from the facts. It answers “why”, but reading gets harder. I\'d name events by what happened in the shop, not by table changes.', 'We send messages on a queue.', 'Separates a stored history from message sending.'),
    tip('Mistake', 'Design', 'Say it like a bank: a second booking, not an eraser.', 'An event was wrong. How do you repair it?', 'I\'d add an event that corrects it, with the reason. The list stays longer, but the past stays honest. I\'d check that a replay with both events gives the right number.', 'I change the event in the database.', 'Keeps the trust in the history.'),
    tip('Slow list', 'Trade-off', 'Name one question that each form answers badly.', 'What is event sourcing bad at?', 'I\'d say at questions over many things, such as “what is out now”. It would have to read all events. That is the price for “why”. I\'d measure one list with real numbers before I add a second model.', 'It has no weak side, you can always replay.', 'Knows the cost before the cure.'),
    tip('Second model', 'Whiteboard', 'Draw one arrow in and another arrow out, with two different tables.', 'What is CQRS, and does it need event sourcing?', 'I\'d say it means one model for writes and another for reads. It works without events, even in one database. The reading side can be late, so I\'d measure how late and show it on a graph.', 'It means two databases and events.', 'Keeps two ideas apart that people often mix.'),
    tip('My change', 'Debug', 'Ask if only the person who made the change complains.', 'A user saves something and does not see it. What is wrong?', 'I\'d suspect that the reading list is late. I\'d send back the event number and let the page wait for it. That adds a short delay for one user. I\'d stop the list maker in a test to see the page.', 'The user must reload the page.', 'Repairs it for the one person who can see it.'),
    tip('Second mail', 'Trap', 'Ask what a replay touches outside the program.', 'You build a projection again. What can go wrong?', 'I\'d worry about emails, payments and calls to others. A replay must only calculate. The part with effects keeps its own list of what is done. I\'d run a replay in a test with a fake mail server and expect zero.', 'It can take a long time.', 'Knows the most expensive mistake of this pattern.'),
    tip('Snapshot', 'Scale', 'Do the sum: 50,000 events by 10,000 a second.', 'One account has 50,000 events and opens slowly. What do you do?', 'I\'d save a snapshot after each 1,000 events, so at most 999 are replayed. If the rule for the sum changes, old snapshots are wrong and must go. I\'d compare it with a full replay each night.', 'I delete the old events.', 'A shortcut that does not touch the truth.'),
    tip('Old and private', 'Trap', 'Ask two hard questions: old shapes, and the right to delete.', 'A customer wants all data deleted, but events never change. What now?', 'I\'d keep personal data in a normal table and only a number in the event. Then I can delete the person and keep the sums. A lawyer must say if that is enough. I\'d search all events for names as a test.', 'We can\'t delete, that is the design.', 'Plans for the law before the first event.'),
    tip('When not', 'Trade-off', 'Name parts of the system that keep one simple row.', 'Would you use event sourcing for the full system?', 'I\'d use it only where people ask “why”, such as money. The rest stays simple tables. Each pattern adds late lists and replays, so I\'d start with one part and look again after some months.', 'Yes, one way for all is cleaner.', 'Judgement shows in what you leave out.'),
    tip('Recap', 'Signal', 'Finish with the replay rule. It shows real experience.', 'Give me the pros and cons of event sourcing in one minute.', 'I\'d say pro: reasons, corrections, new lists from old facts. Con: late reads, old shapes, replays with side effects. I\'d use it for the ledger and prove it with a replay that gives the same balance.', 'It is modern and scales well.', 'Both sides, one use, one proof.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'When would you store events and not only the present state?',
    twist: 'A replay of old events sends 4,000 emails a second time.',
    answer: 'Use events where people ask “why?”, such as money. Calculate the state, build lists for reading, and correct with new events. A replay only calculates and never touches the outside.',
    avoid: '"We use CQRS and event sourcing for all services."',
    sayInstead: '"I\'d use events for the fines and simple rows for the rest. Lists are some seconds late, so a person sees their own change first. A replay must not send email. I\'d test that a full replay gives the same sums."',
    why: 'Knows the gain, the traps and where not to use it.',
  },
  start: { after: ['pubsub', 'data-modeling'], words: [['State', 'how things are now'], ['Event', 'a fact: something that happened'], ['Projection', 'a list that is built from events'], ['Replay', 'to read the events again from an earlier point']] },
  check: ['An account has the events +50, −20 and −5. Somebody finds that the −5 was a mistake. What do you do?', 'Add a new event: +5, with the reason', 'Delete the event −5 from the list', 'Change the event −5 to 0', 'Set the balance to 30 and keep the events', 'Events are facts and do not change. A new event corrects the sum, and everybody can see why.'],
  sources: [['Microsoft: Event Sourcing pattern', 'https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing'], ['Martin Fowler: CQRS', 'https://martinfowler.com/bliki/CQRS.html']],
  scenario: ['Where do the 300 boxes come from?', 'A warehouse program keeps one number for each product. On Friday it says 200 boxes, but on the shelf are 500. People have changed the number 40 times this week. Nobody knows which change was wrong.', 'What do you change?', 2, 'Save each movement as an event', 3, 'The number is the sum of all movements. The wrong one can be found and corrected with a new event.', 'Build a fast list for reading', 6, 'The page opens faster. It still shows 200, and still nobody knows why.', 'Allow only two people to change the number', 'Fewer mistakes, perhaps. The next wrong number has no history either.', 'If people ask “why?”, save what happened and not only the result.'],
};
