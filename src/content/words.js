// Short meanings of hard words. Each line: word, other forms = meaning. Words with more than one meaning in the course are not here.
// A word that starts with two capital letters must have the same capitals in the text.
const TEXT = `
idempotent, idempotency = Safe to repeat: two equal requests have the same effect as one.
latency = The time from a request to its response.
throughput = How much work a system completes in one second.
p99 = 99 of 100 requests are faster than this time. It shows the slow cases that an average hides.
p95 = 95 of 100 requests are faster than this time.
tail latency = The time of the slowest few requests, for example the slowest 1 in 100.
quorum = The number of copies that must agree before a read or a write counts. Usually more than half.
shard = One part of the data, on its own server. Together, the shards hold all the data.
sharding = To split the data across servers, so that each server holds one part.
replica = A copy of a server or a database.
replication = To keep copies of the same data on more than one machine.
failover = The change to a standby copy when the main one stops.
eventual consistency = Copies can differ for a short time, but become equal when the writes stop.
CAP = When the network splits, a data system must choose: correct answers (consistency) or an answer each time (availability).
ACID = Four promises of a database transaction: all or nothing, valid data, no mix with other transactions, and no loss after commit.
WAL, write-ahead log = A log on disk that gets each change first. After a crash, the database repeats the log.
B-tree = A sorted tree on disk. A database uses it to find a row with only a few reads.
TTL = Time to live: how long a copy or a record stays valid.
CDN = Servers in many cities that keep copies of files near the users.
DNS = The system that changes a name, for example example.com, into an IP address.
TLS = The protocol that encrypts a connection and proves the identity of the server. HTTPS uses it.
mTLS = TLS where both sides show a certificate, not only the server.
TCP = A network protocol that delivers all bytes, in order. It sends lost packets again.
UDP = A network protocol that sends packets with no promise of delivery or order. It has less delay.
QUIC = A protocol on top of UDP with encryption and separate streams. HTTP/3 uses it.
HTTP/2 = A version of HTTP that sends many requests at the same time on one connection.
WebSocket = A connection that stays open, so the server and the browser can both send at any time.
SSE, server-sent events = One open HTTP response on which the server sends events to the browser.
long polling = The server holds a request open until it has news, then the client asks again.
webhook = An HTTP request that another system sends to you when something happens.
mutex = A lock that only one thread can hold at a time.
deadlock = Two workers wait for each other, and neither can continue.
race condition = The result depends on which of two operations is first.
syscall, system call = A request from a program to the operating system, for example to read a file.
container = A process with its own files and limits. It shares the kernel of the host.
pod = The smallest unit that Kubernetes runs: one or more containers on one machine.
Kubernetes = A system that runs containers on many machines and starts them again when they stop.
cgroup = A Linux feature that limits the CPU and memory of a group of processes.
VPC = A private network in the cloud, separate from other customers.
subnet = One range of addresses in a network.
NAT = Changes private addresses to a public one, so that private machines can reach the internet.
load balancer = Divides the requests between servers, and does not use servers that fail.
API gateway = One entrance for all API requests. It can check identity and limits, then sends each request on.
rate limit, rate limiting = The most requests that one client can send in a period.
token bucket = A limiter: each request takes a token, and tokens come back at a fixed speed. Short bursts are possible.
circuit breaker = Stops the calls to a service that fails, and tries again after a pause.
backpressure = A slow receiver tells the sender to slow down.
backoff = To wait longer before each new try.
jitter = A random part in the wait time, so that clients do not all try at the same moment.
dead-letter queue, DLQ = A separate queue for messages that failed too many times.
saga = A long operation in steps. When one step fails, other steps undo the earlier ones.
outbox = A table for messages, written in the same transaction as the data. A worker sends them later, so none is lost.
CDC, change data capture = To read each change of a database from its log and send it to other systems.
Parquet = A file format that keeps each column together. A query reads only the columns that it needs.
embedding = A list of numbers for the meaning of a text or a picture. Similar meanings have near numbers.
RAG = Search for related documents first, then give them to the model with the question.
LLM = Large language model: it predicts the next piece of text.
context window = The most text that a model can use at one time.
hallucination = An answer of a model that sounds right but is not true.
fine-tuning = More training of a finished model with your own examples.
LoRA = Fine-tuning that changes only a small set of added weights. It needs much less memory.
quantization = To store the model numbers with fewer bits. This saves memory and loses a little quality.
KV cache = Saved results of the earlier tokens, so that the model does not calculate them again.
MCP = Model Context Protocol: a standard way to give tools and data to an AI model.
prompt injection = Text in the input that tries to give the model other instructions.
reranker = A second model that sorts the search results again, with more care.
JWT = A signed token with facts about the user. A server can check it without a database.
OAuth = A standard way to let one app use your data in another app, without your password.
OIDC = A layer on OAuth that tells an app who the user is.
SAML = An older XML standard for company login.
SCIM = A standard to create and remove user accounts in other apps automatically.
SSO = Single sign-on: one login for many apps.
PKCE = Extra protection for the OAuth login, so that a stolen code has no use.
CSRF = An attack where another site makes your browser send a request with your cookies.
CORS = Browser rules about which other sites can read a response.
SSRF = An attack that makes your server call an address that the attacker chooses.
RBAC = Permissions through roles, for example admin or reader.
SLO = The target for a service, for example 99.9% of requests succeed in 30 days.
SLA = A promise to customers about the service, usually with money back when it fails.
SLI = The measured number that you compare with the target (SLO).
error budget = How much failure the target allows. When it is used up, the team stops risky changes.
canary = A new version for a small part of the users first. When it is good, all users get it.
blue-green = Two equal environments. The new version starts in one, then all traffic moves to it.
feature flag = A switch that turns a feature on or off without a new release.
rollback, roll back = To undo a change and return to the earlier state.
observability = How well you can understand a system from its logs, metrics and traces.
cardinality = The number of different values, for example of a label or a column.
Bloom filter = A small structure that answers "not here" with certainty, or "maybe here".
consistent hashing = A way to place keys on servers so that a new server moves only a few keys.
Raft = A method for servers to choose a leader and agree on one order of changes.
split brain = Two servers both think that they are the leader, and both accept writes.
gossip = Each server tells a few others what it knows, until all know it.
CRDT = A data type that merges changes from many users with no conflict.
MVCC = The database keeps old versions of a row, so readers and writers do not block each other.
two-phase commit = All databases first say "ready", then all commit. If the coordinator stops, they wait.
stateless = The server keeps nothing between requests, so any server can answer.
sticky session = The load balancer sends one user to the same server each time.
cold start = The extra time when a function or a server starts from zero.
serverless = The cloud runs your code only when a request comes. You do not manage servers.
monolith = One application that contains all features.
microservice = A small service with its own release and usually its own data.
pub/sub = Senders publish a message to a topic, and each subscriber gets a copy.
consumer group = Workers that share the messages of a topic. Each message goes to one of them.
hot key = One key that gets much more traffic than the others.
thundering herd = Many clients try at the same moment, and the system gets too much load.
stampede = Many requests miss the cache at the same time, and all go to the database.
N+1 = One query for a list, then one more query for each item in it.
ORM = A library that changes objects in code to database rows, and back.
connection pool = Open database connections that requests share, because a new one is slow.
geohash = A short text code for an area on the map. Near places usually start with the same letters.
quadtree = A tree that divides a map into four parts again and again, where there are many points.
SPOF, single point of failure = One part that stops the full system when it fails.
blast radius = How much breaks when one thing fails.
RPO = The most data, in time, that you can lose in a disaster.
RTO = The most time that recovery can take after a disaster.
multi-tenant = Many customers share one system, but each sees only its own data.
PII = Data that can identify a person, for example a name or an email.
GDPR = The privacy law of the European Union.
HMAC = A signature from a shared secret. It proves who sent a message and that nobody changed it.
nonce = A value that is used only one time.
PSP = Payment service provider: the company that talks to banks and cards for you.
invariant = A rule that must always be true, for example "the balance is never below zero".
GraphQL = An API where the client writes which fields it wants.
gRPC = A fast way to call functions on another server, with binary messages.
Protobuf = A compact binary message format with a fixed schema.
garbage collection = The runtime finds memory that nobody uses, and frees it.
page fault = The program uses a memory page that is not in RAM, so the system must load it.
virtual memory = Each process sees its own address space. The system connects it to real RAM.
event loop = One thread that takes ready tasks from a queue, one after the other.
IOPS = How many read or write operations a disk does in one second.
fsync = An order to the system to put the data really on the disk.
availability zone = One or more data centers with their own power. A region has several.
at-least-once = Each message arrives, but it can arrive more than one time.
exactly-once = Each message has an effect one time only. Usually this is delivery with repeats, plus a check.
Kafka = A log for messages on many servers. Consumers can read old messages again.
fencing token = A number that grows with each lock. The storage refuses a writer with an old number.
heartbeat = A small regular message that says "I am alive".
tombstone = A mark that says "this record is deleted". The real removal comes later.
compaction = To merge files and drop old versions of the data.
memtable = The newest writes, sorted in memory, before they go to a file.
SSTable = A sorted file on disk that never changes.
inverted index = A list for each word with the documents that contain it.
HNSW = A graph that finds near vectors fast, with a small error.
`;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
export const WORDS = TEXT.trim().split('\n').map((line) => { const [names, meaning] = line.split(/ = (.+)/); return { names: names.split(', '), meaning }; });
const meanings = new Map(WORDS.flatMap(({ names, meaning }) => names.map((n) => [n.toLowerCase(), { key: names[0], name: n, meaning }])));
if (meanings.size !== WORDS.flatMap((w) => w.names).length) throw new Error('words.js has the same word two times');
const find = new RegExp(`(?<![\\w/-])(${[...meanings.values()].map((m) => m.name).sort((a, b) => b.length - a.length).map(escape).join('|')})(?:s|es)?(?![\\w-]|/\\w)`, 'gi');
const lookup = (word) => { const m = meanings.get(word.toLowerCase()); return m && (!/^\w?[A-Z]{2}/.test(m.name) || word === m.name) ? m : null; };
const quote = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const SKIP = /^(a|button|code|pre|svg|h\d|th)$/;

