// Growing diagrams for the added lessons. read.js explains the form.
export const ADDITIONS_A = {
'net-ip-nat': `
c p 0,1 laptop
g b 1.3,1 orange route Router|gateway
s b 3.9,1 blue server Server|203.0.113.10
d d 3.9,2.6 database Database
p p 0,2.8 phone
i b 2.6,1 blue globe Internet|routers
v b 1.3,-0.6 purple lock VPN|10.1.0.0/16
n p 5.2,1 Ana
x b 3.9,-0.6 green network Relay|public
links c<>g g<>i i<>s s<>d p<>g g<>v n<>i i<>x g<>x
1 +c +g +i +s
s #b 203.0.113.10
c>g>i>s req 1.6
2 +d
s = Server|port 443
d #a port 5432
c<>g<>i<>s req 1.6 443
3 -d -i -s +p
c #b 192.168.1.20
p #b 192.168.1.21
g #b 192.168.1.1
c<>g req 1.4
p<>g req 1.4
4 -g -p
5 -c +c +g +i +s
g #a default gateway
c>g>i>s req 1.6
6 +v
g #a picks the route
c>g>v req 1.6
c>g>i req 1
7 -v +p
g = NAT router|203.0.113.5
g #g translates
c<>g<>i<>s req 1.6
p<>g<>i<>s req 1.2
8 -p
g !
g #r ports full
c>g>i>s slow 2.5
c>g poison 1 DROP
9 -g
c = laptop IPv6
s = Server|2001:db8::10
links c<>i
c<>i<>s req 1.6
10 -c -s +c +g +s +n
cut c<>i
c = Ben
g = Ben's NAT|drops unknown
g #r no entry
n>i poison 1.2 DROP
11 -n
c = laptop
g = Firewall|port rules
s = Server|127.0.0.1 only
s !
c>g>i>s ping 1.2 SYN
12 -g +g
g = NAT router|203.0.113.5
s = Server|port 443
c<>g<>i<>s req 1.6
`,
'os-cpu-scheduling': `
t c 0,1 10 threads
q q 1.4,1 4 run queue
s b 2.8,1 orange scale Scheduler|Linux
a b 4.2,0 blue cpu Core 1|running
b b 4.2,2 blue cpu Core 2|running
d d 2.8,3 database Disk
g b 1.4,-0.8 green box Container|limit 1 CPU
links t>q q>s s>a s>b a..d g>q
1 +t +s +a +b
links t>s
t #a 200 threads
t>s>a req 2
t>s>b req 2
2 +q +d
cut t>s
q n4
d #a sleeping threads wait here
t>q>s>a req 2
a..d slow 0.8
3 -d
s #a a few ms each
q>s>a req 3
q>s>b req 3
s>a ping 1
4
s = EEVDF|since 6.6
s #g fair shares
q>s>a req 2
q>s>b req 2
5 +d
a = Core 1|CPU-bound
b = Core 2|mostly idle
a !
t>q>s>a req 3
s>b req 0.6
links b..d
b..d slow 1
6
q n8
q #r load 12
a = Core 1|30% busy
d !
d #r slow disk
b..d slow 2.5
7 -d +g
q n4
a = Core 1|running
b = Core 2|running
g = Container|request 1 CPU
g #g weight and place
g>q>s>a req 2
8
g = Container|limit 500m
g #a 50 ms per 100 ms
g>q>s>a req 1.5
9
g = Container|limit 1 CPU
g !
g #r throttled 75 ms
q #r waiting
g>q slow 2
10
g = Container|limit 2 CPU
g #g fewer stops
g>q>s>a req 2
g>q>s>b req 2
11 +d
g = Container|40 threads
d #a 90 ms wait
g>q>s>a req 3
a..d slow 1.5
12 -d
g = Container|measure p99
g>q>s>a res 2
`,
'data-modeling': `
a p 0,1 shop app
o d 1.6,1 database orders
c d 3.2,-0.4 database customer
i d 3.2,1.4 database order_item
p d 4.9,1.4 database product
r d 3.2,3.2 database review
links a<>o o>c o>i i>p a<>c a<>p p>r a>r
1 +a +o
o = one big sheet
o #r 2 emails for Mia
a>o write 1.5
2 +c +p
o = orders
a>c write 1.2
c #g email once
3 -p
c #a PK id
a>c poison 0.8 duplicate
4 -p
o #a customer_id
o>c req 1.4
a<>o req 1.6
5 +i +p
i #g one row per pair
a<>o<>i<>p req 1.4
6
i #a key: order + product
p #g name lives here
i>p req 1.4
7
c #g email lives here
a<>o<>c req 1.6
8
o #g FK, CHECK, UNIQUE
a>o poison 1 qty=0
a>o write 1
9 -i -p
o #g index used
a<>o req 2 last 20
a<>c req 1
10 -o -c +p +r
links a<>p
p #a review_count
a>r write 1
a<>p req 2
11 -r -p +c
c #a new columns
a>c write 1.5 both
12 +o +i +p
o>c req 1.2
o>i>p req 1.2
a<>o res 1.6
`,
'interview-method': `
u p 0,1 candidate
j p 0,-0.8 interviewer
a b 1.6,1 orange server API|server
d d 3.2,1 database Database
q q 1.6,2.7 4 job queue
w b 3.2,2.7 blue settings Worker|builds feeds
f b 3.2,-0.8 purple box Object store|photos
c b 1.6,-0.8 green globe CDN|near users
links j>u u<>a a<>d a>q q>w w>d u>f f>c c>u
1 +u +j
links j<>u
u #a what to build?
j<>u ping 1.2
2
u #g 3 features
j<>u ping 1.2
3
u #g p95 500 ms
j<>u ping 1.2
4
u #a 5,800 views/s
j>u ping 1
5 -j +d
d = Entities
cut j<>u
6 +a
u = app
a #g 3 calls
u<>a req 1.6
7 +f +q +w
d = Database
u<>a req 1
u>f write 1.2
a>q>w msg 1.2
8 +c
a<>d req 1.4
a>q>w>d msg 1.2
u>f>c write 1
c>u res 2
9
w !
w #r 5M writes per star
a>q>w>d msg 3
10
c #a stale up to 60 s
c>u res 2.5
u<>a req 1
11
u<>a req 1.4
a<>d req 1.4
u>f write 1
12
u<>a req 1.4
a>q>w>d msg 1.2
c>u res 2
`,
};
