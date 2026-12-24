import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (surgePrice, surgeJump) => ({ surgePrice, surgeJump });
export default {
  lesson: {
    title: 'Design Surge Pricing',
    summary: 'Raise a ride price where many people want few cars, keep it calm, and charge what the rider saw.',
    level: 'advanced',
    metrics: ['surgePrice', 'surgeJump'],
    legend: [['req', 'ride request'], ['ping', 'position of a car'], ['msg', 'count for a cell'], ['push', 'price'], ['write', 'saved quote'], ['slow', 'late message'], ['kill', 'dropped']],
    goals: [
      { text: 'Measure demand and supply in small areas', step: 2 },
      { text: 'Calculate a price factor from a count', step: 4 },
      { text: 'Stop the price from jumping', step: 6 },
      { text: 'Charge the price that the rider saw', step: 8 },
      { text: 'Stay safe when data is late or missing', step: 10 },
    ],
    steps: [
      step('After the game', 'setup', '3,000 people want a car',
        ['The game is over, and it rains. Kiran and 3,000 other people leave the stadium and open the ride app. Some 20 cars are near.', 'On the other side of the river, cars wait without work. The app needs a way to bring them here, and to help people who can wait to decide. One way is a higher price for some minutes.'],
        m('200', '—'), card('What the system must do', ['see where cars are too few', 'change the price in a minute', 'show the price before the ride', '! never surprise the rider at the end'])),
      step('Same price', 'problem', 'The same price for all',
        ['With the normal price of 200, all 3,000 people ask at once. The 20 cars go to those with the fastest thumb. The others press again and again.', 'The drivers across the river see no reason to come. Kiran waits for 40 minutes and learns nothing: not how long, not what would help. A low price that gets no car is not cheap.'],
        m('200, but no car', '—'), table('Friday, 22:10', ['requests', 'free cars'], [['Stadium', 'bad:3,000', 'bad:20'], ['River side', '10', 'good:60']])),
      step('Cells', 'technique', 'Measure small areas, not the city',
        ['For the full city, there are enough cars. The number hides the problem. So we cut the map into small areas, called <b>cells</b>, and look at each one.', 'Uber uses hexagons, shapes with six sides. From the middle of one, all six neighbours are equally far away. In a grid of squares, the corners are farther. That makes “near” simple.'],
        m('200', '—'), table('Free cars for each request', ['requests', 'cars', 'enough?'], [['City', '4,000', '4,200', 'good:yes'], ['Stadium cell', '30', '20', 'bad:no'], ['River cell', '10', '60', 'good:yes']])),
      step('Count', 'technique', 'Count the last two minutes',
        ['Each request and each car position is a small message with a time and a cell. A counter reads the messages as they arrive.', 'For each cell, it counts the requests and the free cars of the last two minutes. We choose this <b>window</b>. A longer one reacts late. A shorter one jumps with each person who opens the app.'],
        m('200', '—'), card('Stadium cell, 22:08 to 22:10', ['ride requests: 30', 'free cars: 20', '= 30 ÷ 20 = 1.5 requests for each car', '# count a person once, not each tap'])),
      step('The sum', 'solution', 'From the count to a price',
        ['One request for each car is normal. More than one raises the <b>factor</b>, a number that multiplies the price. We use a simple example rule, not the rule of a real company.', 'Take the part above 1, use half of it, and add 1. For the stadium: 1 + 0.5 × 0.5 = 1.25. Kiran’s ride costs 200 × 1.25 = 250.'],
        m('250', '—'), card('The sum (example rule)', ['30 requests ÷ 20 cars = 1.5', '1.5 − 1 = 0.5 above normal', '1 + 0.5 × 0.5 = 1.25', '= 200 × 1.25 = 250'])),
      step('Jumps', 'problem', 'The price jumps each minute',
        ['A train arrives, and the factor goes to 2.1. A minute later it is 1.2, then 1.9. Kiran sees 420, waits, sees 240, taps, and it is 380.', 'Across the street, in the next cell, the same ride costs half. People walk around in the rain to find a better price. Drivers chase a number that is gone when they arrive.'],
        m('jumps: 240 to 420', 'yes'), chart('curve', 'Factor of the stadium cell', { series: [{ label: 'raw', tone: 'red', points: [[0, 1.2], [1, 2.1], [2, 1.2], [3, 1.9], [4, 1.3]] }], maxX: 4, minY: 1, maxY: 2.5, xLabel: 'minutes', yMaxLabel: '2.5', yMinLabel: '1.0' })),
      step('Calm price', 'solution', 'Mix, limit and move in steps',
        ['We make the price calm in three ways. First, mix the cell with its neighbours, so a street is not a border. Second, let the factor move by at most 0.2 a minute.', 'Third, set a highest factor, here 2.0. The price now follows the crowd with a small delay. That is the cost: for a minute or two, it is too low.'],
        m('250, slow change', 'no'), chart('curve', 'Raw and calm factor', { series: [{ label: 'raw', tone: 'red', points: [[0, 1.2], [1, 2.1], [2, 1.2], [3, 1.9], [4, 1.3]] }, { label: 'calm', tone: 'green', points: [[0, 1.2], [1, 1.4], [2, 1.3], [3, 1.5], [4, 1.4]] }], maxX: 4, minY: 1, maxY: 2.5, xLabel: 'minutes', yMaxLabel: '2.5', yMinLabel: '1.0' }),
        ['tip', 'All limits here are our choices. A city can have a law that sets the highest price.']),
      step('Changed bill', 'problem', 'Kiran saw 250 and pays 290',
        ['Kiran sees 250 and taps “Book”. In that second, a new factor arrives. The server calculates the price again, and the bill says 290.', 'Kiran feels cheated, and with good reason. The screen and the server used two different factors. Each part worked well, but nobody saved what Kiran agreed to.'],
        m('saw 250, pays 290', 'no'), seq('Two factors for one ride', ['Kiran', 'App server', 'Price maker'], ['1>0 green 250', '2>1 amber new factor 1.45', '0>1 blue book', '1>0 red bill: 290'])),
      step('Quote', 'solution', 'Save the price that Kiran saw',
        ['When the app shows a price, the server saves a <b>quote</b>. It has an id, the route, the price, the factor and an end time. We choose 2 minutes.', 'The booking sends the quote id, not a price. The server reads the saved 250 and charges that. After 2 minutes, the app shows a new price and Kiran decides again.'],
        m('250, held 2 min', 'no'), card('Quote 88', ['route: stadium → home', 'factor 1.25, from 22:10', 'price: 250', 'ends: 22:12', '# the booking says “quote 88”']),
        ['warn', 'Never trust a price that comes from the phone. A changed app could send 1.']),
      step('Late cars', 'problem', 'The cars are there, the messages are not',
        ['The phone network at the stadium is full. The 20 cars stand there, but their positions arrive three minutes late.', 'The counter sees 30 requests and 2 cars: 15 requests for each car. The factor climbs to the limit. The price says “no cars”, while Kiran can see them through the rain. Missing data looks like missing cars.'],
        m('too high: 400', 'yes'), table('Stadium cell', ['requests', 'cars', 'factor'], [['Truth', '30', '20', 'good:1.25'], ['What arrived', '30', 'bad:2', 'bad:2.0, the limit']])),
      step('Check data', 'solution', 'Do not trust a count that fell too fast',
        ['The counter does not wait for late messages. A price for three minutes ago helps nobody, so it drops them. But it also checks its own data.', 'If 18 of 20 cars vanish in one minute, that is strange. The price maker then keeps the last good factor, for at most 5 minutes. After that it goes back to 1.0, the normal price.'],
        m('250, last good value', 'no'), card('Which factor?', ['good data: the new factor', 'strange or no data: the last good one', 'older than 5 minutes: 1.0', '# if in doubt, the lower price']),
        ['insight', 'Uber wrote that late messages do not count for surge. A fresh price matters more than a complete one.']),
      recap([['Measure small cells.', 'Count requests and free cars in a short window for each area.'], ['Keep the price calm.', 'Mix neighbours, limit each step, and set a highest factor.'], ['Hold the quote.', 'Charge the saved price, and use the last good factor when data is missing.']],
        'Use this when a price must follow local demand in minutes. If supply cannot react to a price, a fair queue is better.', m('250, held 2 min', 'no')),
    ],
  },
  story: `
k p 0,0.2 Kiran
v b 0,2.4 yellow car Cars|send positions
s b 1.6,0.2 blue server Ride Server
e q 1.6,2.4 5 Messages
n b 3.1,2.4 purple sigma Cell Counter|last 2 minutes
p b 3.1,1 orange trendingUp Price Maker
qt d 3.1,-0.4 file Quotes
x b 4.6,0.4 green waypoints Stadium Cell
y b 4.6,2 green waypoints River Cell
links k<>s v..s
1 +k +v +s
k #b 3,000 people, rain
v #a 20 cars near
k<>s req 5
v>s ping 0.6
2
k #r 40 minutes, no car
s #r 3,000 ask for 20 cars
s !
k<>s req 7
v>s ping 0.4
3 +x +y
cut v..s
link s>x s>y v>x v>y
x #r 30 requests, 20 cars
y #g 10 requests, 60 cars
s>x req 3
s>y req 0.6
v>y ping 2
v>x ping 0.7
4 -y +e +n
cut s>x s>y v>x v>y
link s>e v>e e>n n>x
n #g 30 ÷ 20 = 1.5
x #b 22:08 to 22:10
k<>s req 2
s>e req 2
v>e ping 1.5
e>n msg 2
n>x msg 1
5 -x +p
cut n>x
link n>p p>s
n #b 1.5
p #g factor 1.25
k #g 200 becomes 250
s>e req 1.5
v>e ping 1.5
e>n msg 2
n>p msg 1
p>s push 1
k<>s push 1
6
p #r 1.2, then 2.1
p !
k #r 240? 420? 380?
s>e req 2
v>e ping 1
e>n msg 2
n>p msg 3
p>s push 3
k<>s push 3
7
p #g moves 0.2 a minute
n #g mixes the neighbours
k #g calm price
s>e req 1.5
v>e ping 1.5
e>n msg 2
n>p msg 1
p>s push 0.6
k<>s push 0.6
8
k #r saw 250, pays 290
s #r calculates again
p #a new factor: 1.45
p>s push 1.2
k<>s req 1
9 +qt
link s<>qt
qt #g quote 88: 250
k #g pays 250
p #a new factor: 1.45
p>s push 0.8
k<>s req 1
s<>qt write 1
10
v #a 20 cars are here
e n9
n #r sees only 2 cars
p #r factor at the limit
k #r 400?
v>e slow 0.5
s>e req 2
e>n msg 1
n>p msg 1
p>s push 1
k<>s push 1
11
n #g drops late messages
p #g keeps 1.25
k #g 250
v>e slow 0.6
s>e req 1.5
e>n kill 0.6
p>s push 0.6
s<>qt write 0.8
k<>s push 0.8
12 +x
link n>x
x #b one small area
p #g calm, with a limit
qt #g holds the price
k<>s req 1.2
s>e req 1.2
v>e ping 1.2
e>n msg 1.5
n>x msg 0.5
n>p msg 0.8
p>s push 0.8
s<>qt write 0.8
`,
  notes: {
    k: 'A rider in the rain who needs a price that she can trust.',
    v: 'Cars near the stadium. Each one sends its position and says if it is free.',
    s: 'It takes requests, shows prices and saves a quote for each price that it shows.',
    e: 'Requests and positions wait here for the counter. A full network makes them late.',
    n: 'It counts requests and free cars for each cell in the last 2 minutes.',
    p: 'It turns the count into a factor, and keeps the factor calm.',
    qt: 'Each price that a rider saw, with its end time. The bill uses this price.',
    x: 'A small area of the map with many people and few cars.',
    y: 'A small area across the river with many free cars.',
  },
  tips: [
    tip('After the game', 'Clarify', 'Ask what the price must achieve: more cars, less waiting, or both.', 'What do you ask before you design surge pricing?', 'I\'d ask how fast the price must react, if a law limits it, and what the rider sees before booking. A fast price can jump, so I\'d agree on a limit. I\'d measure the wait time before and after.', 'I double the price when it rains.', 'Starts from the goal and the limits, not from the formula.'),
    tip('Same price', 'Story', 'Show two places: too many riders here, idle cars there.', 'What happens if the price never changes?', 'I\'d expect long waits at the stadium while cars stand idle across the river. A queue is another fair answer, but it brings no cars. I\'d compare both on data of one past event.', 'Nothing, because the city has enough cars.', 'Explains the problem before it defends a price.'),
    tip('Cells', 'Whiteboard', 'Draw a hexagon with its six neighbours, all at the same distance.', 'Why measure in small cells and not for the full city?', 'I\'d use cells, because the city number hides a local lack of cars. Very small cells hold too few cars to count, which is the trade-off. I\'d test two sizes on real evenings.', 'One factor for the city is simple and fair.', 'Shows why the size of the area matters.'),
    tip('Count', 'Design', 'Say what you count once: a person, not a tap.', 'How do you count demand and supply for one cell?', 'I\'d count different riders and free cars in a window of two minutes. A long window reacts late, a short one jumps. I\'d replay one evening with both and compare the price curves.', 'I count each tap on the search button.', 'Defines the inputs well, so the factor means something.'),
    tip('The sum', 'Whiteboard', 'Write one example with small numbers: 30 requests, 20 cars.', 'Turn a count into a price for me.', 'I\'d divide 30 requests by 20 cars, take the part above 1, use half, and get 1.25. So 200 becomes 250. This rule is only a start, so I\'d tune it with the wait time and watch for unfair cells.', 'A machine learning model decides that.', 'A rule that one can check by hand is easy to explain.'),
    tip('Jumps', 'Debug', 'Ask for the factor of one cell for the last ten minutes.', 'Riders say that the price changes each time they look. Why?', 'I\'d plot the raw factor of the cell. A short window and a small cell react to each train. The risk is that drivers chase old numbers, so I\'d measure how often the factor changes direction.', 'Demand changes, so the price must too.', 'Sees noise in the measurement, not a real change.'),
    tip('Calm price', 'Trade-off', 'Name three brakes and their one cost: the price reacts later.', 'How do you keep the price stable but still useful?', 'I\'d mix neighbour cells, limit each step to 0.2, and set a highest factor. The price is then too low for a minute or two. I\'d check that cars still arrive in time.', 'I update the price only once an hour.', 'Accepts a small delay to win trust.'),
    tip('Changed bill', 'Trap', 'Follow one number from the screen to the bill. Where is it calculated again?', 'A rider saw 250 and paid 290. Where is the error?', 'I\'d look for a second calculation at booking time. Both numbers are right for their second, which makes the bug hard to see. I\'d test a factor change between the screen and the tap.', 'The rider must accept the current price.', 'Finds a missing promise between two correct parts.'),
    tip('Quote', 'Design', 'The booking carries an id. The server owns the price.', 'How do you make sure that the rider pays what they saw?', 'I\'d save a quote with price and end time, and book by its id. If the price rises, we pay the difference for 2 minutes. I\'d test an ended quote and a price changed on the phone.', 'The app sends the price with the booking.', 'Keeps the promise and blocks a faked price.'),
    tip('Late cars', 'Debug', 'Compare the number of messages with the number of cars online.', 'The factor hits its limit, but drivers say that they are free. Why?', 'I\'d check the age of the position messages. A full network makes cars look gone. The factor then punishes riders for our missing data, so I\'d alert on late messages for each cell.', 'The drivers must be offline.', 'Separates “no cars” from “no data about cars”.'),
    tip('Check data', 'Trade-off', 'Say what wins here: a fresh price, not a complete count.', 'Do you wait for late messages before you set the price?', 'I\'d drop them, because a price for the past helps nobody. If the count falls strangely, I keep the last good factor for 5 minutes, then 1.0. We may earn less, and I\'d drill it by delaying messages.', 'I wait until all messages are there.', 'Chooses freshness and still guards against bad data.'),
    tip('Recap', 'Signal', 'Finish with cells, calm and quote. Then name the late data test.', 'Summarize your surge pricing design. What do you test first?', 'I\'d sum it up as counts for each cell, a calm factor and a saved quote. The cost is a price that lags a little. First I\'d delay all car positions and check that no rider sees the limit.', 'The price is demand divided by supply.', 'Shows care for the rider and for bad data.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'Staff'],
    ask: 'Design a system that raises the price of a ride when demand is high.',
    twist: 'The price changes between the screen and the booking.',
    answer: 'Count requests and free cars for each small cell in a short window. Make the factor calm with neighbours, steps and a limit. Save a quote and charge that price.',
    avoid: '"Price is demand divided by supply, calculated at booking."',
    sayInstead: '"I\'d count for each cell, smooth the factor and save a quote that ends after 2 minutes. The price lags a little. If data is late, I keep the last good factor. I\'d test that with delayed positions."',
    why: 'Joins a stream count with a promise to the rider.',
  },
  start: { after: ['design-uber', 'batch-stream'], words: [['Cell', 'one small area of the map'], ['Window', 'the last minutes that you count'], ['Factor', 'the number that multiplies the normal price'], ['Quote', 'a saved price with an end time']] },
  check: ['Kiran sees 250. Before the tap on “Book”, the factor rises. The quote is one minute old and holds for 2 minutes. What does Kiran pay?', '250, the saved price', 'The new, higher price', 'The average of both prices', 'The normal price of 200', 'The booking uses the quote id. The saved price counts until the quote ends.'],
  sources: [['Uber: H3, a hexagonal grid for the map', 'https://www.uber.com/us/en/blog/h3/'], ['Uber: Real-time data infrastructure', 'https://arxiv.org/pdf/2104.00087']],
  scenario: ['The charging price goes wild', 'A company has charging points for electric cars. The price follows how many points are in use. One evening, 50 points lose their connection. The system counts them as “in use”, and the price doubles.', 'What do you change?', 10, 'Keep the last good price when many points are silent', 11, 'Silent points are no data, not full points. The price stays calm until they answer.', 'Set a highest price', 7, 'The price cannot double. It still rises for no good reason.', 'Update the price each second', 'The price follows the wrong count even faster.', 'Missing data is not demand. Check the data before you change a price.'],
};
