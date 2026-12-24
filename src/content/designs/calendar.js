import { card, chart, recap, step } from './helpers.js';

const cities = ['New York', 'London', 'Kolkata'];
const row = (label, cells, tones = []) => ({ label, cells: cells.map((text, i) => ({ text, tone: tones[i] || 'neutral' })) });

export default {
  lesson: {
    title: 'Design a Calendar',
    summary: 'Keep a weekly meeting at 09:00 in New York for three cities, also when the clocks change or one week moves.',
    level: 'intermediate',
    metrics: ['calWrong', 'calRows'],
    legend: [['req', 'request'], ['write', 'save'], ['msg', 'busy times, invite or answer'], ['push', 'sent to phones']],
    goals: [
      { text: 'Store a repeating meeting as one rule', step: 2 },
      { text: 'Keep the local time when the clocks change', step: 4 },
      { text: 'Change or cancel one date without changing the rest', step: 7 },
      { text: 'Find a free hour and send invitations', step: 9 },
      { text: 'Update phones and reminders when data or clock rules change', step: 10 },
    ],
    steps: [
      step('Three clocks', 'setup', 'One meeting, three clocks',
        ['Priya in Kolkata creates “Monday standup, 09:00 New York”, with no end date. Dana joins from New York and Sam from London.', 'On 8 March 2027, Dana sees 09:00, Sam sees 14:00 and Priya sees 19:30. It is one meeting at one moment. The system must show it right every Monday, on three different clocks.'],
        { calWrong: '—', calRows: '—' }, chart('matrix', 'Monday 8 March 2027', { cols: cities, rows: [row('Standup', ['09:00', '14:00', '19:30'], ['good', 'good', 'good'])] })),
      step('Row a week', 'problem', 'One row for each Monday never ends',
        ['The first idea is to save one row for each Monday. But Priya gave no end date. There is no last row to write.', 'Ten years make about 520 rows for this one meeting. When Priya renames it, the program must change them all. And after the last saved row, the standup silently disappears from the calendar.'],
        { calWrong: '—', calRows: 'endless' }, card('One weekly meeting', ['1 year: about 52 rows', '10 years: about 520 rows', '! no end date: never complete', 'a new title: change every row'])),
      step('Save rule', 'solution', 'Save the rule, make dates when needed',
        ['Save one <b>recurrence rule</b>: the words “every Monday”, with a start date. A rule is a short description of how a meeting repeats.', 'Dana opens one week. The server reads the rule and calculates only the dates in that week. Nothing is written for the next years. Priya changes the title in one place.'],
        { calWrong: '—', calRows: '1 rule' }, card('Show one week', ['window: 8 to 14 March', 'rule: every Monday from 1 March', '= result: Monday 8 March', '# make only what someone looks at']),
        ['tip', 'You may cache the dates of the next weeks. The rule stays the truth.']),
      step('UTC trap', 'problem', 'Saved in UTC, wrong after 14 March',
        ['A common habit is to save every time in <b>UTC</b>, the world’s reference clock. The server saves 09:00 New York on 8 March as 14:00 UTC.', 'On 14 March, New York moves its clocks one hour forward. The rule still says 14:00 UTC. On 15 March, Dana’s calendar shows 10:00. Half the team is late.'],
        { calWrong: '1 hour late', calRows: '1 rule' }, chart('matrix', 'Saved: every Monday 14:00 UTC', { cols: ['UTC', 'New York'], rows: [row('8 March', ['14:00', '09:00'], ['', 'good']), row('15 March', ['14:00', '10:00'], ['', 'bad']), row('22 March', ['14:00', '10:00'], ['', 'bad'])] }),
        ['warn', 'UTC is right for a moment in the past. A future meeting follows a clock on a wall.']),
      step('Local time', 'solution', 'Save local time and the zone name',
        ['Save what Priya meant: 09:00 in America/New_York. This <b>time zone name</b> stands for the clock rules of a place, not for a fixed number of hours.', 'For UTC, add 5 hours to 09:00 before 14 March, and 4 hours from then. London shows UTC until 28 March, then UTC plus 1. Kolkata always shows UTC plus 5:30.'],
        { calWrong: 'no', calRows: '1 rule' }, chart('matrix', '09:00 New York, four Mondays', { cols: ['UTC', ...cities], rows: [row('8 March', ['14:00', '09:00', '14:00', '19:30'], ['info']), row('15 March', ['13:00', '09:00', '13:00', '18:30'], ['info']), row('22 March', ['13:00', '09:00', '13:00', '18:30'], ['info']), row('29 March', ['13:00', '09:00', '14:00', '18:30'], ['info'])] }),
        ['insight', 'The US and the United Kingdom change on different days. So Sam sees 13:00 for two weeks.']),
      step('Odd hours', 'technique', 'Some hours are missing, some come twice',
        ['Priya also adds a release check on Sundays at 02:30 New York. On 14 March, the clock jumps from 02:00 to 03:00. That 02:30 never happens.', 'On 7 November, 01:30 happens twice; the standard takes the first. For a missing time, the standard contradicts itself: move it or skip it. We choose 03:30 and test it.'],
        { calWrong: 'no', calRows: '2 rules' }, card('Choose a rule, then test it', ['14 March 02:30: does not exist', 'our choice: run at 03:30', '7 November 01:30: comes twice', 'standard: take the first one', '# test both dates for each zone'])),
      step('Cancel one', 'technique', 'Cancel one Monday, keep the rule',
        ['The team takes 22 March off. Deleting the rule would remove every Monday. Changing the rule for one date would make it complicated.', 'So the server keeps the rule and adds an <b>exception</b>: a note about one date that differs. When it makes the dates, it reads the note and leaves 22 March out.'],
        { calWrong: 'no', calRows: '2 rules, 1 exception' }, chart('matrix', 'Rule plus exception', { cols: ['15 Mar', '22 Mar', '29 Mar'], rows: [row('Rule says', ['09:00', '09:00', '09:00']), row('Exception', ['—', 'cancelled', '—'], ['', 'warn']), row('Calendar', ['09:00', 'none', '09:00'], ['good', 'warn', 'good'])] })),
      step('Move one', 'technique', 'Move one date, or all later ones',
        ['Priya moves only 29 March to 10:00. The exception keeps the original date as its name, so the server knows which Monday moved.', 'From 5 April, the standup is at 11:00 for good. Many exceptions would pile up. We split instead: the old rule ends on 29 March, and a new rule starts on 5 April.'],
        { calWrong: 'no', calRows: '3 rules, 2 exceptions' }, card('The standup now', ['rule A: 09:00, until 29 March', '22 March: cancelled', '29 March: moved to 10:00', 'rule B: 11:00, from 5 April', '# past meetings keep their time']),
        ['warn', 'If the exception stores only the new time, the old 09:00 meeting comes back beside it.']),
      step('Free hour', 'technique', 'Find an hour when all are free',
        ['Ken joins the team in London. Priya wants an hour on 16 March to welcome him. The server calculates the meetings of Priya, Sam and Ken for that day.', 'It returns only <b>free/busy</b> times: when a person is taken, not why. It joins the busy times of all three. The gaps are free, and 11:00 New York works.'],
        { calWrong: 'no', calRows: '3 rules, 2 exceptions' }, chart('matrix', '16 March, New York time', { cols: ['09:00', '10:00', '11:00'], rows: [row('Priya', ['busy', 'free', 'free'], ['bad', 'good', 'good']), row('Sam', ['free', 'busy', 'free'], ['good', 'bad', 'good']), row('Ken', ['busy', 'free', 'free'], ['bad', 'good', 'good']), row('All', ['no', 'no', 'yes'], ['bad', 'bad', 'good'])] }),
        ['tip', 'Two times overlap when each one starts before the other ends. A meeting that ends at 10:00 does not block 10:00.']),
      step('Invite', 'technique', 'One main copy, answers come back',
        ['Priya invites Sam and Ken. Her calendar keeps the main copy of the meeting, and she is its <b>organizer</b>. The others get an invitation that points to it.', 'Ken answers “yes”. His answer goes back to the main copy. When Priya moves the meeting, everyone gets the change. Ken cannot move it for the others.'],
        { calWrong: 'no', calRows: '3 rules, 2 exceptions' }, chart('seq', 'Invite and answer', { actors: ['Priya', 'Server', 'Ken'], messages: [{ from: 0, to: 1, label: 'invite', tone: 'blue' }, { from: 1, to: 2, label: 'request', tone: 'blue' }, { from: 2, to: 1, label: 'yes', tone: 'green' }, { from: 1, to: 0, label: 'Ken: yes', tone: 'green' }] })),
      step('Changes', 'solution', 'Send changes, and check future times again',
        ['Ken’s phone does not load the whole calendar each time. It shows its last <b>sync token</b>, a bookmark, and gets only what changed since then, deletions too.', 'Countries also change clock rules, sometimes days before. In March 2023, the public zone database changed Lebanon’s spring date, then changed it back. Then the server must calculate future reminders again.'],
        { calWrong: 'no', calRows: '3 rules, 2 exceptions' }, card('Two kinds of news', ['meeting changed → phone asks with token', 'token too old → load everything again', 'clock rules changed → new UTC reminder times', '# keep the local time and zone'])),
      recap([['Save the rule.', 'Calculate dates only for the window that someone looks at. Keep changes as exceptions.'], ['Save the local time.', 'Keep it with a time zone name, and calculate UTC for each date.'], ['Choose odd cases.', 'Decide what a missing hour means, and test clock changes.']],
        'Use this for anything that repeats by a wall clock. For a single event that already happened, a UTC time is enough.', { calWrong: 'no', calRows: '3 rules, 2 exceptions' }),
    ],
  },

  story: `
p p 0,0 Priya in Kolkata
s b 1.5,1.3 blue server Calendar Server
d d 1.5,2.7 database Event Store
w b 3,1.3 green workflow Date Maker|one week at a time
z b 1.5,-0.4 purple globe Zone Rules|clocks of each place
x b 3,2.7 yellow clipboard Exceptions|dates that differ
f b 3,1.3 orange search Free Time|joins busy hours
j b 3,0 orange bell Reminder Job
dn p 4.4,0 Dana in New York
sm p 4.4,1.3 Sam in London
k p 4.4,2.7 Ken in London
links p>s s>dn s>sm
1 +p +s +dn +sm
p #b sees 19:30
dn #b sees 09:00
sm #b sees 14:00
p>s write 1
s>dn push 1.2
s>sm push 1.2
2 +d
link s>d
d #r one row each Monday
d #r 520 in 10 years
d !
s>d write 6
3 +w
cut s>dn s>sm
link s>w w>dn w>sm d>w
d = Event Store
d #g 1 rule: every Monday
w #g makes 8 March only
s>w req 1
d>w msg 1
w>dn push 1
w>sm push 1
4
d #r saved 14:00 UTC
w #r 15 March: 14:00 UTC
dn #r sees 10:00: late
d>w msg 1
w>dn push 1
w>sm push 1
5 +z
link z>w
d #g 09:00 New York
z #g New York: minus 4 now
dn #g 15 March: 09:00
sm #g 15 March: 13:00
p #g 15 March: 18:30
d>w msg 1
z>w msg 1
w>dn push 1
w>sm push 1
6
z #a 02:00 jumps to 03:00
d #a Sunday 02:30
w #g we choose 03:30
dn #g check at 03:30
d>w msg 0.8
z>w msg 0.8
w>dn push 0.8
7 +x
link p>s x>w s>x
x #a 22 March: cancelled
w #g leaves it out
dn #b free on 22 March
p>s write 1
s>x write 1
x>w msg 1
d>w msg 1
w>dn push 0.8
w>sm push 0.8
8
x #a 29 March: 10:00
d #g split into 2 rules
dn #b 5 April: 11:00
p>s write 1
s>x write 1
s>d write 1
x>w msg 1
d>w msg 1
w>dn push 1
9 -z -x -w -dn +f +k
cut x>w s>x d>w z>w s>w w>sm w>dn
link s<>f d>f
p #b finds an hour
f #g 11:00 is free for all
sm #a busy at 10:00
k #a busy at 09:00
p>s req 1
s<>f req 1
d>f msg 2
10 -f
cut s<>f d>f
link s<>k s>sm
d #g main copy: Priya's
k #g answers yes
sm #b invited
p>s write 1
s>d write 1
s<>k msg 1
s>sm msg 1
11 +z +j
link d>j z>j j>sm
j #a new UTC reminder times
z #r clock rules changed
s #g sends changes only
k #b has a sync token
z>j msg 0.8
d>j msg 0.8
j>sm push 0.6
s<>k msg 1
12 -k -sm +w +x +dn
cut s<>k
link d>w x>w z>w w>dn s>x j>dn
d #g rules and local time
x #g single changes
w #g one window at a time
j #g next time in UTC
p>s write 1
s>d write 0.8
s>x write 0.6
d>w msg 1
x>w msg 0.6
z>w msg 0.6
w>dn push 1
d>j msg 0.6
j>dn push 0.6
`,

  notes: {
    p: 'She creates the meeting. She lives in Kolkata, where the clocks do not change during the year.',
    dn: 'A teammate in New York. The meeting is set on her clock, so she should always see 09:00.',
    sm: 'A teammate in London. London changes its clocks on other days than New York.',
    k: 'A new teammate who is invited to the meeting.',
    s: 'The server that takes changes, answers invitations and shows calendars.',
    d: 'The database with the meeting: its rule, its local time, its zone name and the organizer.',
    w: 'The code that reads a rule and calculates only the dates that someone asks for.',
    z: 'The public database of clock rules. It changes when a country changes its rules.',
    x: 'Notes about single dates that differ from the rule: cancelled or moved.',
    f: 'The code that joins the busy times of several people and finds the gaps.',
    j: 'A job that knows the next reminder time in UTC and sends the reminder then.',
  },

  tips: [
    { s: 'Three clocks', tag: 'Clarify', tip: 'Ask whose clock the meeting follows, and whether it can repeat without an end.', ask: 'What do you ask before you design a calendar?', say: '"I\'d ask which time zone a meeting belongs to, whether it repeats for ever and who may edit it. A wrong guess costs a late team. I\'d write one example in three cities and check the times against it."', avoid: '"I save a date and a time, and that is all."', why: 'Finds the zone question before any table is designed.' },
    { s: 'Row a week', tag: 'Trap', tip: 'Ask what the last row is. With no end date, there is none.', ask: 'Why not insert one row for each future meeting?', say: '"I\'d avoid it, because a rule with no end has no last row. The cost of rows also shows on every edit. A fixed horizon can work as a cache, and I\'d test what happens on the first date after it."', avoid: '"Storage is cheap, so I add rows for 100 years."', why: 'Shows that endless data cannot be written in full.' },
    { s: 'Save rule', tag: 'Design', tip: 'Draw the rule, then a window. Only the window becomes dates.', ask: 'How do you show one week of a calendar with repeating meetings?', say: '"I\'d read the rules that can touch the window and expand only those dates. This costs work on each read, so I\'d cache near weeks. I\'d measure how long a year view takes with many rules."', avoid: '"I expand every rule for all time and filter after."', why: 'Ties the work to what the user looks at.' },
    { s: 'UTC trap', tag: 'Trap', tip: 'Take one date before and one after the clock change. Compare them.', ask: 'You store UTC for a weekly meeting. What breaks in March?', say: '"I\'d expect the meeting to move by an hour in New York, because its offset changes and my UTC time does not. That\'s a real risk for the whole team. I\'d test one Monday on each side of the change."', avoid: '"UTC has no daylight saving, so nothing breaks."', why: 'Shows the exact date on which the common habit fails.' },
    { s: 'Local time', tag: 'Whiteboard', tip: 'Write four Mondays with their UTC offset. Let the numbers show it.', ask: 'What do you store for “every Monday 09:00 New York”?', say: '"I\'d store 09:00 and America/New_York, not an offset, and calculate UTC for each date. It costs a zone lookup at read time. I\'d check four Mondays around March against a table that I made by hand."', avoid: '"I store 09:00 and minus five hours."', why: 'A zone name follows the clock rules, an offset does not.' },
    { s: 'Odd hours', tag: 'Verify', tip: 'Name the two dates: one hour is missing, one hour comes twice.', ask: 'A daily job runs at 02:30 in New York. What happens in March?', say: '"I\'d say that 02:30 does not exist that night, so we must choose to move it or skip it. The standard isn\'t clear, which is a risk between libraries. I\'d pick one rule and test both change nights."', avoid: '"The library handles it, so I don\'t care."', why: 'Turns a hidden library behaviour into a tested product rule.' },
    { s: 'Cancel one', tag: 'Design', tip: 'Keep the rule clean. Put the change for one date beside it.', ask: 'A user cancels one week of a weekly meeting. What changes?', say: '"I\'d keep the rule and add an exception for that date. It costs one more read when I expand the dates. I\'d test that the week before and after still show, and that a sync sends the cancellation."', avoid: '"I delete the rule and create two new ones."', why: 'Changes one date without risk for all the others.' },
    { s: 'Move one', tag: 'Trade-off', tip: 'One date: exception. This and all later: end one rule, start another.', ask: 'How do you store “this and all following meetings move to 11:00”?', say: '"I\'d end the old rule before that date and start a new one. Past meetings keep their time, but the cost is two series to link. I\'d name each exception by its original date and test a moved week."', avoid: '"I edit the old rule, so past meetings move too."', why: 'Keeps history correct and names the price of splitting.' },
    { s: 'Free hour', tag: 'Whiteboard', tip: 'Draw each person as a row of hours. The free column is the answer.', ask: 'How do you find a free hour for five people?', say: '"I\'d expand each calendar for that window, merge the busy ranges and look for a gap. The cost grows with people and window size. I\'d share only busy or free, and test meetings that touch end to start."', avoid: '"I read all their meetings and show the titles."', why: 'Solves the search and protects private details.' },
    { s: 'Invite', tag: 'Design', tip: 'Say who owns the meeting. Answers flow to that owner.', ask: 'Where does the meeting live when ten people are invited?', say: '"I\'d keep one main copy with the organizer and let invitees point to it. Answers update only their own status. The risk is a stale copy on a phone, so I\'d check that a moved meeting reaches each of them."', avoid: '"Each person gets an independent copy to edit."', why: 'Gives one source of truth for the time of the meeting.' },
    { s: 'Changes', tag: 'Debug', tip: 'Separate two changes: the meeting changed, or the clock rules changed.', ask: 'A reminder arrived one hour early after a government changed its clocks. Why?', say: '"I\'d suspect that we stored the UTC fire time before the rule change and never calculated it again. I\'d update the zone database and rebuild future reminders, which costs a batch job. Then I\'d check one in that zone."', avoid: '"I fix the one meeting by hand."', why: 'Finds that derived times must be rebuilt when rules change.' },
    { s: 'Recap', tag: 'Signal', tip: 'Finish with the rule, the zone name and the test dates.', ask: 'Summarize your calendar design. What do you test first?', say: '"I\'d sum it up as rules plus exceptions, local time with a zone name, and dates made on demand. The cost is more work at read time. First I\'d test the weeks around a clock change in two countries."', avoid: '"A calendar is a simple CRUD app."', why: 'Ends with the test that finds the most expensive bug.' },
  ],

  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design a calendar with repeating meetings.',
    twist: 'A weekly meeting is set in New York for people in three countries, and one week is moved.',
    answer: 'Store a rule with a local time and zone name, plus exceptions. Make dates only for the window in view. Split the rule for “this and all later”.',
    avoid: '"Save each meeting as rows in UTC for the next years."',
    sayInstead: '"I\'d save the rule with a local time and a zone name, and expand it when someone looks. The cost is work at read time. I\'d test both sides of each clock change."',
    why: 'Covers storage, time zones and the price in three sentences.',
  },

  start: { after: ['data-modeling', 'design-notifications'], words: [['Recurrence rule', 'a short description of how a meeting repeats'], ['Time zone name', 'a place name that carries its clock rules'], ['Exception', 'a note about one date that differs'], ['Organizer', 'the person whose calendar holds the main copy']] },
  check: ['A weekly meeting is 09:00 New York. The server saved 14:00 UTC in January, when New York is 5 hours behind UTC. What does New York see in July?', '10:00', '09:00, because UTC never changes', '08:00, one hour earlier', '14:00, the saved time', 'In July, New York is 4 hours behind UTC. 14:00 UTC is then 10:00 there, so the meeting has moved by one hour.'],
  sources: [['RFC 5545: repeating events and time zones', 'https://www.rfc-editor.org/rfc/rfc5545'], ['IANA time zone database: news of rule changes', 'https://data.iana.org/time-zones/tzdb/NEWS']],
  scenario: ['A moved meeting shows twice', 'A user moves one Friday review from 15:00 to 16:00. The calendar now shows both. The exception saved only the new time.', 'What do you change?', 8, 'Name the exception by its original date and time', 8, 'The server now knows which date the change replaces, so the 15:00 one is left out.', 'Hide entries with the same title on one day', 3, 'The screen looks better, but two real meetings with one title would also disappear.', 'Save one row for every Friday', 'The rows never end, and a change to the series must touch all of them.', 'A change to one date must say which date of the rule it replaces.'],
};
