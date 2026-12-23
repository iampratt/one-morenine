// Growing diagrams for the case studies in module-additions-b.js. read.js explains the form.
export const ADDITIONS_B = {
'design-distributed-cache': `
a b 0,1 server App|cache-aside
c b 1.6,1 green zap Cache A|in RAM
c2 b 1.6,2.4 green zap Cache B|in RAM
r b 3,0 purple layers Replica A|copy of A
m b 0,-0.5 yellow signpost Ring Map|key to server
d d 0,2.9 database Database
links a>c a>c2 c>r a>d a..m
1 +a +c +d
a #a 1M reads/s
c #g 1 TB in all
a<>c req 3
a>d req 1
2
c #a 20 servers, 50 GB each
d #a 50k/s at 95% hits
a<>c req 4
a>d req 1
3
c = Cache A|key, value, expiry
a<>c req 2
a>c write 1
4
c #g hit: from RAM
d #g miss: read here
a<>c req 2
a>d req 1
a>d write 0.6
a>c kill 0.6
5
c #r memory is full
c !
c #a evict least used
a>c write 3
6 +c2 +m
a #g looks up the ring
c2 #g new: 1/21 of keys
a>m req 1
a<>c req 2
a<>c2 req 2
7 +r
r #g async copy
a>c write 2
c>r write 2
8
c !!
r #g now the primary
r = Cache A2|promoted
link a>r
a<>r req 2
a<>c2 req 2
9 -c
c2 #r one hot key
c2 !
r = Replica|copy of hot key
a>c2 req 6
a>r req 3
10 +c
c = Cache A|key expired
c #r 5,000 misses
a #a one request refills
a>c req 5
a>d req 1
11
d #r cold cache: load jumps
d !
a #a limit the refills
a>c req 3
a>d req 2
12
c #g TTL + eviction
r #g async copy
d #g truth stays here
a<>c req 3
a<>c2 req 2
c>r write 1
a>d req 0.6
`,
'design-nearby-places': `
u c 0,1 8 users
s b 1.4,1 green search Search Service|stateless
x b 2.8,1 blue layers Geo Index|in RAM
x2 b 3.8,2.6 blue layers Index Replica|same data
h b 1.4,-0.5 yellow zap Cell Cache|by cell
d d 4.4,1 database Places DB
q q 4.4,-0.4 4 change stream
i b 2.8,-0.5 purple workflow Indexer|applies changes
links u<>s s>x s>x2 s>h s>d d>q q>i i>x i>x2
1 +u +s
u #a near me, 20 results
u>s req 2
2 +x
x #a 200M places, 20 GB
u>s req 4
s>x req 4
3 +d
d #g truth
x #g cell + place id
u>s>x req 2
4 -x
d #r two ranges, big scan
d !
u>s>d req 3
5 +x
x = Geo Index|geohash prefix
x #g one prefix scan
u>s>x req 2
6
x = Geo Index|9 cells
x #g my cell + 8 around
u>s>x req 2
7
x = Quadtree|splits when full
x #a small cells downtown
u>s>x req 2
8
x = Geo Index|geohash, H3 or S2
s #g pick by need
u>s>x req 2
9 +x2 +h
h #g popular cells
x2 #g more reads
u>s req 4
s>h req 3
s>x req 1
s>x2 req 1
10 +q +i
i #g newer version wins
d>q write 1
q>i>x write 1
i>x2 write 1
11
x !!
x2 #g takes the reads
u>s>x2 req 3
d>q>i>x2 write 0.6
12
x = Geo Index|9 cells
h #g cache by cell
d #g truth
u>s req 3
s>h req 2
s>x2 req 1
d>q>i>x write 0.8
`,
'design-online-auction': `
u c 0,1 8 bidders
a b 1.4,1 green server Bid API|stateless
o b 2.8,1 orange hammer Auction Owner|one per item
d d 4.2,1 database Auctions + Bids
q q 4.2,2.6 4 price events
g b 2.2,2.6 blue radio Push Gateway|SSE
w c 0.2,2.8 12 watchers
t b 4.2,-0.5 purple clock Closer|ends auctions
links u<>a a>d a>o o>d d>q q>g g>w t>d
1 +u +a
u #a same item, same second
u>a req 3
2 +w
w #a 100,000 watch
u>a req 5
3 +d
d #g high bid + every bid
u>a>d write 2
4
d #r two writes, one lost
d !
u>a>d write 4
5
d #g update only if higher
u>a>d write 2
6 +o
cut a>d
o #g one bid at a time
u>a>o write 4
o>d write 2
7
d #g bid log, same commit
a #g retry: same answer
u>a>o>d write 2
u>a slow 1
8 +q +g
d>q msg 2
q>g msg 2
g>w push 2
9
g #g latest price, 5 per s
g>w push 4
d>q msg 1
q>g msg 1
10 +t
t #g closes once
t>d write 1
d>q>g msg 1
11
a #r late: 410 closed
o !!
d #g new owner reloads
u>a req 2
t>d write 0.6
12
o = Auction Owner|for hot items
d #g decides
u>a>o>d write 2
d>q>g msg 1
g>w push 2
`,
'design-job-scheduler': `
c b 0,1 server Client|creates jobs
a b 1.4,1 green server Job API|stateless
d d 2.8,1 database Jobs + Runs
s b 2.8,-0.5 orange clock Scheduler|finds due runs
w b 4.4,0.4 blue server Worker 1|runs job
w2 b 4.4,1.8 blue server Worker 2|runs job
e b 5.8,1 yellow globe Email Service|side effect
x q 2.8,2.6 3 dead letters
links c>a a>d s<>d w<>d w2<>d w>e w2>e d>x
1 +c +a
c #a run this at 09:00
c>a write 1
2 +d
d #a 100M runs a day
c>a>d write 3
3
d #g job + next run
c>a>d write 1
4 +s
s #r one poller, one failure
s>d req 2
5
d #g index by due time
d = Run Buckets
s>d req 2
6 +w +w2
cut s>d
s = Scheduler|marks runs ready
link s<>d
w #g lease 30 s
w>d req 2
w2>d req 2
s>d write 1
7
w !!
w2 #g takes it, token 8
w2>d write 2
8 +e
e #g same run id: one email
w2>e write 2
w2>d write 1
9 +x
d #a retry later, backoff
w2>e slow 1
d>x poison 0.6
10
s #g makes the next run
s>d write 2
11
d #g its clock decides
w2>d req 2
s>d req 1
12
w = Worker 1|replaced
d #g leases + tokens
s>d write 1
w2>d req 2
w>d req 2
w2>e write 1
`,
'design-ad-clicks': `
u c 0,1 8 clicks
a b 1.3,1 green server Collector|stateless
k q 2.6,1 6 click log
f b 3.9,1 orange sigma Aggregator|1-min windows
d d 5.3,1 database count store
r d 2.6,2.8 file raw archive
b b 3.9,2.8 purple replay Batch Job|recount
h b 5.3,-0.4 blue chart Dashboard|top 100
x b 3.9,-0.6 yellow layers Sum Stage|adds parts
links u>a a>k k>f f>d k>r r>b b>d d>h f>x x>d
1 +u +a
u #a 10B clicks a day
u>a write 3
2 +k
k #a 580k/s at peak
u>a>k write 5
3 +d
cut k>f
link a>d
d #g count per ad, minute
u>a>d write 2
4
d #r one row, hot lock
d !
u>a>d write 5
5 +f
cut a>d
link k>f
f #g counts in memory
u>a>k>f write 3
f>d write 1
6
f #a uses click time
f = Aggregator|watermark 30 s
k>f msg 2
f>d write 1
7
f #g click id seen: skip
a>k slow 1
k>f msg 2
f>d write 1
8 +h
h #g merge local top 100
f>d>h write 1
9
f = Aggregator|exact or sketch
f #a sketch overcounts
k>f msg 3
10 +x
f #g hot ad split in 16
x #g sum the parts
k>f msg 5
f>x>d write 2
11 +r +b
b #g recount fixes drift
k>r write 1
r>b>d write 1
12
d #g fast, then exact
u>a>k>f write 3
f>d write 1
k>r>b>d write 0.6
d>h res 1
`,
};