// In these lessons, a word has another meaning (in TCP, RTO is the retransmission timeout).
const OTHER = { 'net-tcp-udp': ['RTO'] };

// Returns a function that marks the first use of each hard word in one step. A word that the step explains itself (class "term") stays as it is.
export function marker(id, texts, most = 5) {
  const used = new Set(OTHER[id]);
  for (const t of texts) for (const [, term] of t.matchAll(/<span class="term">([\s\S]*?)<\/span>/g)) for (const [, w] of term.matchAll(find)) used.add(lookup(w)?.key);
  let left = most;
  return (html) => {
    const open = [];
    return html.split(/(<[^>]+>)/).map((part) => {
      if (part[0] === '<') {
        const [, end, tag] = /^<(\/?)([\w-]+)/.exec(part) || [];
        if (!tag || /\/>$/.test(part) || /^(br|img|hr)$/i.test(tag)) return part;
        if (end) open.pop(); else open.push(SKIP.test(tag.toLowerCase()) || part.includes('class="term"'));
        return part;
      }
      if (open.includes(true)) return part;
      return part.replace(find, (all, word) => {
        const m = lookup(word);
        if (!m || used.has(m.key) || !left) return all;
        used.add(m.key); left--;
        return `<button type="button" class="word" title="${quote(m.meaning)}">${all}</button>`;
      });
    }).join('');
  };
}
