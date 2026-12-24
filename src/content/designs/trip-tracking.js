import { bars, card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (tripCar, tripEta) => ({ tripCar, tripEta });
export default {
  lesson: {
    title: 'Design Live Trip Tracking',
    summary: 'Show a rider the car on the map and the arrival time, also with bad GPS, a tunnel and a worried parent.',
    level: 'intermediate',
    metrics: ['tripCar', 'tripEta'],
    legend: [['ping', 'position of the car'], ['push', 'news for the screen'], ['req', 'question'], ['msg', 'position on the road'], ['kill', 'lost message'], ['write', 'saved']],
    goals: [
      { text: 'Send positions to one rider without questions', step: 2 },
      { text: 'Choose a send rate and calculate its cost', step: 3 },
      { text: 'Put a noisy GPS point on the right road', step: 6 },
      { text: 'Show an arrival time that does not jump', step: 7 },
      { text: 'Continue after a tunnel, and share a trip safely', step: 10 },
    ],
    steps: [
      step('Night ride', 'setup', 'Where is my car?',
        ['It is 11 at night. Leela has booked a ride and waits alone in front of a cinema. The app says “Your car is coming”.', 'How far is it? Does it come from the left or the right? When must she walk to the street? At home, her father also wants to know that she is safe. Both need the car on a map, live.'],
        m('—', '—'), card('What the system must do', ['show the car while it moves', 'show the arrival time', 'let her father watch too', '! work with bad GPS and tunnels'])),
      step('Refresh', 'problem', 'The phone asks each second',
        ['Leela’s phone could ask the server each second: “Where is the car now?”. For one phone, that is fine.', 'With a million trips, it is a million questions each second. Often the car has not sent a new point, so the answer is the old one. The phone also uses battery and data for each question.'],
        m('seconds old', '—'), table('Four seconds of one trip', ['questions', 'new points'], [['Phone asks', 'bad:4', '1'], ['Server sends', 'good:0', '1']])),
      step('Open line', 'solution', 'The server sends each new point',
        ['Leela’s phone opens one connection and keeps it open. The car sends its position to the trip server. The server knows who watches trip 12 and sends the point down that line.', 'There are only one or two viewers for each trip. So we need no big fan-out, but very many open lines. Special servers, the <b>push gateways</b>, hold them.'],
        m('fresh', '—'), seq('One point travels', ['Car', 'Trip server', 'Gateway', 'Leela'], ['0>1 blue position', '1>2 violet trip 12', '2>3 green new point']),
        ['insight', 'Uber wrote that it also moved from asking to push for its app.']),
      step('How often', 'tradeoff', 'One point every four seconds',
        ['More points make a smoother map. They also empty the driver’s battery, and each one costs work. Let us calculate with 4 seconds, as an example.', 'A car at 40 km an hour drives 44 metres in that time. A million trips send 250,000 points a second. When the car stands at a light, it can send less.'],
        m('4 s behind', '—'), card('The sum', ['1,000,000 trips ÷ 4 s', '= 250,000 points a second', '40 km/h = 11.1 m each second', '× 4 s ≈ 44 m between two points'])),
      step('Smooth car', 'technique', 'The car must not jump',
        ['Every four seconds, the car on Leela’s screen jumps 44 metres. It looks broken, and she cannot see where it turns.', 'So the app waits for the next point. Then it moves the car slowly along the road, from the old point to the new one. The picture is about four seconds behind the real car. For Leela, a smooth car is worth more than those four seconds.'],
        m('4 s behind, smooth', '—'), bars('What the screen shows', [['Real car', 1, 'now', 'gray'], ['Last point', 0.75, 'up to 4 s old', 'blue'], ['Drawn car', 0.55, 'about 4 s behind', 'green']])),
      step('Wrong road', 'problem', 'The car drives through houses',
        ['GPS is not exact. Between tall buildings, a point can be 30 metres wrong. The car is on Park Road. One point lies on Lake Road, which runs beside it.', 'The map shows the car on the wrong road. It must turn around, says the app, and the arrival time grows by 6 minutes. Leela walks to the other corner. Then the car jumps back.'],
        m('wrong road', 'jumps'), table('Nearest road for each point', ['Park Road', 'Lake Road', 'chosen'], [['Point 1', '5 m', '40 m', 'good:Park'], ['Point 2', '26 m', '14 m', 'bad:Lake'], ['Point 3', '6 m', '39 m', 'good:Park']])),
      step('Match roads', 'solution', 'Ask which way makes sense',
        ['One point alone can lie. Several points together tell a story. From Park Road to Lake Road and back in 8 seconds? No car can do that.', 'So the server looks at the last points and the road map. It chooses the most likely way, not the nearest road for each point. This is <b>map matching</b>. Point 2 goes back to Park Road.'],
        m('4 s behind, smooth', 'jumps'), table('Is this way possible?', ['way in 8 s', 'result'], [['Park, Lake, Park', 'bad:two turns, 400 m', 'bad:no'], ['Park, Park, Park', 'good:88 m straight', 'good:yes']]),
        ['tip', 'A well-known method weighs two things: how far the point is from the road, and if the way fits.']),
      step('Arrival', 'technique', 'An arrival time that people trust',
        ['The server calculates the <b>arrival time</b> again with each new point. The result moves all the time: 5 minutes, 6, 5, 6. Leela stops to believe it.', 'So the server calculates often but shows a change only when it matters. We choose: at least one minute of difference, for two points in a row. Near the end, “arriving now” is better than a number.'],
        m('4 s behind, smooth', 'steady'), table('Minutes to arrival', ['1st', '2nd', '3rd', '4th'], [['Calculated', '5.0', '5.6', '5.2', '4.0'], ['Shown', '5', '5', '5', 'warn:5'], ['Next point', '—', '—', '—', 'good:4']])),
      step('Tunnel', 'problem', 'The car stands still in the tunnel',
        ['The car drives into a tunnel. No GPS, no network. Leela’s map shows a car that stands still for two minutes. Did the driver stop? Is something wrong?', 'When the car comes out, its phone sends 30 saved points at once. If the app plays them all, Leela sees the car crawl through a tunnel that it left long ago.'],
        m('frozen: 2 min', 'steady'), seq('Two minutes of silence', ['Car', 'Server', 'Leela'], ['0>1 blue point 40', '1>2 green point 40', '0>1~ red in the tunnel', '0>1 amber 41 to 70', '1>2 amber all 30?'])),
      step('Catch up', 'solution', 'Say how old it is, then take the newest',
        ['While no points come, the app says “last seen 1 min ago, in a tunnel”. An honest gap frightens less than a car that stands still.', 'Each point has a number. After the tunnel, the screen takes only the newest one, 70, and moves the car there. The server still saves all 30 points for the bill and for safety. If Leela’s own phone was away, it says “my last was 40”.'],
        m('marked with its age', 'steady'), table('30 points arrive late', ['needs', 'takes'], [['Leela’s map', 'the car now', 'good:only 70'], ['Trip record', 'the full way', 'good:41 to 70']]),
        ['insight', 'Same data, two needs. The screen wants the newest, the record wants all.']),
      step('Share trip', 'technique', 'A link for her father',
        ['Leela taps “Share trip”. Her father gets a link and sees the car in his browser, without an account.', 'So the link itself is the key. It holds a long random <b>token</b>, not “trip 12”. If not, anybody could try 13 and 14. The link shows only this trip, changes nothing, and ends soon after the ride. Leela can also end it herself.'],
        m('marked with its age', 'steady'), table('Two kinds of links', ['guess the next?', 'ends?'], [['/trip/12', 'bad:yes, 13', 'bad:never'], ['/s/k8Jx…long', 'good:no', 'good:after the ride']]),
        ['warn', 'Do not show the home address on the shared page. The car on the map is enough.']),
      recap([['Push and smooth.', 'Send a point every few seconds, and move the car slowly between two points.'], ['Do not believe one point.', 'Match several points to the roads, and change the arrival time only when it matters.'], ['Be honest about gaps.', 'Show the age, jump to the newest point, and save all of them.']],
        'Use this for one moving thing with a few viewers, such as a ride or a parcel. For a match with a million viewers, you need fan-out.', m('4 s behind, smooth', 'steady')),
    ],
  },
  story: `
v b 0,1.2 yellow car Leela's Car|sends its position
t b 1.6,1.2 blue server Trip Server
g b 3.1,1.2 orange radio Push Gateway|holds open lines
l p 4.7,1.2 Leela
r b 1.6,-0.3 purple map Road Matcher|last points and roads
e b 3.1,-0.3 green timer Arrival Time
d d 1.6,2.7 database Trip Record
k b 3.1,2.7 purple key Share Links|long random token
f p 4.7,2.7 Father at Home
links v>t t<>l
1 +v +t +l
l #b waits at 11 at night
v #b on its way
v>t ping 0.6
2
l #a asks each second
t #r mostly the old answer
t<>l req 5
v>t ping 0.6
3 +g
cut t>l
link t>g g>l
g #g knows who watches
l #g gets each new point
v>t ping 1
t>g push 1
g>l push 1
4
v #g every 4 s, 44 m
t #a 250,000 a second
v>t ping 4
t>g push 4
g>l push 1
5
l #g the car moves smoothly
v #b 4 s ahead
v>t ping 1
t>g push 1
g>l push 1
6
v #a really on Park Road
t #r says Lake Road
t !
l #r walks to the wrong corner
v>t ping 1
t>g push 1
g>l push 1
7 +r
link t<>r
r #g Park Road all the time
l #g the right road
v>t ping 1
t<>r msg 1
t>g push 1
g>l push 1
8 +e
link r>e e>g
e #g calculates 5.6, shows 5
l #g 5 minutes
v>t ping 1
t<>r msg 1
r>e msg 1
e>g push 0.3
t>g push 1
g>l push 1
9
v #r in a tunnel
l #r why does it stand still?
g #a nothing to send
v>t kill 0.8
10 +d
link t>d
v #g sends 41 to 70
d #g keeps all 30
l #g jumps to 70
v>t ping 4
t>d write 4
t>g push 0.8
g>l push 0.8
11 +k +f
link f>k k>g g>f
f #g sees only this trip
k #g cannot be guessed
f>k req 0.8
k>g msg 0.8
g>f push 1
g>l push 1
v>t ping 1
t>g push 1
12
r #g the likely way
e #g a steady time
d #g every point
g #g the newest point
v>t ping 1
t<>r msg 0.8
r>e msg 0.6
e>g push 0.3
t>d write 1
t>g push 1
g>l push 1
g>f push 1
f>k req 0.2
`,
  notes: {
    v: 'The car of trip 12. The phone of the driver sends a position every 4 seconds.',
    t: 'It takes the positions, gives each one a number and passes them on.',
    g: 'It holds the open lines of the phones that watch, and sends each new point to them.',
    l: 'The rider. She needs a calm picture and an arrival time that she can trust.',
    r: 'It compares the last points with the road map and picks the way that a car can really drive.',
    e: 'It calculates the time to arrival, but it tells the rider only about changes that matter.',
    d: 'All points of the trip, for the bill and for safety. The screen needs only the newest.',
    k: 'It turns a long random token into one trip, checks the end time and allows only a look.',
    f: 'He opens the link in a browser and has no account.',
  },
  tips: [
    tip('Night ride', 'Clarify', 'Ask who watches and how exact the picture must be.', 'What do you ask before you design live tracking for a ride?', 'I\'d ask who may watch, how old a position may be, and how exact the arrival time must be. Fresher points cost battery, so I\'d start with a few seconds and test with real riders.', 'I draw the GPS position on a map.', 'Starts with the person who waits, not with the map.'),
    tip('Refresh', 'Scale', 'Multiply trips by questions. Then count the useful answers.', 'Why not let the phone ask for the position each second?', 'I\'d count a million questions a second for a million trips, and most bring nothing new. Asking is simple and still good as a backup when the line fails. I\'d measure the share of empty answers.', 'HTTP requests are cheap, so asking is fine.', 'Finds waste with one multiplication.'),
    tip('Open line', 'Design', 'Say the shape: many lines, but only one or two viewers for each trip.', 'How does a new position reach the rider?', 'I\'d keep one open line for each phone on a gateway, and look up who watches the trip. The gateways then hold state, so a restart breaks lines. I\'d test that phones connect again in seconds.', 'The driver\'s phone sends it to the rider directly.', 'Fits the tool to the number of viewers.'),
    tip('How often', 'Trade-off', 'Turn seconds into metres: 4 seconds is 44 metres at 40 km an hour.', 'How often should the car send its position?', 'I\'d start with 4 seconds: 44 metres in the city and 250,000 points a second for a million trips. Faster costs battery. I\'d send less when the car stands, and measure the battery on a full shift.', 'As often as the phone can.', 'Shows the price for the driver and for the servers.'),
    tip('Smooth car', 'Design', 'Say that the picture is a little behind on purpose.', 'The car jumps on the map every few seconds. How do you fix it?', 'I\'d move it slowly between the last two points along the road. The picture is then about 4 seconds late, which a rider does not notice. I\'d test it with a sharp turn, where a straight line would look wrong.', 'I send a position ten times each second.', 'Fixes the picture on the phone and not on the network.'),
    tip('Wrong road', 'Debug', 'Ask for the raw points before you blame the driver.', 'The app shows the car on a parallel road. What happened?', 'I\'d look at the raw points: one is 26 metres off, and we took the nearest road for each point alone. Tall buildings cause this. The risk is a false arrival time, so I\'d count road changes that no car can do.', 'The driver took a wrong turn.', 'Knows that GPS is a guess with an error.'),
    tip('Match roads', 'Whiteboard', 'Draw two parallel roads and three points. Ask which way a car can drive.', 'How do you put a noisy point on the right road?', 'I\'d compare whole ways, not single points: how far the points are from the road, and if a car can drive it in time. It costs more work and a short delay. I\'d test it on recorded trips with a known way.', 'I snap each point to the nearest road.', 'Uses the points before to judge the new one.'),
    tip('Arrival', 'Trade-off', 'Separate two things: how often you calculate and how often you show.', 'The arrival time jumps between 5 and 6 minutes. What do you do?', 'I\'d calculate with each point but show a change only after a full minute of difference, two times in a row. The shown time is then a bit late. I\'d compare it with real arrivals each week.', 'I show the exact value with seconds.', 'Trust needs a steady number more than an exact one.'),
    tip('Tunnel', 'Trap', 'Ask what the screen shows when there is no news. A frozen car is a false message.', 'The car is in a tunnel for two minutes. What does the rider see?', 'I\'d not leave the car frozen, because that says “the car stopped”. We don\'t know where it is, so we show the age. Later 30 points come at once, and I\'d test that burst.', 'Nothing special, the network comes back soon.', 'Sees that silence also tells the user something.'),
    tip('Catch up', 'Design', 'Say it as two readers: the screen takes the newest, the record takes all.', 'After a gap, 30 old positions arrive. What do you do with them?', 'I\'d show only the newest and save all of them for the bill. Numbers on the points let each reader decide. If I dropped old points for all, the bill would be wrong, so I\'d test the length of the way.', 'I play them all, so that nothing gets lost.', 'One stream can have readers with different needs.'),
    tip('Share trip', 'Trap', 'Try to guess the next link. If you can, the design is wrong.', 'How do you let a parent watch the trip without an account?', 'I\'d make a link with a long random token that shows one trip and ends after it. Anyone with the link can look, which is the risk, so the rider can end it. I\'d test that it dies after the ride.', 'I send a link with the trip number.', 'Makes the link a key with small rights and a short life.'),
    tip('Recap', 'Signal', 'Finish with push, roads and honest gaps. Then name the tunnel test.', 'Summarize your live tracking design. What do you test first?', 'I\'d sum it up as pushed points, map matching and an honest age. The picture is about 4 seconds behind, which I accept. First I\'d replay a real trip with a tunnel and watch the rider\'s screen.', 'It is a map with a WebSocket.', 'Tests the moment when the user is most worried.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design the screen that shows a rider the car and the arrival time.',
    twist: 'The GPS is wrong between buildings, and the car goes into a tunnel.',
    answer: 'Push a point every few seconds over an open line. Match the last points to the roads, move the car smoothly, and show the age when no news comes. Save all points.',
    avoid: '"The app reads the GPS of the driver each second and draws it."',
    sayInstead: '"I\'d push a point every 4 seconds, match it to the road and draw the car a little behind. In a gap I show the age and then jump to the newest. I\'d test with a recorded tunnel trip."',
    why: 'Treats GPS and networks as unreliable and stays honest with the rider.',
  },
  start: { after: ['realtime', 'design-uber'], words: [['Position', 'where the car is, as the phone measures it'], ['Push gateway', 'a server that holds open lines to phones'], ['Map matching', 'to find the road that fits several points'], ['Token', 'a long random text that works like a key']] },
  check: ['A car leaves a tunnel and sends 30 saved positions at once. What should the rider’s map do?', 'Move the car to the newest position', 'Show all 30 positions one after the other', 'Ignore all 30 and wait for a new one', 'Stay at the last position before the tunnel', 'The rider wants to know where the car is now. The trip record still saves all 30.'],
  sources: [['Uber: Real-time push platform', 'https://www.uber.com/us/en/blog/real-time-push-platform/'], ['Microsoft Research: Map matching through noise', 'https://www.microsoft.com/en-us/research/publication/hidden-markov-map-matching-noise-sparseness/']],
  scenario: ['The parcel van goes back in time', 'A parcel app shows the van on a map. After each dead zone, the van drives slowly through streets that it left minutes ago. Customers miss the driver at the door.', 'What do you change?', 9, 'Show only the newest position after a gap', 10, 'The van moves to its real place at once. The old points go only to the trip record.', 'Show the time of the last position', 10, 'Customers see that the picture is old. But the van still plays the old streets after the gap.', 'Send a position each second', 'Now even more old points wait in the dead zone and play later.', 'A live map needs the newest point. A record needs all of them.'],
};
