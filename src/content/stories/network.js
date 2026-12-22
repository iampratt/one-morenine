// Growing diagrams for the module networking. read.js explains the form.
export const NETWORK = {
'net-dns-tls': `
c p 0,1 browser
o b 1.1,0 yellow box OS Cache|/etc/hosts
v b 1.2,1 blue search Resolver|1.1.1.1
r b 2.5,-0.2 orange globe Root|knows .com
t b 3.7,0 orange globe .com TLD|knows acme
a b 2.6,1.1 orange signpost Auth DNS|93.184…
e b 1.2,3 green lock TLS Edge|acme.com
x b 0,2.3 orange skull Rogue Wi-Fi|reads data
s b 2.6,2.1 blue server App|api.acme.com
i b 3.7,3 yellow creditCard Let's Encrypt|signs the cert
g b 4.9,2.4 yellow shield Root CA|in your OS
links c<>v v<>r v<>t v<>a
1 +c +v +r +t +a
a #g valid 300 s
c<>v ping 1.4
v<>r ping 0.8
v<>t ping 0.8
v<>a ping 0.8
2 +o
link c<>o o<>v
cut c<>v
o #g 0 ms
v #g 99% hit
c<>o res 3
o<>v res 1
v<>a slow 0.3
3 -r -t
a = Auth DNS|A · CNAME · TXT
a #a short CNAME chains
c<>o ping 1.4
o<>v ping 1.4
v<>a ping 1.4
4 +e +s
link c<>e c<>s
s = Old Server|down
s !!
v #r old address: 24 h
e = New Server|healthy
e #a low TTL before a move
c<>o ping 1
c<>s slow 1.2
5 -s
c #r NXDOMAIN
v #r keeps "not found"
a #g record exists now
e = New Server|nobody comes
c<>o slow 1
o<>v slow 1.4
6 +x
link c<>x x<>v
cut o<>v
x = Wi-Fi Router|sees only TLS
v #g DNS over HTTPS
a #g signed answer
c<>x ping 1.8
x<>v ping 1.8
v<>a res 1.4
7 +s
cut x<>v c<>s
link x<>s o<>v
x := Rogue Wi-Fi|reads + changes
x #r sees the password
s := App|plain HTTP
e = TLS Edge|not used
c<>x poison 2
x<>s poison 2
8 +i +g
cut x<>s c<>x
link e<>i i<>g e>s
e := TLS Edge|acme.com cert
i #g signs the edge cert
g #g you trust this
x #g sees noise
s := App|api.acme.com
c<>e ping 1.4
e<>i res 1
i<>g res 1
9
c #a hello + key
e #g 1 round trip
x #g old data stays secret
c<>e ping 2.4
e>s res 1.2
10
e #a ECDSA: only at start
s #g AES: all data
c<>e ~ AES-256-GCM
c<>e res 5
e>s res 3
11
c #g ticket: 0 RTT
i #g fresh proof, stapled
s #a mTLS: both prove
c<>e res 3
e<>i ping 0.5
e>s ping 1.6
12 -i -g -x
o #g DNS: 0–2 ms
e #g TLS: 1 round trip
c<>o ping 1.2
o<>v ping 0.8
c<>e res 3
e>s res 3
`,
'net-http-evolution': `
c p 0,1 browser
q q 1,0 5 waiting requests
h b 1.4,1 orange route HTTP/1.1|1 request at a time
f b 1.4,2.2 yellow layers Frames|HPACK
s1 b 2.8,0 green code Stream 1|JSON
s3 b 2.8,1 green file Stream 3|image
s7 b 2.8,2 green file Stream 7|video
o b 4.1,1 blue server Origin
m p 0,2.3 same phone on 5G
links c<>h h<>o
1 +c +q +h +o
link c>q
q #r one slow call: all wait
c>q slow 2
c<>h slow 0.8
h<>o slow 0.8
2 +s1 +s3 -q
cut h<>o
link h<>s1 h<>s3 s1<>o s3<>o
h = HTTP/2 → HTTP/3|many streams
h #g one connection
c<>h res 4
h<>s1 res 2
h<>s3 res 2
3 +s7
link h<>s7 s7<>o
h = HTTP/1.1|6 connections
s1 = Socket 1–2|JS + CSS
s3 = Socket 3–4|images
s7 = Socket 5–6|API
h #r 6 handshakes
o #a 6 times the TLS cost
c<>h ping 3
h<>s1 slow 1
h<>s3 slow 1
h<>s7 slow 1
4 -s1 -s3 -s7
link h<>o
h = HTTP/1.1|plain text headers
c #r 800 B × 100
o #r parser errors
c<>h heavy 3
h<>o heavy 3
5 +f
link c<>f f<>o
cut c<>h h<>o
f #g 9-byte frame header
o = Origin|joins the frames
h = HTTP Meaning|GET · POST
link h>f
c<>f req 5
f<>o req 5
6 +s1 +s3
cut h>f f<>o
link c<>h f..h
h := HTTP/2|1 TCP socket
s1 #g 18 ms
s3 #a 5 MB, does not block
c<>h req 5
h<>s1 res 3
h<>s3 res 1.4
7
f = HPACK|table of headers
f #g 85% smaller
c #a 800 B
o #g 20 B
c<>f heavy 2
c<>h req 3
h<>s1 res 2
8 +s7
c #a 2% packet loss
h !
h #r TCP waits for packet 9
s1 #r blocked
s3 #r blocked
s7 #r lost packet
c<>h poison 1.6
h<>s1 slow 0.4
h<>s3 slow 0.4
h<>s7 poison 0.8
9
h := HTTP/3|QUIC on UDP
s1 #g flows
s3 #g flows
s7 #a only this one waits
c<>h res 4
h<>s1 res 2.4
h<>s3 res 2.4
h<>s7 poison 0.8
10
c #g ticket from last visit
h #g 0 RTT, GET only
c<>h ping 2
h<>s1 res 2
11 +m
link m<>h
c = phone on Wi-Fi|gone
c #r new IP address
m #g same connection ID
h #g 0 drops
m<>h res 4
h<>s3 res 2
12 -m
c := web + phone
h = CDN Edge|HTTP/3
f #g small headers
o #a HTTP/2 inside
c<>h res 5
h<>s1 res 2
h<>s3 res 2
h<>s7 res 2
`,
'net-ws-grpc-sse': `
c c 0,1 9 browsers
g b 1.4,1 green radio SSE Gateway|one way
w b 1.4,2.2 blue refresh WebSocket Pod 1|holds Alice
w2 b 1.4,3.3 blue refresh WebSocket Pod 2|holds Bob
r b 1.4,0 orange server REST API|JSON
b b 2.8,2.6 yellow zap Redis|Pub/Sub
l b 2.8,1.4 purple sparkles LLM|token stream
d d 2.8,0 database database
e b 0.6,-0.9 green globe CDN|caches GET
p b 4.1,1 blue creditCard Pay Service
n b 4.1,2.1 blue box Stock Service
t b 0,3.4 orange waypoints STUN / TURN|finds a path
links c<>g g<>l c<>w c<>r r<>d
1 +c +g +l +w +b
link w<>b
b = Chat Hub|both ways
g #g plain HTTP
g<>l push 3
c<>g push 3
c<>w push 1.4
2 -g -l -w -b +r +d
c = 100k open tabs
r #r 99% empty answers
r !
c<>r heavy 6
r<>d heavy 3
3 +g +l
c #g last ID: 42
g #g connects again itself
l #a sends after 42
c<>g push 4
g<>l push 2
c<>r res 0.6
4 +w
c<>w ~ Upgrade
w #g 101: both ways
w = WebSocket Pod|open socket
c<>w push 5
c<>g push 1
5 +w2 +b
link c<>w2 w2<>b
c = Alice + Bob
w #a 5–30 KB for each
b #g joins the pods
c<>w push 2
w<>b push 2
w2<>b push 2
c<>w2 push 2
6
w #a PING each 25 s
w2 #r restart: all come back
c #g wait a random time
c<>w ping 3
c<>w2 slow 1.4
7 +e
link c<>e e<>r
cut c<>r
r #g curl works
e #g most GETs stop here
c<>e res 4
e<>r res 1
r<>d res 1
8 +p +n -l
link r<>p r<>n
r #g gRPC: 3–7 times smaller
c<>e res 1
r<>p req 4
r<>n req 4
9
p #a server sends many
n #a client sends many
r<>p ~ one HTTP/2 socket
r<>p push 4
r<>n write 4
10
r = Envoy|gRPC-Web
r #g splits each call
p = Pay Pod 1|50%
n = Pay Pod 2|50%
c<>e req 2
e<>r req 2
r<>p req 2
r<>n req 2
11 +t
link c<>t
w #a only sets up the call
t #g then direct UDP
c = 2 people in a call
c<>w ping 1
c<>t push 6
12 -n +l
e #g REST: public
r #g gRPC: inside
g #g SSE: tokens
w #g WebSocket: chat
t #g WebRTC: voice
c<>e res 1.4
c<>g push 2
c<>w push 2
c<>t push 2
r<>p req 2
`,
'net-l4-l7-bgp': `
u c 0,1 9 users
x c 0,-0.5 9 botnet
a b 1.4,0.2 green globe PoP 1|1.1.1.1
a2 b 1.4,1.8 green globe PoP 2|1.1.1.1
l b 2.6,1 orange balancer L4 Balancer|IP + port
e b 3.8,1 yellow filter L7 Envoy|URL + JWT
e2 b 3.8,2.1 yellow filter Envoy 2|TLS + WAF
p b 5.1,0.3 blue server API v1|99%
p2 b 5.1,1.5 blue server Canary v2|1%
o d 5.1,2.6 file static files
links u<>l l<>e e<>p
1 +u +a +l +e +p
cut u<>l
link u<>a a<>l
a = L3 Router|IP only
l #a sees the port
e #g sees the URL
u<>a req 4
a<>l req 3
l<>e req 2
2 -a
link u<>l
l #g 1M+ requests/s
e #g smart routes
u<>l req 5
l<>e req 3
e<>p res 3
3 +p2 -e
link l<>p l<>p2
l #g needs no TLS key
p = Pod 1|does TLS
p2 = Pod 2|does TLS
u<>l req 4
l<>p req 2
l<>p2 req 2
4
l #a only 500 B in
p2 = Media Node|50 MB answer
link p2>u
p2>u ~ direct answer
u<>l req 1.4
l<>p2 req 1.4
p2>u res 5
5 +e +o
cut p2>u l<>p l<>p2
link e<>p2 e<>o
e #g reads path, JWT
u<>l req 4
l<>e req 4
e<>p res 3
e<>p2 res 0.5
e<>o res 1
6 +e2
link l<>e2 e2<>p2 e2<>o
l #g cheap, never full
e #a costly TLS
e2 #g add more here
u<>l req 6
l<>e req 3
l<>e2 req 3
e<>p res 2
7
e #g longest match wins
e = Route Table|10.2.1.0/24
p = 10.2.1.0/24|winner
p2 = 10.2.0.0/16|shorter
o = 10.0.0.0/8 · default
u<>l req 2
l<>e req 2
e<>p res 2
8 -e2
u #r Mumbai: 220 ms
l = One Origin|Virginia
l #r 1 place for all
u<>l slow 1.2
l<>e req 1
9 +a +a2
cut u<>l
link a2<>l u<>a2
a := PoP Mumbai|1.1.1.1
a2 := PoP London|1.1.1.1
a #g 12 ms
a2 #g 14 ms
u<>a res 3
u<>a2 res 3
a<>l req 0.8
a2<>l req 0.8
10 +x
link x>a
a !
a #r stops the flood here
a2 #g users feel nothing
l #g 0 attack traffic
x>a poison 7
u<>a2 res 3
a2<>l req 1
11 -x
a = PoP Mumbai|no TCP state
a #r reset
a2 #g has the state
u<>a ~ route changed
u<>a poison 1.4
u<>a2 res 2
a2<>l ping 1
12 +e2
a #g nearest
l #g fast
e #g smart
p := API Pods|v1
u<>a res 3
u<>a2 res 3
a<>l req 2
a2<>l req 2
l<>e req 2
l<>e2 req 2
e<>p res 2
e2<>p2 res 1
`,
};
