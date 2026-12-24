import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (abAnswer, abHurt) => ({ abAnswer, abHurt });
export default {
  lesson: {
    title: 'Design an A/B Test Platform',
    summary: 'Show two versions to two equal groups, count fairly, and know when the answer is real.',
    level: 'advanced',
    metrics: ['abAnswer', 'abHurt'],
    legend: [['req', 'page request'], ['res', 'page with a version'], ['msg', '“has seen it”'], ['write', 'saved line'], ['push', 'new setting'], ['slow', 'crashed page'], ['kill', 'lost line']],
    goals: [
      { text: 'Compare two versions at the same time', step: 2 },
      { text: 'Give each person a version without a table', step: 3 },
      { text: 'Fix the number of people before the start', step: 6 },
      { text: 'Find a broken split before you read the result', step: 8 },
      { text: 'Limit the harm of a bad version', step: 10 },
    ],
    steps: [
      step('New button', 'setup', 'Is the new button better?',
        ['Meera works for a food delivery app in Pune. Her team made a new order button. It is bigger and says “Get it in 30 minutes”.', 'Today, 5 of 100 visitors order. Meera hopes for 5.5. That sounds small, but it is one more order for each ten. She needs a system that tells her if the change is real.'],
        m('no answer', '—'), card('What the system must do', ['show the old and the new button', 'count orders for each', 'say if the difference is real', '! stop a bad version fast'])),
      step('Before, after', 'problem', 'Orders went up. Because of the button?',
        ['The team gives the new button to all visitors on Friday. Orders go up by 20%. Everybody is happy.', 'But on Friday it rained, and there was a cricket final. People order more on such days. Orders would go up with the old button too. If you compare today with yesterday, you also compare the weather. The number is right, but it answers another question.'],
        m('a guess', 'all visitors'), table('Two days, two buttons', ['Thursday', 'Friday'], [['Button', 'old', 'new'], ['Weather', 'dry', 'bad:rain'], ['Football or cricket', 'no', 'bad:final'], ['Orders', '4,000', '4,800']])),
      step('Two groups', 'technique', 'Both versions on the same day',
        ['Now half of the visitors see the old button, and the other half see the new one. Both groups have the same rain and the same final.', 'Only the button is different. So a difference in orders comes from the button, or from luck. This is an <b>A/B test</b>. Group A keeps the old version, and group B gets the new one.'],
        m('fair, if groups are equal', 'half of them'), table('The same Friday', ['group A', 'group B'], [['Button', 'old', 'good:new'], ['Weather', 'rain', 'rain'], ['Who is in it', 'chance decides', 'chance decides']])),
      step('Hash', 'technique', 'Who gets which button?',
        ['A person must always see the same button. A table with ten million choices would work, but each page would have to read it.', 'We calculate the group instead. A <b>hash</b> turns text into a number that looks random. We hash the user id and the name of the test, and get 0 to 99. Below 50 is group A.'],
        m('fair, if groups are equal', 'half of them'), card('Which group?', ['hash(“user 71” + “button”) → 23 → A', 'hash(“user 72” + “button”) → 81 → B', 'hash(“user 71” + “menu”) → 64 → B', '# same input, same number, each time']),
        ['insight', 'The name of the test is in the hash. Without it, the same people would be group B in each test.']),
      step('Who saw it', 'technique', 'Count only those who saw the button',
        ['Many visitors look at a menu and leave. They never see an order button, old or new. If we count them, they hide the small difference.', 'So the app writes one line when a person comes to the place where the versions differ. This line is called an <b>exposure</b>. Both groups write it at the same place, also the group with the old button.'],
        m('fair, if groups are equal', 'half of them'), card('One exposure', ['user 72, test “button”, group B', 'time: Friday 19:04', 'later: user 72 ordered', '= orders ÷ people who saw it'])),
      step('Day three', 'problem', 'Meera stops on day three',
        ['On day three, group B is ahead: 5.9% against 5.0%. The page says “winner”. Meera stops the test and gives the new button to everyone. A month later, orders are as before.', 'With few people, luck moves the numbers a lot. If you look again and again, one lucky moment will come. Looking after each visitor can show a false winner in 26 of 100 tests.'],
        m('wrong: luck', 'all visitors'), chart('curve', 'Orders for each 100 people, B minus A', { series: [{ label: 'B minus A', tone: 'red', points: [[1, -0.5], [2, 0.3], [3, 0.9], [5, 0.2], [8, -0.1], [11, 0.1], [14, 0]] }], maxX: 14, minY: -1, maxY: 1, xLabel: 'days', yMaxLabel: '+1', yMinLabel: '−1' })),
      step('Sample size', 'solution', 'Decide the number of people first',
        ['Before the start, we calculate how many people we need. It depends on two things: how many order today, and how small a change we want to see.', 'For 5% and a change of half a point, a common rule gives 30,400 people in each group. With 8,000 visitors a day, that is 8 days. We take 14, so that two weekends are in it. Nobody reads the winner before.'],
        m('sure after 14 days', 'half of them'), card('The sum', ['16 × 0.05 × 0.95 = 0.76', '0.005 × 0.005 = 0.000025', '0.76 ÷ 0.000025 = 30,400 for each group', '= 60,800 ÷ 8,000 a day = 7.6 days']),
        ['tip', 'Half the change needs four times the people. Ask first which change is worth it.']),
      step('Not equal', 'problem', '50,600 in one group, 49,400 in the other',
        ['The next test is a new page. The plan was half and half. After two weeks, group A has 50,600 people and group B has 49,400. That looks almost equal.', 'It is not. Chance alone makes such a gap about once in 7,000 tests. The new page crashes on old phones before it writes the exposure. So the people with old phones are missing in B, and they order less. B looks better than it is.'],
        m('wrong: people are missing', 'half of them'), table('After two weeks', ['group A', 'group B'], [['Plan', '50,000', '50,000'], ['Counted', '50,600', 'bad:49,400'], ['Old phones', 'counted', 'bad:crashed']])),
      step('Check first', 'solution', 'First check the split, then read the result',
        ['The platform compares the groups with the plan before it shows a result. If the gap is too big for chance, it shows no winner, only “groups are broken”.', 'Then we repair the cause. The exposure is now written before the page is drawn, so a crash cannot hide it. The old numbers cannot be saved. The test starts again with a new name.'],
        m('valid: groups are equal', 'half of them'), card('Is the gap only chance?', ['each group is 600 away from the plan', '600 × 600 ÷ 50,000 = 7.2 for each group', '7.2 + 7.2 = 14.4', '# more than 10.8 is chance in 1 of 1,000']),
        ['insight', 'Microsoft found such a broken split in about 6% of its tests. It is normal, so check each time.']),
      step('Guard numbers', 'technique', 'More orders, and more angry people',
        ['The next button brings 6% more orders. But it hides the delivery fee, and refunds double. The main number says “yes”, and the company loses money.', 'So each test has one main number and a few <b>guard numbers</b>. Nobody hopes that these improve. They must not get worse: refunds, crashes, loading time. If one of them breaks its limit, the test does not win.'],
        m('sure, and complete', 'half of them'), table('Button with a hidden fee', ['A', 'B', 'limit'], [['Orders', '5.0%', 'good:5.3%', '—'], ['Refunds', '1.0%', 'bad:2.0%', '1.1%'], ['Crashes', '0.2%', 'good:0.2%', '0.3%']])),
      step('Slow start', 'solution', 'Begin with one person of a hundred',
        ['A new version can be broken. If half of the visitors get it at once, half of them are hurt. So we start with 1%, look at crashes, then go to 10% and to 50%.', 'The share is a setting that all servers read. To stop, we set it to 0, and in seconds everybody has the old button. Nobody has to install a new app. When the share grows, those who had B keep it.'],
        m('sure, and complete', '1 of 100'), card('The numbers 0 to 99 from the hash', ['1%: number 0 gets B', '10%: numbers 0 to 9 get B', '50%: numbers 0 to 49 get B', '# read the result only from the 50% days'])),
      recap([['Same time, equal groups.', 'A hash of user and test gives each person one version.'], ['Decide before you look.', 'Fix the number of people and the guard numbers before the start.'], ['Check the split first.', 'If the groups are not as planned, there is no result.']],
        'Use this when many people meet the same choice. With few visitors, talk to ten of them instead.', m('sure, and complete', '1 of 100')),
    ],
  },
  story: `
u p 0,1.1 Visitors
s b 1.5,1.1 blue server App Server
h b 1.5,-0.4 orange hash Splitter|user + test
a b 3.1,0.3 blue cart Old Button|group A
n b 3.1,1.9 purple sparkles New Button|group B
l d 4.6,1.1 listChecks Saw It
r b 4.6,-0.4 yellow sigma Result
f b 1.5,2.6 green toggle Share|a setting
links u<>s
1 +u +s +a +n
link s>a s>n
a #b 5 of 100 order
n #b better?
u<>s req 2
s>a req 1
2 -a
n #r all see it
u #a rain, cricket final
u<>s req 4
s>n req 4
3 +a
link s>a
a #g half
n #g half
u<>s req 3
s>a req 1.5
s>n req 1.5
4 +h
link s<>h
h #g user 72 → 81 → B
s #b no table to read
u<>s req 2
s<>h req 2
s>a req 1
s>n req 1
5 +l
link a>l n>l
l #g user 72, B, 19:04
u<>s req 2
s>a req 1
s>n req 1
a>l msg 0.8
n>l msg 0.8
6 +r
link l>r
r #r “winner” on day 3
l #a few people
u<>s req 1
s>a req 0.5
s>n req 0.5
a>l msg 0.4
n>l msg 0.4
l>r msg 0.4
7
r #g reads after 14 days
l #g 30,400 in each group
u<>s req 3
s>a req 1.5
s>n req 1.5
a>l msg 1.5
n>l msg 1.5
l>r msg 0.4
8
n #r crashes on old phones
l #r 50,600 and 49,400
r #r wrong winner
s>a req 1.5
s>n slow 1.2
a>l msg 1.5
n>l kill 0.6
9
r #g no winner if broken
n #g writes first, then draws
l #g 50,020 and 49,980
s>a req 1.5
s>n req 1.5
a>l msg 1.5
n>l msg 1.5
l>r msg 0.5
10
r #g orders and refunds
n #r refunds double
a>l msg 1.5
n>l msg 1.5
l>r msg 1
11 -h +f
link f>s
f #g 1%, 10%, 50%
n #g 1 of 100
f>s push 0.6
u<>s req 2
s>a req 2
s>n req 0.3
12 +h
link s<>h
h #g equal groups
f #g slow start
r #g checks the split first
u<>s req 2
s<>h req 1
s>a req 1
s>n req 1
l>r msg 0.4
f>s push 0.3
`,
  notes: {
    u: 'The people who open the app. Each one must always see the same version.',
    s: 'It asks the splitter for the group and sends the page with that button.',
    h: 'It turns the user id and the test name into a number from 0 to 99. The number gives the group.',
    a: 'The version that exists today. Group A shows what happens without the change.',
    n: 'The version that we test. Only this one thing is different.',
    l: 'One line for each person who came to the button, in both groups.',
    r: 'It checks the groups first. Then it compares orders and guard numbers.',
    f: 'The share of people who get the new version. A change reaches all servers in seconds.',
  },
  tips: [
    tip('New button', 'Clarify', 'Ask for today’s rate and the smallest change that is worth the work.', 'What do you ask before you design a test platform?', 'I\'d ask for the main number, its value today and the smallest useful change. A tiny change needs many people, which costs weeks. I\'d check the daily visitors to see if a test is possible.', 'I ask which color the button has.', 'The size of the change decides the length of the test.'),
    tip('Before, after', 'Trap', 'Name two other things that changed on the same day.', 'Orders rose 20% after the release. Was it the release?', 'I\'d not say so yet. Weather, holidays and ads also moved, and the risk is that we praise the wrong cause. I\'d run both versions on the same days and test it that way.', 'Yes, the numbers went up after the release.', 'Knows that before and after differ in more than one thing.'),
    tip('Two groups', 'Whiteboard', 'Draw two equal boxes under one cloud: same rain, one difference.', 'Why do both groups have to run at the same time?', 'I\'d run them together, so that each outside event hits both. Half of the people may get a worse version, which is the cost. I\'d test the setup with two equal versions first.', 'First A for a week, then B for a week.', 'Isolates one cause and names the cost.'),
    tip('Hash', 'Design', 'Write hash(user + test) and one example number.', 'How do you give ten million people a stable group?', 'I\'d hash the user id with the test name and take a number from 0 to 99. No table to read, but a person on two devices needs one id. I\'d test that two tests do not pick the same people.', 'A random number at each page load.', 'Stable, fast, and independent between tests.'),
    tip('Who saw it', 'Design', 'Put the exposure exactly where the two versions differ.', 'Which users do you count in the result?', 'I\'d count only those who reached the button, in both groups. If the line sits after the change, a crash can hide people. So I\'d write it first and test with a page that fails.', 'All users of the app on that day.', 'Removes noise and keeps both groups comparable.'),
    tip('Day three', 'Trap', 'Ask how often somebody looked, and when the end was decided.', 'The test shows a clear winner on day three. Do you stop?', 'I\'d not stop, because early numbers move a lot by luck. Looking after each visitor can give 26% false winners and not 5%. I\'d wait for the planned size and test the habit with two equal versions.', 'Yes, a significant result is a result.', 'Resists a lucky moment and can explain why.'),
    tip('Sample size', 'Verify', 'Say the rule: 16 × p × (1 − p) ÷ change².', 'How long must this test run?', 'I\'d use 16 × p × (1 − p) ÷ change². For 5% and half a point, that is 30,400 for each group, so 8 days. I\'d take 14 for two weekends. The cost is a later answer, and I\'d check real traffic first.', 'Until the result looks significant.', 'Gives a number before the start, with its reason.'),
    tip('Not equal', 'Debug', 'Compare the counted groups with the plan before anything else.', 'You have 50,600 and 49,400 people. Is that a problem?', 'I\'d treat it as broken. At this size, chance makes such a gap once in about 7,000 tests. Someone is missing from one group, so any winner is a risk. I\'d test by device to find who is gone.', 'No, that is almost half and half.', 'Sees missing people behind a small difference.'),
    tip('Check first', 'Scale', 'Make it automatic: no winner on the page while the split is broken.', 'How do you protect a hundred teams from a broken split?', 'I\'d let the platform check the split and hide the result if it fails. Teams lose two weeks when that happens, so I\'d alert on day one. I\'d test it with a page that crashes on purpose.', 'I tell the teams to be careful.', 'Builds the check into the tool, not into a rule.'),
    tip('Guard numbers', 'Trade-off', 'Name one number that must rise and three that must not get worse.', 'The main number is up 6%. Do you release?', 'I\'d look at refunds, crashes and loading time first. If refunds double, the extra orders cost us money. Too many guard numbers block good changes, so I\'d keep three and test their limits on old data.', 'Yes, the main number decides.', 'Protects the business from a win that hurts.'),
    tip('Slow start', 'Scale', 'Say 1%, 10%, 50%, and how you turn it off.', 'How do you start a test that could break the app?', 'I\'d start with 1% and watch crashes, then go to 10% and 50%. A setting turns it off in seconds. The slow start costs some days, and I\'d drill the switch before the first real test.', 'Half of the users at once, to be fast.', 'Limits the harm and has a tested way back.'),
    tip('Recap', 'Signal', 'Finish with split, size and check. Then name the A/A test.', 'Summarize your platform. How do you know that it is right?', 'I\'d sum it up as a hash split, a fixed size and a split check before any result. It is slower than a quick look. I\'d test the platform with two equal versions: about 5 of 100 may show a winner, not more.', 'It shows which version has more orders.', 'Tests the measuring tool itself, not only the product.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a platform that tests two versions of a page with real users.',
    twist: 'The groups are 50,600 and 49,400, and the new page “wins”.',
    answer: 'Split by a hash of user and test. Write an exposure where the versions differ. Fix the number of people first, and check the split before the result. Start with 1% and keep a switch.',
    avoid: '"Give half the users the new page and stop when it wins."',
    sayInstead: '"I\'d hash the user into a group, log exposures in both, and fix the size before the start. It takes two weeks, which is the cost. A broken split means no result. I\'d test the platform with two equal versions."',
    why: 'Shows care for the statistics and for the system.',
  },
  start: { after: ['cicd', 'batch-stream'], words: [['A/B test', 'two versions for two groups at the same time'], ['Hash', 'a sum that turns text into a number'], ['Exposure', 'the moment when a person sees the version'], ['Guard number', 'a number that must not get worse']] },
  check: ['The plan needs 14 days. On day 4 the new page is far ahead. What do you do?', 'Wait for the planned end', 'Stop, because the winner is clear now', 'Give the new page to 90% of the people', 'Remove the slow visitors and count again', 'Early numbers move by luck. The size was fixed before the start, so that luck cannot decide.'],
  sources: [['Evan Miller: How Not To Run an A/B Test', 'https://www.evanmiller.org/how-not-to-run-an-ab-test.html'], ['Kohavi and others: Controlled experiments on the web', 'https://exp-platform.com/Documents/GuideControlledExperiments.pdf']],
  scenario: ['The faster checkout loses', 'A shop tests a faster payment page. The plan is half and half. After ten days, the new page has 3% fewer visitors than planned, and it “loses”. Some visitors close it before the first line is written.', 'What do you do first?', 8, 'Show no result, find the missing visitors, then restart', 9, 'The split was broken. With a line that is written first, both groups are complete.', 'Run the test for ten more days', 7, 'More people do not repair a group with missing people.', 'Accept that the new page is worse', 'The people who left are not in the numbers. Nobody knows which page is better.', 'First check that both groups are as planned. Then read the result.'],
};
