import { bars, card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (metricSeries, metricDead) => ({ metricSeries, metricDead });
export default {
  lesson: {
    title: 'Design Server Metrics Collection',
    summary: 'Collect numbers from thousands of servers, notice the one that is silent, and keep months of history on a small disk.',
    level: 'intermediate',
    metrics: ['metricSeries', 'metricDead'],
    legend: [['req', 'collector asks'], ['push', 'numbers'], ['write', 'save'], ['msg', 'list of servers'], ['kill', 'no answer'], ['heavy', 'too many series']],
    goals: [
      { text: 'Collect numbers with an agent and a pull', step: 3 },
      { text: 'Find new servers without a manual list', step: 4 },
      { text: 'Read a counter that starts again at zero', step: 5 },
      { text: 'Keep the number of series under control', step: 7 },
      { text: 'Raise an alarm for a server that is silent', step: 9 },
      { text: 'Calculate the disk and shrink old data', step: 10 },
    ],
    steps: [
      step('Slow shop', 'setup', 'The shop is slow. Which server?',
        ['It is 2 in the morning. Meera is on call for a shop with 40 servers. Her phone says: “Checkout is slow.”', 'One of the 40 servers may have a full disk or a busy processor. Meera must find it fast. To do that, she needs the same few numbers from all servers, for now and for the last hours.'],
        m('—', '—'), card('What Meera needs', ['processor, memory, disk of each server', 'now, and one hour ago', 'an alarm before customers call', '! 40 servers today, 2,000 next year'])),
      step('Log in', 'problem', 'Meera looks at each server by hand',
        ['Meera logs in to a server, looks at its numbers and logs out. One server takes a minute, so 40 servers take 40 minutes.', 'And she sees only the present. What was the disk doing when the trouble started? Nobody wrote it down. When she finds the bad server, many customers have left.'],
        m('none saved', 'no'), table('By hand', ['time', 'history'], [['1 server', '1 min', 'bad:none'], ['40 servers', 'bad:40 min', 'bad:none']])),
      step('Agent', 'technique', 'A small program on each server',
        ['Put a small program on each server: an <b>agent</b>. It reads the numbers that the system already has, such as processor time and free disk.', 'It shows them on a small web page of that server. Each line has a name and a number. The agent does not decide what is good or bad. That keeps it small and safe.'],
        m('500 for each server', 'no'), card('The page of Server 2', ['cpu_seconds_total 81240', 'disk_free_bytes 1200000000', 'requests_total 992100', '= about 500 lines like these'])),
      step('Pull', 'solution', 'The collector visits each server',
        ['A central program, the <b>collector</b>, reads each page every 15 seconds and saves the numbers with the time. This is a <b>pull</b>.', 'The agents could also send the numbers themselves, a push. Both work. With a pull, the collector knows whom it asked. If no answer comes, it knows that too.'],
        m('500 for each server', 'possible'), table('Pull or push', ['pull', 'push'], [['Who starts', 'collector', 'server'], ['Silent server', 'good:seen at once', 'warn:needs a list'], ['Job of 5 seconds', 'warn:may be missed', 'good:sends before it ends']]),
        ['insight', 'Prometheus, a popular collector, pulls. Its authors call this only slightly better than a push.']),
      step('New servers', 'technique', 'Nobody should edit a list',
        ['Before a sale, the shop starts 10 more servers. Meera’s list still has 40 names. The new servers work, but nobody watches them.', 'The platform that starts the servers knows them all. So the collector asks it for the list, again and again. This is <b>service discovery</b>. A new server appears in the graphs without any work by hand.'],
        m('500 for each server', 'possible'), seq('A new server appears', ['Platform', 'Collector', 'Server 41'], ['1>0 blue who is there?', '0>1 green 1 to 41', '1>2 blue numbers?', '2>1 green 500 lines'])),
      step('Counters', 'technique', 'A counter that falls to zero',
        ['There are two kinds of numbers. A <b>gauge</b> goes up and down, such as free disk. A <b>counter</b> only goes up, such as all requests since the start.', 'When a server starts again, its counter begins at zero. The collector sees the fall and knows: a restart, not minus one million requests. Meera looks at the growth each second, not at the raw counter.'],
        m('500 for each server', 'possible'), chart('curve', 'All requests since the start', { series: [{ label: 'counter', tone: 'blue', points: [[0, 0], [4, 800], [4.05, 0], [8, 800]] }], maxX: 8, maxY: 1000, xLabel: 'minutes', yMaxLabel: '1,000' }),
        ['tip', 'Here the graph falls once, but the growth is the same before and after: 200 each minute.']),
      step('User label', 'problem', 'One small label breaks the collector',
        ['A number can have labels, such as server or page. Each new combination is its own line of history, a <b>series</b>. A programmer adds the label user_id to one number.', 'The shop has 200,000 users. One series becomes 200,000 on each server. With 40 servers, that is 8 million. The collector runs out of memory, in the middle of the night.'],
        m('too many: 8 million', 'no'), card('The multiplication', ['1 number × 40 servers = 40 series', '× 200,000 users', '! = 8,000,000 series', 'before: 500 × 40 = 20,000 in total'])),
      step('Few values', 'solution', 'Labels with few values only',
        ['A label must have a small, known set of values: server, region, status code. A user name or an order number has no end.', 'Meera removes the label. The user number goes to the <b>logs</b>, where each line stands alone. The collector also gets a limit. If one server suddenly shows too many series, it refuses that page and raises an alarm.'],
        m('20,000', 'possible'), table('Label or log?', ['values', 'place'], [['server', 'good:40', 'good:label'], ['status code', 'good:about 10', 'good:label'], ['user_id', 'bad:200,000', 'info:log'], ['order number', 'bad:no end', 'info:log']])),
      step('Silent server', 'problem', 'A dead server raises no alarm',
        ['Meera has an alarm: “processor over 90% for 5 minutes”. Server 2 dies. It sends no number at all.', 'No number is not over 90%. The alarm stays quiet. On the graph, one of 40 lines just stops, and nobody sees that. The checkout loses a server, and the screen looks calm.'],
        m('20,000', 'no'), table('Alarm: processor over 90%', ['number', 'alarm'], [['Server 1', '35%', 'good:quiet'], ['Server 2, dead', 'bad:none', 'bad:quiet'], ['Server 3', '95%', 'good:rings']])),
      step('Watch silence', 'solution', 'No answer is also a number',
        ['After each visit, the collector writes one more number itself: <b>up</b>. It is 1 when the server answered and 0 when it did not.', 'A new alarm says: “up is 0 for 1 minute”. Server 2 now rings. A second alarm rings if a whole group has no numbers, for example because discovery lost it.'],
        m('20,000', 'yes'), table('The number “up”', ['14:00:00', '14:00:15', '14:00:30'], [['Server 1', 'good:1', 'good:1', 'good:1'], ['Server 2', 'good:1', 'bad:0', 'bad:0'], ['Server 3', 'good:1', 'good:1', 'good:1']])),
      step('Old data', 'tradeoff', 'Keep old numbers in less space',
        ['Next year: 2,000 servers. That is a million series, and 66,667 numbers a second. Meta reported 1.37 bytes for each number in its own store. At that size, 15 days need 118 GB.', 'For last year, nobody needs steps of 15 seconds. Keep one row for 5 minutes: count, sum, lowest, highest. Then delete the fine numbers.'],
        m('1 million', 'yes'), card('The sum', ['2,000 × 500 = 1,000,000 series', '÷ 15 s = 66,667 numbers a second', '× 86,400 s × 15 days = 86.4 billion', '= × 1.37 bytes ≈ 118 GB', '# 5 minutes: 20 numbers become 4']),
        ['warn', 'An average alone hides a short peak. Keep the highest value too.']),
      recap([['Agent and pull.', 'A small program shows the numbers, and a collector visits each server on the list.'], ['Few label values.', 'Each combination is a series, so user numbers belong in the logs.'], ['Silence is a signal.', 'Save if a server answered, and raise an alarm when it did not.']],
        'Use this to watch many machines or programs with numbers. To follow one request or one user, use traces and logs.', m('under control', 'yes')),
    ],
  },
  story: `
a b 0,-0.2 blue server Server 1
b b 0,1.2 blue server Server 2
e b 0,2.6 blue server Server 3
k b 1.8,1.2 orange inbox Collector|visits each server
p b 1.8,2.7 purple listChecks Platform|knows all servers
t d 3.3,1.2 database Number Store
g b 3.3,2.7 green scroll Log Store|one line for each event
al b 3.3,-0.2 yellow bell Alarm Rules
m p 4.7,0.6 Meera
links m>a m>b m>e
1 +a +b +e +m
m #r checkout is slow
b #a is it this one?
m>b req 0.6
2
m #r 40 minutes
a #b no history
m>a req 1
m>b req 1
m>e req 1
3
cut m>a m>b m>e
a = Server 1|with an agent
b = Server 2|with an agent
e = Server 3|with an agent
a #g 500 lines
b #g 500 lines
e #g 500 lines
4 +k +t
link k<>a k<>b k<>e k>t t>m
k #g each 15 seconds
k<>a req 1.2
k<>b req 1.2
k<>e req 1.2
k>t write 1.5
t>m push 1
5 +p
link p>k
e = Server 41|just started
e #g found alone
p #g sends the list
p>k msg 1
k<>e req 1.5
k<>a req 1
k>t write 1.5
t>m push 1
6
b #a started again: 0
t #g growth: 200 a minute
k<>b req 1.5
k<>a req 1
k>t write 1.5
t>m push 1
7
b #r adds user_id
k #r out of memory
k !
t #r 8 million series
k<>b heavy 7
k<>a heavy 5
k<>e heavy 5
k>t heavy 6
8 +g
link b>g
k #g refuses too many
g #g holds user numbers
t #g 20,000 series
b>g write 1.5
k<>a req 1
k<>b req 1
k<>e req 1
k>t write 1.2
9 +al -g
cut b>g
link t>al al>m
b !!
b #r dead
al #r no number: quiet
m #b sees nothing
k<>a req 1
k>b kill 1
k<>e req 1
k>t write 1
10
b !!
k #g writes up = 0
al #g rings after 1 minute
m #g knows: Server 2
k>b kill 1
k<>a req 1
k>t write 1
t>al push 1
al>m push 1
11
t #g 118 GB for 15 days
k #b 66,667 a second
k<>a req 3
k<>b req 3
k<>e req 3
k>t write 5
t>al push 1
t>m push 1
12
p #g finds servers
k #g pulls, writes up
t #g fine now, coarse later
al #g hears silence too
p>k msg 0.6
k<>a req 1
k<>b req 1
k<>e req 1
k>t write 1.2
t>al push 0.8
al>m push 0.5
t>m push 0.8
`,
  notes: {
    a: 'One of the servers of the shop. A small agent shows its numbers on a page.',
    b: 'The server that causes trouble in this lesson: it restarts, gets a bad label, and dies.',
    e: 'Another server. In one step it is new, and the collector finds it without help.',
    k: 'It visits each server every 15 seconds, saves the numbers, and notes who did not answer.',
    p: 'The platform that starts and stops servers. It always has the true list.',
    t: 'It keeps each number with its time. Old data becomes one row for 5 minutes.',
    g: 'The place for details without end, such as user and order numbers.',
    al: 'Rules that look at the numbers and call a person. They must also react to missing numbers.',
    m: 'The engineer on call. She needs the bad server, not 40 pages.',
  },
  tips: [
    tip('Slow shop', 'Clarify', 'Ask how many servers, how fresh, and how long to keep the numbers.', 'What do you ask before you design metrics for thousands of servers?', 'I\'d ask for the number of servers, the delay that on-call people accept, and how long history must stay. Finer steps cost disk, so I\'d agree on 15 seconds first and measure if that is enough.', 'I install a tool and add dashboards.', 'Three numbers fix the size of the whole system.'),
    tip('Log in', 'Story', 'Tell it as a night: 40 servers, one minute each, no history.', 'Why is a login to each server not good enough?', 'I\'d say it fails twice: it takes 40 minutes, and it shows only the present. I\'d still keep login for the last step. The proof is a drill where I measure the time to find a full disk.', 'A script that logs in to all servers solves it.', 'Shows the need for history and not only for speed.'),
    tip('Agent', 'Design', 'Keep the agent simple: it reads and shows. It does not decide.', 'What does the program on each server do, and what does it not do?', 'I\'d let it read system numbers and show them, nothing more. Rules stay in the centre, so I can change them once. The risk is an agent that eats memory, so I\'d limit it and measure it.', 'The agent checks limits and sends the emails.', 'A simple agent is safe to run on every machine.'),
    tip('Pull', 'Trade-off', 'Say that both work. Then name the case where each one is better.', 'Do servers push their numbers, or does a collector pull them?', 'I\'d pull, because a missing answer tells me that a server is silent. Short jobs end before a visit, so they push. The cost is that the collector must reach each server, and I\'d test that path.', 'Push is wrong, pull is the only good way.', 'Gives a reason and an exception, not a belief.'),
    tip('New servers', 'Scale', 'Ask who knows the truth about running servers. Read the list from there.', 'Servers start and stop all day. How does the collector know them?', 'I\'d read the list from the platform that starts them, each 30 seconds. If the platform is down, I keep the last list, which can be old. I\'d alert when the number of targets falls suddenly.', 'The team adds each new server to a file.', 'Removes the manual step that people forget.'),
    tip('Counters', 'Whiteboard', 'Draw a line that climbs, falls to zero and climbs again.', 'A request counter suddenly falls to zero. What do you show?', 'I\'d show the growth each second and treat a fall as a restart. We may lose the few requests just before it, which is a small error. I\'d test it by restarting a server under load.', 'I draw the raw counter, and it shows an outage.', 'Separates a restart from a real loss of traffic.'),
    tip('User label', 'Trap', 'Multiply the values of all labels. The result is the number of series.', 'The metrics store ran out of memory after a small release. Why?', 'I\'d look for a new label with many values, such as a user ID. One number times 40 servers times 200,000 users is 8 million series. I\'d check the count of series for each metric to prove it.', 'The store needs more memory, so I double it.', 'Knows that labels multiply and do not add.'),
    tip('Few values', 'Design', 'Give each kind of data one home: labels for groups, logs for single cases.', 'Support needs numbers for one user. Where do they come from?', 'I\'d take them from the logs, where a user ID costs one field. That search is slower than a graph, which is the price. I\'d also set a series limit and test that a bad page is refused.', 'I add the user ID as a label for a short time.', 'Protects the store and still answers the question.'),
    tip('Silent server', 'Debug', 'Ask what the rule does when there is no data at all.', 'A server was dead for an hour, and no alarm rang. What went wrong?', 'I\'d check how the rule treats missing data. No number is never over 90%, so it stays quiet. More alarms add noise, so I\'d add just one for silence and test it by stopping a server.', 'The limit of 90% was too high.', 'Finds the gap between a bad value and no value.'),
    tip('Watch silence', 'Verify', 'Name both cases: one server is silent, or the whole group is gone.', 'How do you make sure that a silent server raises an alarm?', 'I\'d save a number that says if the visit worked and alert when it is 0 for a minute. A short network fault can ring falsely, so I wait a little. I\'d stop a server each month to prove it.', 'I look at the dashboard each morning.', 'Turns silence into data that a rule can read.'),
    tip('Old data', 'Trade-off', 'Do the sum aloud: series, seconds, bytes. Then shrink the old part.', 'How much disk do metrics of 2,000 servers need?', 'I\'d count a million series at 15 seconds: 66,667 numbers a second, about 118 GB for 15 days at 1.37 bytes. Older data gets 5-minute rows. We lose detail, so I\'d keep the highest value and test a short peak.', 'Disk is cheap, so I keep everything for ever.', 'Shows a real number and a plan for old data.'),
    tip('Recap', 'Signal', 'Say the three ideas, then offer to stop a server as the test.', 'Summarize your metrics design. What do you test first?', 'I\'d sum it up as agents that a collector visits, labels with few values, and an alarm for silence. The main cost is lost detail in old data. First I\'d stop a server and measure the time to the alarm.', 'It is Prometheus with some graphs.', 'Ends with a test that proves the most important promise.'),
  ],
  lens: {
    levels: ['SDE-2', 'Senior', 'SRE'],
    ask: 'Design a system that collects metrics from thousands of servers.',
    twist: 'A server dies without a word, and a new label has a million values.',
    answer: 'Run a small agent on each server, let a collector find and visit them, and save if each visit worked. Keep label values few, and shrink old data.',
    avoid: '"Each server sends its numbers, and I alert when one is too high."',
    sayInstead: '"I\'d pull from a discovered list, so a missing answer is a signal. Labels stay small, or the series multiply. Short jobs need a push, which adds a part. I\'d test it by stopping a server."',
    why: 'Covers silence and growth, the two ways such systems fail.',
  },
  start: { after: ['observability', 'service-discovery'], words: [['Metric', 'a number about a system that you save again and again'], ['Agent', 'a small program that reads the numbers of one server'], ['Label', 'a name and a value that say what a number belongs to'], ['Series', 'the history of one number with one set of labels']] },
  check: ['An alarm says “disk over 90%”. A server loses its power. What does the alarm do?', 'Nothing, because no number arrives', 'It rings, because the server is down', 'It rings after the disk is full', 'It shows 0% and then rings', 'The rule compares numbers. A dead server sends none, so you need a second rule for silence.'],
  sources: [['Prometheus: Frequently asked questions', 'https://prometheus.io/docs/introduction/faq/'], ['Gorilla: a fast, in-memory time series database', 'https://www.vldb.org/pvldb/vol8/p1816-teller.pdf']],
  scenario: ['The fridge that warmed up in silence', 'A food store watches 300 fridges. An alarm rings above 8 degrees. One fridge loses its power, and its sensor too. The food is lost, and no alarm came.', 'What do you change?', 9, 'Add an alarm for a sensor that does not answer', 10, 'The collector knows whom it asked. A fridge without an answer rings after a short time.', 'Lower the limit to 6 degrees', 9, 'Warm fridges ring sooner. A fridge that sends nothing still stays quiet.', 'Collect the numbers each second', 'More numbers from the good fridges. The dead sensor still sends none.', 'A rule on values cannot see missing values. Silence needs its own rule.'],
};
