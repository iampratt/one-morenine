// "Break it": what happens in a diagram when parts stop, get slow or get too much traffic. The result comes from the paths of the dots.
import { depth, rectQuad } from './labels.js';

const PEOPLE = ['device', 'crowd'], SHAPES = ['zone', 'panel', 'ring'];
export const canBreak = (e) => !!e && !SHAPES.includes(e.type);
const NO_NAME = { crowd: 'the users', device: 'the user', db: 'the database', queue: 'the queue' };
// The second line of a label can be a part of the name ("Load", "Balancer") or a note ("auth + limit").
const firstLine = ([a, b]) => (/^[A-Z][a-z]+$/.test(b || '') && `${a} ${b}`.length < 20 ? `${a} ${b}` : a);
export const nameOf = (e) => String(firstLine([].concat(e.label || [])) || e.sub || NO_NAME[e.type] || 'a part with no name').replace(/\s+/g, ' ').trim();

// Writes each flow as a list of full paths, each with its share. A flow that goes to all paths at once becomes one flow for each path.
export function plainFlows({ links = {}, flows = [] }) {
  return flows.flatMap(({ route, routes, weights, pick, fanout, ...flow }) => {
    const paths = (routes || [{ path: route || [] }]).flatMap(({ path, weight = 1, kind }) => {
      let all = [{ path: [], weight: pick === 'weights' ? weight : 1, kind }];
      for (const stage of path) {
        const ids = [].concat(stage).filter((k) => links[k]);
        all = all.flatMap((r) => {
          const at = links[r.path.at(-1)]?.to, near = ids.filter((k) => links[k].from === at), use = near.length ? near : ids;
          return use.map((k) => ({ ...r, path: [...r.path, k], weight: r.weight * (use.length > 1 && weights?.[ids.indexOf(k)] || 1 / use.length) }));
        });
      }
      return all;
    }).filter((r) => r.path.length);
    if (!paths.length) return [];
    return fanout ? paths.map((r) => ({ ...flow, pick: 'weights', routes: [r] })) : [{ ...flow, pick: 'weights', routes: paths }];
  });
}

// Parts that can do the work of each other: "App 1" and "App 2", or a part and its copy. Shards are not in the list, because each holds other data.
const POOL = /\b(servers?|app|api|workers?|gateway|pod|replica|follower|instance|balancer|machine|container|proxy|consumer|runner|fetcher|crawler)$/i;
const pool = (e) => { const name = nameOf(e).replace(/[\s-]+(\d+|[a-f])$/i, ''); return POOL.test(name) && !/shard|tenant|region|cell|own /i.test([].concat(e.label, e.sub || '').join(' ')) ? `${e.type} ${name.toLowerCase()}` : null; };
const same = (entities, a, b) => a !== b && (entities[a].copyOf === b || entities[b].copyOf === a || (!!pool(entities[a]) && pool(entities[a]) === pool(entities[b])));
const isCache = (e) => /\b(cache|cdn|redis)\b/i.test(nameOf(e));
const absorbs = (e) => e.type === 'queue' || isCache(e) || /\b(limiter|balancer|queue|kafka|topic)\b/i.test(nameOf(e));
const NO_WAIT = ['msg', 'push', 'telemetry', 'queue', 'ping']; // The sender does not wait for an answer.

