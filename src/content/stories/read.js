// Reads the short text form of a story.
//
// Parts, one on each line:   id type column,row [color] [glyph] [count] Label|Sub label
//   types: b block, d database, p device (person), c crowd, q queue. The columns go to the right, the rows go down.
// Links, one line:           links a>b a<>b a..b (.. = dashed)
// Steps:                     1 +a +b -c   (+ adds a part, - removes it)
//   x #g text                tag; g green, r red, a amber, v violet, b blue
//   x = Label|Sub            other label in this step;  x := Label|Sub  keeps it
//   x !                      hot;  x !! down;  x n5  queue length;  x @2,1  moves and stays
//   a>b ~ text               text on the link in this step
//   link a>b c..d            new links from this step on;  cut a>b c>d  removes links
//   a>b>c kind rate tag      dots along the links;  a<>b  they also come back
import { block, db, device, crowd, queue, link } from '../helpers.js';

const TONES = { g: 'green', r: 'red', a: 'amber', v: 'violet', b: 'blue' };
const COLORS = ['blue', 'green', 'orange', 'yellow', 'purple'];
const at = (cell) => { const [c, r] = cell.split(',').map(Number), sx = c * 13.5, sy = r * 19; return { x: (sx + sy) / 2, y: (sx - sy) / 2 }; };
const names = (text) => text.split('|').map((s) => s.trim());
const naming = (type, text) => ({ label: type === 'block' ? names(text) : names(text).join(' ') });

export function read(id, text) {
  const parts = {}, links = {}, steps = [];
  let base;
  const fail = (line, why) => { throw new Error(`${id}: ${why}: "${line}"`); };
  const linkId = (a, b, line) => (links[`${a}-${b}`] ? `${a}-${b}` : fail(line, `no link ${a}>${b}`));
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const words = line.split(/\s+/), step = steps.at(-1);
    if (/<[a-z/]/i.test(line) && !/^links? /.test(line)) fail(line, 'text looks like HTML');
    let m;
    if (words[0] === 'links' || words[0] === 'link') {
      for (const w of words.slice(1)) {
        const [, a, how, b] = /^(\w+)(<>|\.\.|>)(\w+)$/.exec(w) || fail(line, `bad link ${w}`);
        if (!parts[a] || !parts[b]) fail(line, `unknown part in ${w}`);
        const made = link(a, b, null, how === '<>' ? { heads: 'both' } : how === '..' ? { style: 'dashed' } : {});
        links[`${a}-${b}`] = made;
        if (step) step.keep[`${a}-${b}`] = made;
      }
    } else if (words[0] === 'cut') {
      for (const w of words.slice(1)) { const k = linkId(...w.split(/<>|\.\.|>/), line); step.keep[k] = null; delete links[k]; }
    } else if (/^\d+$/.test(words[0])) {
      base ||= { ...links };
      if (+words[0] !== steps.length + 1) fail(line, 'wrong step number');
      const pick = (sign) => words.slice(1).filter((w) => w[0] === sign).map((w) => parts[w.slice(1)] ? w.slice(1) : fail(line, `unknown part ${w}`)).join(' ');
      steps.push({ add: pick('+'), drop: pick('-'), keep: {}, set: {}, flows: [] });
    } else if (!step) {
      const [name, type, cell, ...rest] = words, p = at(cell), opts = {};
      if (parts[name]) fail(line, 'part name used twice');
      if (type === 'b' || type === 'd') { if (type === 'b' && COLORS.includes(rest[0])) opts.color = rest.shift(); opts.glyph = rest.shift(); }
      const n = type === 'c' || type === 'q' ? +rest.shift() : 0, label = rest.join(' ');
      if (!label) fail(line, 'no label');
      parts[name] = type === 'b' ? block(p.x, p.y, { ...opts, ...naming('block', label) })
        : type === 'd' ? db(p.x, p.y, { ...opts, label })
        : type === 'p' ? device(p.x, p.y, { w: 5, d: 5, label })
        : type === 'c' ? crowd(p.x - 3, p.x + 3, p.y - 3, p.y + 3, n, label)
        : type === 'q' ? queue(p.x - 1.5, p.y, n, [1, 0], { label }) : fail(line, `unknown type ${type}`);
    } else if ((m = /^(\w+)(?:>|<>|\.\.)(\w+) ~ (.+)$/.exec(line))) {
      const k = linkId(m[1], m[2], line);
      step.set[k] = { label: m[3] };
    } else if ((m = /^(\w+(?:(?:<>|>|\.\.)\w+)+)(?: (\w+))?(?: ([\d.]+))?(?: (.+))?$/.exec(line))) {
      const stops = m[1].split(/<>|\.\.|>/);
      step.flows.push([stops.slice(1).map((b, i) => linkId(stops[i], b, line)).join(' '), m[2] || 'req', +(m[3] || 1.8), m[4], m[1].includes('<>')]);
    } else {
      const [name, op, ...rest] = words, part = parts[name] || fail(line, `unknown part ${name}`), value = rest.join(' '), set = (step.set[name] ||= {});
      if (op[0] === '#') (set.tags ||= []).push({ text: value, tone: TONES[op[1]] || fail(line, 'unknown tag colour') });
      else if (op === '=') Object.assign(set, naming(part.type, value));
      else if (op === ':=') step.keep[name] = { ...step.keep[name], ...naming(part.type, value) };
      else if (op === '!') set.heat = 0.7;
      else if (op === '!!') Object.assign(set, { dead: 1, heat: 0 });
      else if (/^n\d+$/.test(op)) set.n = +op.slice(1);
      else if (op[0] === '@') { const p = at(op.slice(1)); step.keep[name] = { ...step.keep[name], ...(part.type === 'queue' ? { x: p.x - 1.5, y: p.y } : p) }; }
      else fail(line, 'cannot read');
    }
  }
  return { panel: { x: 0, y: 0, z: 0, dx: 0, dy: -260 }, parts, links: base, steps };
}
