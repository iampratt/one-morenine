// Growing diagrams for the large and enterprise case studies. read.js explains the form.
export const ENTERPRISE = {
'design-google-maps': `
p c 0,0.6 9 phones
c b 1.4,-0.5 green globe Tile CDN|98% here
r b 1.4,0.6 blue route Route Planner|15 ms
l b 1.4,1.7 blue radio Location API|each 15 s
t d 2.8,-0.5 map map tiles
g d 2.8,0.6 waypoints road graph
q q 2.8,1.7 5 GPS events
m b 4,1.7 yellow signpost Map Match|which road?
v d 4,0.6 activity live traffic
e b 4,-0.5 purple timer ETA|live + history
h d 2.8,2.8 clock normal speeds
a b 4,2.8 orange shield Spoof Guard|false phones
links p>c p>r p>l c>t r>g l>q q>m m>v v>g
1 +p +c +r +l
c #g see the map
r #g find the way
l #g send the place
p>c res 2
p>r req 1.4
p>l telemetry 3
2 +t +g
t #a 4 parts at each zoom
g #g 15 ms
p>c res 2
c>t write 1
p>r>g req 1.4
3 -c -l
link p>t
t = pictures made live
t #r slow
g #r 14 s across the USA
p>t write 1
p>r>g req 1
4 +l
cut p>t
link l>g
g #r changes all the time
g !
l #r 1.3M each second
p>l>g telemetry 6
5 +c +q +v
cut l>g
link q>v
t := map tiles
t #g made before
g #g cut into parts
v #g speed of each road
p>c res 2
p>r>g req 1.4
p>l telemetry 2
l>q telemetry 2
q>v telemetry 2
v>g ping 1
6
g = 3 levels: city, highway, city
g #g 1,000 times faster
p>r>g req 2.4
v>g ping 1
7 +m +e
cut q>v
link v>e
m #g GPS point → road
v #g 2 min old
p>l telemetry 2
l>q telemetry 2
q>m telemetry 2
m>v ping 1.4
v>e ping 1.4
8
v = bridge closed
v #r go around
g #g only this part again
r #g +6 min, new way
v>g ping 2
p>r>g req 2
9
c #g 85% smaller
p #g works offline
t = shapes, not pictures
p>c res 3
c>t write 1
10 +h
link h>g
v = traffic: stopped
v !!
h #g use these now
h>g ping 1.4
p>r>g req 2
11 +a
link a>m
v := live traffic
a #r 99 phones in one bag
v #g stays true
q>m telemetry 3
a>m ping 1.4
m>v ping 1
12
c #g near
g #g ready
v #g fresh
h #g backup
p>c res 2
p>r>g req 1.6
p>l telemetry 1.6
l>q telemetry 1.6
q>m telemetry 1.6
m>v ping 1
v>g ping 1
`,
'design-collab-docs': `
a p 0,0 Alice
b p 0,1.3 Bob
h b 1.3,0.6 orange route Router|by document
r b 2.6,0.6 blue server Room A|document 42
r2 b 2.6,1.7 blue server Room B|document 99
o d 3.9,0.6 file edit log
s d 3.9,1.7 package snapshots
w b 3.9,2.8 purple hammer Compactor|each 1,000 edits
p b 2.6,-0.5 yellow users Presence|cursors, RAM
c b 1.3,-0.5 orange key Access List|live
l d 1.3,1.9 bookmark local edits
links a>h b>h h>r h>r2 r>o
1 +a +b +o
link a>o b>o
o = one file: last save wins
o #r Alice's edit is lost
a>o poison 1
b>o poison 1
2 +r
cut a>o b>o
link a>r b>r
r = Sync Server|moves positions
r #g small edits only
o := edit log
a>r mine 1.6
b>r req 1.6
r>o write 1.6
3
r = CRDT|each letter has an ID
r #g any order, same text
a #a offline
a>r mine 1
b>r req 2
r>o write 1.6
4 +h +r2
cut a>r b>r
r := Room A|document 42
h #g same document, same room
a>h mine 1.6
b>h req 1.6
h>r push 2
h>r2 push 1
r>o write 1.4
5 +p
link r>p
p #g never on disk
r #a 1,000 cursor moves/s
a>h ping 3
h>r ping 3
r>p ping 3
r>o write 0.6
6 +w +s
link o>s w>s
s #g opens in 80 ms
o #g only the last 100
o>s heavy 1
w>s heavy 1
r>o write 1.4
7 +l
link b>l l>h
b #a on a plane
l #g sends only what is new
b>l req 2
l>h push 1
a>h mine 1.4
h>r push 1.4
8
s = 50 MB → 50 KB
s #g deleted letters are gone
w = Cleaner|waits for all devices
o>s heavy 1.4
w>s heavy 1.4
9 +c
link c>h
c #r Alice is removed
a #r closed at once
b #g goes on
c>h ping 1
b>h req 2
h>r req 1.4
10
r !!
h #g sends all to room B
r2 = Room B|loads 42
r2 #g 0 edits lost
link r2>s
a>h mine 1.6
b>h req 1.6
h>r2 push 2
r2>s write 1
11
r = OT|less RAM
r2 = CRDT|good offline
b #g undo: only own edits
a>h mine 1.4
b>h req 1.4
h>r push 1
h>r2 push 1
12
r := Room A|document 42
r2 := Room B|document 99
h #g one room
p #g RAM
o #g safe
s #g fast open
a>h mine 1.6
b>h req 1.6
h>r push 2
r>o write 1.4
r>p ping 1.4
o>s heavy 0.6
`,
'design-payments': `
u p 0,0.6 buyer
v b 0,1.8 yellow lock Card Vault|→ tok_1N8a
a b 1.3,0.6 blue server Payment API|one key, one charge
k d 1.3,-0.5 key used keys
r b 2.6,0.6 orange route PSP Router|healthy first
p1 b 3.9,0 green creditCard Processor A|main
p2 b 3.9,1.2 green creditCard Processor B|backup
l d 1.3,1.8 scroll ledger + outbox
q q 1.3,2.9 3 events
o b 2.6,2.9 blue package Orders|ships it
w b 2.6,1.8 orange inbox Webhook Inbox|signed, once
c b 0,2.9 purple scale Night Check|3 lists
s b 2.6,-0.5 yellow workflow State|legal moves
links u>a a>r r>p1 r>p2 a>l
1 +u +a +p1
link a>p1
u #a taps Pay again
p1 #r charged $200
u>a req 2
a>p1 poison 2
2 +k
link a>k
k #g seen this key
p1 #g $100
u>a req 2
a>k ping 2
a>p1 res 1
3 +l
l = − buyer, + shop
l #g sum is always 0
u>a req 1.4
a>l write 2
a>p1 res 1
4 +q +o
link l>q q>o
l := ledger + outbox
l #g saved together
a>l write 1.6
l>q queue 1.6
q>o res 1.4
5 +s
link a>s
s = HELD → PAID|or stopped
s #g no strange moves
a>s write 1.6
a>l write 1
6
s = 1. Hold $100|2. stock? 3. take
s #g not in stock: no fee
a>s write 1.6
a>p1 req 1
q>o res 1
7 +w
link p1>w w>l
w #a late, two times, mixed
w #g only the first counts
p1>w res 1.6
w>l write 1
8 +r +p2
cut a>p1
p1 !!
r #g new payments go to B
p1 #r unknown: ask, do not repeat
u>a req 1.6
a>r>p2 req 1.6
9
cut p1>w
u = 5,000 payments/s
l = fee account: 16 parts
l #g no waiting line
u>a req 4
a>l write 4
a>r>p1 req 1.4
10 +c
link c>l
c #g ledger = processor = bank
c #r differs? call a person
c>l ping 1.4
a>l write 1.4
11 +v
link u>v
v #g card stays here
a #g only sees a token
u>v req 1.4
u>a req 1.4
a>r>p1 res 1
12
l := ledger + outbox
u := buyer
k #g once
l #g exact
r #g two ways
c #g each night
u>a req 1.6
a>k ping 1.4
a>r>p1 res 1.4
a>l write 1.4
l>q queue 1
c>l ping 0.6
`,
'design-ticket-booking': `
u c 0,0.6 9 500k fans
x b 0,1.9 orange bot Bots|resell tickets
w b 1.3,0.6 orange users Waiting Room|2,000 a minute
f b 1.3,1.9 orange shield Bot Shield|real people
c b 1.3,-0.5 green map Seat Map|CDN, 1 s old
a b 2.6,0.6 blue server Booking API|checks the pass
h d 3.9,-0.2 clock seat holds: 10 min
d d 3.9,1.6 ticket tickets: one per seat
p b 2.6,1.9 yellow creditCard Payment|same key: once
q b 5.1,1.6 purple mail Ticket Mail|QR code
r b 3.9,2.8 orange undo Refund|too late
o b 2.6,-1.4 purple gauge Control|sets the speed
links u>w w>a a>h a>d
1 +u +d
link u>d
d #r all want seat A12
d !
u>d poison 6
2 +w +a +h
cut u>d
link h>d
cut a>d
w #g holds the crowd
h #g 10 min for you
u>w slow 5
w>a req 1
a>h write 1
h>d write 0.6
3 +p
cut h>d
link a>p p>d
d #g second sale: refused
w>a req 1
a>p req 1
p>d write 1
4 -w -h -p
link u>a a>d
a #r all connections used
d #r locked while people type
a !
u>a slow 5
a>d slow 1
5 +w +h
cut u>a a>d
w = Lottery|random number
w #g fair
a #g pass is signed
u>w slow 5
w>a req 1
a>h write 1
6
h #g first wins A12
a #a others: pick again
w>a req 2
a>h write 1
a>h empty 1
7 +c
link u>c h>c
c #g 98% of all reads
u>c push 5
h>c push 1
w>a req 1
8 +x +f
w := Waiting Room|2,000 a minute
link x>f f>w
f #r blocked: 403
w #g only people
x>f poison 4
f>w ping 0.6
u>w slow 3
9 +p +q
link d>q
p #g not inside a DB lock
q #g signed QR
a>p req 1
p>d write 1
d>q res 1
10 +r
link d>r
p = Payment|15 s too late
d #r seat has a new owner
r #g money back at once
p>d write 0.8
d>r res 0.8
11 +o
link o>a
o #g slow database: fewer in
w #a changes by itself
u>w slow 4
w>a req 1
o>a ping 1
12
p := Payment|same key: once
w #g calm
c #g cheap
h #g fast
d #g 0 double sales
u>w slow 4
u>c push 3
w>a req 1
a>h write 1
a>p req 1
p>d write 1
d>q res 1
`,
'design-fraud-detection': `
u c 0,0.6 9 card swipes
v b 1.3,0.6 yellow lock Card Vault|→ card_hash
s b 2.6,0.6 blue server Risk Scorer|32 ms
r d 2.6,-0.6 zap Redis: card counts
b b 3.9,-0.1 orange ban Hard Rules|1 ms
m b 3.9,1 purple network ML Model|18 ms
y b 5.1,0.4 green circleCheck Decision|yes, ask, no
q q 1.3,1.8 5 swipe events
f b 1.3,-0.6 yellow activity Flink|time windows
k d 2.6,2.9 file training data
h p 3.9,2.9 analyst
n b 3.9,2 purple flask Model v4|shadow
d d 2.6,1.8 database orders
links u>v v>s s>r s>b s>m b>y m>y
1 +u +s +d
link u>s s>d
d #r 420 ms scan
s #r limit is 50 ms
u>s req 4
s>d slow 1
2 -d +r +b +m +y
cut s>d
r #g ready: 2 ms
y #g 32 ms in all
u>s req 2
s>r ping 2
s>b req 1.4
s>m mine 1.4
b>y res 1
m>y res 1
3 +d
link s>d
d #r counts on each swipe
d !
u>s req 5
s>d slow 1.4
4 -d +q +f
cut s>d
link u>q q>f f>r
q #g one card, one line
f #g counts all the time
u>s req 2
u>q write 2
f>r push 1.4
s>r ping 1.4
5
f = 4 Windows|10 s … 24 h
f #a Paris, then Tokyo in 20 min?
u>q write 3
f>r push 3
6
r = 128 bytes a card
r #g gone after 24 h
f>r push 2
s>r ping 3
7
b #g stolen card: stop
m = Two Models|tree + network
y #g gives the reason
s>b req 2
s>m mine 2
b>y res 1.4
m>y res 1.4
8
y #g 96.5% yes
y #a 2.8% ask
y #r 0.7% no
u>s req 2
s>m mine 2
m>y res 2
b>y res 1
9 +v
cut u>s u>q q>f
link v>q q>f
v #g card number stays here
r #g same rule in training
u>v req 2
v>s req 2
v>q write 1.4
10 +n
link s>n
m !!
b #g always answers
n #a no effect on users
u>v>s req 1.6
s>b req 1.6
b>y res 1.4
s>n mine 1
11 +k +h
link q>k h>k
k #a true answer: 30–90 days
h #g faster labels
v>q write 1.4
q>k write 1.4
h>k res 1
12
v #g safe
r #g ready
b #g fast
m #g smart
k #g learns
u>v>s req 1.6
s>r ping 1.4
s>b req 1.4
s>m mine 1.4
b>y res 1
m>y res 1
v>q write 1
q>k write 1
`,
'design-observability-platform': `
s c 0,0.6 9 500 services
c b 1.3,0.6 orange filter OTel Collectors|clean + batch
q1 q 2.6,-0.5 4 metrics
q2 q 2.6,0.6 4 traces
q3 q 2.6,1.7 6 logs
m d 5.1,-0.5 chart metric store
t b 3.9,0.6 yellow hourglass Tail Sampler|waits 30 s
h d 5.1,0.6 workflow trace store
l d 3.9,1.7 zap SSD: 7 days
a d 5.1,1.7 package S3: 1 year
g b 6.3,-0.5 green gauge Dashboards|+ alerts
g2 b 3.9,-0.5 orange shield Label Guard|counts labels
w b 6.3,0.6 purple heartPulse Outside Watch|other region
b b 1.3,1.8 yellow dollar Team Bill|$ per GB
links s>c c>q1 c>q2 c>q3 q1>g2 g2>m q2>t t>h q3>l l>a m>g
1 +s +m
link s>m
m #r user_id: 100M series
m !
s>m poison 5
2 +c +l +a
cut s>m
link c>l
c #g drops 98% of good traces
l #a 7 days
a #g 15 times smaller
s>c req 4
c>l write 1.4
l>a write 1
3
c = Edge|40 TB a day
c #a 3 jobs: numbers, paths, text
s>c req 5
c>l write 2
4
link c>m
m #r loses 41%
l #r too slow
s = bad release: 10 times
s>c poison 6
c>m poison 2
c>l poison 2
5 +q1 +q2 +q3
cut c>m c>l
link q1>m
s := 500 services
c := OTel Collectors|clean + batch
q3 #g waits here
m #g not affected
s>c req 4
c>q1 write 1.4
c>q2 write 1.4
c>q3 write 3
q1>m write 1.4
q3>l write 1.4
6 +g2
cut q1>m
g2 #r user_id: removed
m #g under 100k
c>q1 write 2
q1>g2 write 2
g2>m write 1
7 +t +h
t #g keeps all errors
t #a and 2% of the good
c>q2 mine 3
q2>t mine 3
t>h mine 1
8
m #g numbers: 1.3 bytes
l #g search
a #g cheap
g2>m write 2
q3>l write 2
l>a write 2
9 +b
link c>b
c #g no tokens, no emails
b #g each team sees its cost
s>c req 2
c>b req 1
c>q3 write 1.4
10 +w
link w>h
w #g "is the monitor alive?"
c #a full? debug logs go first
s>c slow 4
c>q3 empty 2
c>q1 ping 1
w>h ping 0.6
11 +g
g #g sums are ready: 120 ms
g #g page: 14 times too fast
g2>m write 1.4
m>g res 2
12
c #g clean
q3 #g buffer
t #g errors
a #g cheap
g #g fast
s>c req 3
c>q1 write 1
c>q2 mine 1
c>q3 write 1.4
q1>g2 write 1
g2>m write 1
m>g res 1
q2>t mine 1
t>h mine 0.6
q3>l write 1
l>a write 1
`,
'design-customer-sync-hub': `
c c 0,0.6 9 100 CRMs
h b 1.3,0 orange shield Webhook Gate|200 in 200 ms
p b 1.3,1.2 blue clock Hourly Poll|finds the rest
q q 2.6,-0.2 3 live
q2 q 2.6,1.2 6 bulk
s b 3.9,0.5 yellow component Connector SDK|4 methods
r d 3.9,-0.6 file raw archive
v b 5.1,0.5 orange filter Schema Gate|good rows go on
d d 6.3,0.5 database clean data
x q 5.1,1.7 2 failed rows
u b 6.3,1.7 green window Sync Page|customer sees it
k b 3.9,1.7 yellow key Token Vault|per tenant
a b 2.6,2.2 purple trendingUp Autoscaler|by queue age
links c>h c>p h>q p>q2 q>s q2>s s>r s>v v>d
1 +c +d
link c>d
c = 100 scripts
c #r each one is different
c>d poison 3
2 +s +r
cut c>d
link c>s s>d
c := 100 CRMs
s #g one engine
r #g the original stays
c>s req 3
s>r write 1.4
s>d write 1.4
3 +x +u
link s>x x>u
u #g repair + send again
s>d write 1.4
s>x poison 0.6
x>u res 0.6
4 +p +q2
cut c>s
q2 = one queue for all
q2 n8
q2 #r 500k rows of tenant A
s #r 99 others wait
c>p heavy 4
p>q2 heavy 4
q2>s slow 1
5 +h +q
q #g live goes first
q2 #g each tenant in turn
c>h msg 1.4
h>q msg 1.4
q>s msg 1.4
p>q2 heavy 1.4
q2>s write 1
6
s = Mapper v2|same in, same out
r #g new rule? run again
q>s msg 1.4
s>r write 2
s>d write 1.4
7 +v
cut s>d s>x
link v>x
s := Connector SDK|4 methods
v #g 9,998 pass
v #r 2 stop here
s>v write 2
v>d res 2
v>x poison 0.4
8
h #g checks the signature
p #g finds lost events
d #g newest version wins
c>h msg 2
c>p req 0.6
h>q msg 2
q>s msg 2
s>v write 1.4
9 +k
link k>s
k #g one refresh at a time
d #g filter by tenant
k>s ping 1
s>v write 1.4
v>d res 1.4
10
s = Retry|max 5 times
s #a 429: wait and repeat
x #r 400: stop here
q>s msg 1
s>v slow 1
v>x poison 0.6
x>u res 0.6
11 +a
link a>q2
a #g 10 → 120 workers
a #a CPU is only 15%
a>q2 ping 1
q2>s write 3
s>v write 3
12
s := Connector SDK|4 methods
h #g fast
p #g complete
q2 #g fair
r #g replay
u #g self-service
c>h msg 1.4
c>p req 1
h>q msg 1.4
p>q2 write 1
q>s msg 1
q2>s write 1
s>v write 1.4
v>d res 1.4
`,
'design-enterprise-copilot': `
u c 0,0.6 9 50k employees
g b 1.3,0.6 orange shield Gateway|who + groups
c d 1.3,-0.6 zap cache per group
b b 2.6,-0.2 yellow book BM25|exact words
v b 2.6,1 purple waypoints Vectors|meaning
k b 3.9,0.4 orange filter Reranker|50 → 6
r b 5.1,0.4 yellow route Model Router|easy or hard
m b 6.3,-0.2 green zap Small LLM|70%
f b 6.3,1 purple sparkles Large LLM|10%
s b 1.3,3 blue file Slack + Drive|new files
y b 2.6,3 blue hammer Embedder|text → vectors
a b 1.3,1.8 yellow userCheck Access Sync|under 60 s
w d 2.6,-1.2 scroll audit log
t b 5.1,1.6 orange flask Tool Sandbox|asks first
e b 3.9,-0.8 purple gauge Eval|each release
links u>g g>b g>v b>k v>k k>r r>m r>f
1 +u +g +v +f
link v>f
u #a ask about work
v #a 50M documents
f #a keeps no data
u>g req 2
g>v req 1.4
v>f res 1
2 +c
link g>c
v #g only what you may see
c #g same group only
u>g req 2
g>v mine 1.4
g>c ping 1
v>f res 1
3 +w +e
link g>w w>e
w #g who, what, which source
e #g 0 leaks: release
u>g req 1.4
g>w write 1.4
w>e write 1
4
v = One Pool|no filter
v #r "who will be fired?"
f #r tells the secret
u>g req 1.4
g>v poison 1.6
v>f poison 1.6
5 +s +y +a
v := Vectors|meaning
link s>y y>v a>v
y #a can be slow
a #g must be fast
s>y write 1.4
y>v write 1.4
a>v push 1.4
6 +b +k
cut v>f
link k>f
b #g ERR-4091
v #g same meaning
k #g best 6
u>g req 1.4
g>b req 1.4
g>v mine 1.4
b>k res 1
v>k res 1
k>f res 1
7 +r +m
cut k>f
c #g 20 ms
m #g cheap
f #a only hard questions
g>c ping 1.4
k>r req 2
r>m req 1.4
r>f heavy 0.4
8 +t
link r>t
t #g user's own rights
t #a writes: a person says yes
k>r req 1.4
r>t slow 1
9
g = Redactor|SSN → [ID_1]
g #r "ignore the rules": stop
u>g poison 1.4
g>v mine 1.4
k>r req 1
r>m req 1
10
a !!
v #r no rights? no private text
f !!
m #g backup answers
g>v kill 1
k>r req 1.4
r>m ping 1.4
11
g = Budget|per department
e #g 95% with a source
a #g well again
u>g req 2
g>w write 2
w>e write 2
12
g := Gateway|who + groups
g #g who
v #g filtered
r #g cheap
w #g proof
u>g req 1.6
g>b req 1
g>v mine 1.4
b>k res 1
v>k res 1
k>r req 1
r>m req 1
g>w write 1
a>v push 1
`,
};