// Puts a second part next to the first one, or returns null when there is no free place. "layout" gives the exact shapes (Stage.layoutOf).
export function addCopy(scene, id, layout) {
  const { entities, links = {} } = scene, e = entities[id], copy = `${id}_copy`;
  if (!['block', 'db'].includes(e.type) || entities[copy] || e.copyOf) return null;
  const flat = (x, y) => [x - y, x + y], middle = (p) => (p.x0 === undefined ? flat(p.x, p.y) : flat((p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2));
  const others = Object.entries(entities).filter(([, p]) => !['panel', 'zone', 'ring'].includes(p.type)).map(([k, p]) => { const half = p.x0 === undefined ? 0 : (p.x1 - p.x0 + p.y1 - p.y0) / 2; return { id: k, at: middle(p), half }; });
  const ends = [...new Set(Object.values(links).filter((l) => l.from === id || l.to === id).map((l) => (l.from === id ? l.to : l.from)))].filter((k) => entities[k]); // The arrows of the copy must not cross a part.
  const lines = Object.values(links).filter((l) => entities[l.from] && entities[l.to]).map((l) => [middle(entities[l.from]), middle(entities[l.to])]);
  const far = ([u, v], [[a, b], [c, d]]) => { const t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); return Math.hypot(u - a - t * (c - a), v - b - t * (d - b)); };
  const places = [[11, 0], [0, 11], [-11, 0], [0, -11], [8, -8], [-8, 8], [11, 11], [-11, -11], [14, -3], [-3, 14], [-14, 3], [3, -14], [14, 0], [0, 14], [-14, 0], [0, -14], [17, 0], [0, 17], [-17, 0], [0, -17]].map(([x, y]) => [e.x + x, e.y + y])
    .filter(([x, y]) => { const at = flat(x, y); return others.every((o) => { const du = Math.abs(at[0] - o.at[0]) - o.half, dv = Math.abs(at[1] - o.at[1]) - o.half; return du >= 14 || dv >= 20 || (du > 0 && dv > 0 && du + dv >= 21); }) && lines.every((l) => far(at, l) >= 7) && ends.every((end) => others.every((o) => o.id === end || far(o.at, [at, middle(entities[end])]) >= 6 + o.half)); });
  const cpu = e.cpu > 0 ? { cpu: e.cpu / 2 } : {}, name = nameOf(e), swap = (p) => (Array.isArray(p) ? p.map(swap) : typeof p === 'string' && p.replace(/[+-][\d.]+$/, '') === id ? p.replace(id, copy) : p); // A point can have a distance: "app+2".
  const twins = Object.entries(links).filter(([, l]) => l.from === id || l.to === id);
  if (twins.some(([, l]) => !l.from || !l.to)) return null; // Some arrows point at a place, not at a part.
  const flows = plainFlows(scene).map((f) => ({ ...f, routes: f.routes.flatMap((r) => (r.path.some((k) => twins.some(([t]) => t === k))
    ? [{ ...r, weight: r.weight / 2 }, { ...r, weight: r.weight / 2, path: r.path.map((k) => (twins.some(([t]) => t === k) ? `${k}_copy` : k)) }] : [r])) }));
  const long = (points) => points.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - points[i][0], y - points[i][1]), 0);
  const free = ({ arts, paths }) => twins.every(([k]) => long(paths[`${k}_copy`]) >= 34) && Object.entries(arts).every(([k, a]) => k === copy || !a.solid || ['zone', 'ring'].includes(entities[k].type) || [[arts[copy].name && rectQuad(arts[copy].name), a.solid], [arts[copy].solid, a.solid], [a.name && rectQuad(a.name), arts[copy].solid]].every(([p, q]) => !p || depth(p, q) <= 3));
  const at = (place) => ({
    ...scene, flows,
    entities: { ...entities, [id]: { ...e, ...cpu }, [copy]: { ...e, ...cpu, x: place[0], y: place[1], copyOf: id, fresh: true, tags: [], dead: 0, label: e.type === 'block' ? [name, 'copy'] : `${name} copy` } },
    links: { ...links, ...Object.fromEntries(twins.map(([k, l]) => [`${k}_copy`, { ...l, label: undefined, from: swap(l.from), to: swap(l.to), pts: l.pts.some((p) => Array.isArray(p) && p.some((q) => typeof q === 'number')) ? [swap(l.from), swap(l.to)] : l.pts.map(swap) }])) },
  });
  for (const place of places) { const next = at(place); if (free(layout(next))) return next; }
  return null;
}

