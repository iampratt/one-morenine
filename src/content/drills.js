import { formatNumber as r, tr as f } from '../lib/i18n.js';
import { rand } from '../views/env.js';

var j = (e2) => e2[Math.floor(rand() * e2.length)];
var M = (e2) => r(e2 >= 100 ? Math.round(e2) : e2 >= 10 ? Math.round(e2 * 10) / 10 : Math.round(e2 * 100) / 100);
var N = (e2) => {
  let t2 = 10 ** (Math.floor(Math.log10(e2)) - 1);
  return M(Math.round(e2 / t2) * t2);
};
var Ee = (e2) => e2 >= 1e6 ? f(`{n} million`, { n: M(e2 / 1e6) }) : r(e2);
var De = (e2) => e2 >= 1e3 ? f(`{n} billion`, { n: M(e2 / 1e3) }) : f(`{n}M`, { n: M(e2) });
var Oe = (e2) => e2 < 1 ? f(`{n} KB`, { n: r(e2 * 1e3) }) : f(`{n} MB`, { n: r(e2) });
var ke = [() => {
  let e2 = j([2, 5, 10, 20, 50]), t2 = j([10, 20, 40, 50]), n2 = e2 * t2, r2 = n2 * 1e6 / 86400;
  return { text: f(`Your app has <b>{users} million</b> daily users, and each makes about <b>{each}</b> requests a day. How many requests per second is that, on average?`, { users: e2, each: t2 }), unit: f(`requests / second`), answer: r2, working: [f(`{users}M users × {each} = {total} requests a day`, { users: e2, each: t2, total: De(n2) }), f(`one day = 86,400 s, call it 100,000`), f(`{total} ÷ 86,400 ≈ {n} / s`, { total: De(n2), n: N(r2) })] };
}, () => {
  let e2 = j([800, 1500, 2300, 4e3]), t2 = j([500, 1e3, 2e3]), n2 = e2 * 3, i2 = Math.ceil(n2 / t2 * 1.3);
  return { text: f(`Traffic averages <b>{avg}</b> requests a second, and evenings run about <b>3×</b> the average. A load test shows one server handles <b>{per}</b> requests a second. How many servers do you run, with about 30% to spare?`, { avg: r(e2), per: r(t2) }), unit: f(`servers`), answer: i2, working: [f(`peak ≈ {avg} × 3 = {peak} / s`, { avg: r(e2), peak: r(n2) }), f(`{peak} ÷ {per} = {n} servers`, { peak: r(n2), per: r(t2), n: M(n2 / t2) }), f(`+ 30% headroom ≈ {n} servers`, { n: r(i2) })] };
}, () => {
  let e2 = j([2e5, 5e5, 1e6, 2e6]), t2 = j([0.5, 2, 5]), n2 = e2 * t2 / 1e3, r2 = n2 * 365 / 1e3;
  return { text: f(`People upload <b>{uploads}</b> photos a day, about <b>{size}</b> each. How much storage does one year of photos need, before any copies?`, { uploads: Ee(e2), size: Oe(t2) }), unit: f(`TB`), answer: r2, working: [f(`{uploads} × {size} = {gb} GB a day`, { uploads: Ee(e2), size: Oe(t2), gb: M(n2) }), f(`× 365 days ≈ {n} TB a year`, { n: N(r2) })], note: f(`Data is usually kept three times, so a dead disk loses nothing: plan for triple that.`) };
}, () => {
  let e2 = j([1, 5, 10]), t2 = j([20, 50, 100]), n2 = j([100, 200, 500]), r2 = e2 * t2 * n2 / 1e3, i2 = r2 * 1e6 / 86400;
  return { text: f(`<b>{users} million</b> users each look at <b>{views}</b> photos a day, served as <b>{kb} KB</b> thumbnails. How many megabytes leave your servers each second, on average?`, { users: e2, views: t2, kb: n2 }), unit: f(`MB / second`), answer: i2, working: [f(`{users}M × {views} × {kb} KB = {tb} TB a day`, { users: e2, views: t2, kb: n2, tb: M(r2) }), f(`{tb} TB ÷ 86,400 s ≈ {n} MB / s`, { tb: M(r2), n: N(i2) })], note: i2 * 8 >= 1e3 ? f(`That is about {n} Gbit/s on average, more at peak: a job for a CDN, not for your web servers.`, { n: N(i2 * 8 / 1e3) }) : f(`That is about {n} Mbit/s on average, more at peak.`, { n: N(i2 * 8) }) };
}, () => {
  let e2 = j([5, 10, 50, 200]), t2 = j([1, 2, 4]), n2 = e2 * t2;
  return { text: f(`You want to keep all <b>{n} million</b> user profiles in a cache, at about <b>{kb} KB</b> each. How many gigabytes of memory is that?`, { n: e2, kb: t2 }), unit: f(`GB`), answer: n2, working: [f(`1 KB × 1 million = 1 GB`), f(`{n}M × {kb} KB = {gb} GB`, { n: e2, kb: t2, gb: M(n2) })], note: n2 <= 48 ? f(`It fits in the memory of one 64 GB cache server, with a second for redundancy.`) : f(`Too much for one 64 GB cache server: about {n} of them, sharing the keys.`, { n: Math.ceil(n2 / 48) }) };
}];
var F = (e2) => e2[Math.floor(rand() * e2.length)];
var I = (e2) => r(Math.round(e2 * 100) / 100);
var L = 1.25;
var Ue = [() => {
  let e2 = F([200, 350, 500, 800]), t2 = F([0.05, 0.12, 0.2, 0.5]);
  return { text: f(`A service handles <b>{rps}</b> requests a second, and each takes <b>{sec} s</b>. How many requests are in flight at any moment?`, { rps: r(e2), sec: r(t2) }), unit: f(`in flight`), answer: e2 * t2, within: L, working: [f(`in flight = throughput × latency`), f(`{rps} / s × {sec} s = {n}`, { rps: r(e2), sec: r(t2), n: I(e2 * t2) })], note: f(`Each one holds a thread or a connection: this is the smallest your pools can be.`) };
}, () => {
  let e2 = F([500, 1e3, 2e3]), t2 = e2 * F([3, 6, 12]), n2 = Math.ceil(t2 / (e2 * 0.65));
  return { text: f(`One server can handle <b>{per}</b> requests a second flat out. The peak is <b>{peak}</b> a second. How many servers keep each one about <b>65% busy</b> at peak?`, { per: r(e2), peak: r(t2) }), unit: f(`servers`), answer: n2, within: L, working: [f(`at 65% busy, one server takes {n} / s`, { n: I(e2 * 0.65) }), f(`{peak} ÷ {each} = {n}`, { peak: r(t2), each: I(e2 * 0.65), n: I(t2 / (e2 * 0.65)) }), f(`round up: {n} servers`, { n: r(n2) })], note: f(`The spare third is what absorbs bursts. Close to 100% busy, latency explodes.`) };
}, () => {
  let e2 = F([10, 30, 50, 100]), t2 = 0.99 ** e2;
  return { text: f(`A page makes <b>{calls}</b> requests, and each one is slow <b>1%</b> of the time. What percentage of page loads hit at least one slow request?`, { calls: e2 }), unit: f(`% of page loads`), answer: (1 - t2) * 100, within: L, working: [f(`all {calls} fast: 0.99 × 0.99 × … = 0.99^{calls} ≈ {p}`, { calls: e2, p: I(t2) }), f(`at least one slow: 1 − {p} ≈ {n}%`, { p: I(t2), n: I((1 - t2) * 100) })], note: f(`A rare tail on one request becomes a common one for the page.`) };
}, () => {
  let e2 = F([70, 80, 90, 95]), t2 = (e2 * 1 + (100 - e2) * 20) / 100;
  return { text: f(`A cache hit takes <b>1 ms</b> and a database read <b>20 ms</b>. With a hit rate of <b>{hit}%</b>, what is the average read time?`, { hit: e2 }), unit: f(`ms`), answer: t2, within: L, working: [f(`hits: {hit}% × 1 ms = {n} ms`, { hit: e2, n: I(e2 / 100) }), f(`misses: {miss}% × 20 ms = {n} ms`, { miss: 100 - e2, n: I((100 - e2) / 5) }), f(`average ≈ {n} ms`, { n: I(t2) })], note: f(`Nearly all of it comes from the misses: that is why a few points of hit rate matter so much.`) };
}, () => {
  let e2 = F([1e3, 4e3, 6e3, 12e3]);
  return { text: f(`Light in fibre covers about <b>200 km</b> per millisecond. Your server is <b>{km} km</b> from the user. What is the shortest possible round trip?`, { km: r(e2) }), unit: f(`ms`), answer: e2 / 100, within: L, working: [f(`there and back: {km} km`, { km: r(e2 * 2) }), f(`{km} km ÷ 200 km per ms = {n} ms`, { km: r(e2 * 2), n: I(e2 / 100) })], note: f(`Real routes are longer than a straight line, so expect more. And a page load needs several round trips.`) };
}];
var V = (e2) => e2[Math.floor(rand() * e2.length)];
var H = (e2, t2 = 2) => r(Math.round(e2 * 10 ** t2) / 10 ** t2, { maximumFractionDigits: t2 });
var U = 1.25;
var _t = 43200;
var vt = 8760;
var yt = [() => {
  let e2 = V([99, 99.5, 99.9, 99.95]), t2 = _t * (100 - e2) / 100;
  return { text: f(`A service promises <b>{a}%</b> availability. How many minutes may it be down in a 30-day month?`, { a: r(e2) }), unit: f(`minutes`), answer: t2, within: U, working: [f(`30 days = 43,200 minutes`), f(`it may be down {p}% of them`, { p: H(100 - e2) }), f(`43,200 × {f} = {n} minutes`, { f: H((100 - e2) / 100, 4), n: H(t2, 1) })], note: f(`Each extra nine cuts the allowance by ten.`) };
}, () => {
  let e2 = V([3, 4, 5]), t2 = 0.999 ** e2, n2 = vt * (1 - t2);
  return { text: f(`A request needs <b>{parts}</b> components in a row, and each is up <b>99.9%</b> of the time. About how many hours a year is the whole chain down?`, { parts: e2 }), unit: f(`hours a year`), answer: n2, within: U, working: [f(`in a chain, availabilities multiply: 0.999^{parts} ≈ {up}`, { parts: e2, up: H(t2, 4) }), f(`down {p}% of the time`, { p: H((1 - t2) * 100) }), f(`8,760 hours × {f} ≈ {n} hours`, { f: H(1 - t2, 4), n: H(n2, 1) })], note: f(`One 99.9% part alone is down 8.8 hours a year. Every part you put in the path adds its own.`) };
}, () => {
  let e2 = V([95, 98, 99]), t2 = (100 - e2) / 100, n2 = vt * t2 * t2;
  return { text: f(`Two copies run side by side, and each is up <b>{a}%</b> of the time. If they fail independently, how many hours a year are both down at once?`, { a: e2 }), unit: f(`hours a year`), answer: n2, within: U, working: [f(`one copy is down {p}% of the time`, { p: H(t2 * 100) }), f(`both at once: {d} × {d} = {dd}`, { d: H(t2, 2), dd: H(t2 * t2, 4) }), f(`8,760 hours × {f} ≈ {n} hours`, { f: H(t2 * t2, 4), n: H(n2, 1) })], note: f(`One copy alone would be down {n} hours a year. Real pairs do worse than the sum says: failover takes time, and copies share a building, a network and your code.`, { n: H(vt * t2, 0) }) };
}, () => {
  let e2 = V([2, 5, 10, 40]), t2 = V([99.9, 99.95, 99.5]), n2 = e2 * 1e6 * (100 - t2) / 100;
  return { text: f(`Checkout handles <b>{n} million</b> requests a month, and its SLO says <b>{slo}%</b> must succeed. How many may fail before the error budget is gone?`, { n: e2, slo: r(t2) }), unit: f(`requests`), answer: n2, within: U, working: [f(`the budget is {p}% of requests`, { p: H(100 - t2) }), f(`{total} × {f} = {n}`, { total: r(e2 * 1e6), f: H((100 - t2) / 100, 4), n: H(n2, 0) })], note: f(`While the budget lasts, ship features. When it is gone, reliability comes first.`) };
}, () => {
  let e2 = V([10, 15, 20, 30]), t2 = e2 / 43.2 * 100;
  return { text: f(`Your SLO is <b>99.9%</b> over 30 days. One incident took the service down for <b>{mins} minutes</b>. What percentage of the month’s error budget did it use?`, { mins: e2 }), unit: f(`% of the budget`), answer: t2, within: U, working: [f(`99.9% of 43,200 minutes leaves 43.2 minutes of budget`), f(`{mins} ÷ 43.2 ≈ {n}%`, { mins: e2, n: H(t2, 0) })], note: f(`A single one-minute failover uses about 2% of it. That is why detecting and switching quickly matters.`) };
}];
const pick = (list) => list[Math.floor(rand() * list.length)];
const fmtNum = (n, decimals = 2) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals }).format(
    Math.round(n * 10 ** decimals) / 10 ** decimals,
  );
