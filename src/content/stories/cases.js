// Growing diagrams for the core and media case studies. read.js explains the form.
export const CASES = {
'design-rate-limiter': `
u c 0,0 8 clients
x b 0,1.4 orange bot Bot|100k requests/s
g b 1.4,0 orange gauge Gateway 1|stateless
g2 b 1.4,1.4 orange gauge Gateway 2|stateless
r d 2.8,1.7 zap Redis A
r2 d 2.8,2.7 zap Redis B
b b 2.8,0.4 blue server Backend|protected
c b 1.4,-1 yellow file Rules|hot reload
l b 0,2.6 yellow zap Local Block List|0.1 ms
m b 2.8,-0.7 purple chart Telemetry|429 rate
k b 1.4,2.6 yellow unplug Breaker|5 ms limit
links u>g x>g2 g>b g2>b g>r g2>r
1 +u +g +r +b
r #g one atomic step
g #a adds less than 2 ms
u>g>b req 2
g>r ping 2
2 +g2 +x
r #a 100M keys = 15 GB
g #a 200k/s in all
u>g>b req 3
x>g2 req 3
g>r ping 3
g2>r ping 3
3 -r
g = Gateway 1|counts alone
g2 = Gateway 2|counts alone
b #r 50 gateways: 500, not 10
x>g2>b req 4
u>g>b req 2
4 +r
r #r both read 1
g #r lets it in
g2 #r lets it in
g>r ping 3
g2>r ping 3
g>b req 1.4
g2>b req 1.4
5 +c +r2
link c>g g2>r2
c #g no restart
r #g keys on more servers
c>g write 1
u>g>b req 2
g>r ping 2
g2>r2 ping 2
6
r = Token Bucket: 2 numbers
r #g small burst is fine
r2 = Sliding Count
r2 #g no double at the edge
u>g>b req 2
x>g2 poison 3
g>r ping 2
g2>r2 ping 2
7 +l
link g2..l
l #g no call to Redis
r2 #g gives small leases
x>g2 poison 6
g2>r2 ping 0.6
u>g>b req 2
8
x = Large Office|one address
g2 #a user, then company, then IP
r #g one clock for all
x>g2>b req 3
g2>r ping 1.4
u>g>b req 1.4
9
g = USA|own Redis
g2 = Europe|own Redis
r = Redis USA
r2 = Redis EU
link r<>r2
r<>r2 ~ each few s
u>g>b req 2
x>g2>b req 2
r<>r2 write 1
10 +k
cut r<>r2
r !!
g #g feed: let it in
g2 #r login: stop
u>g>b req 2
x>g2 poison 2
11 +m
link g>m
g = Shadow Mode|48 h, no block
m #g who would be blocked?
u #g gets Retry-After
u>g>b req 2
g>m write 1.4
12
r #g atomic
l #g hot keys
k #g no Redis: still up
m #g watched
u>g>b req 2
x>g2 poison 3
g>r ping 1.4
g2>r2 ping 1
`,
'design-autocomplete': `
u c 0,0.6 9 typing users
b b 1.3,0.6 blue window Browser|waits 200 ms
c b 2.6,0.6 green globe CDN|15 min
r b 3.9,0.6 orange route Range Router|by first letters
t1 b 5.1,-0.4 green network Trie a–e|in RAM
t2 b 5.1,0.6 green network Trie s|2 parts
t3 b 5.1,1.6 green network Trie t–z|in RAM
q q 2.6,1.9 5 search log
a b 3.9,1.9 purple sigma Counter|1 in 100
s d 5.1,2.8 package snapshot v42
f b 2.6,3 orange shield Filter|PII + bad words
n b 2.6,-0.5 yellow globe Normalizer|Café = café
links u>b b>c c>r r>t1 r>t2 r>t3 b>q q>a a>s
1 +u +b +c +r +t1
b #a a new list each letter
t1 #g top 5 in RAM
u>b req 3
b>c>r req 2
r>t1 res 2
2
cut r>t1
t1 = SQL|LIKE 'ap%'
link r>t1
t1 #r CPU 99%
b>c>r req 5
r>t1 req 5
3
t1 = "app"|apple 90, apps 75
t1 #g words share the start
b>c>r req 2
r>t1 res 2
4
t1 = Node "ap"|its top 5
t1 #g ready: under 1 ms
b>c>r req 3
r>t1 res 3
5 +q
link q>t1
cut q>a
t1 #r writes stop the reads
t1 !
b>q write 2
q>t1 write 3
r>t1 req 2
6 +a
cut q>t1
link q>a
a #g 100 times less work
b>q write 3
q>a write 1
r>t1 res 2
7 +s
link s>t1
s #g built offline
t1 #g changes at once
q>a>s write 1
s>t1 ping 1
r>t1 res 2
8 +t2 +t3
cut s>t1
link s>t3
t2 #g "s" is large: 2 parts
r>t1 res 1.4
r>t2 res 2
r>t3 res 1.4
b>c>r req 2
9
b #g 3 times fewer calls
c #g 94% end here
u>b res 3
b>c res 3
c>r req 0.4
10 +f
link b>f f>q
cut b>q
f #r email never logged
b>f poison 1
f>q write 1
q>a>s write 1
11 +n
link b>n n>r
n #a "aple" → apple
b>n req 1.6
n>r req 1.6
r>t1 res 1.4
12
b #g waits
c #g 94%
t2 #g RAM
s #g each hour
b>c>r req 1.6
r>t2 res 1.6
b>f>q write 1
q>a>s write 1
s>t3 ping 0.6
`,
'design-web-crawler': `
q q 0,0.6 6 URL frontier
r b 1.3,0.6 orange route Host Router|one line per site
f b 2.6,0.6 blue bot Fetchers|async
w b 3.9,-0.4 yellow globe Web Sites|robots.txt
n b 2.6,-0.5 yellow signpost Local DNS|under 1 ms
p b 3.9,0.9 green code Parser|text + links
b b 2.6,1.8 purple filter Bloom Filter|seen before?
h b 3.9,2 purple layers SimHash|nearly the same?
s d 5.1,0.9 file page store
j b 5.1,-0.4 orange window Browser Pool|5% only
c d 1.3,1.8 bookmark checkpoint
m b 1.3,-0.5 purple chart Dashboard|429, DNS, speed
links q>r r>f f>w f>p p>s
1 +q +r +f +w +p +s
q #a best pages first
w #g we read slowly
q>r>f write 2
f>w req 1.6
f>p res 1.4
p>s res 1.4
2
f #a 24k pages/s
s #a 50 TB a month
q>r>f write 4
f>p res 3
p>s res 3
3 -r -p -s
cut r>f
link q>f
w = Small Blog|1,000 requests/s
w #r it blocks us
q>f write 5
f>w req 5
4 +n
link f>n
n = System DNS|300 ms
n #r all wait
w = Calendar|no end
w #r a trap
q>f write 1.4
f>n ping 1
f>w req 1.4
5 +r +p +s +b
cut q>f
link r>f p>b
b #g new links only
q>r>f write 2
f>w req 1.6
f>p>s res 1.4
p>b ping 1.6
6
r #g site A: each 2 s
q #a by value
q>r>f write 3
f>w req 1.4
f>p res 1
7 +h
link p>h
b #g 12 GB for all URLs
h #g copy? do not store
f>p res 1.6
p>b ping 1.6
p>h ping 1.6
p>s res 1
8 +j
link w>j
n #g own cache
j #a slow: only when needed
r #r too deep: stop
f>n ping 2
f>w req 1.6
f>p res 1.4
9
r = Host Ring|site → region
f = Fetchers EU|.uk + .de
n #g near the site
q>r>f write 2
f>w req 2
f>p>s res 1.4
10 +c
link r>c
c #g crash: go on
f #a max 10 s, 10 MB
w #r 503: wait longer
r>c write 1.4
q>r>f write 1.6
f>w req 1
11 +m
link m>r
m #g slow down in time
f #g says who we are
f>w req 2
m>r ping 1
f>p res 1
12
r #g polite
b #g no repeat
h #g no copies
c #g safe
q>r>f write 2
f>w req 1.6
f>p>s res 1.6
p>b ping 1
`,
'design-notifications': `
a b 0,0.6 blue server App Services|event only
r b 1.3,0.6 orange route Router|who, where, when
p d 1.3,-0.5 user preferences
c q 2.6,-0.2 2 critical: OTP
b q 2.6,1.2 6 bulk: news
t b 1.3,1.8 yellow file Templates|language + version
w b 3.9,0.4 blue send Senders|own pool
k d 3.9,-0.7 key sent IDs: 24 h
v b 5.1,-0.2 green message Vendor A|main
v2 b 5.1,0.9 green message Vendor B|backup
u c 6.3,0.4 8 users
x q 3.9,1.6 2 failed messages
l d 5.1,2.1 scroll delivery log
f b 2.6,2.8 purple users Splitter|1,000 each
links a>r r>c r>b c>w b>w w>v v>u
1 +a +v
link a>v
a #r waits 4 s
v = Email Vendor|slow
v #r 503
a>v poison 2
2 +r +p +w +b
cut a>v
link r>p
v := Vendor A|main
a #g back in 18 ms
p #g wants it? sleeps now?
a>r req 1.6
r>p ping 1.6
r>b msg 1.4
b>w msg 1.4
w>v res 1.4
3 +c
c #g under 2 s, own lane
b #a can wait
a>r req 1.6
r>c req 1
r>b msg 4
c>w res 1
b>w msg 2
w>v res 1.4
4 +t
link t>r
t #g one text, all languages
a>r req 1.4
t>r ping 1
r>c req 1
c>w>v res 1
5
b #g max 3 a week
w #g max 200/s
r>b msg 4
b>w msg 1
w>v res 1
6 +v2 +u
link w>v2 v2>u
v !!
v2 #g takes over
c>w res 2
w>v2 res 2
v2>u res 2
7 +x
link w>x
x #a temporary: 3 tries
x #g repair + send again
c>w res 1.4
w>x poison 0.6
w>v res 1.4
v>u res 1.4
8 +k
link w>k
k #g claim, then sent
b>w msg 2
w>k ping 2
w>v res 1.4
v>u res 1.4
9 +f
link f>b
f #g 50M people in parts
f>b msg 5
b>w msg 5
w>v res 2.4
w>v2 res 2.4
v>u res 2.4
10 +l
link v2>l
l #g wrong address: stop
w>v2 res 1.4
v2>l write 1.4
v2>u res 1.4
11
c #g 2 vendors
b #a cheap, 1 vendor
r>c req 1.4
r>b msg 2
c>w>v res 1.4
v>u res 1.4
12
r #g asks first
c #g fast lane
k #g one time
v2 #g backup
a>r req 1.6
r>c req 1
r>b msg 2
c>w>v res 1.4
b>w msg 1
v>u res 1.4
`,
'design-instagram': `
u c 0,0.4 9 users
c b 1.3,-0.6 green globe CDN|97% of images
p b 1.3,0.4 blue server Post API|ID by time
s b 1.3,1.5 blue eye Story API|unseen first
q q 2.6,0.4 5 new posts
w b 3.9,0.4 orange users Fan-out|to each follower
r d 5.1,0.4 listOrdered feed lists
o d 3.9,1.5 sparkles famous posts
m b 5.1,1.5 purple merge Feed Mixer|joins + ranks
t b 2.6,-0.6 orange window Photo Worker|small sizes
d d 2.6,1.5 clock stories: 24 h
l b 2.6,2.6 yellow bookmark Likes|16 counters
k b 3.9,2.6 purple sparkles Ranker|80 ms limit
a b 5.1,2.6 purple gauge Alerts|lag + spam
links u>p p>q q>w w>r r>m o>m
1 +u +p +q +w +r +o +m
r #g normal: write early
o #a famous: read late
u>p>q req 1.4
q>w>r write 1.6
r>m res 1.6
o>m res 1
2 +c
link u>c
c #a 100 TB new a day
r #a 180k reads/s
u>c res 4
u>p req 1
r>m res 3
3 -q -w -o -m -c -r +d
link p>d
d = one SQL database
d #r joins on each scroll
d !
u>p req 4
p>d req 4
4 -d +q +w +r
w #r 300M writes for 1 post
r #r late by 20 min
q n6
u>p>q req 1
q>w>r write 6
5 +o +m
link q>o
w #g only active followers
m #g joins both
u>p>q req 1.4
q>w>r write 1.6
q>o write 0.6
r>m res 1.6
o>m res 1
6 +t +c
link p>t t>c
cut u>c
link u>c
t #g no location data
c #g 97% near you
u>p>t req 1.4
t>c write 1.4
u>c res 3
7 +s +d
d := stories: 24 h
link u>s s>d
d #g goes away by itself
s #g new ones first
u>s req 2
s>d res 2
8 +l
link s>l
s = Like API|100k/s
l #g no hot row
l #a sum each second
u>s req 5
s>l write 5
9
r = lists: USA + EU
r #g near the user
m #a new user? show popular
r>m res 2
o>m res 1
u>c res 2
10 +k
link k>m
k !!
m #g newest first: still OK
r>m res 2
o>m res 1
11 +a
link m>a
a #g late feed, spam
c #g less traffic, less cost
u>c res 2
m>a ping 1
r>m res 1.4
12
c #g images
r #g fast
o #g famous
d #g 24 h
u>c res 2
u>p>q req 1
q>w>r write 1.4
r>m res 1.4
o>m res 1
u>s req 1
`,
'design-dropbox': `
a b 0,0 blue window Laptop A|watches files
b b 0,2.2 blue smartphone Phone B|same folder
h b 1.3,0 yellow puzzle Chunker|4 MB parts
m b 1.3,1.1 green server Meta API|names + versions
s d 2.7,-0.3 package S3 blocks
i d 2.7,0.8 hash known hashes
d d 2.7,1.9 database file tree
q q 2.7,2.9 4 changes
n b 1.3,2.9 purple bell Push|1 s
r d 4,-0.3 globe second region
c d 4,0.8 package cold storage
g b 4,1.9 purple gauge Watch|errors, abuse
links a>h h>s a>m m>d
1 +a +h +s +m +d
h #g only the changed part
s #g parts never change
a>h heavy 1.4
h>s heavy 1.4
a>m req 1
m>d req 1
2
s #a 15 EB
d #a 70k requests/s
a>h>s heavy 3
a>m>d req 3
3 -h -s
m = One API|all bytes here
m #r network is full
d #r too many questions
a>m heavy 5
m>d heavy 2
4 +b
link b>m
a #r 2 KB edit: 500 MB sent
b #r asks each second
m !
a>m heavy 4
b>m ping 5
m>d req 3
5 +h +s
m := Meta API|names + versions
h #g bytes: straight to S3
m #g only small text
a>h>s heavy 2.4
a>m>d req 1.6
b>m req 1
6 +i
link h>i
i #g known part: not sent
d #g saved after all parts
a>h heavy 1.4
h>i ping 2
h>s heavy 0.8
a>m>d req 1
7
d = tree: by folder ID
d #g one folder, one shard
a>m>d req 2
b>m req 2
8
a = Laptop A|v4 → v5
b = Phone B|also from v4
m #r B is late
d #g keeps B as a copy
a>m>d req 1.4
b>m req 1.4
9 +q +n
link d>q q>n n>b
n #g "something changed"
b #g then gets the parts
a>m>d req 1.4
d>q>n ping 1.4
n>b ping 1.4
10 +r
link s>r
r #g 11 nines
s #g checks its own bits
s>r write 1.4
a>h>s heavy 1.4
11 +c +g
link s>c
c #g old: read in ms
g #a too much sharing?
s>c write 1
a>h>s heavy 1.4
12
h #g parts
i #g once
d #g versions
n #g 1 s
a>h>s heavy 1.6
a>m>d req 1.4
d>q>n ping 1
n>b ping 1
`,
'design-youtube': `
c p 0,0.4 creator
a b 1.3,0.4 blue server Upload API|gives a link
r d 1.3,-0.7 file raw video
q q 2.6,-0.5 4 encode jobs
w1 b 3.9,-1 orange cpu 360p|4 s parts
w2 b 3.9,0.1 orange cpu 4K|GPU
o d 5.1,-0.4 file video parts
s b 5.1,0.8 yellow shield Origin Shield|asks one time
e1 b 3.9,1.6 green globe London|96% here
e2 b 5.1,1.9 green globe Tokyo|96% here
u c 2.6,1.9 9 viewers
v q 1.3,1.9 5 view events
n b 0,1.9 purple sigma View Counter|each 10 s
b b 0,3 orange bot Bot Filter|false views
l b 2.6,0.7 yellow lock License|signed cookie
g d 3.9,2.8 package cold storage
links c>a c>r r>q q>w1 q>w2 w1>o w2>o o>s s>e1 s>e2
1 +c +a +o
link a>o
cut c>r
a = API|4 GB through it
a #r full
a !
c>a heavy 3
a>o heavy 1
2 -o +r
cut a>o
link c>r
a := Upload API|gives a link
a #g only a link
r #g direct, in parts
c>a req 1
c>r heavy 2
3 +q +w1 +w2 +o
w1 #g same time
w2 #g same time
c>r heavy 1.4
r>q write 1.4
q>w1 write 1.4
q>w2 write 1.4
w1>o res 1.4
w2>o res 1.4
4 +u
link o>u
u #g slow net: 360p
o #a list of all sizes
q>w1 write 1
w1>o res 1
o>u res 2.4
5 +e1 +e2 +s
cut o>u
link e1>u e2>u
s = Origin|4% of traffic
e1 #g near
e2 #g near
o>s res 0.4
s>e1 res 0.4
s>e2 res 0.4
e1>u res 4
e2>u res 3
6
s := Origin Shield|asks one time
s #g 200 ask, 1 goes on
e1 #a new hit video: empty
o>s res 0.4
s>e1 poison 2
s>e2 poison 2
e1>u res 2
7 +g
link e1>g
e1 #g top 1%: fast disk
g #g rarely seen: cheap
e1>u res 3
e1>g write 0.6
8 +l
link u>l
l #g asks one time
e1 #g checks the cookie
u>l req 1
e1>u res 2.4
9 +v +n
link u>v v>n
n #g one write each 10 s
u>v ping 5
v>n write 1
e1>u res 2
10 +b
link b>n
b #r removes false views
n #g pays on true views
u>v ping 3
v>n poison 1
b>n ping 1
11
e1 !!
e2 #g takes over
q #g short clips first
s>e2 res 1
e2>u res 4
q>w1 write 1
w1>o res 1
12
a #g no bytes
o #g all sizes
s #g calm
e1 #g near
c>r heavy 1
r>q write 1
q>w1 write 1
w1>o res 1
o>s res 0.6
s>e1 res 0.6
e1>u res 3
u>v ping 1
v>n write 1
`,
'design-uber': `
d c 0,0 9 drivers
r p 0,1.4 rider
l b 1.3,0 blue map Location API|each 4 s
g b 2.6,0 orange route City Router|by region
h d 3.9,0 network H3 cells: RAM
h2 d 3.9,-0.9 network New York
m b 1.3,1.4 green target Match|7 cells near
m2 b 1.3,2.5 green target Match 2|other rider
k b 2.6,1.9 yellow lock Lease|15 s, one winner
t d 3.9,2.2 file trip ledger
e b 3.9,1.1 purple timer ETA|real roads
q q 1.3,-1 5 event stream
s b 2.6,-1 purple trendingUp Surge|1-min window
w b 2.6,3 blue radio WebSocket|push in ms
links d>l r>m
1 +d +l +h
link l>h
h = one SQL database
h #r 250k writes/s
h !
d>l ping 5
l>h ping 5
2 +r +m
link m>h
h := H3 cells: RAM
h #g old after 15 s
m #g only 7 cells
d>l>h ping 3
r>m req 1
m>h req 1
3 +m2
link m2>h r>m2
r = Alice + Bob
m #r sees driver 42
m2 #r sees driver 42 too
r>m req 1
r>m2 req 1
m>h poison 1
m2>h poison 1
4 +k
link m>k m2>k
m #g wins
m2 #a takes the next one
k #g one atomic step
r>m req 1
m>k res 1
m2>k poison 1
5 +t
link k>t
m = Match 1|slept too long
m #r token 103
m2 #g token 104
t #g takes only the newest
m>k poison 1
m2>k res 1
k>t write 1
6 +g +h2
cut l>h
link l>g g>h g>h2
h = Paris
h #g city data stays local
d>l>g ping 4
g>h ping 2
g>h2 ping 2
7 +e
link m>e
cut m>h m2>h
e #g 3 min, not 300 m
e #a river, traffic
r>m req 1.4
m>e req 1.4
8 +q +s
link l>q q>s
s #g more riders than cars: 1.4×
d>l ping 3
l>q queue 3
q>s queue 2
9 +w
link m2>w
w #g offer in ms
m2 = Dispatch|finds the phone
r>m req 1
m2>w res 1.6
10
h #a can be lost
t #g must stay
k>t write 1.6
g>h ping 3
11
h = Paris: new + empty
h #g full again in 4 s
t #g 0 trips lost
d>l>g ping 5
g>h ping 5
12
h #g RAM
k #g one winner
e #g real time
t #g durable
d>l>g ping 3
g>h ping 2
r>m req 1.4
m>e req 1
m>k res 1
k>t write 1
`,
};