// What happens after one or more faults: { part: 'stop' | 'slow' | 'flood' }. "fixed" has the parts with a time limit or a rate limit.
// It is a simple model. A part can take 2 times its normal load, or less or more when the diagram shows its CPU. With too much load, it stops too.
export function crash(scene, faults, fixed = new Set()) {
  const { entities, links = {} } = scene, flows = plainFlows(scene), ids = Object.keys(entities).filter((id) => canBreak(entities[id]));
  const people = (id) => PEOPLE.includes(entities[id].type), of = (kind) => ids.filter((id) => faults[id] === kind);
  const isQueue = (id) => entities[id].type === 'queue' || /\b(queue|kafka|topic)\b/i.test(nameOf(entities[id]));
  const work = flows.filter((f) => f.kind !== 'res'), to = (k) => links[k].to, from = (k) => links[k].from;
  const targets = new Set(work.flatMap((f) => f.routes.flatMap((r) => r.path.map(to)))), starts = ids.filter((id) => people(id) || !targets.has(id));
  const reach = (down) => {
    const on = new Set(starts.filter((id) => !down.has(id)));
    for (let size = -1; size !== on.size;) {
      size = on.size;
      for (const f of work) for (const { path } of f.routes) if (on.has(from(path[0]))) for (const k of path) { if (down.has(to(k)) || !entities[to(k)]) break; on.add(to(k)); }
    }
    return on;
  };
  const already = new Set(ids.filter((id) => entities[id].dead > 0.5)), before = reach(already);
  const clear = (path, on, down) => on.has(from(path[0])) && !path.some((k) => down.has(to(k)));

  // Sends each share of the work: through, to another part, or lost.
  function send(down) {
    const on = reach(down), trips = [], add = (f, r, path, rate, state) => trips.push({ f, kind: r.kind, path, rate, state });
    for (const f of work) {
      const sum = f.routes.reduce((n, r) => n + r.weight, 0) || 1;
      for (const r of f.routes) {
        const rate = f.rate * r.weight / sum, { path } = r;
        if (!clear(path, before, already)) { if (on.has(from(path[0])) && !path.some((k) => down.has(to(k)) && !already.has(to(k)))) add(f, r, path, rate, 'old'); continue; }
        if (!on.has(from(path[0]))) { add(f, r, null, rate, 'lost'); continue; }
        const j = path.findIndex((k) => down.has(to(k)));
        if (j < 0) { add(f, r, path, rate, 'ok'); continue; }
        // Workers take work from a queue at their own speed, so they never get too much. The work waits.
        if (isQueue(from(path[j]))) { add(f, r, null, rate, 'wait'); continue; }
        const gone = to(path[j]), sender = from(path[j]), cache = isCache(entities[gone]) && !entities[gone].copyOf;
        const twin = Object.values(links).some((l) => l.from === sender && entities[l.to] && on.has(l.to) && !down.has(l.to) && same(entities, gone, l.to));
        const can = (id) => same(entities, gone, id) || (!twin && cache && entities[id].type === 'db' && !isCache(entities[id]));
        const others = f.routes.filter((o) => clear(o.path, on, down) && o.path.some((k) => from(k) === sender && can(to(k))));
        if (others.length) { const all = others.reduce((n, o) => n + o.weight, 0); for (const o of others) add(f, o, o.path, rate * o.weight / all, 'moved'); continue; }
        const near = Object.keys(links).filter((k) => from(k) === sender && entities[to(k)] && on.has(to(k)) && can(to(k)));
        if (near.length) {
          for (const k of near) {
            const way = [...path.slice(0, j), k];
            for (const rest of path.slice(j + 1)) { const next = Object.keys(links).find((n) => from(n) === to(way.at(-1)) && to(n) === to(rest) && !down.has(to(n))); if (!next) break; way.push(next); }
            add(f, r, way, rate / near.length, 'moved');
          }
          continue;
        }
        add(f, r, path.slice(0, j + 1), rate, 'lost');
      }
    }
    return { on, trips };
  }
  const loads = (trips) => { const n = {}; for (const t of trips) if (t.state === 'ok' || t.state === 'moved') for (const k of t.path) n[to(k)] = (n[to(k)] || 0) + t.rate; return n; };
  const normal = loads(send(already).trips);

  const down = new Set([...already, ...of('stop')]), slow = of('slow').filter((id) => !down.has(id)), floods = of('flood').filter((id) => !down.has(id));
  const frames = [], fell = []; let now, load, idle = new Set(), waits = {};
  // Two copies share the normal load, so one of them can do all of it.
  const pair = (id) => (entities[id].copyOf || entities[`${id}_copy`] ? 2 : 1);
  const factor = (id) => (normal[id] ? (load[id] || 0) / normal[id] / pair(id) : 1), most = (id) => (entities[id].cpu > 0 ? 1 / entities[id].cpu / pair(id) : 2);

  function frame() {
    const parts = { ...entities };
    for (const id of ids) {
      const e = entities[id], hot = floods.includes(id) ? 1 : slow.includes(id) ? 0.75 : waits[id] || (factor(id) > 1.2 ? Math.min(1, 0.4 + 0.5 * factor(id) / most(id)) : 0);
      if (down.has(id)) { if (!already.has(id)) parts[id] = { ...e, dead: 1, heat: 0, cpu: -1 }; }
      else if (idle.has(id)) parts[id] = e.type === 'block' ? { ...e, dim: 1 } : { ...e, opacity: 0.45 };
      else if (e.type === 'queue') { if (floods.includes(id) || now.trips.some((t) => t.state === 'wait') && queues().includes(id)) parts[id] = { ...e, n: Math.max(e.n || 0, 7) }; }
      else if (hot && !people(id)) parts[id] = { ...e, heat: Math.max(hot, e.heat || 0), ...(e.cpu >= 0 && !slow.includes(id) ? { cpu: Math.min(1, floods.includes(id) ? 1 : e.cpu * pair(id) * factor(id)) } : {}) };
    }
    const cut = new Set(slow.filter((id) => fixed.has(id))), drawn = [];
    for (const t of now.trips) {
      if (!t.path) continue;
      const late = isLate(t), flood = t.path.some((k) => floods.includes(to(k)));
      drawn.push({ ...t.f, rate: flood ? Math.min(9, t.rate * 4) : t.rate, ...(late ? { speed: (t.f.speed || 1) * 0.4 } : {}), routes: [{ path: t.path, weight: 1, kind: late ? 'slow' : t.kind }] });
    }
    for (const f of flows) if (f.kind === 'res') { const routes = f.routes.filter((r) => r.path.every((k) => [from(k), to(k)].every((id) => already.has(id) || (!down.has(id) && !idle.has(id))))); if (routes.length) drawn.push({ ...f, routes }); }
    frames.push({ scene: { ...scene, entities: parts, links: Object.fromEntries(Object.entries(links).map(([k, l]) => [k, down.has(l.to) && !already.has(l.to) || cut.has(l.to) ? { ...l, fail: 1 } : l])), flows: drawn }, ...score(), changed: [...down].filter((id) => !already.has(id)).concat([...idle], Object.keys(waits), slow, floods) });
  }
  const isLate = (t) => t.state !== 'lost' && t.state !== 'old' && !!t.path && !t.path.some((k) => slow.includes(to(k)) && fixed.has(to(k))) && t.path.some((k) => slow.includes(to(k)) || waits[to(k)]);
  function score() {
    let ok = 0, late = 0, lost = 0;
    for (const t of now.trips) {
      if (t.state === 'old') continue;
      if (t.state === 'lost' || t.path?.some((k) => slow.includes(to(k)) && fixed.has(to(k)))) lost += t.rate; else if (t.state === 'wait' || isLate(t)) late += t.rate; else ok += t.rate;
    }
    const all = ok + late + lost || 1;
    return { ok: ok + late + lost ? ok / all : 1, late: late / all, lost: lost / all };
  }
  const queues = () => [...new Set(Object.values(links).filter((l) => down.has(l.to) && !already.has(l.to) && entities[l.from] && isQueue(l.from)).map((l) => l.from))];
  // After a part stops, the parts behind it lose their work: first the near ones, then the others.
  function spread() {
    now = send(down); load = loads(now.trips);
    idle = new Set([...idle].filter((id) => !down.has(id)));
    frame();
    const left = new Set([...before].filter((id) => !now.on.has(id) && !down.has(id) && !idle.has(id)));
    let edge = new Set([...down, ...idle]);
    for (let turn = 0; left.size; turn++) {
      const next = turn < 2 ? [...left].filter((id) => work.some((f) => f.routes.some((r) => r.path.some((k) => to(k) === id && edge.has(from(k)))))) : [...left];
      const wave = next.length ? next : [...left];
      wave.forEach((id) => { idle.add(id); left.delete(id); });
      edge = new Set(wave);
      frame();
    }
  }
  spread();
  const weak = floods.filter((id) => !absorbs(entities[id]) && !fixed.has(id) && !people(id));
  if (weak.length) { weak.forEach((id) => { down.add(id); floods.splice(floods.indexOf(id), 1); }); spread(); }
  for (let turn = 0; turn < 6; turn++) {
    const over = ids.filter((id) => !down.has(id) && !people(id) && !absorbs(entities[id]) && factor(id) > most(id) * 1.001 && factor(id) > 1.001);
    if (!over.length) break;
    for (const id of over) { fell.push({ id, load: factor(id) }); down.add(id); }
    spread();
  }
  // The callers of a slow part wait for it, and then their callers wait too. A queue stops this.
  let line = slow.filter((id) => !fixed.has(id) && !down.has(id));
  for (const heat of [0.6, 0.45, 0.35]) {
    line = [...new Set(work.filter((f) => !NO_WAIT.includes(f.kind)).flatMap((f) => f.routes.flatMap((r) => r.path.filter((k) => line.includes(to(k)) && !NO_WAIT.includes(r.kind)).map(from))))]
      .filter((id) => !people(id) && entities[id].type !== 'queue' && !down.has(id) && !idle.has(id) && !waits[id] && !slow.includes(id));
    if (!line.length) break;
    waits = { ...waits, ...Object.fromEntries(line.map((id) => [id, heat])) };
    frame();
  }
  const stopped = [...down].filter((id) => !already.has(id)), sendersTo = (id) => [...new Set(now.trips.filter((t) => t.path && t.state === 'lost' && to(t.path.at(-1)) === id).map((t) => from(t.path.at(-1))))];
  const moved = ids.filter((id) => !down.has(id) && now.trips.some((t) => t.state === 'moved' && t.path.some((k) => to(k) === id)) && factor(id) > 1.001).map((id) => ({ id, load: factor(id) }));
  const uses = (id) => work.some((f) => f.routes.some((r) => clear(r.path, before, already) && r.path.some((k) => to(k) === id || from(k) === id)));
  return {
    frames, ...frames.at(-1), stopped, fell, moved, idle: [...idle], waits: Object.keys(waits), queues: queues(), sendersTo, quiet: (id) => !uses(id),
    busy: [...now.on].filter((id) => targets.has(id) && !people(id) && !down.has(id) && !waits[id] && !slow.includes(id)),
  };
}
// The parts that have traffic. A break of these shows something.
export const withTraffic = (scene) => { const { quiet } = crash(scene, {}); return Object.keys(scene.entities).filter((id) => canBreak(scene.entities[id]) && !scene.entities[id].dead && !quiet(id)); };

