import { card, chart, recap, seq, step, table, tip } from './helpers.js';

const m = (lanAddress, lanSafe) => ({ lanAddress, lanSafe });
export default {
  lesson: {
    title: 'The Local Network: Address, Neighbours, Way Out',
    summary: 'Open a laptop in a library and see how it gets an address, finds its neighbours and reaches the internet.',
    level: 'beginner',
    metrics: ['lanAddress', 'lanSafe'],
    legend: [['ping', 'question to everybody'], ['msg', 'answer'], ['req', 'request to a web site'], ['poison', 'false answer'], ['kill', 'refused']],
    goals: [
      { text: 'Explain how a laptop gets its address', step: 2 },
      { text: 'Tell an IP address from a hardware address', step: 4 },
      { text: 'Find the hardware address of a neighbour', step: 5 },
      { text: 'Send a packet out through the router', step: 7 },
      { text: 'Calculate if a network has enough addresses', step: 8 },
    ],
    steps: [
      step('Laptop opens', 'setup', 'A new laptop in the library',
        ['Daniel sits down in a library in Leeds and opens his laptop. He chooses the Wi-Fi and types the password. After some seconds, the web page of the catalogue opens.', 'What happened in these seconds? The laptop came as a stranger. It knew no address, no neighbour and no way out. It had to ask for all three.'],
        m('none', '—'), card('What the laptop needs', ['its own address', 'the address of the way out', 'a helper that knows names', '# nobody typed any of these'])),
      step('No address', 'problem', 'Without an address, nobody can answer',
        ['The laptop could send a request now. But where should the answer go? Each machine on the network needs its own <b>IP address</b>. No two may have the same one.', 'Daniel could type one by hand. If a visitor beside him types the same one, both lose their connection. For 200 visitors a day, that cannot work.'],
        m('none', '—'), table('Addresses by hand', ['address', 'result'], [['Daniel', '192.168.1.20', 'bad:clash'], ['Visitor', '192.168.1.20', 'bad:clash'], ['Another one', '192.168.7.3', 'bad:wrong network']])),
      step('Ask for one', 'solution', 'Shout, and one machine answers',
        ['The laptop sends a message to everybody: “Is there anyone who gives out addresses?” A small service answers. This service is called <b>DHCP</b>. In a home, it runs on the router.', 'It offers 192.168.1.20. The laptop says: “I take that one.” The service confirms and writes it down. Now nobody else gets this address.'],
        m('192.168.1.20', '—'), seq('Four short messages', ['Laptop', 'DHCP service'], ['0>1 blue who gives addresses?', '1>0 green take 192.168.1.20', '0>1 blue I take it', '1>0 green it is yours'])),
      step('Lease', 'technique', 'The address is only a loan',
        ['The laptop gets the address for a fixed time, here one day. This loan is a <b>lease</b>. At half of the time, the laptop asks to keep it. If the laptop is gone, the address becomes free again.', 'Two more things come with it. One is the address of the router, the way out. The other is the address of the DNS server, which knows names.'],
        m('192.168.1.20, 24 h', '—'), card('What the laptop got', ['my address: 192.168.1.20', 'way out: 192.168.1.1', 'names: 192.168.1.1', 'lease: 24 h, ask again after 12 h'])),
      step('Two addresses', 'insight', 'Why does a laptop have two addresses?',
        ['The network card of the laptop has a second address, the <b>MAC address</b>. It names the card. The IP address says in which network the machine is.', 'It is like a name and a place to stay. Daniel’s name goes with him to each city. His hotel room changes. Inside one building, machines deliver by MAC address. Between networks, only the IP address helps.'],
        m('192.168.1.20, 24 h', '—'), table('Two addresses', ['example', 'used'], [['MAC', 'a4:5e:60:c1:09:7b', 'inside one network'], ['IP', '192.168.1.20', 'across all networks']]),
        ['insight', 'Software can change a MAC address. Many phones use a random one to protect the user.']),
      step('Ask name', 'technique', 'Who has this address?',
        ['Daniel wants to print. The printer has the IP address 192.168.1.30. But the cable needs a MAC address. So the laptop asks everybody: “Who has 192.168.1.30?”', 'Only the printer answers: “I do, and this is my MAC address.” This question is called <b>ARP</b>. The laptop keeps the answer for some minutes, so it need not ask each time.'],
        m('192.168.1.20, 24 h', 'nobody checks'), seq('One question to all', ['Laptop', 'Printer', 'Others'], ['0>1 blue who has .30?', '0>2 blue who has .30?', '1>0 green I do: 3c:2a:f4…', '0>1 green print this'])),
      step('Switch', 'technique', 'The switch learns who sits where',
        ['A <b>switch</b> connects the machines of the building. It has many sockets. At the start it knows nothing. When a message arrives, it reads the sender and notes: “This card sits at socket 2.”', 'If it does not know the target, it sends the message to all other sockets. After a short time, it has seen everybody. Then each message goes only where it must.'],
        m('192.168.1.20, 24 h', 'nobody checks'), table('What the switch wrote down', ['socket', 'learned from'], [['Laptop', '2', 'its ARP question'], ['Printer', '5', 'its answer'], ['Router', '1', 'its first message'], ['New machine', 'warn:unknown', 'ask all sockets']])),
      step('Way out', 'solution', 'A far server: give it to the router',
        ['The catalogue has the address 203.0.113.9. The laptop compares it with its own: 192.168.1. No, this one is not in our network. So the message must go to the way out, the router.', 'The laptop asks for the MAC address of the <b>router</b>, not of the server. The envelope says “to the router”. The letter inside still says “to 203.0.113.9”.'],
        m('192.168.1.20, 24 h', 'nobody checks'), table('Where does it go?', ['IP target', 'MAC target'], [['To the printer', '192.168.1.30', 'good:printer'], ['To the catalogue', '203.0.113.9', 'warn:router']])),
      step('All taken', 'problem', 'The 254th visitor gets no address',
        ['The library network has 256 numbers. Two are special, and the router has one. That leaves 253. On an open day, 300 visitors come. Most stay for an hour.', 'But each lease lasts a day. At noon, all addresses are given out, mostly to people who left. The next laptop finds the Wi-Fi, gets no address and invents one that begins with 169.254. No page opens.'],
        m('none left', 'nobody checks'), card('The sum', ['192.168.1.0 to 192.168.1.255: 256', '− 2 special, − 1 router = 253', '300 visitors, lease 24 h', '! 47 people get no address'])),
      step('Short lease', 'solution', 'Lend for one hour, not for a day',
        ['The visitors stay for an hour, so the lease should too. With a lease of one hour, an address comes back soon after its visitor has left.', 'At most 90 people are here at a time. Some 180 addresses are out, because each one stays blocked a little longer. That fits. A larger network would also help, with 510 usable numbers in place of 254.'],
        m('free again after 1 h', 'nobody checks'), chart('curve', 'Addresses in use on the open day', { series: [{ label: '24 h', tone: 'red', points: [[9, 0], [11, 90], [13, 175], [15, 253], [17, 253]] }, { label: '1 h', tone: 'green', points: [[9, 0], [11, 120], [13, 180], [15, 170], [17, 90]] }], maxX: 17, minX: 9, minY: 0, maxY: 253, xLabel: 'hour of the day', yMaxLabel: '253', yMinLabel: '0' })),
      step('False answer', 'problem', 'A stranger says “I am the router”',
        ['ARP believes each answer. A stranger in the library sends: “192.168.1.1? That is me.” Daniel’s laptop now sends all his messages to the stranger, who passes them on and reads along.', 'Good switches can stop this. They compare each answer with the list of the DHCP service. And with HTTPS, the stranger sees which sites Daniel opens, but not the content.'],
        m('192.168.1.20, 1 h', 'false answer refused'), seq('Who is the router?', ['Laptop', 'Switch', 'Stranger'], ['0>1 blue who has .1?', '2>1 red I do!', '1>2~ red not on my list', '1>0 green the real router']),
        ['warn', 'On a network that you do not control, trust only encrypted connections.']),
      recap([['DHCP lends an address.', 'It also tells the laptop the way out and who knows names.'], ['ARP finds the neighbour.', 'It turns an IP address into the hardware address of a machine near you.'], ['Far away means: to the router.', 'The outer envelope names the router, and the letter names the server.']],
        'Use this when a machine has Wi-Fi but no internet. Look at its address first, then at the way out.', m('192.168.1.20, 1 h', 'false answer refused')),
    ],
  },
  story: `
l p 0,1.2 Daniel's Laptop
s b 1.7,1.2 blue network Switch
d b 1.7,-0.3 green idCard DHCP Service|lends addresses
r b 3.2,1.2 yellow wifi Router|192.168.1.1
p b 1.7,2.7 purple file Printer|192.168.1.30
c b 4.7,1.2 blue server Catalogue|203.0.113.9
x b 0,2.7 orange skull Stranger
links l<>s s<>r r<>c
1 +l +s +r +c
l #b new here
c #b the web page
l<>s req 0.4
2
l #r no address
r #a where is the answer for?
l<>s<>r req 0.6
3 +d
link d<>s
l #g 192.168.1.20
d #g writes it down
l<>s ping 1
d<>s msg 1
4
d #b lease: 24 h
l #g knows the way out
r #b the way out
l<>s msg 0.6
d<>s msg 0.6
5
l #b MAC a4:5e:60…
r #b MAC 9c:3d:cf…
l<>s<>r req 0.8
6 +p
link s<>p
l #b who has .30?
p #g I do
l<>s ping 1.2
s<>p ping 1.2
s<>r ping 0.8
7
s #g laptop: socket 2
p #b socket 5
r #b socket 1
l<>s msg 1.4
s<>p msg 1.4
8
l #b not in our network
r #g takes it from here
l<>s<>r<>c req 1.6
9
d #r 0 of 253 left
l #r 169.254.7.12
l<>s ping 1.2
d<>s kill 1
10
d #g lease: 1 h
l #g has an address
d<>s msg 1
l<>s<>r<>c req 1.2
11 +x
link x>s
x #r “I am the router”
s #g compares with DHCP
l #g HTTPS: content is safe
x>s poison 1.2
d<>s msg 0.8
l<>s<>r<>c req 1
12 -x
cut x>s
d #g lends an address
s #g knows each socket
r #g the way out
l<>s<>r<>c req 1.4
d<>s msg 0.6
s<>p msg 0.6
`,
  notes: {
    l: 'The laptop of a visitor. It comes without an address and asks for everything.',
    s: 'It connects the machines of the building and learns from each sender where it sits.',
    d: 'It lends IP addresses for a fixed time and writes down who has which one.',
    r: 'The way out of the building. Messages to far servers go here first.',
    p: 'A neighbour in the same network. The laptop can reach it without the router.',
    c: 'A web server in another network, far away. The laptop never learns its MAC address.',
    x: 'Another visitor, who gives a false answer to the question “who is the router?”.',
  },
  tips: [
    tip('Laptop opens', 'Clarify', 'Ask what the machine knows at the start. The answer is: nothing.', 'A laptop joins a Wi-Fi. What must it learn before a page can open?', 'I\'d list three things: its address, the way out and a server for names. All of them come from the network itself, which is also a risk on a foreign Wi-Fi. I\'d show them with one command.', 'It connects to the internet by itself.', 'Lists the needs before the names of protocols.'),
    tip('No address', 'Story', 'Tell the clash: two people, one address, no connection.', 'Why not type the addresses by hand?', 'I\'d accept that for a few servers that never move. For visitors, two will take the same number and both fail. I\'d keep a small range for fixed machines and test that DHCP does not give it out.', 'Manual addresses are more secure.', 'Knows where the manual way is still right.'),
    tip('Ask for one', 'Whiteboard', 'Draw four arrows: who, offer, take, confirm.', 'How does a laptop get an IP address?', 'I\'d describe four messages: it asks everybody, gets an offer, takes it and gets a confirmation. If a second, false service answers first, the laptop believes it. I\'d check for two offers in a capture.', 'The router sees the laptop and pushes an address.', 'The laptop starts, because the network does not know it.'),
    tip('Lease', 'Trade-off', 'Name both sides: long leases are calm, short leases give numbers back.', 'Why does an address have an end time?', 'I\'d say that machines leave without a goodbye, so the loan must end by itself. A short lease causes more questions, but it frees numbers. I\'d compare it with how long people really stay.', 'So that hackers cannot use it for long.', 'Finds the real reason: silent departures.'),
    tip('Two addresses', 'Trap', 'Say it as name and room: one goes with you, one depends on the place.', 'Why does a machine need a MAC and an IP address?', 'I\'d say the IP address shows the network, so routers can find it. The MAC address names the card inside one network. It is no proof of identity, as software can change it. I\'d never use it alone for access.', 'The MAC address is the more exact one.', 'Gives each address its own job.'),
    tip('Ask name', 'Whiteboard', 'Draw one arrow to all and one arrow back.', 'What is ARP, and when does it run?', 'I\'d say it runs when I know the IP address of a neighbour but not its card. The question goes to all, the answer to me. An old saved answer can be wrong after a machine is replaced, so I\'d clear it and test.', 'ARP finds the MAC address of any server on the internet.', 'Knows that ARP works only inside one network.'),
    tip('Switch', 'Design', 'Say that it learns from the sender, not from the target.', 'How does a switch know where to send a message?', 'I\'d say it notes the sender of each message with the socket. For an unknown target it asks all sockets, which costs some traffic. I\'d watch for constant floods, a sign of a full table.', 'Someone types the addresses into the switch.', 'A simple learning rule explains the behaviour.'),
    tip('Way out', 'Trap', 'Write both targets side by side: IP is the server, MAC is the router.', 'You open a far web site. Whose MAC address does your laptop ask for?', 'I\'d say that of the router, because the server is not in our network. The IP target stays the server. If the way out is set wrong, neighbours work and the web fails. I\'d test exactly that.', 'The MAC address of the web server.', 'The most common mistake in this topic.'),
    tip('All taken', 'Debug', 'Look at the address first. 169.254 means that nobody answered.', 'Visitors see the Wi-Fi but no page opens. What do you check?', 'I\'d look at the address. If it starts with 169.254, DHCP gave none. Then I\'d count the leases: 253 numbers and 300 visitors with one-day loans cannot work. I\'d confirm it in the list of the service.', 'The internet provider has a problem.', 'One number on the screen shows the cause.'),
    tip('Short lease', 'Scale', 'Count the people at one time, not the people of the day.', 'How do you serve 300 visitors with 253 addresses?', 'I\'d set the lease near the length of a visit, one hour. At most 90 are here at a time, so it fits with space. More questions reach the service, which is cheap. I\'d watch the free numbers on the next open day.', 'I buy a faster router.', 'Fits the loan time to real use.'),
    tip('False answer', 'Trap', 'Say that ARP has no proof. Then name two walls: the switch and HTTPS.', 'Can a guest on the Wi-Fi read the traffic of others?', 'I\'d say a false ARP answer can bring the traffic to them. The switch can compare answers with the DHCP list, and HTTPS hides the content. Old programs without HTTPS stay at risk, so I\'d test for those.', 'No, the Wi-Fi has a password.', 'Knows that a shared password is no wall between guests.'),
    tip('Recap', 'Signal', 'Finish with the order of questions: address, way out, names.', 'A machine has Wi-Fi but no internet. Tell me your first three checks.', 'I\'d check its address, then the way to the router, then the names. Each rules out one part. It does not find a fault at the provider, so my last test is a known address outside.', 'I turn the router off and on again.', 'Turns the lesson into a short test plan.'),
  ],
  lens: {
    levels: ['Junior', 'SDE-1', 'IT support'],
    ask: 'What happens when a laptop joins a Wi-Fi and opens a web page?',
    twist: 'At noon, new visitors see the Wi-Fi but get no address.',
    answer: 'DHCP lends an address and names the router. ARP finds the hardware address of a neighbour. For a far server, the laptop gives the packet to the router. Fit the lease to the visit.',
    avoid: '"The laptop connects to the Wi-Fi, and then it is on the internet."',
    sayInstead: '"I\'d check the address first. If it starts with 169.254, DHCP has none left. I\'d cut the lease from a day to an hour. That means more renewals, which is cheap. I\'d watch the free numbers at noon."',
    why: 'Knows the hidden first seconds and can repair them.',
  },
  start: { after: ['net-layers', 'net-ip-nat'], words: [['IP address', 'a number that says where a machine is on the network'], ['MAC address', 'the number of a network card'], ['Router', 'the machine that is the way out of your network'], ['Lease', 'an address that you may use for a fixed time']] },
  check: ['Your laptop opens a web site in another country. Which MAC address is on the outer envelope?', 'The one of your router', 'The one of the web server in that country', 'The one of the DNS server', 'None, because only neighbours have one', 'The MAC address is only for the next machine in your network. That is the router. The IP address names the far server.'],
  sources: [['RFC 2131: Dynamic Host Configuration Protocol', 'https://www.rfc-editor.org/rfc/rfc2131'], ['RFC 826: Address Resolution Protocol', 'https://www.rfc-editor.org/rfc/rfc826']],
  scenario: ['No internet in the café after lunch', 'A café has a network with 253 free addresses. About 40 guests sit there at a time, and 400 come each day. A lease lasts 24 hours. Each afternoon, new guests see the Wi-Fi, but no page opens.', 'What do you change?', 9, 'Make the lease one hour', 10, 'The address of a guest is free again soon after the visit. For 40 guests at a time, 253 are enough.', 'Ask guests to type an address by hand', 2, 'Some guests get online. Soon two of them use the same number, and both lose the connection.', 'Buy a faster internet line', 'The line has nothing to do with it. New guests get no address at all.', 'Lend an address for as long as people stay, not for a day.'],
};
