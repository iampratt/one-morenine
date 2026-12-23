// Growing diagrams for AI infrastructure. read.js explains the form.
export const MODELS = {
'llm-fundamentals': `
u p 0,0.6 user
t b 1.3,0.6 yellow hash Tokenizer|text → numbers
e b 2.6,0.6 yellow map Embeddings|4,096 numbers
a b 3.9,0.6 purple network Attention|tokens look back
s b 5.1,0.6 green filter Sampler|picks one token
o b 5.1,1.9 blue message Answer|one by one
w d 3.9,-0.6 lock fixed weights
k b 2.6,-0.6 purple waypoints Q · K · V|ask, label, value
d d 2.6,1.9 search live facts
r b 3.9,1.9 orange refresh Thinking|hidden draft
v b 5.1,3 orange shield Validator|schema + tests
links u>t t>e e>a a>s s>o w>a
1 +u +a +s +o
link u>a
a = Language Model|guesses the next token
s = Picks "blue"|adds it, repeats
u #a "The sky is"
u>a req 1.6
a>s res 1.6
s>o res 1.4
2 +t
cut u>a
link t>a
t #a English: 1 word = 1
t #r other scripts: 2–5
u>t req 1.6
t>a req 3
a>s res 1.4
3 +e
cut t>a
e #g refund is near credit
u>t>e req 2
e>a req 2
4 +k
link k>a
a := Attention|tokens look back
k #g finds related tokens
e>a req 1.4
k>a mine 3
a>s res 1.4
5
k = Mask + Position|order
k #r the future is hidden
t>e>a req 1.4
k>a mine 2
a>s res 1.4
6
u = 1M tokens of text
e = Middle Part|often missed
e #r weak
t #g start: strong
a #g end: strong
u>t>e req 4
e>a req 1
7
u = user
e := Embeddings|4,096 numbers
s = Temperature|0 – 1
s #g 0: code
s #a 0.7: text
a>s res 3
s>o res 1.4
8 -k
u #a a rare question
a #r no "I don't know"
o = False Answer|sounds sure
o !
u>t>e req 1.4
e>a>s poison 1.4
s>o poison 1.4
9 +w +d
link d>a
w #a stops at a date
d #g today, with source
o := Answer|one by one
w>a mine 1
d>a res 2
a>s>o res 1.4
10 +r
cut d>a
link a>r r>s
cut a>s
r #g finds its errors
r #a more tokens, more cost
e>a heavy 1.4
a>r heavy 2
r>s res 1
11 +v
link o>v
v #g wrong form: try again
o #a changes each time
r>s res 1.4
s>o res 1.4
o>v res 1.4
12
link d>a a>s
t #g tokens
a #g context
d #g facts
s #g choice
v #g check
u>t>e req 1.4
e>a>s res 1.4
d>a res 1
s>o>v res 1.4
`,
'llm-inference': `
u c 0,0.6 7 users
b b 1.3,0.6 yellow boxes Batcher|32 together
p b 2.6,0 orange cpu Prefill|reads the prompt
d b 2.6,1.3 green zap Decode|one token each time
w d 3.9,-0.4 lock weights: 140 GB
k d 3.9,0.9 database KV cache: GPU
r d 3.9,2 database computer RAM
n d 3.9,3.1 file SSD
l b 2.6,2.6 purple listChecks Old First|moves cold data
g b 1.3,1.9 purple component GQA|8 heads, not 64
c b 1.3,-0.6 blue file Long PDF|128k tokens
links u>b b>p p>d p>k d<>k w>p
1 +u +d
link u>d
d = GPU Model|loops
d #a 1 token each pass
u = user
u>d req 1.4
2 +p
cut u>d
link u>p
p #a wait for the first word
d := Decode|one token each time
d #a 20 ms each token
u>p heavy 1.4
p>d res 2.4
3
d = Decode|reads all again
d #r token 100: 99 again
d !
u>p req 1
p>d slow 3
4 +k
k #g saves the past
d #g only 1 new token
u>p heavy 1
p>k mine 1.4
d<>k mine 3
5
k = 32k tokens = 10 GB
k #r limits the users
d #a 320 KB each token
p>k mine 3
d<>k mine 2
6 +g
link g>d
g #g 80 GB → 10 GB
k = KV cache: 8× smaller
k #g 8× more chats
g>d res 1
d<>k mine 3
7
k := KV cache: GPU
p #a needs math speed
d #a needs memory speed
u>p heavy 2
p>k mine 1
d<>k mine 4
8 +w
cut w>p
link w>d
w #r read for each token
d #r waits: 88%
d = Decode|24 tokens/s max
w>d slow 3
d<>k mine 1
9 +b
cut u>p
u = users
b #g reads the weights once
d = Decode|2,000 tokens/s
w = 2 GPUs, FP8: 70 GB
u>b>p req 3
w>d mine 1
p>d res 4
10 +c
link c>b
c #r 40 GB of cache
k #r full
d = Decode|slow for all
c>b heavy 2
b>p heavy 2
d<>k slow 1
11 -c +l +r +n
link k>r r>n l>r
d := Decode|one token each time
r #g quiet chats
n #a old prompts
l #g GPU has space again
k>r write 2
r>n write 1
d<>k mine 2
12
k #g no work twice
g #g small cache
b #g many users
r #g overflow
u>b>p req 2
p>d res 2
d<>k mine 2
k>r write 1
`,
'llm-serving-scale': `
u c 0,0.6 8 chats
r b 1.3,0.6 orange route Router|same prefix, same GPU
q q 1.3,-0.4 5 waiting prompts
s b 2.6,-0.5 yellow workflow Scheduler|each token
p b 2.6,0.6 orange cpu Prefill GPUs|read prompts
d b 3.9,0.6 green zap Decode GPUs|write tokens
k d 3.9,1.9 layers KV pages
t b 2.6,1.9 yellow map Page Table|16 tokens each
x b 1.3,1.9 purple gitBranch Prefix Tree|shared start
f b 5.1,0.6 purple rocket Draft Model|guesses 5
w d 5.1,-0.5 package weights: 140 GB
a b 3.9,-0.6 purple trendingUp Autoscaler|cache + queue
links u>r r>p p>d t>k d>k
1 +u +d
link u>d
d = Fixed Batch|waits for the longest
d #r 60% empty
u = one short, one long
u>d slow 2
2 +q +s
cut u>d
link u>q q>s s>d
u = chats
s #g one ends, one enters
d = Full Batch|0% empty
u>q>s req 2.4
s>d res 2.4
3
q = 16k prompt in parts
s = Mixer|512 tokens a step
d #g others stay smooth
u>q>s heavy 2
s>d res 3
4 +k
k = one large space each
k #r 60% not used
d #r "full" too early
q n6
s>d slow 1
d>k mine 1
5 +t
link s>t
k = KV pages
t #g pages can be anywhere
k #g under 4% lost
s>d res 2
s>t mine 1.4
t>k mine 2
6 +x
link x>t
x #g system prompt: once
x #g first word: −70%
u>q>s req 2
x>t mine 2
t>k mine 2
s>d res 2
7 +w
link w>d
w = INT4: 38 GB
w #g fits one GPU
d #g faster
w>d mine 2
s>d res 2.4
8 +f
link f>d
f #g cheap guesses
d = Large Model|checks 5 at once
d #g 1.5–3 times faster
f>d heavy 2
s>d res 2
9 -f
d = GPU 0 + 1|one layer, split
k #a inside a server: split
w = copies on other servers
w #g across servers: copies
s>d res 2
w>d mine 1
d>k mine 2
10 -q -s +r +p
cut s>d s>t
link u>r r>p
p #a much math
d := Decode GPUs|write tokens
d #g no stops
p>d ~ KV by RDMA
u>r>p req 2
p>d heavy 1.6
d>k mine 1.6
11 +a
link a>d
a #g not the CPU
d = Decode GPUs|3 → 5
u>r>p req 3
p>d mine 2
a>d res 1
12 +f
d := Decode GPUs|write tokens
w := small weights
x #g shared
t #g pages
f #g guesses
a #g scales
u>r>p req 2
p>d mine 1.6
x>t mine 1
f>d heavy 1
d>k mine 1
`,
};