// General rules for a kind of part. A rule needs the full name of the part, because a wrong rule is worse than no rule.
// They say what usually happens, not what this one company does.
const RULES = Object.entries({
  'dead letters?|dead letter queue|dlq': 'Failed messages have no place to go. They can block the queue or get lost.',
  '(circuit )?breaker': 'Calls to a slow service are not cut off, so its trouble can spread.',
  '(rate )?limiter|token bucket': 'The system must choose: let all requests in with no limit, or refuse them all.',
  'cdn|cdn edge( cache)?|image cdn|tile cdn': 'Requests for files go to the origin. Pages get slower, and the origin gets much more load.',
  '(system |auth |local )?dns|resolver': 'New visitors cannot find the address. Clients with a saved address still work for a time.',
  '(l4 )?(load )?balancer': 'It is the one entrance, so all servers behind it are out of reach. Use two of them.',
  '(api |ai )?gateway|ingress': 'It is an entrance: the services behind it can be healthy and still get no requests.',
  'nat gateway': 'Private servers cannot reach the internet. Traffic between them continues.',
  'login service|identity provider|okta|login': 'Nobody new can sign in. Users with a valid signed token can often continue until it expires.',
  'kms|secrets manager|cloud secrets': 'New processes cannot get their secrets or keys. Programs that already have them continue for a time.',
  'follower|(read |analytics )?replicas?( \\d)?|(warm )?standby': 'The main copy still works. But one copy less is ready when the main one fails.',
  'vector index|vectors|hnsw graph': 'The search by meaning stops. The model then answers without your documents, or must refuse.',
  '(feed |answer |semantic |query |config )?cache|redis( cache)?': 'Reads miss and go to the slower source behind it. That source can get too much load.',
  'analytics|dashboards?|warehouse|lakehouse': 'Reports stop or get old. The users of the product usually see no change.',
  's3|(object|shared) storage': 'Files cannot be read or saved. Records in the database are still there, but their files are missing.',
  'search|search index|elasticsearch': 'Search stops, but the source data is safe. You can build the index again from it.',
  'kafka( topic)?|event (bus|stream)|(job |task |message )?queue': 'Senders and workers lose their buffer. A sender must keep its messages (an outbox) or lose them.',
  'metrics|traces|(metric|trace) store|telemetry|otel collectors?|alerts?|slo alert': 'The product still works, but you are blind: a new fault gives no alarm.',
  'scheduler|control plane|coordinator|saga orchestrator': 'Work that already runs can often continue. But nothing new starts, and nobody repairs failed work.',
  '((fan-out|sync|photo) )?workers?|worker pool|batch jobs?': 'The user often sees nothing at first. The work waits, and the delay grows.',
  'reranker': 'The answer can still come from the first search results, but the best ones are not on top.',
  'policy (service|gate|check)|input filter|redactor|validator|guardrails?': 'A safe design stops when the check stops. Without this rule, bad input goes through.',
  'llm|(language |gpu |small |large |reader |voice )?model': 'No new answers from it. A second model or provider can take over if you prepared it.',
  '(coder )?agent': 'The task stops in the middle. It needs saved progress to continue and not start again.',
  'payment provider|psp|stripe': 'A payment can be in an unknown state. Ask for its status before you try again.',
  'webhook( gate| inbox)?': 'Events do not arrive. The sender usually tries again for some time, so accept each event only once.',
  'flags': 'Programs use their last known values. You cannot change behaviour until it is back.',
  'ci|ci build|(image )?registry': 'The live product still works. New versions cannot go out, also urgent repairs.',
}).map(([names, text]) => [new RegExp(`^(${names})$`, 'i'), text]);
const BY_TYPE = { db: 'Reads and writes to it fail until it is back. With no copy and no backup, its data can be lost.', queue: 'Work that waits here can be lost, unless it is also on a disk.' };
export const ruleFor = (e) => (PEOPLE.includes(e.type) ? '' : RULES.find(([r]) => r.test(nameOf(e)))?.[1] || BY_TYPE[e.type] || '');

