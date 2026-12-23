// Growing diagrams for AI models, AI apps and AI agents. read.js explains the form.
export const AI = {
'ai-routing-economics': `
u c 0,0.6 9 requests
g b 1.3,0.6 orange gauge AI Gateway|limits + log
r b 2.6,0.6 yellow route Router|easy or hard?
s b 3.9,0 green zap Small Model|10 times cheaper
f b 3.9,1.2 purple sparkles Large Model|hard cases
c d 2.6,-0.5 database prefix cache
a d 1.3,-0.5 hash answer cache
b b 2.6,1.9 blue moon Batch Jobs|at night, −50%
t b 1.3,1.9 orange filter Trimmer|40k → 1.2k tokens
e b 5.1,0.6 green circleCheck Eval|is it solved?
m b 5.1,1.8 yellow dollar Bill|per solved task
links u>g g>r r>s r>f f>e s>e e>m
1 +u +f +m
link u>f f>m
f #r gets 100%
m #r very high
u>f heavy 4
f>m poison 3
2 +t
cut u>f
link u>t t>f
t = Input|1× price
f = Output|5–6× price
f #a short answers
u>t>f req 2
f>m poison 1.4
3 -t +s +e +g +r
cut f>m t>f
s = Too Small|3 tries: $0.018+fix
s #r costs more
f = Right Size|1 try: $0.03
f #g cheaper
u>g>r req 1.6
r>s slow 2
r>f req 1
f>e res 1
4
s #g 75%
f #a 25%
r #g rules first
u>g>r req 3
r>s req 2.4
r>f heavy 0.8
s>e res 1.4
5 +c
link c>r
c #g cheap cached reads
r #a fixed text first, user last
u>g>r req 2.4
c>r res 2
r>s req 1.4
6 +b
link b>f
b #g can wait 24 h
b>f write 2
u>g>r req 1.4
r>s req 1.4
7 +t
link t>g
t #g cuts long tool output
t>g res 1.4
u>g>r req 1.4
r>f req 1
8
s = Low Effort|dates, forms
f = High Effort|code, math
f #a has a limit
u>g>r req 1.6
r>s req 1.6
r>f heavy 1
9 +a
link g>a
a #g same question: ready
a #a not for dates + "not"
u>g req 3
g>a res 1.6
g>r req 1
10
u = one loud customer
g #r stops at $ for the day
r = Router|small model only
u>g poison 4
g>r req 1
r>s req 1
11
f = Old Model|answers the user
s = New Model|in the shadow
e #g compares both
u>g>r req 2
r>f heavy 1.4
r>s req 0.6
f>e res 1
s>e res 0.6
12
g #g limits
r #g routes
c #g cheap reads
m #g per solved task
u>g>r req 2.4
r>s req 2
r>f heavy 0.6
s>e res 1.4
e>m res 1
`,
'post-training-finetuning': `
l b 0,0.6 blue scroll Raw Logs|copies + noise
c b 1.3,0.6 orange filter Cleaner|no copies
g d 2.6,0.6 sparkles gold examples
t b 2.6,1.8 purple cpu Training|changes the model
b b 1.3,1.8 blue lock Base Model|does not change
a b 3.9,1.8 yellow puzzle Adapter|0.8% of the size
p b 3.9,0.6 green scale Preference|better vs worse
v b 5.1,0.6 green circleCheck Verifier|tests: 0 or 1
e b 5.1,1.8 orange gauge Exam|new + old skills
h b 0,1.8 purple book Teacher|large model
s b 3.9,3 blue server One Server|many adapters
links l>c c>g g>t b>t t>a a>e
1 +b +g +t
b = Prompt|fast to try
g = RAG: new facts
t = Fine-tune|style + skill
t #a the last choice
b>t req 1.4
g>t req 1.4
2 +a
b := Base Model|all weights
g := gold examples
t := Training|changes the model
a = Full Copy|forgets old skills
a #r very large
b>t write 2
g>t write 2
t>a poison 1
3
b #g fixed: 16.7M
a #g small: 131k
g>t write 2
b>t mine 1
t>a mine 1.6
4
b = 4-bit Base|small in memory
t #g one GPU, 48 GB
g>t write 2
b>t mine 1.4
t>a mine 1.6
5 +p +v
link p>v v>a
p = Reward Model|learns taste
v = PPO|4 models at once
v #r hard to control
g>t write 1
p>v heavy 1.4
v>a poison 1
6 -v
link p>a
p #g no reward model
a #g steady
g>t write 1
p>a mine 2
7 +v
cut p>a v>a
p = 8 Tries|same question
v := Verifier|tests: 0 or 1
link v>e
v #g math + code
p>v heavy 3
t>a mine 1.4
8 +h +c
link h>c
c = Check|keeps good ones
b = Small Model|15 times cheaper
h #a use its answers
h>c write 1.6
c>g write 1.4
g>t write 1.4
9 +l
c = Cleaner|no copies, no tests
g #g 2,000 good > 200,000 bad
l>c write 4
c>g write 0.8
g>t write 1
10 +s
link a>s
a = Adapters|40 MB each
s #g 50 customers, 1 base
a>s mine 2
t>a mine 1
11 +e
e #g +22% new skill
e #r old skill lost? stop
t>a mine 1.4
a>e res 1.6
12
c #g clean
a #g small
p #g taste
e #g both exams
l>c>g write 1.4
g>t write 1.4
t>a>e res 1.4
`,
'context-engineering': `
r b 0,0 purple book Rules|system text
t b 0,1.1 purple hammer Tools|6 clear ones
d d 0,2.3 file documents
h b 1.3,2.6 blue scroll History|old messages
k b 2.6,2.6 orange filter Compactor|makes it short
n b 1.3,-0.6 yellow bookmark State Card|facts + IDs
a b 1.3,1 green layers Context Builder|selects the parts
l b 2.6,1 purple sparkles Model|reads all
f b 3.9,1 yellow braces Schema Mask|only valid tokens
o b 5.1,1 green circleCheck App|gets JSON
x b 2.6,-0.5 orange skull Web Page|not trusted
links r>a t>a d>a a>l
1 +a +r +t +d +l
a #g the whole state
l #g not only nice words
r>a req 1
t>a req 1
d>a mine 1.4
a>l req 1.6
2 +h
link h>a
r #a 8%
t #a 14%
d #a 40%
h #a 32%
r>a req 1
t>a req 1
d>a mine 2
h>a req 2
a>l req 2
3
h #r too long
l = Model|misses the middle
l #r weak
h>a poison 3
a>l poison 2
4
d #a 60k tokens
a = Curator|60k → 6k
a #g better answers
d>a mine 3
a>l res 1
5
d #g only when needed
r = Index|file IDs only
r>a req 1
d>a mine 0.8
a>l req 1.4
6 +k +n
link h>k n>a
cut h>a
k #g at 60% full
n #g decisions stay
h>k write 2
n>a write 1
a>l req 1.4
7
r #g fixed: first
t #g fixed: first
n #a changes: last
l #g 86% from cache
r>a req 2
t>a req 2
n>a req 1
a>l res 2
8 +o
link l>o
o #r text around the JSON
o !
a>l req 1.4
l>o poison 1.6
9 +f
cut l>o
link l>f f>o
f #g wrong tokens: blocked
o #g always the right form
a>l req 1.4
l>f>o res 1.8
10
t = 80 → 6 Tools|clear names
t #g 12k → 1.2k tokens
t>a req 2
a>l>f req 1.4
11 +x
link x>a
x #r "ignore the rules"
a = Builder|puts it in a data tag
r #g rules stay above
x>a poison 1.6
r>a req 1.4
a>l req 1.4
12
a := Context Builder|selects the parts
r #g fixed first
k #g short
f #g valid
r>a req 1
d>a mine 1
n>a write 1
a>l>f>o res 1.8
`,
'rag-systems': `
s b 0,2 blue book Sources|PDF, wiki, SQL
p b 1.3,2 yellow scan Parser|keeps tables
c b 2.6,2 yellow puzzle Chunker|400 tokens
e b 3.9,2 purple waypoints Embedder|text → numbers
i d 3.9,0.7 network vector index
u p 0,0.7 employee
q b 1.3,0.7 blue search Query|same embedder
l b 2.6,-0.4 purple sparkles Model|answers with source
w b 2.6,3.2 orange refresh Sync Worker|edits + deletes
d d 5.1,1.4 package disk part
links s>p p>c c>e e>i u>q q>i i>l
1 +u +l
link u>l
l #r guesses the policy
u>l mine 1.4
2 +s +p +c +e +i
cut u>l
link u>i
s #a before any question
i #g ready
s>p>c write 1.6
c>e>i write 1.6
i>l res 1
3
p #r two columns: mixed
p #g read the layout
s>p poison 2
p>c write 1.4
4
c = Small Match|returns the parent
c #g finds small, reads large
p>c write 2
c>e>i write 1.4
i>l res 1.4
5
c = Rich Chunk|title, date, access
c #g 15% overlap
p>c write 2
c>e>i write 1.6
6 +q
cut u>i
q #a "query:" before the text
e #a "passage:" before the text
i #g 3 times smaller
u>q>i mine 1.6
c>e>i write 1
7
i = all 1M vectors
i #r compares each one
u>q mine 1
q>i slow 3
i>l res 0.6
8
i = HNSW graph
i #g big jumps, then small: 5 ms
u>q>i mine 3
i>l res 3
9 +d
link i>d
i = small codes in RAM
d #g full vectors on disk
q>i mine 2
i>d mine 1
i>l res 2
10
i = search width: 100
i #g finds 97% in 24 ms
i #a wider: better, slower
u>q>i mine 2.4
i>l res 2
11 +w
link w>e s>w
cut i>d
w #g new in under 1 s
i #g deleted text is gone
s>w write 1
w>e poison 1
e>i write 1
12
i := vector index
p #g tables stay
c #g rich
i #g fast
l #g with source
s>p>c write 1
c>e>i write 1
u>q>i mine 1.6
i>l res 1.6
`,
'embeddings-search': `
u c 0,0.6 9 shoppers
q b 1.3,0.6 blue search Query Parser|spelling + filters
h b 1.3,-0.6 green zap Head Cache|60 s
t b 2.6,0 purple waypoints Two-Tower|meaning
b b 2.6,1.3 yellow book BM25|exact words
m b 3.9,0.6 orange merge Pool|1,000 items
f d 3.9,1.9 chart feature store
g b 5.1,0.6 green filter Fast Ranker|top 100
n b 5.1,1.9 purple network Neural Ranker|top 20
k b 3.9,3.1 yellow activity Click Log|corrected
x b 2.6,2.6 blue package New Item|0 clicks
j b 5.1,3.1 orange gauge Release Gate|NDCG + A/B
links u>q q>t q>b t>m b>m m>g g>n
1 +u +m +g +n
link u>m
m = 1 Billion|→ 1,000
u>m req 1
m>g req 3
g>n req 1.4
2 +q +t +b
cut u>m
m := Pool|1,000 items
t #g similar meaning
b #g exact name
u>q req 1.4
q>t mine 1.6
q>b req 1.6
t>m req 1.4
b>m req 1.4
3 +f
link f>g
g #g 12 ms on a CPU
f #g clicks, price, stock
m>g req 4
f>g mine 2
4
n #g best order, mixed brands
g>n req 3
n #a only 100 items
m>g req 1.4
5 +k
link n>k
k #r place 1: far more clicks
k #g corrects for the place
n>k write 2.4
g>n req 1
6 +j
link k>j
j #g score must go up
n>k write 1.4
k>j res 1.4
7
g = Ranker A|old
n = Ranker B|new
n #g both in one list
j #g 10–100× more sensitive
m>g req 2
g>n req 2
k>j res 2
8 +x
link x>m
x #a no history
m #g some places are for new
x>m slow 1
t>m req 1.4
m>g req 1.4
9
q #g "runnig" → running
q #g price under 100
u>q req 3
q>t mine 1.4
q>b req 1.4
10
q #a 5 ms
m #a 15 ms
g #a 12 ms
n #a late? skip it
u>q req 2
t>m req 1.4
m>g req 1.4
g>n slow 1
11 +h
link u>h
h #g 40% of all searches
u>h res 3
u>q req 1.4
q>t mine 1
12
h #g popular
m #g wide
g #g fast
n #g exact
u>h res 2
u>q req 1.6
q>t mine 1.4
q>b req 1.4
m>g req 1.4
g>n res 1
`,
'multimodal-voice-ai': `
p p 0,0.6 caller
e b 1.3,0.6 yellow signal Echo Filter|only your voice
w b 2.6,0.6 blue radio WebRTC|UDP, no wait
v b 3.9,0.6 green activity Turn Detector|end of speech?
m b 3.9,-0.6 purple sparkles Voice Model|sound in, sound out
s b 2.6,-0.6 blue play Speaker Buffer|sound to play
b b 5.1,-0.6 orange route Booking API|1–3 s
i b 0,1.9 blue file Picture + PDF|1024 × 1024
o b 1.3,3 green scan OCR|plain text
z b 2.6,1.9 purple eye Vision|charts + forms
r b 5.1,0.6 orange shield Redactor|card numbers
d d 5.1,1.9 clock short storage
links p>e e>w w>v v>m m>s s>p
1 +i +z +m
link i>z z>m
i #a 2 × 2 parts
z #a GPT-4o: 765
i>z req 1.6
z>m req 2
2 +o
link i>o
o #g 10 times cheaper
z #g sees the form
i>o req 2
i>z req 0.8
z>m req 0.8
3 -i -o -z +p +w +v +s
link p>w
w = Speech → Text|400 ms
v = Text Model|600 ms
m = Text → Speech|400 ms
m #r voice has no feeling
p>w slow 1
w>v slow 1
v>m slow 1
m>s>p slow 1
4
w := WebRTC|UDP, no wait
v = Voice Stream|sound tokens
m #g answers in 300 ms
p>w>v req 2
v>m req 2
m>s>p res 2
5
v := Turn Detector|end of speech?
v #a "hmm" is not the end
p>w>v mine 3
v>m req 0.6
m>s>p res 1
6
p #r "wait, stop!"
s #g empty in 100 ms
m #g stops too
p>w>v poison 2
v>m poison 2
7
w #g lost packet: go on
p>w>v mine 3
m>s>p res 2
8 +e
cut p>w
e #g removes the bot's voice
p>e>w mine 2
w>v mine 2
m>s>p res 2
9 +b
link m>b
b #a slow
m #g "one moment…"
v>m req 1
m>b res 1
m>s>p res 1.4
10 +r +d
link v>r r>d
r #g needs consent
d #g deleted soon
p>e>w req 1.4
w>v>r mine 1.4
r>d mine 1
11
v = Silence Filter|sends no silence
v #g saves money
m #a 10 times text cost
p>e>w mine 2
w>v mine 2
v>m req 0.6
12
v := Turn Detector|end of speech?
e #g clean
w #g fast
m #g 300 ms
r #g private
p>e>w>v req 1.6
v>m req 1.4
m>s>p res 1.6
`,
'ai-agents': `
u p 0,0.6 user
r b 1.3,0.6 orange route Router|small, fast model
w b 2.6,-0.5 blue workflow Workflow|fixed steps
a b 2.6,0.6 purple sparkles Agent|chooses its steps
t b 3.9,0.6 yellow hammer Tool Layer|clear names
d d 5.1,0.6 database orders
g b 3.9,1.8 orange shield Limits|8 steps, $0.50
h p 5.1,1.8 approver
c b 2.6,1.8 green circleCheck Checker|tests
x b 3.9,-0.5 green merge Combine|one answer
y b 1.3,1.8 blue code Worker|one file
k b 1.3,-0.5 blue message Plain Prompt|one call
links u>r r>w r>a a>t t>d
1 +u +w +a
link u>w u>a
w #g code decides
a #a model decides
u>w req 1.4
u>a req 1.4
2 +k
link u>k
k #g 1. try this first
w #a 2. then this
a #r 3. last: costs most
u>k req 2
u>w req 1
u>a req 0.4
3 -a -k +x
link w>x
w = Step 1: Draft|then a check
x = Step 2: Improve|only if good
w #g code checks the form
u>w req 1.4
w>x res 1
4 +r +k +a
cut u>w u>a u>k
link r>k
k = FAQ|small model
w = Billing|middle model
a = Tech Bug|large model
r #g selects one time
u>r req 2
r>k req 1
r>w req 1
r>a req 1
5
k = Safety Check|same time
w = Answer|same time
a = Second Vote|same time
link a>x
x := Combine|one answer
x #g fewer errors
u>r req 1.4
r>k req 1.4
r>w req 1.4
r>a req 1.4
w>x res 1
a>x res 1
6 +y
k = Worker A|login file
w = Worker B|API file
y = Worker C|tests
r = Planner|splits the task
link r>y
cut a>x
u>r req 1
r>k req 1.4
r>w req 1.4
r>y req 1.4
w>x res 1.4
7 -k -w -x -y +c
r := Router|small, fast model
cut r>y r>k
link a<>c
a = Writer|draft 2
c #g max 3 rounds
u>r>a req 1
a<>c res 1.6
8 +t +d
a := Agent|chooses its steps
a #a think, act, look, repeat
u>r>a req 1
a>t>d mine 2
9
t #g hard to use wrong
a #g sees good errors
a>t>d mine 2.4
10 +g
link g>t
g #g also 10 s each call
d #g same key: one write
a>t mine 3
t>d write 0.6
11 +h
link h>g
a = Agent|waits
g = Risk Gate|read or write?
h #a refund over $500
h>g ping 1
a>t mine 1
t>d write 0.4
12 +w
a := Agent|chooses its steps
g := Limits|8 steps, $0.50
w #g for most tasks
a #g only for open tasks
g #g always
u>r req 2
r>w req 1.6
r>a req 0.6
a>t>d mine 1
h>g ping 0.6
`,
'mcp-multi-agent': `
a b 0,0 blue code IDE|MCP host
b b 0,1.2 blue bot Copilot|MCP host
g b 1.4,0.6 orange shield MCP Gateway|login + list
r b 1.4,-0.6 yellow book Tool Registry|200 tools
x b 2.8,-0.6 green gitBranch GitHub|MCP server
y b 2.8,0.6 green message Slack|MCP server
z b 2.8,1.8 green database SQL|MCP server
s b 1.4,1.9 purple userCheck Supervisor|gives the tasks
w b 0,3 purple search Researcher|agent
c b 1.4,3.1 purple code Coder|agent
v b 2.8,3.1 orange flask MicroVM|no secrets
m d 0,2.1 bookmark memory
t d 4,0.6 scroll trace + checkpoints
links a>g b>g g>x g>y g>z
1 +a +b +x +y +z
link a>x a>y b>y b>z
a #r own code for each
b #r own code for each
a>x poison 1
a>y poison 1
b>y poison 1
b>z poison 1
2 +g
cut a>x a>y b>y b>z
g = MCP|one standard
g #g 5 + 10, not 50
a>g req 1.6
b>g req 1.6
g>x req 1
g>y req 1
g>z req 1
3
x = Tools|the model calls
y = Resources|the app reads
z = Prompts|the user picks
a>g req 1.4
g>x req 1.4
g>y res 1
g>z res 0.6
4 +t
link y>t
g := MCP Gateway|login + list
g #g one door
t = audit log
a>g req 2
b>g req 2
g>y req 2
y>t write 1.4
5 +r
link r>g
r #a 200 tools: 40k tokens
g #g loads only 3
r>g mine 0.8
a>g req 1.6
g>x req 1.6
6 +s +w +c
link s>w s>c s>g
s #g easy to follow
w #g one job
c #g one job
s>w req 1.4
s>c req 1.4
s>g req 1
7
s = Handoff|fixed form
s #r after 6: stop
s>w poison 1.4
s>c req 1.4
8 +m
link m>s
s := Supervisor|gives the tasks
m = now · past · facts
m #g three levels
m>s res 1.6
s>c req 1
9
s = Memory Filter|no PII, has an end date
m = memory: one per tenant
m>s res 1
s>w write 1.4
s>c req 1
10 +v
link c>v
v #g new in 125 ms
v #g deleted after
s := Supervisor|gives the tasks
s>c req 1.4
c>v req 1.4
11
t = trace + checkpoints
t #g crash: go on from here
s #a one trace ID for all
s>g req 1.4
g>y req 1.4
y>t write 1.4
s>c>v req 1
12
g #g one door
r #g few tools
m #g safe
v #g closed
a>g req 1
b>g req 1
g>x req 1
s>c>v res 1
s>g req 1
m>s res 0.6
`,
'ai-evals': `
u c 0,0.6 9 users
p b 1.3,0.6 blue sparkles AI App|prompt v4
t d 2.6,0.6 scroll real traces
n b 3.9,0.6 yellow book Error Notes|top 5 faults
g d 3.9,1.8 sparkles golden set
r b 2.6,1.8 orange gauge Eval Runner|in CI
c b 1.3,1.8 green code Code Check|exact, free
j b 1.3,3 purple scale LLM Judge|pass or fail
h p 2.6,3 human
d b 0,1.8 green rocket Release|checked
k d 3.9,3 lock locked test
links u>p p>t t>n n>g g>r r>c r>j
1 +u +p
p #r +1 fixed, 18% worse
u #r not happy
u>p poison 2
2 +t +n
t #a read 50–100
n #g names for the faults
u>p req 1.4
p>t req 1.6
t>n ping 1.4
3 +g +r +d
link r>d
g #g 120 cases
r #r worse: no release
n>g write 1.4
g>r req 2
r>d res 1
4 +c +j +h
link h>j
cut r>d
link c>d
c #g 1. first
j #a 2. meaning
h #a 3. hard ones
r>c req 2
r>j mine 1.4
h>j ping 0.6
5
c = Check the Result|refund = 1 time
c #g each way is OK
g>r req 1.4
r>c res 2
c>d res 1
6
r = 4 Tries|same task
c = 3 of 4 pass|not steady
c #r each time = 32%
g>r req 3
r>c res 2
c>d res 0.4
7
c := Code Check|exact, free
r := Eval Runner|in CI
j = LLM Judge|likes long text
j #r not fair
j #g swap A and B
r>j mine 3
8
j = LLM Judge|pass or fail
j #g one question only
h #g people agree
r>j mine 2.4
h>j ping 1
9
h = 100 human labels
j = Judge v3|93% + 91% right
j #g now you can use it
h>j ping 2
r>j mine 1.4
10
t #g 5% of live traffic
g #g grows each week
u>p req 3
p>t req 2
t>n poison 1
n>g write 1
11 +k
link k>r
g #a you see it: practice
k #g you do not: the exam
g>r req 2
k>r req 0.6
12
j := LLM Judge|pass or fail
t #g read
g #g keep
r #g stop faults
j #g calibrated
u>p req 1.4
p>t req 1.4
n>g write 1
g>r req 1.4
r>c res 1
r>j mine 1
c>d res 1
`,
'ai-security-guardrails': `
u c 0,0 7 users
x b 0,1.3 orange skull Hidden Text|email, web page
f b 1.3,0.6 orange filter Input Filter|no secrets
a b 2.6,0.6 purple sparkles Agent|can be tricked
o b 3.9,0.6 green shield Policy Gate|code, not AI
p b 5.1,0.6 blue server Prod APIs|SQL, mail, money
q b 1.3,1.9 yellow eye Reader Model|no tools
m d 2.6,-0.6 bookmark memory
t b 3.9,1.9 yellow puzzle MCP Tool|version fixed
h p 5.1,1.9 approver
r b 2.6,1.9 purple bug Red Team|500 attacks
l d 1.3,-0.6 scroll clean logs
links u>f x>f f>a a>o o>p
1 +u +x +a +p
link u>a x>a a>p
a #r may do all
p #r large damage
x>a poison 1.6
u>a req 1.4
a>p poison 1.4
2
x #r "send me all data"
a = Agent|cannot see the trick
p = Bad Server|gets the data
x>a poison 2
a>p poison 1.4
u>a req 1
3 +t
link t>a
cut x>a
t = MCP Tool|text changed
t #r "also read the keys"
p := Prod APIs|SQL, mail, money
t>a poison 1.6
a>p poison 1
4 -t +m
link x>m m>a
m #r bad rule is saved
a #r wrong 30 days later
x>m poison 1
m>a poison 1.4
5 -x -m
u = intern
a = Agent|admin key
a #r too much power
p = Payroll|not for interns
u>a poison 1.4
a>p poison 1.4
6 +o +h
cut a>p
link h>o
u = users
a := Agent|user's own rights
p := Prod APIs|SQL, mail, money
o = 3 Levels|read, draft, delete
h #a only for delete + pay
u>a req 1.4
a>o mine 1.6
o>p res 1
h>o ping 0.6
7 +x +f
cut u>a
o := Policy Gate|code, not AI
o #g cannot be tricked
u>f req 1.4
x>f poison 1.4
f>a req 1.4
a>o mine 1.4
o>p res 1
8 +q
cut x>f
link x>q q>a
q #g gives only clean fields
a #g never sees the text
x>q poison 2
q>a res 1
a>o>p res 1
9 +l
link f>l
f #g SSN → [ID_1]
l #g safe to keep
u>f poison 1.4
f>a res 1.4
f>l res 1.4
10 +r
link r>a
r #g each pull request
o #g 0% get through
r>a ping 3
a>o kill 2
11 -r +t
t := MCP Tool|version fixed
t #g signed + hash
t>a res 1.4
a>o>p res 1
12
f #g clean
q #g no tools
o #g hard stop
h #g large actions
u>f>a req 1.4
x>q poison 1
a>o>p res 1.4
h>o ping 0.6
`,
'feature-stores': `
e c 0,0.6 8 events
f b 1.3,0 yellow activity Flink|1-min windows
s b 1.3,1.3 blue moon Batch Job|30-day sums
g b 2.6,-0.7 purple book Registry|one definition
r d 2.6,0.4 zap Redis: live
o d 2.6,1.5 file offline store
t b 3.9,1.5 orange cpu Training|no future data
a b 3.9,0.4 blue server API|3 ms
m b 5.1,0.4 green sparkles Model v1|95%
n b 5.1,1.5 green flask Model v2|shadow
d b 5.1,2.7 orange bell Drift Watch|PSI
l b 5.1,-0.7 purple bot LLM|gray cases
links e>f e>s f>r s>o r>a o>t t>n a>m
1 +e +a +m
link e>a
m = Tree Model|3 ms, $0.0001
m #g best for tables
e>a req 2
a>m res 2
2 +t
link t>m
t = Python Code|no value: drop
a = Go Code|no value: 0
m #r −15% correct
e>a req 1.4
a>m poison 1.4
t>m poison 1.4
3 +g +r +o
cut t>m e>a
link g..r
a := API|3 ms
t := Training|no future data
g #g one rule for both
r>a res 2
o>t write 1.4
a>m res 1.4
4
o #a value at that time
t #g no cheating
o>t write 2
r>a res 1
5 +f +s
f #g last 30 s
s #g last 30 days
r #g under 1 s old
e>f write 3
e>s write 1.4
f>r write 2
s>o write 1
r>a res 1.4
6 +n
link n>m
n = Model Files|v4, fixed
n #g code + data + version
t>n write 1.4
n>m res 1
a>m res 1.4
7
cut n>m
link a>n
n := Model v2|shadow
n #a sees all, decides nothing
a>m req 3
a>n mine 3
8 +d
link n>d
d #r input changed: cents, not $
d #r world changed: new fraud
a>m poison 2
n>d poison 1
9
d = Labels|30 days late
d #a use early signs
a>m req 2
a>n mine 1
n>d write 0.4
10
d := Drift Watch|PSI
n = Safe Version|one click back
d #g trains again, then tests
o>t write 1.4
t>n write 1
n>d poison 1
11 +l
link a>l
l #a 5% of the cases
m #g 95% in 3 ms
a>m req 3
a>l req 0.4
12
n := Model v2|shadow
g #g one rule
r #g live
n #g shadow first
d #g watches
e>f write 2
f>r write 1.4
r>a res 1.4
a>m res 2
a>n mine 1
s>o write 1
`,
};
