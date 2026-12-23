// Keeps the text of a diagram readable: finds each text and label box in the drawn shapes, and moves labels that meet other text.
import { textWidth } from './draw.js';

const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const matrixOf = (value = '') => [...value.matchAll(/(\w+)\(([^)]*)\)/g)].reduce((m, [, kind, args]) => {
  const [a, b = 0, ...rest] = args.trim().split(/[\s,]+/).map(Number);
  return mul(m, kind === 'matrix' ? [a, b, ...rest] : kind === 'scale' ? [a, 0, 0, b || a, 0, 0] : kind === 'translate' ? [1, 0, 0, 1, a, b] : [1, 0, 0, 1, 0, 0]);
}, [1, 0, 0, 1, 0, 0]);
const attr = (tag, name) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
const quad = (m, x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]);

// Returns the corners of each text and of each label box in a piece of SVG.
export function textQuads(svg) {
  const texts = [], pills = [], stack = [[1, 0, 0, 1, 0, 0]];
  for (const [tag, end, content] of (svg || '').matchAll(/<(\/g)>|<g\b[^>]*>|<rect\b[^>]*>|<text\b[^>]*>([\s\S]*?)<\/text>/g)) {
    if (end) { if (stack.length > 1) stack.pop(); continue; }
    const m = mul(stack.at(-1), matrixOf(attr(tag, 'transform')));
    if (tag.startsWith('<g')) stack.push(m);
    else if (tag.startsWith('<rect')) {
      if (attr(tag, 'class') !== 'lb') continue;
      const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => +attr(tag, k));
      pills.push(quad(m, x, y, x + w, y + h));
    } else {
      const size = +attr(tag, 'font-size') || 10.5, text = content.replace(/<[^>]+>/g, '').replace(/&\w+;/g, '.').trim();
      if (!text) continue;
      const w = textWidth(text, size) + (+attr(tag, 'letter-spacing') || 0) * text.length, x = +attr(tag, 'x') || 0, y = +attr(tag, 'y') || 0, side = attr(tag, 'text-anchor');
      const left = x - (side === 'middle' ? w / 2 : side === 'end' ? w : 0);
      texts.push(quad(m, left, y - size * 0.76, left + w, y + size * 0.2));
    }
  }
  return { texts, pills };
}

// How far two convex shapes go into each other. Zero or less: they are apart.
export function depth(a, b) {
  let least = Infinity;
  for (const s of [a, b]) for (let i = 0; i < s.length; i++) {
    const [x, y] = s[i], [u, v] = s[(i + 1) % s.length], l = Math.hypot(u - x, v - y) || 1, nx = (v - y) / l, ny = (x - u) / l;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const [p, q] of a) { const d = p * nx + q * ny; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
    for (const [p, q] of b) { const d = p * nx + q * ny; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
    least = Math.min(least, Math.min(a1, b1) - Math.max(a0, b0));
    if (least <= 0) return 0;
  }
  return least;
}
export const move = (q, [dx, dy]) => q.map(([x, y]) => [x + dx, y + dy]);
export const rectQuad = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// Label boxes need a small gap, and a shadow is below each box.
const grow = ([a, b, c, d]) => [[a[0] - 3, a[1] - 3], [b[0] + 3, b[1] - 3], [c[0] + 3, c[1] + 4], [d[0] - 3, d[1] + 4]];
const clash = (list, others) => {
  let sum = 0;
  for (const a of list) for (const b of others) { const d = depth(a, b); if (d > 0.5) sum += 60 + d * 12; }
  return sum;
};

const steps = [];
for (const dx of [0, 8, -8, 16, -16, 26, -26, 38, -38, 52, -52, 66, -66, 80, -80]) for (const dy of [0, -7, 7, -14, 14, -21, 21, -28, 28, -36, 36]) steps.push([dx, dy]);
steps.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

// A thin box round each line of an arrow.
const lines = (points) => points.slice(1).map(([x, y], i) => { const [u, v] = points[i], l = Math.hypot(x - u, y - v) || 1, a = (y - v) / l, b = (u - x) / l; return [[u + a, v + b], [x + a, y + b], [x - a, y - b], [u - a, v - b]]; });

// Finds a small move for the labels of each part, so that no label is on a block, on an arrow or on the text of another part.
export function placeLabels(arts, paths = {}) {
  const solids = Object.values(arts).map((art) => art.solid).filter(Boolean), arrows = Object.values(paths).flatMap(lines);
  const covers = (q) => solids.reduce((sum, s) => { const d = depth(q, s); return d > 4 ? sum + 40 + d * 8 : sum; }, 0) + arrows.reduce((sum, a) => sum + (depth(q, a) > 0.5 ? 50 : 0), 0);
  const items = Object.entries(arts).map(([id, art]) => ({ id, body: textQuads(art.body), over: textQuads(art.over), at: [0, 0] }));
  for (let turn = 0; turn < 2; turn++) for (const it of items) {
    if (!it.over.pills.length) continue;
    const texts = [], pills = [];
    for (const o of items) {
      texts.push(...o.body.texts);
      pills.push(...o.body.pills);
      if (o === it) continue;
      texts.push(...o.over.texts.map((q) => move(q, o.at)));
      pills.push(...o.over.pills.map((q) => move(q, o.at)));
    }
    const cost = (at) => clash(it.over.pills.map((q) => grow(move(q, at))), texts) + clash(it.over.pills.map((q) => grow(move(q, at))), pills) + it.over.pills.reduce((sum, q) => sum + covers(move(q, at)), 0);
    let best = cost(it.at);
    if (!best) continue;
    for (const at of steps) {
      const far = Math.hypot(...at) * 0.6;
      if (far >= best) break;
      const c = cost(at) + far;
      if (c < best) { best = c; it.at = at; }
    }
  }
  const texts = [], pills = [], shift = {};
  for (const it of items) {
    if (it.at[0] || it.at[1]) shift[it.id] = it.at;
    texts.push(...it.body.texts, ...it.over.texts.map((q) => move(q, it.at)));
    pills.push(...it.over.pills.map((q) => move(q, it.at)));
  }
  // Moves an arrow label a little when each normal place is taken.
  const nudge = (rect, links, shapes = []) => {
    const others = [...pills, ...links.map(rectQuad)], cost = ([dx, dy]) => { const q = [move(rectQuad(rect), [dx, dy])]; return clash(q, texts) * 2 + clash(q.map(grow), others) + shapes.reduce((n, s) => n + Math.max(0, depth(q[0], s) - 4) * 2, 0); };
    let best = cost([0, 0]), off = [0, 0];
    for (const at of steps) {
      const far = Math.hypot(...at) * 0.6;
      if (far >= best) break;
      const c = cost(at) + far;
      if (c < best) { best = c; off = at; }
    }
    return off;
  };
  return { shift, pills, texts, nudge, cost: (rect) => { const q = [rectQuad(rect)]; return clash(q, texts) * 4 + clash(q.map(grow), pills) * 2; } };
}
