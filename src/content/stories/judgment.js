// Growing diagrams for the module ai-era. read.js explains the form.
export const JUDGMENT = {
'first-principles-debugging': `
y p 0,0.6 you
b b 1.3,0.6 orange bug Bug|only in production
r b 2.6,0.6 yellow flask Small Copy|20 lines
g b 2.6,-0.5 purple gitBranch Bisect|half each time
s b 1.3,1.7 blue scroll Error Chain|read the end
f b 2.6,1.7 purple flame Flamegraph|wide = slow
k b 1.3,2.8 purple code OS Tools|strace, curl -v
e b 2.6,2.8 purple database EXPLAIN|plan + locks
h b 0,1.8 yellow file Idea on Paper|can be wrong
c b 3.9,0.6 green circleCheck Cause|proved
t b 3.9,1.8 green shield Regression Test|stays for ever
n b 3.9,2.9 green book Note|why it failed
links y>b b>r r>c
1 +y +b
b #r 5 guesses, 5 edits
b !
y>b poison 3
2 +r +c
y #a look
b #a repeat
r #a make small
c #a prove
y>b req 1.6
b>r req 1.6
r>c res 1
3
b = Full App|5 services
r #g 200 ms, fails each time
y>b req 1
b>r req 2
4 +g
link b>g g>c
g #g 1,024 commits: 10 steps
c = Commit 418|the first bad one
b>g req 3
g>c res 1
5 +s
link b>s
s #g "null tenant_id"
b = HTTP 500|only the cover
b>s req 1.6
r>c res 1
6 +f
link r>f
f #g 65% is one regex
r>f mine 3
r>c res 1
7 +k
link s>k
k #g the kernel knows
s = App Log|says nothing
b>s req 1
s>k mine 1.4
8 +e
link f>e
e #r reads the full table
e #g one index is missing
b>r req 1.4
r>f mine 1
f>e mine 1.6
9 +h
link y>h
h #g "if this, then 20 of 20"
y>h req 1.4
y>b req 1
r>c res 1
10
h = One Change|then look
h #g you learn
b = 3 Changes|you learn nothing
y>h req 1.4
y>b poison 1.4
11 +t +n
link c>t t>n
b := Bug|cannot come back
t #g red before, green after
n #g the team learns
r>c res 1
c>t write 1
t>n write 1
12
r #g small
g #g half
h #g one change
t #g test
y>b req 1
b>r req 1.4
b>g req 1.4
r>c res 1
c>t write 1
`,
'spec-driven-ai': `
y p 0,0.6 you
s b 1.3,0.6 yellow file Spec|25 lines
r b 1.3,-0.5 yellow book Repo Rules|short
a b 2.6,0.6 purple bot Agent|fast writer
h b 3.9,0.6 orange shield Checks|types, lint, tests
m d 5.1,0.6 gitBranch main branch
w b 2.6,1.7 blue code Agent 2|own worktree
z b 2.6,-0.5 blue puzzle Slice|one thin part
c b 3.9,1.8 orange gauge CI Rule|from old faults
v b 1.3,1.8 green eye Your Review|you own it
b b 3.9,-0.6 green component Borders|you draw them
links y>s s>a a>h h>m
1 +y +a
link y>a
y #a what do we want?
a #g 400 lines in 20 s
y>a mine 1.4
2 +m
link a>m
a = First 70%|10 minutes
m = last 30%: days
m #r login, errors, limits
y>a mine 2
a>m poison 1
3 +s +h
cut y>a a>m
a := Agent|fast writer
m := main branch
s #g goals, limits, "not this"
h #g pass or fail
y>s req 1.4
s>a req 1.4
a>h res 1
4 +r
link r>a
r #g few, clear rules
a #g 3 files, not 3,000
r>a write 1
s>a req 1.4
a>h res 1.4
5 +z
link z>a
z = Slice 1|data + screen + test
z #g works alone
z>a req 1.4
a>h res 1
h>m res 1
6
cut a>h
link a<>h
h #g answer in 5 s
a #a repairs itself
a<>h mine 2
h>m res 0.8
7 +v
link y>v v>a
a = Junior|fast, not tired
v #g you read each change
y>v req 1
v>a ping 1
s>a req 1
a<>h mine 1.6
8 +w
link w>h
a = Agent 1|own worktree
w #g no conflict
y #r you can read only so much
s>a req 1
a<>h mine 1
w>h mine 1.6
h>m res 0.6
9
a = Tests, Forms|give it away
w = Login, Locks|you first
w #r unclear
s>a req 1.4
a<>h mine 1
w>h poison 1
10 +c
link c>h
c #g same fault 2 times → rule
c>h write 1.4
a<>h mine 1.4
h>m res 1
11 +b
link b>h
b #g tables + interfaces
a := Agent|fast writer
a #a fills in the parts
b>h write 1
a<>h mine 1.4
h>m res 1
12
w := Agent 2|own worktree
s #g 1. spec
z #g 2. slice
h #g 3. check
v #g 4. own
y>s req 1
s>a req 1.4
a<>h mine 1.6
h>m res 1
v>a ping 0.6
`,
'catching-ai-slop': `
a b 0,0.6 purple bot AI Draft|800 lines
g b 1.4,0.6 orange userCheck Author|can I explain it?
r b 2.8,0.6 blue eye Reviewer|risk first
m d 4.2,0.6 gitBranch main branch
d b 1.4,-0.5 yellow book Real Docs|your version
o b 2.8,-0.5 orange key Owner Check|whose row?
l b 4.2,-0.5 orange lock Two Clicks|same time
n b 1.4,1.7 orange refresh Loop|50,000 queries
c b 2.8,1.7 orange eyeOff catch {}|returns []
t b 4.2,1.7 green flask Real Test|can fail
f b 1.4,2.8 orange layers Factory|for 1 caller
s b 2.8,2.8 orange scan Package Scan|does it exist?
links a>g g>r r>m
1 +a +g +m
link g>m
g #g your name, your pager
m #r not clear? no merge
a>g req 2
g>m res 0.6
2 +r
cut g>m
a = 1,500 Lines|one change
r #r "looks good"
r = Reviewer|tired
a>g poison 3
g>r poison 3
r>m poison 1
3 +d
link d>g
a = timeout: 30|seconds? ms?
d #g look it up
a>g poison 1.4
d>g mine 1.4
4 +o
link r>o
o #r login yes, owner no
r := Reviewer|risk first
o #g add tenant_id
g>r req 1.4
r>o mine 1.6
5 +l
link o>l
l #r 50 − 50 − 50 = 0
l #g one atomic UPDATE
g>r req 1.4
r>o mine 1.4
o>l mine 1.4
6 +n
link g>n
n #r fast with 5 rows only
n #g one query for all
a>g poison 1.4
g>n mine 1.6
7 +c
link r>c
c #r hides the outage
c #g show the error
g>r req 1.4
r>c mine 1.6
8 +t
link c>t
t #r a fake tests only itself
t #g break the code: is it red?
r>c mine 1
c>t mine 1.4
r>m res 1
9 +f
link n>f
f #r 4 files for 25 lines
f #g one function
g>n mine 1
n>f mine 1.4
10 +s
link c>s
s #r the name can be a trap
s #g lock file + scan
r>c mine 1
c>s mine 1.4
11
a := AI Draft|under 400 lines
r #g 1. goal 2. data 3. login
r #g 4. errors 5. tests
a>g req 1.4
g>r req 1.4
r>o mine 1.4
r>c mine 1.4
r>m res 1
12
g #g explains
r #g hunts
t #g proves
m #g owned
a>g req 1.4
g>r req 1.4
r>o mine 1
c>t mine 1
r>m res 1.4
`,
'avoiding-skill-decay': `
y p 0,0.6 you
a b 1.4,0 purple bot AI|answers fast
p b 1.4,1.2 yellow file Blank Page|draw it yourself
s b 2.8,1.2 green trendingUp Your Skill|grows with work
l b 1.4,2.3 orange clock Solo Hour|no help
r b 0,2 blue book Real Sources|code + reports
t b 2.8,2.3 yellow scroll Choice Log|why + result
b b 2.8,0 blue waypoints Basics|queues, locks
e b 4.2,1.2 green users Teach|one person
h b 0,-0.6 orange radio New Tools|each week
links y>p p>s
1 +y +a +s
link y>a a>s
a #r does the thinking
s #r gets weak
y>a poison 2
a>s poison 1
2 +p
cut a>s
a #a reading feels easy
p #r now write it: gaps
y>a req 1
y>p ping 1.4
p>s res 1
3
p #g draw it, then explain
s #g now you know it
y>p ping 1.6
p>s res 1.6
4 +l
link l>s
l #g build a small cache
y>p req 1
p>s res 1
l>s res 1.4
5 +r
link y>r r>l
r #g not the summary
y>r mine 1.4
r>l mine 1.4
l>s res 1.4
6
a = AI Critic|"find my error"
a #g after your own draft
p #g your idea first
y>p req 1.4
y>a ping 1.4
p>s res 1.4
7 +t
link l>t
t #g look again in 6 months
l>t write 1
l>s res 1
8
l = 20 Minutes|you, alone
l #g then ask better
y>r req 1
r>l req 1
l>s res 1.4
y>a ping 0.6
9 +b
link b>s
b #g good for 20 years
a = Syntax|old in 2 years
y>a req 0.6
b>s res 2
10 +h
link y>h
a := AI|answers fast
h #a try 2 days, then decide
y #g calm
y>h req 0.8
b>s res 1.6
11 +e
link s>e
e #g to explain = to learn
p>s res 1
s>e res 1.6
12
l #g 1 hour a week
r #g one source
a #g as a critic
e #g one lesson
y>p req 1
y>a ping 1
r>l mine 1
l>s res 1
s>e res 1
`,
'technical-writing-rfcs': `
y p 0,0.6 author
d b 1.4,0.6 yellow file RFC|one page
o b 1.4,-0.5 blue signpost 3 Options|one is "do nothing"
n b 0,-0.6 green gauge Numbers|4k QPS, $620
g b 1.4,1.7 purple network Diagram|borders + arrows
r c 2.8,0.6 6 readers
w p 4.2,0.6 decision owner
a d 4.2,1.8 gitCommit ADR in git
f c 2.8,2.8 4 future team
p b 0,1.8 blue gitPull PR Text|why, risk, test
t b 2.8,-0.6 orange clock 48 Hours|then decide
links y>d d>r r>w
1 +y +d +r
d #g gaps are easy to see
y #a "clear in my head"
y>d req 1.4
d>r req 1.6
2
y #a 2-hour change: no RFC
d #g hard to undo: write
y>d req 1
d>r req 1.4
3
d = RFC|why, goal, not goal…
d #g 6 parts, 10 min
y>d req 1.6
d>r req 1.6
4 +o
link o>d
o #g shows you looked
o>d mine 1.4
d>r req 1.4
5 +n
link n>o
n #r not "very fast"
n #g now you can compare
n>o mine 1.4
o>d mine 1.4
6 +a +f +w
link w>a a>f
a #g the reason stays
f #a "why Postgres?"
r>w res 1
w>a write 1
a>f res 1
7 +g
link g>d
g #g each arrow: what, how
g #g where trust ends
g>d mine 1.4
d>r req 1.4
8 +t
link t>w
t #a read it before
w #g one person decides
d>r req 1.4
r>w req 1.4
t>w mine 0.6
9
d = Status|draft → accepted
d #g large, at the top
a = accepted + replaced
a #r old? say so
y>d req 1
w>a write 1
10 +p
link y>p
p #g 5 lines, no meeting
y>p req 1.4
y>d req 1
11
d = 15 Pages|nobody reads
d #r too long
t = 20-min Call|then write it down
t #g for hot topics
d>r poison 1
t>w res 1.4
w>a write 1
12
d := RFC|one page
o #g options
n #g numbers
g #g borders
w #g one owner
a #g kept
y>d req 1
o>d mine 1
d>r req 1.4
r>w res 1
w>a write 1
`,
'engineering-judgment': `
y p 0,0.6 you
o b 1.4,0.6 blue signpost 5 Options|all work
j b 2.8,0.6 purple scale Judgment|fits this case?
s b 4.2,0.6 green rocket Ship|and learn
d b 1.4,-0.5 orange key One-way Door|hard to undo
b b 2.8,-0.5 green database Boring Tools|known faults
n b 4.2,-0.5 orange sparkles New Tools|3 tokens
m b 1.4,1.7 green box One Module|few parts
r b 2.8,1.7 orange flask Week 1 Test|the largest risk
x b 1.4,2.8 orange ban Not Built|no code, no bugs
l b 0,1.8 blue users Your Team|other views
f b 4.2,1.8 green clock In 18 Months|a stranger reads it
links y>o o>j j>s
1 +y +o +j
o #a AI makes these
j #g this is the hard part
y>o req 3
o>j res 0.8
2 +d +s
link d>j
o = Two-way Door|easy to undo
o #g go fast
d #r think two times
y>o req 2
o>j req 2
d>j mine 0.6
j>s res 1.6
3 +b +n
link b>j n>j
b #g you know how it fails
n #a only for your main idea
b>j res 2
n>j poison 0.5
j>s res 1
4 +m
o = 5 Services|look tidy
o #r more calls, more faults
link m>j
m #g simple for all
o>j poison 1
m>j res 1.6
5 +r
link r>j
r #g can we read their data?
s #a buttons: later
r>j mine 1.6
j>s res 1
6 +x
link x>m
x #g delete, buy or ask
x>m res 1.4
m>j res 1.4
7
n = Kafka + Shards|for 5 requests/s
n #r not needed
r = Measure|then decide
n>j poison 1
r>j mine 1.6
8
o := 3 Options|cost + risk
o #g + "I would take B"
y>o req 1.4
o>j res 1.6
j>s res 1
9 +l
link l>o y>l
l #g say their best point
j #g then all go one way
y>l ping 1
l>o ping 1.4
o>j ping 1.4
j>s res 1
10
y #g "I do not know yet"
r = 2-day Test|real numbers
r #g people trust you
r>j mine 1.6
j>s res 0.6
11 +f
link s>f
f #g clear, not clever
j>s res 1
s>f res 1.4
12
d #g door?
b #g boring
r #g risk first
o #g options
y>o req 1
o>j res 1.4
b>j res 1
r>j mine 1
j>s res 1.4
`,
'product-impact-leadership': `
y p 0,0.6 engineer
t b 1.4,0.6 blue ticket Tickets|30 closed
o b 4.2,0.6 green dollar Outcome|customers stay
u c 2.8,1.8 7 customers
m b 2.8,0.6 purple scale Priorities|cost + value
x p 0,-0.6 executive
c b 1.4,-0.5 yellow file 3 Lines|impact, risk, ask
g b 0,1.8 orange puzzle Glue Work|joins the teams
p b 1.4,1.8 green route Paved Road|tool does the work
k b 1.4,3 purple users Coaching|asks questions
d b 4.2,1.8 orange gauge Day 14|real number
r b 2.8,-0.5 blue userCheck 4 Roles|lead, design, fix, help
links y>t t>m m>o
1 +y +t +o
link t>o
t #r who needs this?
o #r no change
y>t req 3
t>o req 0.4
2 +m
cut t>o
t = −300 ms|a technical number
m = +1.2% Sales|a business number
o #g now it gets money
y>t req 1.4
t>m mine 1.4
m>o res 1.4
3 +r
link r>m
r #a which one is needed?
r>m ping 1
y>t req 1
m>o res 1
4
r = Other Teams|not your people
r #g follow a clear plan
m = Clear Plan|solves their problem
r>m ping 1.6
m>o res 1.4
5 +g
link y>g g>t
g #g needed
g #r not all day
t = Technical Work|keep it
y>g ping 1
g>t ping 1
y>t req 1.4
6 +x
t = Urgent Ask|today!
m = Trade-off Card|"yes, if…"
m #g they select
link x>t
x>t req 2
t>m mine 1.4
m>o res 1
7 +c
cut x>t
link y>c x>c
c #g for executives
t = Full Detail|for engineers
y>c ping 1
y>t req 1
x>c ping 1
8 +p
link p>t
t = Old System|goes slowly
p #g easy: they come by choice
p>t write 1.6
t>m mine 1
m>o res 1
9 +k
link k>p
k #g 10 people get better
y #r you do all: too slow
k>p ping 1.4
p>t write 1
10 +u
link u>m
t := Product Core|good for all
m := Priorities|cost + value
u #g sit next to them
u>m req 1.6
t>m mine 1
m>o res 1.4
11 +d
link o>d
d #g better? do more
d #r not better? remove it
m>o res 1
o>d mine 1
12
u #g close
p #g easy way
k #g grow others
o #g the goal
u>m req 1
p>t write 1
t>m mine 1
m>o res 1.6
o>d mine 0.6
`,
};
