import { card, recap, seq, step, table, tip } from './helpers.js';

const m = (ocWho, ocCalls) => ({ ocWho, ocCalls });
export default {
  lesson: {
    title: 'Design On-Call Alerts',
    summary: 'Wake the right person at night, call the next one if nobody answers, and never fail in silence.',
    level: 'advanced',
    metrics: ['ocWho', 'ocCalls'],
    legend: [['msg', 'alert'], ['push', 'call or message'], ['ping', '“I am alive”'], ['write', 'saved incident'], ['res', '“I have it”'], ['empty', 'no answer'], ['kill', 'lost'], ['req', 'question']],
    goals: [
      { text: 'Know when a person has really seen an alert', step: 2 },
      { text: 'Call the next person after a fixed time', step: 3 },
      { text: 'Keep a timer when a server restarts', step: 5 },
      { text: 'Turn 500 alerts into four calls', step: 7 },
      { text: 'Notice that the alert system itself is dead', step: 10 },
    ],
    steps: [
      step('02:10', 'setup', 'The disk is full at ten past two',
        ['It is 02:10 in Bengaluru. The disk of the payment database is full, and no customer can pay. A monitor sees it in ten seconds.', 'Everybody sleeps. Kavya is on duty this week. If she is not there, her team lead Imran must know. We build the system between the monitor and the person. It must reach somebody, each time.'],
        m('nobody yet', '—'), card('What the system must do', ['reach a person in minutes', 'try the next one if nobody answers', 'not wake five people for one fault', '! work when other things are broken'])),
      step('An email', 'problem', 'An email does not wake anybody',
        ['The first version sends an email to the team. At 02:10 the email leaves. At 02:11 it is in seven mailboxes.', 'At 08:30 Kavya drinks her coffee and reads it. The shop was closed for more than six hours. Our system thinks that all is well, because the email arrived. But “arrived” is not “somebody knows”.'],
        m('nobody', '1 email'), seq('A night with email', ['Monitor', 'Alert service', 'Kavya'], ['0>1 red disk full, 02:10', '1>2 amber email, 02:10', '2>1~ gray reads it, 08:30'])),
      step('Answer', 'technique', 'Call, and wait for an answer',
        ['An urgent alert now makes the phone ring. The app sends a loud message, and a minute later comes a call. They use different ways, so one broken way is not the end.', 'Kavya must press “I have it”. This is an <b>acknowledgement</b>. Only then does the system stop calling. Without it, we must believe that nobody knows. A message on a screen proves nothing.'],
        m('Kavya, at 02:11', '1 for one fault'), seq('A night with a call', ['Alert service', 'Kavya'], ['0>1 blue loud message, 02:10', '0>1 blue call, 02:11', '1>0 green I have it, 02:12']),
        ['tip', 'Not each alert is urgent. If it can wait until morning, make a ticket and let people sleep.']),
      step('Next person', 'solution', 'Kavya’s battery is empty',
        ['Tonight Kavya’s phone is off. We wait five minutes, then call Imran. After five more minutes, we call the manager. This order is an <b>escalation policy</b>.', 'If all three are silent, we start again, two more times. That gives 45 minutes until the list ends. Each time is a choice. A short wait wakes too many people, and a long one costs money.'],
        m('Imran, at 02:15', '2 people'), table('Payment team', ['person', 'called at'], [['Step 1', 'Kavya', 'bad:02:10, silent'], ['Step 2', 'Imran', 'good:02:15, answers'], ['Step 3', 'manager', '02:20, not needed']])),
      step('Lost timer', 'problem', 'The service restarts and forgets',
        ['The five minutes for Imran run in the memory of our alert server. At 02:13, a routine update restarts this server.', 'It comes back in four seconds, healthy and empty. The timer is gone. Kavya’s phone is off, and nobody calls Imran. The incident is still “open” in the database. But no part of the system plans to do anything about it.'],
        m('nobody', '1, then silence'), seq('The forgotten timer', ['Alert server', 'Kavya', 'Imran'], ['0>1 blue call, 02:10', '0>0 gray wait 5 minutes', '0>0 red restart, 02:13', '0>2~ red call, 02:15 (never)'])),
      step('Timer row', 'solution', 'The timer is a row in the database',
        ['We save the plan, not only the incident: “incident 88, step 2, due at 02:15”. Workers read this table each second and take the rows that are due.', 'If a worker dies, another one finds the row. The call comes some seconds late, but it comes. When Kavya answers at the same moment, only one change can win. Each change checks the version number of the row.'],
        m('Imran, at 02:15', '2 people'), table('Table of next steps', ['next step', 'due', 'version'], [['Incident 88', 'call Imran', 'good:02:15', '3'], ['Incident 91', 'call Li', '02:31', '1']]),
        ['insight', 'Work that must happen later belongs on disk. Memory is only for what you can lose.']),
      step('500 alerts', 'problem', 'One fault, five hundred calls',
        ['On Thursday, a network switch breaks. Behind it stand four services with many servers. Each server sends its own alert: 500 in one minute.', 'Kavya’s phone rings, and rings again. She cannot look at the screen, because the next call covers it. She turns the phone off to be able to work. Now the one alert that explains it all, “switch 4 is down”, reaches nobody.'],
        m('Kavya, phone now off', '500 for one fault'), card('Thursday, 03:40', ['payment-01 not reachable', 'payment-02 not reachable', '… 497 more …', '! switch 4 is down'])),
      step('Group', 'solution', 'Wait 30 seconds and put them together',
        ['Alerts of one fault come close together. So we wait 30 seconds before the first call and collect. Alerts of the same service become one <b>incident</b>. 500 alerts become four.', 'We also know what stands behind the switch. While “switch 4 is down” is open, the four others stay quiet. Kavya gets one call, with the cause in the first line. The price is 30 seconds.'],
        m('Kavya, after 30 s', '1 for one fault'), table('From alerts to calls', ['alerts', 'calls'], [['No grouping', '500', 'bad:500'], ['By service', '500', '4'], ['Cause mutes the rest', '500', 'good:1']])),
      step('Who has duty', 'technique', 'Who has duty right now?',
        ['Kavya and Imran change each Monday. On Saturday, Kavya goes to a wedding, and Li takes one day. If this lives in someone’s head, a call goes to the wedding.', 'We save the normal rotation as a rule, and each exception as its own row. An exception wins. We look up the name at the moment of the call, not when the alert arrives. At midnight, the duty can move to the next person.'],
        m('Li, on Saturday', '1 for one fault'), table('Who gets the call?', ['rotation', 'exception', 'call'], [['Friday', 'Kavya', '—', 'Kavya'], ['Saturday', 'Kavya', 'Li', 'good:Li'], ['Monday', 'Imran', '—', 'Imran']])),
      step('Silence', 'problem', 'A very quiet night',
        ['The next night has no alert at all. In the morning, Kavya learns that the shop was down since midnight. So was the alert system. Both ran in the same computer centre, and it lost its power.', 'No alarm can mean two things: all is well, or the alarm is dead. From the outside, they look the same. A broken alert system cannot report itself.'],
        m('nobody', '0: is all well?'), table('What does silence mean?', ['shop', 'alerts', 'Kavya hears'], [['Good night', 'works', 'work', 'nothing'], ['Bad night', 'bad:down', 'bad:down', 'bad:nothing']])),
      step('Outside', 'solution', 'Somebody outside listens for our heart',
        ['Our system now sends “I am alive” to a small service of another company, once a minute. If the message is missing for three minutes, that service calls Kavya.', 'This is a <b>dead man’s switch</b>: silence is the alarm. The message takes the full path, from monitor to caller, so it proves each part. The small service has no other task, and it shares nothing with us. That is why both do not fail together.'],
        m('Kavya, after 3 min', '1 for one fault'), seq('The heart stops', ['Alert system', 'Outside watcher', 'Kavya'], ['0>1 green alive, 00:00', '0>1~ red alive (missing)', '1>2 blue call, 00:03']),
        ['tip', 'Once a month, stop the signal on purpose. An untested alarm is only a hope.']),
      recap([['Only an answer counts.', 'Call until a person says “I have it”, then the next person.'], ['Plans live on disk.', 'A timer is a row with a due time, so a restart loses nothing.'], ['Fewer and better calls.', 'Group by cause, and let an outside service watch the silence.']],
        'Use this for faults that need a person now. All other alerts can wait for the morning.', m('Kavya, Imran, manager', '1 for one fault')),
    ],
  },
  story: `
g b 0,1.1 blue gauge Monitor
s b 1.6,1.1 orange siren Alert Service
d d 1.6,2.6 timer Next Steps
r b 1.6,-0.4 purple clipboard Duty Plan
c b 3.1,1.1 yellow smartphone Caller|app, call
k p 4.7,-0.2 Kavya
i p 4.7,2.2 Imran
o b 3.1,-0.4 green heartPulse Outside Watcher
b d 0,2.6 database Payments
links b>g g>s
1 +b +g +s +k +i
b #r disk is full
g #a sees it in 10 s
k #b sleeps
b>g msg 1
g>s msg 1
2 +c
c = Email
link s>c c>k
c #a arrived at 02:10
k #r reads it at 08:30
g>s msg 1
s>c msg 1
c>k push 0.4
3
cut c>k
link c<>k
c = Caller|app, call
c #g loud, then a call
k #g “I have it”
g>s msg 1
s>c msg 1
c<>k push 1
4
link c<>i
k #r phone is off
i #g called at 02:15
s #b waits 5 minutes
s>c msg 1
c<>k empty 0.7
c<>i push 1
5
s #r restart, timer gone
k #r phone is off
i #a hears nothing
c<>k empty 0.5
s>c kill 0.4
6 +d
link s<>d
d #g step 2, due 02:15
i #g called at 02:15
s #g restart does no harm
s<>d write 1
s>c msg 1
c<>i push 1
7
b = Switch 4
b #r 500 alerts
k #r turns the phone off
c !
b>g msg 6
g>s msg 6
s>c msg 6
c<>k push 6
8
b = Switch 4
s #g 500 become 1
k #g one call, with the cause
b>g msg 5
g>s msg 5
s>c msg 0.7
c<>k push 0.7
s<>d write 0.7
9 +r
link s<>r
r #g Saturday: Li
k = Li
k #g gets the call
g>s msg 1
s<>r req 1
s>c msg 1
c<>k push 1
10
s !!
c !!
k #r hears nothing
b #r down since midnight
b>g kill 0.5
g>s kill 0.5
11 -r +o
link s>o o>k
s !!
o #g silent for 3 minutes
k #g called from outside
s>o empty 0.4
o>k push 1
12
s #g plans live on disk
c #g calls until an answer
o #g watches the watcher
g>s msg 1
s<>d write 1
s>c msg 1
c<>k push 1
s>o ping 0.7
`,
  notes: {
    b: { 1: 'The payment database. When its disk is full, no customer can pay.', 7: 'A network switch with four services behind it. When it breaks, 500 servers seem to be gone.', 9: 'The payment database. When its disk is full, no customer can pay.' },
    g: 'It measures disks, errors and speed, and sends an alert when a limit is broken.',
    s: 'It puts alerts together, finds who has duty, and plans the next step.',
    d: 'Each open incident with its next step and the time when it is due. A restart cannot lose it.',
    r: 'The normal rotation and the exceptions. The service asks it at the moment of each call.',
    c: 'It reaches a person in several ways: a loud message first, then a call.',
    k: 'The person on duty. The system stops only when she says “I have it”.',
    i: 'The team lead. He gets a call when the first person does not answer in five minutes.',
    o: 'A small service of another company. It calls when our “I am alive” stops.',
  },
  tips: [
    tip('02:10', 'Clarify', 'Ask how fast a person must know, and what a minute of downtime costs.', 'What do you ask before you design on-call alerts?', 'I\'d ask how fast a person must react, how many teams there are and which faults may wake them. Too many calls make people deaf. I\'d test the design with one real night from the past.', 'I ask for the email list of the team.', 'Starts from the person and the cost of time.'),
    tip('An email', 'Trap', 'Separate “sent”, “arrived” and “somebody knows”.', 'The alert was sent, but nobody came. What was missing?', 'I\'d say the answer of a person. A sent email only proves that our side worked. The risk is a green page while the shop is closed, so I\'d measure the time until a person answers.', 'The email server was too slow.', 'Measures the result, not the sending.'),
    tip('Answer', 'Design', 'Say that the system calls until it gets an answer.', 'When does the system stop calling?', 'I\'d stop only when a person presses “I have it”. I use an app message, then a call, since one way can fail. A person can answer in their sleep, so I\'d ask again after some time without progress.', 'When the message is delivered.', 'An alert ends with a person, not with a message.'),
    tip('Next person', 'Whiteboard', 'Write the names one below the other, with five minutes between them.', 'The person on duty does not answer. What now?', 'I\'d call the next one after five minutes, then the manager, and repeat the list twice. That is 45 minutes in total. A short wait wakes too many people, so I\'d tune it with real answer times.', 'I call the same person again.', 'Has a plan until the end of the list.'),
    tip('Lost timer', 'Debug', 'Compare the time of the restart with the time of the missing call.', 'An open incident had no second call. Where do you look?', 'I\'d look for a restart between the first call and the due time. A timer in memory dies with its process. The incident looks fine in the database, which hides it. I\'d test with a restart in the wait.', 'The phone company lost the call.', 'Finds work that existed only in memory.'),
    tip('Timer row', 'Design', 'Write one row: incident, next step, due time, version.', 'How does a five-minute timer survive a crash?', 'I\'d save it as a row with a due time, and workers take the rows that are due. A crash delays a call by seconds. Two workers could take one row, so I check a version and test that race.', 'I start the timer again after a restart.', 'Puts the promise on disk and handles the race.'),
    tip('500 alerts', 'Signal', 'Say what the person does with 500 calls: turn the phone off.', 'Is it better to send too many alerts or too few?', 'I\'d say that too many is also a failure. A person who gets 500 calls stops to listen, and then the right one is lost. I\'d count calls for each night and check which ones led to action.', 'Too many, because nothing gets lost.', 'Sees the person as a part with a limit.'),
    tip('Group', 'Trade-off', 'Give the price of grouping: 30 seconds.', 'How do you turn 500 alerts into one call?', 'I\'d wait 30 seconds, group by service, and let the alert of the switch mute those behind it. A wrong rule can mute a second, real fault. So I\'d show muted alerts and test with a replay of that night.', 'I send only the first alert.', 'Reduces noise and knows the danger of silence.'),
    tip('Who has duty', 'Design', 'Say that an exception wins, and that you look it up at call time.', 'How do you know whom to call on Saturday?', 'I\'d save the rotation as a rule and each exception as a row. The lookup comes at the moment of the call, since duty can change in the wait. Time zones are the risk, so I\'d test the hour of a clock change.', 'I read the name when the alert arrives.', 'Handles exceptions without a change of the rule.'),
    tip('Silence', 'Trap', 'Ask what a quiet night proves. The answer is: nothing.', 'You had no alert for a week. Is all well?', 'I\'d not trust it. A dead alert system is as quiet as a healthy shop, above all if both share one computer centre. I\'d send a test alert each day and check that a person gets it.', 'Yes, no alert means no problem.', 'Doubts silence and looks for a proof.'),
    tip('Outside', 'Verify', 'Draw the watcher outside of your own box.', 'Who watches the alert system?', 'I\'d send a sign of life each minute to a service of another company. If it is silent for three minutes, it calls us. A network fault can cause a false call, and I\'d drill it once a month.', 'A second alert system in the same room.', 'Uses silence as the alarm and avoids a shared cause.'),
    tip('Recap', 'Story', 'Tell one night: full disk, silent phone, restart, second person.', 'Summarize your on-call system with one night.', 'I\'d tell it so: the disk is full, Kavya is silent, our server restarts, and Imran still gets his call. The cost is a second system outside. I\'d test exactly this night, with real phones.', 'Alerts go to the team, and the team repairs it.', 'Shows each promise in one short story.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design the system that calls an engineer when a service breaks at night.',
    twist: 'The alert server restarts while it waits to call the second person.',
    answer: 'Group alerts into incidents and call the person on duty until there is an answer. Save each next step with a due time. An outside service listens for a sign of life.',
    avoid: '"Send an email and a chat message to the team."',
    sayInstead: '"I\'d call until a person answers, then go to the next after five minutes. Each next step is a row with a due time, so a restart only delays it. An outside service watches our sign of life. I\'d test it by killing the server in the wait."',
    why: 'Covers the person, the crash and the silent failure.',
  },
  start: { after: ['slo-incidents', 'design-notifications'], words: [['On call', 'being the person who gets the alarm'], ['Acknowledge', 'to say “I have it”'], ['Escalate', 'to call the next person'], ['Incident', 'one fault, with all its alerts']] },
  check: ['Your alert system sent no alert last night. What do you know?', 'Nothing, without a sign of life', 'All services worked well last night', 'The person on duty has solved all faults', 'The limits of the alerts are too low', 'A dead alert system is silent too. Only a regular signal proves that it lives.'],
  sources: [['Google SRE Book: Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/'], ['PagerDuty: Escalation policies', 'https://support.pagerduty.com/main/docs/escalation-policies']],
  scenario: ['The cold room gets warm', 'A hospital keeps medicine in a cold room. A program checks the temperature and waits ten minutes before it calls the second nurse. One night, the program restarts in these ten minutes. Nobody calls the second nurse.', 'What do you change?', 5, 'Save the next call and its time on disk', 6, 'After the restart, the program finds the call that is due, and makes it.', 'Put alerts of one room together', 8, 'The nurse gets fewer calls. The second nurse still gets none.', 'Restart the program only in the day', 'A crash does not wait for the morning.', 'A promise for later must be on disk. Memory ends with the process.'],
};
