// Growing diagrams for security and client systems. read.js explains the form.
export const CLIENT = {
'web-api-security': `
u c 0,0 7 real users
x b 0,1.3 orange skull Attacker|sends bad input
g b 1.3,0.6 green shield Gateway|limits + headers
a b 2.6,0.6 blue server API|checks each request
d d 3.9,0.6 database tenant data
z b 2.6,-0.5 yellow key Access Check|who owns it?
o b 1.3,-0.5 yellow filter Input Rules|allowed fields
b b 1.3,1.8 blue window Browser|runs the page
f b 2.6,1.8 orange globe URL Fetcher|webhooks
m d 3.9,1.8 lock cloud secrets
l d 3.9,-0.5 scroll private logs
links u>g x>g g>a a>d
1 +u +x +g +a +d
g #a trust line 1
a #a trust line 2
u>g>a>d ping 1.6
x>g poison 1.6
2
g #a who? how many?
a #a may they?
d #a secret? changed?
x>g>a poison 2
u>g>a res 1.4
3 +o
link a..o
o = Parameters|$1 is data only
a = Query|id = $1
x #r ' OR 1=1 --
d #g no injection
x>g>a poison 1.6
a>d write 2
4 +b
link x>b
cut x>g
b = Browser|shows text only
x #r a script tag
b #g CSP + HttpOnly cookie
x>b poison 2
u>g>a res 1.4
5
link b>g
x = Evil Page|hidden form
b #g cookie stays home
g #g checks the origin
x>b>g poison 1.6
u>g>a>d write 1
6 -b +f +m
link x>g a>f f>m
x = Webhook URL|169.254…
f #g private addresses: no
m #g not reached
x>g>a poison 1.4
a>f poison 1.4
7 -f -m +z
link a>z
x = Alice|asks for Bob's bill
z #g WHERE tenant = A
x #r gets 404
x>g>a>z poison 1.4
u>g>a>d res 1.4
8
o = Allowed Fields|name, avatar
o #g removes role: admin
x = PATCH /user|role: admin
x>g>a poison 1.6
a>d write 1.4
9
g = Gateway|max 100 rows, 1 MB
x = limit = 999999|flood
x #r 429
a #g steady
x>g kill 4
u>g>a>d res 1.6
10 +b
link u>b
cut u>g x>b
b = Our App|on the list
x = Copy Site|not on the list
g #g exact origins only
x>g kill 2
u>b>g>a res 1.6
11 +l
link z>l
z = Access Check|timeout
z #r no answer = no
l #g full details here
b #a sees only an ID
u>b>g>a empty 1.4
a>z ping 1
z>l write 1
12
o #g data, not code
z #g each object
g #g limits
l #g proof
x>g kill 2
u>b>g>a res 2
a>z ping 1.4
a>d write 1
`,
'supply-chain-security': `
c b 0,0.6 blue code Your Code|300 lines
p b 0,1.8 orange package 800 Packages|not yours
s b 1.3,-0.5 yellow scan Secret Scan|before commit
b b 1.3,0.6 green hammer CI Build|alone, clean
l d 1.3,1.8 lock lock file
r d 2.6,0.6 package image registry
g b 3.9,0.6 orange shield Entry Gate|checks the signature
w b 3.9,1.8 blue server Pod A|web
y b 2.6,2.6 blue creditCard Billing|mTLS
i b 2.6,-0.5 purple idCard Identity|15 min token
n d 3.9,-0.5 clipboard parts list
links c>b p>l l>b b>r r>g g>w
1 +c +p +b +r
link p>b
p #r 1 is infected
r #r gets it too
c>b write 1
p>b poison 3
b>r poison 1.4
2 +l
cut p>b
p = Fake Package|v9.9, public
l = Private First|your scope
l #g the fake is not used
p>l poison 2
l>b write 1.2
c>b write 1.2
3
p := 800 Packages|not yours
l := lock file + digest
l #g same bytes each time
b #g frozen install
p>l>b write 1.6
b>r write 1.4
4 +n
link r>n
n = 400 alerts → 2 real
n #g repair the 2 now
r>n ping 2
b>r write 1
5
n := parts list (SBOM)
n #g find a part in 2 s
b>r write 1.4
r>n write 1.4
6
b = Isolated CI|signs its work
r #g who, how, from what
c>b>r write 2
r>n write 1
7 +i
link b>i i>r
i #g no saved keys
b>i ping 1.6
i>r res 1.4
c>b write 1
8 +g +w
cut i>r
g #g signed: in
g #r not signed: out
b>r>g res 1.6
g>w res 1.4
9 +y
link w>y
w = Pod A|taken by attacker
w #r is inside
y #r trusts all inside
w>y poison 2
r>g res 1
10
w = Pod A|has a short ID
y #g asks each time
w>y ping 2
g>w res 1
b>i ping 1
11 +s
link c>s s>b
cut c>b
s #g stops AWS keys
c #a leaked? change it now
c>s poison 1
s>b write 1.6
12
s #g no secrets
l #g fixed parts
g #g signed only
y #g asks each time
c>s>b>r write 1.4
r>g>w res 1.4
w>y ping 1.4
`,
'browser-rendering': `
n b 0,1 blue server Server|sends HTML
i b 0,2.2 yellow window Hero Image|high priority
d b 1.3,0 green code HTML Tree|DOM
c b 1.3,1 green settings Style Tree|CSSOM
j b 1.3,2.2 orange braces JavaScript|main thread
r b 2.6,0.5 green layers Render Tree|visible parts
l b 3.8,-0.6 purple component Layout|sizes, costly
p b 3.8,0.5 purple sun Paint|pixels
g b 3.8,1.6 purple cpu GPU|moves layers
u c 2.6,2.8 7 users
m b 1.3,3.4 yellow chart Field Data|real phones
links n>d n>c d>r c>r r>l l>p p>g
1 +n +d +c +j +r
link n>j j>r
c #a page waits
j #r reading stops
n>d req 2
n>c slow 1.4
n>j slow 1
2 -j
r #g hidden parts: not here
n>d>r write 1.6
n>c>r write 1.6
3 +l +p +g
l #r $$$
p #a $$
g #g $
d>r>l heavy 1.4
l>p heavy 1.4
p>g res 1.4
4 +j +u
cut j>r
link u>j
j #r busy for 400 ms
j = Long Task|400 ms
u #r clicks wait
u>j slow 3
d>r>l write 0.6
5 +i
cut n>j
link i>r
i #g loads first
j = Other Scripts|later
j #a deferred
i>r res 2
n>d>r write 2
6 -i
j = Small Tasks|25 ms each
j #g clicks fit between
u>j res 3
d>r>l>p>g res 1.4
7 +i
l = Layout|space kept: 16/9
l #g nothing jumps
i>r res 1.4
r>l>p write 1.4
8
j = Loop|write, read, write…
link j>r
l #r 50 layouts
j #a read all, then write all
j>r>l poison 4
9
cut j>r
i = Image CDN|AVIF, right size
i #g 4 MB → 48 KB
i>r res 2
r>l>p>g res 1.4
10 +m
link u>m
m #g trust this
j = Lab Test|fast laptop
j #a only a warning
u>m ping 3
r>l>p>g res 1
11
l #r top, width
p #r shadow
g #g transform, opacity
r>l heavy 0.6
p>g res 5
12
i #g LCP ≤ 2.5 s
j = JavaScript|short tasks
j #g INP ≤ 200 ms
l #g CLS ≤ 0.1
i>r res 1.4
n>d>r>l write 1.4
u>j res 1.4
u>m ping 1
`,
'frontend-architecture': `
u p 0,1 user
v b 1.3,1 green window Page|buttons + text
q b 2.6,1 yellow zap Query Cache|server data
l b 2.6,0 yellow toggle Local State|menus, drafts
r b 1.3,0 yellow signpost URL|filters, page
a d 3.9,1 database API
s b 3.9,-0.2 blue server Server Parts|0 KB sent
c b 1.3,2.2 blue boxes Main Bundle|135 KB
z b 2.6,2.2 blue box Editor|loads later
e b 2.6,3.2 orange shield Error Wall|one panel only
t b 3.9,2.2 purple workflow Trace|click → database
links u>v v>q v>l v>r q>a
1 +u +v +q +a
q = One Big Store|all mixed
q #r old + double data
v #r draws again and again
u>v>q poison 2
q>a poison 2
2 +l +r
q #g shared, async
l #g only here
r #g can be shared
u>v req 1.6
v>q>a req 1.4
v>r ping 1
v>l write 1
3
q #g old data now: 0 ms
a #a new data after
u>v>q res 2.6
q>a ping 1
4 +s
link s>v s>a
s #g sends HTML in parts
v #g first text fast
s>a req 1.4
s>v res 2.4
5
v = HTML|no JavaScript
l = Cart|12 KB, works
l #g only this part is active
s>v res 2
v>l write 1
6 +c +z
link c>v c..z
c #g small
z #a when you open it
c>v write 1.6
c..z write 0.6
7
z = Icon Library|410 → 18 KB
z #g unused code removed
c = Build|max size check
c>v write 2
c..z heavy 0.6
8
z = Editor|loads later
v = Like Button|changes at once
q #a keeps the old value
a #r error? go back
u>v>q write 1.6
q>a write 1.4
9 +e
link z>e
cut c..z
link v>z
v := Page|still works
z = Chart Panel|broken
z #r failed
e #g only this one stops
v>z poison 1
z>e poison 1
v>q res 2
10 -e
z := Editor|loads later
v = Real Buttons|labels + contrast
u #g keyboard is enough
v #g screen readers work
u>v res 3
v>q res 1
11 +t
link t>a v>t
cut v>z
t #g same trace ID
v = Page|errors + speed
v>t ping 2
t>a ping 2
12
v := Page|buttons + text
q #g server data
l #g screen data
r #g link data
c #g small
u>v>q res 2
s>v res 1.4
c>v write 1
v>t ping 1
`,
'mobile-systems': `
p p 0,1 phone
a b 1.3,1 blue smartphone App|cheap phone
s d 1.3,2.3 bookmark local data
q q 1.3,-0.2 4 waiting batch
r b 2.6,0.4 orange radio Radio|uses battery
o b 0,2.3 orange skull Phone OS|stops large apps
b b 3.9,0.4 green server Mobile API|one call
d d 5.1,0.4 database services
n b 2.6,1.6 purple bell Push|small hint
f b 2.6,2.8 yellow toggle Flags|off in 30 s
m b 3.9,2.6 purple chart Crash Data|by version
links p>a a>r r>b b>d
1 +p +a +r +b
p #r 2 GB RAM, 35%
r #r 200 ms each call
b = Desktop API|many calls, 2.4 MB
p>a req 1
a>r>b poison 3
2 +q
link a>q q>r
cut a>r
q #g collects first
r #g sleeps 95%
b := Mobile API|one call
a>q write 2
q>r>b write 0.6
3
r = Wi-Fi → 5G|network changes
r #a call is lost: try again
b #g same key: no copy
q>r req 1.4
r>b req 1.4
4 +s +o
link a>s o>a
o #r no RAM: stops the app
s #g open again, same place
a>s write 2
o>a poison 0.8
5 -o
a = App|picture at real size
a #g 48 MB → 0.5 MB
r>b req 1
p>a res 2
a>s write 1
6 +n
link b>n n>a
n #g wakes the app one time
b>n ping 1
n>a ping 1
a>q write 1
7 +d
b = Mobile API|joins 6 services
b #g 1 trip, 48 KB
q>r>b req 1.6
b>d req 3
8
a = App v2.1|still in use
b #g adds, never removes
p #a old versions stay
q>r>b req 1.6
b>d req 1.6
9 +f
link f>a
f #g new checkout: off
a = App|uses the old path
f>a ping 1
p>a res 2
q>r>b req 1.4
10 +m
link b>m
m #g 99.8%: go on
a = New Version|1 → 10 → 100%
p>a res 1.4
q>r>b req 2
b>m ping 1.4
11
a = Cheap Phone|3 years old
a #r shows the true delay
m #g start time + RAM
p>a heavy 1.4
b>m ping 1
12
a := App|cheap phone
q #g batches
s #g safe
b #g old + new
f #g fast stop
p>a res 1.6
a>q write 1
q>r>b req 1
b>d req 1.4
f>a ping 0.6
`,
'local-first-sync': `
p p 0,0 Alice
u b 1.3,0 blue smartphone App A|reads local
l d 2.6,-0.4 database local data A
o q 2.6,0.7 4 outbox A
s b 3.9,1.2 green server Sync Server|backup + relay
o2 q 2.6,1.7 3 outbox B
l2 d 2.6,2.8 database local data B
u2 b 1.3,2.4 blue window App B|reads local
p2 p 0,2.4 Bob
m b 1.3,1.2 yellow merge Merge Rules|same result
k b 3.9,2.6 purple package Snapshot|removes old
links p>u u>l u>o o>s p2>u2 u2>l2 u2>o2 o2>s
1 +p +u +s
link u>s
s !!
u #r waits for ever
p>u req 1.4
u>s poison 1.4
2 +l
s !!
cut u>s
u #g < 1 ms
l #g works with no network
p>u>l req 3
3 +p2 +u2 +l2
l = SQLite: phone
l2 = SQLite: browser
l2 #g screen updates itself
p>u>l req 2
p2>u2>l2 req 2
4 +o
s !!
o #g saved together
o n6
p>u>l write 1.6
u>o write 1.6
5 +o2
s #g each ID one time
u>o>s write 2
u2>o2>s write 2
6
u = App A|clock +10 min
u2 = App B|20 new lines
u2 #r its work is lost
s = Newest Wins|by clock
s !
u>o>s poison 1.4
u2>o2>s poison 1.4
7 +m
link m>u m>u2
s := Sync Server|backup + relay
u := App A|reads local
u2 := App B|reads local
m #g sets, counts, text
l #g same
l2 #g same
m>u res 1.4
m>u2 res 1.4
u>o>s write 1
8
m = Hybrid Clock|time + count + node
m #g correct order
u>o>s ping 1.6
u2>o2>s ping 1.6
9 +k
link s>k
k #g 100k steps → 42 KB
k #a waits for slow devices
s>k heavy 1.4
u>o>s write 1
10 -k
o = encrypted changes
s = Blind Relay|cannot read
s #g no key
l = schema v1 → v5
u>o>s write 1.6
u2>o2>s write 1.4
11
s = Chaos Proxy|loses + repeats
s #a on purpose
l #g equal
l2 #g equal
u>o>s poison 2
u2>o2>s poison 2
m>u res 1
12 +k
s := Sync Server|backup + relay
u #g instant
o #g nothing lost
m #g same result
p>u>l req 2
u>o>s write 1
u2>o2>s write 1
m>u2 res 1
`,
};
