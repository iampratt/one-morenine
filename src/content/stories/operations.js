// Growing diagrams for cloud delivery and SRE. read.js explains the form.
export const OPERATIONS = {
'containers-k8s': `
u c 0,0 8 users
i b 1.3,0 orange lock Ingress|TLS + paths
s b 2.6,0 yellow signpost Service|one stable name
p1 b 3.9,-0.9 blue box Pod 1|ready
p2 b 3.9,0.1 blue box Pod 2|ready
p3 b 3.9,1.1 blue box Pod 3|ready
k b 2.6,1.5 purple settings Control Plane|wants 3 pods
g d 1.3,1.5 package image registry
c b 0,1.6 green hammer CI Build|one time
e d 2.6,2.7 key etcd: the plan
h b 1.3,2.7 purple gauge Autoscaler|CPU 65%
links u>i i>s s>p1 s>p2 s>p3 c>g g>k k>p3 k>e h>k
1 +c +p1 +p2
link c>p1 c>p2
c = Laptop|Python 3.12
p1 = Test VM|Python 3.12
p2 = Customer VM|Python 3.9
p2 #r a library is missing
c>p1 write 1.4
c>p2 poison 1.4
2 +g
cut c>p1 c>p2
link g>p1 g>p2
g #g same bytes everywhere
p1 = Cloud|same image
p2 = Customer|same image
c>g write 1.6
g>p1 write 1.4
g>p2 write 1.4
3 -g -c +u +s +p3
cut g>p1 g>p2
link u>s
p3 = Pod 3|loads for 8 s
p3 #a no traffic yet
u>s>p1 req 2.4
u>s>p2 req 2.4
s>p3 ping 1
4 +c +g
c = 2-stage Build|1.4 GB → 120 MB
g #g fast pull
c>g write 1.6
u>s>p1 req 1.6
u>s>p2 req 1.6
5
p1 = App A|2 CPU · 1 GB
p2 = App B|1 CPU · 512 MB
p1 #a sees only itself
p3 = Host Kernel|shared by all
u>s>p1 req 1.6
u>s>p2 req 1.6
6 +k +e
k #g repairs the difference
p3 = Pod 3|starts again
k>p3 write 1.4
k>e ping 1
g>k write 1
u>s>p1 req 1.4
7
s #g api.prod.svc
p1 #a address changes
p2 #a address changes
u = web frontend
u>s>p1 req 2
u>s>p2 req 2
u>s>p3 req 2
8 +i
cut u>s
i #g one door for all
p1 = API|/api
p2 = Login|/auth
p3 = Web|/
u>i>s req 3
s>p1 req 1.4
s>p2 req 1.4
s>p3 req 1.4
9
k = Kubelet|liveness probe
p1 !!
p2 !!
k #r do not test the database
k>p3 poison 1.4
s>p1 poison 1
s>p2 poison 1
10
p1 = Pod v2.5|ready
p2 = Pod v2.4|works
p3 = Pod v2.4|ends its requests
k #g keeps 2 up
u>i>s>p1 res 2
s>p2 req 2
s>p3 empty 0.8
11 +h
h #g 3 → 6 pods
k = Control Plane|wants 6 pods
h>k ping 1.4
k>p3 write 1
u>i>s>p1 res 3
s>p2 res 3
s>p3 res 2
12
c #g one image
i #g TLS
k #g repairs
h #g scales
u>i>s>p1 res 2
s>p2 res 2
s>p3 res 2
c>g write 1
`,
'cloud-networking': `
u c 0,0 9 internet
l b 1.3,0 orange balancer Load Balancer|port 443 only
a b 2.6,-0.3 blue server App A|private, zone a
b b 2.6,0.8 blue server App B|private, zone b
d d 3.9,0.2 database database: private
n b 1.3,1.2 yellow route NAT Gateway|only outbound
s b 0,1.3 green globe Stripe|outside API
v b 2.6,2 green network VPC Endpoint|cloud backbone
o d 3.9,1.8 file S3
c b 0,2.6 purple building Customer VPC|10.0.0.0/16
p b 1.3,2.6 purple network PrivateLink|no internet
f d 3.9,-0.9 scroll flow logs
links u>l l>a l>b a>d b>d
1 +u +d
link u>d
d #r port 5432 is open
u = users + bots
d !
u>d poison 5
2 +l +a
cut u>d
u #r scans stop here
d #g no public address
u>l>a>d req 2.4
3 +c +p +b
link c>p p>b
p #g one service only
c>p>b ping 2.4
u>l>a>d req 1.4
4
a = Zone A|10.20.16.0/20
b = Zone B|10.20.32.0/20
d #g copies in 2 zones
u>l>a>d req 2
u>l>b>d req 2
5 +n +s
link b>n n>s
n #g out: yes · in: no
b>n>s write 2
u>l>a>d req 1.4
6
l = Group: LB|443 from all
a = Group: App|only from LB
d #g only from App
u>l>a>d req 2.6
b>n write 1
7
n = Egress Proxy|list of names
s = evil.io|not on the list
s #r blocked
b #r is it safe?
b>n poison 2
u>l>a>d req 1.4
8 +v +o
link b>v v>o
n := NAT Gateway|$ for each GB
v #g no NAT cost
b>v>o heavy 3
b>n>s write 0.6
9
p = Transit Hub|10+ networks
p #g one hub for all
c = Other VPC|own addresses
c>p>b ping 2
b>v>o heavy 1
10
link a>b
a #g certificate
b #g certificate
a>b ~ mTLS
a>b res 3
u>l>a req 1.4
11 +f
link a>f
f #g who, where, blocked?
a>f write 2
u>l>a>d req 2
b>n write 1
12
p := PrivateLink|for customers
l #g only open door
d #g private
v #g no internet
u>l>a>d req 2
u>l>b>d req 2
c>p>b ping 1.4
a>f write 1
`,
'iac-environments': `
e p 0,0 engineer
g d 0,1.3 gitBranch Git repo
t b 1.3,0.6 green hammer Terraform|plan, then apply
m b 1.3,-0.6 yellow package Module|v2.4
s d 1.3,1.9 lock state file
o b 0,2.6 orange shield Policy Check|no open ports
a b 2.7,-0.6 blue boxes Dev + Stage|size 1
b b 2.7,0.6 blue boxes Production|size 4
c b 2.7,1.8 blue building Bank Install|own keys
n b 3.9,1.2 purple bell Night Check|finds changes
r b 2.7,2.9 purple refresh GitOps|pulls from Git
links g>t t>a t>b t>c t<>s m>t
1 +e +a +b
link e>a e>b
a #r different
b #r nobody knows why
e>a poison 1.6
e>b poison 1.6
2 +g +t
cut e>a e>b
link e>g
t #g reviewed first
e>g write 1.4
g>t write 1.4
t>b write 1.4
3 +m +c
m #g one source
t>a write 1.4
t>b write 1.4
t>c write 1.4
m>t write 1
4 +s
s #a never in Git
t<>s ~ name → real ID
g>t write 1.4
t<>s ping 2
t>b write 1
5
s #g one lock
t = Run 41|has the lock
m = Run 42|waits
m #a waits
t<>s ping 2
t>b write 1.6
6 -m
a = 1. Network|first
b = 2. Subnets + Storage|same time
c = 3. Database + App|last
link a>b b>c
t>a write 1.4
a>b>c write 1.4
7 +n
cut a>b b>c
link b>n n>t
b #r changed by hand
n #a plan is not empty
b>n ping 1.4
n>t msg 1
8
a = 1 · Network|each quarter
b = 2 · Data|cannot delete
c = 3 · Apps|each day
s = 3 small state files
s #g small damage
t<>s ping 1.4
t>c write 3
t>a write 0.3
9 +o
link g>o
o #r blocks "allow all"
e>g write 1.6
g>o ping 1.6
g>t write 1
10 +r
link r>c
e #g no keys on laptops
r #g repairs differences
e>g>t write 1.4
r>c write 1.4
11
b = Old Database|made by hand
t = import|versions fixed
t #g not made again
g>t write 1.4
t>b res 1.4
t<>s ping 1
12 +m
g #g reviewed
o #g rules
s #g locked
n #g no drift
e>g>t write 1.6
t>a res 1.4
t>b res 1.4
t>c res 1.4
n>t ping 0.6
`,
'observability': `
u c 0,1 8 users
g b 1.3,1 blue globe Gateway|span 0
o b 2.6,1 blue cart Orders|span 1 · 18 ms
p b 3.9,0.4 blue creditCard Payments|span 2 · 812 ms
k b 3.9,1.5 blue inbox Kafka|span 3 · 4 ms
c b 2.6,2.3 green filter OTel Collector|batch + clean
m d 1.3,3.4 chart metrics
t d 2.6,3.4 workflow traces
l d 3.9,3.4 scroll logs
a b 1.3,2.3 orange bell SLO Alert|error budget
e p 0,2.8 on-call engineer
links u>g g>o o>p o>k c>m c>t c>l m>a a>e
1 +u +g +o +p +e
e #r "the site is slow"
p #a which part?
u>g>o>p slow 1.6
2 +m +t +l
link g>m o>t p>l
m #a when?
t #a where?
l #a why?
u>g>o>p req 2
g>m req 1
o>t req 1
p>l req 1
3
l #g JSON + trace ID
u>g>o req 2
p>l req 2.6
4
g #g rate, errors, time
o = Host|CPU · disk · queue
o #g use, wait, errors
u>g>o req 2
g>m req 2
5
p #r one pod: 10 s
m #g histogram, not average
u>g>o>p slow 1.4
g>m req 2
6
g #r label: user_id
m #r 50M series
m !
g>m slow 6
u>g>o req 1.4
7 +k
cut p>l
o #g passes the trace ID
p #r slowest
u>g>o>p mine 1.6
o>k mine 1.6
o>t mine 1.4
8 +c
cut g>m o>t
link o>c
c = Tail Sampler|decides at the end
c #g all errors, 1% good
o>c mine 3
c>t mine 1
9
c := OTel Collector|batch + clean
c #g any vendor
o>c req 3
c>m req 1.4
c>t req 1.4
c>l req 1.4
10 +a
a #g pages on user pain
m #a CPU 85%: no page
c>m>a kill 1.4
a>e kill 0.8
11
a = 0 min: Alert|errors 4%
g = 1 min: Checkout|is red
t #a 2 min: slow shard
l #g 3 min: go back
c>m>a>e kill 1
c>t mine 1.4
c>l res 1.4
12
c #g one pipeline
t #g same trace ID
l #g same trace ID
a #g budget only
u>g>o>p mine 1.4
o>c mine 2
c>m req 1.4
c>t req 1.4
c>l req 1.4
`,
'slo-incidents': `
u c 0,0 9 users
p b 1.3,0 blue server Production|API
s b 2.6,0 green gauge SLI|99.96% good
b b 3.9,0 yellow hourglass Error Budget|43 min/month
a b 2.6,1.2 orange bell Alert|14 times too fast
r b 1.3,1.2 orange route Alert Router|by owner
i b 1.3,2.4 purple userCheck Commander|leads
o b 0,2.4 purple hammer Ops Lead|repairs
c b 2.6,2.4 purple message Comms Lead|status page
k d 0,1.2 book runbook
m d 3.9,2.4 scroll post-mortem
f b 3.9,1.2 blue rocket New Features|release
links u>p p>s s>b b>f s>a a>r r>i i>o i>c
1 +u +p +a +r
link p>a
a = CPU 82%|20 alerts a week
a #r users feel nothing
r = Engineer|tired
u>p res 3
p>a poison 3
a>r ping 3
2 +s +b
cut p>a
a #g only user pain
r = Engineer|can sleep
u>p>s res 2.4
s>b res 1.4
3 +f
s #a SLI: what users get
b = SLO: 99.9%|your goal
f = SLA: 99.5%|the contract
f #r money back below this
u>p>s>b res 2
4
b #r 0% left
f = New Features|stopped
f !!
r = Reliability Work|goes first
u>p>s poison 2
b>f empty 1
5
a #g long + short window
r = 14×: page|1×: ticket
u>p>s poison 1.6
s>a>r ping 1.6
6
s = 4 Signals|delay, traffic, errors, load
s #r database pool 92%
r := Alert Router|by owner
u>p>s poison 2
s>a ping 1.4
7
r = Router|SEV 1, 2, 3
r #g the right team
s>a>r ping 2
u>p>s poison 1
8 +i +o +c
i #g does not type
o #a changes the system
c #a news each 15 min
a>r>i ping 1
i>o msg 1.4
i>c msg 1.4
9
link o>p
o #g go back first
p #a cause: later
i>o msg 1
o>p res 1.4
u>p>s res 2
10 +k
link k>o
cut o>p
k #g 3 tested steps
a>r>i ping 1
k>o msg 1.6
11 +m
link c>m
m #g no blame, real tasks
i>c msg 1
c>m write 1.6
u>p>s res 2
12
f = New Features|safe speed
b #g controls the speed
i #g clear roles
m #g fewer repeats
u>p>s>b res 2
b>f res 1
s>a>r>i ping 0.8
c>m write 1
`,
'blameless-postmortems': `
u c 0,0 9 users
e b 1.3,0 orange balancer Edge|retries
p b 2.6,0 blue server API Pool|threads
c b 3.9,-0.6 yellow zap Cache|cold
d d 3.9,0.6 database main database
g b 1.3,1.2 purple flask Game Day|adds a fault
s d 2.6,1.8 package snapshots
r b 3.9,1.8 green refresh Test Restore|each quarter
t b 1.3,2.4 yellow clock Timeline|facts, UTC
x b 0,2.4 green userCheck Review|45 minutes
a b 2.6,2.9 green listChecks Actions|3, with owners
o b 1.3,3.5 purple book Library|all teams
links u>e e>p p>c p>d
1 +u +e +p +c +d
p #r all threads wait
e #r tries again
d #r full
u>e>p slow 2
p>c slow 1.4
p>d poison 2
2 +g
link g>d
g = Engineer|2 at night
g #a no question, no test run
d #r deleted
g>d poison 1
u>e>p slow 1
3 -g +s +r
link s>r
s = backup: hours
c = Active Copy|0 s, costs most
r = Warm Standby|2–10 min
d #a how much can you lose?
u>e>p req 2
p>d write 1.4
s>r write 1
4 -s -r +g
cut g>d
link g>p
g #g stops itself
p = API Pool|5% gets the fault
p #a +400 ms
g>p ping 1.4
u>e>p res 2
p>c res 1.4
5 -g +t
cut g>p
link e>t p>t
t #g logs, alerts, chat
u>e>p req 1.4
e>t msg 1.4
p>t msg 1.4
6 +x
link t>x
e #a no canary
p #a no alert
d #a no limit
x #g many causes, no villain
e>t msg 1
t>x msg 1
7 +a
link x>a
cut p>t
a #g prevent, detect, reduce
x = Review|owner + date
t>x msg 1
link t>a
cut x>a
t>a write 1.6
8 +o
link a>o
o #g others repair it too
t>a write 1
a>o msg 1.6
9 +s +r
link d>s
s #a job is green
r #g really works: 4 min
d>s>r write 2
u>e>p req 1.4
10
t = 48 Hours|draft
x = Week 1|review
a = Month 1|read-out
t>x msg 1.4
t>a write 1.4
11
x #r hidden blame
a #r 25 tasks, no owner
o #g max 3, each closed
t>x poison 1
t>a>o write 1.4
12 +g
cut e>t
link g>p
g #g small faults
r #g tested
a #g closed
p #g stronger
u>e>p res 3
g>p ping 1
d>s>r write 1
t>a>o write 1
`,
'cloud-finops': `
p b 0,0 blue gitPull Pull Request|adds servers
a b 1.3,0 blue server App|12% CPU
s b 1.3,-1.1 green gauge Autoscaler|follows traffic
c b 2.6,-1 green zap Cache|88% hits
d d 3.9,-0.5 database database
n b 2.6,0.4 orange route NAT Gateway|$ for each GB
v b 2.6,1.5 green network VPC Endpoint|$0
o d 3.9,1.2 file object storage
b b 1.3,1.4 yellow dollar Bill|$185k a month
f b 1.3,2.6 purple chart FinOps|cost per request
t c 0,2.6 7 product teams
g b 0,1.3 orange shield Budget Check|in the PR
links p>a a>n n>o a>b b>f f>t
1 +p +a +b +n +o
b #r +45%
a #r too large
o #r logs never end
p>a write 1.4
a>n>o write 3
a>b poison 2
2 +f
f #g $ per 1M requests
b>f ping 1.6
a>b ping 1.6
3 +s
link s>a
a = App|ARM, 65% CPU
s #g night: 1 server
b #g −32%
s>a res 1.4
a>b res 1
4
n = Other Zone|$ both ways
a #a keep traffic local
a>n>o poison 3
s>a res 1
5
o #g 30 days, then cheap
o = hot → cold → archive
n = Lifecycle Rule|by age
a>n>o write 2
a>b res 1
6 +v
link a>v v>o
n := NAT Gateway|$ for each GB
n #r leak
v #g no cost
a>v>o res 3
a>n poison 1
7 -v
s = Mix|65% plan, 20% spot
s #g steady part: −45%
a #a peaks: normal price
s>a res 2
a>b res 1
8 +c +d
link a>c c>d
c #g fewer reads
d #g a small one is enough
a>c res 4
c>d write 0.8
9
d = own database · 2 people
d #r hidden cost: people
c = Managed Service|0 pages at night
c #a higher price
a>c res 2
c>d slow 1
10 +t
f #g shows, does not blame
t #a each sees its cost
b>f ping 1.4
f>t ping 1.4
11 +g
link g>p
g #g +$380 a month?
p #a talk before the merge
g>p ping 1
p>a write 1.4
12 +v
s #g right size
c := Cache|88% hits
v #g no leaks
f #g cost per request
p>a write 1
a>c res 2
a>v>o res 2
b>f>t ping 1
`,
};
