import { placeLabels } from './labels.js';
import { closedPath, fixed, iso, oi, openPath, pill, shapeDefaults, shapes, svgDefs, textWidth, themeSvg, trimEnd, trimStart } from '../lib/draw.js';

function footprint(e2) {
  if (e2.type === `crowd` || e2.type === `zone`) return [e2.x0, e2.x1, e2.y0, e2.y1];
  if (e2.type === `device`) return [e2.x - e2.d / 2, e2.x + e2.d / 2, e2.y - e2.w / 2, e2.y + e2.w / 2];
  if (e2.type === `db` || e2.type === `ring`) return [e2.x - e2.r, e2.x + e2.r, e2.y - e2.r, e2.y + e2.r];
  let t2 = (e2.s || 4) / 2;
  return [e2.x - t2, e2.x + t2, e2.y - t2, e2.y + t2];
}
function topOf(e2) {
  // Arrows go to the middle of a tray.
  if (e2.tray) { const half = Math.max(0, e2.n - 1) * e2.gap / 2; return [e2.x + e2.dir[0] * half, e2.y + e2.dir[1] * half]; }
  return e2.type === `crowd` || e2.type === `zone` ? [(e2.x0 + e2.x1) / 2, (e2.y0 + e2.y1) / 2] : [e2.x, e2.y];
}
// An arrow stops at the part. It stops at the name below the part only when it would cross the name.
function trimTo(points, art, gap, trim, lift = 0) {
  if (!art?.poly) return points;
  if (!art.solid || !art.name) return trim(points, art.poly, gap);
  const near = trim(points, art.solid.map(([x, y]) => [x, y - lift]), gap), [x0, y0, x1, y1] = art.name;
  const crosses = near.slice(1).some(([u, v], i) => { const [x, y] = near[i]; for (let k = 0; k <= 40; k++) { const a = x + (u - x) * k / 40, b = y + (v - y) * k / 40; if (a > x0 - 3 && a < x1 + 3 && b > y0 && b < y1 + 3) return true; } return false; });
  return crosses ? trim(points, art.poly, gap) : near;
}
// The length of an arrow, and the least length that shows a line and not only the heads.
export const lineLength = (points) => points.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - points[i][0], y - points[i][1]), 0);
export const roomFor = (link) => (link.heads === `both` ? 34 : 22);
function depthOf(e2) {
  if (e2.type === `zone` || e2.type === `ring`) return -1e4;
  if (e2.type === `queue`) return -1e3;
  if (e2.type === `panel`) return 1e4;
  let [t2, n2] = topOf(e2);
  return t2 - n2 - (e2.type === `ghost` ? 0.5 : 0);
}
var Tf = `http://www.w3.org/2000/svg`;
var Ef = (e2, t2 = {}) => {
  let n2 = document.createElementNS(Tf, e2);
  for (let [e3, r2] of Object.entries(t2)) n2.setAttribute(e3, r2);
  return n2;
};
var Df = { inOut: (e2) => e2 < 0.5 ? 4 * e2 * e2 * e2 : 1 - (-2 * e2 + 2) ** 3 / 2, out: (e2) => 1 - (1 - e2) ** 3, back: (e2) => 1 + 2.35 * (e2 - 1) ** 3 + 1.35 * (e2 - 1) ** 2 };
var Of = (e2, t2, n2) => e2 + (t2 - e2) * n2;
var kf = (e2) => Math.max(0, Math.min(1, e2));
var Af = { exit: 220, move: 440, enter: 360, stagger: 65, draw: 320 };
var jf = 1.6;
var Mf = 0.3;
var Nf = 16;
var Pf = 1.16;
var Ff = 520;
var If = { x: 10, top: 16, bottom: 10 };
var Lf = 12;
var Rf = [`tr`, `br`, `tl`, `bl`];
var zf = `__card`;
var Bf = 16;
var Vf = 21;
var Hf = 9.5;
var Uf = 7;
var Wf = (e2, t2) => ({ w: e2.w * t2, h: (e2.h + 4) * t2 });
var Gf = (e2, t2) => Math.max(0, Math.min(e2[2], t2[2]) - Math.max(e2[0], t2[0])) * Math.max(0, Math.min(e2[3], t2[3]) - Math.max(e2[1], t2[1]));
var Kf = (e2, t2) => e2[0] < t2[2] && e2[2] > t2[0] && e2[1] < t2[3] && e2[3] > t2[1];
var qf = (e2, t2, n2) => {
  let r2 = false;
  for (let i2 = 0, a2 = n2.length - 1; i2 < n2.length; a2 = i2++) {
    let [o2, s2] = n2[i2], [c2, l2] = n2[a2];
    s2 > t2 != l2 > t2 && e2 < (c2 - o2) * (t2 - s2) / (l2 - s2) + o2 && (r2 = !r2);
  }
  return r2;
};
var Jf = (e2, t2, n2, r2) => {
  let i2 = (e3, t3, n3) => Math.sign((t3[0] - e3[0]) * (n3[1] - e3[1]) - (t3[1] - e3[1]) * (n3[0] - e3[0]));
  return i2(e2, t2, n2) !== i2(e2, t2, r2) && i2(n2, r2, e2) !== i2(n2, r2, t2);
};
var Yf = (e2, t2) => {
  if (e2.some(([e3, n3]) => e3 > t2[0] && e3 < t2[2] && n3 > t2[1] && n3 < t2[3])) return true;
  let n2 = [[t2[0], t2[1]], [t2[2], t2[1]], [t2[2], t2[3]], [t2[0], t2[3]]];
  if (n2.some(([t3, n3]) => qf(t3, n3, e2))) return true;
  for (let t3 = 0; t3 < e2.length; t3++) {
    let r2 = e2[t3], i2 = e2[(t3 + 1) % e2.length];
    for (let e3 = 0; e3 < 4; e3++) if (Jf(r2, i2, n2[e3], n2[(e3 + 1) % 4])) return true;
  }
  return false;
};
function Xf(e2, t2) {
  let n2 = [], r2 = 0;
  for (let t3 = 0; t3 < e2.length - 1; t3++) {
    let i3 = Math.hypot(e2[t3 + 1][0] - e2[t3][0], e2[t3 + 1][1] - e2[t3][1]);
    n2.push(i3), r2 += i3;
  }
  let i2 = r2 * t2;
  for (let t3 = 0; t3 < n2.length; t3++) {
    if (i2 <= n2[t3] || t3 === n2.length - 1) {
      let r3 = n2[t3] ? Math.min(1, i2 / n2[t3]) : 0, [a2, o2] = e2[t3], [s2, c2] = e2[t3 + 1];
      return { x: a2 + (s2 - a2) * r3, y: o2 + (c2 - o2) * r3, dx: (s2 - a2) / (n2[t3] || 1), dy: (c2 - o2) / (n2[t3] || 1) };
    }
    i2 -= n2[t3];
  }
  return { x: e2[0][0], y: e2[0][1], dx: 1, dy: 0 };
}
function Zf(e2, t2 = 12) {
  let n2 = [];
  for (let r2 = 0; r2 < e2.length - 1; r2++) {
    let [i2, a2] = e2[r2], [o2, s2] = e2[r2 + 1], c2 = Math.max(1, Math.round(Math.hypot(o2 - i2, s2 - a2) / t2));
    for (let e3 = 0; e3 <= c2; e3++) n2.push([i2 + (o2 - i2) * e3 / c2, a2 + (s2 - a2) * e3 / c2]);
  }
  return n2;
}
function Qf(e2, t2, n2, r2, i2 = -1, a2 = Vf) {
  let o2 = Uf, s2 = [];
  for (let [c3, l3] of [0, -0.1, 0.1, -0.2, 0.2, -0.3, 0.3, -0.4, 0.4].entries()) {
    let u2 = t2 + l3;
    if (c3 && (u2 < 0.12 || u2 > 0.88)) continue;
    let { x: d2, y: f2, dx: p2, dy: m2 } = Xf(e2, u2), h2;
    h2 = Math.abs(m2) < 0.12 ? [[0, -(a2 / 2 + o2 + 3)], [0, a2 / 2 + o2 + 3]] : Math.abs(p2) < 0.12 ? [[n2 / 2 + o2 + 3, 0], [-(n2 / 2 + o2 + 3), 0]] : p2 * m2 > 0 ? [[n2 / 2 + o2, -(a2 / 2 + o2)], [-(n2 / 2 + o2), a2 / 2 + o2]] : [[-(n2 / 2 + o2), -(a2 / 2 + o2)], [n2 / 2 + o2, a2 / 2 + o2]];
    let g2 = h2.map(([e3, t3]) => t3 ? [e3, t3 + Math.sign(t3) * (a2 + 9)] : [e3 + Math.sign(e3) * 26, t3]);
    [...h2, ...g2].forEach(([e3, t3], o3) => {
      let u3 = c3 * 4 + o3, p3 = [d2 + e3 - n2 / 2, f2 + t3 - a2 / 2, d2 + e3 + n2 / 2, f2 + t3 + a2 / 2];
      (i2 < 0 || i2 === u3) && s2.push({ id: u3, rect: p3, cost: i2 < 0 ? r2(p3) + Math.abs(l3) * 90 + o3 % 2 * 2 + (o3 > 1 ? 22 : 0) : 0 });
    });
  }
  if (!s2.length) return Qf(e2, t2, n2, r2, -1, a2);
  let c2 = s2.reduce((e3, t3) => t3.cost < e3.cost ? t3 : e3), l2 = c2.rect;
  return { side: c2.id, rect: l2, cx: (l2[0] + l2[2]) / 2, cy: (l2[1] + l2[3]) / 2, cost: c2.cost };
}
var $f = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
var ep = null;
function tp(e2) {
  return typeof Intl.Segmenter == `function` ? (ep && ep.loc === `en-US` || (ep = { loc: `en-US`, seg: new Intl.Segmenter(`en-US`, { granularity: `word` }) }), new Set([...ep.seg.segment(e2)].map((e3) => e3.index))) : null;
}
function np(e2) {
  if (e2.includes(`
`)) return null;
  let t2 = [...e2], n2 = $f.test(e2) ? tp(e2) : null, r2 = 0, i2 = null, a2 = t2[0].length;
  for (let e3 = 1; e3 < t2.length - 1; a2 += t2[e3].length, e3++) {
    let o2 = t2[e3];
    if (o2 >= `⁦` && o2 <= `⁨` ? r2++ : o2 === `⁩` && (r2 = Math.max(0, r2 - 1)), r2) continue;
    let s2, c2;
    if (o2 === ` `) [s2, c2] = [t2.slice(0, e3).join(``), t2.slice(e3 + 1).join(``)];
    else if ($f.test(o2) && $f.test(t2[e3 - 1]) && (!n2 || n2.has(a2))) [s2, c2] = [t2.slice(0, e3).join(``), t2.slice(e3).join(``)];
    else continue;
    if (s2 = s2.trimEnd(), c2 = c2.trimStart(), !s2 || !c2 || /^[·→←:;,.!?)»”’%]/.test(c2) || /[(«“‘]$/.test(s2)) continue;
    let l2 = Math.max(textWidth(s2, Hf), textWidth(c2, Hf));
    (!i2 || l2 < i2.w) && (i2 = { w: l2, text: `${s2}
${c2}` });
  }
  return i2 && i2.text;
}
function rp(e2) {
  let { tw: t2, h: n2 } = oi(e2, Hf);
  return { w: t2 + 18, h: n2 };
}
function ip(e2, t2, n2, r2) {
  if (!n2 || e2.type === `zone` || e2.type === `panel`) return;
  if (!t2 || t2.length < 3) {
    r2.boxes.push(n2);
    return;
  }
  r2.polys.push(t2);
  let i2 = 1 / 0, a2 = 1 / 0, o2 = -1 / 0, s2 = -1 / 0;
  for (let [e3, n3] of t2) i2 = Math.min(i2, e3), a2 = Math.min(a2, n3), o2 = Math.max(o2, e3), s2 = Math.max(s2, n3);
  let c2 = +(e2.cpu >= 0) + (e2.tags ? e2.tags.length : 0), l2 = e2.pills === `below`;
  c2 && !l2 && r2.boxes.push([n2[0], n2[1], n2[2], a2 + 4]), c2 && l2 && r2.boxes.push([n2[0], s2 - 4, n2[2], n2[3]]);
}
var ap = (e2, t2) => JSON.stringify(e2 ?? null) === JSON.stringify(t2 ?? null);
function op(e2, t2) {
  let n2 = {};
  if (ap(e2.tags, t2.tags) || (n2.tagSwap = true), ap(e2.label, t2.label) && (e2.sub || ``) === (t2.sub || ``) || (n2.labelSwap = true), e2.type === `panel`) {
    let r2 = (e3) => [e3.title, e3.icon, e3.chart, e3.lines, e3.bars, e3.w], i2 = shapes.panel({ ...e2, boxW: void 0, boxH: void 0 }).size, a2 = shapes.panel({ ...t2, boxW: void 0, boxH: void 0 }).size;
    n2.card = { swap: !ap(r2(e2), r2(t2)), w0: i2.w, h0: i2.h, w1: a2.w, h1: a2.h, keep: e2.corner && e2.corner === t2.corner ? t2.corner : null };
  }
  return n2;
}
function sp(e2, t2, n2, r2 = []) {
  let i2 = 0;
  for (let n3 of t2.polys) Yf(n3, e2) && (i2 += 170);
  for (let n3 of t2.boxes) {
    let t3 = Gf(e2, n3);
    t3 && (i2 += 90 + t3 / 6);
  }
  for (let t3 of r2) {
    let n3 = Gf([e2[0] - 4, e2[1] - 4, e2[2] + 4, e2[3] + 4], t3);
    n3 && (i2 += 90 + n3 / 3);
  }
  let a2 = [e2[0] - 5, e2[1] - 5, e2[2] + 5, e2[3] + 5];
  for (let [e3, t3] of n2) e3 > a2[0] && e3 < a2[2] && t3 > a2[1] && t3 < a2[3] && (i2 += 18);
  return i2;
}
var cp = 155;
var lp = { heavy: 0.7, ping: 0.85, slow: 0.32 };
var up = /* @__PURE__ */ new Set([`zone`, `ring`]);
var dp = { crowd: { count: 0, lift: 26 }, device: { lift: 40 }, ghost: {}, zone: {}, ring: {}, queue: { n: 0, opacity: 1 }, panel: { lift: -14 } };
var fp = { crowd: { count: 0 }, queue: { n: 0, opacity: 1 }, ghost: {}, zone: {}, ring: {}, panel: { lift: -10 } };
function pp(e2) {
  return { ...shapeDefaults[e2.type], ...e2 };
}
function mp(e2, t2) {
  return JSON.stringify(e2) === JSON.stringify(t2);
}
function hp(e2, t2) {
  let n2 = (e3, n3) => {
    let r2 = /^([\w-]+?)([+-][\d.]+)?$/.exec(e3);
    return t2(r2[1])[n3] + (r2[2] ? parseFloat(r2[2]) : 0);
  };
  return typeof e2 == `string` ? [n2(e2, 0), n2(e2, 1)] : [typeof e2[0] == `string` ? n2(e2[0], 0) : e2[0], typeof e2[1] == `string` ? n2(e2[1], 1) : e2[1]];
}
export var Stage = class {
  constructor(e2) {
    this.host = e2, this.svg = Ef(`svg`, { class: `stage-svg`, xmlns: Tf, preserveAspectRatio: `xMidYMid meet`, role: `group` }), this.svg.innerHTML = `
      <defs class="defs-theme">${themeSvg(svgDefs())}</defs>
      <defs>
        <radialGradient id="grid-fade" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#fff"/>
          <stop offset=".42" stop-color="#fff" stop-opacity=".92"/>
          <stop offset=".78" stop-color="#fff" stop-opacity=".35"/>
          <stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <mask id="grid-mask" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">
          <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid-fade)"/>
        </mask>
      </defs>
      <rect class="stage-grid" x="-5000" y="-5000" width="10000" height="10000" fill="url(#iso-grid)" mask="url(#grid-mask)"/>
      <g class="layer-floor"></g>
      <g class="layer-links"></g>
      <g class="layer-packets"></g>
      <g class="layer-ents"></g>
      <g class="layer-over"></g>
      <g class="layer-hud"></g>`, e2.appendChild(this.svg), this.L = { floor: this.svg.querySelector(`.layer-floor`), links: this.svg.querySelector(`.layer-links`), packets: this.svg.querySelector(`.layer-packets`), ents: this.svg.querySelector(`.layer-ents`), over: this.svg.querySelector(`.layer-over`), hud: this.svg.querySelector(`.layer-hud`) }, this.fade = this.svg.querySelector(`#grid-fade`), this.defs = this.svg.querySelector(`.defs-theme`), this.ents = /* @__PURE__ */ new Map(), this.links = /* @__PURE__ */ new Map(), this.plans = /* @__PURE__ */ new Map(), this.hudScale = Pf, this.showCards = true, this.onCards = null, this.view = null, this.blend = null, this.onView = null, this.onSwipe = null, this.scenes = [], this.flows = [], this.packets = [], this.anim = null, this._paused = false, this.raf = 0, this.temp = new Set(), this.dimTimer = 0, this.motion = window.matchMedia(`(prefers-reduced-motion: reduce)`), this.last = performance.now(), this.onSettle = null, this.gestures(), this.size = ``, new ResizeObserver(() => {
      if (!e2.clientWidth || !e2.clientHeight) return;
      let t3 = `${e2.clientWidth}x${e2.clientHeight}`;
      t3 !== this.size && (this.size = t3, this.refit());
    }).observe(e2);
    document.addEventListener(`visibilitychange`, () => this.wake());
    // Traffic stops while the diagram is out of view. A step change still finishes.
    this.inView = true, new IntersectionObserver((list) => {
      this.inView = list.at(-1).isIntersecting, this.wake();
    }, { rootMargin: `100px` }).observe(e2);
  }
  get paused() {
    return this._paused;
  }
  set paused(value) {
    this._paused = value, this.wake();
  }
  busy() {
    return !document.hidden && !!(this.anim || this.blend || this.inView && !this._paused && (this.flows.length || this.packets.length));
  }
  // The frame loop runs only while something moves.
  wake() {
    if (this.raf || !this.busy()) return;
    this.last = performance.now();
    const loop = (now) => {
      this.tick(now), this.raf = this.busy() ? requestAnimationFrame(loop) : 0;
    };
    this.raf = requestAnimationFrame(loop);
  }
  // Removes a short-lived element after a delay, or at once when the stage is cleared.
  expire(el, ms) {
    this.temp.add(el), setTimeout(() => {
      el.remove(), this.temp.delete(el);
    }, ms);
  }
  layoutOf(e2) {
    const arts = {};
    let t2 = Object.fromEntries(Object.entries(e2.entities).map(([e3, t3]) => [e3, pp(t3)])), n2 = (e3) => topOf(t2[e3]), r2 = [], i2 = { polys: [], boxes: [] }, a2 = [], o2 = null, s2 = {}, c2 = [1 / 0, 1 / 0, -1 / 0, -1 / 0], l2 = (e3) => c2 = [Math.min(c2[0], e3[0]), Math.min(c2[1], e3[1]), Math.max(c2[2], e3[2]), Math.max(c2[3], e3[3])];
    for (let [e3, n3] of Object.entries(t2)) {
      if (n3.type === `panel`) {
        if (!this.showCards) continue;
        let { size: e4 } = shapes.panel({ ...n3, x: 0, y: 0, z: 0, dx: 0, dy: 0, lift: 0 });
        o2 = Wf(e4, this.hudScale);
        continue;
      }
      let t3 = shapes[n3.type](n3);
      arts[e3] = t3, s2[e3] = t3.poly, l2(t3.bounds), n3.type === `zone` ? a2.push(t3.poly) : r2.push(t3.bounds), ip(n3, t3.poly, t3.bounds, i2);
    }
    let u2 = [], d2 = [], paths = {};
    for (let [t3, r3] of Object.entries(e2.links || {})) {
      let e3 = r3.pts.map((e4) => iso(...hp(e4, n2)));
      e3 = trimTo(e3, arts[r3.from], 3, trimStart, t2[r3.from]?.lift), r3.to && (e3 = trimTo(e3, arts[r3.to], r3.heads === `none` ? 3 : 4, trimEnd, t2[r3.to]?.lift)), paths[t3] = e3, u2.push(...Zf(e3)), r3.label && d2.push({ id: t3, pts: e3, t: r3.labelAt ?? 0.5, label: r3.label });
    }
    const placed = placeLabels(arts, paths);
    for (const q of placed.pills) l2([q[0][0] - 2, q[0][1] - 2, q[2][0] + 2, q[2][1] + 4]);
    for (let [e3, t3] of u2) r2.push([e3 - 3, t3 - 3, e3 + 3, t3 + 3]), l2([e3 - 3, t3 - 3, e3 + 3, t3 + 3]);
    let f2 = [], p2 = {}, solid = Object.entries(s2).filter(([k, poly]) => poly && ![`zone`, `ring`].includes(t2[k].type)).map(([, poly]) => poly);
    for (let e3 of d2) {
      let t3 = [{ text: e3.label, extra: 0 }], n3 = rp(e3.label).w > 70 && np(e3.label);
      n3 && t3.push({ text: n3, extra: 14 });
      let a3 = null;
      for (let n4 of t3) {
        let { w: t4, h: r3 } = rp(n4.text), o4 = Qf(e3.pts, e3.t, t4, (e4) => sp(e4, i2, u2, f2) + placed.cost(e4) + n4.extra, -1, r3);
        (!a3 || o4.cost < a3.at.cost) && (a3 = { at: o4, text: n4.text });
      }
      let { rect: o3, side: s3 } = a3.at;
      const off = placed.nudge(o3, f2, solid);
      o3 = [o3[0] + off[0], o3[1] + off[1], o3[2] + off[0], o3[3] + off[1]];
      p2[e3.id] = { side: s3, label: e3.label, text: a3.text, off }, f2.push(o3), r2.push(o3), l2([o3[0] - 2, o3[1] - 2, o3[2] + 2, o3[3] + 4]);
    }
    return c2[0] === 1 / 0 && (c2 = [-100, -60, 100, 60]), { b: c2, boxes: r2, polys: a2, panel: o2, picks: p2, shift: placed.shift, placed, linkRects: f2, arts, paths };
  }
  dockRect(e2, t2) {
    let n2 = this.host.clientWidth, r2 = this.host.clientHeight, i2 = e2[1] === `l` ? If.x : n2 - If.x - t2.w, a2 = e2[0] === `t` ? If.top : r2 - If.bottom - t2.h;
    return [i2, a2, i2 + t2.w, a2 + t2.h];
  }
  dockAt(e2, t2, n2) {
    let r2 = this.dockRect(e2, Wf({ w: t2, h: n2 }, this.hudScale));
    return { sx: r2[0], sy: r2[1] };
  }
  cardClear(e2, t2, n2) {
    let r2 = this.host.clientWidth / t2.w, i2 = this.dockRect(n2, e2.panel), a2 = [t2.x + (i2[0] - Lf) / r2, t2.y + (i2[1] - Lf) / r2, t2.x + (i2[2] + Lf) / r2, t2.y + (i2[3] + Lf) / r2];
    return !e2.boxes.some((e3) => Kf(e3, a2)) && !e2.polys.some((e3) => Yf(e3, a2));
  }
  planFor(e2, t2) {
    let n2 = this.layoutOf(e2), r2 = Math.max(1, this.host.clientWidth), i2 = Math.max(1, this.host.clientHeight), [a2, o2, s2, c2] = n2.b, l2 = Math.max(1, s2 - a2), u2 = Math.max(1, c2 - o2), d2 = (e3, t3, n3) => {
      let s3 = t3 === 0 ? (r2 - l2 * e3) / 2 : t3 < 0 ? Nf : r2 - Nf - l2 * e3, c3 = n3 === 0 ? (i2 - u2 * e3) / 2 : n3 < 0 ? Nf : i2 - Nf - u2 * e3;
      return { x: a2 - s3 / e3, y: o2 - c3 / e3, w: r2 / e3, h: i2 / e3 };
    }, f2 = (e3) => Math.max(Mf, Math.floor(e3 * 20 + 1e-6) / 20), p2 = Math.min(this.maxZoom || jf, (r2 - 32) / l2, (i2 - 32) / u2), m2 = null;
    if (!n2.panel) m2 = { zoom: f2(p2), ax: 0, ay: 0, corner: null };
    else {
      for (let [e3, r3] of Rf.entries()) {
        let i3 = r3[1] === `l` ? 1 : -1, a3 = r3[0] === `t` ? 1 : -1, o3 = [[0, 0], [i3, 0], [0, a3], [i3, a3]], s3 = null;
        for (let i4 = f2(p2); i4 >= 0.299999 && !s3; i4 = Math.round((i4 - 0.05) * 100) / 100) for (let [a4, [c3, l3]] of o3.entries()) if (this.cardClear(n2, d2(i4, c3, l3), r3)) {
          s3 = { zoom: i4, ax: c3, ay: l3, corner: r3, score: i4 - a4 * 4e-3 - e3 * 1e-3 + (t2 && t2.corner === r3 ? 0.045 : 0) };
          break;
        }
        s3 && (!m2 || s3.score > m2.score) && (m2 = s3);
      }
      m2 ||= { zoom: f2(p2 * 0.7), ax: -1, ay: 1, corner: `tr` };
    }
    let h2 = d2(m2.zoom, m2.ax, m2.ay), g2 = m2.corner;
    if (t2) {
      let e3 = Math.abs(t2.zoom - m2.zoom) < 1e-6, r3 = t2.zoom < m2.zoom && t2.zoom >= m2.zoom * 0.9;
      if (e3 || r3) {
        let r4 = t2.cam, i3 = 12 / t2.zoom, l3 = a2 >= r4.x + i3 && o2 >= r4.y + i3 && s2 <= r4.x + r4.w - i3 && c2 <= r4.y + r4.h - i3, u3 = Math.abs((a2 + s2) / 2 - (r4.x + r4.w / 2)) / r4.w, d3 = Math.abs((o2 + c2) / 2 - (r4.y + r4.h / 2)) / r4.h, f3 = e3 ? 0.12 : 0.18;
        if (l3 && u3 < f3 && d3 < f3) {
          let e4 = n2.panel ? [t2.corner, ...Rf].filter(Boolean).find((e5) => this.cardClear(n2, r4, e5)) : null;
          (!n2.panel || e4) && (h2 = r4, g2 = n2.panel ? e4 : null, m2 = { ...m2, zoom: t2.zoom });
        }
      }
    }
    let _2 = n2.panel ? this.dockRect(g2, n2.panel) : null;
    return { cam: h2, zoom: m2.zoom, corner: g2, dock: _2 && { x: _2[0], y: _2[1], corner: g2 }, picks: n2.picks, shift: n2.shift };
  }
  measure() {
    let e2 = this.host.clientWidth;
    if (!e2) return false;
    this.hudScale = Math.min(Pf, Math.max(0.86, e2 / 780));
    let t2 = e2 >= Ff;
    return t2 !== this.showCards && (this.showCards = t2, this.onCards?.(t2), true);
  }
  frame(e2) {
    this.measure(), this.scenes = e2, this.plans = /* @__PURE__ */ new Map();
    let t2 = null;
    for (let n2 of e2) t2 = this.planFor(n2, t2), this.plans.set(n2, t2);
    this.scene = e2[0], this.name(e2[0]), this.setCam(this.plans.get(e2[0]).cam);
  }
  name(scene) {
    this.svg.setAttribute(`aria-label`, sceneLabel(scene));
  }
  plan(e2) {
    return this.plans.has(e2) || this.plans.set(e2, this.planFor(e2, null)), this.plans.get(e2);
  }
  displayCam(e2 = this.cam) {
    let t2 = e2;
    if (this.view) {
      let n3 = e2.w / this.view.k, r3 = e2.h / this.view.k;
      t2 = { x: this.view.cx - n3 / 2, y: this.view.cy - r3 / 2, w: n3, h: r3 };
    }
    let n2 = this.blend;
    if (!n2) return t2;
    let r2 = Df.inOut(kf((performance.now() - n2.start) / n2.dur));
    return r2 >= 1 ? (this.blend = null, t2) : { x: Of(n2.from.x, t2.x, r2), y: Of(n2.from.y, t2.y, r2), w: Of(n2.from.w, t2.w, r2), h: Of(n2.from.h, t2.h, r2) };
  }
  setCam(e2) {
    this.cam = e2;
    let t2 = this.displayCam(e2);
    this.svg.setAttribute(`viewBox`, `${fixed(t2.x)} ${fixed(t2.y)} ${fixed(t2.w)} ${fixed(t2.h)}`);
    let n2 = t2.w / Math.max(1, this.host.clientWidth);
    this.L.hud.setAttribute(`transform`, `translate(${fixed(t2.x)} ${fixed(t2.y)}) scale(${n2.toFixed(5)})`);
    let r2 = t2.x + t2.w / 2, i2 = t2.y + t2.h / 2;
    this.fade.setAttribute(`cx`, fixed(r2)), this.fade.setAttribute(`cy`, fixed(i2)), this.fade.setAttribute(`r`, fixed(t2.w * 0.56)), this.fade.setAttribute(`gradientTransform`, `translate(${fixed(r2)} ${fixed(i2)}) scale(1 0.6) translate(${fixed(-r2)} ${fixed(-i2)})`);
  }
  refit() {
    if (!this.scene || !this.host.clientWidth) return;
    this.clearView();
    let e2 = this.measure(), t2 = this.scene, n2 = this.scenes.length ? this.scenes : [t2];
    this.plans = /* @__PURE__ */ new Map();
    let r2 = null;
    for (let e3 of n2) r2 = this.planFor(e3, r2), this.plans.set(e3, r2);
    let i2 = this.plan(t2);
    if (e2) this.goTo(t2, { instant: true });
    else {
      (this.view = this.phoneView(t2, i2)) && this.markView(), this.anim ? this.anim.cam.to = i2.cam : this.setCam(i2.cam);
      for (let e3 of this.ents.values()) {
        if (e3.cur.type !== `panel` || !i2.dock) continue;
        let t3 = { sx: i2.dock.x, sy: i2.dock.y, corner: i2.dock.corner };
        e3.cur = { ...e3.cur, ...t3 }, e3.tween && !e3.tween.remove && (e3.tween.to = { ...e3.tween.to, ...t3 }), this.renderEntity(e3);
      }
    }
  }
  clampView(e2) {
    if (!e2) return null;
    let t2 = this.cam, n2 = this.host.clientWidth / t2.w, r2 = Math.max(1.5, Math.min(6, 3.2 / n2)), i2 = Math.max(1, Math.min(r2, e2.k));
    if (i2 <= 1.001) return null;
    let a2 = t2.w / i2, o2 = t2.h / i2;
    return { k: i2, cx: Math.max(t2.x + a2 / 2, Math.min(t2.x + t2.w - a2 / 2, e2.cx)), cy: Math.max(t2.y + o2 / 2, Math.min(t2.y + t2.h - o2 / 2, e2.cy)) };
  }
  setView(e2, t2 = false) {
    let r2 = t2 ? { ...this.displayCam() } : null;
    this.view = this.clampView(e2), this.blend = t2 ? { from: r2, start: performance.now(), dur: this.motion.matches ? 1 : 360 } : null, this.wake(), this.setCam(this.cam), this.markView();
  }
  clearView() {
    if (!this.view && !this.blend) return;
    this.view = null, this.blend = null, this.markView();
  }
  // A view that the reader made. The stage makes "auto" views on a phone: they let the page scroll and a swipe change the step.
  get held() {
    return this.view && !this.view.auto;
  }
  markView() {
    this.host.classList.toggle(`is-zoomed`, !!this.held), this.onView?.(!!this.view, this.view?.out ? this.view.all : 0);
  }
  // On a phone, a step opens near its new parts, so that the names are at least 11 px high.
  phoneView(scene, plan, changed = []) {
    const { cam } = plan, k = 11 / 14 * cam.w / this.host.clientWidth;
    if (this.host.clientWidth > 520 || k < 1.08) return null;
    const { arts } = this.layoutOf(scene), all = Object.keys(arts).filter((id) => arts[id].solid), some = (list) => list.length && list.length < all.length && list;
    const near = some(all.filter((id) => scene.entities[id].fresh || scene.entities[id].dead || scene.entities[id].heat > 0)) || some(changed.filter((id) => arts[id]?.solid)) || all.slice(0, 2);
    const points = near.flatMap((id) => arts[id].solid), middle = (n) => (Math.min(...points.map((p) => p[n])) + Math.max(...points.map((p) => p[n]))) / 2;
    const w = cam.w / k, h = cam.h / k, inside = (v, low, size, part) => Math.max(low + part / 2, Math.min(low + size - part / 2, v));
    const cx = inside(middle(0), cam.x, cam.w, w), cy = inside(middle(1), cam.y, cam.h, h);
    const center = (id, n) => { const v = arts[id].solid.map((p) => p[n]); return (Math.min(...v) + Math.max(...v)) / 2; };
    const out = all.filter((id) => Math.abs(center(id, 0) - cx) > w / 2 || Math.abs(center(id, 1) - cy) > h / 2).length;
    return { k, auto: true, cx, cy, out, all: all.length };
  }
  zoomAt(e2, t2, n2) {
    let r2 = this.displayCam(), i2 = r2.x + e2 * r2.w, a2 = r2.y + t2 * r2.h, o2 = (this.view ? this.view.k : 1) * n2, s2 = this.cam.w / o2, c2 = this.cam.h / o2;
    this.setView({ k: o2, cx: i2 - e2 * s2 + s2 / 2, cy: a2 - t2 * c2 + c2 / 2 });
  }
  panBy(e2, t2) {
    if (!this.view) return;
    let n2 = this.displayCam();
    this.setView({ ...this.view, cx: this.view.cx - e2 * n2.w, cy: this.view.cy - t2 * n2.h });
  }
  toggleZoomAt(e2, t2) {
    if (this.view) {
      this.setView(null, true);
      return;
    }
    let n2 = this.cam, r2 = n2.w / 2, i2 = n2.h / 2, a2 = n2.x + e2 * n2.w, o2 = n2.y + t2 * n2.h;
    this.setView({ k: 2, cx: a2 - e2 * r2 + r2 / 2, cy: o2 - t2 * i2 + i2 / 2 }, true);
  }
  fit() {
    this.view && this.setView(null, true);
  }
  gestures() {
    let e2 = this.host, t2 = () => e2.getBoundingClientRect(), n2 = (e3, n3) => {
      let r3 = t2();
      return [(e3 - r3.left) / r3.width, (n3 - r3.top) / r3.height];
    }, r2 = (e3) => ({ d: Math.hypot(e3[0].clientX - e3[1].clientX, e3[0].clientY - e3[1].clientY), x: (e3[0].clientX + e3[1].clientX) / 2, y: (e3[0].clientY + e3[1].clientY) / 2 }), i2 = null, a2 = { at: 0, x: 0, y: 0 };
    e2.addEventListener(`touchstart`, (e3) => {
      if (e3.touches.length >= 2) e3.preventDefault(), i2 = { mode: `two`, ...r2(e3.touches), pinched: true };
      else if (e3.touches.length === 1) {
        let t3 = e3.touches[0];
        i2 = { mode: `one`, x: t3.clientX, y: t3.clientY, x0: t3.clientX, y0: t3.clientY, t0: performance.now(), moved: false, pinched: false };
      }
    }, { passive: false }), e2.addEventListener(`touchmove`, (e3) => {
      if (!i2) return;
      if (e3.touches.length >= 2) {
        e3.preventDefault();
        let a4 = r2(e3.touches);
        i2.mode !== `two` && (i2 = { mode: `two`, ...a4, pinched: true });
        let [o3, s3] = n2(a4.x, a4.y);
        i2.d > 0 && this.zoomAt(o3, s3, a4.d / i2.d);
        let c2 = t2();
        this.panBy((a4.x - i2.x) / c2.width, (a4.y - i2.y) / c2.height), Object.assign(i2, { d: a4.d, x: a4.x, y: a4.y });
        return;
      }
      if (i2.mode !== `one`) return;
      let a3 = e3.touches[0];
      if (Math.hypot(a3.clientX - i2.x0, a3.clientY - i2.y0) > 8 && (i2.moved = true), this.held) {
        e3.preventDefault();
        let n3 = t2();
        this.panBy((a3.clientX - i2.x) / n3.width, (a3.clientY - i2.y) / n3.height);
      }
      i2.x = a3.clientX, i2.y = a3.clientY;
    }, { passive: false }), e2.addEventListener(`touchend`, (e3) => {
      if (!i2) return;
      if (e3.touches.length === 1 && i2.mode === `two`) {
        let t4 = e3.touches[0];
        i2 = { mode: `one`, x: t4.clientX, y: t4.clientY, x0: t4.clientX, y0: t4.clientY, t0: 0, moved: true, pinched: true };
        return;
      }
      if (e3.touches.length) return;
      let t3 = performance.now();
      if (i2.mode === `one` && !i2.pinched) {
        let r3 = e3.changedTouches[0], o3 = r3.clientX - i2.x0, s3 = r3.clientY - i2.y0;
        if (!this.held && t3 - i2.t0 < 700 && Math.abs(o3) > 50 && Math.abs(s3) < Math.abs(o3) * 0.6) this.onSwipe?.(o3 < 0 ? 1 : -1);
        else if (!i2.moved && t3 - i2.t0 < 300) {
          let i3 = Math.hypot(r3.clientX - a2.x, r3.clientY - a2.y) < 40;
          if (t3 - a2.at < 320 && i3) {
            e3.preventDefault();
            let [t4, i4] = n2(r3.clientX, r3.clientY);
            this.toggleZoomAt(t4, i4), a2 = { at: 0, x: 0, y: 0 };
          } else a2 = { at: t3, x: r3.clientX, y: r3.clientY };
        }
      }
      i2 = null;
    }), e2.addEventListener(`touchcancel`, () => i2 = null);
    let o2 = null;
    e2.addEventListener(`pointerdown`, (t3) => {
      t3.pointerType === `mouse` && t3.button === 0 && this.held && (o2 = { x: t3.clientX, y: t3.clientY }, e2.setPointerCapture(t3.pointerId), e2.classList.add(`is-dragging`));
    }), e2.addEventListener(`pointermove`, (e3) => {
      if (!o2) return;
      let n3 = t2();
      this.panBy((e3.clientX - o2.x) / n3.width, (e3.clientY - o2.y) / n3.height), o2 = { x: e3.clientX, y: e3.clientY };
    });
    let s2 = () => {
      o2 = null, e2.classList.remove(`is-dragging`);
    };
    e2.addEventListener(`pointerup`, s2), e2.addEventListener(`pointercancel`, s2), e2.addEventListener(`dblclick`, (e3) => {
      let [t3, r3] = n2(e3.clientX, e3.clientY);
      this.toggleZoomAt(t3, r3);
    }), e2.addEventListener(`wheel`, (e3) => {
      let r3 = e3.deltaMode === 1 ? 16 : 1;
      if (e3.ctrlKey || e3.metaKey) {
        e3.preventDefault();
        let [t3, i3] = n2(e3.clientX, e3.clientY);
        this.zoomAt(t3, i3, Math.exp(-e3.deltaY * r3 * 0.01));
      } else if (this.held) {
        e3.preventDefault();
        let n3 = t2();
        this.panBy(-e3.deltaX * r3 / n3.width, -e3.deltaY * r3 / n3.height);
      }
    }, { passive: false });
  }
  clear() {
    this.finish(true), this.clearSpotlight();
    for (let el of this.temp) el.remove();
    this.temp.clear();
    for (let e2 of this.ents.values()) e2.el.remove(), e2.overEl.remove();
    for (let e2 of this.links.values()) e2.el.remove(), e2.label.remove();
    this.ents.clear(), this.links.clear(), this.clearPackets(true), this.flows = [], this.L.floor.innerHTML = ``;
  }
  reset() {
    this.clear(), this.clearView(), this.scene = null, this.scenes = [], this.plans = /* @__PURE__ */ new Map();
  }
  goTo(e2, { instant: t2 = false } = {}) {
    this.motion.matches && (t2 = true), this.clearSpotlight(), this.anim = null, this.clearPackets(t2), this.flows = [];
    for (let e3 of this.links.values()) e3.labelFrom = e3.lpos;
    for (const ent of this.ents.values()) ent.shiftFrom = ent.shift;
    let n2 = performance.now(), r2 = this.plan(e2), i2 = Object.fromEntries(Object.entries(e2.entities).filter(([, e3]) => e3.type !== `panel` || this.showCards).map(([e3, t3]) => t3.type === `panel` && r2.dock ? [zf, { ...pp(t3), sx: r2.dock.x, sy: r2.dock.y, corner: r2.dock.corner }] : [e3, pp(t3)])), a2 = [...this.ents.keys()].filter((e3) => !i2[e3]), o2 = Object.keys(i2).filter((e3) => this.ents.has(e3) && !mp(this.ents.get(e3).cur, i2[e3])), s2 = Object.keys(i2).filter((e3) => !this.ents.has(e3)).sort((e3, t3) => depthOf(i2[e3]) - depthOf(i2[t3])), c2 = a2.length ? Af.exit * 0.55 : 0, l2 = o2.length ? c2 + Af.move * 0.75 : a2.length ? Af.exit * 0.7 : 0, u2 = {}, d2 = 0;
    for (let e3 of a2) {
      let t3 = this.ents.get(e3), r3 = fp[t3.cur.type] || { lift: -22 };
      t3.tween = { from: { ...t3.cur }, to: { ...t3.cur, opacity: 0, ...r3 }, start: n2, delay: 0, dur: Af.exit, ease: Df.inOut, remove: true }, d2 = Math.max(d2, Af.exit);
    }
    for (let e3 of Object.keys(i2)) {
      let t3 = i2[e3];
      if (this.ents.has(e3)) {
        let r3 = this.ents.get(e3);
        o2.includes(e3) ? (r3.tween = { from: { ...r3.cur }, to: t3, start: n2, delay: c2, dur: Af.move, ease: Df.inOut, ...op(r3.cur, t3) }, u2[e3] = c2 + Af.move, d2 = Math.max(d2, u2[e3])) : (r3.tween = null, u2[e3] = 0);
      }
    }
    s2.forEach((e3, t3) => {
      let r3 = i2[e3], a3 = { ...r3, opacity: 0, ...dp[r3.type] || { lift: 120 } }, o3 = this.addEntity(e3, a3), s3 = l2 + t3 * Af.stagger;
      o3.tween = { from: a3, to: r3, start: n2, delay: s3, dur: Af.enter, ease: Df.out, liftEase: Df.back, countEase: Df.inOut }, u2[e3] = s3 + Af.enter * 0.8, d2 = Math.max(d2, s3 + Af.enter);
    });
    let f2 = Object.keys(e2.links || {});
    for (let [t3, r3] of this.links) e2.links?.[t3] || (r3.tween = { from: r3.opacity, to: 0, key: `opacity`, start: n2, delay: 0, dur: 300, remove: true });
    let p2 = 0;
    for (let t3 of f2) {
      let r3 = e2.links[t3];
      if (this.links.has(t3)) {
        let e3 = this.links.get(t3);
        e3.spec = r3, this.styleLink(e3);
        if (e3.tween?.remove) e3.tween = { from: e3.opacity, to: 1, key: `opacity`, start: n2, delay: 0, dur: 200 };
        if (e3.tween) d2 = Math.max(d2, e3.tween.start + e3.tween.delay + e3.tween.dur - n2);
        continue;
      }
      let i3 = this.addLink(t3, r3), a3 = Math.max(u2[r3.from] ?? 0, u2[r3.to] ?? 0, c2 + (o2.length ? Af.move * 0.6 : 0)) + 60 + p2 * 90;
      p2 += 1, i3.draw = 0, i3.tween = { from: 0, to: 1, key: `draw`, start: n2, delay: a3, dur: Af.draw }, d2 = Math.max(d2, a3 + Af.draw);
    }
    this.scene = e2, this.name(e2);
    let m2 = r2.cam, h2 = { ...this.displayCam() };
    this.clearView();
    let g2 = a2.length ? Af.exit * 0.4 : 0;
    d2 = Math.max(d2, g2 + Af.move), this.anim = { cam: { from: h2, to: m2, delay: g2, dur: Af.move }, start: n2, end: n2 + d2, warmAt: n2 + Math.min(260, d2 * 0.45), warmed: false, flows: e2.flows || [], spot: [...s2, ...o2.filter((e3) => !i2[e3].dead || this.ents.get(e3).cur.dead !== i2[e3].dead)] };
    if (this.view = this.phoneView(e2, r2, this.anim.spot)) this.anim.cam.from = m2, this.blend = { from: h2, start: n2 + g2, dur: t2 ? 1 : Af.move }, this.markView();
    this.applySpotlight(this.anim.spot, i2), t2 && this.finish(), this.wake();
  }
  finish(e2 = false) {
    if (!this.anim) return;
    for (let [e3, t3] of [...this.ents]) t3.tween && (t3.tween.remove ? this.removeEntity(e3) : (t3.cur = t3.tween.to, t3.tween = null, this.renderEntity(t3)));
    for (let [e3, t3] of [...this.links]) t3.tween && (t3.tween.remove ? (t3.el.remove(), t3.label.remove(), this.links.delete(e3)) : (t3[t3.tween.key] = t3.tween.to, t3.tween = null));
    this.setCam(this.anim.cam.to), this.sortDepth(), this.updateLinks(true), this.clearSpotlight();
    let t2 = this.anim;
    this.anim = null, e2 || this.settle(t2);
  }
  applySpotlight(spot, nextIds) {
    if (!spot.length || spot.length >= Object.keys(nextIds).length) return;
    const s2 = new Set(spot);
    for (const [k2, v2] of this.ents) {
      if (v2.cur.type === `zone` || v2.cur.type === `panel` || v2.cur.type === `ring`) continue;
      v2.el.classList.toggle(`is-dim`, !s2.has(k2));
    }
  }
  clearSpotlight() {
    clearTimeout(this.dimTimer);
    for (const v2 of this.ents.values()) v2.el.classList.remove(`is-dim`);
  }
  settle(e2) {
    if (!e2.warmed) this.flows = e2.flows.map((e3) => ({ ...e3, acc: 0.75, n: 0, rr: 0 }));
    if (e2.spot.length < this.ents.size) for (let t2 of e2.spot) this.spotlight(t2);
    this.dimTimer = setTimeout(() => this.clearSpotlight(), 1500);
    this.onSettle?.();
  }
  retheme() {
    this.defs.innerHTML = themeSvg(svgDefs());
    for (let e2 of this.ents.values()) this.renderEntity(e2);
    for (let e2 of this.links.values()) e2.labelKey = null, e2.labelBorn = 0;
    this.updateLinks(true);
  }
  addEntity(e2, t2) {
    let n2 = Ef(`g`, { "data-id": e2, class: `ent ent--${t2.type}` }), r2 = Ef(`g`, { "data-id": e2 });
    (up.has(t2.type) ? this.L.floor : this.L.ents).appendChild(n2), (t2.type === `panel` ? this.L.hud : this.L.over).appendChild(r2);
    let i2 = { id: e2, cur: { ...t2 }, el: n2, overEl: r2, poly: null, tween: null };
    return this.ents.set(e2, i2), this.renderEntity(i2), this.onEntity?.(i2), i2;
  }
  removeEntity(e2) {
    let t2 = this.ents.get(e2);
    t2.el.remove(), t2.overEl.remove(), this.ents.delete(e2);
  }
  renderEntity(e2) {
    if (e2.cur.type === `panel`) {
      let t3 = shapes.panel({ ...e2.cur, x: 0, y: 0, z: 0, dx: 0, dy: 0 });
      e2.overEl.innerHTML = `<g transform="translate(${fixed(e2.cur.sx || 0)} ${fixed(e2.cur.sy || 0)}) scale(${fixed(this.hudScale)})">${themeSvg(t3.over)}</g>`, e2.poly = null, e2.solid = null, e2.name = null, e2.bounds = null;
      return;
    }
    let t2 = shapes[e2.cur.type](e2.cur);
    e2.el.innerHTML = themeSvg(t2.body), e2.overEl.innerHTML = themeSvg(t2.over), e2.poly = t2.poly, e2.solid = t2.solid, e2.name = t2.name, e2.bounds = t2.bounds;
  }
  sortDepth() {
    let e2 = [...this.ents.values()].filter((e3) => !up.has(e3.cur.type)).sort((e3, t3) => depthOf(e3.cur) - depthOf(t3.cur)), t2 = [...this.L.ents.children];
    if (e2.some((e3, n2) => t2[n2] !== e3.el)) for (let t3 of e2) this.L.ents.appendChild(t3.el);
  }
  spotlight(e2) {
    let t2 = this.ents.get(e2);
    if (!t2 || [`panel`, `queue`, `zone`, `ring`].includes(t2.cur.type)) return;
    let [n2, r2, i2, a2] = footprint(t2.cur), o2 = 0.6, s2 = Ef(`path`, { class: `spot`, d: closedPath([iso(n2 - o2, i2 - o2), iso(n2 - o2, a2 + o2), iso(r2 + o2, a2 + o2), iso(r2 + o2, i2 - o2)], 7) });
    this.L.floor.appendChild(s2), this.expire(s2, 2500);
  }
  addLink(e2, t2) {
    let n2 = Ef(`path`, { class: `link` });
    this.L.links.appendChild(n2);
    let r2 = Ef(`g`, { class: `link-label` });
    this.L.over.appendChild(r2);
    let i2 = { id: e2, spec: t2, el: n2, label: r2, draw: 1, opacity: 1, tween: null, len: 0 };
    return this.links.set(e2, i2), this.styleLink(i2), i2;
  }
  styleLink(e2) {
    let t2 = e2.spec.style || `solid`;
    e2.el.setAttribute(`class`, `link link--${t2}`);
  }
  updateLinks(e2 = false) {
    this.updateShifts(e2);
    let t2 = (e3) => topOf(this.ents.get(e3).cur);
    for (let e3 of this.links.values()) {
      let n3 = e3.spec;
      if (!this.ents.has(n3.from) || n3.to && !this.ents.has(n3.to)) continue;
      let r2 = n3.pts.map((e4) => iso(...hp(e4, t2), 0));
      r2 = trimTo(r2, this.ents.get(n3.from), 3, trimStart, this.ents.get(n3.from).cur.lift), n3.to && (r2 = trimTo(r2, this.ents.get(n3.to), n3.heads === `none` ? 3 : 4, trimEnd, this.ents.get(n3.to).cur.lift)), e3.pts = r2, e3.el.setAttribute(`d`, openPath(r2, 9)), e3.len = e3.el.getTotalLength();
      let i2 = n3.style || `solid`, a2 = i2 === `off` ? `url(#arrow-muted)` : `url(#arrow)`, o2 = e3.draw > 0.97 && i2 !== `beat` && i2 !== `cut`;
      if (e3.el.setAttribute(`marker-end`, o2 && n3.heads !== `none` ? a2 : ``), e3.el.setAttribute(`marker-start`, o2 && n3.heads === `both` ? a2 : ``), e3.draw < 1 && i2 === `solid` ? (e3.el.style.strokeDasharray = `${fixed(e3.len)} ${fixed(e3.len)}`, e3.el.style.strokeDashoffset = fixed(e3.len * (1 - e3.draw)), e3.el.style.opacity = 1) : (e3.el.style.strokeDasharray = ``, e3.el.style.strokeDashoffset = ``, e3.el.style.opacity = fixed(e3.opacity * (i2 === `solid` ? 1 : kf(e3.draw * 1.4)))), n3.label) {
        let t3 = this.labelText(e3), r3 = `${t3}|${n3.labelTone || ``}`;
        e3.labelKey !== r3 && (e3.labelKey && (e3.labelBorn = performance.now()), e3.label.innerHTML = themeSvg(pill(0, 0, t3, { tone: n3.labelTone || `paper`, size: Hf })), e3.labelKey = r3);
        let i3 = e3.labelBorn ? kf((performance.now() - e3.labelBorn) / 320) : 1;
        e3.label.style.opacity = fixed(kf((e3.draw - 0.6) / 0.4) * e3.opacity * i3);
      } else e3.labelKey &&= (e3.label.innerHTML = ``, null);
    }
    let n2 = this.plans.get(this.scene)?.picks || {};
    for (let t3 of this.links.values()) {
      let r2 = t3.spec;
      if (!r2.label || !t3.pts) continue;
      let { w: i2, h: a2 } = rp(this.labelText(t3)), o2 = Qf(t3.pts, r2.labelAt ?? 0.5, i2, () => 0, n2[t3.id]?.side ?? 0, a2), off = n2[t3.id]?.off || [0, 0];
      o2.cx += off[0], o2.cy += off[1];
      t3.lpos = t3.labelFrom && this.anim && !e2 ? [Of(t3.labelFrom[0], o2.cx, this.progress), Of(t3.labelFrom[1], o2.cy, this.progress)] : [o2.cx, o2.cy], t3.label.setAttribute(`transform`, `translate(${fixed(t3.lpos[0])} ${fixed(t3.lpos[1])})`);
      if (t3.labelFrom && this.anim && !e2 && Math.hypot(t3.labelFrom[0] - o2.cx, t3.labelFrom[1] - o2.cy) > 10) t3.label.style.opacity = fixed(t3.label.style.opacity * travelFade(this.progress));
    }
  }
  // A label that travels is not visible in the middle of its way, so it cannot cross other text.
  fadeMoving(ent, to, instant) {
    const { tween: t, shiftFrom: from = to } = ent;
    let k = 1;
    if (this.anim && !instant && !t?.remove) {
      if (t && [`x`, `y`, `x0`, `y0`].some((key) => t.from[key] !== t.to[key])) k = kf((performance.now() - t.start - t.delay) / t.dur);
      else if (Math.hypot(from[0] - to[0], from[1] - to[1]) > 10) k = this.progress;
    }
    // The label of a new part appears when the part is almost in its place.
    const rises = this.anim && !instant && t && !t.remove && (t.from.lift || 0) !== (t.to.lift || 0) ? kf((performance.now() - t.start - t.delay) / t.dur) : 1;
    const seen = (k > 0 && k < 1 ? travelFade(k) : 1) * kf((rises - 0.6) / 0.4), value = seen < 1 ? String(fixed(seen)) : ``;
    if (ent.overEl.style.opacity !== value) ent.overEl.style.opacity = value;
  }
  // Moves the labels of each part to the free place that the plan found.
  updateShifts(instant) {
    const shifts = this.plans.get(this.scene)?.shift || {};
    for (const [id, ent] of this.ents) {
      this.fadeMoving(ent, shifts[id] || [0, 0], instant);
      const to = shifts[id] || [0, 0], from = ent.shiftFrom, k = from && this.anim && !instant ? this.progress : 1;
      const at = k < 1 ? [Of(from[0], to[0], k), Of(from[1], to[1], k)] : to;
      if (ent.shift && ent.shift[0] === at[0] && ent.shift[1] === at[1]) continue;
      ent.shift = at, ent.overEl.setAttribute(`transform`, `translate(${fixed(at[0])} ${fixed(at[1])})`);
    }
  }
  labelText(e2) {
    let t2 = this.plans.get(this.scene)?.picks?.[e2.id];
    return t2 && t2.label === e2.spec.label ? t2.text : e2.spec.label;
  }
  clearPackets(e2 = false) {
    for (let t2 of this.packets) e2 ? t2.el.remove() : (t2.el.classList.add(`pkt--leave`), this.expire(t2.el, 260));
    this.packets = [];
  }
  pickRoute(e2) {
    let t2 = e2.pattern ? e2.pattern[e2.n % e2.pattern.length] : e2.kind || `req`;
    if (e2.routes) {
      let n3;
      if (e2.pick === `weights`) {
        let t3 = e2.routes.map((e3) => e3.weight ?? 1), r2 = Math.random() * t3.reduce((e3, t4) => e3 + t4, 0);
        n3 = t3.findIndex((e3) => (r2 -= e3) <= 0), n3 < 0 && (n3 = t3.length - 1);
      } else n3 = e2.rr % e2.routes.length, e2.rr += 1;
      return e2.n += 1, { route: e2.routes[n3].path, kind: e2.routes[n3].kind || t2 };
    }
    let n2 = e2.route.map((t3) => {
      if (typeof t3 == `string`) return t3;
      if (e2.pick === `weights`) {
        let n4 = Math.random() * e2.weights.reduce((e3, t4) => e3 + t4, 0);
        for (let r2 = 0; r2 < t3.length; r2++) if (n4 -= e2.weights[r2], n4 <= 0) return t3[r2];
        return t3[t3.length - 1];
      }
      let n3 = t3[e2.rr % t3.length];
      return e2.rr += 1, n3;
    });
    return e2.n += 1, { route: n2, kind: t2 };
  }
  spawn(e2) {
    if (e2.fanout) {
      e2.n += 1;
      for (let t3 of e2.routes) this.launch(t3.path, t3.kind || e2.kind || `req`, e2);
      return;
    }
    let { route: t2, kind: n2 } = this.pickRoute(e2);
    this.launch(t2, n2, e2);
  }
  launch(e2, t2, n2) {
    let ready = (id) => {
      let link = this.links.get(id);
      return link && !link.tween && !this.ents.get(link.spec.from)?.tween && !this.ents.get(link.spec.to)?.tween;
    };
    if (!e2.every(ready)) return;
    let r2 = Ef(`g`, { class: `pkt pkt--${t2}` }), now = performance.now(), showTag = n2.tag && (!n2._lastTag || now - n2._lastTag > 1600), tagSvg = ``;
    if (showTag) {
      n2._lastTag = now;
      let tw = String(n2.tag).length * 5.4 + 10;
      tagSvg = `<g class="pkt-tag"><rect class="pkt-tag__box" x="${-tw / 2}" y="-21" width="${tw}" height="12.5" rx="4"/><text x="0" y="-12" text-anchor="middle">${n2.tag}</text></g>`;
    }
    r2.innerHTML = (t2 === `ping` || t2 === `kill` ? `<circle r="3.6"/>` : t2 === `heavy` ? `<rect x="-6" y="-6" width="12" height="12" rx="3.5"/>` : t2 === `write` || t2 === `queue` ? `<rect x="-4.2" y="-4.2" width="8.4" height="8.4" rx="2"/>` : t2 === `msg` || t2 === `poison` ? `<rect x="-4.8" y="-4.8" width="9.6" height="9.6" rx="2.4"/>` : `<circle r="4.3"/>`) + tagSvg, this.L.packets.appendChild(r2), this.packets.push({ route: e2, seg: 0, d: 0, kind: t2, el: r2, back: false, bounce: !!n2.bounce, dwell: 0, speed: n2.speed || 1, hold: n2.hold || 0 });
  }
  burst(e2, t2, n2) {
    let r2 = Ef(`g`, { class: `fx fx--${n2}`, transform: `translate(${fixed(e2)} ${fixed(t2)})` });
    r2.innerHTML = n2 === `fail` ? `<circle r="5" class="fx-ring"/><path d="M-3.6,-3.6 L3.6,3.6 M3.6,-3.6 L-3.6,3.6" class="fx-x"/>` : `<circle r="4.3" class="fx-ring"/>`, this.L.packets.appendChild(r2), this.expire(r2, 700);
  }
  stepPackets(e2) {
    for (let t3 of this.flows) for (t3.acc += e2 * t3.rate; t3.acc >= 1; ) --t3.acc, this.spawn(t3);
    let t2 = [];
    for (let n2 of this.packets) {
      if (n2.dwell > 0) {
        if (n2.dwell -= e2, n2.dwell > 0) {
          t2.push(n2);
          continue;
        }
        n2.el.style.opacity = 1, n2.back && (n2.el.classList.remove(`pkt--held`), n2.el.classList.add(`pkt--back`));
      }
      let r2 = this.links.get(n2.route[n2.seg]);
      if (!r2) {
        n2.el.remove();
        continue;
      }
      let i2 = cp * n2.speed * (lp[n2.kind] || 1);
      n2.d += i2 * e2;
      let a2 = r2.len || r2.el.getTotalLength(), o2 = r2.spec.style || `solid`, s2 = o2 === `beat` || o2 === `cut` ? `none` : r2.spec.heads, c2 = s2 === `both` ? Bf : 0, l2 = a2 - (s2 === `none` ? 0 : Bf);
      l2 - c2 < 10 && (c2 = 0, l2 = a2);
      let u2 = l2 - c2;
      if (n2.d >= u2) {
        let e3 = r2.el.getPointAtLength(n2.back ? c2 : l2);
        if (!n2.back && Math.random() < (r2.spec.fail || 0)) {
          this.burst(e3.x, e3.y, `fail`), n2.el.remove();
          continue;
        }
        if (!n2.back && n2.seg < n2.route.length - 1) {
          n2.seg += 1, n2.d = 0, n2.dwell = 0.16, n2.el.style.opacity = 0, t2.push(n2);
          continue;
        }
        if (n2.bounce && !n2.back) {
          n2.back = true, n2.d = 0, n2.hold ? (n2.dwell = n2.hold, n2.el.classList.add(`pkt--held`)) : n2.el.classList.add(`pkt--back`), t2.push(n2);
          continue;
        }
        if (n2.back && n2.seg > 0) {
          --n2.seg, n2.d = 0, n2.dwell = 0.16, n2.el.style.opacity = 0, t2.push(n2);
          continue;
        }
        this.burst(e3.x, e3.y, `ok`), n2.el.remove();
        continue;
      }
      let d2 = r2.el.getPointAtLength(n2.back ? l2 - n2.d : c2 + n2.d);
      n2.el.setAttribute(`transform`, `translate(${fixed(d2.x)} ${fixed(d2.y)})`), t2.push(n2);
    }
    this.packets = t2;
  }
  tick(e2) {
    let t2 = Math.min(0.05, (e2 - this.last) / 1e3);
    if (this.last = e2, this.anim) {
      let t3 = this.anim.cam, n2 = this.progress = Df.inOut(kf((e2 - this.anim.start - t3.delay) / t3.dur));
      this.setCam({ x: Of(t3.from.x, t3.to.x, n2), y: Of(t3.from.y, t3.to.y, n2), w: Of(t3.from.w, t3.to.w, n2), h: Of(t3.from.h, t3.to.h, n2) });
      let r2 = false;
      for (let [t4, n3] of [...this.ents]) {
        let i2 = n3.tween;
        if (!i2) continue;
        let a2 = (e2 - i2.start - i2.delay) / i2.dur;
        if (a2 < 0 && !i2.started) continue;
        i2.started = true;
        let o2 = kf(a2), s2 = i2.ease(o2), c2 = i2.remove || o2 >= 0.5 || !i2.started ? { ...i2.to } : { ...i2.from };
        !i2.remove && o2 < 0.5 && (c2.cpu = i2.from.cpu);
        for (let e3 in i2.to) {
          let t5 = i2.from[e3], n4 = i2.to[e3];
          typeof t5 != `number` || typeof n4 != `number` || e3 === `cpu` && (t5 < 0 || n4 < 0) || (c2[e3] = Of(t5, n4, e3 === `lift` && i2.liftEase ? i2.liftEase(o2) : (e3 === `count` || e3 === `n`) && i2.countEase ? i2.countEase(o2) : s2));
        }
        let l2 = 1 - kf(o2 / 0.42), u2 = kf((o2 - 0.55) / 0.4);
        if (i2.tagSwap && (c2.tagFade = o2 < 0.5 ? l2 : u2), i2.labelSwap && (c2.labelFade = o2 < 0.5 ? l2 : u2), i2.card) {
          let e3 = i2.card, t5 = e3.w1, n4 = e3.h1;
          if (e3.swap) {
            let r3 = Df.inOut(kf((o2 - 0.24) / 0.48));
            t5 = Of(e3.w0, e3.w1, r3), n4 = Of(e3.h0, e3.h1, r3), c2.boxW = t5, c2.boxH = n4, c2.fade = o2 < 0.5 ? 1 - kf(o2 / 0.24) : kf((o2 - 0.72) / 0.28);
          }
          e3.keep && Object.assign(c2, this.dockAt(e3.keep, t5, n4));
        }
        n3.cur = c2, this.renderEntity(n3), r2 = true, o2 >= 1 && (i2.remove ? this.removeEntity(t4) : (n3.cur = i2.to, n3.tween = null, this.renderEntity(n3)));
      }
      for (let [t4, n3] of [...this.links]) {
        let r3 = n3.tween;
        if (!r3) continue;
        let i2 = kf((e2 - r3.start - r3.delay) / r3.dur);
        n3[r3.key] = Of(r3.from, r3.to, Df.inOut(i2)), i2 >= 1 && (r3.remove ? (n3.el.remove(), n3.label.remove(), this.links.delete(t4)) : n3.tween = null);
      }
      if (!this.anim.warmed && e2 >= this.anim.warmAt) {
        this.anim.warmed = true, this.flows = this.anim.flows.map((e3) => ({ ...e3, acc: 0.65, n: 0, rr: 0 }));
      }
      if (r2 && this.sortDepth(), this.updateLinks(), e2 >= this.anim.end) {
        let e3 = this.anim;
        this.anim = null, this.updateLinks(true), this.settle(e3);
      }
    }
    this.blend && !this.anim && this.setCam(this.cam), this.paused || this.stepPackets(t2 * (this.pace || 1));
  }
};

