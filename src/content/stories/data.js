// Growing diagrams for databases, sharding, redundancy and rate limits. read.js explains the form.
export const DATA = {
'db-btree-lsm': `
a b 0,1 blue server App|reads + writes
w d 1.3,2.3 file WAL
b b 1.3,-0.2 green flow B-Tree|pages in place
p b 2.6,-0.7 green file Leaf Page A|100% full
p2 b 2.6,0.3 green file Leaf Page B|50% full
m b 1.3,1.1 yellow zap MemTable|sorted, in RAM
f b 2.6,1.3 purple filter Bloom Filter|"not here": 99%
s1 d 3.9,0.6 file SSTable 1
s2 d 3.9,1.6 file SSTable 2
c b 2.6,2.5 orange merge Compaction|joins the files
s3 d 3.9,2.6 layers level 1: large
links a>b b>p b>p2 a>m m>f f>s1 f>s2 s2>c c>s3 a>w
1 +a +b +m
b #a random writes
m #a writes in a row
a>b slow 1.4
a>m write 3
2 +p +f +s1 +s2
b #g read: 3–4 hops
m #g very fast writes
a>b>p req 2
a>m write 3
3 +w
w #g one fsync for many
b = Dirty Pages|written later
p = Data File|checkpoint
a>w write 4
a>b>p write 1
4 +p2
p #r split
p !
a #a random UUID key
b = Parent Page|must change
a>b>p slow 1.6
b>p2 slow 1.6
a>w write 1
5
p = Page: 80% full|space left
p #g update stays here
p2 = Page: 100% full|must split
p2 #r more work
a>b>p write 2
b>p2 slow 1
6
m #g 165k writes/s
w #g safe after a crash
a>m write 5
a>w write 5
b #a not used here
7 -f
link m>s1 m>s2
m #a full at 64 MB
s1 #g never changes
a>m write 4
m>s1 write 1.4
m>s2 write 1.4
8 +f
cut m>s1 m>s2
f #g skips useless reads
s1 #a not here
s2 #g found
a>m>f req 3
f>s2 res 2.4
9 +c +s3
c #a uses disk + CPU
s3 #g each key: one place
s2>c>s3 msg 2
a>m write 2
10
s2 = 500k delete marks
s2 #r read all of them
c #r too late
a>m>f>s2 slow 1.4
s2>c msg 0.6
11
b = Row Store|one record: 0.8 ms
s3 = column store · sums
s3 #g reads one column
p #g all columns together
a>b>p req 2.4
s2>c>s3 msg 1.4
12
b := B-Tree|pages in place
b #g reads + joins
m #g heavy writes
w #g both need it
a>b>p res 2
a>m write 3
a>w write 2
`,
'db-query-planner': `
q b 0,1 blue code SQL Query|tenant = 42
p b 1.3,1 green route Planner|lowest cost
s d 1.3,2.2 chart statistics
x b 2.6,-0.2 yellow signpost Index|(created, tenant)
x2 b 2.6,0.8 yellow signpost Index 2|region
h d 3.9,0.3 database table: 10M rows
j b 2.6,2 purple merge Join|picks a method
u d 3.9,1.4 users users
m b 2.6,3.1 purple cpu Hash Table|work_mem
t d 3.9,2.8 file temp disk
links q>p p..s p>x x>h p>h
1 +q +p +x +h
x #r wrong order
h #r reads all: 1,800 ms
q>p req 1.4
p>h slow 1.4
2
cut p>h
x := Index|(tenant, created)
x #g 2 ms
h #g 0 reads
q>p>x res 3
3
q = EXPLAIN|ANALYZE, BUFFERS
p #a read from the bottom up
h #a real time + blocks
q>p>x>h req 1.6
4 +s
s #r 3 weeks old
p #r expects 10 rows
h #r gets 500k
q>p req 1.4
p..s slow 1
p>x>h slow 2
5
link p>h
q = 40% of the rows|large answer
p>h ~ read in a row
h #g 18 ms
x #a 58 ms
p>h res 3
p>x slow 0.8
6 +x2
cut p>h
link p>x2 x2>h
x = Index 1|status
p #g joins 2 bitmaps
h #g each page one time
q>p req 1.6
p>x>h res 1.6
p>x2>h res 1.6
7 +j +u -x2
link p>j j>u
j = Nested Loop|15 seeks
j #g good for few rows
p>x>h req 1.4
p>j>u res 3
8 +m +t
link j>m m..t
j = Hash Join|small side first
m #g one pass in RAM
t #r avoid: too slow
p>j>m write 2.4
j>u heavy 1.6
9 -m -t
j = Merge Join|2 sorted lists
j #g little RAM
p>j>u res 3
p>x>h res 2
10
x := Index|tenant, sort, date
x #g = then sort then range
q>p>x>h res 2.6
11 -j -u
q = ORM Loop|101 queries
q #r one for each post
x #r LOWER() skips it
q>p slow 6
p>x slow 2
12 +j +u
q := SQL Query|tenant = 42
s #g fresh
x #g covers the query
j #g right method
q>p>x>h res 2.4
p>j>u res 1.4
`,
'db-mvcc-isolation': `
a b 0,0.3 blue user Tx A|id 101, reads
b b 0,1.8 orange user Tx B|id 102, writes
s b 1.3,0.3 green eye Snapshot|what A can see
v1 b 2.6,0.3 yellow file Version 1|$100
v2 b 2.6,1.8 yellow file Version 2|$80
l d 1.3,3 listChecks commit log
k b 1.3,1.8 purple lock Row Guard|qty ≥ 1
r1 d 3.9,0.3 user row: Alice
r2 d 3.9,1.8 user row: Bob
d b 2.6,3 orange shield Cycle Check|error 40001
links a>s s>v1 b>v2
1 +a +b +s +v1 +v2
v1 #g A reads this
v2 #a B writes this
a>s>v1 res 2
b>v2 write 2
2
s #a 102 not yet done
v1 #g visible
v2 #r hidden
a>s>v1 res 2.4
b>v2 write 1
3 +l
link b>l v1>v2
v1 #a xmax = 102
v2 #g xmin = 102
l #g 102: committed
b>v2 write 1.6
b>l write 1
4
link s>v2
s = Read Committed|new view each query
a>s ~ query 1, query 2
a>s>v1 res 1
a>s>v2 res 1
b>l write 1
5
cut v1>v2 b>v2
link b>v1
v1 = qty = 10|both write 9
v1 #r one sale is lost
v1 !
a>s poison 1.4
b>v1 poison 1.4
6 +k
cut b>v1
link b>k k>v2 a>k
k #g one at a time
v2 = qty = 8|correct
a>k>v2 req 1.6
b>k>v2 req 1.6
7
k = Constraint|CHECK + UNIQUE
k #g last defense
b #a no network calls inside
b>k>v2 write 1.8
b>l write 1
8 -k
link b>v2
v1 = Seats 1–5|first count
v2 = Seat 6|new row
v2 #r A counts 6 now
a>s>v1 slow 1
a>s>v2 poison 1
b>v2 write 1.4
9
cut s>v2
s = Repeatable Read|one fixed view
s #g seat 6 stays hidden
a>s>v1 res 2.4
b>v2 write 1.4
10 +r1 +r2
link v1>r1 v2>r2
v1 = A: "2 on call"|then goes off
v2 = B: "2 on call"|then goes off
r1 #r off
r2 #r off
a>s>v1>r1 poison 1.4
b>v2>r2 poison 1.4
11 +d
link v2>d
s = Serializable|checks reads
d #g stops B, B tries again
r1 #a off
r2 #g stays on
a>s>v1>r1 res 1.4
b>v2>d slow 1.4
12 +k
cut b>v2
s #a Repeatable: fixed view
k #g atomic UPDATE
d #g Serializable: no skew
a>s>v1 res 2
b>k>v2 ping 1.4
v2>d ping 1
`,
'db-locks-vacuum': `
a b 0,0 blue user Tx A|SELECT
b b 0,2 blue user Tx B|UPDATE
r1 b 1.3,0 yellow lock Row 1|lock
r2 b 1.3,2 yellow lock Row 2|lock
t d 2.6,1 database orders table
q q 0.6,-1 5 waiting queries
m b 1.3,-1.1 orange hammer ALTER TABLE|needs all
v b 3.9,1 green refresh Autovacuum|finds dead rows
f d 3.9,2.2 map free space
i b 2.6,-0.2 purple signpost Indexes|5 of them
o b 3.9,-0.2 orange clock Old Session|idle for 2 h
links a>r1 b>r2 r1>t r2>t
1 +a +b +r1 +r2 +t +m
link m>t
m #r blocks all
t #g reads + writes together
a>r1>t req 2
b>r2>t req 2
2 +q
link q>m
a = Report|30 s SELECT
m #r waits, so all wait
a>r1>t slow 0.6
q>m slow 3
3 -q
m = 1. NOT VALID|1 ms
m #g then VALIDATE online
a>r1>t req 3
b>r2>t req 3
m>t write 0.8
4 -m
link a>r2 b>r1
a = Tx A|has 1, wants 2
b = Tx B|has 2, wants 1
t #a stops one after 1 s
a>r2 poison 1.4
b>r1 poison 1.4
5
cut b>r2 a>r2
link r1>r2
a = Tx A|first 1, then 2
b = Tx B|first 1, then 2
r1 #g same order
a>r1>r2>t res 1.6
b>r1 req 1
6
link b>r2
cut b>r1 r1>r2
t = table: 5 GB
t #r 80% dead rows
b = Many Updates|old rows stay
b>r2>t write 5
a>r1>t slow 1
7 +v +f
link t>v v>f
v #g starts at 2% dead
f #g space for new rows
b>r2>t write 3
t>v res 1.6
v>f res 1.6
8
v = VACUUM|no lock
f = same file size
f #a smaller: pg_repack
t>v>f res 2
a>r1>t req 2
9 +o
link o>v
o #r keeps old rows alive
v #r removes 0 rows
b>r2>t write 3
o>v poison 1
10 -o +i
link t>i
b = Hot Update|last_seen
t #g new row on same page
i #g not touched
b>r2>t write 3
t>v res 1
11
cut t>i
v = Freeze|old row IDs
t #r ID 2.09B of 2.1B
t #r writes stop
b>r2>t poison 1
t>v slow 2
12
v := Autovacuum|keeps up
t #g small table
r1 #g lock in ID order
v #g no old sessions
a>r1>t req 2
b>r2>t write 2
t>v>f res 1.6
`,
'sharding': `
u c 0,1 9 clients
r b 1.4,1 orange route Router|picks the shard
s0 d 2.8,-0.4 database shard 0
s1 d 2.8,0.6 database shard 1
s2 d 2.8,1.6 database shard 2
s3 d 2.8,2.6 database shard 3
m b 1.4,-0.4 yellow map Map|key → shard
l b 1.4,2.5 green zap Pod RAM|2 s cache
a b 4,1.1 purple sigma Rollup|each 1 s
v d 2.8,-1.5 userCheck VIP shard
links u>r r>s0 r>s1 r>s2 r>s3
1 +u +r +s0 +s1 +s2
cut r>s1 r>s2
link s0>s1
r = Primary Only|takes all writes
s0 = primary · 100%
s1 = replica 1
s2 = replica 2
s0 #r write limit
u>r>s0 write 5
s0>s1 write 3
2 +s3
cut s0>s1
link r>s1 r>s2
r = Router|by date
s0 = January · 2%
s1 = February · 2%
s2 = March · 1%
s3 = April · 95%
s3 #r all new rows
u>r>s3 write 5
u>r>s0 write 0.2
3
r = Router|hash(id) % 4 → 5
r #r 80% of keys move
u>r>s0 write 1.4
u>r>s1 write 1.4
u>r>s2 write 1.4
u>r>s3 slow 2.4
4
r = Router|by tenant
r #g one query, one shard
s0 = Acme
s1 = Beta
s2 = Nova
u>r>s0 req 2
u>r>s1 req 2
u>r>s2 req 2
5
r = Router|key is missing
r #r asks all shards
s3 #r 760 ms: you wait
u>r>s0 slow 1.4
u>r>s1 slow 1.4
u>r>s2 slow 1.4
u>r>s3 slow 1.4
6
r = App Layer|joins the rows
r #a IDs: UUIDv7
s0 = users
s1 = orders
u>r req 1.4
r>s0 req 1.4
r>s1 req 1.4
7 +l
link u>l l>s3
u = 100k reads of 1 key
l #g answers from RAM
s3 #g 10 reads/s, not 100k
u>l res 8
l>s3 ping 0.6
8 -l +a
link s0>a s1>a s2>a
r = Router|likes:42 #0–9
r #g one hot key, 10 parts
a #g reads one sum
u>r>s0 write 2.4
u>r>s1 write 2.4
u>r>s2 write 2.4
s1>a res 1
9 -a +m +v
link m>r r>v
m #g big tenant: own shard
v #g no noisy neighbor
u>r>v req 3
u>r>s1 req 2
10
m = 1,024 Chunks|move one by one
v = new node
v #a copies, then switches
u>r>s1 req 2
u>r>s2 req 2
r>v write 1.4
11 -v
m = Partition List|by month
s0 = 2024-01 · DROP
s3 = 2026-12
s0 #g gone in seconds
s3 #g reads only this
u>r>s3 res 3
12 +l +a
m := Map|key → shard
r #g good key
l #g hot reads
a #g hot writes
u>l res 3
u>r>s0 req 1.6
u>r>s1 req 1.6
u>r>s2 write 1.6
`,
'redundancy': `
u c 0,1 9 users
r b 1.3,1 orange balancer Load Balancer|thin router
a b 2.6,-0.2 blue server App 1|zone a
b b 2.6,1 blue server App 2|zone b
c b 2.6,2.2 blue server App 3|zone c
da d 3.9,-0.2 database data 1
db d 3.9,1 database data 2
dc d 3.9,2.2 database data 3
x b 0,2.5 orange bug Bad Query|1 tenant
p b 1.3,-0.4 purple settings Control Plane|changes config
g b 1.3,2.6 purple flask Game Day|planned test
links u>r r>a r>b r>c a>da b>db c>dc
1 +u +r +a +da
r #r only one
a #r only one
da #r only one
u>r>a>da req 2
2 +b +db
da = active: 50%
db = active: 50%
r #g one fails: still up
u>r>a>da req 2
u>r>b>db req 2
3 +c +dc
c = Other Region|65 ms away
da #g zones: sync, 2 ms
dc #a copy: a little late
link db>dc
u>r>a>da req 2
u>r>b>db req 2
db>dc write 1.4
4 +x
cut db>dc
link x>r
x #r one tenant
a !
b !
c !
r #r all share one pool
x>r>a kill 1.6
r>b kill 1.6
r>c kill 1.6
5
a = Cell 1|5% of tenants
b = Cell 2|5% of tenants
c = Cell 3|5% of tenants
b !!
a #g healthy
c #g healthy
x>r>b kill 2
u>r>a>da res 2
u>r>c>dc res 2
6
a = Worker 1|Alice
b = Worker 2|Alice + Bob
c = Worker 5|Bob
a !!
b !!
c #g Bob is still up
r #g 28 pairs from 8
x>r>a kill 1.4
r>b kill 1.4
u>r>c>dc res 3
7 -x +p
link p..r
p !!
r #g keeps the last config
u>r>a>da res 2
u>r>b>db res 2
u>r>c>dc res 2
8 -p
r = Anycast|moves in tens of s
a !!
a #a DNS sends users here
u>r>b>db res 2
u>r>a kill 1
u>r>c>dc res 2
9
r = Quorum|2 of 3 votes
a = Old Leader|token 4
b = New Leader|token 5
da #r rejects 4
db #g accepts 5
u>r>b>db write 2
a>da kill 1
10 +g
link g>r
a = Zone A|off, on purpose
a !!
g #g tests the runbook
g>r ping 1
u>r>b>db res 3
u>r>c>dc res 3
11
a = Payments|lose 0 data
b = Search|lose 5 min
c = Reports|lose 1 h
da #r costs most
dc #g costs least
u>r>a>da write 2
u>r>b>db req 1.4
u>r>c>dc req 1
12 +p
a := Cell 1|own data
b := Cell 2|own data
c := Cell 3|own data
r #g thin
g #g each quarter
a #g one fails: 5% at most
u>r>a>da res 2
u>r>b>db res 2
u>r>c>dc res 2
`,
'rate-limiting': `
x b 0,0 orange bug Bad Script|5,000 requests/s
u c 0,1.5 7 real users
g b 1.4,0.3 green gauge Gateway 1|limit
g2 b 1.4,1.8 green gauge Gateway 2|limit
r b 2.7,2.4 yellow zap Redis|counters
q q 2.6,-0.3 5 waiting line
a b 3,1 blue server API|100 at a time
d d 4.2,1 database database
o b 1.4,-0.9 purple eye Watcher|measures delay
n b 3.9,-0.3 purple boxes Extra Features|low priority
links x>g u>g2 g>a g2>a a>d
1 +x +u +a +d
link x>a u>a
a #r CPU 99%
a !
x>a poison 6
u>a slow 0.6
2 +g
cut x>a
link x>g
g = Fixed Window|100 each minute
g #r 200 in 2 seconds
x>g>a poison 4
u>a req 1
3 +g2
cut u>a
g = Sliding Log|exact, much RAM
g2 = Sliding Count|2 numbers
g2 #g approximate
x>g kill 3
u>g2>a res 2
4
g = Token Bucket|b tokens, r each s
g #g small burst: fine
x #r 429
x>g kill 4
g>a res 1
u>g2>a res 2
5 +q
link g>q q>a
cut g>a
g = Leaky Bucket|steady rate
q #a has a size limit
a #g always 100/s
x>g>q poison 3
q>a res 1.6
u>g2>a res 1
6 -q +r
cut g>q q>a
link g>a g>r g2>r
r #g one atomic script
g>r msg 2
g2>r msg 2
x>g kill 3
u>g2>a res 2
7
g = Gateway 1|counts in RAM
g2 = Gateway 2|counts in RAM
g2 #g 0 ms
r #a sync each 100 ms
x>g kill 3
u>g2>a res 3
g>r msg 0.6
g2>r msg 0.6
8 +o
link o>g a>o
a #a slow: fewer at a time
o #g changes the limit
u>g2>a res 2
a>o msg 1
o>g msg 1
9 +n
link a>n
g2 = Priority Gate|checkout first
g2 #g checkout: 100%
n #a off for now
u>g2>a>d res 3
a>n slow 0.6
x>g kill 3
10 +q
link g2>q
u #g waits, then tries again
q #g at most 200
u>g2>a>d res 2
g2>q slow 1
x>g kill 2
11
r !!
g #r AI + billing: stop
g2 #g checkout: let it in
u>g2>a>d res 2
x>g kill 3
12
g := Token Bucket|for each client
g #g limit
q #g bounded
o #g adapts
n #a first to stop
x>g kill 3
u>g2>a>d res 3
g>r msg 1
o>g msg 0.6
`,
};