const list = (scene, ids) => { const n = [...new Set(ids.map((id) => nameOf(scene.entities[id])))]; return n.length > 4 ? `${n.slice(0, 3).join(', ')} and ${n.length - 3} more` : n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0]; };
// The names of the parts that a part gets work from and sends work to.
export function linked({ entities, links = {} }, id) {
  const names = (mine, other) => list({ entities }, Object.values(links).filter((l) => l[mine] === id && canBreak(entities[l[other]]) && (entities[l[other]].label || NO_NAME[entities[l[other]].type])).map((l) => l[other]));
  return { from: names('to', 'from'), to: names('from', 'to') };
}
const times = (n) => (n >= 9.5 ? `${Math.round(n)} times` : `${n.toFixed(1).replace('.0', '')} times`);
// The result of the last fault in short sentences.
export function explain(scene, id, kind, r, fixed = false) {
  const { entities } = scene, say = [], names = (ids) => list(scene, ids), hasCopy = !!entities[`${id}_copy`];
  if (r.quiet(id)) return ['No traffic goes through it in this step, so the other parts continue. Choose a part that glows.'];
  if (kind === 'slow') {
    if (fixed) return ['Callers now stop after a short wait. These calls fail fast, but the parts before it stay free for other work.'];
    say.push('It still answers, but very late.');
    if (r.waits.length) say.push(`${names(r.waits)} must wait for it, so the delay spreads back to the start.`);
  } else if (kind === 'flood') {
    if (fixed) return ['Extra requests get a fast "no". The normal traffic still works.'];
    if (!r.stopped.includes(id)) return [entities[id].type === 'queue' ? 'The extra work waits here. The parts behind it keep their normal speed, but the line grows.' : 'This kind of part is made for high traffic, so it holds. The parts behind it are safe.'];
    say.push('10 times the traffic is too much. It fills up, then it stops.');
  } else if (hasCopy && !r.stopped.includes(`${id}_copy`)) return [`The copy takes the traffic, so one failure does not stop this part.${entities[id].type === 'db' ? ' A database copy must also get each write, and that is not free.' : ''}`];
  const senders = r.sendersTo(id);
  if (senders.length) say.push(`Traffic from ${names(senders)} fails here.`);
  for (const [name, f] of [...new Map(r.fell.map((x) => [nameOf(entities[x.id]), x]))].slice(0, 2)) say.push(`${name} gets ${times(f.load)} its normal load. That is too much, so it stops too.`);
  if (r.moved.length) say.push(`${names(r.moved.map((m) => m.id))} takes over: ${times(Math.max(...r.moved.map((m) => m.load)))} the normal load.`);
  if (r.queues.length) say.push(`Messages wait in ${names(r.queues)}. They are not lost, but the line grows.`);
  if (r.idle.length) say.push(`No work arrives at ${names(r.idle)}.`);
  if (!say.length) say.push('The traffic that starts here stops.');
  return say;
}

// The three answers for "What happens?". The first one is right.
const ANSWERS = { none: 'All traffic still gets through', some: 'Some traffic is lost or late, but at least half gets through', most: 'Less than half of the traffic gets through on time', chain: 'Another part gets too much load and stops too' };
export function guesses(r) {
  const right = r.fell.length ? 'chain' : r.ok > 0.995 ? 'none' : r.ok >= 0.5 ? 'some' : 'most';
  const wrong = right === 'chain' ? ['none', r.ok >= 0.5 ? 'most' : 'some'] : ['none', 'some', 'most', 'chain'].filter((x) => x !== right).slice(right === 'none' ? 1 : 0).slice(0, 2);
  return [right, ...wrong].map((x) => ANSWERS[x]);
}
