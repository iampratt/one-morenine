// Diagrams that grow: one system for each lesson. Each step adds, removes or changes parts and keeps the rest.
// step: add / drop = names of parts · set = changes for this step only · keep = changes that stay · flows = [route, kind, rate, tag]
// A link shows when both of its parts show.
import { block, db, device, crowd, queue, link } from './helpers.js';

const t = (text, tone = 'green') => ({ tags: [].concat(text).map((x) => ({ text: x, tone })) });
const both = { heads: 'both' };
const node = (x, name) => block(x, 6, { s: 3.4, h: 34, color: 'green', glyph: 'box', label: [`Node ${name}`, 'key + value'] });

export const STORIES = {
  'net-tcp-udp': {
    panel: { x: -3, y: -11, z: 0, dx: -120, dy: -210 },
    parts: {
      c: device(-14, 0, { label: 'client' }),
      r: block(-3, 0, { color: 'orange', glyph: 'route', label: ['Router', '30 ms RTT'] }),
      s: block(9, 0, { color: 'blue', glyph: 'server', label: ['TCP Server', 'ordered bytes'] }),
      u: block(4, 13, { color: 'green', glyph: 'video', label: ['UDP Media', 'best effort'] }),
      d: block(5, -12, { color: 'yellow', glyph: 'globe', label: ['DNS', 'port 53'] }),
      q: queue(17, 0, 3, [1, 0], { label: 'out-of-order buffer' }),
      a: block(19, 10, { color: 'green', glyph: 'code', label: ['App', 'read()'] }),
      rq: queue(-3, 7, 5, [0, 1], { label: 'router queue', color: '#e5534b' }),
      b: block(-16, 15, { color: 'yellow', glyph: 'video', label: ['4K Upload', 'bulk TCP'] }),
      x: crowd(-19, -13, 13, 19, 9, 'spoofed SYN flood'),
      h3: block(5, -12, { color: 'yellow', glyph: 'zap', label: ['QUIC / H3', 'reliable UDP'] }),
    },
    links: {
      cr: link('c', 'r', null, both), rs: link('r', 's', null, both), ru: link('r', 'u'), rd: link('r', 'd', null, both),
      sq: link('s', 'q'), qa: link('q', 'a'), rrq: link('r', 'rq', null, both), br: link('b', 'r'), xr: link('x', 'r'), rh: link('r', 'h3', null, both),
    },
    steps: [
      { add: 'c r s', set: { c: t('seq=1000', 'amber'), s: t('ESTABLISHED'), cr: { label: 'SYN / ACK' }, rs: { label: 'SYN-ACK' } }, flows: [['cr rs', 'ping', 1.4, 'SYN', 1]] },
      { add: 'u d', set: { u: t('drops stale frames', 'amber'), ru: { label: 'audio / video' }, rd: { label: '1-packet query' } }, flows: [['cr ru', 'req', 3], ['cr rd', 'req', 1, null, 1]] },
      { drop: 'd', set: { s: t('20–60 B header', 'amber'), u: t('8 B header') }, flows: [['cr rs', 'res', 1.6, null, 1], ['cr ru', 'req', 3]] },
      { drop: 'u', add: 'q', set: { c: t('resend #2', 'amber'), r: { heat: 0.75, glyph: 'alert', label: ['Lossy Hop', 'drops #2'], ...t('1% loss', 'red') }, s: { label: ['TCP Server', 'holds #3, #4'], ...t('app stalled', 'red') }, cr: { label: '#1..#4', fail: 0.25 }, rs: { label: '3× dup ACK #2' } }, flows: [['cr rs', 'slow', 2.2, 'ACK', 1], ['cr', 'poison', 0.9, 'DROP']] },
      { add: 'a', keep: { q: { label: 'receive buffer' } }, set: { c: t('in-flight: 8'), q: { n: 5 }, s: t('rwnd = 64 KB'), cr: { label: 'sliding window' }, rs: { label: 'ACK + rwnd' } }, flows: [['cr rs', 'res', 3.6, null, 1], ['sq qa', 'res', 2]] },
      { set: { c: t('window scale = 7'), r: { label: ['Ocean Link', '100 ms RTT'] }, s: t('rwnd = 2 MB'), q: { n: 5 }, cr: { label: '1.25 MB in flight' } }, flows: [['cr rs', 'res', 6, null, 1], ['sq qa', 'res', 3]] },
      { drop: 'q a', add: 'rq', set: { c: t('CUBIC: cwnd × 0.7', 'amber'), r: { heat: 0.7, label: ['Bottleneck', 'queue is full'], ...t('packet drop', 'red') }, cr: { label: 'ramp → drop', fail: 0.2 } }, flows: [['cr rs', 'res', 5, null, 1], ['cr', 'poison', 0.8, 'DROP']] },
      { set: { c: t('BBR: paced'), r: { label: ['Bottleneck', 'min RTT'], ...t('no drop') }, rq: { n: 1, color: '#9fd28f' }, cr: { label: 'paced rate' } }, flows: [['cr rs', 'res', 3.4, null, 1]] },
      { add: 'b', set: { c: { label: 'SSH / game', ...t('waits 440 ms', 'red') }, r: { heat: 0.8, label: ['Home Router', '+440 ms lag'] }, rq: { n: 7, label: 'bloated 50 MB buffer' }, br: { label: 'fills the buffer' } }, flows: [['br rs', 'heavy', 4], ['cr rs', 'slow', 0.6, null, 1]] },
      { drop: 'b rq', set: { c: { label: 'active closer', ...t('TIME_WAIT 60 s', 'amber') }, s: { label: ['TCP Server', 'CLOSED'], ...t('port is free') }, cr: { label: 'FIN / ACK, 2 times' } }, flows: [['cr rs', 'ping', 1.2, 'FIN', 1]] },
      { add: 'x', set: { c: { label: 'real client' }, r: { color: 'green', glyph: 'shield', label: ['SYN Cookie', 'stateless hash'], ...t('0 RAM for each SYN') }, s: t('100% healthy'), xr: { label: 'fake SYN' }, cr: { label: 'valid ACK' } }, flows: [['xr', 'poison', 4], ['cr rs', 'res', 1.6, null, 1]] },
      { drop: 'x', add: 'u h3', set: { s: { label: ['TCP', 'SQL · payments · SSH'], ...t('exact order') }, u: { label: ['UDP', 'DNS · WebRTC'], ...t('no handshake') }, h3: t('best of both', 'violet') }, flows: [['cr rs', 'res', 1.6, null, 1], ['cr ru', 'req', 2.6], ['cr rh', 'req', 1.6, null, 1]] },
    ],
  },

  'rag-hybrid-rerank': {
    panel: { x: 12, y: -9, z: 0, dx: -60, dy: -210 },
    parts: {
      u: device(-17, 0, { label: 'user' }),
      g: block(-7, 0, { color: 'yellow', glyph: 'message', label: ['Rewriter', 'clear question'] }),
      v: db(3, -7, { glyph: 'layers', label: 'vector index' }),
      b: db(1, 9, { glyph: 'search', label: 'BM25 index' }),
      f: block(14, -2, { color: 'blue', glyph: 'merge', label: ['RRF Fusion', 'top 50'] }),
      k: block(16, 8, { color: 'orange', glyph: 'filter', label: ['Reranker', 'cross-encoder'] }),
      l: block(3, 19, { color: 'yellow', glyph: 'sparkles', label: ['LLM', 'writes answer'] }),
      c: block(-14, 11, { color: 'green', glyph: 'zap', label: ['Semantic', 'Cache'] }),
      v2: db(3, -17, { glyph: 'layers', label: 'index v2' }),
      d: db(14, -17, { glyph: 'file', label: 'documents' }),
      e: block(16, 21, { color: 'green', glyph: 'chart', label: ['CI Eval', '300 questions'] }),
      p: block(16, 20, { color: 'yellow', glyph: 'box', label: ['Context Pack', 'no duplicates'] }),
    },
    links: {
      uv: link('u', 'v'), ub: link('u', 'b'), vl: link('v', 'l'), bl: link('b', 'l'),
      ug: link('u', 'g'), gv: link('g', 'v'), gb: link('g', 'b'), vf: link('v', 'f'), bf: link('b', 'f'), fl: link('f', 'l'),
      fk: link('f', 'k', null, { label: 'top 50' }), kl: link('k', 'l', null, { label: 'best 5' }), uc: link('u', 'c', null, both),
      gn: link('g', 'v2', null, { style: 'dashed' }), dn: link('d', 'v2'), ke: link('k', 'e'), le: link('l', 'e'), kp: link('k', 'p'), pl: link('p', 'l'),
    },
    steps: [
      { add: 'u v l', set: { u: t('"ERR-4029?"', 'amber'), v: { heat: 0.6, ...t('returns ERR-4012', 'red') }, l: t('wrong document', 'red') }, flows: [['uv vl', 'poison', 2]] },
      { add: 'b', set: { u: t('"ERR-4029?"', 'amber'), b: t('exact: doc [42, 811]') }, flows: [['uv vl', 'mine', 1.4], ['ub bl', 'req', 2.4]] },
      { add: 'f', keep: { vl: null, bl: null }, set: { v: t('meaning', 'violet'), b: t('exact words', 'amber'), f: t('1 / (60 + rank)') }, flows: [['uv vf fl', 'mine', 1.8], ['ub bf fl', 'req', 1.8]] },
      { add: 'k', keep: { fl: null }, set: { k: t('reads 50, keeps 5') }, flows: [['uv vf fk', 'mine', 2], ['ub bf fk', 'req', 2], ['kl', 'res', 1]] },
      { add: 'g', keep: { uv: null, ub: null }, set: { u: t('"what about Pro?"', 'amber'), g: t('2–3 clear questions') }, flows: [['ug gv vf fk', 'mine', 1.8], ['ug gb bf fk', 'req', 1.8], ['kl', 'res', 1]] },
      { keep: { g: { color: 'green', glyph: 'shield', label: ['Rewrite +', 'ACL Filter'] } }, set: { u: t('role = intern', 'amber'), g: t('filter before search'), v: t('executive files cut'), b: t('executive files cut') }, flows: [['ug gv vf fk', 'mine', 1.6], ['ug gb bf fk', 'req', 1.6], ['kl', 'res', 1]] },
      { set: { k: t('score floor 0.4', 'amber'), l: t(['cites [1]..[5]', 'or "not in docs"']) }, flows: [['ug gv vf fk', 'mine', 1.4], ['ug gb bf fk', 'req', 1.4], ['kl', 'res', 1.4]] },
      { add: 'c', set: { c: t(['similarity > 0.96', 'key: tenant + group']) , uc: { label: 'repeat question' } }, flows: [['uc', 'res', 3.4, null, 1], ['ug gv vf fk kl', 'mine', 0.6]] },
      { add: 'v2 d', set: { v: { label: 'index v1', ...t('serves users') }, v2: t('fills in background', 'amber'), dn: { label: 'new model' }, gn: { label: 'switch after eval' } }, flows: [['dn', 'write', 3], ['ug gv vf fk kl', 'mine', 1.2]] },
      { drop: 'v2 d', add: 'e', set: { ke: { label: 'Recall@5' }, le: { label: 'faithful?' }, e: t('tests 2 layers') }, flows: [['ug gv vf fk ke', 'mine', 1.4], ['ug gb bf fk kl', 'req', 1.4], ['le', 'res', 1]] },
      { drop: 'e', add: 'p', keep: { kl: null }, set: { p: t('best at start and end') , kp: { label: 'best 5' } }, flows: [['ug gv vf fk kp', 'mine', 1.4], ['ug gb bf fk kp', 'req', 1.4], ['pl', 'res', 1.2]] },
      { set: { c: t('per ACL group'), g: t('0 leaks'), l: t('cited answer') }, flows: [['uc', 'res', 2, null, 1], ['ug gv vf fk kp pl', 'mine', 1.4], ['ug gb bf fk kp pl', 'req', 1.4]] },
    ],
  },

  'lld-lru-cache': {
    panel: { x: 22, y: -8, z: 0, dx: -110, dy: -260 },
    parts: {
      u: device(-12, -6, { label: 'caller' }),
      m: block(0, -6, { color: 'blue', glyph: 'hash', label: ['HashMap', 'key → node'] }),
      ar: block(0, 6, { color: 'orange', glyph: 'layers', label: ['Array', 'O(n) shift'] }),
      sl: block(12, 0, { color: 'orange', glyph: 'unplug', label: ['Single List', 'no prev'] }),
      h: block(-12, 6, { s: 3.2, h: 22, color: 'yellow', glyph: 'flag', label: ['HEAD', 'dummy'] }),
      A: node(-4, 'A'), B: node(4, 'B'), C: node(12, 'C'), D: node(-4, 'D'),
      z: block(20, 6, { s: 3.2, h: 22, color: 'yellow', glyph: 'flag', label: ['TAIL', 'dummy'] }),
      w: block(12, -6, { color: 'orange', glyph: 'clock', label: ['Sweeper', 'samples keys'] }),
      n: crowd(-17, -11, -23, -17, 12, '100k cold keys'),
      y: block(0, -16, { color: 'green', glyph: 'filter', label: ['TinyLFU', 'admission'] }),
      r: block(0, -16, { color: 'orange', glyph: 'split', label: ['hash(k) % 16', 'pick a shard'] }),
      s1: block(11, -16, { color: 'blue', glyph: 'lock', label: ['Shard 1', 'own lock'] }),
      s2: block(11, -6, { color: 'blue', glyph: 'lock', label: ['Shard 15', 'own lock'] }),
      o: block(12, -6, { color: 'orange', glyph: 'bell', label: ['onEvict()', 'after unlock'] }),
      q: block(12, -6, { color: 'green', glyph: 'flask', label: ['Race Tests', 'fake clock'] }),
    },
    links: {
      um: link('u', 'm', null, both), mar: link('m', 'ar'), msl: link('m', 'sl'),
      l1: link('h', 'A', null, both), l2: link('A', 'B', null, both), l3: link('B', 'C', null, both), l4: link('C', 'z', null, both),
      mA: link('m', 'A'), mB: link('m', 'B'), mC: link('m', 'C'), mD: link('m', 'D'),
      wC: link('w', 'C'), ny: link('n', 'y'), nm: link('n', 'm'), ym: link('y', 'm'), uy: link('u', 'y'), ur: link('u', 'r'), rm: link('r', 'm'), r1: link('r', 's1'), r2: link('r', 's2'),
      mo: link('m', 'o', null, { style: 'dashed' }), qm: link('q', 'm'),
    },
    steps: [
      { add: 'u m', set: { u: { label: 'get(k) / put(k, v)' }, m: { label: ['LRU Cache', 'capacity 3'], ...t('O(1) for both') } }, flows: [['um', 'req', 2.4, null, 1]] },
      { add: 'ar sl', set: { m: t('no order', 'red'), ar: { heat: 0.5, ...t('slow move', 'red') }, sl: { heat: 0.5, ...t('slow delete', 'red') } }, flows: [['um', 'req', 1.6, null, 1], ['mar', 'poison', 1.4], ['msl', 'poison', 1.4]] },
      { drop: 'ar sl', add: 'h A B C z', set: { A: t('newest'), C: t('oldest', 'amber') }, flows: [['um', 'req', 1.8, null, 1], ['mB', 'res', 1.4]] },
      { keep: { C: { x: -4 }, A: { x: 4 }, B: { x: 12 }, l1: { to: 'C' }, l2: { from: 'C', to: 'A' }, l3: { from: 'A', to: 'B' }, l4: { from: 'B', to: 'z' } }, set: { u: { label: 'get(C)' }, C: t('moved to front'), B: t('oldest', 'amber') }, flows: [['um mC', 'req', 1.8], ['l1', 'write', 1.4], ['l2', 'write', 1.4]] },
      { add: 'D', keep: { B: { x: 12, y: 15 }, mB: null, C: { x: 4 }, A: { x: 12 }, l1: { to: 'D' }, l2: { from: 'D', to: 'C' }, l3: { from: 'C', to: 'A' }, l4: { from: 'A', to: 'z' } }, set: { u: { label: 'put(D)' }, D: t('new'), B: { color: 'orange', ...t('evicted', 'red') }, m: t('delete key B', 'amber') }, flows: [['um mD', 'write', 1.8], ['l1', 'write', 1.2]] },
      { drop: 'B', add: 'w', keep: { wA: link('w', 'A'), wC: null }, set: { C: { heat: 0.4, ...t('expired', 'red') }, m: t('checks time on get'), wA: { label: 'cold keys' }, mC: { label: 'expired: delete' } }, flows: [['um mC', 'poison', 1.4], ['wA', 'write', 1.2]] },
      { drop: 'w', add: 'n', set: { m: { heat: 0.6, ...t('hit rate falls', 'red') }, D: { color: 'orange', label: ['Cold 3', 'used once'] }, C: { color: 'orange', label: ['Cold 2', 'used once'] }, A: { color: 'orange', label: ['Cold 1', 'used once'], ...t('hot keys are lost', 'red') } }, flows: [['nm mD', 'poison', 4], ['um', 'req', 0.8, null, 1]] },
      { add: 'y', keep: { nm: null, uy: null }, set: { y: t('cold keys stop here'), D: t('used 9 times'), C: t('used 5 times'), A: t('used 2 times', 'amber') }, flows: [['ny', 'poison', 3.4], ['um mD', 'res', 1.8, null, 1]] },
      { drop: 'n y', add: 'r s1 s2', keep: { um: null }, set: { u: { label: 'many threads' }, m: { label: ['Shard 0', 'own lock'], glyph: 'lock' } }, flows: [['ur rm mD', 'req', 1.8], ['ur r1', 'req', 1.8], ['ur r2', 'req', 1.8]] },
      { drop: 'r s1 s2', add: 'o', keep: { um: link('u', 'm', null, both) }, set: { u: t('capacity 0: return', 'amber'), m: t('same key: update'), A: t('evict while too big', 'amber') }, flows: [['um mD', 'write', 1.4], ['mo', 'req', 1]] },
      { drop: 'o', add: 'q', set: { m: t('64–120 B for each entry', 'amber'), qm: { label: 'check order + races' } }, flows: [['qm mA', 'req', 1.8], ['um', 'req', 1.2, null, 1]] },
      { drop: 'q', add: 'y w', keep: { um: null, uy: link('u', 'y') }, set: { y: t('scan-proof'), m: t('16 shards'), D: t('newest'), A: t('evicted first', 'amber') }, flows: [['uy ym mD', 'req', 2], ['wA', 'write', 0.8]] },
    ],
  },
};

