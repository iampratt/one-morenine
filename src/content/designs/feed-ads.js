import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (faWait, faBudget) => ({ faWait, faBudget });
export default {
  lesson: {
    title: 'Design Ads in a Feed',
    summary: 'Pick one good ad in 100 milliseconds, take a fair price, and make a small budget last all day.',
    level: 'advanced',
    metrics: ['faWait', 'faBudget'],
    legend: [['req', 'question'], ['res', 'posts or an ad'], ['msg', '“ad was seen”'], ['write', 'money spent'], ['push', 'new pace'], ['slow', 'late answer'], ['kill', 'dropped answer']],
    goals: [
      { text: 'Show the feed when the ad is late', step: 2 },
      { text: 'Go from a million ads to one', step: 4 },
      { text: 'Calculate what the winner pays', step: 5 },
      { text: 'Spread a budget over the day', step: 7 },
      { text: 'Stop many servers from spending too much', step: 10 },
    ],
    steps: [
      step('Handmade shoes', 'setup', 'Lucia has 20 dollars a day',
        ['Lucia makes shoes by hand in Lima. She wants people in her city to see them, and she can pay 20 dollars a day. Dev lives there too. He looks at photos of friends on the bus.', 'Our app puts one ad between the photos now and then. It must suit Dev, it must be quick, and it must respect Lucia’s money.'],
        m('—', 'not spent'), card('Three people to please', ['Dev: a fast feed, no silly ads', 'Lucia: the right people, all day', 'the app: income', '! if Dev leaves, nobody wins'])),
      step('Frozen feed', 'problem', 'Dev looks at an empty screen',
        ['The first version loads the posts, then asks the ad service, then shows all together. On a good day, this takes 300 milliseconds.', 'Today the ad service is slow and needs 2 seconds. The photos are ready, but they wait for the ad. Dev sees an empty screen and closes the app. A thing that he did not want has kept him from the thing that he did.'],
        m('2 seconds', 'not spent'), seq('One after the other', ['Feed server', 'Post service', 'Ad service'], ['0>1 blue posts for Dev?', '1>0 green 20 posts, 100 ms', '0>2 blue an ad for Dev?', '2>0 red ad, after 2 s'])),
      step('Time limit', 'solution', 'The ad has 100 milliseconds',
        ['Now we ask for posts and for the ad at the same time. The ad gets a <b>deadline</b>: 100 milliseconds. We choose this number, because the posts need about as long.', 'If the ad is there, we put it between the posts. If not, Dev gets his feed without an ad. We lose less than a cent. A late answer goes to the bin. We do not keep it, because it was chosen for this moment.'],
        m('100 ms at most', 'not spent'), seq('Both at once', ['Feed server', 'Post service', 'Ad service'], ['0>1 blue posts for Dev?', '0>2 blue an ad, in 100 ms?', '1>0 green 20 posts', '2>0~ red too late, dropped']),
        ['insight', 'Ad exchanges work in the same way. An answer after the deadline takes no part in the auction.']),
      step('Filter', 'technique', 'From a million ads to 200',
        ['There are one million active ads. We cannot rate each one for Dev in 100 milliseconds. Most of them do not fit anyway: another city, another language, no money left.', 'So we keep lists in memory, for example “ads for Lima” and “ads for people who like fashion”. We take only the ads that are in all of Dev’s lists. That leaves some 200, and it takes a few milliseconds.'],
        m('100 ms at most', 'not spent'), card('Ads for Dev', ['all active ads: 1,000,000', 'in Lima: 9,000', 'and for age 20 to 30: 2,100', '= and with money left: 200'])),
      step('Rank', 'technique', 'The highest offer is not always the best',
        ['Lucia pays only when somebody taps. She offers 50 cents for a tap. A bank offers 1.20 dollars. Who gets the place?', 'We guess how likely Dev taps. For the shoes it is 2 of 100, for the bank 0.5 of 100. We multiply: a thousand views of the shoes are worth 10 dollars, and those of the bank only 6. The shoes win, and Dev sees something that he may like.'],
        m('100 ms at most', 'in use'), table('Worth of 1,000 views', ['offer', 'taps of 1,000', 'worth'], [['Shoes', '$0.50', '20', 'good:$10'], ['Bank', '$1.20', '5', '$6'], ['Game', '$0.30', '10', '$3']])),
      step('Price', 'technique', 'The winner pays the next price',
        ['If Lucia had to pay her full offer, she would try 49 cents, then 45, all day. So the winner pays only what was needed to win. This is a <b>second-price auction</b>.', 'The next best was worth 6 dollars for a thousand views. With 20 taps for each thousand, 30 cents for a tap is enough. Lucia offered 50 and pays 30. With one place, an honest offer is her best plan. With several places, that is not always true.'],
        m('100 ms at most', 'in use'), card('What Lucia pays', ['next best: $6 for 1,000 views', 'her taps: 20 for 1,000 views', '$6 ÷ 20 = $0.30 for a tap', '= $20 a day buys about 66 taps'])),
      step('Empty at nine', 'problem', 'The money is gone at nine o’clock',
        ['The ad is good, so it wins almost each time. In the morning, many people sit on the bus. At 9:00, the 20 dollars are spent.', 'In the evening, people buy shoes, but Lucia’s ad is not there. The mornings are also expensive, because all budgets are still full. Lucia pays the highest price and misses her best hours. The system did what she asked, but not what she wanted.'],
        m('100 ms at most', 'gone at 9:00'), chart('curve', 'Money spent, in dollars', { series: [{ label: 'spent', tone: 'red', points: [[6, 0], [7, 6], [8, 14], [9, 20], [24, 20]] }], maxX: 24, minY: 0, maxY: 20, xLabel: 'hour of the day', yMaxLabel: '$20', yMinLabel: '0' })),
      step('Pace', 'solution', 'Take part in some auctions only',
        ['We make a plan: how much should be spent at each hour, following the number of people online. A small controller compares the plan with the truth, once a minute.', 'If Lucia is ahead of the plan, her ad joins fewer auctions, for example 3 of 10. If she is behind, it joins more. This is called <b>pacing</b>. Her offer stays the same. Only the number of tries changes.'],
        m('100 ms at most', 'lasts all day'), chart('curve', 'Plan and truth, in dollars', { series: [{ label: 'plan', tone: 'blue', points: [[6, 0], [9, 4], [12, 8], [18, 14], [24, 20]] }, { label: 'spent', tone: 'green', points: [[6, 0], [9, 5], [12, 8], [18, 13], [24, 20]] }], maxX: 24, minY: 0, maxY: 20, xLabel: 'hour of the day', yMaxLabel: '$20', yMinLabel: '0' })),
      step('Again, again', 'problem', 'Dev sees the same shoes nine times',
        ['The shoes fit Dev well. So they win his auction each time. On Tuesday he sees them nine times, two of them one after the other.', 'After the third time, he does not look any more. After the ninth, he is angry with the app and with Lucia. We guessed “2 of 100 tap” from people who saw the ad once. For the ninth time, this number is wrong.'],
        m('100 ms at most', 'wasted on Dev'), chart('bars', 'Dev taps, of 1,000 people like him', { bars: [{ label: '1st time', from: 0, to: 20, note: '20', tone: 'green' }, { label: '3rd time', from: 0, to: 9, note: '9', tone: 'amber' }, { label: '9th time', from: 0, to: 1, note: '1', tone: 'red' }] })),
      step('Cap', 'solution', 'Three times a day, and some space',
        ['We count how often Dev saw each ad today. After three times, the ad drops out in the filter, before the auction. This is a <b>frequency cap</b>.', 'We also give the posts some space. The first ad comes after three posts, and then at most one for each eight. A view counts only when the ad was really on the screen. All these numbers are choices, and the app tests them.'],
        m('100 ms at most', 'reaches more people'), card('Rules for Dev’s feed', ['same ad: at most 3 times a day', 'first ad: after post 3', 'then: 1 ad for each 8 posts', '# seen = on the screen, not only loaded']),
        ['tip', 'Fewer ads can earn more. People who stay see ads next month too.']),
      step('Many servers', 'solution', 'Fifty servers and the last dollar',
        ['Fifty servers run auctions. The news “one dollar is left” reaches them some seconds late. Each one still sells a tap, and together they spend 15 dollars too much.', 'So a server may spend only what it holds. A budget keeper gives each server a small part, for example 10 cents. When it is used, the server asks for more. At the end, the parts get smaller. We can miss at most the parts that are out.'],
        m('100 ms at most', 'never above $20'), card('The last dollar', ['50 servers × 1 tap × $0.30 = $15 too much', 'now: each server holds a small part', 'no part left → no auction', '= Lucia never pays more than $20']),
        ['warn', 'If we show too much, we pay for it. Lucia agreed to 20 dollars, not to 35.']),
      recap([['The feed comes first.', 'The ad has a deadline. If it is late, show only posts.'], ['Filter, rank, price.', 'Offer × chance of a tap wins, and the next best sets the price.'], ['Spend with care.', 'Pace the budget, cap the views, and give servers small parts.']],
        'Use this when an extra must not slow the main thing. The deadline works for tips, badges and suggestions too.', m('100 ms at most', 'lasts all day')),
    ],
  },
  story: `
v p 0,1.1 Dev
f b 1.5,1.1 blue server Feed Server
p b 1.5,-0.4 purple inbox Post Service
a b 3.1,1.1 orange target Ad Service
i d 3.1,-0.4 filter Ad Lists
b d 4.6,1.1 dollar Budget Keeper
c b 4.6,2.6 green gauge Pacer
y d 3.1,2.6 eye Seen Today
l p 4.7,-0.4 Lucia
links v<>f f<>p
1 +v +f +p +l
v #b wants photos
l #b $20 a day
v<>f req 2
f<>p res 2
2 +a
link f<>a
v #r sees nothing
a #r needs 2 seconds
p #g ready in 100 ms
v<>f slow 0.5
f<>p res 1
f<>a slow 0.5
3
f #g waits 100 ms at most
v #g feed without an ad
a #a too late
v<>f res 2
f<>p res 2
f<>a kill 0.6
4 +i
link a<>i
i #g 1,000,000 become 200
v<>f res 2
f<>p res 2
f<>a req 1
a<>i req 1.5
5
a #g shoes $10, bank $6
l #g wins the place
v<>f res 2
f<>a res 1
a<>i req 1
6 +b
link a<>b
a #b next best: $6
b #g pays $0.30, not $0.50
f<>a res 1
a<>i req 1
a<>b write 1
v<>f res 1
7
b #r $20 gone at 9:00
l #r no ad in the evening
v<>f res 2
f<>a res 3
a<>b write 3
8 +c
link b<>c c>a
c #g joins 3 of 10
b #g lasts all day
v<>f res 2
f<>a res 1
a<>b write 1
b<>c req 0.5
c>a push 0.5
9
v #r shoes, nine times
a #r wins each time
v<>f res 2
f<>a res 2
a<>b write 1
c>a push 0.4
10 +y
link a<>y
y #g 3 times: stop
v #g other ads, more space
v<>f res 2
f<>a res 1
a<>y req 1
a<>b write 0.7
c>a push 0.4
11
a = 50 Ad Servers
b #g gives small parts
a #g no part, no auction
f<>a res 2
a<>b write 1
a<>y req 1
v<>f res 2
12
f #g feed first
a #g filter, rank, price
c #g a budget for all day
y #g not again and again
v<>f res 2
f<>p res 2
f<>a res 1
a<>b write 0.7
c>a push 0.4
`,
  notes: {
    v: 'He looks at photos on the bus. If the feed is slow or silly, he closes the app.',
    f: 'It asks for posts and an ad at the same time and puts them together.',
    p: 'It brings the posts of Dev’s friends, in about 100 milliseconds.',
    a: 'It finds the ads that fit, rates them and calculates the price of the winner.',
    i: 'Lists of ads for each city, age and interest. They stay in memory, so a filter takes milliseconds.',
    b: 'The money that is left for each ad. It gives small parts to the servers.',
    c: 'It compares the money spent with the plan, and lets an ad join more or fewer auctions.',
    y: 'How often each person saw each ad today. After three times, the ad drops out.',
    l: 'She makes the shoes and pays for the ad. She wants to reach people all day.',
  },
  tips: [
    tip('Handmade shoes', 'Clarify', 'Name three sides: the reader, the advertiser and the app.', 'What do you ask before you put ads into a feed?', 'I\'d ask who pays for what: a view or a tap. Then how many ads a reader accepts and how long the feed may take. The three sides want different things, so I\'d watch how long readers stay.', 'I ask how many ads we can show.', 'Sees that income depends on readers who stay.'),
    tip('Frozen feed', 'Trap', 'Ask which part the reader came for.', 'The ad service is slow. What does the reader see?', 'I\'d check if the feed waits for the ad. If yes, one slow extra stops the main thing. The cost is a reader who leaves, so I\'d test with an ad service that needs 2 seconds.', 'A loading sign, until the ad is there.', 'Protects the main path from an optional part.'),
    tip('Time limit', 'Design', 'Draw both calls side by side, and a line at 100 ms.', 'How do you add an ad without a slower feed?', 'I\'d ask for both at once and give the ad 100 milliseconds. If it is late, the feed goes out without it. We lose some income, so I\'d watch the share of late ads and test with a slow service.', 'I make the ad service faster.', 'Puts a fixed limit on the harm of a slow part.'),
    tip('Filter', 'Scale', 'Say the numbers of each stage: a million, 200, one.', 'How do you search a million ads in milliseconds?', 'I\'d keep lists in memory for city, age and interest, and take what is in all of them. About 200 ads remain for the costly rating. The lists are some seconds old, so I\'d test an ad that just ended.', 'I rate all ads and take the best.', 'Uses a cheap stage before an expensive one.'),
    tip('Rank', 'Whiteboard', 'Write offer × chance for two ads. Let the lower offer win.', 'A bank offers more than a shoe shop. Who wins?', 'I\'d multiply the offer by the chance of a tap. The shoes give $10 for 1,000 views and the bank $6. The chance is a guess, which is the risk, so I\'d compare guess and real taps each day.', 'The highest offer wins.', 'Joins the interest of the reader with the income.'),
    tip('Price', 'Trade-off', 'Say why: an honest offer needs no daily tricks.', 'What does the winner pay, and why?', 'I\'d charge what the next best was worth: $6 for 1,000 views, so 30 cents for a tap. We take less than the full offer, but people offer honestly. With many places this is weaker, so I\'d test it on old auctions.', 'The winner pays the own offer.', 'Knows the rule and also where it stops to work.'),
    tip('Empty at nine', 'Debug', 'Draw the money spent for each hour.', 'An advertiser says that nobody sees the ad in the evening. Why?', 'I\'d plot the spending for each hour. A good ad wins often and empties its budget in the morning, when prices are high too. I\'d compare the hours with the sales and test an even plan.', 'The offer is too low.', 'Looks at time, not only at the total.'),
    tip('Pace', 'Design', 'Say what you change: the number of auctions, not the offer.', 'How do you make 20 dollars last all day?', 'I\'d plan the spending by hour and check it once a minute. An ad that is ahead joins fewer auctions. If the plan is wrong, money stays unused, so I\'d replay last week to test it.', 'I divide $20 by 24 hours.', 'Uses a simple control loop and follows real traffic.'),
    tip('Again, again', 'Signal', 'Say that the guess was made for a first view.', 'The best ad wins each time for one person. Is that good?', 'I\'d say no. The chance of a tap falls with each view, and the reader gets angry. The model rates each view as the first. I\'d measure taps by first, third and ninth view.', 'Yes, it is the best ad for him.', 'Sees that the past views change the value.'),
    tip('Cap', 'Trade-off', 'Apply the cap in the filter, before the costly rating.', 'Where do you check that a person saw an ad enough?', 'I\'d count views for each person and day and drop the ad in the filter after three. We may lose a tap today to keep the reader. I\'d run an A/B test with a cap of 3 and of 6.', 'In the app, by hiding the ad.', 'Checks early and earns the trust of the reader.'),
    tip('Many servers', 'Scale', 'Multiply: 50 servers, one late tap each, 30 cents.', 'Why can fifty servers spend more than the budget?', 'I\'d say the news about the budget is late. Each server gets a small part and stops when it is used. Unused parts are the cost, so they get smaller near the end. I\'d test the last dollar with 50 servers.', 'I ask the database before each ad.', 'Limits the error without a central question each time.'),
    tip('Recap', 'Story', 'Follow one ad: filter, rank, price, budget, cap.', 'Summarize the path of one ad.', 'I\'d tell it so: posts and ad start together, 200 ads pass the filter, one wins and pays the next price. The pacer and the cap keep it calm. The ad can be missing, and I\'d test that first.', 'We show the ad that pays most.', 'Ends with the promise to the reader.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design the system that puts ads between the posts of a feed.',
    twist: 'The ad service needs 2 seconds today, and a small budget is gone at nine.',
    answer: 'Ask for posts and ad at the same time, with 100 ms for the ad. Filter in memory, rank by offer × chance, charge the next price. Pace the budget and cap the views.',
    avoid: '"Load the feed, then load the ad that pays most."',
    sayInstead: '"I\'d give the ad 100 ms and show the feed without it if it is late. Filter to 200, rank by offer times chance, charge the next price. Pacing makes $20 last all day, and it may leave some money unused. I\'d test the slow case first."',
    why: 'Protects the reader first and the small budget second.',
  },
  start: { after: ['design-news-feed', 'timeouts-retries'], words: [['Deadline', 'the last moment when an answer still counts'], ['Auction', 'many offers, one place'], ['Pacing', 'spreading money over the day'], ['Frequency cap', 'the most times one person sees one ad']] },
  check: ['The posts are ready. The ad service has not answered after 100 milliseconds. What does the feed server do?', 'It sends the posts without an ad', 'It waits until the ad is there', 'It asks the ad service a second time', 'It shows an error where the ad should be', 'The reader came for the posts. The ad is an extra with a deadline.'],
  sources: [['Google Authorized Buyers: Process the request', 'https://developers.google.com/authorized-buyers/rtb/start'], ['Lee and others: Real time bid optimization with smooth budget delivery', 'https://arxiv.org/pdf/1305.3011']],
  scenario: ['The weather on the ticket page', 'A bus company shows the weather of the target city on its ticket page. Today the weather service needs 5 seconds. Nobody can buy a ticket, because the page waits.', 'What do you change?', 2, 'Ask at the same time, with a deadline for the weather', 3, 'The page comes at once. If the weather is late, the page shows only the ticket.', 'Show the weather to each person only three times', 10, 'Fewer people see it. For the others, the page still waits.', 'Move the weather to the top of the page', 'The place on the page does not change the wait.', 'An extra must never hold up the main thing. Give it a deadline and a plan without it.'],
};
