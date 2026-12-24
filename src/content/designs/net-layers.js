import { bars, card, recap, seq, step, table, tip } from './helpers.js';

const m = (layerBytes, layerFault) => ({ layerBytes, layerFault });
export default {
  lesson: {
    title: 'Network Layers: One Order, Four Jobs',
    summary: 'Follow one cake order from a phone to a server, see what each layer adds, and use the layers to find a fault.',
    level: 'beginner',
    metrics: ['layerBytes', 'layerFault'],
    legend: [['req', 'the order'], ['res', 'the answer'], ['ping', 'a test'], ['kill', 'lost packet']],
    goals: [
      { text: 'Name the job of each network layer', step: 2 },
      { text: 'Calculate the bytes that the headers add', step: 4 },
      { text: 'Say what a router changes and what it keeps', step: 5 },
      { text: 'Use the OSI numbers that people use at work', step: 7 },
      { text: 'Test layer by layer to find a fault', step: 10 },
    ],
    steps: [
      step('One order', 'setup', 'One cake order leaves a phone',
        ['Asha has a small bakery in Pune. A customer opens the web page on a phone and orders a cake. The order goes to a server in another city.', 'On the way it uses Wi-Fi, a cable and some machines that the customer never sees. How does the order find the right server? And who checks that nothing is lost?'],
        m('—', '—'), card('The way of the order', ['phone → Wi-Fi → home router', '→ cable → router of the provider', '→ server of the bakery', '# each part has a different owner'])),
      step('One program', 'problem', 'One program cannot do it all',
        ['Suppose that the web browser does everything: radio waves, the way through the city, lost data and the order itself.', 'Then each new Wi-Fi type needs a new browser. Each game, mail program and shop needs the same radio code again. Nobody could keep that alive. The work must be cut into parts.'],
        m('—', 'hard to find'), table('A new Wi-Fi type arrives', ['must change'], [['One big program', 'bad:every app'], ['Work in layers', 'good:only the Wi-Fi part']])),
      step('Four jobs', 'solution', 'Four layers, one job each',
        ['The internet cuts the work into four <b>layers</b>. The application says what we want: one cake. Transport brings all the bytes, in order. Internet finds the machine. Link crosses one cable or one Wi-Fi.', 'Each layer uses only the one below. The browser does not know if it runs on Wi-Fi or on a cable. That is the gain.'],
        m('—', 'hard to find'), table('The four layers', ['job', 'example'], [['Application', 'what we want', 'HTTP'], ['Transport', 'all bytes, in order', 'TCP'], ['Internet', 'the right machine', 'IP'], ['Link', 'one cable or Wi-Fi', 'Ethernet']])),
      step('Envelopes', 'technique', 'Each layer adds an envelope',
        ['The order goes down through the layers of the phone. TCP puts it in an envelope with a port number. IP puts that in another envelope with the address of the server.', 'The link puts all of it in a last one for the next machine. The note on each envelope is a <b>header</b>. No layer opens the envelope of the layer above.'],
        m('58 bytes', 'hard to find'), card('What leaves the phone', ['Link: to the next machine', '· IP: to the server 203.0.113.9', '· · TCP: to port 443', '· · · HTTP: one cake, please'])),
      step('The cost', 'technique', 'What do the envelopes cost?',
        ['The order has 1,000 bytes. TCP adds 20, IP adds 20, and Ethernet adds 18. On the cable we count 1,058 bytes. So the envelopes take 5.5%.', 'Now send one single byte. The headers are still 58 bytes, and Ethernet fills the rest up to its smallest size of 64. That is why programs collect small messages before they send them.'],
        m('58 bytes', 'hard to find'), bars('Bytes on the cable', [['Order', 0.945, '1,000', 'green'], ['Headers', 0.055, '58', 'amber'], ['All', 1, '1,058', 'blue']]),
        ['insight', 'Optional header fields make the real number a little higher.']),
      step('Router', 'technique', 'A router opens only the outer envelopes',
        ['The home router gets the message. It takes off the link envelope, because that one was only for the Wi-Fi. It reads the IP address and chooses the next cable.', 'Then it puts on a new link envelope. The IP address of the server stays the same all the way. The router also lowers a small counter, so that a lost packet cannot run in circles for ever.'],
        m('58 bytes', 'hard to find'), table('At each router', ['old', 'new'], [['Link address', 'this machine', 'warn:next machine'], ['Address of the server', '203.0.113.9', 'good:the same'], ['Counter', '64', 'warn:63'], ['The order', 'closed', 'good:not read']])),
      step('Unpack', 'solution', 'The server opens them one by one',
        ['At the server, the way goes up. The link layer checks its envelope and removes it. IP sees: this is my address. TCP puts the parts in order and asks again for a lost one.', 'At the top, the web server reads: one cake, please. For it, the order looks as if it came straight from the browser. The answer goes the same way back.'],
        m('58 bytes', 'hard to find'), seq('Down, across, up', ['Browser', 'Router', 'Web server'], ['0>1 blue four envelopes', '1>2 blue new link envelope', '2>0 green cake confirmed'])),
      step('Numbers', 'insight', 'Why do people say “layer 7”?',
        ['An older model, called <b>OSI</b>, has seven layers. The internet does not run it. But people still use its numbers at work.', 'You need four of them. Layer 2 is the link, 3 is IP, 4 is TCP, and 7 is the application. Layers 5 and 6 have no clear place on the internet. The encryption, TLS, sits between 4 and 7.'],
        m('58 bytes', 'hard to find'), table('The numbers that people use', ['name', 'example'], [['Layer 7', 'application', 'HTTP'], ['Layer 4', 'transport', 'TCP, UDP'], ['Layer 3', 'network', 'IP'], ['Layer 2', 'data link', 'Ethernet, Wi-Fi']]),
        ['tip', 'QUIC does the work of TCP and of TLS, on top of UDP. A model helps you to think. It is not a law.']),
      step('Who reads', 'technique', 'Each machine reads up to its layer',
        ['A <b>switch</b> connects machines in one building. It reads only layer 2. A router reads layer 3. A load balancer can work on layer 4: it sees ports but not the order.', 'Or it works on layer 7 and reads the web request. Then it can send “/cakes” to one server and “/pay” to another. To read more means to do more work.'],
        m('58 bytes', 'hard to find'), table('Who sees what?', ['address', 'port', 'request'], [['Router', 'good:yes', 'no', 'no'], ['Layer 4 balancer', 'good:yes', 'good:yes', 'no'], ['Layer 7 balancer', 'good:yes', 'good:yes', 'good:yes']])),
      step('Too big', 'problem', 'Small messages pass, big ones vanish',
        ['Asha’s office uses a tunnel to the server. A tunnel adds one more envelope, here 60 bytes. A cable carries packets of at most 1,500 bytes.', 'A small order still fits. But a cake photo comes in full packets: 1,500 and 60 is 1,560. A machine on the way throws them away. The page opens, and the photo never comes.'],
        m('118 bytes', 'hard to find'), card('Does it fit?', ['small order: 300 + 60 = 360: yes', 'photo: 1,500 + 60 = 1,560: no', '! limit of the cable: 1,500', '= send at most 1,440 inside the tunnel'])),
      step('Test', 'solution', 'Test from the bottom to the top',
        ['“The site does not work” is no help. The layers give you an order of questions. Is the cable or Wi-Fi up? Does a ping to the address answer? Does the port open? Is the certificate good? What does HTTP say?', 'The first “no” shows the layer. For Asha, all small tests pass and only big packets fail. So the size is wrong, and she sets it to 1,440.'],
        m('118 bytes', 'found: packet size'), table('Asha tests', ['result'], [['Link: Wi-Fi is on', 'good:yes'], ['IP: ping answers', 'good:yes'], ['TCP: port 443 opens', 'good:yes'], ['HTTP: small page', 'good:yes'], ['IP: big packets', 'bad:no']]),
        ['warn', 'No ping answer does not prove a fault. Some networks block ping.']),
      recap([['Four layers, one job each.', 'What we want, all bytes, the right machine, one cable.'], ['Each layer adds a header.', 'A router changes the outer one and keeps the address of the server.'], ['Use the layers to find faults.', 'Test from the bottom. The first “no” shows the place.']],
        'Use this picture whenever a connection fails, or when somebody says “layer 4” or “layer 7”. You do not need the full OSI model.', m('58 bytes', 'found by test')),
    ],
  },
  story: `
p p 0,1.2 Phone
r b 1.6,1.2 yellow wifi Home Router
i b 3.1,1.2 purple globe Provider Router
s b 4.6,1.2 blue server Bakery Server
a b 0,-0.3 green smartphone Application|one cake, please
t b 1.6,-0.3 orange listOrdered Transport|TCP: all bytes
n b 3.1,-0.3 purple map Internet|IP: right machine
l b 4.6,-0.3 blue unplug Link|one cable
u b 3.1,2.7 orange package Tunnel|adds 60 bytes
links p<>r r<>i i<>s
1 +p +r +i +s
p #b orders a cake
s #b in another city
p<>r<>i<>s req 1
2
p #r does everything?
r #a new Wi-Fi type
p<>r req 0.6
3 -r -i -s +a +t +n +l
cut p>r r>i i>s
link p>a a>t t>n n>l
a #g what we want
l #g crosses one cable
p>a>t>n>l req 1
4
a #b the order
t #b + port 443
n #b + server address
l #b + next machine
p>a>t>n>l req 1.4
5
a #b 1,000 bytes
t #a + 20
n #a + 20
l #a + 18
p>a>t>n>l req 2
6 -a -t -n -l +r +i +s
cut p>a a>t t>n n>l
link p<>r r<>i i<>s
r #g new link envelope
i #g new link envelope
s #b same address
p<>r<>i<>s req 1.4
7
s #g opens 4 envelopes
p #g cake confirmed
p<>r<>i<>s res 1.6
8
r #b reads layer 3
s #b reads up to 7
p<>r<>i<>s req 1.2
9
r = Switch|layer 2
i = Router|layer 3
s = Balancer|layer 4 or 7
r #b link address
i #b IP address
s #b port or request
p<>r<>i<>s req 1.6
10 +u
cut i>s
link i>u u<>s
u #r 1,560 is too big
p #r no photo
u !
p<>r req 1.5
r<>i req 1.5
i>u req 1.5
u>s kill 1
11
u #g at most 1,440
p #g tests each layer
s #g photo arrives
p<>r<>i ping 1.2
i>u ping 1.2
u<>s ping 1.2
12 -u
link i<>s
cut i>u u>s
p #b adds envelopes
r #b changes the outer one
s #b opens them all
p<>r<>i<>s req 1.6
`,
  notes: {
    p: 'The phone of the customer. The order goes down through four layers here before it leaves.',
    r: 'The first router. It takes the link envelope off, reads the IP address and puts on a new one.',
    i: 'A router of the internet provider. It does the same work as the home router, for many people.',
    s: 'The machine of the bakery. It opens all envelopes and reads the order.',
    a: 'The top layer. It says what we want, for example with HTTP.',
    t: 'It brings all bytes in order and asks again for lost ones.',
    n: 'It finds the right machine by its IP address, across many networks.',
    l: 'It crosses exactly one cable or one Wi-Fi. The next link gets a new envelope.',
    u: 'A tunnel between the office and the server. It adds one more envelope to each packet.',
  },
  tips: [
    tip('One order', 'Clarify', 'Start with one message and name the machines on its way.', 'What happens between a tap on “Order” and the server?', 'I\'d follow one message: browser, Wi-Fi, some routers, then the server. I\'d leave out details at first, at the risk of being too simple. A trace of the path would show the real machines.', 'The phone connects to the server.', 'A concrete path is easier to discuss than a model.'),
    tip('One program', 'Trade-off', 'Say what layers cost too: more headers and more parts.', 'Why cut the network into layers at all?', 'I\'d say that each part can change alone: a new Wi-Fi needs no new browser. The cost is some extra bytes and work in each layer. I\'d test that idea by moving from cable to Wi-Fi during a download.', 'Because the standard says so.', 'Gives the reason, not only the names.'),
    tip('Four jobs', 'Whiteboard', 'Draw four boxes and write one verb in each: want, bring, find, cross.', 'Name the layers of the internet and their jobs.', 'I\'d name four: application, transport, internet and link. Each uses only the one below. The limits are not perfect in practice, so I\'d check a real packet capture when it matters.', 'There are seven, and I know a rhyme for them.', 'Jobs are more useful than a list of names.'),
    tip('Envelopes', 'Whiteboard', 'Draw boxes inside boxes. The order is the smallest one.', 'What does it mean that data is wrapped?', 'I\'d show that TCP adds ports, IP adds addresses and the link adds the next machine. Each layer costs bytes. I\'d open one packet in a capture tool and point at each header.', 'The data is encrypted by each layer.', 'Separates wrapping from encryption.'),
    tip('The cost', 'Scale', 'Do both sums: 1,000 bytes and 1 byte.', 'How much do headers cost?', 'I\'d count 58 bytes: 5.5% for a message of 1,000 bytes, but nearly everything for one byte. So I\'d group small messages, which adds a short wait. I\'d measure bytes on the cable, not in the app.', 'Headers are too small to matter.', 'Shows when a small fixed cost becomes large.'),
    tip('Router', 'Trap', 'Ask which address changes on the way. Only the link address does.', 'Which addresses change when a packet passes a router?', 'I\'d say the link address changes at each hop, and the IP address of the server stays. A home router also changes the sender address, which is called NAT and can confuse logs. I\'d compare two captures.', 'The router puts its own address as the target.', 'Many people mix up the two kinds of addresses.'),
    tip('Unpack', 'Story', 'Tell the way up as four short questions, one for each layer.', 'What does the server do with an incoming packet?', 'I\'d go up the layers: is it for this machine, for this port, is a part missing, what is asked? A fault can sit at each stop. I\'d look at counters of dropped packets for each layer.', 'The web server gets the packet from the cable.', 'Shows where each check happens.'),
    tip('Numbers', 'Signal', 'Use 2, 3, 4 and 7. Say openly that TLS has no clean number.', 'Is TLS on layer 4 or on layer 7?', 'I\'d say between them: it needs a stream below and protects the application above. The OSI model fits badly here, and a fight about it wastes time. I\'d ask which machine must read the data.', 'Layer 6, because the book says so.', 'Uses the model with sense and knows its limits.'),
    tip('Who reads', 'Trade-off', 'Ask what the machine must read to make its choice.', 'When do you need a layer 7 load balancer?', 'I\'d use it when the choice depends on the path or a cookie. It must open the encryption, which costs work and trust. If only ports matter, layer 4 is simpler. I\'d measure the added delay.', 'Always, because 7 is more than 4.', 'Connects the layer to a real need.'),
    tip('Too big', 'Debug', 'Remember the sign: small things work and big things hang.', 'A page opens, but large files hang over the VPN. Why?', 'I\'d think of packet size: the tunnel adds a header, and full packets no longer fit. It is easy to miss, because ping works. I\'d send pings of growing size and find the limit.', 'The server is overloaded by big files.', 'Knows a classic fault by its pattern.'),
    tip('Test', 'Debug', 'Go from the bottom up and stop at the first “no”.', 'A user says that the site does not work. How do you start?', 'I\'d test link, address, port, certificate and HTTP in this order. Each test takes seconds and cuts the problem in half. A blocked ping can mislead me, so I\'d confirm with the port test.', 'I restart the server and look if it helps.', 'A fixed order of tests is faster than guesses.'),
    tip('Recap', 'Signal', 'Close with the use of the model: change one part, find one fault.', 'Why should a developer know the network layers?', 'I\'d say for two things: to know which part can change alone, and to find faults fast. The model hides some mixed cases like QUIC. I\'d show it with one real capture of a page load.', 'You need them only for exams.', 'Ends with practical value.'),
  ],
  lens: {
    levels: ['Junior', 'SDE-1', 'SDE-2'],
    ask: 'What happens on the network when you open a web page?',
    twist: 'Ping works, small pages open, but photos never load over the VPN.',
    answer: 'The request goes down through four layers, and each adds a header. Routers change the link header and keep the IP address. For faults, test each layer from the bottom.',
    avoid: '"The browser connects to the server, and the server sends the page."',
    sayInstead: '"I\'d follow one request through application, transport, internet and link. If big packets vanish, I suspect the size limit in the tunnel. A smaller size costs a few more packets. I\'d prove it with pings of growing size."',
    why: 'Uses the layers as a tool to find a fault.',
  },
  start: { after: ['request-lifecycle'], words: [['Packet', 'one small part of the data on the network'], ['Header', 'the note that a layer adds in front of the data'], ['Router', 'a machine that sends packets to the next network'], ['Port', 'a number that names one program on a machine']] },
  check: ['A packet crosses three routers on its way to a web server. What is different at the end?', 'The link header is new', 'The address of the web server has changed', 'The order inside was read and written again', 'Each router added one more IP header', 'Each cable gets its own link header. The IP address of the server stays the same all the way.'],
  sources: [['RFC 1122: Requirements for internet hosts', 'https://www.rfc-editor.org/rfc/rfc1122'], ['Wikipedia: OSI model', 'https://en.wikipedia.org/wiki/OSI_model']],
  scenario: ['The branch office cannot send scans', 'A doctor’s office connects to the hospital through a new tunnel. The login page opens, and short notes arrive. Scans of ten megabytes stop after a second. Ping to the server is fine.', 'What do you check first?', 9, 'The packet size that fits through the tunnel', 11, 'Small packets pass and full ones do not. A lower size limit repairs the scans.', 'The login and the rights of the user', 7, 'The login works, and short notes arrive with the same user. That layer is good.', 'The Wi-Fi in the office', 'Notes and pages come through the same Wi-Fi without a problem.', 'When small messages pass and big ones vanish, look at the packet size.'],
};
