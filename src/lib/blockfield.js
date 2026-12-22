// The first screen: a field of 3D blocks that spells two words. Blocks rise under the pointer, and a click breaks them. Then they repair themselves.
const FONT = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
};
// Top, left side and right side of each colour.
export const PAINT = [['#ff6a4d', '#c93d22', '#a32b13'], ['#a8d8ff', '#5ea6e0', '#3c82bd'], ['#ff9dc4', '#dd5f93', '#b53f71'], ['#5fe39a', '#2fae68', '#1d8a4e'], ['#ffffff', '#cfcfcf', '#9f9f9f'], ['#b5a4ff', '#7f69e0', '#5e48bd']];
const FLOOR = ['#ffe27a', '#e0ae12', '#b98d00'], DEAD = ['#3a3a3a', '#1f1f1f', '#0c0c0c'], HOT = PAINT[0];
const WORDS = ['SYSTEM', 'CRAFT'], TALL = 1.7, PAD = 26;

export function createField(canvas, { still, texts, onHealth }) {
  const ctx = canvas.getContext('2d'), cells = new Map(), bits = [], runs = [];
  let w = 0, h = 0, u = 10, ox = 0, oy = 0, order = [], frame = 0, last = 0, seen = true, pointer = null, touched = false, health = 100;
  const key = (c, r) => c * 1000 + r;
  WORDS.forEach((word, line) => [...word].forEach((ch, i) => FONT[ch].forEach((row, y) => [...row].forEach((on, x) => {
    if (on === '1') cells.set(key(i * 6 + x + line * 3, y + line * 9), { paint: PAINT[(i + line * 2) % PAINT.length], base: TALL });
  }))));
  for (let c = -PAD; c < 36 + PAD; c++) for (let r = -PAD; r < 16 + PAD; r++) {
    const cell = cells.get(key(c, r)) || { paint: FLOOR, base: 0 };
    cells.set(key(c, r), Object.assign(cell, { c, r, z: cell.base, v: 0, fall: 0, down: 0 }));
  }
  const solid = [...cells.values()].filter((k) => k.base);
  const px = (c, r) => ox + (c + r) * u, py = (c, r) => oy + (r - c) * u * 0.5;

  function size() {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    if (!box.width || !box.height) return;
    w = box.width; h = box.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    u = Math.min(w / (w < 700 ? 53 : 62), h / 31);
    ox = w / 2 - 25.5 * u; oy = h / 2 + 11 * u * 0.5 + (w < 700 ? 0 : u * 1.5);
    order = [...cells.values()].filter((k) => { const x = px(k.c, k.r), y = py(k.c, k.r); return x > -3 * u && x < w + 3 * u && y > -3 * u && y < h + 5 * u; }).sort((a, b) => (a.r - a.c) - (b.r - b.c) || a.c - b.c);
    // The traffic stays away from the text.
    const origin = canvas.getBoundingClientRect(), walls = [...texts].map((el) => el.getBoundingClientRect());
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
  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#000'; ctx.lineJoin = 'round';
    for (const k of order) {
      if (k.z < 0.12 && !k.down) continue;
      box(px(k.c, k.r), py(k.c, k.r) - k.fall * u, Math.max(k.z, 0.12), k.down ? DEAD : k.hot > 0 ? HOT : k.paint);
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
    const up = Math.round((solid.filter((k) => !k.down).length / solid.length) * 1000) / 10;
    if (up !== health) onHealth(health = up);
    draw();
    wake();
  }
  const wake = () => { if (!frame && seen && !still() && !document.hidden) frame = requestAnimationFrame(step); };
  const cellAt = (e) => { const b = canvas.getBoundingClientRect(), a = (e.clientX - b.left - ox) / u, d = (e.clientY - b.top - oy) / (u * 0.5); return { c: (a - d) / 2, r: (a + d) / 2 }; };
  function hit(at) {
    const now = performance.now();
    for (const k of order) {
      const d = Math.hypot(k.c - at.c, k.r - at.r);
      if (d < 5.5) {
        if (k.base && !k.down && bits.length < 90) bits.push({ x: px(k.c, k.r), y: py(k.c, k.r) - u * 2, vx: (Math.random() - 0.5) * 900, vy: -500 - Math.random() * 700, s: 0.5 + Math.random() * 0.6, paint: k.paint });
        if (k.base) k.down = now + 1500 + d * 170;
        k.v = 0;
      } else if (d < 15 && (k.base || !k.quiet)) k.v += (15 - d) * 1.5;
    }
    wake();
  }
  const move = (e) => { if (e.pointerType !== 'touch') pointer = cellAt(e); }, leave = () => { pointer = null; }, press = (e) => { touched = true; if (!still()) hit(cellAt(e)); };
  // One hit without the reader shows what the field can do.
  const demo = setTimeout(() => { if (!touched && seen && !still()) hit({ c: 24, r: 8 }); }, 3600);
  canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerleave', leave); canvas.addEventListener('pointerdown', press);
  document.addEventListener('visibilitychange', wake);
  const sizes = new ResizeObserver(size), sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  if (!still()) { const born = performance.now(); for (const k of solid) k.wait = born + 100 + k.c * 26 + k.r * 18 + Math.random() * 120; }
  sizes.observe(canvas); sight.observe(canvas); size(); wake();
  return { stop() { clearTimeout(demo); cancelAnimationFrame(frame); frame = -1; sizes.disconnect(); sight.disconnect(); document.removeEventListener('visibilitychange', wake); } };
}
