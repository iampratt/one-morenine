// Growing diagrams for the modules oop-design and lld-patterns. read.js explains the form.
export const DESIGN = {
'hld-lld': `
u c 0,0 9 clients
g b 1.2,0 orange balancer Gateway|auth + limit
s b 2.4,0 blue server Core API|stateless
q q 2.5,1 4 event bus
w b 3.6,1 purple hammer Workers|async jobs
d d 3.6,0 database primary DB
r b 1.2,1 green zap Redis|cache
h b 0.6,2.2 yellow code Handler|checks input
m b 1.8,2.2 yellow workflow State Machine|legal moves only
i b 3,2.2 yellow component Repository|SQL adapter
l b 1.8,3.2 yellow lock Lock Order|always A, then B
links u>g g<>s s<>d s>q q>w
1 +u +g +s +d +h +m
link s..h h>m
s #a one box, two views
h = Contract|LLD
m = State + Locks|LLD
u>g req 2
g<>s req 2
s<>d req 1.4
2 -h -m
u #a feature: upload a file
g #g 99.99% up
s #g 50 ms at p99
u>g req 3
g<>s req 3
s<>d req 1
3 +q +w
g #g trust line
d #g one owner
u>g req 2.4
g<>s req 2.4
s<>d req 1
s>q>w msg 1.6
4 +h +m +i
link m>i
m #g no bad state
s>q msg 0.8
g<>s req 1.4
s..h>m>i req 2
5
h = Contract|schema + errors
h #g stable for years
m = Service Core|free to change
g #a uses only the contract
g<>s res 2
s..h res 2
h>m req 2
6 -h -m -i
s !!
s = API in Zone A|down
g #g stops the retries
w = API in Zone B|healthy
link g>w
g>w ~ failover
u>g req 2
g>w res 2
g<>s slow 0.6
7 +h +m +l
cut g>w
link h>l
h = Thread 1|has A, wants B
m = Thread 2|has B, wants A
h #r waits for ever
l #g no cycle
cut h>m
link h<>m
h<>m slow 1.4
h>l res 1
8 -h -m -l +r
link s<>r
r = Lease|for many machines
r #a ms, network can fail
s #g mutex: ns, one machine
g<>s req 2
s<>r slow 1.2
s<>d write 1
9 +h +m
cut h<>m
link h>m
g #a traffic grows: zoom out
m #a rule breaks: zoom in
u>g req 3
g<>s req 3
s..h>m req 1.4
10 +i
r := Redis|cache
g = CDN + Gateway|HLD
s = Shortener|API pods
h = Base62 Codec|encode(id)
m = Shorten Service|checks collisions
i = UrlRepo|interface
u>g req 3
g<>s req 3
s<>r res 2.4
s>q msg 1
s..h>m>i req 1.4
11
u = reviewers
g = Design Doc|2–4 pages
s = HLD Part|boxes + flows
h = LLD Part|key interfaces
m #g fewer rewrites
u>g req 1.4
g<>s res 1
s..h res 1
12
u = clients
g #g HLD: scale + failure
h #g contract: the bridge
m #g LLD: rules + state
u>g req 3
g<>s req 3
s<>d write 1.4
s>q>w msg 1.4
s..h>m>i req 1.4
`,
'deep-modules': `
c b 0,1 blue code Billing|calls store()
c2 b 0,2.2 blue code Checkout|calls store()
m b 1.4,1.2 green package Ledger Store|2 methods
a b 2.7,0 yellow component Format|private
b b 2.7,1 yellow refresh Retries|private
e b 2.7,2 yellow lock Locks|private
d d 3.9,1 database storage
x b 1.4,0 orange bug Helper|1 line
y b 1.4,2.4 orange bug Wrapper|2 lines
r p 0,-0.4 reader
links c>m c2>m m>a m>b m>e b>d
1 +c +c2 +m +a +b
m = One Small Change|8 files change
m !
a = Report|must change
b = Export|must change
c #r must change
c>m poison 2
m>a poison 1.6
m>b poison 1.6
2 +x +y -c2
cut c>m
link c>x c>y x>a y>b
m = Wrapper 2|passes data on
x #r hides nothing
y #r hides nothing
a = Real Code|4 lines
b = Real Code 2|3 lines
c>x>a req 1.6
c>y>b req 1.6
3 -x -y +c2 +e +d
link c>m
c = App|open · read · write
m = File API|5 verbs
m #g small door
a = Page Cache|hidden
b = Block Layer|hidden
e = Permissions|hidden
c>m req 2.4
m>a res 1.6
m>b>d res 1.6
4
c #r reads SQL errors
c>m ~ leak
m #g owns the format
b = SQL Schema|must be private
c>m>b poison 1.6
c2>m res 2
m>b>d res 1.4
5
c = 20 Callers|get(url)
m = Http Client|one method
a = Pool|default
b = Retry|default
e = TLS|default
m #g solved one time
c>m req 3
m>a res 1
m>b>d res 1
m>e res 1
6
c #g no try/catch
m = remove(key)|always works
m #g no error to handle
b = Missing Key|is fine
c>m req 2
c2>m req 2
m>b>d write 1.4
7
c = Invoice|asks "what"
m = Order|knows how
b = Customer|private
d = address
c #g one call only
c>m>b>d req 1.6
8
c = Trip|prepare(trip)
m = Role: Prepares|no base class
a = Mechanic|same message
b = Driver|same message
e = Coordinator|same message
c>m req 2
m>a req 1.4
m>b req 1.4
m>e req 1.4
9 +x
link c2>x
c = Strategic|15% on design
c2 = Tactical|quick fix
x @1.4,2.6
x = Hacks|more each week
x #r each change is slower
m #g speed stays
c>m res 3
c2>x poison 1
10 -x +r
link r>c
r #a needs the reason
c #r "i += 1": no use
m #g timeout is in ms
m = Good Comment|why + units
r>c req 1.4
c>m res 1.6
11 -r +x +y
x @1.4,0
cut x>a y>b
x = 3-line Part|jump
y = 3-line Part 2|jump again
c #r six small functions
c2 #g one place to read
m = One Unit|50 lines, top down
c>x poison 1.4
c>y poison 1.4
c2>m res 2.4
12 -x -y
c #g asks what, not how
m #g small door
a #g hidden
b #g hidden
e #g hidden
c>m res 2
c2>m res 2
m>b>d res 1.4
m>a res 1
`,
'lld-solid': `
h b 0,0 orange globe HTTP + CLI|driver
j b 0,2 orange inbox Queue Job|driver
o b 1.3,1 green shield Order Core|rules only
p b 2.5,0 yellow puzzle Payment Port|interface
n b 2.5,2 yellow puzzle Notifier Port|interface
s b 3.8,-0.4 blue creditCard Stripe|adapter
a b 3.8,0.6 blue creditCard Adyen|adapter
y b 3.8,1.6 blue smartphone Apple Pay|new file
e b 3.8,2.6 blue mail Email|adapter
d d 2.5,3.2 database Postgres adapter
t b 0,3 purple flask Unit Test|12 ms
links h>o j>o o>p o>n p>s p>a p>y n>e o>d
1 +h +o +s +e +d
link o>s o>e
o = Order Service|1,500 lines
o #r 4 reasons to change
o !
h>o req 2
o>s poison 1.4
o>e poison 1.4
o>d poison 1.4
2 +p +n
cut o>s o>e
o #g no SDK inside
h>o>p>s req 2
o>n>e req 1.4
3 -p -n -s -e +a +y +j
link o>a o>y
o = Order Core|35 lines
a = Tax Rules|for finance
y = Invoice PDF|for operations
d = storage · SQL
h>o req 1.4
o>a res 1.4
o>y res 1.4
o>d write 1.4
4 +p +n +s
cut o>a o>y
o #g not changed
y #g only 1 new file
h>o>p req 2.6
p>s res 1
p>a res 1
p>y res 1.4
5
o = Caller|expects a file
p = File|read + write
s = Disk File|works
a = Read-only File|write() fails
a #r false promise
o>p req 2
p>s res 1.6
p>a poison 1.6
6
o = Backup Job|only reads
p = Readable|interface
n = Writable|interface
a = Read-only File|honest
a #g cannot be misused
y = Log File|both
link n>y
o>p>a res 1.6
p>s res 1
o>n>y write 1
7
cut p>y n>y
o = Smart Device|4 methods
o #r too wide
p = Office Printer|uses 4
n = Receipt Printer|uses 1
n #r 3 empty methods
o>p res 1.6
o>n poison 1.6
8
p = Printable|1 method
n = Scannable|1 method
link p>y n>y
o = Clients|take what they need
s = Receipt Printer|clean
y = Office Printer|both
a = Label Printer|clean
o>p>s res 1.6
o>n>y res 1.4
9 +e
cut n>y
p #a the core owns this
o #g arrows point in
d #a can be replaced
h>o>p>s req 1.6
j>o>n>e req 1.4
o>d write 1.2
10 +t
link t>o
cut h>o j>o
s = Fake Pay|in memory
e = Fake Mail|in memory
d = memory store
t #g no mock library
t>o>p>s write 2.4
o>n>e write 1.4
11 -t
link h>o j>o
s = Only Adapter|1 class
p = 12 Wrappers|for 1 class
p #r too much
n #g wait for the third case
h>o>p>s poison 1
o>n>e res 1.4
12 +t
o #g small, no SDK
p #g one client need
y #g new file only
h>o>p>y req 1.4
j>o>n>e req 1.4
o>d write 1
t>o write 1.4
`,
'domain-modeling': `
x p 0,0 domain expert
u b 0,1.2 blue code Use Case|command
o b 1.4,1 green shield Order|aggregate root
l1 b 2.7,0.2 yellow package Line Item 1|value
l2 b 2.7,1.2 yellow package Line Item 2|value
m b 1.4,0 yellow dollar Money|cannot change
r d 1.4,2.2 database order repository
e q 2.8,2.2 3 event outbox
i b 3.9,2.2 blue boxes Inventory|own context
c b 1.4,-0.3 purple user Customer|own aggregate
a b 1.4,3.3 orange filter Translator|protects the model
g b 0,3.3 orange server Old ERP|CUST_FLG_2
links u>o o>l1 o>l2 o>r r>e e>i
1 +u +o +i
link i>o
u = Service A|sets the status
i = Service B|sets it too
o = Order|only get + set
o #r rules are everywhere
u>o poison 2
i>o poison 2
2 -i +x
link x>u
cut i>o
x #a says "bind a policy"
u = Shared Words|one glossary
o = Policy|bind()
o #g same word in code
x>u req 1.4
u>o req 1.4
3 +m
link o>m
o #g has an ID
m #g equal by value
u>o req 1.6
o>m res 1.6
4
o = Payment State|one of 3 types
m = Paid|has a date
u #a many nullable fields
o #g wrong state: no compile
u>o write 1.6
o>m res 1.4
5
o = Date Range|checks end ≥ start
m = Valid Range|frozen
u = Raw Input|from outside
o #g bad data stops here
u>o req 2
o>m res 1.4
6 -m +l1 +l2 +r
o #g the only door
r #g 1 transaction
u>o req 1.8
o>l1 write 1.2
o>l2 write 1.2
o>r write 1.4
7 +c
link o..c
o..c ~ only the ID
c #g own transaction
u>o>r write 1.6
o..c res 1
8
o = Post|50k likes inside
o #r one lock for all
o !
u = 1k Likes|at one time
l1 = Comments|split off
l2 = Likes|split off
u>o poison 5
o>r poison 0.6
9 +e +i
r #g save the root only
e #g after the commit
u>o>r write 1.6
r>e>i res 1.6
10
i = Shipping|"recipient"
c = Billing|"customer": tax ID
o #a each word: one meaning
u>o>r write 1.4
r>e>i res 1.4
o..c res 1
11 +a +g
link g>a a>u
g #r foreign names
a #g quarantine
g>a poison 2
a>u res 2
u>o>r write 1.4
12
o #g worth it: complex rules
g = Simple Admin|CRUD is fine
a = Skip DDD|for simple forms
u>o>r write 1.6
r>e>i res 1.6
g>a req 1
`,
'refactoring-legacy': `
u b 0,1 blue code Caller|live traffic
p b 1.3,1 orange route Router|by path
l b 2.6,0 orange scroll Legacy Code|800 lines
n b 2.6,2 green package New Module|100% tested
d d 3.9,1 database shared data
t b 1.3,-0.4 purple flask Pin Tests|today's output
f b 3.9,-0.5 yellow puzzle Fake Clock|through a seam
w b 1.3,2.2 green shield Wrapper|audit + guard
m b 0,2.3 yellow chart Telemetry|90 days
links u>p p>l p>n l>d n>d
1 +u +l +d
link u>l
l #r 0% tests
l !
d #r strange bugs
u>l>d poison 2
2 +n
u #a small fix each week
n = Full Rewrite|18 months late
n #r never catches up
u>l>d req 2
3 -n +f +w
link w>l f>l
l #a names the smells
f = Copied Type|6 places
w = Long Method|200 lines
u>l>d poison 1.6
4 -f -w +t
link t>l
t #g pins the odd cases too
u>l>d req 1.4
t>l write 2.4
5 +f
cut f>l
link l>f
f #g swap it in the test
l #a one seam
t>l>f write 2.4
u>l req 1
6 +n
link l>n
cut l>f
n = Sprout Class|new tax rule
n #g 100% tested
l #a one new call
t>l write 1.4
u>l>n res 1.6
n>d res 1.6
7 +w -f
cut u>l l>n
link u>w w>l
w = pay()|audit + guard
l = dispatchPay()|old body
u>w>l>d req 2
t>l write 1
8 +f
link l>f
w = Order Job|makeGateway()
f = Fake Gateway|in the test
t>l>f write 2.4
u>w>l req 1.2
9 -w -f -t +p
cut u>w
p #g 90% to the new part
l #a 10% left
n #g compared in shadow
u>p req 4
p>l>d poison 0.6
p>n>d res 3
10 +t
link t>n
t = CI|green
l = Commit 1|only names
n = Commit 2|5-line feature
l #g no behavior change
u>p req 1.4
t>l write 1.4
t>n write 1.4
11 +m
link m>p
l !!
l = Dead Code|0 calls
m #g delete it first
m>p req 1
u>p>n>d res 3
12 +f
cut l>f
link n>f
f #g 1. find a seam
t #g 2. pin
n #g 3. sprout
p #g 4. move in small steps
u>p>n>d res 3
t>n write 1.4
n>f write 1
`,
'lld-patterns-core': `
c b 0,1 blue code Order Core|clean calls
f b 1.3,0 green hammer Factory|create(type)
b b 1.3,2.2 green listChecks Builder|checks at build()
a b 2.6,0.6 yellow puzzle Adapter|translates
s b 3.9,0.6 orange box Vendor SDK|callbacks
d1 b 1.3,1.1 purple refresh Retry|same contract
d2 b 2.6,1.7 purple timer Timeout|same contract
h b 3.9,1.7 blue globe Http|real call
x b 2.6,-0.5 orange globe Singleton|global state
t b 0,2.3 purple flask Tests|run together
r d 2.6,2.8 database heavy service
links c>f c>b f>a a>s
1 +c +a +s
link c>a
c #a the vendor changes often
a #g one known name
c>a>s req 2
2 +f
cut c>a
f #g one place for "new"
c>f>a req 2
a>s req 1.4
3 +b
b #g all fields checked
c #r not 12 arguments
c>b write 2
c>f>a req 1
4 +x +t
link t>x f>x
x #r tests change it
x !
f = DI Scope|1 instance, passed in
t>x poison 3
c>f>a res 1.6
5 -x -t
a #g the odd parts stay here
s #r cents + callbacks
c>f>a>s req 2.4
6 +d1 +d2 +h
link c>d1 d1>d2 d2>h
d1 #g add one layer
d2 #g add one more
c>d1>d2>h write 2.4
7
f = Billing Facade|subscribe()
f #g one door
a = Fraud Check|inside
s = Ledger|inside
c>f>a>s req 2
c>d1>d2>h write 1
8 +r
link d2>r
d2 = Auth + Cache|proxy
d2 #g controls the access
r #a called only when needed
c>d1>d2 req 3
d2>r req 0.8
9
f = Org Group|eval()
a = Team|eval()
s = Admin Role|eval()
f #g one call for a tree
c>f>a>s req 2
10
f #a who creates it?
a #a strange SDK?
d1 #a more behavior?
d2 #a control access?
c>f>a req 1.4
c>d1>d2>h write 1.4
11 +x
cut f>x t>x
link c>x x>a
x = 6 Layers|for 1 class
x #r start with a function
c>x>a poison 1.2
c>f res 1
12 -x
f := Factory|create(type)
f #g create
b #g create
a #g at the border
d1 #g wrap
d2 #g wrap
c>f>a>s req 1.6
c>b write 1
c>d1>d2>h write 1.6
`,
'lld-state-strategy': `
u b 0,1 blue zap Order Event|from checkout
o b 1.3,1 green package Order Service|no formulas
g b 1.3,-0.2 yellow puzzle Pricing|strategy
f b 2.6,-0.9 blue dollar Flat Rate|new file
s b 2.6,0 blue dollar Surge|1.5 times
c b 1.3,2.2 orange workflow State|CREATED
p b 2.6,2.2 orange workflow State: PAID|next
x b 3.9,2.2 orange workflow State: SHIPPED|next
q q 2.6,1 3 event bus
e b 3.9,0.6 purple mail Email|listener
k b 3.9,-0.4 purple boxes Inventory|listener
m b 0,2.2 yellow undo Command|execute + undo
l b 0,-0.2 yellow shield Auth + Limits|chain
links u>o o>g g>f g>s o>c c>p p>x o>q q>e q>k
1 +u +o
o = processOrder()|240 lines
o #r 3 jobs in one
o !
u>o poison 2
2 +g +f +s
o #g no formulas inside
f #g one rule, one file
u>o>g req 2
g>f res 1
g>s res 1
3 +c +p +x
c = CREATED|only pay()
p = PAID|only ship()
x = SHIPPED|only deliver()
c #g wrong move: error
u>o req 1.6
o>c>p>x write 1.6
4 +q +e +k
q #g the service knows nobody
o>q req 2
q>e res 1.6
q>k res 1.6
u>o req 2
5 +m
link m>o
m #g can undo, can wait
u #a click
m>o write 2
o>c>p write 1.4
6 +l
cut u>o
link u>l l>o
l #g stops bad calls early
u>l>o req 3
o>q req 1.4
7 -m
g = Runner|takes functions
f = Hook A|passed in
s = Hook B|passed in
g #g no base class
u>l>o>g req 1.6
g>f res 1
g>s res 1
8
g := Pricing|strategy
g #a the caller selects
c #a it changes itself
u>l>o>g req 1.4
o>c>p>x write 1.4
9 +m
cut m>o
link m>g
m = main()|makes all parts
m #g only place with "new"
g = Strategy Map|tier → rule
m>g write 1.6
u>l>o>g req 1.6
10 -m
e = Old Listener|not removed
e #r keeps memory
k #r throws: others stop
q #g catch each error
o>q req 3
q>e poison 1.4
q>k poison 1.4
11 +m
cut m>g
link m>o
m = Table Test|all moves
c #g legal: pass
p #g illegal: rejected
m>o write 3
o>c>p>x write 2
12
g #g how
c #g when
q #g who
m = Command|undo
m #g what
l #g in which order
u>l>o req 2
o>g res 1
o>c write 1
o>q res 1
`,
'lld-parking-lot': `
v c 0,-0.2 6 cars
g b 0,1 orange send Entry Gate|issue ticket
g2 b 0,2.2 orange send Exit Gate|scan ticket
l b 1.3,1 green building Parking Lot|floors + gates
a b 2.6,0 yellow filter Allocation|strategy
h d 3.9,-0.3 layers free compact spots
h2 d 3.9,0.7 zap free EV spots
p b 1.3,2.3 yellow dollar Pricing|strategy
t d 2.6,1.4 ticket tickets
y b 2.6,2.6 blue creditCard Payment|same key: 1 charge
b b 1.3,-0.3 purple window Display Board|free: 42
links v>g g>l g2>l l>a a>h a>h2 l>t g2>p p>y l>b
1 +v +g +l +b
l #a floors? types? pay?
v>g>l req 2
l>b write 1
2 +t +g2
l #g coordinates only
t #g plate + spot + time
g>l>t write 1.6
g2>l req 1
l>b write 0.6
3
t = tickets · enum status
l = Parking Lot|SpotId "F2-14"
l #g no plain strings
g>l>t write 1.6
4 +a +h +h2
a = Fit Table|type → spots
a #g data, no switch
v = bike · car · EV
v>g>l>a req 2
a>h res 1
a>h2 res 1
5
a := Allocation|strategy
h #g heap: nearest first
a #g O(log S)
g>l>a>h req 2.4
a>h2 res 1
l>t write 1
6 +p
p = Pricing|15 min free
p #a cap: $40 for a day
g2>p req 2
g2>l req 1
7 +y
y #g safe to repeat
h #g spot is free again
g2>p>y req 2
g2>l>a>h res 1.6
l>b write 1.6
8
g = Gate 1|wants F1-04
g2 = Gate 2|wants F1-04
l #g lock: one winner
g2 #a gets F1-05
g>l>a>h write 2.4
g2>l write 2.4
9
t #a lost ticket: find plate
l #a full: say so fast
h2 = floor 2 · closed
h2 !!
g>l>t req 1.6
g2>l req 1
10
h2 := EV spots + meter
p = Pricing + EV|adds kWh
p #g core not changed
a #g can hold a valet spot
g>l>a>h2 req 1.6
g2>p>y res 1.6
11
l #g 1 job for each class
a #g behind an interface
p #g behind an interface
g>l>a>h req 1.6
l>t write 1.4
g2>p>y res 1.4
12
l #g clean nouns
h #g min-heap
g #g 0 races
v>g>l>a>h req 2
g2>p>y res 1.6
l>b write 1
`,
'lld-elevator': `
w c 0,0 7 people in the hall
k b 0,1.3 blue keyboard Cabin Button|floor 12
d b 1.3,0.6 green route Controller|picks a car
c1 b 2.6,-0.3 orange building Car 1|floor 4, up
c2 b 2.6,0.8 orange building Car 2|idle
c3 b 2.6,1.9 orange building Car 3|service
u q 3.9,-0.2 4 stops up
n q 3.9,0.9 2 stops down
s b 1.3,1.9 yellow workflow Car State|legal moves
f b 1.3,3 orange flame Fire + Weight|first priority
t b 0,2.6 purple flask Fake Clock|1 tick, 1 floor
links w>d k>d d>c1 d>c2 d>c3 c1>u c1>n
1 +w +k +d +c1
w #a floor 7, up
w>d req 2
k>d req 1.4
d>c1 res 1.6
2 +c2 +c3
c3 !!
d #g only this one decides
w>d req 2
d>c1 res 1.4
d>c2 res 1.4
3 +s
link s>c3 s>c2
s #g doors open: no motion
s = Car State|IDLE · UP · DOWN
s>c2 write 1.6
d>c2 res 1.4
w>d req 1.4
4 -s +u
c1 = Car 1|1→10→2→9→3
c1 #r passes people
u = calls in arrival order
u n5
w>d>c1 poison 2
c1>u poison 1.4
5 +n
u #g min-heap: 4 5 7 9
n #g max-heap: 2 1
w>d>c1 req 2
c1>u write 1.6
c1>n write 1
6
c1 = Car 1|3→4→5→7→9
c1 #g then down to 2
c1>u res 2.4
c1>n res 1
w>d req 1
7
c3 = Car 3|floor 9, down
c1 #g score 2: go
c2 #a score 5
c3 #r score 16
d = Dispatch|lowest score
w>d>c1 res 2
8 +f +s
link f>s
f #r stops all other work
s #g to the ground floor
f>s poison 1.4
s>c2 write 1.4
s>c3 write 1.4
9 -f
c1 #g own lock
c2 #g own lock
c3 = Car 3|own worker
k #a many threads
w>d req 3
k>d req 3
d>c1 write 1.6
d>c2 write 1.6
10
w = lobby crowd
k = Floor 20|waits 45 s
k #g older call: first
u #a new stops: limited
w>d req 4
k>d res 1.4
d>c1>u write 2
11 +t
link t>d
t #g no real wait
s #g doors closed in motion
u #g each stop is served
t>d write 3
d>c1>u res 2
12 -t +f
s #g safe moves
u #g LOOK sweep
c1 #g own lock
f #g goes first
w>d>c1>u res 2
k>d>c2 res 1.6
`,
'lld-splitwise': `
a p 0,0 Alice
b p 0,1.2 Bob
c p 0,2.4 Carol
s b 1.4,0.6 green server Expense Service|whole cents
p b 1.4,-0.5 yellow split Split Rule|equal · exact · %
l d 2.7,0.6 file ledger
v b 3.9,0.6 blue zap Balances|rebuildable
m b 2.7,1.9 purple merge Simplify|2 heaps
h q 3.9,2.4 3 debtors
g q 3.9,1.6 2 creditors
k b 1.4,1.9 orange key Settle Up|key: abc
links a>s b>s s>l l>v
1 +a +b +s +l
s #g $10.00 = 1000
l #g sum is always 0
a>s req 1.6
b>s req 1.6
s>l write 1.6
2 +v
l = ledger entries
l #g debit = credit
a>s>l write 1.8
l>v res 1.4
3 +p
link s>p
p #g 334 + 333 + 333
a #a pays 1000 for 3
a>s>p req 1.8
s>l write 1.6
4
l #g only add, never change
v #a cache: can be made again
a>s>l write 2.4
l>v res 2.4
5 +c -p
link a>b b>c
a>b ~ $40
b>c ~ $40
c #r owes Alice $40
v = Net: all $0|3 useless payments
a>b poison 1.4
b>c poison 1.4
6 -c +m +g +h
cut a>b b>c
link v>m m>g m>h
m #g at most n − 1 payments
v = Net Balance|paid − owed
l>v>m req 2
m>g res 1.4
m>h res 1.4
7 +c
link c>k
a #g +$90
b #r −$50
c #r −$40
m = Simplify|6 debts → 2
l>v>m res 2
m>h res 1.6
8
m #g fast: O(n log n)
v #a exact minimum: NP-hard
l>v>m res 2
m>g res 1
m>h res 1
9 +k
link k>s b>k
cut c>k
b #a taps two times
k #g second tap: ignored
l #g unique key
b>k>s write 2.4
s>l write 1
10
l = v1, −v1, v2
l #g history stays
s #a delete = add a reversal
a>s>l write 1.8
l>v res 1.4
11 +p
s #g checks + saves
p #g only the split
m #g only the payments
a>s>p req 1.4
s>l>v write 1.4
v>m res 1.4
12
s #g whole cents
l #g one truth
k #g safe to repeat
m #g few payments
a>s>l write 1.6
b>k>s write 1.4
l>v>m res 1.6
`,
};
