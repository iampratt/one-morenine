// Growing diagrams for enterprise integration and customer work. read.js explains the form.
export const CUSTOMER = {
'multi-tenancy': `
a c 0,0 5 Acme
b c 0,1.2 5 Globex
g b 1.4,0.6 orange shield Gateway|tenant from JWT
r b 2.7,0.6 yellow route Router|tenant → place
p d 4,0.1 database shared pool
s d 4,1.2 lock bank: own database
c d 2.7,-0.5 zap Redis: t:acme:*
f d 4,-0.9 file S3: /acme/*
q q 1.4,1.7 4 jobs with tenant
w b 2.7,1.7 blue hammer Worker|sets the tenant
k b 4,2.3 yellow key Tenant Key|own key
t b 1.4,-0.5 purple flask CI Test|A reads B?
links a>g b>g g>r r>p
1 +a +b +g +p
link g>p
g = Shared API|filter forgotten
g #r no filter
p #r Acme sees Globex
a>g mine 1.4
b>g req 1.4
g>p poison 2
2
g := Gateway|tenant from JWT
p #g the database filters
a>g mine 1.4
b>g req 1.4
g>p res 2
3
a = Acme: large export
g #g max for each tenant
b #g still fast
a>g poison 4
b>g req 1.4
g>p res 2
4 +r +s
cut g>p
link r>s
p = pool: 480 small
s #g the bank pays more
a>g>r mine 1.4
b>g>r req 1.4
r>p res 1.4
r>s write 1
5
p = shared tables · $
s = own database · $$$$
r = Middle Way|own schema, $$
a>g>r mine 1.4
r>p res 1.4
r>s write 1
6
r = Pooler|shared connections
r #r SET stays for the next user
r #g SET LOCAL ends itself
b>g>r req 1.4
r>p res 1.4
7 +c +f
link r>c r>f
c #g prefix
f #g prefix
a>g>r mine 1.6
r>c res 1.4
r>f res 1.4
8 +q +w
link g>q q>w w>p
w #g same rules as the API
g>q msg 1.6
q>w msg 1.6
w>p res 1.4
9
r = Region Map|tenant → region
p = USA
s = Germany
s #g data stays there
a>g>r mine 1.4
b>g>r req 1.4
r>p res 1.4
r>s write 1.4
10 +k
link k>s
k #g delete the key
s = backups: not readable
k>s kill 1
b>g>r req 1
11 +t
link t>g
t #g 0 bytes through
g #a cost for each tenant
t>g ping 2
b>g>r req 1
r>p res 1
12
g #g who
r #g where
p #g filtered
s #g alone
w #g with tenant
a>g>r mine 1.4
b>g>r req 1.4
r>p res 1.4
r>s write 1
g>q>w msg 1
`,
'customer-migrations': `
u c 0,0.6 8 users
a b 1.3,0.6 blue server App|always on
o d 2.7,0 database old database
n d 2.7,1.4 database new database
f b 1.3,-0.5 yellow toggle Flag|who reads what
c b 4,0.7 orange workflow CDC|copies each change
b b 4,1.8 purple hammer Backfill|1,000 rows/s
k b 4,-0.4 green scale Checker|same data?
t b 1.3,1.8 orange undo Abort Rule|2 times slower: back
z d 2.7,2.6 package archive
links u>a a>o a>n
1 +u +a +o +n
cut a>o a>n
link o>n
a = App|off for 4 hours
a !!
n #r half copied
o>n slow 1.4
2
cut o>n
link a>o
n = new: empty
n #g only add, no lock
u>a>o req 2
3
link a>n
o #g still the boss
n #a a copy of new data
u>a req 2
a>o write 1.6
a>n write 1.6
4 +k +f
link o>k n>k f>a
k #a gaps until backfill
o>k ping 1.4
n>k ping 1.4
u>a>o req 1.4
5 +c
cut a>n
link o>c c>n
a #g writes one time
c #g same order
u>a>o write 1.6
o>c>n write 1.6
6 +b
link b>n
b #a waits when it is late
n #g newer row wins
b>n slow 3
o>c>n write 1
u>a>o req 1
7
k #r a row is missing
k #g repairs it
b>n write 1
o>k ping 2
n>k ping 2
8
link a>n
f #a 1 → 10 → 50 → 100%
n #g 46 ms
f>a ping 1
u>a req 3
a>o req 1.4
a>n req 1.4
9 -b
cut a>o o>c c>n
link n>c c>o
n #g is the boss now
c = Reverse Copy|new → old
o #g way back, no loss
u>a>n write 2
n>c>o write 1.6
10 -c -k +z
o !!
link n>z
n #g only this one
z #g 90 days
u>a>n req 2
n>z write 1
11 +t
link t>a
t #g rule is ready before
o = practice copy
o #g rehearse here first
t>a ping 1
f>a ping 1
u>a>n req 2
12 +k
f #a step by step
n #g no pause
t #g way back
u>a>n req 2.4
n>k ping 1
n>z write 1
`,
'fde-discovery': `
c p 0,0.4 buyer
o p 0,1.7 operator
f b 1.4,1 purple userCheck You|watch + ask
i b 2.7,-0.2 blue inbox Intake|2 min
m b 2.7,0.9 orange keyboard Manual Copy|45 min
a b 2.7,2 blue circleCheck Approve|1 min
d b 1.4,-0.2 yellow file One-page Memo|goal + limits
s d 1.4,3.2 file 50 real rows
v b 4,0.9 green rocket First Slice|one job
x b 4,2 orange ban Not Now|phase 2
n b 4,-0.2 green gauge Number|45 → 5 min
e p 0,2.9 security
links o>f f>m i>m m>a
1 +c +v
link c>v
c #a "we want AI"
v = 12 Features|nobody uses it
v #r wrong problem
c>v poison 2
2 -c -v +o +f +i +m +a
m #r the real pain
f #g watch for 30 min
o>f req 1.4
f>m ping 1
i>m req 1.6
m>a slow 0.6
3 +d +c
link c>d f>d
d #g one number, clear limits
f>d write 1.4
c>d ping 1.4
i>m slow 1
4 +e
link e>f
c #a wants profit
o #a wants less work
e #r can say no
c>d ping 1
o>f req 1
e>f req 1
5
o #g last 3 real cases
m = 7 Tabs + Excel|copied by hand
o>f req 1.6
f>m ping 1.6
i>m slow 1
6
i = 100 Cases|each day
m = 72% Simple|do these first
a = 28% Odd|a person looks
i>m req 3
m>a slow 1
f>m ping 1
7 +s
link f>s
s #r 14% are empty
f #g look on day 1
f>s ping 1.6
i>m req 1.4
8 +v +x
cut c>v
link m>v m>x
v = Invoice Match|high pain, easy
v #g first
x = 6-ERP Sync|hard
m>v res 1.6
m>x slow 0.6
9 +n
link v>n
n #g you can measure it
v := First Slice|one job
m>v res 2
v>n ping 1.4
10
x #r no mobile, no write-back
v #g day 3
m>v res 2
m>x poison 0.6
11
d #g sent in 24 h
f>d write 2
c>d ping 1
f>s ping 1
12
c #g signed
o #g wants it
s #g real data
v #g start
c>d res 1
o>f res 1
m>v res 2
v>n ping 1
`,
'vertical-slice': `
r b 0,0.7 blue file Real Files|50 of them
c b 1.4,0.7 purple sparkles Core Logic|the hard part
u b 2.8,0.7 green window Simple Screen|result + reason
o p 4,0.7 operator
a b 1.4,-0.4 yellow key Login Stub|one token
d d 2.8,-0.4 database SQLite: local
w b 2.8,1.9 yellow scroll Dry Run|writes a log
g d 0,1.9 sparkles 50 checked cases
e b 1.4,1.9 orange gauge Eval|each change
h b 4,1.9 blue users Human Team|does it today
p b 1.4,3 green rocket Production|week 2
k d 4,-0.4 chart scores
links r>c c>u u>o
1 +c +u +d +o
cut r>c c>u
link c>d
d = database: perfect
c = API|half done
u = Screen|0%
o #r has seen nothing
c>d slow 1
2 +r
link r>c c>u
d := SQLite: local
o #g uses it on day 3
r>c req 1.6
c>u>o res 1.6
3
c = Table Reader|the highest risk
c #g first
u #a colors: later
r>c req 2
c>u res 1.4
4
r #r bad scans, odd dates
c #g finds the real faults
r>c req 3
c>u>o res 1
5 +a +w
link a>c u>w
a #a real one in week 2
w #g changes nothing
c #g never a stub
r>c req 1.4
c>u res 1.4
u>w write 1
6
u = Two Panes|source + answer
u #g plain, but true
o #g corrects it
r>c>u res 1.6
u>o res 2
7 +g +e
link g>e e>c
e #g before you change prompts
g>e ping 2
e>c ping 1.4
r>c>u res 1
8 +k
link u>k
k #g 88 → 96%
k #a show the true number
r>c>u res 2
u>k ping 1.4
9 +h
link h>w
w = Compare|human vs slice
w #g no risk
h #g still decides
r>c>u res 1.6
u>w write 1.6
h>w req 1.6
10
u = Quiet Demo|you say nothing
o #g has the mouse
r>c>u res 1
u>o res 3
11
c = Full Auto|60%: stop
u = Assistant|saves 80%
u #g ship this
r>c slow 1
u>o res 2
12 +p
link e>p
p #g "do not turn it off"
e #g 94%
p #a now build the rails
r>c>u res 1.6
u>o res 1.6
e>p ping 1
`,
'production-hardening': `
u c 0,0.6 9 Monday traffic
g b 1.4,0.6 orange shield Gateway|login + limits
a b 2.8,0.6 blue server Core App|the prototype
v b 4.2,0.6 orange globe Vendor API|slow, fails
b b 4.2,-0.5 yellow unplug Breaker|stops for 30 s
q q 2.8,1.7 3 try again
x b 4.2,1.7 orange inbox Bad Jobs|look later
d d 2.8,-0.5 database database
k d 1.4,-0.5 key used keys
t b 1.4,1.7 purple activity Telemetry|logs + traces
p b 1.4,2.8 purple bell SLO Page|users feel it
z d 2.8,2.8 package tested backup
f b 0,1.9 yellow toggle Flag|off in seconds
links u>a a>v
1 +u +a
cut a>v
a #r no limits, no logs
a !
u>a poison 4
2 +g +t +d
cut u>a
link u>g g>a a>d a>t
g #g 1. login
t #g 2. logs
d #g 3. backup
u>g>a req 2
a>d res 1.4
a>t write 1
3 +v
link a>v
v #r 60 s
a #g stops at 8 s
u>g>a req 2
a>v slow 1
4 +q
link a>q
q #g waits, a little random
v #g can recover
a>q slow 1.4
a>v req 1
u>g>a req 1
5 +k
link g>k
k #g seen? do not repeat
u #a taps two times
u>g>a req 2
g>k ping 1.6
a>d write 1
6 +b
link a>b b>v
cut a>v
v !!
b #g app stays up
a>b poison 1.4
a>q slow 1
u>g>a res 2
7
g #r 429 for one script
a #g each sees own data
u>g req 5
g>a req 2
a>d res 2
8 +x
link q>x
g #g max size + form
x #a 3 tries, then here
u>g>a req 2
a>q slow 1
q>x slow 0.6
9
t #g one ID: answer in 60 s
u>g>a req 1.6
a>t write 3
a>d res 1
10 +p
link t>p
p #g not for a busy CPU
a>t write 2
t>p ping 0.6
u>g>a req 1.6
11 +z +f
link f>g d>a
z #g restore tested
f #g back in 5 s
u>g>a req 1.6
f>g ping 0.8
12
u = 3× peak load test
u #g before the launch
g #g holds
b #g holds
p #g quiet
u>g>a req 6
a>d res 3
a>t write 1.4
`,
'enterprise-security-review': `
c p 0,0.6 security team
t b 0,1.8 yellow file Trust Pack|SOC 2 + data map
u c 1.3,-0.6 5 tenant users
g b 1.3,0.6 orange shield SSO + Roles|no passwords
a b 2.6,0.6 blue server App API|least rights
d d 3.9,0.6 lock data: AES-256
k b 3.9,-0.5 yellow key KMS|customer key
l d 2.6,-0.5 scroll log: 7 years
n b 2.6,1.8 orange hash Tokenizer|hides PII
m b 3.9,1.8 purple sparkles LLM API|keeps nothing
s b 1.3,1.8 green package Build + SBOM|signed
p b 1.3,2.9 purple bug Pen Test|0 open high
links u>g g>a a>d
1 +c +a
link c>a
c #r 200 questions
a = Your Product|no proof
a #r 5 months of waiting
c>a slow 1
2 +t
cut c>a
link t>c
t #g on day 1
c #g day 7: yes
a := App API|least rights
t>c ping 2
3 +l +g +u
link a>l
l #g cannot be changed
u>g>a res 1.6
a>l write 2
4
u #a who are you?
g #a can it be changed?
a #a can it stop?
u>g poison 1.4
g>a res 1.4
a>l write 1
5 +d +m
link a>m
d #a where?
m #a who else gets it?
t #g a map of each hop
u>g>a res 1.4
a>d res 1.4
a>m res 1
6 +k
link k>d
k #g customer can stop it
a>d res 2
k>d ping 1.4
7
g #g left the company? out in seconds
u>g>a res 2
a>d res 1
8
u = tenant A + B
d #g filter in the database
u>g>a mine 1.4
a>d res 2
a>l write 1
9 +n
cut a>m
link a>n n>m
n #g SSN → [ID]
m #g no training
a>n poison 1.4
n>m res 1.4
10
t #g each rule has proof
l #g proof 1
k #g proof 2
g #g proof 3
t>c ping 1.4
u>g>a res 1
11 +s +p
link s>a p>s
s #g list of all parts
p #g each year
s>a res 1.4
p>s ping 1
t>c ping 1
12
c #g 7 days
t #g use it again
d #g safe
l #g proof
t>c ping 2
u>g>a res 1.6
a>d res 1.4
a>l write 1
`,
'onprem-airgap': `
v b 0,0.6 blue hammer Your CI|build + scan
b b 1.3,0.6 yellow package Signed Bundle|images, model, list
z b 2.6,0.6 orange scan DMZ Check|virus + hash
r d 3.9,0.6 package local registry
g b 3.9,1.8 orange shield Entry Gate|checks signatures
k b 2.6,1.8 blue boxes Kubernetes|no internet
m b 2.6,2.9 purple sparkles Local LLM|own GPU
c b 1.3,1.8 yellow key Private CA|customer's own
l b 3.9,2.9 green idCard License File|end date, offline
d b 1.3,2.9 purple file Diag File|no PII
f p 0,2.9 you
i b 2.6,-0.5 orange globe Internet|not here
links v>b b>z z>r r>g g>k
1 +k +i
link k>i
k #r hangs
i !!
k>i poison 2
2 -i +v +b +r
cut k>i b>z
link b>r r>k
b #g all in one file
k #g no outside call
v>b heavy 1.4
b>r heavy 1
r>k res 1.4
3 +i
link k>i
k = Web App|white screen
i = Fonts, CDN, Logs|hidden calls
i !!
k #a test with no internet
k>i poison 3
4 -i
r #g exact digest
k #g local address only
b>r heavy 1.4
r>k res 1.6
5
b #g parts list
v #g 0 critical faults
v>b ping 2
b>r heavy 1
6 +g
cut r>k
g #g signed: yes
g #r changed: no
b>r heavy 1
r>g res 1.4
g>k res 1.4
7 +m
link k>m
m #g same API as before
m #a smaller model
k>m req 2.4
8 +z
cut b>r
link b>z
z #a one way in
b>z heavy 1
z>r heavy 1
r>g res 1
g>k res 1
9 +c
link c>k
c #g renews by itself
c>k ping 1.4
k>m req 1
10 +l
link l>k
l #a warns 60 days before
k #g back with 1 command
l>k ping 1
r>g res 1
g>k res 1
11 +d +f
link k>d d>f
d #g customer reads it first
f #a no remote login
k>d write 1.4
d>f write 1
12
b #g signed
g #g checked
m #g local
d #g clean
v>b heavy 1
b>z heavy 1
z>r heavy 1
r>g res 1
g>k res 1
k>m req 1.4
`,
'platformization': `
t b 0,0.6 purple hammer Your Team|field + product
c b 1.4,0.6 green component Core Platform|one code
s b 2.8,0.6 yellow puzzle Adapter SDK|4 methods
a b 4.2,-0.5 blue building Acme|config
g b 4.2,0.6 blue building Globex|config
x b 4.2,1.7 orange building Bank X|own adapter
y b 2.8,-0.5 yellow braces Config|checked YAML
w b 2.8,1.7 orange send Webhook|signed, 3 s
r b 1.4,1.7 purple flask Contract Test|all 12 customers
m b 1.4,-0.5 purple gauge Fleet View|by tenant
u b 0,1.8 yellow book Runbook|2 pages
o p 0,2.9 customer ops
links t>c c>s s>a s>g s>x
1 +t +a +g +x
link t>a t>g t>x
a = Acme Fork|v1.1
g = Globex Fork|v1.4
x = Bank X Fork|v0.9
t #r each repair 12 times
t>a poison 1.6
t>g poison 1.6
t>x poison 1.6
2 +c
cut t>a t>g t>x
link c>a c>g c>x
c #g repair one time
c #a after the third customer
t>c write 1.6
c>a res 1
c>g res 1
c>x res 1
3
c = Same for All|85%: login, queue, log
a = Field Names|differ
g = Limits|differ
x = Rules|differ
t>c write 1
c>a res 1
c>g res 1
c>x res 1
4 +y
cut c>a
link c>y y>a
y #g no "if customer = Acme"
y #g live in 3 min
t>c write 1
c>y res 1.6
y>a write 1.6
5 +s
cut c>g c>x
a = SAP|adapter
g = Salesforce|adapter
x = NetSuite|adapter
s #g core sees one form
c>s res 2
s>g res 1.4
s>x res 1.4
6 +w
cut s>x
link c>w w>x
x = Tax Rule|runs at the bank
w #g core stays clean
c>w msg 1.4
w>x msg 1.4
c>s res 1
s>g res 1
7 +r
link r>c
r #g 0 breaks: release
t>c write 1.4
r>c ping 2
8
a = Ring 0|1 customer
g = Ring 1|25%
x = Ring 2|all
r #g stops by itself
c>y>a res 1.4
c>s>g res 1
9 +m
link c>m
x #r certificate is old
m #g not our fault
c>m ping 2
c>w poison 1
w>x poison 1
10
t #g field work goes back in
m = Speed|new customer: fewer days
t>c write 3
c>m ping 1.4
11 +u +o
link t>u u>o
u #g they run it alone
t>u write 1.4
u>o res 1.4
c>s res 1
12
y #g self-service
s #g narrow
c #g one code
r #g safe
c>y>a res 1.4
c>s>g res 1.4
c>w>x msg 1
r>c ping 1
`,
'api-integrations': `
e d 0,0.6 server old ERP
l b 1.3,0.6 orange gauge Limiter|5 requests/s
g b 2.6,0.6 orange scan Body Guard|200 can be a lie
m b 3.9,0.6 yellow puzzle Translator|their words → ours
d d 5.2,0.6 database clean data
r d 3.9,-0.5 file raw originals
x q 5.2,1.7 3 bad rows
a b 5.2,-0.5 blue boxes Your Apps|one format
k d 1.3,-0.5 bookmark last position
b b 1.3,1.8 yellow unplug Breaker|1 try each 60 s
c d 3.9,1.8 zap cache: 14 min old
t b 2.6,1.8 purple bell Alert|new field names
links l>e l>g g>m m>d d>a
1 +e +a
link a>e
a = Your Apps|3 own parsers
a #r all know the old format
e #r dates: 04/07/24
a>e req 2
2 +m +d
cut a>e
link e>m
m #g only this part knows it
a #g simple
e>m req 1.6
m>d write 1.6
d>a res 1.4
3 +r
link m>r
r #g new rule? read it again
e>m req 1.6
m>r write 1.4
m>d write 1.4
4 +x
link m>x
m #g one bad row: go on
x #a repair, then replay
e>m req 2
m>d write 2
m>x poison 0.5
5 +l +k
link l>k
cut e>m
link l>m
l = Sync Worker|250 rows a page
k #g time + last ID
e #g no deep page
l>e req 1.6
l>k write 1
l>m req 1.4
m>d write 1.4
6
l := Limiter|4 requests/s
l #g 429: waits
e #g 42% busy
l>e req 1
l>m req 1
m>d write 1
7 +g
cut l>m
g #r "200 OK": error inside
g #g 0 rows? stop
l>e req 1
l>g poison 1.4
g>m res 0.6
8 +b
link b>l
e #r 30 s for a call
b #g other customers: fine
b>l ping 0.6
l>e slow 0.6
9 +c
link c>d
e !!
c #g shows its age
b #a tries again soon
c>d res 1.4
d>a res 2
b>l ping 0.6
10
d #g same order: one row
l #a may send two times
l>e req 1.6
l>g req 1.6
g>m res 1.6
m>d write 1.6
11 +t
link g>t
t #g in 5 min, not Monday
g>t ping 1
l>g req 1.4
g>m res 1.4
m>d write 1.4
12
l #g polite
g #g careful
m #g one place
r #g replay
l>e req 1
l>g req 1.4
g>m res 1.4
m>r write 1
m>d write 1.4
d>a res 1.4
`,
'webhooks-sync': `
c b 0,0.6 orange globe Customer CRM|source of truth
g b 1.4,0.6 orange shield Webhook Gate|200 in 18 ms
q q 2.8,0.6 5 event queue
w b 4,0.6 blue server Worker|newest wins
d d 5.2,0.6 database your data
s d 4,-0.5 key seen event IDs
x q 4,1.8 2 failed events
p b 1.4,1.8 yellow clock Hourly Sweep|finds the rest
b b 0,1.8 orange skull Replay Bot|old message
o b 5.2,1.8 purple send Sender|your webhooks
u b 5.2,2.9 blue building Customer URL|public only
l b 2.8,2.9 green window Delivery Log|send again
h b 2.8,-0.5 purple scale Drift Check|same rows?
links c>g g>q q>w w>d
1 +p +c
link p>c
p = Poller|each 5 s
p #r 99% empty
p>c empty 5
2 -p +g +q +w +d
cut p>c
g #g checks the signature
g #g then only the queue
c>g req 1.6
g>q res 1.6
q>w res 1.4
w>d write 1.4
3 +b
link b>g
b #r older than 5 min: 401
g #g two secrets at a change
c>g req 1.4
b>g poison 1.6
g>q res 1.4
4 -b +s
link w>s
s #g second time: skip
w #a order can be wrong
q>w poison 2
w>s ping 2
w>d write 1
5
w = Join 12 Pings|1 read
w #g reads the newest row
c>g req 3
g>q res 3
q>w res 3
w>d write 0.6
6 +x
link w>x
x #a after 5 tries
w #g others go on
q>w res 1.6
w>d write 1.6
w>x poison 0.6
7 +o +u
link d>o o>u
o #r private address: no
u #g max 5 s
d>o res 1.4
o>u req 1.4
8
d = order + event together
d #g one commit
o #g crash? nothing lost
w>d write 1.4
d>o res 1.4
o>u req 1.4
9 +p
link p>q c>p
p := Hourly Sweep|finds the rest
p #g lost events come here
c>g req 1.6
g>q res 1.6
c>p slow 0.6
p>q res 0.6
10 +h
link h>q
h #a a row was deleted there
h #r more than 5%: ask
h>q ping 1
q>w res 1.4
w>d write 1
11 +l
link x>l
l #g customer repairs it
w>x poison 0.6
x>l res 0.6
q>w res 1.4
12
g #g fast
s #g once
p #g complete
l #g open
c>g req 1.6
g>q res 1.6
q>w res 1.6
w>s ping 1
w>d write 1.4
c>p slow 0.4
p>q res 0.4
`,
'enterprise-auth': `
u c 0,0.6 7 employees
h b 1.3,0.6 orange route Mail Router|acme.com → Okta
i b 2.6,-0.2 purple idCard Okta|login + MFA
a b 2.6,1.2 blue server Your App|checks the signature
s d 3.9,1.2 key sessions
c b 3.9,-0.2 yellow userCheck SCIM|adds + removes
r b 5.1,-0.2 yellow users Role Map|group → role
d d 5.1,0.9 database users
k b 5.1,2.1 orange ban Kill List|under 5 s
x b 1.3,1.8 orange skull False XML|changed answer
b b 2.6,2.4 yellow siren Break-glass|one admin key
l d 3.9,2.4 scroll identity log
t b 1.3,-0.5 green globe DNS Proof|owns acme.com
links u>h h>i i>a a>s i>c c>r r>d
1 +u +a +d
link u>a a>d
a = Your App|own passwords
u #r one left last month
d #r still active
u>a req 2
a>d poison 1
2 +i +s
cut u>a a>d
link u>i
i #g one login for all
a #g trusts the signature
u>i req 1.6
i>a ping 1.6
a>s write 1.4
3 +c +r
r = Users Off|by itself
link c>s
c #g left? off in 5 s
i>c write 1
c>r write 1
c>s kill 1
4 +x
link x>a
x #r real signature, false name
a #g uses a known library
x>a poison 1.6
i>a ping 1.4
a>s write 1
5 -x
i = Okta|OIDC + PKCE
a = Your App|signed JWT
a #g use this for new apps
u>i req 1.6
i>a ping 1.6
a>s write 1.4
6 +h +t
cut u>i
link t>h
h #g sends you to your company
t #g once
u>h req 1.6
t>h ping 0.6
h>i req 1.6
i>a ping 1.4
7
d #a only made at first login
c #g also before and after
i>c write 1.4
c>r write 1.4
r>d write 1.4
8
r := Role Map|group → role
r #g Finance → admin
r #g others → read
i>c write 1.6
c>r write 1.6
r>d write 1.6
9 +k
link k>s
k #g version 2 → 3
s #r old tokens: 401
c>s kill 1
k>s kill 1
10 +b
link b>a
i = Okta|2 certificates
i #g change with no stop
b #a is logged, sends an alarm
i>a ping 1.6
b>a req 0.6
11 +l
link a>l
l #g cannot be changed
l #g customer reads it too
i>a ping 1.4
a>l write 1.6
12
h #g where
i #g who
r #g what
k #g stop
u>h req 1.4
h>i req 1.4
i>a ping 1.4
i>c write 1
c>r write 1
r>d write 1
a>s write 1
a>l write 1
`,
};
