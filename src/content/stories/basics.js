// Growing diagrams for the modules foundations and os-concurrency. read.js explains the form.
export const BASICS = {
'napkin-math': `
u c 0,1 12 10M daily users
n b 1,2.2 yellow clipboard Napkin Math|to within 2 times
e b 1,0 green globe CDN|edge cache
a b 2,1 blue server API Pods|how many?
r b 3,0 green zap Redis|hot set
d d 3,1 database metadata
s d 3,2 file photos
v d 4,1 layers read replicas
i d 4,2 zap NVMe + index
links u>a u>e e>a a<>r a<>d a>s d>v n..a d>i
1 +u +a
a = Servers|1 or 100?
a #a no estimate yet
u>a req 2
2 +n
n #g 1 day = 100k s
n = Shortcuts|K · M · G · T
u>a req 2
3 +d
u #a 10 reads each day
a #g 1,000 reads/s
d #g 100 writes/s
u>a req 2.6
a<>d write 1
4
u #r peak: 3 times
a = API Pods|3,000 reads/s
a !
n = Peak Rule|3 × average
u>a req 6
a<>d write 1.4
5
a = 6 API Pods|50 ms each
a #g 150 in flight
n = Little's Law|L = λ × W
u>a req 5
a<>d write 1.2
6 +s +v
d #a 16 TB/year
s #r 2.6 PB/year
v #g 3 copies
a>s write 2
a<>d write 1.2
d>v write 1.2
7 +e
cut u>a
e #g 95% hits
a #g 240 Mbps leaves
u>e ~ 4.8 Gbps
u<>e heavy 4
e>a req 0.6
8 +r
r #g 80% hits
r = Redis|64 GB
u>e>a req 3
a<>r res 3.4
a<>d req 0.8
9 +i
d #r needs 15k IOPS
i #g 100k IOPS
d !
d>i ~ move here
u>e>a req 2
a<>d req 4
d>i write 1.6
10
i = NVMe disk
e #g 4.8 Gbps
a #g 6 pods
r #g 64 GB
v #g 2 replicas
u<>e heavy 3
e>a req 2
a<>r res 2.6
a<>d write 1
d>v write 1
11 -e -r -v -s -i
cut e>a u>e
link u>a
u>a ~ 1,000 reads/s
n = Sanity Check|smaller than you think?
a = 4 Pods|are sufficient
a #g one machine: 10k/s
d #g one database
u>a req 2
a<>d req 1.4
12 +e +r +v +s
link u>e e>a
cut u>a
n = 5-minute Loop|users → peak → size
a #g right size
u>e req 2
a<>r res 2
a>s write 1
d>v write 1
`,
'hardware-numbers': `
c b 0,1 blue cpu CPU Core|1 cycle: 0.3 ns
k b 1,0 green zap L1 Cache|64 KB · 1 ns
l b 2,0 green layers L2 + L3|4–12 ns
m b 2,1 yellow component DRAM|100 ns
n d 3,1 database NVMe · 100 µs
h d 4,1 clock HDD · 10 ms
w b 4.2,0 orange globe Other Region|70–150 ms
c2 b 0,-1 blue cpu Core 2|writes B
g b 1,2.3 purple sparkles GPU|tensor cores
v b 2.3,2.3 green zap HBM3e|8 TB/s
i b 3.2,0 orange network Network Card|11 GB/s
links c<>k k<>l l<>m m<>n n<>h m<>i i<>w c2<>k m<>g g<>v c<>m
1 +c +m +n +w +i
i = Network|leaves the machine
w #r 10^8 times slower
c #g hot
c<>m>n req 2
m<>i>w slow 0.6
2 -n -w -i +k +l
cut c<>m
k #g 1 ns
m #r 300 cycles
c<>k req 5
k<>l>m slow 0.8
3 +c2
c = Core 1|writes A
k = One 64 B line|A and B
k #r jumps between cores
k !
c2 #a fix: pad to 64 B
c<>k ping 3
c2<>k ping 3
4 -c2 +n +h
m #g 50 GB/s
n #a 7 GB/s
h #r 150 MB/s
c<>k>l>m req 2.4
m<>n slow 1.4
n<>h slow 0.5
5
n #g append: full speed
h #r random: 100 times slower
m = Batch|in RAM
m>n ~ one long write
m>n write 5
n>h slow 0.4
6 -h +i
i #a 100GbE
m #g zero copy
m<>i ~ PCIe 64 GB/s
m<>i heavy 4
c<>k>l>m req 1.4
7 +w
w #r light speed limit
n = same zone · 0.5 ms
i>w ~ 70–150 ms
m<>i>w ping 0.8
m<>n req 3
8 -w -i +g +v
m>g ~ PCIe: 64 GB/s
m #r narrow road
v #g weights stay here
m<>g slow 0.8
g<>v heavy 7
9 -g -v +w +i
k #g 1 second
m #a 1.7 minutes
n #a 1.2 days
w #r 2.2 years
c<>k req 4
m<>i>w slow 0.3
10 -w
c = Packed App|small structs
k #g hot data
m #g working set
n = sequential log
c<>k>l req 4
m>n write 2.4
11 +w
c = JSON Parse|2 µs
c #a 0.001% of the time
w #r 150 ms: fix this
n = local replica · 2 ms
n #g 75 times faster
m<>i>w slow 0.6
m<>n req 2.4
12 +g +v
c #g stay near
n #g write in sequence
w #a avoid
v #g keep the model here
c<>k>l>m req 2.4
g<>v heavy 4
m>n write 1.4
`,
'os-processes-threads': `
p b 0,1 blue box Process A|own heap
t b 1,0 green flow Thread 1|own stack
t2 b 1,2 green flow Thread 2|own stack
h d 1.7,1 layers shared heap
k b 2.4,1 orange settings Kernel|scheduler
c b 3.6,0 yellow cpu Core 0|warm cache
c2 b 3.6,2 yellow cpu Core 1|warm cache
b b 0,2.3 blue box Process B|own heap
g c 0,-0.6 14 100k goroutines
q q 1.3,-1.3 6 task queue
s d 2.4,2.4 share shared memory
links p>t p>t2 t<>h t2<>h t<>k t2<>k k<>c k<>c2 b<>s p<>s g>q q>t g>t p..b
1 +p +t +t2 +h +b
p = Process B|two threads
b = Process A|one crash stays here
b #g isolated
h #a fast, but races
cut p..b
p>t req 1.2
p>t2 req 1.2
t<>h req 2.4
t2<>h req 2.4
2 -b
h = heap (malloc, grows up)
p = Address Space|code + globals
t #a stack: 1–8 MB
t2 #a guard page
t<>h req 2
p>t req 1
3 +g +k +c +c2
cut p>t
cut p>t2
t = OS Thread 1|1–8 MB stack
t2 = OS Thread 2|1–8 MB stack
g #g 2 KB stack each
g>t ~ many to few
g>t req 4
t<>k>c req 1.6
t2<>k>c2 req 1.6
4 -g -c -c2 -h
link p<>k
p<>k ~ PCB
t>k ~ TCB 1
t2>k ~ TCB 2
k = Kernel Tables|PID · files · registers
k #a the PCB is heavy
p<>k req 1.4
t<>k req 1.4
t2<>k req 1.4
5
k = Kernel|ring 0
t = App Code|ring 3
t #g function: 1 ns
t>k ~ syscall
k #a 100–500 ns
t<>k req 2
6 +b +s -t2
link b<>k
p = Parent|writes a page
b = Child|reads
b #g fork: 50–200 µs
s = shared RAM pages
s #a copy only on write
p<>s write 1.4
b<>s res 1.6
7
p = Producer|process A
b = Consumer|process B
s #g 0 copies · 500 ns
p<>k ~ pipe: 5 µs
p>s write 3
b<>s res 3
p<>k req 0.8
8 -b -s +c +c2 +t2
cut p<>k
k #a 1–10 µs direct
c = Core 0|cold cache
c #r data is lost
t = Thread 1|must wait
t2 = Thread 2|starts again
t<>k>c ping 1.4
t2<>k>c ping 1.4
9 +g
g = 10k OS threads
k = Kernel|only swaps
k #r 70% system time
k !
c #r cache misses
c2 #r cache misses
g>t slow 5
t<>k>c slow 3
t2<>k>c2 slow 3
10 +q
cut g>t
g = burst of traffic
t = Pool Thread 1|stays alive
t2 = Pool Thread 2|stays alive
q #g has a limit
c #g warm
g>q req 4
q>t req 2
t<>k>c req 2
11 +b -t2
g = 100k connections
b #g process: isolation
t #g pool: CPU work
g #g async: many sockets
g>q>t req 2.4
t<>k>c res 1.6
b<>k req 1
12 +t2 -b
p #g safe from crashes
q #g bounded
c #g warm cache
g>q>t req 3
t<>k>c res 2
t2<>k>c2 res 2
`,
'os-locks-deadlocks': `
a b 0,0 blue flow Thread 1|reads $500
b b 0,2 blue flow Thread 2|reads $500
k b 1.3,0 orange lock Lock A|id 1
k2 b 1.3,2 orange lock Lock B|id 2
d d 2.6,1 database balance
q q 1.3,1 3 sleeping threads
o b 3.9,0 green cpu Core 1|own counter
o2 b 3.9,2 green cpu Core 2|own counter
c b 2.6,-0.3 green zap CAS|one instruction
v b 2.6,2.3 yellow bell Condition|while (!ready)
links a>d b>d
1 +a +b +d
d #r $400: $100 is lost
d !
a>d ~ write $400
b>d ~ write $400
a>d poison 1.6
b>d poison 1.6
2 +k +k2
cut a>d b>d
link a>k b>k k>k2 k2>d
k #g always first
k2 #g always second
a>k>k2>d res 1.8
b>k req 1
3
cut b>k k>k2
link a>k2 b>k b>k2
a = Thread 1|has A, wants B
b = Thread 2|has B, wants A
a #r blocked
b #r blocked
d #r 0 updates
a>k2 poison 1.2
b>k poison 1.2
4
cut b>k a>k2
link k>k2
a = Thread 1|takes both locks
b = Thread 2|try_lock + timeout
k #g fixed order
d #g breaks 1 of 4 rules
cut b>k2
link b>k
a>k>k2>d res 2
b>k req 0.8
5 +q
link b>q
a = Fast Path|1 atomic · 20 ns
b = Slow Path|lock is taken
k #a spin: uses the CPU
q = futex_wait · 1–5 µs
cut b>k k>k2
a>k res 3
b>q slow 1.4
6 -q
link b>k2 k>d
a = 8 threads|keys A–M
b = 8 threads|keys N–Z
k = Stripe 1|own lock
k2 = Stripe 2|own lock
k #g half the wait
d = shared map
a>k>d res 2.6
b>k2>d res 2.6
7 +q
cut b>k2 k2>d
link b>q q>k
a = Readers|95% of calls
b = Writer|must wait
k = RW Lock|many readers
q = waiting writers
q #r can starve
d = config cache
a>k>d req 4
b>q slow 0.8
8 +v -k2
cut q>k b>q
link k>v v>b
a = Producer|adds an item
b = Consumer|sleeps
k = Mutex|guards the list
k>v ~ signal()
v>b ~ wake
q = shared buffer
link k>q
a>k>v>b req 1.8
9 -q -v -k +c
cut k>v v>b
link a>c b>c c<>d
c #g 20 ns, no sleep
d = counter
b = Thread 2|adds 1
a = Thread 1|adds 1
a>c write 2.4
b>c write 2.4
c<>d write 2
10
a = Thread 1|saw head = A
b = Thread 2|A → B → A
d = list head
d #r looks the same
c #a fix: pointer + version
a>c poison 1.2
b>c write 2
11 +o +o2
link d<>o d<>o2
a = Thread 1|on core 1
b = Thread 2|on core 2
d = one atomic counter
d #r jumps between cores
o #g no wait
o2 #g add up on read
a>c slow 1.4
b>c slow 1.4
d<>o res 1
d<>o2 res 1
12 -o -o2
cut d>o d>o2
a = Threads 1 to 3|have a place
b = Thread 4|sleeps
c = Semaphore|3 places
d = card company
c #a 0 places free
b #a waits for a place
d #g never more than 3
a>c write 1.4
b>c slow 0.4
c<>d write 1.4
13 +k +k2 +o +o2
link d<>o d<>o2
link b>k2 k2>d
k #g 1. lock order
k2 = Stripe 2|own lock
k2 #g 2. small locks
c #g 3. atomics
o #g 4. shards
cut a>c b>c
a>k>d res 1.6
b>k2>d res 1.6
c<>d write 1.4
`,
'os-event-loop-async': `
u c 0,1 12 10k idle clients
k b 1.2,1 orange settings Kernel|socket buffers
t b 2.4,0 yellow flow Blocked Threads|20 GB of stacks
l b 2.4,1 green refresh Event Loop|1 thread
c b 3.7,1 blue cpu Core 0
w b 2.4,2.3 purple hammer Worker Pool|CPU work
q q 1.3,2.2 3 microtasks
s p 0,2.3 slow phone
l2 b 2.4,-0.2 green refresh Loop 2|core 1
r q 1.3,-0.2 6 ring buffers
links u<>k k>t t>c k<>l l>c q..l
1 +u +k +t +c
t #r 99% wait
u<>k req 2
k>t>c slow 1
2 +l -t
l = Busy Loop|asks all the time
l #r 100% CPU
k #a EAGAIN: no data
u<>k req 0.8
k<>l slow 5
3
u = 50k sockets
k = select()|looks at all
k #r reads 50k for 3
l = Event Loop|3 are ready
u<>k req 1.6
k<>l slow 1.4
4
u := 50k sockets
k := epoll|ready list
k #g gives only the ready ones
u<>k req 3
k<>l res 3
5
k #a level: repeats
l #a edge: read all data
k<>l ~ ready
u<>k req 2.6
k<>l res 4
6 +q
q #r can block I/O
l #a these go first
u<>k req 2
k<>l res 1.6
q..l res 2.6
7
c #r 3.8 s for one JSON
l !
u #r all 50k wait
q = waiting callbacks
q n6
u<>k poison 3
l>c heavy 0.6
8 +w -q
link l<>w
w #g bcrypt, large JSON
l #g answers in 5 ms
u<>k req 3
k<>l res 3
l<>w heavy 1
9 +r
link r<>l k<>r
cut k<>l
k = Kernel|io_uring
r #g 0 syscalls
u<>k req 3
k<>r res 4
r<>l res 4
10 +s
link k<>l k>s
cut k<>r r<>l
r = write buffer · 64 KB
link l>r r>k
l #a pause() when full
s #r 100 KB/s
l>r>k heavy 2
k>s res 0.8
11 -s -r +l2
cut l>r r>k
link k<>l2 l2>c
l := Loop 1|core 0
k #g SO_REUSEPORT
u<>k req 5
k<>l res 2.4
k<>l2 res 2.4
12
u = 200k sockets
k #g ready list only
w #g CPU work here
u<>k req 6
k<>l res 3
k<>l2 res 3
l<>w heavy 0.8
`,
'os-virtual-memory': `
a b 0,1 blue box Process A|address 0x1000
b b 0,2.2 blue box Process B|address 0x1000
c b 1.2,0 blue cpu Core 0|runs the code
c2 b 2.4,-1.3 blue cpu Core 1|other counter
l b 2.4,0 green zap L1 + L2|1–4 ns
l3 b 3.6,0 green layers L3 Cache|20 ns
m b 1.3,1.2 orange map MMU + TLB|translates
p d 2.5,2.4 key page table
r b 3.7,1.3 yellow component RAM|100 ns
s d 4.9,1.3 database NVMe · 100 µs
o b 4.9,0 orange skull OOM Killer|SIGKILL 137
links c<>l l<>l3 l3<>r r<>s c2<>l a>m b>m m<>p m>r
1 +c +l +l3 +r +s
l #g 1 second
r #a 100 seconds
s #r 1 day
c<>l req 4
l<>l3 req 1
l3<>r slow 0.6
r<>s slow 0.3
2
l = 64 B Line|16 numbers
l #g array: next is here
r #r list: 100 ns each
c<>l req 5
l3<>r slow 1
3 +c2
cut c2<>l
link c2<>l3
c2 = Core 1|own L1 + L2
l3 = Shared L3|MESI
l3 #a tells other cores
c<>l>l3 write 2
c2<>l3 write 2
4
cut c2<>l3
link c2<>l
l = One 64 B Line|reads · writes
l #r jumps between cores
l !
c<>l poison 3
c2<>l poison 3
5 -c2 -c -l -l3 +a +b +m
m #g keeps them apart
r = RAM|frame 9, frame 3
a>m>r req 1.8
b>m>r req 1.8
6 +p
p #g 2 MB pages: smaller
p = page table · 4 levels
m<>p ~ find the frame
a>m req 1.6
m<>p slow 1.6
m>r req 1.6
7
m #g TLB hit: 1 ns
p #r miss: 400 ns
a>m>r req 4
m<>p slow 0.5
8
r #g minor fault: 2 µs
s #r major fault: 100 µs +
a #a waits
a>m>r req 1.8
r<>s slow 1.4
9
a = Redis|gets writes
b = fork() child|saves the data
r #r up to 2 times RAM
s = dump file
a>m>r write 3
b>m>r req 1.6
r<>s write 1
10
a = Program|reads file[i]
r = Page Cache|in RAM
r #g no read() copy
s = file on NVMe
b = Program 2|same file
a>m>r req 2.4
b>m>r req 1.2
r<>s slow 0.8
11 +o
link r>o
a = Container|4 GB limit
r #r 3.4 + 0.7 GB
o #r stops the process
b = Page Cache|counts too
a>m>r write 3
r>o poison 1
12 -o +c +l +l3
link a>c
l #g 1 ns
m #g keep the TLB warm
s #a avoid swap
r := RAM|100 ns
c<>l req 3
a>m>r req 2
r<>s slow 0.3
`,
'os-filesystems-io': `
a b 0,1 blue server Database|write()
p b 1.2,1 yellow component Page Cache|kernel RAM
s d 2.5,1 database NVMe disk
u b 0,-0.2 blue box User Buffer|2 copies
k b 1.2,-0.2 orange route Socket Buffer
n b 2.5,-0.2 green network Network Card|100 Gbps
q q 0.6,2.2 6 waiting commits
w d 2.5,2.2 file wal.log
i b 4.2,1 orange idCard Inode 42|size · blocks
d b 4.2,2.2 yellow file Data Blocks|erase: 4 MB
r q -0.1,3.2 6 ring buffer
links a>p p>s
1 +a +p +s
p #r lost without power
s #g fsync: safe
a>p ~ 1 µs
a>p write 3
p>s write 1
2 +n
link p>n
a = Kafka|sendfile()
p #g 0 CPU copies
n #g line speed
a>p write 1
p>n res 5
3 +u +k
cut p>n
link p<>u u>k k>n
u #r 2 extra copies
u !
a = Kafka|read() + write()
p<>u slow 2
u>k slow 2
k>n slow 2
4 -u
cut p<>u u>k
link p>k
k = kTLS|encrypts in kernel
k #g HTTPS, 0 copies
p>k>n res 4
5 -k -n
p>s ~ append
s #g append: 2–7 GB/s
s #r random: slow
a>p write 3
p>s write 3
6 +q +w
link a>q q>w
a = Database|100 commits
q #a wait 0.5 ms
w #g one fsync for all
a>q write 5
q>w write 1
p>s write 0.6
7 +i +d
link s>i i>d
s = directory: name → 42
i #g name is not here
a>p req 1.6
p>s req 1.6
s>i>d req 1.6
8
i #g rename: one step
w = config.tmp
w #a fsync first
a>q write 1.2
q>w write 1.2
s>i res 1.2
link w>i
w>i ~ atomic rename
w>i write 1.2
9
p @1.2,0
a = InnoDB|own cache
p #r data is here twice
link a>s
a>s ~ O_DIRECT
cut p>s
w = wal.log
a>s write 2.6
10 +r
p @1.2,1
link a>r r>w
q #a old way
r #g no locks, no malloc
w #g 1M writes/s
cut a>s
a>r>w write 5
11
i = SSD Controller|spreads writes
i #a keep 20% free
d #r clean before rewrite
s = file system · TRIM
link p>s
s>i>d write 2
a>p write 1.6
p>s write 1.6
12 +n +k
link p>s
k #g zero copy
w #g safe after fsync
r #g io_uring
a>r>w write 3
p>k>n res 3
`,
};
