import { svgIcon } from '../lib/icons.js';
import { measureChart, panelTheme, renderChart } from '../lib/charts.js';

export var lr = (e2) => e2;
var _r = { "#1d1b18": `#f2f3f5`, "#1d1b19": `#eceef2`, "#211e1b": `#eceef2`, "#34302b": `#d3d6dc`, "#1c1a17": `#000000`, "#6b5236": `#000000`, "#5a4123": `#000000`, "#3a2a14": `#000000` };
var vr = { "#ffffff": `#ffffff`, "#e6ddd0": `#2c2f37` };
var yr = 225;
var br = (e2) => {
  let t2 = e2.replace(`#`, ``).toLowerCase();
  return `#${t2.length === 3 ? [...t2].map((e3) => e3 + e3).join(``) : t2}`;
};
function xr(e2) {
  let t2 = parseInt(e2.slice(1), 16), n2 = (t2 >> 16 & 255) / 255, r2 = (t2 >> 8 & 255) / 255, i2 = (t2 & 255) / 255, a2 = Math.max(n2, r2, i2), o2 = Math.min(n2, r2, i2), s2 = a2 - o2, c2 = (a2 + o2) / 2, l2 = 0;
  s2 && (l2 = a2 === n2 ? (r2 - i2) / s2 % 6 : a2 === r2 ? (i2 - n2) / s2 + 2 : (n2 - r2) / s2 + 4, l2 *= 60, l2 < 0 && (l2 += 360));
  let u2 = s2 ? s2 / (1 - Math.abs(2 * c2 - 1)) : 0;
  return { h: l2, s: u2, l: c2, c: s2 };
}
function Sr(e2, t2, n2) {
  let r2 = (1 - Math.abs(2 * n2 - 1)) * t2, i2 = r2 * (1 - Math.abs(e2 / 60 % 2 - 1)), a2 = n2 - r2 / 2, [o2, s2, c2] = e2 < 60 ? [r2, i2, 0] : e2 < 120 ? [i2, r2, 0] : e2 < 180 ? [0, r2, i2] : e2 < 240 ? [0, i2, r2] : e2 < 300 ? [i2, 0, r2] : [r2, 0, i2], l2 = (e3) => Math.round(Math.max(0, Math.min(1, e3 + a2)) * 255).toString(16).padStart(2, `0`);
  return `#${l2(o2)}${l2(s2)}${l2(c2)}`;
}
var Cr = { css: /* @__PURE__ */ new Map(), svg: /* @__PURE__ */ new Map() };
function wr(e2, t2 = `svg`) {
  let n2 = br(e2), r2 = Cr[t2];
  if (r2.has(n2)) return r2.get(n2);
  let i2 = t2 === `svg` && vr[n2] || _r[n2];
  if (!i2) {
    let { h: e3, s: t3, l: r3, c: a2 } = xr(n2);
    if (a2 < 0.045 || a2 < 0.13 && e3 >= 12 && e3 <= 62) {
      let e4;
      e4 = r3 >= 0.918 ? 0.052 + (r3 - 0.918) * 1.05 : r3 >= 0.6 ? 0.115 + (0.918 - r3) * 0.55 : 1 - r3 * 0.9, i2 = Sr(yr, e4 < 0.35 ? 0.13 : 0.07, Math.max(0.03, Math.min(0.96, e4)));
    } else i2 = r3 >= 0.66 ? Sr(e3, Math.min(t3, 0.6) * 0.45, 0.115 + (r3 - 0.66) * 0.16) : r3 >= 0.36 ? n2 : Sr(e3, Math.min(t3, 0.7), 0.8);
  }
  return r2.set(n2, i2), i2;
}
var isDark = () => typeof document < `u` && document.documentElement.dataset.theme === `dark`;
var Er = (e2) => `<!--s-->${e2}<!--/s-->`;
var Dr = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
var Or = /<!--s-->[\s\S]*?<!--\/s-->/g;
var kr = (e2) => e2.replace(Dr, (e3) => e3.slice(1) === e3.slice(1).toLowerCase() || !/[A-F]/.test(e3) ? wr(e3, `svg`) : e3);
export function themeSvg(e2) {
  if (!e2 || !isDark()) return e2;
  let t2 = ``, n2 = 0;
  for (let r2 of e2.matchAll(Or)) t2 += kr(e2.slice(n2, r2.index)) + r2[0], n2 = r2.index + r2[0].length;
  return t2 + kr(e2.slice(n2));
}
var INK = `#000`;
var TEXT = `#1d1b18`;
var jr = `#000`;
// Flat faces: top, left, right. Green is only for the new parts of a step, grey only for stopped parts.
var FACES = { blue: [`#d2ebff`, `#a8d8ff`, `#6db8f2`], yellow: [`#ffeb9c`, `#ffd84a`, `#e8b71c`], purple: [`#ffcfe3`, `#ff9dc4`, `#ec6fa1`], store: [`#ffcfe3`, `#ff9dc4`, `#ec6fa1`], orange: [`#ffd3ba`, `#ffa071`, `#e97a45`], green: [`#c3f3f1`, `#7fe0dd`, `#41bcb8`], slab: [`#ffffff`, `#e8e8e8`, `#c9c9c9`], fresh: [`#a6f5c8`, `#5fe39a`, `#2fbd70`], dead: [`#d8d2c4`, `#c2bba9`, `#a8a08c`] };
var facesOf = (e2, color) => FACES[e2.dead > 0.5 ? `dead` : e2.fresh ? `fresh` : color] || FACES.blue;
export var fixed = (e2) => Math.round(e2 * 100) / 100;
export var iso = (e2, t2, n2 = 0) => [fixed(14 * (e2 + t2)), fixed(7 * (e2 - t2) - n2)];
var Ir = (e2, t2, n2) => {
  let [r2, i2] = iso(e2, t2, n2);
  return `matrix(1 -0.5 0 1 ${r2} ${i2})`;
};
var Lr = (e2, t2, n2) => {
  let [r2, i2] = iso(e2, t2, n2);
  return `matrix(1 0.5 -1 0.5 ${r2} ${i2})`;
};
var Rr = (e2, t2, n2) => {
  let [r2, i2] = iso(e2, t2, n2);
  return `matrix(1 -0.5 1 0.5 ${r2} ${i2})`;
};
export function closedPath(e2, t2) {
  let n2 = e2.length, r2 = (e3) => Array.isArray(t2) ? t2[e3] : t2, i2 = (e3, t3, n3) => {
    let r3 = t3[0] - e3[0], i3 = t3[1] - e3[1], a3 = Math.hypot(r3, i3) || 1, o2 = Math.min(n3, a3 / 2) / a3;
    return [e3[0] + r3 * o2, e3[1] + i3 * o2];
  }, a2 = ``;
  for (let t3 = 0; t3 < n2; t3++) {
    let o2 = e2[(t3 - 1 + n2) % n2], s2 = e2[t3], c2 = e2[(t3 + 1) % n2], l2 = i2(s2, o2, r2(t3)), u2 = i2(s2, c2, r2(t3));
    a2 += `${t3 === 0 ? `M` : `L`}${fixed(l2[0])},${fixed(l2[1])} Q${fixed(s2[0])},${fixed(s2[1])} ${fixed(u2[0])},${fixed(u2[1])} `;
  }
  return a2 + `Z`;
}
export function openPath(e2, t2 = 10) {
  let n2 = `M${fixed(e2[0][0])},${fixed(e2[0][1])}`;
  for (let r3 = 1; r3 < e2.length - 1; r3++) {
    let [i2, a2] = e2[r3 - 1], [o2, s2] = e2[r3], [c2, l2] = e2[r3 + 1], u2 = Math.hypot(o2 - i2, s2 - a2), d2 = Math.hypot(c2 - o2, l2 - s2);
    if (u2 < 0.01 || d2 < 0.01) continue;
    let f2 = Math.min(t2, u2 / 2, d2 / 2), p2 = o2 + (i2 - o2) / u2 * f2, m2 = s2 + (a2 - s2) / u2 * f2, h2 = o2 + (c2 - o2) / d2 * f2, g2 = s2 + (l2 - s2) / d2 * f2;
    n2 += ` L${fixed(p2)},${fixed(m2)} Q${fixed(o2)},${fixed(s2)} ${fixed(h2)},${fixed(g2)}`;
  }
  let r2 = e2[e2.length - 1];
  return n2 + ` L${fixed(r2[0])},${fixed(r2[1])}`;
}
function Vr([e2, t2], n2) {
  let r2 = 0;
  for (let i2 = 0; i2 < n2.length; i2++) {
    let [a2, o2] = n2[i2], [s2, c2] = n2[(i2 + 1) % n2.length], l2 = (s2 - a2) * (t2 - o2) - (c2 - o2) * (e2 - a2);
    if (!(Math.abs(l2) < 1e-9)) {
      if (r2 === 0) r2 = Math.sign(l2);
      else if (Math.sign(l2) !== r2) return false;
    }
  }
  return true;
}
export function trimStart(e2, t2, n2) {
  if (!t2 || !Vr(e2[0], t2)) return e2;
  for (let r2 = 0; r2 < e2.length - 1; r2++) {
    let i2 = e2[r2], a2 = e2[r2 + 1];
    if (Vr(a2, t2)) continue;
    let o2 = 0, s2 = 1;
    for (let e3 = 0; e3 < 30; e3++) {
      let e4 = (o2 + s2) / 2;
      Vr([i2[0] + (a2[0] - i2[0]) * e4, i2[1] + (a2[1] - i2[1]) * e4], t2) ? o2 = e4 : s2 = e4;
    }
    let c2 = Math.hypot(a2[0] - i2[0], a2[1] - i2[1]) || 1, l2 = Math.min(1, s2 + n2 / c2);
    return [[i2[0] + (a2[0] - i2[0]) * l2, i2[1] + (a2[1] - i2[1]) * l2], ...e2.slice(r2 + 1)];
  }
  return e2;
}
export var trimEnd = (e2, t2, n2) => trimStart([...e2].reverse(), t2, n2).reverse();
var Wr = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;
var Kr = () => ``;
export function svgDefs() {
  return `
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFD84A"/><stop offset="1" stop-color="#FFD84A"/>
    </linearGradient>
    <linearGradient id="screen-glare" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="cyl-sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".3" stop-color="#fff" stop-opacity=".35"/>
      <stop offset=".55" stop-color="#fff" stop-opacity=".05"/>
      <stop offset="1" stop-color="#4B2F6B" stop-opacity=".08"/>
    </linearGradient>
    <filter id="blur-sm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="blur-md" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="blur-lg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6.5"/></filter>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
    <marker id="arrow" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M1,1.2 L9,5 L1,8.8 Z" fill="${INK}" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
    </marker>
    <marker id="arrow-muted" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth">
      <path d="M1,1.2 L9,5 L1,8.8 Z" fill="#a59c90" stroke="#a59c90" stroke-width="1" stroke-linejoin="round"/>
    </marker>
    <pattern id="iso-grid" patternUnits="userSpaceOnUse" width="28" height="14"></pattern>`;
}
var Yr = (e2) => Math.max(0, Math.min(1, e2));
var Xr = { paper: { bg: `#ffffff`, fg: TEXT }, red: { bg: `#ffb8ad`, fg: `#5c0f06` }, green: { bg: `#a6f5c8`, fg: `#06401f` }, amber: { bg: `#ffe27a`, fg: `#4a3500` }, violet: { bg: `#ffcfe3`, fg: `#5a0f35` }, gray: { bg: `#ece6d8`, fg: `#4a453b` } };
var Zr = { paper: { bg: `#0E1015`, fg: `#F2F3F5`, line: `#C5C8D0` }, red: { bg: `#2B1517`, fg: `#FFD9D5`, line: `#EF6A61`, icon: `#FF8D84` }, green: { bg: `#11261A`, fg: `#DDF6DB`, line: `#5CC86B`, icon: `#7EE08A` }, amber: { bg: `#2A2112`, fg: `#FFE7B8`, line: `#E3AE3C`, icon: `#F6C656` }, violet: { bg: `#211C36`, fg: `#E6DDFF`, line: `#9D88E2`, icon: `#B9A7F6` }, gray: { bg: `#16181E`, fg: `#B4B8C3`, line: `#5B5F6A`, icon: `#9498A4` } };
var Qr = (e2) => {
  let t2 = isDark() ? Zr : Xr;
  return t2[e2] || t2.paper;
};
var $r = /^[\u0000-\u058F\u1E00-\u1FFF\u2000-\u2BFF\u2E00-\u2E7F]*$/u;
var ei = /* @__PURE__ */ new Map();
var ti = null;
var ni = ``;
// Widths of the characters 32 to 126 of Bricolage Grotesque (weight 700, size 1000). The server and the browser use the same numbers.
var WIDTHS = [231, 291, 360, 626, 641, 977, 755, 178, 321, 316, 436, 528, 196, 352, 233, 361, 665, 347, 603, 606, 624, 610, 657, 509, 656, 652, 244, 221, 528, 528, 528, 421, 987, 698, 683, 680, 700, 621, 593, 721, 723, 294, 374, 687, 509, 940, 776, 722, 646, 724, 679, 652, 570, 728, 674, 986, 697, 641, 571, 324, 357, 319, 572, 555, 283, 586, 638, 566, 638, 581, 399, 601, 631, 277, 281, 590, 274, 946, 631, 609, 638, 638, 434, 544, 397, 622, 572, 863, 569, 602, 525, 349, 271, 342, 528];
export var textWidth = (e2, t2) => {
  if (e2 = String(e2), $r.test(e2) || typeof document > `u`) {
    let n3 = 0;
    for (let c2 of e2) n3 += WIDTHS[c2.charCodeAt(0) - 32] ?? 640;
    return n3 * t2 / 985;
  }
  let n2 = `${t2}|${e2}`, r2 = ei.get(n2);
  return r2 === void 0 && (ti || (ti = document.createElement(`canvas`).getContext(`2d`), ni = getComputedStyle(document.documentElement).getPropertyValue(`--font`).trim() || `sans-serif`), ti.font = `700 ${t2}px ${ni}`, r2 = ti.measureText(e2).width, ei.set(n2, r2)), r2;
};
// The name of a part, below it: a large name and a small second line. Returns the drawing and its box.
function nameBelow(cx, y, name, detail = ``, fade = 1, scale = 1) {
  const lines = [], add = (text, size, weight) => text && lines.push({ text, size: Math.max(size * 0.74, Math.min(size, size * NAME_MAX * scale / (textWidth(plain(text), size) || 1))), weight });
  for (const text of [].concat(name || [])) add(text, 14 * scale, 800);
  add(detail, 12 * scale, 600);
  if (!lines.length) return { svg: ``, box: null };
  let at = y + 4, half = 0, svg = ``;
  for (const { text, size, weight } of lines) at += size, half = Math.max(half, textWidth(plain(text), size) / 2), svg += `<text x="${fixed(cx)}" y="${fixed(at)}" text-anchor="middle" font-size="${fixed(size)}" font-weight="${weight}" fill="${TEXT}">${text}</text>`, at += 1;
  return { svg: `<g class="name" opacity="${fixed(fade)}">${svg}</g>`, box: [cx - half - 2, y + 4, cx + half + 2, at + 2.5] };
}
const NAME_MAX = 126, plain = (text) => String(text).replace(/&[a-z#0-9]+;/gi, `M`);
// A second line that starts with a capital letter is a part of the name.
const nameParts = (label = [], sub = ``) => {
  const [first = ``, second = ``] = label;
  if (!second) return [first, sub];
  if (sub || /^[A-Z]/.test(second)) return [textWidth(`${first} ${second}`, 14) <= NAME_MAX ? `${first} ${second}` : [first, second], sub];
  return [first, second];
};
// The smallest convex shape round the points. Arrows stop at it, so they do not cross the name.
function hull(points) {
  const p2 = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (list) => {
    const out = [];
    for (const c of list) { while (out.length > 1 && (out.at(-1)[0] - out.at(-2)[0]) * (c[1] - out.at(-2)[1]) - (out.at(-1)[1] - out.at(-2)[1]) * (c[0] - out.at(-2)[0]) <= 0) out.pop(); out.push(c); }
    return out.slice(0, -1);
  };
  return [...half(p2), ...half(p2.reverse())];
}
const withName = (points, box) => (box ? hull([...points, [box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]]) : points);
const joinBounds = (b, box) => (box ? [Math.min(b[0], box[0] - 4), Math.min(b[1], box[1]), Math.max(b[2], box[2] + 4), Math.max(b[3], box[3] + 4)] : b);
export function pill(e2, t2, n2, { tone: r2 = `paper`, size: i2 = 10.5, icon: o2 = null } = {}) {
  let s2 = Qr(r2), c2 = o2 ? 15 : 0, { lines: l2, tw: u2, h: d2 } = oi(n2, i2), f2 = u2 + 18 + c2, p2 = e2 - f2 / 2, m2 = t2 - d2 / 2, h2 = ai(i2), g2 = l2.map((e3, n3) => `<text x="${fixed(p2 + 9 + c2 + u2 / 2)}" y="${fixed(t2 + i2 * 0.36 + (n3 - (l2.length - 1) / 2) * h2)}" text-anchor="middle" font-size="${i2}" font-weight="700" fill="${s2.fg}"${Kr(e3)}>${e3}</text>`).join(``);
  return `
    <g class="pill">
      <rect x="${fixed(p2 + 2)}" y="${fixed(m2 + 2.5)}" width="${fixed(f2)}" height="${d2}" rx="6" fill="${jr}"/>
      <rect x="${fixed(p2)}" y="${fixed(m2)}" width="${fixed(f2)}" height="${d2}" rx="6" class="lb" fill="${s2.bg}" stroke="${s2.line || INK}" stroke-width="1.8"/>
      ${o2 ? svgIcon(o2, p2 + 9 + 6, t2, 12, { stroke: 2.2, color: s2.icon || s2.fg }) : ``}
      ${g2}
    </g>`;
}
var ai = (e2) => Math.round(e2 * 1.3);
export function oi(e2, t2) {
  let n2 = String(e2).split(`
`);
  return { lines: n2, tw: Math.max(...n2.map((e3) => textWidth(e3, t2))), h: 21 + (n2.length - 1) * ai(t2) };
}
var si = (e2) => Math.max(0, e2.cpu >= 0 ? 43 : 0, ...(e2.tags || []).map((e3) => (textWidth(e3.text, 10.5) + 18 + (e3.icon ? 15 : 0)) / 2));
var ci = (e2, t2, n2) => n2 ? [Math.min(e2[0], t2 - n2 - 5), e2[1], Math.max(e2[2], t2 + n2 + 5), e2[3]] : e2;
function li(e2, t2, n2) {
  let r2 = Math.round(Yr(n2) * 100), i2 = n2 < 0.6 ? `#7fc278` : n2 < 0.85 ? `#efb041` : `#e5534b`, o2 = e2 - 43, s2 = t2 - 21 / 2, c2 = o2 + 23, l2 = Qr(`paper`);
  return `
    <g class="pill">
      <rect x="${fixed(o2 + 2)}" y="${fixed(s2 + 2.5)}" width="86" height="21" rx="6" fill="${jr}"/>
      <rect x="${fixed(o2)}" y="${fixed(s2)}" width="86" height="21" rx="6" class="lb" fill="${l2.bg}" stroke="${l2.line || INK}" stroke-width="1.8"/>
      ${svgIcon(`cpu`, o2 + 13, t2, 11, { stroke: 2.2, color: `#6f6961` })}
      <rect x="${fixed(c2)}" y="${fixed(t2 - 3.5)}" width="28" height="7" rx="3.5" fill="#e6ddd0"/>
      <rect x="${fixed(c2)}" y="${fixed(t2 - 3.5)}" width="${fixed(Math.max(3, 28 * Yr(n2)))}" height="7" rx="3.5" fill="${i2}"/>
      <text x="${fixed(o2 + 86 - 9)}" y="${fixed(t2 + 3.6)}" text-anchor="end" font-size="10.5" font-weight="800" fill="${INK}">${r2}%</text>
    </g>`;
}
var ui = (e2, t2, n2) => {
  let r2 = Math.hypot(t2[0] - e2[0], t2[1] - e2[1]) || 1, i2 = Math.min(0.4, n2 / r2);
  return [e2[0] + (t2[0] - e2[0]) * i2, e2[1] + (t2[1] - e2[1]) * i2];
};
function di({ x0: e2, x1: t2, y0: n2, y1: r2, h: i2, radius: a2 = 9 }) {
  let o2 = iso(e2, r2, i2), s2 = iso(t2, r2, i2), c2 = iso(t2, n2, i2), l2 = iso(e2, n2, i2), u2 = iso(t2, r2, 0), d2 = iso(t2, n2, 0), f2 = iso(e2, n2, 0), p2 = Math.max(1, Math.min(a2, i2 / 2 - 0.5)), m2 = iso((e2 + t2) / 2, (n2 + r2) / 2, i2)[1], h2 = [o2, s2, u2, d2, f2, l2];
  return { T: o2, R: s2, B: c2, L: l2, Rd: u2, Bd: d2, Ld: f2, ty: m2, outline: h2, sil: closedPath(h2, [a2 + 1, p2, p2, a2 + 3, p2, p2]), top: closedPath([o2, s2, c2, l2], [a2 + 1, p2, 6, p2]), sheen: closedPath([o2, s2, c2, l2].map(([e3, t3]) => [e3, t3 - 3 + (t3 - m2) * -0.25]), [a2 + 1, p2, 6, p2]), right: closedPath([c2, s2, u2, d2], [6, p2, p2, a2 + 3]), bevel: openPath([ui(l2, c2, p2 * 0.75), c2, ui(s2, c2, p2 * 0.75)], 8) };
}
function pi(e2, [top, left, right], sw = 2.6) {
  return Er(`<path d="${e2.sil}" fill="${left}"/><path d="${e2.right}" fill="${right}"/><path d="${e2.top}" fill="${top}"/><path d="M${e2.B} L${e2.Bd}" stroke="${INK}" stroke-width="${sw}"/><path d="${e2.top}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/><path d="${e2.sil}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`);
}
// The hard shadow. It gets weaker while a part is in the air.
var mi = (e2, t2, n2) => Er(`<path d="${e2.sil}" transform="translate(5 ${fixed(5 + n2)})" fill="${INK}" opacity="${fixed(1 - Math.min(1, n2 / 60))}"/>`);
var hi = (e2, t2 = [0, 0, 0, 0]) => {
  let n2 = e2.map((e3) => e3[0]), r2 = e2.map((e3) => e3[1]);
  return [Math.min(...n2) - t2[0], Math.min(...r2) - t2[1], Math.max(...n2) + t2[2], Math.max(...r2) + t2[3]];
};
var gi = { server: (e2, t2, n2 = 1) => `
    <g transform="translate(${fixed(e2)} ${fixed(t2)}) scale(${n2})" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round">
      <rect x="-11" y="-10" width="22" height="8.5" rx="2.2"/>
      <rect x="-11" y="1.5" width="22" height="8.5" rx="2.2"/>
      <path d="M-6.5 -5.75h.01M-6.5 5.75h.01" stroke-width="2.6"/>
      <path d="M1 -5.75h5.5M1 5.75h5.5"/>
    </g>`, balancer: (e2, t2, n2 = 1) => svgIcon(`split`, e2, t2, 24 * n2, { stroke: 2 }) };
var _i = { s: 4, h: 36, color: `blue`, glyph: `server`, label: [], sub: ``, heat: 0, dead: 0, dim: 0, opacity: 1, lift: 0, cpu: -1, tags: [], pills: `above` };
function vi(e2) {
  let t2 = e2.s / 2, n2 = di({ x0: e2.x - t2, x1: e2.x + t2, y0: e2.y - t2, y1: e2.y + t2, h: e2.h, radius: e2.radius ?? 9 }), r2 = e2.lift, i2 = n2.T[0], o2 = n2.ty, sc2 = e2.s / 4, stopped = e2.dead > 0.5;
  let [name, detail] = nameParts(e2.label, e2.sub), named = nameBelow(i2, n2.Bd[1], name, detail, e2.labelFade ?? 1, e2.ns), size = 34 * sc2;
  let glyph = gi[e2.glyph] ? gi[e2.glyph](0, 0, size / 24) : e2.glyph ? svgIcon(e2.glyph, 0, 0, size, { stroke: 2 }) : ``, faces = facesOf(e2, e2.color), body = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(n2, e2.h, r2)}
      <g transform="translate(0 ${fixed(-r2)})">
        ${e2.heat > 0.01 ? `<g class="pulse">${Er(`<path d="${n2.sil}" fill="none" stroke="#f0321e" stroke-width="11" stroke-linejoin="round" opacity="${fixed(e2.heat * 0.8)}"/>`)}</g>` : ``}
        ${pi(n2, faces)}
        ${e2.heat > 0.01 ? Er(`<path d="${n2.sil}" fill="#f0321e" opacity="${fixed(e2.heat * 0.42)}"/>`) : ``}
        ${Er(`<g transform="matrix(1 0.5 -1 0.5 ${fixed(i2)} ${fixed(o2)})" opacity="${stopped ? 0.35 : 1}">${glyph}</g>${e2.dead > 0.01 ? `<path d="M${fixed(i2 - 14 * sc2)},${fixed(o2 - 14 * sc2)} l${fixed(28 * sc2)},${fixed(28 * sc2)} m0,${fixed(-28 * sc2)} l${fixed(-28 * sc2)},${fixed(28 * sc2)}" stroke="#f0321e" stroke-width="${fixed(7 * sc2)}" stroke-linecap="round" opacity="${fixed(e2.dead)}"/>` : ``}`)}
        ${named.svg}
      </g>
    </g>`, over = ``, below = e2.pills === `below`, y2 = below ? (named.box ? named.box[3] : n2.Bd[1]) - r2 + 16 : n2.T[1] - r2 - 17, pills = [];
  e2.cpu >= 0 && pills.push(li(i2, 0, e2.cpu));
  for (let t3 of e2.tags || []) pills.push(`<g opacity="${fixed(e2.tagFade ?? 1)}">${pill(i2, 0, t3.text, t3)}</g>`);
  for (let e3 of pills) over += `<g transform="translate(0 ${fixed(y2)})">${e3}</g>`, y2 += below ? 26 : -26;
  let bottom = named.box ? named.box[3] - n2.Bd[1] : 0;
  return { body: e2.dim > 0.01 ? `<g opacity="${fixed(1 - e2.dim * 0.55)}">${body}</g>` : body, over: over ? `<g opacity="${fixed(e2.opacity)}">${over}</g>` : ``, solid: n2.outline, name: named.box, poly: withName(n2.outline, named.box).map(([e3, t3]) => [e3, t3 - r2]), bounds: joinBounds(ci(hi(n2.outline, below ? [8, 8, 12, 14 + bottom + pills.length * 26] : [8, 8 + Math.max(pills.length, 1) * 26, 12, 14]), i2, si(e2)), named.box) };
}
var yi = { count: 0, label: ``, opacity: 1, lift: 0 };
var bi = [`#ff6a4d`, `#a8d8ff`, `#7fe0dd`, `#ff9dc4`, `#ffd84a`];
var xi = 1.75;
var Si = (e2, t2) => {
  let n2 = Math.sin(e2 * 127.1 + t2 * 311.7) * 43758.5453;
  return n2 - Math.floor(n2);
};
function Ci(e2, t2, n2, r2, i2) {
  let [a2, o2] = iso(e2, t2, n2), s2 = (0.35 + 0.65 * r2) * 1.3;
  return `
    <g opacity="${fixed(r2)}" transform="translate(${fixed(a2)} ${fixed(o2 - (1 - r2) * 10)}) scale(${fixed(s2)})">
      <path d="M-5.2,0 V-9 A5.2,5.2 0 0 1 5.2,-9 V0 A5.2,2.4 0 0 1 -5.2,0 Z" fill="${i2}" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="0" cy="-17.6" r="4.3" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
    </g>`;
}
function wi(e2) {
  let t2 = di({ x0: e2.x0, x1: e2.x1, y0: e2.y0, y1: e2.y1, h: 10, radius: 8 }), n2 = (e2.x0 + e2.x1) / 2, r2 = (e2.y0 + e2.y1) / 2, i2 = (e2.x1 - e2.x0) / 2 - 0.85, a2 = (e2.y1 - e2.y0) / 2 - 0.85, o2 = Math.floor(i2 / xi), s2 = Math.floor(a2 / xi), c2 = [];
  for (let e3 = -o2; e3 <= o2; e3++) for (let t3 = -s2; t3 <= s2; t3++) c2.push({ i: e3, j: t3, key: Math.abs(e3) + Si(e3, t3) * 1.6 });
  c2.sort((e3, t3) => e3.key - t3.key);
  let l2 = c2.map((t3, n3) => ({ ...t3, a: Yr(e2.count - n3) })).filter((e3) => e3.a > 0.01).sort((e3, t3) => e3.i - e3.j - (t3.i - t3.j)).map((e3) => Ci(n2 + e3.i * xi, r2 + e3.j * xi, 10, e3.a, bi[Math.abs(e3.i * 3 + e3.j * 7) % bi.length])).join(``), u2 = e2.lift, named = nameBelow(t2.Bd[0], t2.Bd[1], e2.label, ``, e2.labelFade ?? 1, e2.ns), d2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(t2, 10, u2)}
      <g transform="translate(0 ${fixed(-u2)})">
        ${pi(t2, facesOf(e2, `slab`), 2.2)}
        ${Er(l2)}
        ${named.svg}
      </g>
    </g>`;
  return { body: d2, over: ``, solid: t2.outline, name: named.box, poly: withName(t2.outline, named.box).map(([e3, t3]) => [e3, t3 - u2]), bounds: joinBounds(hi(t2.outline, [8, 34, 12, 12]), named.box) };
}
var Ti = { s: 6, h: 90, opacity: 1, label: `` };
function Ei(e2) {
  let t2 = e2.x - e2.s / 2, n2 = e2.x + e2.s / 2, r2 = e2.y - e2.s / 2, i2 = e2.y + e2.s / 2, a2 = (e3, t3, n3) => iso(e3, t3, n3), o2 = (e3, t3, n3) => `<path d="M${e3[0]},${e3[1]} L${t3[0]},${t3[1]}" stroke="${INK}" stroke-opacity="${n3 ? 0.22 : 0.55}" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>`, s2 = [a2(t2, r2, e2.h), a2(t2, i2, e2.h), a2(n2, i2, e2.h), a2(n2, r2, e2.h)], c2 = [a2(t2, r2, 0), a2(t2, i2, 0), a2(n2, i2, 0), a2(n2, r2, 0)], l2 = [o2(s2[0], s2[1]), o2(s2[1], s2[2]), o2(s2[2], s2[3]), o2(s2[3], s2[0]), o2(c2[0], c2[3]), o2(c2[3], c2[2]), o2(s2[0], c2[0]), o2(s2[2], c2[2]), o2(s2[3], c2[3]), o2(c2[0], c2[1], true), o2(c2[1], c2[2], true), o2(s2[1], c2[1], true)].join(``), [u2, d2] = s2[2], f2 = textWidth(e2.label, 10.5) + 33;
  return { body: `<g opacity="${fixed(e2.opacity)}">${l2}</g>`, over: e2.label ? `<g opacity="${fixed(e2.opacity)}">${pill(u2 + 14 + f2 / 2, d2 + 18, e2.label, { tone: `gray`, icon: `alert` })}</g>` : ``, poly: null, bounds: hi([...s2, ...c2, [u2 + 22 + f2, d2]], [8, 30, 8, 8]) };
}
function Di(e2 = [], t2, n2) {
  let r2 = Math.max(0, ...e2.map((e3) => (textWidth(e3.text, 10.5) + 18 + (e3.icon ? 15 : 0)) / 2)), i2 = n2.map((e3) => e3[0]), a2 = Math.max(8, Math.min(...i2) - (t2 - r2) + 8), o2 = Math.max(8, t2 + r2 + 8 - Math.max(...i2));
  return [a2, 18 + e2.length * 26, o2, 12];
}
function Oi({ x0: e2, x1: t2, y0: n2, y1: r2, z0: i2, z1: a2 }, { top: o2, front: s2, left: c2, sw: l2 = 1.5, r: u2 = 2 }) {
  let d2 = [iso(e2, n2, a2), iso(e2, r2, a2), iso(t2, r2, a2), iso(t2, n2, a2)], f2 = [iso(t2, n2, a2), iso(t2, r2, a2), iso(t2, r2, i2), iso(t2, n2, i2)], p2 = [iso(e2, n2, a2), iso(t2, n2, a2), iso(t2, n2, i2), iso(e2, n2, i2)], m2 = [iso(e2, n2, a2), iso(e2, r2, a2), iso(t2, r2, a2), iso(t2, r2, i2), iso(t2, n2, i2), iso(e2, n2, i2)];
  return `
    <path d="${closedPath(p2, u2)}" fill="${c2}"/>
    <path d="${closedPath(f2, u2)}" fill="${s2}"/>
    <path d="${closedPath(d2, u2)}" fill="${o2}"/>
    <path d="${closedPath(m2, u2)}" fill="none" stroke="${INK}" stroke-width="${l2}" stroke-linejoin="round"/>`;
}
var ki = { w: 6, d: 6, label: ``, tags: [], opacity: 1, lift: 0 };
function Ai(e2) {
  let t2 = e2.x - e2.d / 2, n2 = e2.x + e2.d / 2, r2 = e2.y - e2.w / 2, i2 = e2.y + e2.w / 2, a2 = di({ x0: t2, x1: n2, y0: r2, y1: i2, h: 16, radius: 9 }), o2 = { x0: t2 + 0.7, x1: t2 + 1.05, y0: r2 + 0.9, y1: i2 - 0.9, z0: 19, z1: 66 }, s2 = { x0: o2.x1, x1: o2.x1 + 2.7, y0: o2.y0, y1: o2.y1, z0: 16, z1: 19 }, c2 = (o2.y1 - o2.y0) * 14, l2 = o2.z1 - o2.z0, u2 = ``, d2 = Math.floor((c2 - 6) / 4.7);
  for (let e3 = 0; e3 < 4; e3++) for (let t3 = 0; t3 < d2; t3++) u2 += `<rect x="${fixed(3 + t3 * 4.7)}" y="${fixed(2.5 + e3 * 4.3)}" width="3.8" height="3.3" rx=".7"/>`;
  let f2 = c2 - 6.8, p2 = l2 - 8, m2 = `
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="${fixed(p2)}" rx="1.5" fill="#ffffff"/>
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="7" rx="1.5" fill="#a8d8ff"/>
    <circle cx="6.6" cy="6.9" r="1" fill="#E5534B"/><circle cx="9.6" cy="6.9" r="1" fill="#EFB041"/><circle cx="12.6" cy="6.9" r="1" fill="#7FC278"/>
    <rect x="16" y="5" width="${fixed(f2 - 16)}" height="3.8" rx="1.9" fill="#ffffff"/>
    <rect x="7" y="14.5" width="${fixed(f2 - 7.2)}" height="12" rx="1.5" fill="url(#screen)"/>
    <rect x="7" y="29.5" width="${fixed((f2 - 7.2) * 0.62)}" height="2.6" rx="1.3" fill="#c9c9c9"/>
    <rect x="7" y="34" width="${fixed((f2 - 7.2) * 0.8)}" height="2.6" rx="1.3" fill="#c9c9c9"/>
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="${fixed(p2)}" rx="1.5" fill="url(#screen-glare)"/>`, h2 = e2.lift, named = nameBelow(a2.Bd[0], a2.Bd[1], e2.label, ``, e2.labelFade ?? 1, e2.ns);
  if (e2.form === `phone`) return ji(e2, a2, 16);
  let g2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(a2, 16, h2)}
      <g transform="translate(0 ${fixed(-h2)})">
        ${pi(a2, facesOf(e2, `slab`), 2.2)}
        ${Er(`${Oi(s2, { top: `#efeae4`, front: `#cfc8c0`, left: `#ddd6ce`, r: 2.5, sw: 1.8 })}
        <g transform="${Rr(s2.x0 + 0.15, s2.y0, s2.z1)}" fill="#fbf8f4" stroke="#b9b1a7" stroke-width=".55">
          ${u2}
          <rect x="${fixed(c2 / 2 - 10)}" y="21.5" width="20" height="9" rx="1.6"/>
        </g>
        ${Oi(o2, { top: `#4a4a4a`, front: `#1a1a1a`, left: `#333333`, r: 3, sw: 2 })}
        <g transform="${Ir(o2.x1, o2.y0, o2.z1)}">${m2}</g>`)}
        ${named.svg}
      </g>
    </g>`, [y2, b2] = iso(o2.x0, (o2.y0 + o2.y1) / 2, o2.z1), x2 = ``, ee2 = b2 - 22;
  for (let t3 of e2.tags || []) x2 += `<g transform="translate(0 ${fixed(ee2)})" opacity="${fixed(e2.tagFade ?? 1)}">${pill(y2, 0, t3.text, t3)}</g>`, ee2 -= 26;
  return x2 = x2 ? `<g opacity="${fixed(e2.opacity)}" transform="translate(0 ${fixed(-h2)})">${x2}</g>` : ``, { body: g2, over: x2, solid: a2.outline, name: named.box, poly: withName(a2.outline, named.box).map(([e3, t3]) => [e3, t3 - h2]), bounds: joinBounds(hi([...a2.outline, [y2, b2]], Di(e2.tags, y2, a2.outline)), named.box) };
}
function ji(e2, t2, n2) {
  let r2 = { x0: e2.x - 0.2, x1: e2.x + 0.25, y0: e2.y - 1.2, y1: e2.y + 1.2, z0: n2 + 1, z1: n2 + 64 }, i2 = (r2.y1 - r2.y0) * 14, a2 = r2.z1 - r2.z0, o2 = i2 - 5, s2 = `
    <rect x="2.5" y="2.5" width="${fixed(o2)}" height="${fixed(a2 - 5)}" rx="3.5" fill="#ffffff"/>
    <rect x="${fixed(i2 / 2 - 4)}" y="3.6" width="8" height="2.2" rx="1.1" fill="#1a1a1a"/>
    <rect x="2.5" y="8" width="${fixed(o2)}" height="7" fill="#a8d8ff"/>
    <rect x="5" y="19" width="${fixed(o2 * 0.62)}" height="7" rx="3" fill="#e8e8e8"/>
    <rect x="${fixed(2.5 + o2 * 0.32)}" y="29" width="${fixed(o2 * 0.6)}" height="7" rx="3" fill="#ff9dc4"/>
    <rect x="5" y="39" width="${fixed(o2 * 0.5)}" height="7" rx="3" fill="#e8e8e8"/>
    <rect x="5" y="${fixed(a2 - 12)}" width="${fixed(o2 - 5)}" height="5" rx="2.5" fill="#a8d8ff"/>
    <rect x="2.5" y="2.5" width="${fixed(o2)}" height="${fixed(a2 - 5)}" rx="3.5" fill="url(#screen-glare)"/>`, c2 = e2.lift, named = nameBelow(t2.Bd[0], t2.Bd[1], e2.label, ``, e2.labelFade ?? 1, e2.ns), l2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(t2, n2, c2)}
      <g transform="translate(0 ${fixed(-c2)})">
        ${pi(t2, facesOf(e2, `slab`), 2.2)}
        ${Er(`${Oi(r2, { top: `#4a4a4a`, front: `#1a1a1a`, left: `#333333`, r: 3.5, sw: 2 })}
        <g transform="${Ir(r2.x1, r2.y0, r2.z1)}">${s2}</g>`)}
        ${named.svg}
      </g>
    </g>`, [f2, p2] = iso(r2.x0, e2.y, r2.z1), m2 = ``, h2 = p2 - 20;
  for (let t3 of e2.tags || []) m2 += `<g transform="translate(0 ${fixed(h2)})" opacity="${fixed(e2.tagFade ?? 1)}">${pill(f2, 0, t3.text, t3)}</g>`, h2 -= 26;
  return m2 = m2 ? `<g opacity="${fixed(e2.opacity)}" transform="translate(0 ${fixed(-c2)})">${m2}</g>` : ``, { body: l2, over: m2, solid: t2.outline, name: named.box, poly: withName(t2.outline, named.box).map(([e3, t3]) => [e3, t3 - c2]), bounds: joinBounds(hi([...t2.outline, [f2, p2]], Di(e2.tags, f2, t2.outline)), named.box) };
}
var Mi = { r: 1.95, h: 32, glyph: `database`, label: ``, tags: [], opacity: 1, lift: 0, heat: 0, cpu: -1 };
function Ni(e2) {
  let t2 = Math.SQRT2 * 14 * e2.r, n2 = t2 / 2, [r2, i2] = iso(e2.x, e2.y, 0), o2 = e2.lift, s2 = i2 - o2, c2 = s2 - e2.h, l2 = `M${fixed(r2 - t2)},${fixed(c2)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(s2)} V${fixed(c2)} Z`, u2 = `M${fixed(r2 - t2)},${fixed(c2)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(s2)} V${fixed(c2)}`, d2 = 1 - Math.min(1, o2 / 140) * 0.85, f2 = e2.cpu >= 0 ? Yr(e2.cpu) : 0, p2 = ``;
  if (f2 > 4e-3) {
    let i3 = s2 - f2 * e2.h, [a2, o3] = e2.cpu < 0.6 ? [`#cfe8c0`, `#5fa95a`] : e2.cpu < 0.85 ? [`#f9dca3`, `#d99a2b`] : [`#f5bdb2`, `#d9473d`], c3 = `M${fixed(r2 - t2)},${fixed(i3)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(i3)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 1 ${fixed(r2 - t2)},${fixed(s2)} Z`, l3 = `M${fixed(r2 - t2 + 1)},${fixed(i3)} A${fixed(t2 - 1)},${fixed(n2 - 0.5)} 0 0 0 ${fixed(r2 + t2 - 1)},${fixed(i3)}`;
    p2 = `
      <path d="${c3}" fill="${a2}" opacity=".92"/>
      ${f2 < 0.995 ? `<path d="${l3}" fill="none" stroke="${o3}" stroke-width="1.6" stroke-linecap="round"/>` : ``}`;
  }
  let [top, left, right] = facesOf(e2, e2.color || `purple`), named = nameBelow(r2, i2 + n2, e2.label, ``, e2.labelFade ?? 1, e2.ns), arc = `<ellipse cx="${fixed(r2)}" cy="${fixed(c2)}" rx="${fixed(t2)}" ry="${fixed(n2)}"`;
  let m2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${Er(`<path d="M${fixed(r2 - t2)},${fixed(c2)} A${fixed(t2)},${fixed(n2)} 0 0 1 ${fixed(r2 + t2)},${fixed(c2)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 1 ${fixed(r2 - t2)},${fixed(s2)} Z" transform="translate(5 ${fixed(5 + o2)})" fill="${INK}" opacity="${fixed(1 - Math.min(1, o2 / 60))}"/>`)}
      ${e2.heat > 0.01 ? `<g class="pulse">${Er(`<path d="${l2}" fill="none" stroke="#f0321e" stroke-width="11" stroke-linejoin="round" opacity="${fixed(e2.heat * 0.8)}"/>`)}</g>` : ``}
      ${Er(`<path d="${l2}" fill="${left}"/><path d="M${fixed(r2)},${fixed(c2)} V${fixed(s2 + n2)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(s2)} V${fixed(c2)} Z" fill="${right}"/>
      ${p2}
      <path d="${u2}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${arc} fill="${top}" stroke="${INK}" stroke-width="2.6"/>
      <g transform="matrix(1 0.5 -1 0.5 ${fixed(r2)} ${fixed(c2)})">${svgIcon(e2.glyph, 0, 0, 24, { stroke: 2 })}</g>
      ${e2.dead > 0.01 ? `<path d="M${fixed(r2 - 13)},${fixed(c2 - 13)} l26,26 m0,-26 l-26,26" stroke="#f0321e" stroke-width="7" stroke-linecap="round" opacity="${fixed(e2.dead)}"/>` : ``}`)}
      <g transform="translate(0 ${fixed(-o2)})">${named.svg}</g>
    </g>`, g2 = ``, _2 = c2 - n2 - 15, v2 = [];
  e2.cpu >= 0 && v2.push(li(r2, 0, e2.cpu));
  for (let t3 of e2.tags || []) v2.push(`<g opacity="${fixed(e2.tagFade ?? 1)}">${pill(r2, 0, t3.text, t3)}</g>`);
  for (let e3 of v2) g2 += `<g transform="translate(0 ${fixed(_2)})">${e3}</g>`, _2 -= 26;
  g2 = g2 ? `<g opacity="${fixed(e2.opacity)}">${g2}</g>` : ``;
  let y2 = [];
  for (let e3 = 0; e3 <= 8; e3++) y2.push([r2 - t2 * Math.cos(Math.PI * e3 / 8), c2 - n2 * Math.sin(Math.PI * e3 / 8)]);
  for (let e3 = 0; e3 <= 8; e3++) y2.push([r2 + t2 * Math.cos(Math.PI * e3 / 8), s2 + n2 * Math.sin(Math.PI * e3 / 8)]);
  return { body: m2, over: g2, solid: y2, name: named.box, poly: withName(y2, named.box && named.box.map((v, k) => (k % 2 ? v - o2 : v))), bounds: joinBounds(ci([r2 - t2 - 8, c2 - n2 - 12 - v2.length * 26, r2 + t2 + 12, s2 + n2 + 12], r2, si(e2)), named.box) };
}
var Pi = { label: ``, opacity: 1 };
function Fi(e2) {
  let t2 = [iso(e2.x0, e2.y0), iso(e2.x0, e2.y1), iso(e2.x1, e2.y1), iso(e2.x1, e2.y0)], n2 = e2.label ? `<text transform="${Lr(e2.x0 + 0.9, e2.y0 + 0.55, 0)}" font-size="10.5" font-weight="800" letter-spacing="1.6" fill="#6f6961">${e2.label}</text>` : ``;
  return { body: `
      <g opacity="${fixed(e2.opacity)}">
        <path d="${closedPath(t2, 8)}" fill="#fff4d9" fill-opacity=".7" stroke="${INK}" stroke-width="2" stroke-dasharray="6 5"/>
        ${n2}
      </g>`, over: ``, poly: t2, bounds: hi(t2, [6, 6, 6, 6]) };
}
var Ii = { n: 0, gap: 1, dir: [0, -1], opacity: 1, color: `#ff4f3a` };
function Li(e2) {
  let t2 = ``, n2 = [], r2 = Math.ceil(e2.n);
  for (let i2 = r2 - 1; i2 >= 0; i2--) {
    let r3 = Yr(e2.n - i2), [a2, o2] = iso(e2.x + e2.dir[0] * e2.gap * i2, e2.y + e2.dir[1] * e2.gap * i2, 0);
    n2.push([a2, o2]), t2 += `<g opacity="${fixed(r3 * e2.opacity)}" transform="translate(${fixed(a2)} ${fixed(o2 - (1 - r3) * 8)}) scale(${fixed(0.5 + r3 * 0.5)})">
      <circle r="5.4" fill="${e2.color === `#efb041` ? `#ff4f3a` : e2.color}" stroke="${INK}" stroke-width="2"/></g>`;
  }
  if (!e2.tray || !n2.length) return t2 = Er(t2), { body: t2, over: ``, poly: null, bounds: n2.length ? hi(n2, [8, 8, 8, 8]) : [0, 0, 0, 0] };
  // A tray under the dots shows that they wait in one place.
  let far = Math.max(0, e2.n - 1) * e2.gap, ends = [[e2.x, e2.y], [e2.x + e2.dir[0] * far, e2.y + e2.dir[1] * far]], xs = ends.map((p) => p[0]), ys = ends.map((p) => p[1]), edge = 0.85;
  let x0 = Math.min(...xs) - edge, x1 = Math.max(...xs) + edge, y0 = Math.min(...ys) - edge, y1 = Math.max(...ys) + edge;
  let corners = (z) => [iso(x0, y1, z), iso(x1, y1, z), iso(x1, y0, z), iso(x0, y0, z)], top = corners(0), low = corners(-6);
  let outline = [top[0], top[1], low[1], low[2], low[3], top[3]], shown = fixed(e2.opacity * Math.min(1, e2.n)), named = nameBelow(low[2][0], low[2][1], e2.label, ``, 1, e2.ns);
  let tray = `<g opacity="${shown}"><path d="${closedPath(outline, 6)}" transform="translate(5 5)" fill="${INK}"/><path d="${closedPath(outline, 6)}" fill="#c9c9c9" stroke="${INK}" stroke-width="2.2"/><path d="${closedPath(top, 6)}" fill="#fff" stroke="${INK}" stroke-width="2.2"/></g>`;
  return { body: `${Er(tray + t2)}<g opacity="${shown}">${named.svg}</g>`, over: ``, solid: outline, name: named.box, poly: withName(outline, named.box), bounds: joinBounds(hi(outline, [8, 10, 12, 12]), named.box) };
}
var zi = { z: 0, dx: 0, dy: 0, w: 0, title: ``, icon: `sparkles`, lines: [], chart: null, bars: [], marker: 0, opacity: 1, lift: 0 };
var Bi = (e2) => e2.replace(/&(?![a-z#0-9]+;)/g, `&amp;`).replace(/</g, `&lt;`);
var Vi = (e2) => Bi(e2).split(`**`).map((e3, t2) => t2 % 2 ? `<tspan font-weight="800">${e3}</tspan>` : e3).join(``);
function Ki(e2) {
  let [t2, n2] = iso(e2.x, e2.y, e2.z), dk = isDark(), th2 = panelTheme(dk), cm2 = e2.chart ? measureChart(e2) : { w: 0, h: 0, pad: 0 }, r2 = Math.max(textWidth(e2.title, 10) + e2.title.length + 48, ...e2.lines.map((e3) => textWidth(e3.replace(/\*\*/g, ``).replace(/^[=#!] /, ``), 11.5) + 30)), s2 = Math.max(e2.w, r2, e2.chart ? cm2.w + 32 : 0), c2 = cm2.h, l2 = 34 + e2.lines.length * 18 + (e2.chart ? c2 + cm2.pad : 0) + 6, u2 = t2 + e2.dx, d2 = n2 + e2.dy - e2.lift, f2 = e2.boxW ?? s2, p2 = e2.boxH ?? l2, m2 = e2.fade ?? 1, h2 = false, g2 = (e3, t3) => h2 ? false ? `x="${fixed(u2 + s2 - t3)}" direction="rtl"` : `x="${fixed(u2 + s2 - t3)}" text-anchor="end"` : `x="${fixed(u2 + t3)}"`, _2 = ``;
  e2.lines.forEach((e3, t3) => {
    let n3 = d2 + 34 + t3 * 18 + 12;
    e3.startsWith(`= `) ? (_2 += `<rect x="${fixed(u2 + 10)}" y="${fixed(n3 - 13)}" width="${fixed(s2 - 20)}" height="18" rx="5" fill="${th2.okBg}"/>`, _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="11.5" font-weight="800" fill="${th2.okFg}">${Vi(e3.slice(2))}</text>`) : e3.startsWith(`! `) ? (_2 += `<rect x="${fixed(u2 + 10)}" y="${fixed(n3 - 13)}" width="${fixed(s2 - 20)}" height="18" rx="5" fill="${th2.badBg}"/>`, _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="11.5" font-weight="800" fill="${th2.badFg}">${Vi(e3.slice(2))}</text>`) : e3.startsWith(`# `) ? _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="10.5" font-weight="500" fill="${th2.muted}">${Vi(e3.slice(2))}</text>` : _2 += `<text ${g2(e3, 16)} y="${fixed(n3)}" font-size="11.5" font-weight="500" fill="${th2.text}">${Vi(e3)}</text>`;
  });
  let v2 = d2 + 34 + e2.lines.length * 18 + 10, y2 = e2.chart ? renderChart(e2, u2 + 16, v2, s2 - 32, c2, cm2, dk) : ``, out = `
    <g opacity="${fixed(e2.opacity)}">
      <rect x="${fixed(u2 + 4)}" y="${fixed(d2 + 4)}" width="${fixed(f2)}" height="${fixed(p2)}" rx="8" fill="${th2.shadow}"/>
      <rect x="${fixed(u2)}" y="${fixed(d2)}" width="${fixed(f2)}" height="${fixed(p2)}" rx="8" fill="${th2.bg}" stroke="${th2.border}" stroke-width="2.4"/>
      <path d="M${fixed(u2 + 12)},${fixed(d2 + 30)} H${fixed(u2 + f2 - 12)}" stroke="${th2.divider}" stroke-width="1"/>
      <g opacity="${fixed(m2)}">
        ${svgIcon(e2.icon, h2 ? u2 + s2 - 20 : u2 + 20, d2 + 18, 13, { stroke: 2.1, color: th2.title })}
        <text ${g2(e2.title, 33)} y="${fixed(d2 + 21.5)}" font-size="10" font-weight="800" letter-spacing="1" fill="${th2.title}">${Bi(lr(e2.title))}</text>
        ${_2}
        ${y2}
      </g>
    </g>`;
  return { body: ``, over: dk ? Er(out) : out, poly: null, size: { w: s2, h: l2 }, bounds: [u2 - 6, d2 - 6, u2 + f2 + 6, d2 + p2 + 10] };
}
var qi = { r: 10, nodes: [], keys: [], moved: [], opacity: 1, label: `` };
export function Ji(e2, t2) {
  let n2 = [...t2].sort((e3, t3) => e3.a - t3.a), r2 = n2[n2.length - 1];
  for (let t3 of n2) t3.a <= e2 && (r2 = t3);
  return r2;
}
function Yi(e2) {
  let t2 = (t3, n3 = e2.r) => {
    let r3 = t3 * Math.PI / 180;
    return iso(e2.x + n3 * Math.cos(r3), e2.y + n3 * Math.sin(r3), 0);
  }, n2 = (n3, r3, i3 = e2.r) => {
    let a3 = ``, o3 = Math.max(2, Math.ceil(Math.abs(r3 - n3) / 3));
    for (let e3 = 0; e3 <= o3; e3++) {
      let [s3, c3] = t2(n3 + (r3 - n3) * e3 / o3, i3);
      a3 += `${e3 ? `L` : `M`}${fixed(s3)},${fixed(c3)} `;
    }
    return a3;
  }, r2 = [...e2.nodes].sort((e3, t3) => e3.a - t3.a), i2 = ``;
  r2.forEach((e3, t3) => {
    let a3 = r2[(t3 + 1) % r2.length], o3 = a3.a > e3.a ? a3.a : a3.a + 360;
    i2 += `<path d="${n2(e3.a, o3)}" fill="none" stroke="${(FACES[e3.color] || FACES.blue)[1]}" stroke-width="10" stroke-opacity=".55"/>`;
  });
  let a2 = ``;
  for (let n3 = 22; n3 < 360; n3 += 60) {
    let [r3, i3] = t2(n3 + 2.5, e2.r + 1.4), [o3, s3] = t2(n3, e2.r + 1.4), c3 = Math.atan2(s3 - i3, o3 - r3) * 180 / Math.PI;
    a2 += `<path d="M-4,-3.5 L1,0 L-4,3.5" transform="translate(${fixed(o3)} ${fixed(s3)}) rotate(${fixed(c3)})" fill="none" stroke="#a59c90" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  let o2 = r2.filter((e3) => e3.mark).map((e3) => {
    let [n3, r3] = t2(e3.a);
    return `<path d="M${fixed(n3)},${fixed(r3 - 6)} L${fixed(n3 + 9)},${fixed(r3)} L${fixed(n3)},${fixed(r3 + 6)} L${fixed(n3 - 9)},${fixed(r3)} Z" fill="${(FACES[e3.color] || FACES.blue)[1]}" stroke="${INK}" stroke-width="1.4"/>`;
  }).join(``), s2 = new Set(e2.moved || []), c2 = (e2.keys || []).map((e3) => {
    let [n3, i3] = t2(e3), a3 = r2.length ? Ji(e3, r2) : null, o3 = a3 ? (FACES[a3.color] || FACES.blue)[1] : `#fbf6ef`;
    return `${s2.has(e3) ? `<circle class="moved" cx="${fixed(n3)}" cy="${fixed(i3)}" r="9" fill="none" stroke="#e5534b" stroke-width="2"/>` : ``}
        <circle cx="${fixed(n3)}" cy="${fixed(i3)}" r="4.6" fill="${o3}" stroke="${INK}" stroke-width="1.4"/>`;
  }).join(``), l2 = n2(0, 360), [u2, d2] = t2(135, e2.r + 2.2), f2 = `
    <g opacity="${fixed(e2.opacity)}">
      <path d="${n2(0, 360, e2.r + 0.9)}" fill="none" stroke="#e8ddcf" stroke-width="1"/>
      <path d="${l2}" fill="#fffaf2" fill-opacity=".35" stroke="${INK}" stroke-opacity=".55" stroke-width="1.5"/>
      ${i2}
      ${a2}
      ${Er(`${o2}${c2}`)}
    </g>`, p2 = e2.label ? `<g opacity="${fixed(e2.opacity)}">${pill(u2, d2 - 12, e2.label, { tone: `gray`, icon: `replay` })}</g>` : ``, m2 = [];
  for (let n3 = 0; n3 < 360; n3 += 15) m2.push(t2(n3, e2.r + 1.6));
  return { body: f2, over: p2, poly: null, bounds: hi(m2, [10, 34, 10, 10]) };
}
export var shapes = { block: vi, crowd: wi, ghost: Ei, device: Ai, db: Ni, zone: Fi, queue: Li, panel: Ki, ring: Yi };
export var shapeDefaults = { block: _i, crowd: yi, ghost: Ti, device: ki, db: Mi, zone: Pi, queue: Ii, panel: zi, ring: qi };