const fmtSig = (n) => {
  if (n === 0) return '0';
  const mag = 10 ** (Math.floor(Math.log10(Math.abs(n))) - 1);
  return fmtNum(Math.round(n / mag) * mag);
};

const aiMathSums = [
  () => {
    const layers = pick([32, 64, 80]);
    const kvHeads = 8;
    const headDim = 128;
    const bytes = 2; // FP16
    const ctxK = pick([8, 16, 32]);
    const streams = pick([1, 4, 8]);
    const perTokBytes = 2 * layers * kvHeads * headDim * bytes;
    const perTokKB = perTokBytes / 1024;
    const answer = (perTokBytes * ctxK * 1024 * streams) / (1024 ** 3);
    return {
      text: `An FP16 model has <b>${layers} layers</b>, <b>${kvHeads} GQA KV heads</b>, and <b>head_dim = ${headDim}</b>. How much KV cache VRAM do <b>${streams} concurrent stream${streams === 1 ? '' : 's'}</b> at <b>${ctxK}k tokens</b> need?`,
      unit: 'GiB',
      answer,
      within: 1.25,
      working: [
        `per token = 2 (K & V) × ${layers} × ${kvHeads} × ${headDim} × 2 B = ${fmtNum(perTokKB, 0)} KiB`,
        `per stream = ${fmtNum(perTokKB, 0)} KiB × ${ctxK * 1024} tokens ≈ ${fmtNum(answer / streams, 2)} GiB`,
        `× ${streams} stream${streams === 1 ? '' : 's'} ≈ ${fmtNum(answer, 2)} GiB`,
      ],
      note: 'KV cache scales linearly with batch size and context length — which is why GQA and PagedAttention matter so much.',
    };
  },
  () => {
    const gpu = pick([
      { name: 'H100 (3,350 GB/s)', bw: 3350 },
      { name: 'A100 (2,000 GB/s)', bw: 2000 },
    ]);
    const weights = pick([14, 35, 70, 140]);
    const answer = gpu.bw / weights;
    return {
      text: `Your GPU is an <b>${gpu.name}</b> running single-user decode of a model whose weights occupy <b>${weights} GB</b> in VRAM. What is the hard roofline speed cap?`,
      unit: 'tokens / second',
      answer,
      within: 1.25,
      working: [
        'decode is memory-bandwidth bound: each token reads the weights once',
        `${fmtNum(gpu.bw, 0)} GB/s ÷ ${weights} GB ≈ ${fmtSig(answer)} tok/s`,
      ],
      note: 'Quantizing FP16 → INT8 halves weight bytes and roughly doubles single-stream speed; batching amortizes the read across many users.',
    };
  },
  () => {
    const inTok = pick([500, 1000, 2000]);
    const outTok = pick([200, 500, 1000]);
    const inPrice = pick([1, 3, 5]);
    const outPrice = pick([5, 10, 15]);
    const inCost = inTok * inPrice;
    const outCost = outTok * outPrice;
    const answer = inCost + outCost;
    return {
      text: `A feature handles <b>1 million requests</b>, averaging <b>${fmtNum(inTok, 0)} input tokens</b> ($${inPrice} / 1M) and <b>${fmtNum(outTok, 0)} output tokens</b> ($${outPrice} / 1M). What is the total token bill?`,
      unit: '$ / 1M requests',
      answer,
      within: 1.25,
      working: [
        `input: 1M × ${fmtNum(inTok, 0)} = ${fmtNum(inTok, 0)}M tokens × $${inPrice} = $${fmtNum(inCost, 0)}`,
        `output: 1M × ${fmtNum(outTok, 0)} = ${fmtNum(outTok, 0)}M tokens × $${outPrice} = $${fmtNum(outCost, 0)}`,
        `total = $${fmtNum(answer, 0)}`,
      ],
      note: 'Output tokens usually cost 3–5× more than input tokens — capping verbosity often beats shaving prompt words.',
    };
  },
  () => {
    const pPct = pick([80, 85, 90, 95]);
    const k = pick([3, 5, 8]);
    const p = pPct / 100;
    const answer = p ** k * 100;
    return {
      text: `An agent succeeds on a single attempt <b>${pPct}%</b> of the time. What is its <b>pass^${k}</b> reliability (all <b>${k}</b> independent runs succeed)?`,
      unit: '% reliability',
      answer,
      within: 1.25,
      working: [
        `pass^${k} = (${fmtNum(p, 2)})^${k} ≈ ${fmtNum(p ** k, 3)}`,
        `as a percentage ≈ ${fmtNum(answer, 1)}%`,
      ],
      note: 'pass@k climbs toward 100% with retries, while pass^k decays fast — multi-step agents compound error rates quickly.',
    };
  },
  () => {
    const docs = pick([2000, 5000, 10000, 20000]);
    const tokPerDoc = pick([2000, 4000, 6000]);
    const cfg = pick([
      { size: 500, overlap: 100 },
      { size: 1000, overlap: 200 },
    ]);
    const stride = cfg.size - cfg.overlap;
    const perDoc = Math.ceil(tokPerDoc / stride);
    const answer = docs * perDoc;
    return {
      text: `You index <b>${fmtNum(docs, 0)} docs</b> (~<b>${fmtNum(tokPerDoc, 0)} tokens</b> each) with <b>${cfg.size}-token chunks</b> and <b>${cfg.overlap}-token overlap</b>. Roughly how many chunks enter your vector index?`,
      unit: 'chunks',
      answer,
      within: 1.25,
      working: [
        `stride = ${cfg.size} − ${cfg.overlap} = ${stride} tokens per step`,
        `chunks per doc ≈ ${fmtNum(tokPerDoc, 0)} ÷ ${stride} ≈ ${perDoc}`,
        `${fmtNum(docs, 0)} docs × ${perDoc} = ${fmtNum(answer, 0)} chunks`,
      ],
      note: 'At 1,536 FP32 dims (~6 KB each), 100k vectors take ~600 MB raw — plus HNSW graph overhead.',
    };
  },
];
var ROUNDS = { 'ai-math': () => aiMathSums.map((fn) => fn()), 'napkin': () => ke.map((e2) => e2()), 'latency-math': () => Ue.map((e2) => e2()), 'nines': () => yt.map((e2) => e2()) };
export { ROUNDS as rounds, N as roundNumber };
