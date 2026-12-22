// Growing diagrams for data engineering. read.js explains the form.
export const PIPELINES = {
'cdc-pipelines': `
a b 0,0.6 blue server Checkout API|writes orders
p d 1.3,0.6 database Postgres
o d 1.3,-0.5 mail outbox
c b 2.6,0.6 orange workflow Debezium|reads the WAL
r b 2.6,-0.5 yellow shield Schema Registry|checks change
k q 3.9,0.6 5 Kafka topic
s b 5.1,-0.5 green search Search|own group
h b 5.1,0.6 green zap Redis|own group
w d 5.1,1.7 building warehouse
q b 3.9,1.8 orange inbox Bad Rows|look later
b b 1.3,1.8 purple timer Heartbeat|each 60 s
l b 2.6,1.8 purple bell Lag Alert|over 5 GB
links a>p p>c c>k k>s k>h k>w
1 +a +p +c +w
link c>w
cut k>w
c = Hourly Job|SELECT *
c #r misses deletes
p #r slow
w #r 1 hour old
a>p slow 1
p>c slow 3
c>w slow 1
2 +k
cut c>w
link k>w
c #g no query on the table
w #g under 1 s
a>p write 1.6
p>c>k write 1.6
k>w res 1.6
3
c #a before + after + type
k #a delete = empty message
p>c>k write 2
k>w kill 1
4 +r
link c>r
r #g rename: stopped
k #g old readers still work
a>p write 1
c>r poison 1
p>c>k write 1.4
5 +s +h
k #g one stream for all
p>c>k write 1.4
k>s res 1.4
k>h res 1.4
k>w res 1.4
6 +b
link b>p
b = Markers|low + high
c = Snapshot|small parts
p #g 500M rows, no lock
b>p ping 1
p>c>k write 3
k>w res 3
7 -b
c !!
c = Debezium|stopped
p #r keeps 400 GB of log
p !
a>p heavy 3
8 +b +l
link c..l
b #g keeps it moving
p #g log: max 50 GB
l #g calls early
a>p write 1.4
b>p ping 1
p>c>k write 1.4
9 -b -l
k = partition by order ID
k #g one order, one line
p>c>k req 3
k>w res 1.4
k>h res 1.4
10 +o
link a>o o>c
o #g same transaction
a #g no double write
a>p write 1.4
a>o write 1.4
o>c>k res 1.4
11 +q
link k>q
w #g only newer rows win
q #a others continue
p>c>k write 1.6
k>w res 1.6
k>q kill 0.6
12 +b +l
o #g clean events
r #g safe schema
w #g can repeat
l #g page on lag
a>o write 1
p>c>k write 1.4
k>s res 1
k>h res 1
k>w res 1
`,
'data-lakehouse': `
a b 0,0.6 blue boxes Apps + SaaS|raw data
b d 1.3,0.6 file Bronze: raw
t b 2.6,-0.5 orange filter Clean Job|types, no copies
s d 2.6,0.6 file Silver: clean
g d 3.9,0.6 chart Gold: ready
q d 2.6,1.7 bug bad rows
c b 1.3,1.8 purple book Iceberg|table versions
m b 1.3,2.9 purple merge Compactor|256 MB files
z d 2.6,2.9 package cold storage
u b 5.1,-0.1 green chart BI|SQL
v b 5.1,1.1 green sparkles ML + AI|same data
links a>b b>s s>g g>u g>v
1 +a +b +u
link b>u
b = CSV + JSON: mixed
b #r no schema
u #r $80 for a query
a>b write 2
b>u slow 1.4
2 +s +g
cut b>u
b #a never change
s #g correct types
g #g for the business
a>b write 1.6
b>s>g req 1.6
g>u res 1.4
3
b #g add only
s #g can be made again
a>b write 3
b>s req 1.4
4
g = Parquet: by column
u #g 0.4 s, $0.01
g #g reads 2 of 80 columns
g>u res 3
b>s>g req 1
5 +t +q
link b>t t>s s>q
cut b>s
t #g one event, one time
q #a 0.2%
b>t>s req 1.8
s>q poison 0.6
s>g req 1
6 -q +c
link c>s
c #g all or nothing
s #g readers see v41
t>s write 1.6
c>s write 1
g>u res 1.4
7
c = Iceberg|v42 → v41
c #g back in 1 s
s = v41: good
c>s res 1
s>g>u res 1.4
8
s = days 15–21 only
s #g older days: skipped
u #g normal date filter
s>g req 1.4
g>u res 2.4
9
s = column ID 1
c #g renamed: same ID
g #g no empty column
c>s write 1
s>g>u res 1.6
10
t = Stream|each 10 s
s = 8,640 tiny files
s #r 18 s only to plan
b>t>s write 5
s>g slow 0.6
11 +m +z
link m>c m>z
m #g small → large files
z #a old data: −80%
s = large, sorted files
m>c heavy 1.4
m>z heavy 1
s>g>u res 2
12 +v
g #g one open copy
b #g raw
s #g clean
a>b write 1.4
b>t>s req 1.4
s>g req 1.4
g>u res 1.4
g>v res 1.4
`,
'pipeline-orchestration': `
a d 0,0.6 file source data
o b 1.3,-0.5 blue package Orders|model
u b 1.3,0.6 blue users Users|model
r b 1.3,1.7 blue undo Refunds|model
k b 2.6,0.6 green chart Daily KPIs|waits for 3
t b 3.9,0.6 orange shield Test Gate|rows + rules
g d 5.1,0.6 database Gold: live
d d 2.6,1.8 bug bad rows
s b 0,-0.6 purple clock Scheduler|DAG order
p b 3.9,1.8 purple bell Alert|due 07:00
e p 5.1,1.8 on-call
links a>o a>u a>r o>k u>k r>k k>t t>g
1 +a +o +k +g
link k>g
o = Job A|25 min late
k = Job B|starts at 2:15
g #r −40%: wrong
a>o write 1
o>k poison 1.4
k>g poison 1.4
2 +s +u +r
link s>o
k #g starts when 3 are ready
s>o req 1
a>o write 1.4
a>u write 1.4
a>r write 1.4
o>k write 1
u>k write 1
r>k write 1
3
o = Staging|clean names
u = Staging: Users|tested
k = Mart|revenue
k #g in Git, with tests
a>o ping 1.4
a>u ping 1.4
u>k write 1.4
k>g res 1
4
k = Overwrite Day|Dec 21
g #g run 2 times: same
s>o req 2
o>k write 2
k>g res 1.4
5
s = Backfill|365 days
s #g 4 at a time
k = Today|goes first
s>o req 3
a>o write 2
o>k write 1.4
k>g res 1
6
s = Look Back|3 days
a = phones: 14 h late
k #g repairs yesterday
s>o req 1
a>o write 1.4
o>k>g write 1.4
7 +t
cut k>g
t #g no empty, no copies
g #g only good data
k>t write 1.4
t>g res 1.4
8
t = Volume Check|0 rows today
t #r −68%: stop
g #g keeps yesterday
a>u poison 1
u>k poison 1
k>t kill 1.4
9
k = Hidden Branch|1. write
t = 18 Checks|2. audit
g #g 3. publish at once
a>u write 1.4
u>k>t write 1.6
t>g res 1
10 +d
link k>d
a = source: error 503
s = Retry|1, 4, 16 min
d #a 3 bad rows
s>o req 1.4
k>d poison 0.4
k>t write 2
t>g res 1.4
11 +p +e
link t>p p>e
p #g late: call a person
s = Retry Log|no page
t>p kill 1
p>e kill 0.8
s>o req 1.4
u>k>t write 1.2
12
s := Scheduler|DAG order
k := Daily KPIs|waits for 3
t := Test Gate|rows + rules
s #g order
k #g safe to repeat
t #g hidden until good
s>o req 1
a>o write 1.4
a>u write 1.4
a>r write 1.4
u>k>t write 1.4
t>g res 1.4
`,
'realtime-analytics': `
a b 0,0 blue cart Checkout|fast writes
p d 1.3,0 database Postgres
k q 1.3,1.4 5 change stream
b b 0,1.4 yellow package Batcher|10k rows
c b 2.6,0.7 orange chart ClickHouse|by column
i b 2.6,-0.5 yellow signpost Sparse Index|1 of 8,192 rows
m b 2.6,2 purple merge Merge|sorted parts
v b 3.9,-0.3 green sigma Rollup|per hour
u c 5.1,0.6 9 dashboards
h d 3.9,1.7 zap SSD: 30 days
s d 3.9,2.8 package S3: 1 year
y b 5.1,2 green book Metric Names|one meaning
links a>p p>k k>c c>u
1 +a +p +u
link p>u
u = one large chart
p #r reads all rows
a #r waits
a>p slow 1
p>u slow 1.4
2 +k +c
cut p>u
u = dashboards
c #g 110 ms
a #g fast again
a>p write 2
p>k>c write 2
c>u res 2
3
p #g one row: 0.8 ms
c #g sums: 110 ms
a>p write 3
p>k>c write 1
c>u res 2.4
4 +b
cut p>k k>c
link b>k k>c
b #g 1 large part each s
c #g not 2,000 small parts
b>k>c write 3
c>u res 1
5 +i
link i>c
i #g fits in RAM
c = tenant 42|18 MB read
c #g others: skipped
i>c req 2
c>u res 2.4
6 +m
link m>c
c := ClickHouse|by column
m #g keeps the newest row
b>k>c write 2
m>c heavy 1.6
7 +v
link c>v v>u
cut c>u
v #g 500M rows → 22 ms
c>v heavy 1.4
v>u res 4
8
v = HyperLogLog|12 KB
v #g unique users, ±1%
c>v heavy 1.4
v>u res 3
9
v = GROUP BY request|100M groups
v #r no RAM left
v !
u #r all users feel it
c>v poison 3
v>u kill 1
10 +h +s
link c>h h>s
v := Rollup|per hour
h #g 95% of the reads
s #a 10 times cheaper
c>h write 1.6
h>s write 0.6
v>u res 3
11 +y
link y>u
y #g revenue = one rule
c = ClickHouse|TB, many users
h = DuckDB: under 100 GB
h #g inside your app
v>u res 2
y>u req 1
c>h write 1
12
link p>k
c := ClickHouse|by column
h := SSD: 30 days
b #g batches
i #g skips
v #g ready sums
s #g cheap
a>p write 1.4
p>k>c write 2
c>v heavy 1
v>u res 3
`,
'pii-governance': `
u c 0,0.6 7 customers
a b 1.3,0.6 blue server Signup API|email, SSN
t b 2.6,0.6 orange hash Token Proxy|→ usr_tok_81
v d 2.6,-0.6 lock PII vault
k b 1.3,-0.6 yellow key User Keys|one each
l d 3.9,0.6 database lakehouse
m b 5.1,0.6 yellow eyeOff Mask|by role
b b 5.1,-0.6 green chart Analyst|sees nothing
s b 5.1,1.8 green user Support|j***@acme
g b 2.6,1.8 orange shield AI Gateway|removes PII
i b 3.9,1.8 purple sparkles LLM|no PII
w d 3.9,-0.6 scroll audit log
c b 1.3,1.8 purple scan PII Scanner|finds columns
links u>a a>t t>v t>l l>m m>b m>s
1 +u +a +l +i
link a>l a>i
l #r plain SSN
i #r plain SSN
u>a poison 2
a>l poison 1.4
a>i poison 1.4
2 -i +t +v
cut a>l
v #g only here
l #g only tokens
u>a>t poison 1.6
t>v write 1.4
t>l res 1.4
3 +k
link k>v
k #g delete 1 key
v #g user 42 cannot be read
l #g old backups too
k>v kill 1
t>l res 1
4 +c
link a>c
c #g checks each new table
c = PII Scanner|adds a tag
a>c req 1.4
a>t poison 1
t>l res 1
5
t = Which One?|hash · encrypt · token
t #g token: safest
l #a hash only for joins
a>t poison 1.6
t>v write 1.4
t>l res 1.4
6 +m +b +s
t := Token Proxy|→ usr_tok_81
m #g one table, 3 views
l>m req 2
m>b res 1.4
m>s res 1.4
7
m = Row Rules|by region
b = EU Team|EU rows only
s = US Team|US rows only
v = vault: stays in EU
l>m req 2
m>b res 1.4
m>s res 1.4
8 +i
i = AI Chat Logs|raw prompts
i #r SSN + card inside
i !
u>a poison 1.4
a>i poison 2
9 +g
cut a>i
link a>g g>i
i := LLM|no PII
g #g → [EMAIL_1]
u>a>g poison 1.6
g>i res 1.6
10
c = Lineage|column by column
c #g email → 3 tables
l #a who uses it?
a>c req 1.4
t>l res 1.4
l>m req 1.4
11 +w
link v>w
w #g who, when, why
w = log: cannot change
l #a deleted after 90 days
v>w write 1.4
t>v write 1.4
12
m := Mask|by role
b := Analyst|sees nothing
s := Support|j***@acme
t #g tokens
k #g fast delete
m #g by role
g #g clean prompts
u>a>t poison 1
t>l res 1.4
g>i res 1.4
l>m req 1.4
v>w write 1
`,
};
