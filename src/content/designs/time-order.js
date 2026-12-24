import { card, recap, seq, step, table, tip } from './helpers.js';

const m = (clockOrder, clockLost) => ({ clockOrder, clockLost });
export default {
  lesson: {
    title: 'Time & Order in Distributed Systems',
    summary: 'Two depots change one address. Learn why clocks lie, and how counters show what came first.',
    level: 'advanced',
    metrics: ['clockOrder', 'clockLost'],
    legend: [['write', 'change'], ['msg', 'copy to the other server'], ['ping', 'question for the time'], ['poison', 'wrong winner']],
    goals: [
      { text: 'Calculate how far a clock drifts', step: 2 },
      { text: 'Choose the right clock for a duration', step: 4 },
      { text: 'Give events an order with a counter', step: 6 },
      { text: 'Find two changes that did not know each other', step: 7 },
      { text: 'Explain why Spanner waits before it answers', step: 9 },
    ],
    steps: [
      step('One address', 'setup', 'Two depots change one address',
        ['A parcel company has a server in Rotterdam and one in Singapore. Each has a copy of all delivery addresses, so that work goes on when the cable between them is slow.', 'Tomas in Rotterdam corrects the address of a customer. A second later, Lin in Singapore corrects it again, because the customer is on the phone. Which address is the right one? The later one, of course. But which one is later?'],
        m('clear to people', '—'), card('What happened', ['12:00:00 Tomas: Canal Street 5', '12:00:01 Lin: Canal Street 15', '= Lin is right, she was later', '# can the servers see that?'])),
      step('Clock wins', 'problem', 'The later change loses',
        ['Both servers write the time of their own clock beside the address. Then they exchange the changes, and the higher time wins. This rule is called <b>last write wins</b>.', 'But the clock in Rotterdam is 2 seconds fast. It wrote 12:00:02 for Tomas. Lin has 12:00:01. The old address wins on both servers. No error appears. The parcel goes to number 5.'],
        m('wrong', 'yes: Lin’s change'), table('Which one wins?', ['true time', 'written time'], [['Tomas: number 5', '12:00:00', 'bad:12:00:02 wins'], ['Lin: number 15', '12:00:01', 'bad:12:00:01 lost']])),
      step('Drift', 'insight', 'Each clock has its own speed',
        ['A computer clock is a small crystal. Heat and age change its speed. Google plans for an error of 200 microseconds in each second. That is little, but it adds up: 17 seconds in one day.', 'So servers ask better clocks for the time, again and again. Between two questions, 30 seconds apart, the clock can be wrong by 6 milliseconds.'],
        m('wrong', 'yes: Lin’s change'), card('The sum', ['0.0002 s of error in each second', '× 86,400 s = 17.3 s in one day', '× 30 s = 0.006 s = 6 ms', '# a computer does a lot in 6 ms'])),
      step('Ask the time', 'technique', 'NTP makes it better, not equal',
        ['Servers use <b>NTP</b> to ask for the time. The answer needs time to travel. So the server measures the full trip and takes half of it. If the trip is 40 ms, it adds 20 ms.', 'But perhaps the way there took 10 ms and the way back 30 ms. Then the result is wrong by 10 ms, and the server cannot see it. Over the internet, clocks agree to some tens of milliseconds at best.'],
        m('better, not safe', 'possible'), seq('How late is the answer?', ['Server', 'Time server'], ['0>1 blue what time is it?', '1>0 green 12:00:00.000', '0>1 violet trip was 40 ms: add 20'])),
      step('Two clocks', 'technique', 'Never measure with the wall clock',
        ['NTP can also turn a clock back. A program notes 12:00:05, works, and reads 12:00:04. The work took minus one second. Programs have crashed because of this. In 2017, it hit a part of Cloudflare.', 'So a computer has a second clock, the <b>monotonic clock</b>. It only goes forward. Use it for durations and time limits. Use the wall clock only to show a date to people.'],
        m('better, not safe', 'possible'), table('Two clocks in one computer', ['goes back?', 'use for'], [['Wall clock', 'bad:it can', 'dates for people'], ['Monotonic clock', 'good:never', 'durations, time limits']])),
      step('Cause', 'insight', 'Do we need the time at all?',
        ['Think again. What do we want to know? Not the exact second, but this: did Lin <b>know</b> about the change of Tomas? If she saw “number 5” and corrected it, her change comes after his.', 'If she never saw it, no order exists. The two changes happened side by side. This idea is from Leslie Lamport: one event comes before another if news of it could arrive there.'],
        m('by cause', 'possible'), table('Which one came first?', ['Lin saw “5”?', 'order'], [['She corrected it', 'good:yes', 'good:Tomas, then Lin'], ['She never saw it', 'warn:no', 'warn:side by side']])),
      step('Counter', 'technique', 'A counter that travels with the news',
        ['Give each server a counter in place of a clock. Each change adds 1. Each message carries the counter. Who gets a message with a higher number jumps to that number and adds 1.', 'So an effect always has a higher number than its cause. This is a <b>Lamport clock</b>. It does not work the other way round. A higher number does not prove that somebody knew about the other change.'],
        m('by cause', 'possible'), seq('The number goes along', ['Rotterdam', 'Singapore'], ['0>1 blue number 5, counter 1', '1>0 green number 15, counter 2', '0>1 violet seen, counter 3'])),
      step('Two numbers', 'solution', 'One counter for each server',
        ['Now each address carries two numbers: how many changes from Rotterdam and how many from Singapore. This is a <b>vector clock</b>. Lin saw Tomas’s change, so she has R1 S1. Tomas has R1 S0. Hers is at least equal in each place, so it is newer.', 'If she never saw it, she has R0 S1. Now each side is ahead in one place. Neither is newer. The system knows: these two did not know each other.'],
        m('by cause', 'no: conflict is seen'), table('Compare the numbers', ['Tomas', 'Lin', 'result'], [['She saw it', 'R1 S0', 'R1 S1', 'good:Lin is newer'], ['She did not', 'R1 S0', 'R0 S1', 'warn:conflict']])),
      step('Conflict', 'tradeoff', 'Who solves the conflict?',
        ['The system can see a conflict but not solve it. Number 5 or 15? You have three ways. Ask a person: right, but slow. Join both, which works for a shopping list, but not for an address.', 'Or take one by a fixed rule and keep the other in the history. For the address, the program shows both to the depot. For a “last seen” time, last write wins is good enough.'],
        m('by cause', 'no: conflict is seen'), table('Which way fits?', ['example', 'cost'], [['Ask a person', 'address', 'warn:slow'], ['Join both', 'shopping list', 'good:none'], ['Last write wins', '“last seen”', 'warn:loses one']])),
      step('Honest clock', 'technique', 'A clock that knows its own error',
        ['Google’s database Spanner uses real clocks, but honest ones. Its clock never says “12:00:00”. It says: “between 11:59:59.996 and 12:00:00.004”.', 'After a change, Spanner waits until this window has surely passed. Only then does it show the result. So each later change gets a later time, in the full world. The price is some milliseconds of waiting, and special clocks in each data centre.'],
        m('by true time', 'no'), card('Wait until it is sure', ['change at 12:00:00', 'error: at most 4 ms each way', 'wait until 12:00:00.004 is past for all', '= now nobody can get an earlier time'])),
      step('Choose', 'solution', 'Take the simplest one that is right',
        ['Most systems need none of the hard ways. If one server takes all changes of a thing, a simple version number is enough: 7, 8, 9. No clock, no conflict.', 'Sometimes two places may change the same thing at the same time. Only then do you need vector clocks or a rule to join. The parcel company sends all changes of a customer to one home server. Lin waits 0.2 seconds more, and all is clear.'],
        m('by version', 'no'), table('What do you need?', ['take'], [['How long did it take?', 'monotonic clock'], ['Date on a letter', 'wall clock'], ['One place writes', 'good:version number'], ['Two places write', 'vector clock or join']])),
      recap([['Clocks are never equal.', 'Do not let a wall clock decide which change wins.'], ['Order means cause.', 'A counter shows who knew about what. Two counters show a conflict.'], ['Keep it simple.', 'One place that writes, with a version number, avoids most of the trouble.']],
        'Use this when more than one place changes data, or when a log from two servers makes no sense.', m('by version', 'no')),
    ],
  },
  story: `
t p 0,0.2 Tomas
l p 0,2.4 Lin
r b 1.7,0.2 blue server Rotterdam
s b 1.7,2.4 green server Singapore
a d 3.3,0.2 database Copy A
b d 3.3,2.4 database Copy B
n b 4.6,1.3 yellow clock Time Server
h b 4.6,1.3 purple building Home Server|one place writes
links t>r l>s r<>s r<>a s<>b
1 +t +l +r +s +a +b
t #b number 5
l #b number 15
t>r write 1
l>s write 1
r<>s msg 0.8
2
r #r clock is 2 s fast
a #r number 5 wins
b #r number 5 wins
l #r her change is lost
r<>s poison 1.4
r<>a write 1
s<>b poison 1
3
r #a + 6 ms in 30 s
s #a - 3 ms in 30 s
r<>s msg 1
4 +n
link r<>n s<>n
n #g what time is it?
r #a trip 40 ms: add 20
r<>n ping 1.4
s<>n ping 1.4
5
r #r turned back 1 s
s #g uses the second clock
n #b sets the clocks
r<>n ping 1
s<>n ping 1
6 -n
cut r>n s>n
l #b did she see “5”?
s #g yes: Lin is later
r<>s msg 1.4
l>s write 1
7
r #b counter 1, later 3
s #g counter 2
t>r write 1
r<>s msg 1.6
l>s write 1
8
a #b R1 S0
b #b R0 S1
r #a neither is newer
r<>s msg 1.4
r<>a write 1
s<>b write 1
9
t #a 5 or 15?
l #a 5 or 15?
r #b shows both
s #b shows both
r<>s msg 1
10 +n
link r<>n s<>n
n #g error: at most 4 ms
r #a waits, then answers
s #b sees it after that
t>r write 1
r<>n ping 1.4
s<>n ping 1.4
r<>s msg 0.8
11 -n +h
cut r>n s>n r>s
link r<>h s<>h
h #g version 7, 8, 9
l #a waits 0.2 s more
t>r write 1
l>s write 1
r<>h write 1.2
s<>h write 1.2
12
h #g decides the order
a #g number 15
b #g number 15
t>r write 1
l>s write 1
r<>h msg 1.2
s<>h msg 1.2
r<>a write 1
s<>b write 1
`,
  notes: {
    t: 'He works at the depot in Rotterdam and corrects an address.',
    l: 'She works at the depot in Singapore and talks to the customer on the phone.',
    r: 'The server in Rotterdam. Its own clock is a little fast.',
    s: 'The server in Singapore. It has its own clock and its own copy.',
    a: 'The copy of all addresses in Rotterdam.',
    b: 'The copy of all addresses in Singapore.',
    n: 'A server with a good clock. Others ask it for the time.',
    h: 'The one server that may change this customer. It gives each change the next version number.',
  },
  tips: [
    tip('One address', 'Clarify', 'Ask if two places can change the same thing at the same time.', 'Two offices edit the same customer data. What do you ask?', 'I\'d ask how often both change the same record, and what a lost change costs. If it is rare and costly, I\'d send all writes to one place. I\'d check old logs for real double changes.', 'I\'d use the time of the change.', 'Often the hard problem can be avoided.'),
    tip('Clock wins', 'Trap', 'Say “last write wins” and at once “by whose clock?”.', 'What is the danger of last write wins?', 'I\'d say a fast clock wins against a later change, and no error shows it. It is fine for values where loss is harmless. I\'d set one test server 2 seconds fast and watch what gets lost.', 'None, the newest data is the best.', 'Asks whose clock decides.'),
    tip('Drift', 'Scale', 'Multiply the error by the seconds of a day.', 'How wrong can a server clock get in one day?', 'I\'d take 200 microseconds a second as a careful limit: 17 seconds a day without correction. With a check each 30 seconds, 6 ms. I\'d alert when a server is more than some ms away.', 'Not at all, servers use exact clocks.', 'A number in place of trust.'),
    tip('Ask the time', 'Whiteboard', 'Draw the trip with 10 ms there and 30 ms back.', 'Why can NTP not make clocks equal?', 'I\'d say it takes half of the trip time, but the two ways are seldom equal. Here it is wrong by 10 ms and can\'t know. A time server near by helps. I\'d compare servers with each other to see the spread.', 'Because the time servers are not exact.', 'Finds the limit in the network, not in the clock.'),
    tip('Two clocks', 'Debug', 'Search the code for a wall clock that is used in a subtraction.', 'A log shows that a request took minus 800 ms. Why?', 'I\'d suspect the wall clock: it was turned back during the request. Durations need the monotonic clock, which can\'t be compared between machines. I\'d turn the clock back in a test and run it again.', 'The server was very fast.', 'Knows that a computer has two clocks with two jobs.'),
    tip('Cause', 'Signal', 'Ask: could the news of the first one arrive before the second one?', 'What does “happened before” mean without clocks?', 'I\'d say A is before B if B could know about A. If neither knew, there is no order, and that is a true result. Some teams find it strange, so I\'d draw both cases on one address.', 'The one with the smaller time stamp.', 'Changes the question from time to knowledge.'),
    tip('Counter', 'Whiteboard', 'Draw two lines and let the number travel with each message.', 'What does a Lamport clock promise, and what not?', 'I\'d say the effect always has a higher number than its cause. A higher number alone proves nothing, so it can\'t show a conflict. I\'d use it to sort a log and test with crossing messages.', 'It shows the exact order of all events.', 'Knows the direction in which the promise works.'),
    tip('Two numbers', 'Whiteboard', 'Compare place by place. If each side wins once, it is a conflict.', 'How can a system see that two changes are in conflict?', 'I\'d keep one counter for each server. If each side is ahead in one place, nobody knew the other. The list grows with the number of servers, so I\'d keep it to servers and test old entries.', 'If the two times are nearly equal.', 'Finds a conflict without any clock.'),
    tip('Conflict', 'Trade-off', 'Name three ways and one example for each.', 'You found a conflict. What now?', 'I\'d ask what the data means. A shopping list can be joined, an address needs a person, and “last seen” may lose one. To ask people costs time, so I\'d count how often it happens in a week.', 'The system takes the newer one.', 'The meaning of the data decides, not the database.'),
    tip('Honest clock', 'Design', 'Say it as a window: not before this, not after that.', 'How can Spanner use clocks and still be right?', 'I\'d say its clock gives a window and not one time. After a write it waits until the window has passed. That costs some ms for each write and special clocks. I\'d not build this myself, I\'d rent it.', 'Google has perfect clocks.', 'An error that you know can be waited out.'),
    tip('Choose', 'Trade-off', 'Start with “one place writes”. Most systems can stop there.', 'Which of these ways would you choose for customer data?', 'I\'d give each customer a home server and a version number. A far office waits 0.2 seconds more. If that place is down, writes stop, so I\'d plan a second one and test the change-over.', 'Vector clocks, because they are the best.', 'Picks the simplest way that is right.'),
    tip('Recap', 'Signal', 'Finish with one sentence: time is for people, versions are for order.', 'What is your rule for time in distributed systems?', 'I\'d say wall clocks are for people, monotonic clocks for durations, and versions for order. It costs a column and some care. I\'d test each new service with a clock that is 2 seconds wrong.', 'All servers must have the same time.', 'Three clocks, three jobs.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Two data centres change the same record. How do you know which change is newer?',
    twist: 'One server clock is two seconds fast.',
    answer: 'Do not compare wall clocks. Let one place write with a version number. If two places must write, keep a counter for each, find conflicts, and solve them by meaning.',
    avoid: '"I compare the time stamps, and the newer one wins."',
    sayInstead: '"I\'d send all changes of a record to one place with a version. A far user waits a little longer. If both must write, vector clocks show the conflict. I\'d test it with one clock that is two seconds fast."',
    why: 'Knows that clocks lie and that order comes from cause.',
  },
  start: { after: ['replication', 'cap'], words: [['Drift', 'the slow change of a clock away from the true time'], ['NTP', 'a way to ask another machine for the time'], ['Last write wins', 'the change with the highest time stays'], ['Conflict', 'two changes that did not know each other']] },
  check: ['Record X has the counters A2 B1 on one server and A1 B2 on the other. What do you know?', 'The two changes did not know each other', 'The first one is newer, because A is higher', 'The second one is newer, because B is higher', 'Both hold the same data, because each sum is 3', 'Each side is ahead in one place. So neither change is built on the other, and it is a conflict.'],
  sources: [['Leslie Lamport: Time, clocks and the ordering of events', 'https://lamport.azurewebsites.net/pubs/time-clocks.pdf'], ['Kevin Sookocheff: Vector clocks', 'https://sookocheff.com/post/time/vector-clocks/']],
  scenario: ['The shopping list forgets the milk', 'A family uses one list on two phones, also without a network. Anna adds milk, and Ben adds bread. Later the phones meet, and the newer time wins. Often one item is gone.', 'What do you change?', 2, 'See the conflict and join both lists', 9, 'Neither phone knew the other change. Milk and bread both stay on the list.', 'Set the clocks of the phones more exactly', 4, 'The clocks are right now. But the rule still throws one of the two lists away.', 'Let the phone with the longer list win', 'The other list is lost. That is only another way to forget the milk.', 'If two changes did not know each other, do not choose. Join them.'],
};
