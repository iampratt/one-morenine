// The first screen: a field of 3D blocks that spells two words. Blocks rise under the pointer, and a click breaks them. Then they repair themselves.
const FONT = Object.fromEntries(`A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01111 10000 10000 10000 10000 10000 01111
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01111 10000 10000 10011 10001 10001 01111
H 10001 10001 10001 11111 10001 10001 10001
I 11111 00100 00100 00100 00100 00100 11111
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 11001 10101 10101 10011 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 10001 01010 00100
W 10001 10001 10001 10101 10101 11011 10001
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
0 01110 10001 10011 10101 11001 10001 01110
1 00100 01100 00100 00100 00100 00100 01110
2 01110 10001 00001 00110 01000 10000 11111
3 11110 00001 00001 01110 00001 00001 11110
4 10010 10010 10010 11111 00010 00010 00010
5 11111 10000 10000 11110 00001 00001 11110
6 01110 10000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 01000 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00001 01110`.split('\n').map((line) => { const [ch, ...rows] = line.split(' '); return [ch, rows]; }));
// Top, left side and right side of each colour.
export const PAINT = [['#ff6a4d', '#c93d22', '#a32b13'], ['#a8d8ff', '#5ea6e0', '#3c82bd'], ['#ff9dc4', '#dd5f93', '#b53f71'], ['#5fe39a', '#2fae68', '#1d8a4e'], ['#ffffff', '#cfcfcf', '#9f9f9f'], ['#b5a4ff', '#7f69e0', '#5e48bd']];
const FLOOR = ['#ffe27a', '#e0ae12', '#b98d00'], NIGHT = ['#33406e', '#222b50', '#171d3a'], DEAD = ['#3a3a3a', '#1f1f1f', '#0c0c0c'], HOT = PAINT[0];
// At night, the top of a block stays bright and the sides go dark.
const SKY = [11, 14, 28], dim = (hex, part) => `rgb(${SKY.map((v, i) => Math.round(v + (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) - v) * part))})`;
const dark = new Map(PAINT.map((p) => [p, [p[0], dim(p[1], 0.62), dim(p[2], 0.5)]]));
export const WORDS = ['1 MORE', 'NINE'];
const TALL = 1.7, PAD = 26;

