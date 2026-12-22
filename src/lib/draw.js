import { svgIcon } from '../lib/icons.js';
import { measureChart, panelTheme, renderChart } from '../lib/charts.js';

export var lr = (e2) => e2.toUpperCase();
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
var INK = `#211e1b`;
var jr = `#1c1a17`;
var Mr = { orange: { top: [`#fee6cc`, `#fcd4ad`], side: [`#f9c697`, `#f3b47f`] }, green: { top: [`#e2f2d7`, `#d1e9c2`], side: [`#c3e1b2`, `#b3d79f`] }, blue: { top: [`#dfebf9`, `#cde0f5`], side: [`#bcd3ef`, `#a9c5e8`] }, yellow: { top: [`#fff3d6`, `#fee7b8`], side: [`#fcdb9c`, `#f6cd82`] }, purple: { top: [`#f2eaf9`, `#e6dbf4`], side: [`#d9cbef`, `#cbbae6`] }, slab: { top: [`#f7f0e7`, `#f0e7dc`], side: [`#ece2d5`, `#e3d7c8`] }, store: { top: [`#f6f1fa`, `#ece4f4`], side: [`#e2d8ee`, `#d6c9e6`] } };
var Nr = { orange: { top: [`#FFD2AA`, `#FBBF8C`], side: [`#EBA672`, `#DB915B`] }, green: { top: [`#C0E8B1`, `#ABDC9A`], side: [`#8EC67D`, `#79B468`] }, blue: { top: [`#BCDCF9`, `#A5CDF3`], side: [`#8CB6E1`, `#769FCD`] }, yellow: { top: [`#FFE2A3`, `#FBD384`], side: [`#EEBF69`, `#DEAC55`] }, purple: { top: [`#D5C9F0`, `#C2B3E5`], side: [`#AB9DD5`, `#9486C1`] }, slab: { top: [`#4D515D`, `#434752`], side: [`#363943`, `#2B2E37`] }, store: { top: [`#DCD3F2`, `#CBBFE9`], side: [`#B5A8DB`, `#A093CA`] } };
var Pr = () => isDark() ? Nr : Mr;
var Fr = `#737887`;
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
var qr = (e2, t2, n2, r2 = 12.5, i2 = 700, a2 = ``) => `<text x="${fixed(e2)}" y="${fixed(t2)}" text-anchor="middle" font-size="${r2}" font-weight="${i2}" fill="${INK}"${Kr(n2)} ${a2}>${n2}</text>`;
export function svgDefs() {
  let e2 = ``, t2 = isDark();
  for (let [t3, n2] of Object.entries(Pr())) e2 += `
      <linearGradient id="g-${t3}-top" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="${n2.top[0]}"/><stop offset="1" stop-color="${n2.top[1]}"/>
      </linearGradient>
      <linearGradient id="g-${t3}-side" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${n2.side[0]}"/><stop offset="1" stop-color="${n2.side[1]}"/>
      </linearGradient>`;
  return `
    ${e2}
    <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#E3D6F3"/><stop offset="1" stop-color="#C9B5E6"/>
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
    <pattern id="iso-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
      <path d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke="${t2 ? `#8F99B8` : `#a8916f`}" stroke-opacity="${t2 ? 0.13 : 0.3}" stroke-width=".8"/>
    </pattern>`;
}
var Yr = (e2) => Math.max(0, Math.min(1, e2));
var Xr = { paper: { bg: `#fbf6ef`, fg: INK }, red: { bg: `#f8d5cf`, fg: `#8f2a22` }, green: { bg: `#dcefd2`, fg: `#24521c` }, amber: { bg: `#fbe5bd`, fg: `#6d4a0c` }, violet: { bg: `#e7ddf5`, fg: `#47306f` }, gray: { bg: `#ebe5dc`, fg: `#5f5850` } };
var Zr = { paper: { bg: `#0E1015`, fg: `#F2F3F5`, line: `#C5C8D0` }, red: { bg: `#2B1517`, fg: `#FFD9D5`, line: `#EF6A61`, icon: `#FF8D84` }, green: { bg: `#11261A`, fg: `#DDF6DB`, line: `#5CC86B`, icon: `#7EE08A` }, amber: { bg: `#2A2112`, fg: `#FFE7B8`, line: `#E3AE3C`, icon: `#F6C656` }, violet: { bg: `#211C36`, fg: `#E6DDFF`, line: `#9D88E2`, icon: `#B9A7F6` }, gray: { bg: `#16181E`, fg: `#B4B8C3`, line: `#5B5F6A`, icon: `#9498A4` } };
var Qr = (e2) => {
  let t2 = isDark() ? Zr : Xr;
  return t2[e2] || t2.paper;
};
var $r = /^[\u0000-\u058F\u1E00-\u1FFF\u2000-\u2BFF\u2E00-\u2E7F]*$/u;
var ei = /* @__PURE__ */ new Map();
var ti = null;
var ni = ``;
export var textWidth = (e2, t2) => {
  if (e2 = String(e2), $r.test(e2) || typeof document > `u`) return e2.replace(/[‎‏⁦-⁩]/g, ``).length * t2 * 0.6;
  let n2 = `${t2}|${e2}`, r2 = ei.get(n2);
  return r2 === void 0 && (ti || (ti = document.createElement(`canvas`).getContext(`2d`), ni = getComputedStyle(document.documentElement).getPropertyValue(`--font`).trim() || `monospace`), ti.font = `700 ${t2}px ${ni}`, r2 = ti.measureText(e2).width, ei.set(n2, r2)), r2;
};
export function pill(e2, t2, n2, { tone: r2 = `paper`, size: i2 = 10.5, icon: o2 = null } = {}) {
  let s2 = Qr(r2), c2 = o2 ? 15 : 0, { lines: l2, tw: u2, h: d2 } = oi(n2, i2), f2 = u2 + 18 + c2, p2 = e2 - f2 / 2, m2 = t2 - d2 / 2, h2 = ai(i2), g2 = l2.map((e3, n3) => `<text x="${fixed(p2 + 9 + c2 + u2 / 2)}" y="${fixed(t2 + i2 * 0.36 + (n3 - (l2.length - 1) / 2) * h2)}" text-anchor="middle" font-size="${i2}" font-weight="700" fill="${s2.fg}"${Kr(e3)}>${e3}</text>`).join(``);
  return `
    <g class="pill">
      <rect x="${fixed(p2)}" y="${fixed(m2 + 2)}" width="${fixed(f2)}" height="${d2}" rx="10.5" fill="${jr}"/>
      <rect x="${fixed(p2)}" y="${fixed(m2)}" width="${fixed(f2)}" height="${d2}" rx="10.5" fill="${s2.bg}" stroke="${s2.line || `#211e1b`}" stroke-width="${s2.line ? 1.4 : 1.3}"/>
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
      <rect x="${fixed(o2)}" y="${fixed(s2 + 2)}" width="86" height="21" rx="${21 / 2}" fill="${jr}"/>
      <rect x="${fixed(o2)}" y="${fixed(s2)}" width="86" height="21" rx="${21 / 2}" fill="${l2.bg}" stroke="${l2.line || `#211e1b`}" stroke-width="1.3"/>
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
var fi = (e2) => e2 === `slab` && isDark();
function pi(e2, t2, { stroke: n2 = INK, sw: r2 = 1.9 } = {}) {
  let i2 = isDark(), a2 = fi(t2);
  return Er(`
    <path d="${e2.sil}" fill="url(#g-${t2}-side)"/>
    <path d="${e2.right}" fill="#3a2a14" opacity="${i2 ? a2 ? 0.2 : 0.11 : 0.05}"/>
    <path d="${e2.top}" fill="url(#g-${t2}-top)"/>
    <path d="${e2.sheen}" fill="#fff" opacity="${a2 ? 0.05 : 0.22}" filter="url(#blur-sm)"/>
    <path d="${e2.bevel}" transform="translate(0 1.4)" fill="none" stroke="#fff" stroke-opacity="${a2 ? 0.2 : 0.75}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="${e2.bevel}" transform="translate(0 3.4)" fill="none" stroke="#5a4123" stroke-opacity=".07" stroke-width="2.4" stroke-linecap="round"/>
    <path d="${e2.sil}" fill="none" stroke="${a2 ? Fr : n2}" stroke-width="${r2}" stroke-linejoin="round"/>`);
}
var mi = (e2, t2, n2, r2) => {
  let i2 = Math.min(9, 3 + t2 * 0.15), a2 = 1 - Math.min(1, n2 / 140) * 0.85;
  return `<path d="${e2.sil}" transform="translate(0 ${fixed(i2 + n2)})" fill="#6b5236" opacity="${fixed(r2 * a2)}" filter="url(#blur-lg)"/>`;
};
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
    </g>`, balancer: (e2, t2, n2 = 1) => `
    <g transform="translate(${fixed(e2)} ${fixed(t2)}) scale(${n2})" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="-8" cy="0" r="3" fill="${INK}"/>
      <path d="M-5 0h4M-1 0 C 3 0 3 -8 8 -8M-1 0 C 3 0 3 8 8 8M-1 0h9"/>
      <path d="M5.5 -10.5l3 2.5-3 2.5M5.5 -2.5l3 2.5-3 2.5M5.5 5.5l3 2.5-3 2.5"/>
    </g>` };
var _i = { s: 4, h: 46, color: `blue`, glyph: `server`, label: [], sub: ``, heat: 0, dead: 0, dim: 0, opacity: 1, lift: 0, cpu: -1, tags: [], pills: `above` };
function vi(e2) {
  let t2 = e2.s / 2, n2 = di({ x0: e2.x - t2, x1: e2.x + t2, y0: e2.y - t2, y1: e2.y + t2, h: e2.h, radius: e2.radius ?? 9 }), r2 = e2.lift, i2 = n2.T[0], o2 = n2.ty, s2 = 1 - e2.dead * 0.5 - e2.dim * 0.35, c2 = fi(e2.color), l2 = c2 ? (e3) => e3 : Er, u2 = e2.label || [], sc2 = e2.s / 4, mw = e2.s * 12.2, fit = (tx, mx) => {
    let w2 = textWidth(String(tx).replace(/&[a-z#0-9]+;/gi, `M`), mx);
    return w2 > mw ? Math.max(3.4, Math.floor(mx * mw / w2 * 10) / 10) : mx;
  }, bFs = Math.min(10.5, Math.max(5.2, e2.s * 2.05)), bSub = Math.min(7.8, Math.max(4.4, e2.s * 1.52)), dg = (gy, sz) => gi[e2.glyph] ? gi[e2.glyph](0, gy, sz / 24) : e2.glyph ? svgIcon(e2.glyph, 0, gy, sz, { stroke: 1.8 }) : ``, f2 = ``, m2 = ``;
  if (!u2.length) {
    m2 = dg(0, 26 * sc2);
  } else if (u2.length === 1 && !e2.sub) {
    let fs2 = fit(u2[0], bFs);
    m2 = dg(-8 * sc2, 17 * sc2), f2 = qr(0, e2.glyph ? 13 * sc2 : fs2 * 0.34, u2[0], fs2, 800);
  } else if (u2.length === 1) {
    let fs2 = fit(u2[0], bFs), sf2 = Math.min(fit(e2.sub, bSub), fs2 * 0.88);
    m2 = dg(-11.5 * sc2, 15 * sc2);
    let y0 = e2.glyph ? 6 * sc2 : -sf2 * 0.35;
    f2 = `${qr(0, y0, u2[0], fs2, 800)}${qr(0, y0 + sf2 * 1.32, e2.sub, sf2, 600, `fill-opacity=".78"`)}`;
  } else if (!e2.sub) {
    let fs2 = Math.min(fit(u2[0], bFs), fit(u2[1], bFs)), gp2 = fs2 * 1.24;
    m2 = dg(-11.5 * sc2, 15 * sc2);
    let y0 = e2.glyph ? 6.5 * sc2 : -gp2 * 0.16;
    f2 = `${qr(0, y0, u2[0], fs2, 800)}${qr(0, y0 + gp2, u2[1], fs2, 700, `fill-opacity=".86"`)}`;
  } else {
    let fs2 = Math.min(fit(u2[0], bFs * 0.92), fit(u2[1], bFs * 0.92)), sf2 = Math.min(fit(e2.sub, bSub * 0.94), fs2 * 0.88), gp2 = fs2 * 1.2;
    m2 = dg(-13.5 * sc2, 13 * sc2);
    let y0 = e2.glyph ? 2.5 * sc2 : -gp2 * 0.65;
    f2 = `${qr(0, y0, u2[0], fs2, 800)}${qr(0, y0 + gp2, u2[1], fs2, 700, `fill-opacity=".86"`)}${qr(0, y0 + gp2 + sf2 * 1.25, e2.sub, sf2, 600, `fill-opacity=".78"`)}`;
  }
  let tf2 = `matrix(1 0.5 -1 0.5 ${fixed(i2)} ${fixed(o2)})`, h2 = e2.dead > 0.01 ? `<g opacity="${fixed(e2.dead)}" stroke="#c0392b" stroke-width="3.2" stroke-linecap="round">
         <path d="M${fixed(i2 - 9)},${fixed(o2 - 10)} L${fixed(i2 + 9)},${fixed(o2 + 8)} M${fixed(i2 + 9)},${fixed(o2 - 10)} L${fixed(i2 - 9)},${fixed(o2 + 8)}"/>
       </g>` : ``, g2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(n2, e2.h, r2, 0.26)}
      <g transform="translate(0 ${fixed(-r2)})">
        ${e2.heat > 0.01 ? `<g class="pulse"><path d="${n2.sil}" fill="#f0552f" opacity="${fixed(e2.heat * 0.7)}" filter="url(#glow)"/></g>` : ``}
        ${pi(n2, e2.color)}
        ${e2.heat > 0.01 ? `<path d="${n2.sil}" fill="#f0552f" opacity="${fixed(e2.heat * 0.3)}"/>` : ``}
        ${e2.dead > 0.01 ? l2(`<path d="${n2.sil}" fill="${c2 ? `#15171C` : `#b9b2a8`}" opacity="${fixed(e2.dead * 0.62)}"/><path d="${n2.sil}" fill="none" stroke="${c2 ? Fr : INK}" stroke-width="1.9" stroke-linejoin="round"/>`) : ``}
        ${e2.dim > 0.01 ? `<path d="${n2.sil}" fill="${isDark() ? `#101217` : `#f4ebe0`}" opacity="${fixed(e2.dim * (isDark() ? 0.55 : 0.45))}"/>` : ``}
        <g opacity="${fixed(s2)}">${l2(`<g transform="${tf2}">${e2.dead > 0.5 ? `` : m2}<g opacity="${fixed(e2.labelFade ?? 1)}">${f2}</g></g>`)}</g>
        ${h2}
      </g>
    </g>`, _2 = ``, v2 = e2.pills === `below`, y2 = v2 ? n2.Bd[1] - r2 + 20 : n2.T[1] - r2 - 17, b2 = [];
  e2.cpu >= 0 && b2.push(li(i2, 0, e2.cpu));
  for (let t3 of e2.tags || []) b2.push(`<g opacity="${fixed(e2.tagFade ?? 1)}">${pill(i2, 0, t3.text, t3)}</g>`);
  for (let e3 of b2) _2 += `<g transform="translate(0 ${fixed(y2)})">${e3}</g>`, y2 += v2 ? 26 : -26;
  return _2 = _2 ? `<g opacity="${fixed(e2.opacity)}">${_2}</g>` : ``, { body: g2, over: _2, poly: n2.outline.map(([e3, t3]) => [e3, t3 - r2]), bounds: ci(hi(n2.outline, v2 ? [8, 8, 8, 14 + b2.length * 26] : [8, 8 + Math.max(b2.length, 1) * 26, 8, 14]), i2, si(e2)) };
}
var yi = { count: 0, label: ``, opacity: 1, lift: 0 };
var bi = [`#F3B47F`, `#A9C5E8`, `#B3D79F`, `#CBBAE6`, `#F6CD82`];
var xi = 1.75;
var Si = (e2, t2) => {
  let n2 = Math.sin(e2 * 127.1 + t2 * 311.7) * 43758.5453;
  return n2 - Math.floor(n2);
};
function Ci(e2, t2, n2, r2, i2) {
  let [a2, o2] = iso(e2, t2, n2), s2 = (0.35 + 0.65 * r2) * 1.3;
  return `
    <g opacity="${fixed(r2)}" transform="translate(${fixed(a2)} ${fixed(o2 - (1 - r2) * 10)}) scale(${fixed(s2)})">
      <ellipse cx="0" cy="0" rx="5.6" ry="2.8" fill="#6b5236" opacity=".18"/>
      <path d="M-5.2,0 V-9 A5.2,5.2 0 0 1 5.2,-9 V0 A5.2,2.4 0 0 1 -5.2,0 Z" fill="${i2}" stroke="${INK}" stroke-width="1.25"/>
      <circle cx="0" cy="-17.6" r="4.3" fill="#fdf6ec" stroke="${INK}" stroke-width="1.25"/>
    </g>`;
}
function wi(e2) {
  let t2 = di({ x0: e2.x0, x1: e2.x1, y0: e2.y0, y1: e2.y1, h: 10, radius: 8 }), n2 = (e2.x0 + e2.x1) / 2, r2 = (e2.y0 + e2.y1) / 2, i2 = (e2.x1 - e2.x0) / 2 - 0.85, a2 = (e2.y1 - e2.y0) / 2 - 0.85, o2 = Math.floor(i2 / xi), s2 = Math.floor(a2 / xi), c2 = [];
  for (let e3 = -o2; e3 <= o2; e3++) for (let t3 = -s2; t3 <= s2; t3++) c2.push({ i: e3, j: t3, key: Math.abs(e3) + Si(e3, t3) * 1.6 });
  c2.sort((e3, t3) => e3.key - t3.key);
  let l2 = c2.map((t3, n3) => ({ ...t3, a: Yr(e2.count - n3) })).filter((e3) => e3.a > 0.01).sort((e3, t3) => e3.i - e3.j - (t3.i - t3.j)).map((e3) => Ci(n2 + e3.i * xi, r2 + e3.j * xi, 10, e3.a, bi[Math.abs(e3.i * 3 + e3.j * 7) % bi.length])).join(``), u2 = e2.lift, d2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(t2, 10, u2, 0.2)}
      <g transform="translate(0 ${fixed(-u2)})">
        ${pi(t2, `slab`, { stroke: `#3b3631`, sw: 1.5 })}
        ${Er(l2)}
      </g>
    </g>`, [f2, p2] = iso(e2.x1, e2.y0, 0);
  return { body: d2, over: e2.label ? `<g opacity="${fixed(e2.opacity * (e2.labelFade ?? 1))}" transform="translate(0 ${fixed(-u2)})">${pill(f2, p2 + 22, e2.label, { icon: `users` })}</g>` : ``, poly: t2.outline.map(([e3, t3]) => [e3, t3 - u2]), bounds: hi(t2.outline, [8, 34, 8, 40]) };
}
var Ti = { s: 6, h: 90, opacity: 1, label: `` };
function Ei(e2) {
  let t2 = e2.x - e2.s / 2, n2 = e2.x + e2.s / 2, r2 = e2.y - e2.s / 2, i2 = e2.y + e2.s / 2, a2 = (e3, t3, n3) => iso(e3, t3, n3), o2 = (e3, t3, n3) => `<path d="M${e3[0]},${e3[1]} L${t3[0]},${t3[1]}" stroke="${INK}" stroke-opacity="${n3 ? 0.22 : 0.55}" stroke-width="1.4" stroke-dasharray="5 4" fill="none"/>`, s2 = [a2(t2, r2, e2.h), a2(t2, i2, e2.h), a2(n2, i2, e2.h), a2(n2, r2, e2.h)], c2 = [a2(t2, r2, 0), a2(t2, i2, 0), a2(n2, i2, 0), a2(n2, r2, 0)], l2 = [o2(s2[0], s2[1]), o2(s2[1], s2[2]), o2(s2[2], s2[3]), o2(s2[3], s2[0]), o2(c2[0], c2[3]), o2(c2[3], c2[2]), o2(s2[0], c2[0]), o2(s2[2], c2[2]), o2(s2[3], c2[3]), o2(c2[0], c2[1], true), o2(c2[1], c2[2], true), o2(s2[1], c2[1], true)].join(``), [u2, d2] = s2[2], f2 = textWidth(e2.label, 10.5) + 33;
  return { body: `<g opacity="${fixed(e2.opacity)}">${l2}</g>`, over: e2.label ? `<g opacity="${fixed(e2.opacity)}">${pill(u2 + 14 + f2 / 2, d2 + 18, e2.label, { tone: `gray`, icon: `alert` })}</g>` : ``, poly: null, bounds: hi([...s2, ...c2, [u2 + 22 + f2, d2]], [8, 30, 8, 8]) };
}
function Di(e2 = [], t2, n2) {
  let r2 = Math.max(0, ...e2.map((e3) => (textWidth(e3.text, 10.5) + 18 + (e3.icon ? 15 : 0)) / 2)), i2 = n2.map((e3) => e3[0]), a2 = Math.max(8, Math.min(...i2) - (t2 - r2) + 8), o2 = Math.max(8, t2 + r2 + 8 - Math.max(...i2));
  return [a2, 18 + e2.length * 26, o2, 40];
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
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="${fixed(p2)}" rx="1.5" fill="#FBF8F4"/>
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="7" rx="1.5" fill="#E4D9CB"/>
    <circle cx="6.6" cy="6.9" r="1" fill="#E5534B"/><circle cx="9.6" cy="6.9" r="1" fill="#EFB041"/><circle cx="12.6" cy="6.9" r="1" fill="#7FC278"/>
    <rect x="16" y="5" width="${fixed(f2 - 16)}" height="3.8" rx="1.9" fill="#FBF8F4"/>
    <rect x="7" y="14.5" width="${fixed(f2 - 7.2)}" height="12" rx="1.5" fill="url(#screen)"/>
    <rect x="7" y="29.5" width="${fixed((f2 - 7.2) * 0.62)}" height="2.6" rx="1.3" fill="#D6CCBF"/>
    <rect x="7" y="34" width="${fixed((f2 - 7.2) * 0.8)}" height="2.6" rx="1.3" fill="#D6CCBF"/>
    <rect x="3.4" y="3.4" width="${fixed(f2)}" height="${fixed(p2)}" rx="1.5" fill="url(#screen-glare)"/>`, h2 = e2.lift;
  if (e2.form === `phone`) return ji(e2, a2, 16);
  let g2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(a2, 16, h2, 0.2)}
      <g transform="translate(0 ${fixed(-h2)})">
        ${pi(a2, `slab`, { stroke: `#3b3631`, sw: 1.5 })}
        <path d="${closedPath([iso(o2.x0 - 0.3, o2.y0 - 0.3, 16), iso(o2.x0 - 0.3, o2.y1 + 0.3, 16), iso(s2.x1 + 0.3, s2.y1 + 0.3, 16), iso(s2.x1 + 0.3, s2.y0 - 0.3, 16)], 6)}" fill="#6b5236" opacity=".14" filter="url(#blur-sm)"/>
        ${Er(`${Oi(s2, { top: `#efeae4`, front: `#cfc8c0`, left: `#ddd6ce`, r: 2.5, sw: 1.4 })}
        <g transform="${Rr(s2.x0 + 0.15, s2.y0, s2.z1)}" fill="#fbf8f4" stroke="#b9b1a7" stroke-width=".55">
          ${u2}
          <rect x="${fixed(c2 / 2 - 10)}" y="21.5" width="20" height="9" rx="1.6"/>
        </g>
        ${Oi(o2, { top: `#8B8580`, front: `#3D3935`, left: `#6E6862`, r: 3, sw: 1.5 })}
        <g transform="${Ir(o2.x1, o2.y0, o2.z1)}">${m2}</g>`)}
      </g>
    </g>`, [_2, v2] = iso(n2, r2, 0), [y2, b2] = iso(o2.x0, (o2.y0 + o2.y1) / 2, o2.z1), x2 = e2.label ? `<g opacity="${fixed(e2.labelFade ?? 1)}">${pill(_2, v2 + 22, e2.label, { icon: `user` })}</g>` : ``, ee2 = b2 - 22;
  for (let t3 of e2.tags || []) x2 += `<g transform="translate(0 ${fixed(ee2)})" opacity="${fixed(e2.tagFade ?? 1)}">${pill(y2, 0, t3.text, t3)}</g>`, ee2 -= 26;
  return x2 = x2 ? `<g opacity="${fixed(e2.opacity)}" transform="translate(0 ${fixed(-h2)})">${x2}</g>` : ``, { body: g2, over: x2, poly: a2.outline.map(([e3, t3]) => [e3, t3 - h2]), bounds: hi([...a2.outline, [y2, b2]], Di(e2.tags, y2, a2.outline)) };
}
function ji(e2, t2, n2) {
  let r2 = { x0: e2.x - 0.2, x1: e2.x + 0.25, y0: e2.y - 1.2, y1: e2.y + 1.2, z0: n2 + 1, z1: n2 + 64 }, i2 = (r2.y1 - r2.y0) * 14, a2 = r2.z1 - r2.z0, o2 = i2 - 5, s2 = `
    <rect x="2.5" y="2.5" width="${fixed(o2)}" height="${fixed(a2 - 5)}" rx="3.5" fill="#FBF8F4"/>
    <rect x="${fixed(i2 / 2 - 4)}" y="3.6" width="8" height="2.2" rx="1.1" fill="#3D3935"/>
    <rect x="2.5" y="8" width="${fixed(o2)}" height="7" fill="#E4D9CB"/>
    <rect x="5" y="19" width="${fixed(o2 * 0.62)}" height="7" rx="3" fill="#ECE6DC"/>
    <rect x="${fixed(2.5 + o2 * 0.32)}" y="29" width="${fixed(o2 * 0.6)}" height="7" rx="3" fill="#CBBAE6"/>
    <rect x="5" y="39" width="${fixed(o2 * 0.5)}" height="7" rx="3" fill="#ECE6DC"/>
    <rect x="5" y="${fixed(a2 - 12)}" width="${fixed(o2 - 5)}" height="5" rx="2.5" fill="#E4D9CB"/>
    <rect x="2.5" y="2.5" width="${fixed(o2)}" height="${fixed(a2 - 5)}" rx="3.5" fill="url(#screen-glare)"/>`, c2 = e2.lift, l2 = `
    <g opacity="${fixed(e2.opacity)}">
      ${mi(t2, n2, c2, 0.2)}
      <g transform="translate(0 ${fixed(-c2)})">
        ${pi(t2, `slab`, { stroke: `#3b3631`, sw: 1.5 })}
        <path d="${closedPath([iso(r2.x0 - 0.5, r2.y0 - 0.3, n2), iso(r2.x0 - 0.5, r2.y1 + 0.3, n2), iso(r2.x1 + 0.9, r2.y1 + 0.3, n2), iso(r2.x1 + 0.9, r2.y0 - 0.3, n2)], 5)}" fill="#6b5236" opacity=".16" filter="url(#blur-sm)"/>
        ${Er(`${Oi(r2, { top: `#8B8580`, front: `#3D3935`, left: `#6E6862`, r: 3.5, sw: 1.5 })}
        <g transform="${Ir(r2.x1, r2.y0, r2.z1)}">${s2}</g>`)}
      </g>
    </g>`, [u2, d2] = iso(e2.x + e2.d / 2, e2.y - e2.w / 2, 0), [f2, p2] = iso(r2.x0, e2.y, r2.z1), m2 = e2.label ? `<g opacity="${fixed(e2.labelFade ?? 1)}">${pill(u2, d2 + 22, e2.label, { icon: `user` })}</g>` : ``, h2 = p2 - 20;
  for (let t3 of e2.tags || []) m2 += `<g transform="translate(0 ${fixed(h2)})" opacity="${fixed(e2.tagFade ?? 1)}">${pill(f2, 0, t3.text, t3)}</g>`, h2 -= 26;
  return m2 = m2 ? `<g opacity="${fixed(e2.opacity)}" transform="translate(0 ${fixed(-c2)})">${m2}</g>` : ``, { body: l2, over: m2, poly: t2.outline.map(([e3, t3]) => [e3, t3 - c2]), bounds: hi([...t2.outline, [f2, p2]], Di(e2.tags, f2, t2.outline)) };
}
var Mi = { r: 1.7, h: 38, glyph: `database`, label: ``, tags: [], opacity: 1, lift: 0, heat: 0, cpu: -1 };
function Ni(e2) {
  let t2 = Math.SQRT2 * 14 * e2.r, n2 = t2 / 2, [r2, i2] = iso(e2.x, e2.y, 0), o2 = e2.lift, s2 = i2 - o2, c2 = s2 - e2.h, l2 = `M${fixed(r2 - t2)},${fixed(c2)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(s2)} V${fixed(c2)} Z`, u2 = `M${fixed(r2 - t2)},${fixed(c2)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(s2)} V${fixed(c2)}`, d2 = 1 - Math.min(1, o2 / 140) * 0.85, f2 = e2.cpu >= 0 ? Yr(e2.cpu) : 0, p2 = ``;
  if (f2 > 4e-3) {
    let i3 = s2 - f2 * e2.h, [a2, o3] = e2.cpu < 0.6 ? [`#cfe8c0`, `#5fa95a`] : e2.cpu < 0.85 ? [`#f9dca3`, `#d99a2b`] : [`#f5bdb2`, `#d9473d`], c3 = `M${fixed(r2 - t2)},${fixed(i3)} A${fixed(t2)},${fixed(n2)} 0 0 0 ${fixed(r2 + t2)},${fixed(i3)} V${fixed(s2)} A${fixed(t2)},${fixed(n2)} 0 0 1 ${fixed(r2 - t2)},${fixed(s2)} Z`, l3 = `M${fixed(r2 - t2 + 1)},${fixed(i3)} A${fixed(t2 - 1)},${fixed(n2 - 0.5)} 0 0 0 ${fixed(r2 + t2 - 1)},${fixed(i3)}`;
    p2 = `
      <path d="${c3}" fill="${a2}" opacity=".92"/>
      ${f2 < 0.995 ? `<path d="${l3}" fill="none" stroke="${o3}" stroke-width="1.6" stroke-linecap="round"/>` : ``}`;
  }
  let m2 = `
    <g opacity="${fixed(e2.opacity)}">
      <ellipse cx="${fixed(r2)}" cy="${fixed(i2 + 5)}" rx="${fixed(t2 + 3)}" ry="${fixed(n2 + 1)}" fill="#6b5236" opacity="${fixed(0.22 * d2)}" filter="url(#blur-md)"/>
      ${e2.heat > 0.01 ? `<g class="pulse"><path d="${l2}" fill="#f0552f" opacity="${fixed(e2.heat * 0.7)}" filter="url(#glow)"/></g>` : ``}
      ${Er(`<path d="${l2}" fill="url(#g-purple-side)"/>
      ${p2}
      <path d="${l2}" fill="url(#cyl-sheen)"/>
      <ellipse cx="${fixed(r2)}" cy="${fixed(c2)}" rx="${fixed(t2)}" ry="${fixed(n2)}" fill="url(#g-purple-top)"/>
      <path d="M${fixed(r2 - t2 + 3)},${fixed(c2 + 2.5)} A${fixed(t2 - 3)},${fixed(n2 - 2)} 0 0 0 ${fixed(r2 + t2 - 3)},${fixed(c2 + 2.5)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>
      <path d="${u2}" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <ellipse cx="${fixed(r2)}" cy="${fixed(c2)}" rx="${fixed(t2)}" ry="${fixed(n2)}" fill="none" stroke="${INK}" stroke-width="1.9"/>
      ${svgIcon(e2.glyph, r2, c2 + n2 + e2.h / 2, 19, { stroke: 1.8 })}`)}
    </g>`, h2 = textWidth(e2.label || ``, 10.5) + 33, g2 = e2.label ? `<g opacity="${fixed(e2.labelFade ?? 1)}">${pill(r2 + t2 + 10 + h2 / 2, s2 - e2.h * 0.35, e2.label, { icon: `database` })}</g>` : ``, _2 = c2 - n2 - 15, v2 = [];
  e2.cpu >= 0 && v2.push(li(r2, 0, e2.cpu));
  for (let t3 of e2.tags || []) v2.push(`<g opacity="${fixed(e2.tagFade ?? 1)}">${pill(r2, 0, t3.text, t3)}</g>`);
  for (let e3 of v2) g2 += `<g transform="translate(0 ${fixed(_2)})">${e3}</g>`, _2 -= 26;
  g2 = g2 ? `<g opacity="${fixed(e2.opacity)}">${g2}</g>` : ``;
  let y2 = [];
  for (let e3 = 0; e3 <= 8; e3++) y2.push([r2 - t2 * Math.cos(Math.PI * e3 / 8), c2 - n2 * Math.sin(Math.PI * e3 / 8)]);
  for (let e3 = 0; e3 <= 8; e3++) y2.push([r2 + t2 * Math.cos(Math.PI * e3 / 8), s2 + n2 * Math.sin(Math.PI * e3 / 8)]);
  return { body: m2, over: g2, poly: y2, bounds: ci([r2 - t2 - 8, c2 - n2 - 12 - v2.length * 26, r2 + t2 + (e2.label ? h2 + 18 : 8), s2 + n2 + 10], r2, si(e2)) };
}
var Pi = { label: ``, opacity: 1 };
function Fi(e2) {
  let t2 = [iso(e2.x0, e2.y0), iso(e2.x0, e2.y1), iso(e2.x1, e2.y1), iso(e2.x1, e2.y0)], n2 = e2.label ? `<text transform="${Lr(e2.x0 + 0.9, e2.y0 + 0.55, 0)}" font-size="10.5" font-weight="800" letter-spacing="1.6" fill="#6f6961">${e2.label}</text>` : ``;
  return { body: `
      <g opacity="${fixed(e2.opacity)}">
        <path d="${closedPath(t2, 8)}" fill="#fffaf2" fill-opacity=".55" stroke="${INK}" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="6 5"/>
        ${n2}
      </g>`, over: ``, poly: t2, bounds: hi(t2, [6, 6, 6, 6]) };
}
var Ii = { n: 0, gap: 1, dir: [0, -1], opacity: 1, color: `#efb041` };
function Li(e2) {
  let t2 = ``, n2 = [], r2 = Math.ceil(e2.n);
  for (let i2 = r2 - 1; i2 >= 0; i2--) {
    let r3 = Yr(e2.n - i2), [a2, o2] = iso(e2.x + e2.dir[0] * e2.gap * i2, e2.y + e2.dir[1] * e2.gap * i2, 0);
    n2.push([a2, o2]), t2 += `<g opacity="${fixed(r3 * e2.opacity)}" transform="translate(${fixed(a2)} ${fixed(o2 - (1 - r3) * 8)}) scale(${fixed(0.5 + r3 * 0.5)})">
      <circle r="4.6" fill="${e2.color}" stroke="${INK}" stroke-width="1.5"/></g>`;
  }
  if (!e2.tray || !n2.length) return t2 = Er(t2), { body: t2, over: ``, poly: null, bounds: n2.length ? hi(n2, [8, 8, 8, 8]) : [0, 0, 0, 0] };
  // A tray under the dots shows that they wait in one place.
  let far = Math.max(0, e2.n - 1) * e2.gap, ends = [[e2.x, e2.y], [e2.x + e2.dir[0] * far, e2.y + e2.dir[1] * far]], xs = ends.map((p) => p[0]), ys = ends.map((p) => p[1]), edge = 0.85;
  let x0 = Math.min(...xs) - edge, x1 = Math.max(...xs) + edge, y0 = Math.min(...ys) - edge, y1 = Math.max(...ys) + edge;
  let corners = (z) => [iso(x0, y1, z), iso(x1, y1, z), iso(x1, y0, z), iso(x0, y0, z)], top = corners(0), low = corners(-6);
  let paper = Qr(`paper`), line = paper.line || INK, outline = [top[0], top[1], low[1], low[2], low[3], top[3]], [mx, my] = iso((x0 + x1) / 2, (y0 + y1) / 2, 0);
  let tray = `<g opacity="${fixed(e2.opacity * Math.min(1, e2.n))}"><path d="${closedPath(outline, 6)}" fill="${isDark() ? `#3a3d46` : `#d9cbb8`}" stroke="${line}" stroke-width="1.6"/><path d="${closedPath(top, 6)}" fill="${isDark() ? `#23262e` : `#fbf6ef`}" stroke="${line}" stroke-width="1.6"/></g>`;
  return { body: Er(tray + t2), over: e2.label ? `<g opacity="${fixed(e2.opacity * Math.min(1, e2.n))}">${pill(mx, my + (x1 - x0 + y1 - y0) * 3.5 + 24, e2.label)}</g>` : ``, poly: outline, bounds: hi(outline, [8, 10, 8, e2.label ? 42 : 8]) };
}
var zi = { z: 0, dx: 0, dy: 0, w: 0, title: ``, icon: `sparkles`, lines: [], chart: null, bars: [], marker: 0, opacity: 1, lift: 0 };
var Bi = (e2) => e2.replace(/&(?![a-z#0-9]+;)/g, `&amp;`).replace(/</g, `&lt;`);
var Vi = (e2) => Bi(e2).split(`**`).map((e3, t2) => t2 % 2 ? `<tspan font-weight="800" fill="${INK}">${e3}</tspan>` : e3).join(``);
function Ki(e2) {
  let [t2, n2] = iso(e2.x, e2.y, e2.z), dk = isDark(), th2 = panelTheme(dk), cm2 = e2.chart ? measureChart(e2) : { w: 0, h: 0, pad: 0 }, r2 = Math.max(textWidth(e2.title, 10) + e2.title.length + 48, ...e2.lines.map((e3) => textWidth(e3.replace(/\*\*/g, ``).replace(/^[=#!] /, ``), 11.5) + 30)), s2 = Math.max(e2.w, r2, e2.chart ? cm2.w + 32 : 0), c2 = cm2.h, l2 = 34 + e2.lines.length * 18 + (e2.chart ? c2 + cm2.pad : 0) + 6, u2 = t2 + e2.dx, d2 = n2 + e2.dy - e2.lift, f2 = e2.boxW ?? s2, p2 = e2.boxH ?? l2, m2 = e2.fade ?? 1, h2 = false, g2 = (e3, t3) => h2 ? false ? `x="${fixed(u2 + s2 - t3)}" direction="rtl"` : `x="${fixed(u2 + s2 - t3)}" text-anchor="end"` : `x="${fixed(u2 + t3)}"`, _2 = ``;
  e2.lines.forEach((e3, t3) => {
    let n3 = d2 + 34 + t3 * 18 + 12;
    e3.startsWith(`= `) ? (_2 += `<rect x="${fixed(u2 + 10)}" y="${fixed(n3 - 13)}" width="${fixed(s2 - 20)}" height="18" rx="5" fill="${th2.okBg}"/>`, _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="11.5" font-weight="800" fill="${th2.okFg}">${Vi(e3.slice(2))}</text>`) : e3.startsWith(`! `) ? (_2 += `<rect x="${fixed(u2 + 10)}" y="${fixed(n3 - 13)}" width="${fixed(s2 - 20)}" height="18" rx="5" fill="${th2.badBg}"/>`, _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="11.5" font-weight="800" fill="${th2.badFg}">${Vi(e3.slice(2))}</text>`) : e3.startsWith(`# `) ? _2 += `<text ${g2(e3.slice(2), 16)} y="${fixed(n3)}" font-size="10.5" font-weight="500" fill="${th2.muted}">${Vi(e3.slice(2))}</text>` : _2 += `<text ${g2(e3, 16)} y="${fixed(n3)}" font-size="11.5" font-weight="500" fill="${th2.text}">${Vi(e3)}</text>`;
  });
  let v2 = d2 + 34 + e2.lines.length * 18 + 10, y2 = e2.chart ? renderChart(e2, u2 + 16, v2, s2 - 32, c2, cm2, dk) : ``, out = `
    <g opacity="${fixed(e2.opacity)}">
      <rect x="${fixed(u2)}" y="${fixed(d2 + 2.5)}" width="${fixed(f2)}" height="${fixed(p2)}" rx="10" fill="${th2.shadow}"/>
      <rect x="${fixed(u2)}" y="${fixed(d2)}" width="${fixed(f2)}" height="${fixed(p2)}" rx="10" fill="${th2.bg}" stroke="${th2.border}" stroke-width="1.4"/>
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
    i2 += `<path d="${n2(e3.a, o3)}" fill="none" stroke="${Pr()[e3.color].side[1]}" stroke-width="10" stroke-opacity=".55"/>`;
  });
  let a2 = ``;
  for (let n3 = 22; n3 < 360; n3 += 60) {
    let [r3, i3] = t2(n3 + 2.5, e2.r + 1.4), [o3, s3] = t2(n3, e2.r + 1.4), c3 = Math.atan2(s3 - i3, o3 - r3) * 180 / Math.PI;
    a2 += `<path d="M-4,-3.5 L1,0 L-4,3.5" transform="translate(${fixed(o3)} ${fixed(s3)}) rotate(${fixed(c3)})" fill="none" stroke="#a59c90" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  let o2 = r2.filter((e3) => e3.mark).map((e3) => {
    let [n3, r3] = t2(e3.a);
    return `<path d="M${fixed(n3)},${fixed(r3 - 6)} L${fixed(n3 + 9)},${fixed(r3)} L${fixed(n3)},${fixed(r3 + 6)} L${fixed(n3 - 9)},${fixed(r3)} Z" fill="${Pr()[e3.color].top[1]}" stroke="${INK}" stroke-width="1.4"/>`;
  }).join(``), s2 = new Set(e2.moved || []), c2 = (e2.keys || []).map((e3) => {
    let [n3, i3] = t2(e3), a3 = r2.length ? Ji(e3, r2) : null, o3 = a3 ? Pr()[a3.color].side[0] : `#fbf6ef`;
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