// Draws one step of a lesson as static SVG text, for the server. It uses the same layout code as the live stage.
const travelFade = (k) => Math.max(0, Math.abs(2 * k - 1) * 4 - 3);
export function sceneSvg(scenes, index, { width = 828, height = 620 } = {}) {
  const plan = Object.create(Stage.prototype);
  Object.assign(plan, { host: { clientWidth: width, clientHeight: height }, showCards: false, hudScale: 1 });
  let at = null;
  for (let i = 0; i <= index; i++) at = plan.planFor(scenes[i], at);
  const scene = scenes[index], ents = Object.entries(scene.entities).filter(([, e]) => e.type !== `panel`).map(([id, e]) => {
    const cur = pp(e);
    return { id, cur, art: shapes[cur.type](cur) };
  }), byId = Object.fromEntries(ents.map((e) => [e.id, e])), base = (id) => topOf(byId[id].cur);
  let links = ``, labels = ``;
  for (const [id, spec] of Object.entries(scene.links || {})) {
    if (!byId[spec.from] || spec.to && !byId[spec.to]) continue;
    let pts = trimTo(spec.pts.map((p) => iso(...hp(p, base), 0)), byId[spec.from].art, 3, trimStart);
    if (spec.to) pts = trimTo(pts, byId[spec.to].art, spec.heads === `none` ? 3 : 4, trimEnd);
    const style = spec.style || `solid`, head = style === `off` ? `url(#arrow-muted)` : `url(#arrow)`, plain = style === `beat` || style === `cut`;
    links += `<path class="link link--${style}" d="${openPath(pts, 9)}"${!plain && spec.heads !== `none` ? ` marker-end="${head}"` : ``}${!plain && spec.heads === `both` ? ` marker-start="${head}"` : ``}/>`;
    if (!spec.label) continue;
    const pick = at.picks[id], text = pick?.text ?? spec.label, box = rp(text), pos = Qf(pts, spec.labelAt ?? 0.5, box.w, () => 0, pick?.side ?? 0, box.h), off = pick?.off || [0, 0];
    labels += `<g class="link-label" transform="translate(${fixed(pos.cx + off[0])} ${fixed(pos.cy + off[1])})">${pill(0, 0, text, { tone: spec.labelTone || `paper`, size: Hf })}</g>`;
  }
  const group = (list) => list.map((e) => `<g class="ent ent--${e.cur.type}">${e.art.body}</g>`).join(``);
  const { x, y, w, h } = at.cam, solid = ents.filter((e) => !up.has(e.cur.type)).sort((a, b) => depthOf(a.cur) - depthOf(b.cur));
  return `<svg class="stage-svg stage-svg--server" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${sceneLabel(scene)}" viewBox="${[x, y, w, h].map(fixed).join(` `)}"><defs>${svgDefs()}</defs><g>${group(ents.filter((e) => up.has(e.cur.type)))}</g><g>${links}</g><g>${group(solid)}</g><g>${ents.map((e) => `<g transform="translate(${(at.shift[e.id] || [0, 0]).join(` `)})">${e.art.over}</g>`).join(``)}${labels}</g></svg>`;
}
const plainText = (value) => [].concat(value || []).join(` `).replace(/<[^>]+>/g, ``).replace(/&(?!\w+;)/g, `&amp;`).replace(/"/g, `&quot;`);
export function sceneLabel(scene) {
  const parts = Object.values(scene.entities).map((e) => plainText(e.type === `panel` ? e.title : e.label)).filter(Boolean);
  return `Diagram: ${[...new Set(parts)].join(`, `)}`;
}