export function createField(canvas, { still, words = WORDS, texts = [], paints = PAINT, demo = true, onHealth = () => {}, onHit = () => {}, onOutage = () => {} }) {
  const ctx = canvas.getContext('2d'), cells = new Map(), bits = [], runs = [];
  let w = 0, h = 0, u = 10, ox = 0, oy = 0, order = [], frame = 0, last = 0, seen = true, pointer = null, touched = false, health = 100, pressed = null, outage = false;
  const key = (c, r) => c * 1000 + r;
  for (let c = -PAD; c < 36 + PAD; c++) for (let r = -PAD; r < 16 + PAD; r++) cells.set(key(c, r), { c, r, z: 0, v: 0, fall: 0, down: 0, base: 0, paint: FLOOR });
  let solid = [], letters = [];
  // Puts one or two words of six letters on the field. The blocks fall from the sky.
  function setWords(lines) {
    for (const k of cells.values()) Object.assign(k, { base: 0, paint: FLOOR, down: 0, wait: 0, fall: 0 });
    lines.forEach((word, line) => [...word].forEach((ch, i) => FONT[ch]?.forEach((row, y) => [...row].forEach((on, x) => {
      if (on === '1') Object.assign(cells.get(key(i * 6 + x + Math.floor((36 - word.length * 6) / 2) + (lines.length > 1 ? line * 3 : 1), y + (lines.length > 1 ? line * 9 : 4))), { paint: paints[(i + line * 2) % paints.length], base: TALL, letter: line * 6 + i });
    }))));
    solid = [...cells.values()].filter((k) => k.base);
    letters = [...new Set(solid.map((k) => k.letter))].map((id) => solid.filter((k) => k.letter === id)).map((own) => ({ own, c: own.reduce((n, k) => n + k.c, 0) / own.length, r: own.reduce((n, k) => n + k.r, 0) / own.length, paint: own[0].paint }));
    const now = performance.now();
    for (const k of solid) if (still()) k.z = k.base; else Object.assign(k, { z: k.base, v: 0, drop: 0, wait: now + 100 + k.c * 20 + k.r * 16 + Math.random() * 120, fall: 46 });
    if (still() && w) draw(); else wake();
  }
  const px = (c, r) => ox + (c + r) * u, py = (c, r) => oy + (r - c) * u * 0.5;

  function size() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!box.width || !box.height) return;
    w = box.width; h = box.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const origin = canvas.getBoundingClientRect(), walls = [...texts].map((el) => el.getBoundingClientRect());
    // On a phone, the words fill the space between the word box and the text below it.
    const from = w < 700 ? Math.max(...walls.slice(0, -1).map((b) => b.bottom)) - origin.top : 0, to = w < 700 ? walls.at(-1).top - origin.top : h;
    u = Math.min(w / (w < 700 ? 53 : 62), (to - from) / (w < 700 ? 29 : 31));
    ox = w / 2 - 25.5 * u; oy = (from + to) / 2 + 11 * u * 0.5;
    order = [...cells.values()].filter((k) => { const x = px(k.c, k.r), y = py(k.c, k.r); return x > -3 * u && x < w + 3 * u && y > -3 * u && y < h + 5 * u; }).sort((a, b) => (a.r - a.c) - (b.r - b.c) || a.c - b.c);
    // The traffic stays away from the text.
    for (const k of cells.values()) { const x = px(k.c, k.r) + origin.left, y = py(k.c, k.r) + origin.top; k.quiet = walls.some((b) => x > b.left - 2 * u && x < b.right + 2 * u && y > b.top - 2 * u && y < b.bottom + 2 * u); }
    draw();
  }
  function box(x, y, tall, [top, left, right], s = 1) {
    const a = u * s, b = a * 0.5, t = tall * u;
    ctx.lineWidth = Math.max(0.8, u * 0.07);
    if (t > 0.5) {
      ctx.fillStyle = left; ctx.beginPath(); ctx.moveTo(x - a, y - t); ctx.lineTo(x, y + b - t); ctx.lineTo(x, y + b); ctx.lineTo(x - a, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = right; ctx.beginPath(); ctx.moveTo(x + a, y - t); ctx.lineTo(x, y + b - t); ctx.lineTo(x, y + b); ctx.lineTo(x + a, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = top; ctx.beginPath(); ctx.moveTo(x, y - b - t); ctx.lineTo(x + a, y - t); ctx.lineTo(x, y + b - t); ctx.lineTo(x - a, y - t); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  function light(x, y, size, color, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5); ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
    g.addColorStop(0, color); g.addColorStop(1, `${color}00`);
    ctx.fillStyle = g; ctx.fillRect(-size, -size, size * 2, size * 2); ctx.restore();
  }
  // The night ground: a street grid, the light of each letter and the lamp of the pointer.
  function ground() {
    const x = pointer ? px(pointer.c, pointer.r) : w / 2, y = pointer ? py(pointer.c, pointer.r) : h / 2, g = ctx.createRadialGradient(x, y, 0, x, y, 26 * u);
    g.addColorStop(0, pointer ? '#8fa2f0' : '#3d4a85'); g.addColorStop(1, '#1b2242');
    ctx.strokeStyle = g; ctx.lineWidth = 1; ctx.beginPath();
    for (let c = -PAD - 0.5; c < 36 + PAD; c += 2) { ctx.moveTo(px(c, -PAD), py(c, -PAD)); ctx.lineTo(px(c, 16 + PAD), py(c, 16 + PAD)); }
    for (let r = -PAD - 0.5; r < 16 + PAD; r += 2) { ctx.moveTo(px(-PAD, r), py(-PAD, r)); ctx.lineTo(px(36 + PAD, r), py(36 + PAD, r)); }
    ctx.stroke();
    for (const l of letters) light(px(l.c, l.r), py(l.c, l.r), 9 * u, l.paint[0], 0.42 * l.own.filter((k) => !k.down && k.fall < 1).length / l.own.length);
    if (pointer) light(x, y, 8 * u, '#ffe9a3', 0.3);
  }
  // Two windows on each side that no other block hides. Some go off and on again.
  function windows(k, now) {
    const x = px(k.c, k.r), y = py(k.c, k.r) - k.fall * u, t = k.z * u;
    for (const side of [-1, 1]) {
      const next = cells.get(side < 0 ? key(k.c - 1, k.r) : key(k.c, k.r + 1));
      if (next?.base && !next.down) continue;
      for (const row of [0, 1]) {
        const a = x + side * u * 0.7, b = x + side * u * 0.3, top = y - t + t * (row ? 0.56 : 0.16), tall = t * 0.26;
        ctx.fillStyle = Math.sin(k.c * 12.9 + k.r * 78.2 + row * 37 + side * 5 + now / 5000) > -0.45 ? '#ffe9a3' : '#10142a';
        ctx.beginPath(); ctx.moveTo(a, top + u * 0.15); ctx.lineTo(b, top + u * 0.35); ctx.lineTo(b, top + u * 0.35 + tall); ctx.lineTo(a, top + u * 0.15 + tall); ctx.closePath(); ctx.fill();
      }
    }
  }
  function draw() {
    ctx.clearRect(0, 0, w, h);
    const night = document.documentElement.dataset.theme === 'dark', now = performance.now();
    if (night) ground();
    ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
    for (const k of order) {
      if (k.z < 0.12 && !k.down) continue;
      box(px(k.c, k.r), py(k.c, k.r) - k.fall * u, Math.max(k.z, 0.12), k.down ? DEAD : k.hot > 0 ? HOT : !night ? k.paint : k.paint === FLOOR ? NIGHT : dark.get(k.paint) || k.paint);
      if (night && k.base && !k.down && k.z > 0.8) windows(k, now);
    }
    for (const b of bits) box(b.x, b.y, b.s * 1.4, b.paint, b.s);
  }
  function step(now) {
    frame = 0;
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
    last = now;
    if (runs.length < 9 && Math.random() < 0.05) { const along = Math.random() < 0.5; runs.push({ along, at: -PAD, line: Math.floor(Math.random() * 40) - 12, speed: 16 + Math.random() * 22 }); }
    for (const k of order) {
      if (k.wait > now) { k.fall = 46; continue; }
      if (k.fall > 0) { k.drop = (k.drop || 0) + 150 * dt; k.fall -= k.drop * dt; if (k.fall <= 0) { k.fall = 0; k.v = -7; k.drop = 0; } }
      if (k.down && now > k.down) { k.down = 0; k.v = 9; }
      let to = k.down ? 0 : k.base;
      if (pointer && !k.down && (k.base || !k.quiet)) { const d = Math.hypot(k.c - pointer.c, k.r - pointer.r); if (d < 4.6) to += (1 - d / 4.6) ** 2 * 3; }
      k.hot = Math.max(0, (k.hot || 0) - dt * 4);
      if (k.hot > 0 && !k.base) to += 0.75;
      k.v += (to - k.z) * 210 * dt; k.v *= Math.exp(-13 * dt); k.z = Math.max(0, k.z + k.v * dt);
    }
    for (let i = runs.length; i--;) {
      const t = runs[i]; t.at += t.speed * dt;
      const k = cells.get(t.along ? key(Math.round(t.at), t.line) : key(t.line, Math.round(t.at)));
      if (k && !k.base && !k.quiet) k.hot = 1;
      if (t.at > 62) runs.splice(i, 1);
    }
    for (let i = bits.length; i--;) { const b = bits[i]; b.vy += 1500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > h + 60) bits.splice(i, 1); }
    const up = Math.round((solid.filter((k) => !k.down).length / Math.max(1, solid.length)) * 1000) / 10;
    if (up !== health) onHealth(health = up);
    if (up < 45 && !outage) { outage = true; hit({ c: 18, r: 8 }, 60); onOutage(); setTimeout(() => { outage = false; }, 2500); }
    draw();
    wake();
  }
  const wake = () => { if (!frame && seen && !still() && !document.hidden) frame = requestAnimationFrame(step); };
  const cellAt = (e) => { const b = canvas.getBoundingClientRect(), a = (e.clientX - b.left - ox) / u, d = (e.clientY - b.top - oy) / (u * 0.5); return { c: (a - d) / 2, r: (a + d) / 2 }; };
  function hit(at, size = 5.5) {
    const now = performance.now();
    let broken = 0;
    for (const k of order) {
      const d = Math.hypot(k.c - at.c, k.r - at.r);
      if (d < size) {
        if (k.base && !k.down && bits.length < 170) bits.push({ x: px(k.c, k.r), y: py(k.c, k.r) - u * 2, vx: (Math.random() - 0.5) * 900, vy: -500 - Math.random() * 700, s: 0.5 + Math.random() * 0.6, paint: k.paint });
        if (k.base) { if (!k.down) broken++; k.down = now + 2600 + Math.min(d, 6) * 200; }
        k.v = 0;
      } else if (d < 15 && (k.base || !k.quiet)) k.v += (15 - d) * (size / 5.5) * 1.2;
    }
    if (broken) onHit(broken);
    wake();
  }
  const move = (e) => {
    const at = cellAt(e);
    if (e.pointerType !== 'touch') pointer = at;
    if (pressed && Math.hypot(at.c - pressed.c, at.r - pressed.r) > 2) hit(pressed = at, 4);
  }, leave = () => { pointer = null; }, press = (e) => { touched = true; if (!still()) hit(pressed = cellAt(e)); }, release = () => { pressed = null; };
  // One hit without the reader shows what the field can do.
  const first = demo && setTimeout(() => { if (!touched && seen && !still()) hit({ c: 24, r: 8 }); }, 3600);
  canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerleave', leave); canvas.addEventListener('pointerdown', press); addEventListener('pointerup', release); addEventListener('pointercancel', release);
  document.addEventListener('visibilitychange', wake);
  const theme = new MutationObserver(() => { if (w) draw(); });
  theme.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  const sizes = new ResizeObserver(size), sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  setWords(words); sizes.observe(canvas); sight.observe(canvas); size(); wake();
  return { setWords, stop() { clearTimeout(first); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); cancelAnimationFrame(frame); frame = -1; theme.disconnect(); sizes.disconnect(); sight.disconnect(); document.removeEventListener('visibilitychange', wake); } };
}

// Two lines of six letters from the text of the reader.
export function wordsOf(text) {
  const parts = text.toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g, '').trim().split(/ +/).filter(Boolean);
  if (!parts.length) return WORDS;
  return parts.length > 1 ? parts.slice(0, 2).map((w) => w.slice(0, 6)) : [parts[0].slice(0, 6), parts[0].slice(6, 12)].filter(Boolean);
}
