import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (friendPlace, friendLoad) => ({ friendPlace, friendLoad });
export default {
  lesson: {
    title: 'Design Nearby Friends',
    summary: 'Show friends on a map while everybody moves, without old places, empty batteries or friends who did not agree.',
    level: 'intermediate',
    metrics: ['friendPlace', 'friendLoad'],
    legend: [['req', 'question'], ['write', 'new place'], ['push', 'place for a friend'], ['msg', 'last known place'], ['kill', 'blocked place']],
    goals: [
      { text: 'Send each new place only to the friends who look', step: 2 },
      { text: 'Choose when a phone sends its place', step: 4 },
      { text: 'Never show an old place as a new one', step: 7 },
      { text: 'Stop sharing at once, on the server', step: 9 },
      { text: 'Calculate the messages of 10 million users', step: 10 },
    ],
    steps: [
      step('Festival', 'setup', 'Two friends in a crowd',
        ['Nina arrives at a music festival. Two friends, Omar and Lea, are there already. The band starts in ten minutes. Nina opens the map to find them.', 'A café stays in one place, so a search can prepare its answer. Friends walk. An answer that is one minute old can send Nina to the wrong stage.'],
        m('—', '—'), card('What the app must do', ['show friends who share their place', 'follow them while they walk', 'use little battery', '! show nobody who said no'])),
      step('Ask all', 'problem', 'Nina’s phone asks again and again',
        ['The first idea: each second, Nina’s phone asks the server for the places of all her 400 friends.', 'Most friends are at home or do not share. So nearly every answer is “nothing new”. The server searches 400 names each second, for each person who opens the map. It works hard and learns little.'],
        m('seconds old', 'asks all friends'), table('One question, 400 friends', ['friends', 'useful'], [['Do not share', '360', 'bad:no'], ['Share, stand still', '38', 'warn:no news'], ['Share and moved', '2', 'good:yes']])),
      step('Own channel', 'solution', 'One channel for each person',
        ['Turn it around. Each person has a <b>channel</b>, like a small radio station. Omar’s phone sends his place to his channel when he moves.', 'When Nina opens the map, her server connection listens to the channels of friends who share. Omar’s new place goes to Nina at once. A friend who does not move costs nothing.'],
        m('fresh', 'only news'), seq('Omar takes a few steps', ['Omar', 'Channel', 'Nina'], ['2>1 blue listen to Omar', '0>1 green new place', '1>2 green new place']),
        ['insight', 'The channel keeps nothing. If a place gets lost, the next one replaces it.']),
      step('Distance', 'technique', 'Measure the distance, not the map square',
        ['Search for cafés cuts the map into squares and looks in the near ones. For friends, that is a trap. Omar can stand 10 metres away, on the other side of a line.', 'We do not need squares. The list of friends is short and known. So we calculate the <b>distance</b> to each one, and show those within 2 km.'],
        m('fresh', 'only news'), table('Near Nina?', ['same square', 'distance'], [['Omar', 'bad:no', 'good:10 m'], ['Lea', 'good:yes', 'good:300 m'], ['Sam', 'good:yes', 'warn:4 km']])),
      step('When to send', 'tradeoff', 'Send after a distance or a time',
        ['Each measurement and message uses battery. If Omar’s phone sends each second, it is empty before the band ends.', 'So the phone sends when Omar has moved 100 metres, or when 5 minutes have passed. The first of the two decides. Lea sits on the grass. Her phone sends only one message each 5 minutes.'],
        m('about 100 m', 'small'), table('What each friend sends in 10 minutes', ['moves', 'messages'], [['Omar walks', '700 m', 'info:7'], ['Lea sits', '0 m', 'good:2'], ['Each second', 'any', 'bad:600']]),
        ['tip', 'The open app OwnTracks uses 100 m and 300 seconds by default.']),
      step('Last place', 'technique', 'Keep the last place of each person',
        ['A channel only carries news. Nina opens the map while Lea sits still. For up to 5 minutes, Lea is missing.', 'So the server also saves the <b>last place</b> of each person, with its time. It keeps one row, not a history. When the map opens, Nina first gets the saved places. Then the channels bring the news.'],
        m('about 100 m', 'small'), card('One row for Lea', ['who: Lea', 'where: main meadow', 'when: 20:41', '# each new place replaces the row'])),
      step('Lost phone', 'problem', 'Omar’s phone is silent, the map is not',
        ['Thousands of phones fill the network, and Omar’s phone has no signal. He walks to the food trucks. His last row still says “main stage”.', 'Nina’s map shows Omar at the main stage. She pushes through the crowd, but he left 20 minutes ago. The map did not lie about the place. It hid the time.'],
        m('old: 20 min', 'small'), table('Omar at 21:05', ['place', 'time'], [['Real', 'food trucks', '21:05'], ['Saved row', 'bad:main stage', 'bad:20:45']])),
      step('Show the age', 'solution', 'A place needs a time and an end',
        ['The map now shows the age: “Omar, 4 min ago”. After 10 minutes without news, the row ends and Omar leaves the map. We choose 10 minutes for this app.', 'A store can delete ended rows a little late. So the server also reads the time in the row. An old row counts as no row.'],
        m('marked with its age', 'small'), table('What Nina sees', ['age', 'on the map'], [['News now', '0 min', 'good:Omar'], ['Some silence', '4 min', 'warn:Omar, 4 min ago'], ['Long silence', '11 min', 'info:nothing']]),
        ['warn', 'The end must be longer than the 5 minutes between two messages. If not, people who sit still disappear.']),
      step('Still visible', 'problem', 'Omar stops, but Nina still sees him',
        ['Omar wants to buy a surprise gift for Nina. He turns off sharing. His phone sends no more places.', 'But the last row is still there, and Nina’s map shows him in front of the gift shop. The app on Omar’s phone obeyed. The server did not know that the permission had ended.'],
        m('shown without consent', 'small'), card('Where the place still is', ['Omar’s phone: stopped', '! last row: gift shop, 1 min ago', '! Nina’s screen: gift shop'])),
      step('Check consent', 'solution', 'The server checks before each message',
        ['When Omar turns sharing off, the server saves the rule and deletes his last row. It also tells open maps to remove him.', 'From now on, the server checks the rule each time before it sends a place. It does not trust the app to hide him. A place that still arrives late from his phone is dropped.'],
        m('hidden, as he asked', 'small'), card('Omar turns sharing off', ['1. save the rule: Omar shares with nobody', '2. delete his last row', '3. tell open maps: remove Omar', '4. drop each late place']),
        ['tip', 'Phones also let a person give only an approximate place. Show it as a wide circle.']),
      step('The load', 'tradeoff', 'How many messages is that?',
        ['Say 10 million people share, and each phone sends each 30 seconds. That is 333,333 places a second. Each person has 40 friends who also share: 13.3 million pushes a second.', 'But only friends with an <b>open map</b> need the push. If that is 1 in 10, about 1.3 million remain. We split the channels over many servers, by person.'],
        m('marked with its age', '1.3 million a second'), bars('Pushes each second (example numbers)', [['Places in', 0.03, '333,333', 'blue'], ['To all 40', 1, '13.3 million', 'red'], ['Map open', 0.1, '1.3 million', 'green']])),
      recap([['Push, do not ask.', 'Each person has a channel, and only friends with an open map listen.'], ['A place has a time.', 'Show the age, and remove the place when it is too old.'], ['Consent is on the server.', 'Delete the last place and check the rule before each message.']],
        'Use this for people or things that move and are watched by a few others. For places that stand still, such as cafés, use a map index.', m('marked with its age', 'only open maps')),
    ],
  },
  story: `
o p 0,0.4 Omar
l p 0,2.2 Lea
s b 1.6,1.3 blue server Place Server|takes new places
c b 3.1,1.3 purple radio Channels|one for each person
d d 1.6,2.8 database Last Places
r b 1.6,-0.3 yellow shield Sharing Rules|who may see whom
n p 4.6,1.3 Nina
links o..n l..n o>s l>s
1 +o +l +n
n #b where are they?
o #b walks
l #b sits on the grass
o>n push 0.5
2 +s
cut o..n l..n
link n<>s
s #r searches 400 names
s !
n #a asks each second
n<>s req 6
o>s write 0.8
3 +c
cut n>s
link s>c c>n
c #g sends only news
n #g sees each move
o>s>c write 1.2
c>n push 1.2
4
o #a in the next square
n #g Omar: 10 m away
o>s>c write 1
l>s>c write 0.5
c>n push 1.2
5
o #g moved 100 m: send
l #b sits: 1 in 5 minutes
o>s>c write 1.4
l>s write 0.2
c>n push 1
6 +d
link s>d d>c
d #g last place and time
n #g sees Lea at once
s>d write 1
d>c msg 1
c>n push 1.2
l>s write 0.3
7
cut o>s
o !!
o #r no signal
d #r Omar: 20 min old
n #r walks to the wrong stage
d>c msg 0.8
c>n push 0.8
8
o !!
d #g too old: no row
n #g Omar, 4 min ago
d>c msg 0.8
c>n push 0.8
l>s write 0.3
9
link o>s
o #a sharing is off
d #r gift shop, 1 min ago
n #r still sees Omar
d>c msg 1
c>n push 1
10 +r
link r>s
r #g Omar: nobody
d #g his row is deleted
n #b Omar is hidden
r>s msg 1
o>s kill 0.6
l>s>c write 0.5
c>n push 0.5
11
c #a 1.3 million a second
s #b 333,333 places in
o>s>c write 4
l>s>c write 4
c>n push 5
12
c #g only open maps
d #g place, time, end
r #g checked each time
o>s>c write 1
l>s write 0.3
s>d write 0.8
r>s msg 0.6
d>c msg 0.5
c>n push 1.2
`,
  notes: {
    o: 'A friend who walks. His phone sends his place when he moves far enough.',
    l: 'A friend who sits still. Her phone sends a place only once in 5 minutes.',
    s: 'It takes new places, checks the sharing rules, saves the last place and passes the news on.',
    c: 'One channel for each person. A friend with an open map listens to it. It keeps no old messages.',
    d: 'One row for each person: the last place and its time. An old row ends and is not shown.',
    r: 'The list of who shares with whom. The server reads it before each message.',
    n: 'She looks for her friends. Her map listens only while it is open.',
  },
  tips: [
    tip('Festival', 'Clarify', 'Ask how fresh a place must be, and who may see it. Both answers change the design.', 'What do you ask before you design a map of nearby friends?', 'I\'d ask how old a place may be, how many friends share, and how a person stops. Fresher places cost battery, so I\'d agree on a limit first and test it on a real walk.', 'I store all places in a table and search it.', 'Freshness and consent decide most of this design.'),
    tip('Ask all', 'Trap', 'Count the useful answers. If most are empty, the direction is wrong.', 'Why not let the phone ask for all friends each second?', 'I\'d avoid it, because nearly every answer is empty and the cost grows with friends and open maps. It is simple, so I\'d accept it for a small test and measure the share of empty answers.', 'Polling is fine if I add enough servers.', 'Names wasted work as the reason to push.'),
    tip('Own channel', 'Design', 'Say what the channel does not do: it keeps no messages.', 'How does a friend\'s new place reach my open map?', 'I\'d give each person a channel and let open maps listen to it. A message can get lost, which is a fair price, because the next place replaces it. I\'d monitor the delay from phone to map.', 'I save each place in a queue and deliver all of them.', 'Picks loose delivery on purpose for data that gets old fast.'),
    tip('Distance', 'Trap', 'Draw two people on both sides of a line. They are near, but in different squares.', 'Do you need a geohash to find which friends are near?', 'I\'d skip it, because my friend list is short and I can calculate each distance. Map squares help when I search strangers. The cost is one small sum for each friend, and I\'d test two people at a border.', 'All friends in my geohash are my near friends.', 'Uses the known list and avoids the border error.'),
    tip('When to send', 'Trade-off', 'Offer two limits, distance and time, and say that the first one wins.', 'How often should a phone send its place?', 'I\'d send after 100 metres or 5 minutes, whichever comes first. A person who sits costs almost nothing, but the map can be 100 metres wrong. I\'d measure battery use over a full evening.', 'Every second, so that the map is exact.', 'Balances battery and freshness with a clear rule.'),
    tip('Last place', 'Whiteboard', 'Draw the store beside the channel: one holds the past, one brings the news.', 'I open the map and a friend sits still. How do I see them?', 'I\'d read the last saved place first and then listen for news. It adds one write for each message, but the map is full at once. I\'d test the gap between the read and the first news.', 'The map waits until each friend moves.', 'Joins a saved state with a live stream.'),
    tip('Lost phone', 'Debug', 'Ask for the time of the data before you look for a bug in the map.', 'The map shows a friend at a place that they left. What do you check?', 'I\'d compare the time of the saved place with now. A silent phone sends no goodbye, so the row stays. The risk is that users trust it, so I\'d log the age of each place we show.', 'The GPS of the phone must be broken.', 'Finds a missing time and not a wrong position.'),
    tip('Show the age', 'Design', 'Give each place an end time that is longer than the send interval.', 'How do you handle a friend whose phone lost its signal?', 'I\'d show the age and hide the friend after 10 minutes. The limit must be longer than the 5 minutes between messages, or people who sit still vanish. I\'d test it with a phone in flight mode.', 'I delete the friend after 30 seconds of silence.', 'Links the end time to the send interval.'),
    tip('Still visible', 'Trap', 'Follow the data: name each copy that remains after the user says stop.', 'A user turns sharing off. Where can their place still be?', 'I\'d list the copies: the saved row, open maps and messages on the way. The app alone can\'t remove them, which is a privacy risk. I\'d test it with a friend\'s map open at that moment.', 'The app stops sending, so the user is hidden.', 'Thinks of all copies and not only of the sender.'),
    tip('Check consent', 'Design', 'Say it in one line: save the rule, delete the row, tell the open maps.', 'Where do you enforce who may see a person?', 'I\'d enforce it on the server before each push, and delete the last place when sharing ends. It costs one check for each message, so I\'d cache the rule and test that a change clears the cache.', 'The app hides friends who do not share.', 'Puts privacy where a changed app cannot avoid it.'),
    tip('The load', 'Scale', 'Multiply people, interval and friends. Then ask who really looks.', 'Ten million people share. How many pushes do you expect each second?', 'I\'d get 333,333 places a second and 13.3 million pushes with 40 friends each. Most friends don\'t look, so I\'d push only to open maps. The risk is a big evening, so I\'d load test at three times that.', 'One strong server can send them all.', 'Shows the sum and then removes the useless part.'),
    tip('Recap', 'Signal', 'Close with the three ideas, then name the privacy test.', 'Summarize your design for nearby friends. What do you test first?', 'I\'d sum it up as a channel for each person, a last place with an end, and consent on the server. The cost is a map that can be 100 metres behind. First I\'d test that a stop hides a person at once.', 'It is a map with live dots.', 'Ends with the failure that hurts a person most.'),
  ],
  lens: {
    levels: ['SDE-1', 'SDE-2', 'Senior'],
    ask: 'Design a map that shows which of my friends are near me now.',
    twist: 'A friend loses signal, and another one stops sharing.',
    answer: 'Give each person a channel, push new places to open maps, and save one last place with an end time. Check consent on the server before each push.',
    avoid: '"I put all friends in a geohash index and search my square."',
    sayInstead: '"I\'d push each friend\'s new place through their own channel and calculate the distance. Each place has an age and an end. The cost is a small delay, and I\'d test a silent phone and a stop of sharing."',
    why: 'Treats people as moving, silent at times, and in control of their data.',
  },
  start: { after: ['realtime', 'design-nearby-places'], words: [['Channel', 'a named line that carries messages to all who listen'], ['Last place', 'the newest saved position of a person'], ['End time', 'the moment when a saved place no longer counts'], ['Consent', 'the permission of a person to show their place']] },
  check: ['Phones send a place after 100 m or 5 minutes. A saved place ends after 2 minutes. What goes wrong?', 'Friends who sit still disappear', 'Friends who walk fast disappear', 'The map shows places that are too old', 'The battery of each phone is empty sooner', 'A person who sits sends only once in 5 minutes, so the place ends 3 minutes before the next one comes.'],
  sources: [['Redis: Pub/Sub', 'https://redis.io/docs/latest/develop/pubsub/'], ['Android: Location and battery life', 'https://developer.android.com/develop/sensors-and-location/location/battery']],
  scenario: ['Dog walkers vanish from the map', 'A dog walking app shows walkers to dog owners. When a walker rests on a bench, the owner sees an empty map and calls support. Phones send a place after 50 metres.', 'What do you change?', 5, 'Also send a place each few minutes without movement', 5, 'The walker who rests still gives a sign of life, and the battery cost is small.', 'Never remove a saved place', 7, 'The bench stays on the map. But a walker who went home stays there too.', 'Send a place each second', 'The map is full, but the phones are empty before the walk ends.', 'Silence can mean “no movement” or “no phone”. A slow, regular message tells them apart.'],
};
