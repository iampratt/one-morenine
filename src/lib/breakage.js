// "Break it": what happens in a diagram when one part stops. The result comes from the paths of the dots.
const PEOPLE = ['device', 'crowd'], SHAPES = ['zone', 'panel', 'ring'];
export const canBreak = (e) => !!e && !SHAPES.includes(e.type);
const NO_NAME = { crowd: 'the users', device: 'the user', db: 'the database', queue: 'the queue' };
// The second line of a label can be a part of the name ("Load", "Balancer") or a note ("auth + limit").
const firstLine = ([a, b]) => (/^[A-Z][a-z]+$/.test(b || '') && `${a} ${b}`.length < 20 ? `${a} ${b}` : a);
export const nameOf = (e) => String(firstLine([].concat(e.label || [])) || e.sub || NO_NAME[e.type] || 'a part with no name').replace(/\s+/g, ' ').trim();

// Each path is a list of stages, and each stage is a list of links to choose from.
const pathsOf = (flow) => (flow.routes ? flow.routes.map((r) => r.path) : [flow.route || []]).map((path) => path.map((s) => [].concat(s)));

// The parts that work arrives at. Work starts at people and at parts that nothing sends work to. A response is not work.
function reached({ entities, links = {}, flows = [] }, stopped, starts) {
  const paths = flows.filter((f) => f.kind !== 'res').flatMap(pathsOf), on = new Set(starts.filter((id) => id !== stopped));
  for (let size = -1; size !== on.size;) {
    size = on.size;
    for (const path of paths) {
      let at = new Set(on);
      for (const stage of path) {
        const next = new Set();
        for (const l of stage.map((k) => links[k])) if (l && at.has(l.from) && l.to !== stopped && entities[l.to]) next.add(l.to);
        next.forEach((id) => on.add(id));
        at = next;
      }
    }
  }
  return on;
}

export function breakPart(scene, stopped) {
  const { entities, links = {}, flows = [] } = scene, ids = Object.keys(entities).filter((id) => canBreak(entities[id]));
  const targets = new Set(flows.filter((f) => f.kind !== 'res').flatMap(pathsOf).flat(2).map((k) => links[k]?.to));
  const starts = ids.filter((id) => PEOPLE.includes(entities[id].type) || !targets.has(id));
  const before = reached(scene, null, starts), after = reached(scene, stopped, starts);
  const idle = new Set([...before].filter((id) => id !== stopped && !after.has(id) && !entities[id].dead));
  const off = (id) => id === stopped || idle.has(id);

  const used = new Set(), left = [];
  const goes = (path) => {
    const first = path[0]?.map((k) => links[k]).filter(Boolean) || [];
    if (!first.length || first.every((l) => off(l.from))) return false;
    path.flat().forEach((k) => used.add(k));
    return true;
  };
  for (const flow of flows) {
    if (!flow.routes) { if (goes(pathsOf(flow)[0])) left.push(flow); continue; }
    const routes = flow.routes.filter((r) => goes(r.path.map((s) => [].concat(s))));
    if (routes.length) left.push({ ...flow, routes });
  }
  const senders = [], queues = [];
  for (const k of used) {
    const l = links[k];
    if (l?.to !== stopped || off(l.from) || !entities[l.from]) continue;
    const list = entities[l.from].type === 'queue' ? queues : senders;
    if (!list.includes(l.from)) list.push(l.from);
  }
  const next = { ...scene, flows: left, entities: { ...entities, [stopped]: { ...entities[stopped], dead: 1, heat: 0 } }, links: Object.fromEntries(Object.entries(links).map(([k, l]) => [k, l.to === stopped ? { ...l, fail: 1 } : l])) };
  for (const id of idle) next.entities[id] = { ...entities[id], dim: 1 };
  for (const id of queues) next.entities[id] = { ...entities[id], n: Math.max(entities[id].n || 0, 7) };
  const busy = [...after].filter((id) => before.has(id) && !PEOPLE.includes(entities[id].type) && !entities[id].dead && !queues.includes(id) && !senders.includes(id) && targets.has(id));
  return { scene: next, senders, queues, idle: [...idle], busy, quiet: !flows.flatMap(pathsOf).flat(2).some((k) => [links[k]?.from, links[k]?.to].includes(stopped)) };
}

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
export function explain(scene, id, r) {
  const say = [];
  if (r.quiet) say.push('No traffic goes through it in this step, so the other parts continue.');
  if (r.senders.length) say.push(`Traffic from ${list(scene, r.senders)} fails here.`);
  if (r.queues.length) say.push(`Messages wait in ${list(scene, r.queues)}. They are not lost, but the line grows.`);
  if (r.idle.length) say.push(`No work arrives at ${list(scene, r.idle)}.`);
  if (r.busy.length && !r.quiet) say.push(`Still in operation: ${list(scene, r.busy)}.`);
  if (!say.length) say.push('The traffic that starts here stops.');
  return say;
}