const merge = (base, changes) => ({ ...base, ...changes });

export function tellStories(lessons) {
  for (const [id, story] of Object.entries(STORIES)) {
    const steps = lessons[id].steps, on = new Set(), parts = { ...story.parts }, links = { ...story.links };
    if (steps.length !== story.steps.length) throw new Error(`${id}: the story has ${story.steps.length} steps, the lesson has ${steps.length}`);
    story.steps.forEach(({ add = '', drop = '', keep = {}, set = {}, flows = [] }, i) => {
      for (const k of drop.split(' ')) on.delete(k);
      for (const k of add.split(' ').filter(Boolean)) on.add(k);
      for (const [k, v] of Object.entries(keep)) { const at = parts[k] ? parts : links; if (v) at[k] = merge(at[k], v); else delete at[k]; }
      const scene = { entities: {}, links: {}, flows: flows.map(([route, kind, rate, tag, bounce]) => ({ route: route.split(' '), kind, rate, ...(tag && { tag }), ...(bounce && { bounce: true }) })) };
      for (const k of on) scene.entities[k] = merge(parts[k], set[k]);
      for (const [k, l] of Object.entries(links)) if (on.has(l.from) && on.has(l.to)) scene.links[k] = { ...l, pts: [l.from, l.to], ...set[k] };
      for (const [k, e] of Object.entries(steps[i].scene.entities)) if (e.type === 'panel') scene.entities[`panel-${k}`] = merge(e, story.panel);
      for (const k of [...Object.keys(set), ...flows.flatMap((f) => f[0].split(' '))]) if (!scene.entities[k] && !scene.links[k]) throw new Error(`${id}/${i + 1}: "${k}" is not in the diagram`);
      steps[i].scene = scene;
    });
  }
}
