import { card, recap, seq, step, table, tip } from './helpers.js';

const m = (slScreens, slRule) => ({ slScreens, slRule });
export default {
  lesson: {
    title: 'Design a Screen Limit for Video',
    summary: 'Let a family watch on two screens at the same time, not three, and never lock them out by mistake.',
    level: 'advanced',
    metrics: ['slScreens', 'slRule'],
    legend: [['req', '“may I play?”'], ['res', 'yes or no'], ['ping', '“still watching”'], ['write', 'saved place'], ['msg', 'copy to the other region'], ['push', '“stop” to a player'], ['kill', 'lost message'], ['empty', 'refused']],
    goals: [
      { text: 'Free a place when a device goes silent', step: 3 },
      { text: 'Calculate the load of the “still watching” messages', step: 4 },
      { text: 'Count and add in one step', step: 6 },
      { text: 'Use one place of truth for each account', step: 8 },
      { text: 'Decide what happens when the counter is down', step: 9 },
    ],
    steps: [
      step('Third screen', 'setup', 'Three people want to watch',
        ['The Sharma family in Indore pays for a video service with two screens. The father watches cricket on the TV. The daughter watches a series on her phone.', 'Now the son opens his laptop and presses play. Two screens are in use, so the third must wait. The system must decide in a moment, for ten million screens at the same time. The design here is our own, not the one of a real company.'],
        m('2 of 2', 'no rule yet'), card('What the system must do', ['at most two screens for this family', 'answer before the video starts', 'free the place when somebody stops', '! never block a family that paid'])),
      step('A list', 'technique', 'Write down who watches',
        ['For each account, we keep a list of the screens that play. When somebody presses play, the server looks at the list. If it has fewer than two names, it adds one and says yes.', 'When somebody presses stop, the app tells the server, and the name goes away. This works as long as each app says goodbye.'],
        m('2 of 2', 'works, if all say stop'), seq('Play and stop', ['Laptop', 'Limit service', 'List'], ['0>1 blue play?', '1>2 blue who watches?', '2>1 gray TV, phone', '1>0 amber no, two screens in use'])),
      step('Power cut', 'problem', 'The TV is off, but it still counts',
        ['The power goes out in the living room. The TV stops in one moment and cannot send “stop”. The list still says “TV, phone”.', 'The lights come back, but the TV is broken. The father takes his tablet and presses play. The answer is no: two screens in use. Only one person watches, and the family pays for two. The dead TV keeps its place for ever.'],
        m('1 real, 2 counted', 'too strict'), seq('After the power cut', ['TV', 'Limit service', 'Tablet'], ['0>1~ red stop (never sent)', '2>1 blue play?', '1>2 red no, two screens in use'])),
      step('A loan', 'solution', 'Lend the place for 90 seconds',
        ['We do not give a place. We lend it. Each name in the list gets an end time, 90 seconds from now. Such a loan is called a <b>lease</b>.', 'While the video plays, the app sends “still watching” every 30 seconds, and the end moves on. A dead TV sends nothing. Its lease ends after at most 90 seconds, and the tablet can start. Nobody has to say goodbye.'],
        m('2 of 2', 'right after 90 s'), card('List of the family, 20:15:00', ['phone: until 20:16:20', 'TV: until 20:14:50, ended', '= one free place', '# the end time does the cleaning']),
        ['tip', 'Three messages fit into one lease. One lost message on a bad network does no harm.']),
      step('The load', 'technique', '333,333 messages a second',
        ['Ten million screens play in the evening. Each one sends a message every 30 seconds. That makes 333,333 messages each second.', 'The data is small: 100 bytes for each lease, so 1 GB for all. It fits into the memory of one machine. The messages are the hard part, so we divide the accounts over many machines. All leases of one family stay on the same machine.'],
        m('2 of 2', 'right after 90 s'), card('The sums', ['10,000,000 ÷ 30 s = 333,333 a second', '10,000,000 × 100 bytes = 1 GB', 'each 10 seconds: 1,000,000 a second', '# a shorter time frees places faster but costs more'])),
      step('Same moment', 'problem', 'Two press play at the same moment',
        ['Only the phone is playing. The father opens the tablet, the son opens the laptop, and both press play in the same second.', 'Two servers ask for the list. Both read “one screen”. Both think that there is a place, and both add a name. Now three screens play. Each server did its job, but between reading and adding, the world changed.'],
        m('3 of 2', 'can be broken'), seq('Two servers, one list', ['Server 1', 'List', 'Server 2'], ['0>1 blue how many?', '2>1 blue how many?', '1>0 amber one', '1>2 amber one', '0>1 red add tablet', '2>1 red add laptop'])),
      step('One step', 'solution', 'Count and add as one step',
        ['The machine with the list must do the full job alone. We send it one small program: remove ended leases, count, and add only if there is a place.', 'The machine runs one such program after the other for a family. The tablet comes first and gets the place. The laptop comes a moment later, sees two, and gets a no. This is called an <b>atomic</b> step: all of it or nothing, and nobody in between.'],
        m('2 of 2', 'exact'), seq('The list does the work', ['Tablet', 'List', 'Laptop'], ['0>1 blue check and add', '1>0 green yes, place 2', '2>1 blue check and add', '1>2 amber no, two screens'])),
      step('Two regions', 'problem', 'The father travels to London',
        ['The father is in London and presses play. A computer centre in Europe answers him. It has its own list, and it copies changes to India a moment later.', 'At the same time, two screens start at home. Europe sees one, India sees two. Each side is right with its own list. When the copies meet, three screens play. If both sides count, the limit is two for each side.'],
        m('3 of 2', 'two truths'), table('20:30:00', ['knows', 'answers'], [['Europe', '1: laptop', 'yes'], ['India', '2: TV, phone', 'yes'], ['The family', 'bad:3 screens', 'limit is 2']])),
      step('One home', 'solution', 'One home for each account',
        ['Each account gets one <b>home region</b>. For the Sharma family, it is India. When the father presses play in London, Europe asks India, and India decides.', 'That needs one trip around half of the world, some 150 milliseconds. A video needs longer than that to start, so nobody sees it. The film itself still comes from a server near the father. Only the small question travels.'],
        m('2 of 2', 'exact, + 150 ms'), seq('Play in London', ['Laptop, London', 'Europe', 'India (home)'], ['0>1 blue play?', '1>2 blue check and add', '2>1 green yes, place 2', '1>0 green yes, film from Europe'])),
      step('Counter down', 'problem', 'The list does not answer',
        ['One evening, the machine with the list stops. A copy takes over after a minute. In that minute, the service gets no answer. What do we tell the people who press play?', 'If we say no, we lock out thousands of families who did nothing wrong. If we say yes, a few get a third screen for an evening. The second mistake is much cheaper. So we say yes, but only for 10 minutes. Then the app asks again.'],
        m('unknown', 'open for 10 min'), table('No answer from the list', ['who is hurt', 'how much'], [['Say no', 'bad:all who press play', 'bad:no film tonight'], ['Say yes', 'nobody', 'good:a few extra screens']]),
        ['insight', 'Each limit needs this decision. At a bank, the right answer to “no answer” is no.']),
      step('A kind no', 'solution', 'Say who is watching, and let them choose',
        ['The son sees “no” and gets angry. A better answer is: “TV in the living room and a phone are playing. Do you want to stop one?” The list knows the names, so we can show them.', 'If he stops the TV, the server deletes its lease. The TV asks for more time within 30 seconds and gets a no. Then the player must stop. A player that ignores the no would make the limit useless.'],
        m('2 of 2', 'exact, and clear'), seq('Stop the TV', ['Laptop', 'Limit service', 'TV'], ['0>1 blue stop the TV', '1>0 green you can play', '2>1 blue still watching', '1>2 red no, please stop'])),
      recap([['Lend, do not give.', 'A lease with an end time frees the place of a dead device.'], ['One place decides.', 'One machine in one region counts and adds in one step.'], ['Choose the cheaper mistake.', 'If the counter is down, let people watch for a short time.']],
        'Use this for limits on things in use: screens, seats of a licence, open downloads. For clicks a minute, use a rate limiter.', m('2 of 2', 'exact, and clear')),
    ],
  },
  story: `
t b 0,-0.3 orange video TV
f b 0,1.1 yellow smartphone Phone
l b 0,2.5 green play Laptop
s b 1.7,1.1 blue server Limit Service
d d 3.2,1.1 listChecks Leases
e b 3.2,-0.4 purple globe Europe
b b 4.7,-0.4 blue server European List
x b 3.2,2.6 yellow server Second Server
links t<>s f<>s l<>s
1 +t +f +l +s
t #b cricket
f #b a series
l #a third screen?
t<>s ping 0.5
f<>s ping 0.5
l<>s req 1
2 +d
link s<>d
d #b TV, phone
l #a no, two in use
l<>s req 1
s<>d req 1
3
t !!
t #r no power, no “stop”
d #r TV still counts
l = Tablet|new
l #r no
l<>s empty 1
s<>d req 1
f<>s ping 0.5
4
t !!
d #g TV ended at 20:14:50
l = Tablet|new
l #g yes
l<>s req 1
f<>s ping 0.7
s<>d write 0.7
5
s #a 333,333 a second
d #g 1 GB in memory
t<>s ping 2
f<>s ping 2
l<>s ping 2
s<>d write 4
6 +x -t
cut l<>s
link l<>x x<>d
f = Tablet
f #b play
l #b play
s #a sees one screen
x #a sees one screen
d #r three names
f<>s req 1
l<>x req 1
s<>d req 1
x<>d req 1
7
f = Tablet
d #g counts and adds alone
f #g yes
l #a no, two screens
f<>s req 1
l<>x req 1
s<>d write 1
x<>d empty 1
8 -x +t +e +b
cut l<>x x<>d
link l..s e<>b
l = Laptop|in London
link l>e
cut l..s
l @4.7,1.1
b #r knows 1 screen
d #r knows 2 screens
l>e req 1
e<>b req 1
t<>s ping 0.5
f<>s ping 0.5
s<>d write 0.7
9 -b
link e<>d
l @4.7,-0.4
l = Laptop|in London
d #g decides for the family
e #g asks India, 150 ms
l>e req 1
e<>d req 1
s<>d write 0.7
f<>s ping 0.5
10 -e
cut l>e
link l<>s
l @0,2.5
d !!
d #r no answer
s #a yes, for 10 minutes
l #g can watch
l<>s req 1
s<>d kill 1
f<>s ping 0.5
t<>s ping 0.5
11
l #g “stop the TV”
t #a no more time: stops
d #g phone, laptop
l<>s req 1
t<>s empty 0.7
f<>s ping 0.5
s<>d write 1
12
s #g one step: check and add
d #g each place has an end
l #g knows who is watching
t<>s ping 0.5
f<>s ping 0.5
l<>s req 0.7
s<>d write 1
`,
  notes: {
    t: 'The TV in the living room. When its power goes, it cannot say goodbye.',
    f: 'A second device of the family. It sends “still watching” every 30 seconds.',
    l: 'The device that wants to start. It gets a yes, or a list of who is watching.',
    s: 'It takes the questions from the players and passes them to the list of the account.',
    d: 'The list of screens for each account, each with an end time. This machine counts and adds in one step.',
    e: 'The computer centre near London. It sends the film, and asks India for the decision.',
    b: 'A second list in Europe. It learns about India too late, so two lists cannot keep one limit.',
    x: 'Another server of the same service. It works at the same moment and sees the same old number.',
  },
  tips: [
    tip('Third screen', 'Clarify', 'Ask which mistake is worse: one screen too many, or a paying family locked out.', 'What do you ask before you limit screens?', 'I\'d ask for the limit of each plan, the number of screens at the peak and which mistake costs more. Locking out a family that paid is worse than one extra screen. I\'d test that choice with support data.', 'I ask how strict the limit must be.', 'The cost of each mistake drives the whole design.'),
    tip('A list', 'Whiteboard', 'Draw the account as a box with two places.', 'What is the simplest version of this limit?', 'I\'d keep a list of playing screens for each account and check it at play. It depends on a clean stop, and that is its weak point. I\'d test it by pulling the power plug.', 'A number that goes up and down.', 'Names the weak point of its own first version.'),
    tip('Power cut', 'Trap', 'Ask what happens when no “stop” arrives.', 'A family has one TV on, and we say two screens are in use. Why?', 'I\'d look for a device that ended without a stop message. A crash, an empty battery or a dead network all do that. The place stays blocked, so I\'d count such old names in the list.', 'They gave the password to a friend.', 'Thinks of the device that cannot speak any more.'),
    tip('A loan', 'Design', 'Say the two times: message every 30 seconds, end after 90.', 'How do you free the place of a dead device?', 'I\'d lend the place for 90 seconds and renew it every 30. One lost message does no harm. A dead TV blocks a place for 90 seconds at most, and I\'d test that with the plug.', 'A nightly job cleans the list.', 'Lets time do the cleaning, with a clear worst case.'),
    tip('The load', 'Scale', 'Divide first: ten million by 30 seconds.', 'What is the hard part for ten million screens?', 'I\'d say the messages, 333,333 a second, not the 1 GB of data. I\'d split by account so that one family is on one machine. A shorter time frees places faster but costs more. I\'d load test one machine.', 'The storage of ten million rows.', 'Finds the real load with one division.'),
    tip('Same moment', 'Debug', 'Draw two servers that read before one of them writes.', 'Sometimes three screens play on a plan for two. How?', 'I\'d look at two starts in the same second. Both servers read one, and both add. The gap between read and add is the bug. I\'d test with a hundred starts at once and count the names.', 'The cache is old.', 'Finds the gap between reading and writing.'),
    tip('One step', 'Design', 'Say: remove the ended, count, add. All three on the machine with the list.', 'How do you make the limit exact?', 'I\'d send a small script to the store, which cleans, counts and adds as one step. All starts of one family wait for each other, but only for microseconds. I\'d test a hundred starts at once.', 'I put a lock in each server.', 'Moves the decision to the data and closes the gap.'),
    tip('Two regions', 'Trap', 'Give each region its own number and add them.', 'Can each region keep its own count?', 'I\'d say no, because each region can be right alone and wrong together. Copies between regions arrive late, so two lists make two limits. I\'d test it with starts in both regions in one second.', 'Yes, the regions copy to each other.', 'Sees that late copies cannot protect a limit.'),
    tip('One home', 'Trade-off', 'Compare 150 milliseconds with the time that a video needs to start.', 'The father is abroad. Who decides if he may watch?', 'I\'d give each account a home region that decides. It costs 150 milliseconds at the start, which nobody sees. The film still comes from near him. I\'d test what happens when the home region is slow.', 'The nearest region, because it is fast.', 'Pays a small delay for one truth.'),
    tip('Counter down', 'Trade-off', 'Say both mistakes aloud and choose the cheaper one.', 'The limit service is down. Do you let people watch?', 'I\'d let them watch for 10 minutes and then ask again. A few extra screens cost little, but a locked-out family may leave. I\'d drill it by stopping the store in the evening.', 'No, the rule is the rule.', 'Chooses the failure on purpose and limits it in time.'),
    tip('A kind no', 'Design', 'Give the user a way out: names of the devices and a stop button.', 'What does the third person see?', 'I\'d show the names of the playing devices and offer to stop one. The server deletes that lease, and the player stops at its next message. An old app may ignore this, so I\'d test old versions.', 'Error 403.', 'Turns a refusal into a choice, and still keeps the rule.'),
    tip('Recap', 'Signal', 'Finish with lease, one step, one home. Then name the plug test.', 'Summarize your design. What do you test first?', 'I\'d sum it up as leases with an end time, one atomic step and one home region. If it fails, it opens for 10 minutes. First I\'d pull the plug of a TV and measure when its place is free.', 'It counts the screens of each account.', 'Ends with the failure that a real family will meet.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design the limit “two screens at the same time” for a video service.',
    twist: 'The TV loses power and never sends “stop”.',
    answer: 'Lend each screen a place for 90 seconds and renew it every 30. Check and add in one atomic step in the home region of the account. If the store is down, let people watch for a short time.',
    avoid: '"Add one on play, take one away on stop."',
    sayInstead: '"I\'d use leases of 90 seconds, renewed every 30, and one atomic check in the home region. A dead TV blocks a place for 90 seconds at most. If the store is down, I open for 10 minutes. I\'d test it by pulling the plug."',
    why: 'Plans for devices that vanish and for a counter that fails.',
  },
  start: { after: ['rate-limiting', 'consensus'], words: [['Lease', 'a loan with an end time'], ['Heartbeat', 'a small “I am still here” message'], ['Atomic', 'done as one step, with nobody in between'], ['Home region', 'the one place that decides for an account']] },
  check: ['A tablet with an empty battery held one of two places. Leases last 90 seconds. When can another device start?', 'After 90 seconds at most', 'At once, because the battery is empty', 'When the tablet is charged and says stop', 'After the cleaning job of the next night', 'The dead tablet cannot renew its lease. The end time frees the place.'],
  sources: [['Martin Kleppmann: How to do distributed locking', 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html'], ['Stripe: Scaling your API with rate limiters', 'https://stripe.com/blog/rate-limiters']],
  scenario: ['No free parking space', 'A parking app lets a company use five spaces. A driver leaves, but the phone has no network. The app never gets “left”. The fifth space stays blocked, and nobody can use it.', 'What do you change?', 3, 'Give each space an end time that the phone must renew', 4, 'The phone is silent, the time ends, and the space is free again.', 'Count and add in one step', 7, 'That stops two drivers from taking one space. The silent phone still blocks its space.', 'Ask the drivers to press “left” twice', 'A phone without network cannot send it twice either.', 'If a goodbye can get lost, do not depend on it. Lend with an end time.'],
};
