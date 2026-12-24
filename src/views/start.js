// The first page of the site.
import { allLessons, courseModules } from '../lib/course.js';
import { icon } from '../lib/icons.js';
import { PAINT, WORDS, createField, wordsOf } from '../lib/blockfield.js';
import { dueReviews } from '../client/store.js';
import { nextPlace } from './progress.js';
import { env } from './env.js';

const GROUNDS = ['#a8d8ff', '#5fe39a', '#ffd84a', '#ff9dc4', '#b5a4ff', '#ff6a4d'], KEYS = ['#ffd84a', '#a8d8ff', '#ff9dc4', '#5fe39a', '#ff8d7e', '#b5a4ff', '#fff'];
const WAYS = [
  ['/practice', 'Fix a system that is on fire', '173 incidents, quizzes and sums. Pick a fix and see what it does.', '#ff6a4d'],
  ['/build', 'Build the design yourself', 'You get a pile of blocks. Some of them do not belong there.', '#5fe39a'],
  ['/interview', 'Sit a timed interview', 'The clock runs, you answer, then you score yourself against a rubric.', '#a8d8ff'],
  ['/blueprints', 'Grow a product to ten million users', 'Move one slider and see what to add at each size.', '#ff9dc4'],
];
// Small pictures made of the same blocks. Block: [column, row, height above the ground, tall, colour, class].
const [RED, SKY, ROSE, GREEN, WHITE, VIOLET] = PAINT, SUN = ['#ffd84a', '#dba800', '#ab8200'], DARK = ['#4a4a4a', '#2a2a2a', '#111'];
function art(blocks) {
  const u = 26, at = ([c, r, z]) => [(c - r) * u, (c + r) * u / 2 - z * u], xs = [], ys = [];
  const body = [...blocks].sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[2] - b[2]).map((b) => {
    const [x, y] = at(b), t = b[3] * u, h = u / 2;
    xs.push(x - u, x + u); ys.push(y - t - h, y + h);
    return `<g${b[5] ? ` class="${b[5]}"` : ''}${b[6] ? ` style="--i:${b[6]}"` : ''}><path fill="${b[4][1]}" d="M${x - u} ${y - t}L${x} ${y + h - t}V${y + h}L${x - u} ${y}Z"/><path fill="${b[4][2]}" d="M${x + u} ${y - t}L${x} ${y + h - t}V${y + h}L${x + u} ${y}Z"/><path fill="${b[4][0]}" d="M${x} ${y - h - t}L${x + u} ${y - t}L${x} ${y + h - t}L${x - u} ${y - t}Z"/></g>`;
  }).join(''), left = Math.min(...xs) - 6, top = Math.min(...ys) - 34;
  return `<svg class="ld-art" viewBox="${left} ${top} ${Math.max(...xs) + 6 - left} ${Math.max(...ys) + 6 - top}" aria-hidden="true">${body}</svg>`;
}
const ring = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI * 0.75; return [2.7 * Math.cos(a), 2.7 * Math.sin(a), 0, 0.7, i < 8 ? SUN : WHITE, 'is-tick', i + 1]; });
const ART = [
  art([[0, 0, 0, 2.2, SKY], [2, 0, 0, 2.2, DARK], [4, 0, 0, 2.2, SKY], [2, 0, 2.6, 0.9, SUN, 'is-flame', 1], [2, 0, 4.2, 0.6, WHITE, 'is-flame', 2], [2, 0, 5.4, 0.35, SUN, 'is-flame', 3], [0, 2, 0, 0.6, WHITE], [2, 2, 0, 0.6, RED], [4, 2, 0, 0.6, WHITE]]),
  art([[0, 0, 0, 1, VIOLET], [1, 0, 0, 1, VIOLET], [2, 0, 0, 1, VIOLET], [0, 1, 0, 1, WHITE], [1, 1, 0, 1, WHITE], [0, 2, 0, 1, SUN], [0, 0, 1, 1, SUN], [1, 0, 1, 1, SUN], [0, 0, 2, 1, ROSE], [2.2, 1.2, 1.5, 1, RED, 'is-float', 1], [4, 2, 0, 1, SKY], [2, 4, 0, 1, ROSE]]),
  art([...ring, [0, 0, 0, 0.7, RED, 'is-tick', 13]]),
  art([0.4, 0.9, 1.5, 2.3, 3.3, 4.6].map((h, i) => [i * 1.12, -i * 0.25, 0, h, [WHITE, SKY, GREEN, SUN, VIOLET, RED][i], 'is-bar', i + 1])),
];
const letters = (text) => text.split(' ').map((w) => `<span class="ld-word">${[...w].map((c) => `<i>${c}</i>`).join('')}</span>`).join(' ');
const TAPE = ['Caches fail', 'Queues fill up', 'Disks die', 'Clocks lie', 'Leaders vanish', 'Networks split', 'Retries multiply', 'Tokens cost money'];
// Short sounds, only after the reader turns them on.
let audio = null;
function beep(from, to, seconds, type = 'sine', loud = 0.25) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + seconds);
}
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
const NEXT = [['BREAK', 'THINGS'], ['FIVE', 'NINES'], ['SHIP', 'IT'], ['ON', 'CALL'], WORDS];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let stops = [];

export function hide() { for (const stop of stops) stop(); stops = []; }

export function show(ctx) {
  hide();
  const { page, store, item } = ctx, at = nextPlace(store), due = dueReviews().length, { growth } = item;
  page.innerHTML = `<div class="ld">
    <section class="ld-hero"><canvas id="ld-field" aria-hidden="true"></canvas>
      <h1 data-fall>Learn system design. Break it first.</h1>
      <div class="ld-hero__go" data-fall><p>${allLessons.length} free lessons with moving diagrams. Stop a server, watch the damage, then learn the fix.</p>
        <a class="ld-btn" href="/${at.lesson.id}/${at.step + 1}">${at.fresh ? 'Start lesson 1' : `Continue: ${at.lesson.title}`}${icon('arrowRight', { size: 20, stroke: 2.6 })}</a>
        ${at.fresh ? '' : `<a class="ld-link" href="/progress">My progress${due ? `, ${due} to review` : ''}</a>`}</div>
      <form class="ld-up" data-fall><p aria-hidden="true"><b id="ld-up">100%</b> uptime<span id="ld-tip">Hit the blocks, or hold and drag.</span></p>
        <div><input id="ld-word" maxlength="13" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Type your own word" aria-label="Type your own word for the blocks"><button type="button" id="ld-sound" aria-pressed="false">Sound off</button></div></form>
    </section>
    <div class="ld-tape" aria-hidden="true" data-fall><div>${[0, 1, 2, 3].map(() => TAPE.map((t) => `<span>${t}</span>`).join('')).join('')}</div></div>
    <section class="ld-grow" id="ld-grow" style="--n:${growth.length};--ground:${GROUNDS[0]}"><div class="ld-grow__pin">
      <div class="ld-grow__text" data-fall><h2><b id="ld-count">${growth[0].users}</b> users</h2>
        <ol>${growth.map((g, i) => `<li${i ? '' : ' class="is-on"'}><h3>${g.title}</h3><p>${g.text}</p></li>`).join('')}</ol></div>
      <div class="ld-grow__stage" id="bp-stage"></div></div></section>
    <section class="ld-button"><h2 data-fall>Production is healthy. Keep it that way.</h2>
      <button type="button" id="ld-kill" data-fall><span>Do not press</span></button></section>
    <section class="ld-ways"><h2 data-fall>Reading is the easy part.</h2><div>${WAYS.map(([href, title, text, ground], i) => `<a href="${href}" style="--ground:${ground}" data-fall>${ART[i]}<b>${title}</b><span>${text}</span></a>`).join('')}</div></section>
    <section class="ld-wall"><h2 data-fall>All ${allLessons.length} lessons. Start on any block.</h2>
      ${courseModules.map((m, i) => `<div class="ld-wall__row" style="--key:${KEYS[i % KEYS.length]}" data-fall><h3>${m.title}</h3><div>${m.lessons.map((l) => `<a href="/${l.id}/1">${l.title}</a>`).join('')}</div></div>`).join('')}</section>
    <section class="ld-end"><h2 data-fall aria-label="Go break something." id="ld-last">${letters('Go break something.')}</h2><a class="ld-btn" href="/${at.lesson.id}/${at.step + 1}" data-fall>${at.fresh ? 'Start lesson 1' : 'Continue the course'}${icon('arrowRight', { size: 20, stroke: 2.6 })}</a>
      <p class="ld-by" role="img" aria-label="Created by Pratyush Srivastava" data-fall><span>Created by</span> ${letters('Pratyush Srivastava')}</p></section>
    <div class="ld-down" id="ld-down" role="status" hidden></div>
  </div>`;
  const stage = ctx.borrowStage(env.one('#bp-stage'), { replay() {} });
  // On a phone, this page shows the complete diagram and not a part of it.
  stage.phoneView = () => null;
  stage.maxZoom = 2.8;
  stage.frame(growth.map((g) => g.scene));
  stage.goTo(growth[0].scene);
  if (env.fixed) return null;

  const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms)), tip = env.one('#ld-tip'), word = env.one('#ld-word');
  let broken = 0, outages = 0;
  const field = createField(env.one('#ld-field'), { still, texts: ['h1', '.ld-up', '.ld-hero__go'].map((s) => page.querySelector(`.ld-hero > ${s}`)), onHealth: (up) => { const el = env.one('#ld-up'); el.textContent = `${up}%`; el.parentElement.classList.toggle('is-low', up < 100); },
    onHit: (n) => { broken += n; tip.textContent = `${broken.toLocaleString('en-US')} blocks broken. Below 45%, all goes down.`; beep(130 + Math.random() * 50, 38, 0.28, 'triangle', 0.5); },
    onOutage: () => { tip.textContent = 'Total outage. New blocks arrive.'; beep(420, 30, 1.4, 'sawtooth', 0.22); later(() => { word.value = ''; field.setWords(NEXT[outages++ % NEXT.length]); tip.textContent = `Outages: ${outages}. Do it again.`; }, 1500); } });
  let typed = 0;
  word.oninput = () => { clearTimeout(typed); typed = setTimeout(() => { field.setWords(wordsOf(word.value)); tip.textContent = 'Your word is live. Now break it.'; }, 350); };
  word.form.onsubmit = (e) => e.preventDefault();
  stops.push(() => clearTimeout(typed));
  const sound = env.one('#ld-sound');
  sound.onclick = () => {
    if (audio) { audio.close(); audio = null; } else { audio = new AudioContext(); beep(262, 523, 0.25); }
    sound.setAttribute('aria-pressed', !!audio); sound.textContent = audio ? 'Sound on' : 'Sound off';
  };
  stops.push(() => { audio?.close(); audio = null; });

  // Each letter of the last line and of the name falls when the pointer or a finger touches it, and then comes back.
  const drop = (e) => { const i = e.target.closest('.ld-word i'); if (i && !still()) { i.style.setProperty('--turn', `${Math.random() * 120 - 60}deg`); i.classList.add('is-hit'); } }, last = page.querySelector('.ld-end');
  last.addEventListener('pointerover', drop); last.addEventListener('pointerdown', drop);
  last.addEventListener('animationend', (e) => e.target.classList.remove('is-hit'));
  stops.push(field.stop, () => { delete stage.phoneView; delete stage.maxZoom; ctx.returnStage(); });

  // The scroll place selects the size of the system.
  const box = env.one('#ld-grow'), items = [...box.querySelectorAll('li')], count = env.one('#ld-count'), sizes = growth.map((g) => g.count);
  let now = 0, queued = 0;
  const follow = () => {
    queued = 0;
    const r = box.getBoundingClientRect(), top = document.querySelector('.topbar').getBoundingClientRect().bottom, part = Math.max(0, Math.min(1, (top - r.top) / Math.max(1, r.height - innerHeight + top))) * (growth.length - 1);
    const low = Math.floor(part), i = Math.round(part), size = sizes[low] * ((sizes[low + 1] || sizes[low]) / sizes[low]) ** (part - low), digits = 10 ** Math.max(0, Math.floor(Math.log10(size)) - 1);
    count.textContent = (Math.round(size / digits) * digits).toLocaleString('en-US');
    if (i === now) return;
    now = i;
    box.style.setProperty('--ground', GROUNDS[i]);
    items.forEach((li, n) => li.classList.toggle('is-on', n === i));
    stage.goTo(growth[i].scene);
  };
  const scroll = () => { queued ||= requestAnimationFrame(follow); };
  document.addEventListener('scroll', scroll, { capture: true, passive: true });
  stops.push(() => { document.removeEventListener('scroll', scroll, { capture: true }); cancelAnimationFrame(queued); });

  // The page leans with the scroll speed, and the lesson keys rise near the pointer.
  const all = page.firstElementChild, wall = page.querySelector('.ld-wall'), keys = [...wall.querySelectorAll('a')];
  // Only visible parts lean. A value on the full page would make the browser compute each element again.
  const leaning = [...page.querySelectorAll('.ld h2, .ld-ways a, .ld-wall__row h3, .ld-tape div')].map((el, i) => ({ el, turn: el.closest('.ld-tape') ? 0.4 : i % 2 ? -1.4 : 1 }));
  const inView = new Set(), watcher = new IntersectionObserver((list) => { for (const e of list) { if (e.isIntersecting) inView.add(e.target); else { inView.delete(e.target); e.target.style.rotate = ''; } } }, { rootMargin: '80px' });
  leaning.forEach(({ el }) => watcher.observe(el));
  let lean = 0, place = null, swing = 0, wave = 0, at2 = null;
  const settle = () => { lean *= 0.88; if (Math.abs(lean) < 0.02) lean = 0; for (const { el, turn } of leaning) if (inView.has(el)) el.style.rotate = lean ? `${(lean * turn).toFixed(3)}deg` : ''; swing = lean ? requestAnimationFrame(settle) : 0; };
  const tilt = () => { const top = all.getBoundingClientRect().top; if (place !== null && !still()) { lean = Math.max(-3.2, Math.min(3.2, lean + (place - top) / 160)); swing ||= requestAnimationFrame(settle); } place = top; };
  document.addEventListener('scroll', tilt, { capture: true, passive: true });
  const rise = () => {
    wave = 0;
    const spots = keys.map((k) => { const r = k.getBoundingClientRect(); return at2 ? Math.hypot(r.left + r.width / 2 - at2.x, (r.top + r.height / 2 - at2.y) * 1.5) : 999; });
    keys.forEach((k, i) => { k.style.translate = spots[i] < 260 ? `0 ${(-26 * (1 - spots[i] / 260) ** 2).toFixed(1)}px` : ''; });
  };
  const over = (e) => { if (e.pointerType === 'touch' || still()) return; at2 = e.type === 'pointerleave' ? null : { x: e.clientX, y: e.clientY }; wave ||= requestAnimationFrame(rise); };
  wall.addEventListener('pointermove', over); wall.addEventListener('pointerleave', over);
  wall.addEventListener('pointerover', (e) => { const i = keys.indexOf(e.target.closest('a')); if (i >= 0) beep(NOTES[i % NOTES.length], NOTES[i % NOTES.length], 0.22, 'triangle', 0.12); });
  stops.push(() => { document.removeEventListener('scroll', tilt, { capture: true }); watcher.disconnect(); cancelAnimationFrame(swing); cancelAnimationFrame(wave); });

  // The button takes the full page down. A replica then takes over.
  const kill = env.one('#ld-kill'), down = env.one('#ld-down');
  const parts = () => [...page.querySelectorAll('[data-fall]'), document.querySelector('.topbar')];
  const restore = () => { page.classList.remove('is-down'); for (const el of parts()) { el.classList.remove('is-falling'); el.style.removeProperty('--fall'); } };
  kill.onclick = () => {
    if (page.classList.contains('is-down')) return;
    page.classList.add('is-down');
    if (!still()) for (const el of parts()) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      el.style.setProperty('--fall', `translate(${(Math.random() - 0.5) * 260}px, ${innerHeight - r.top + 120}px) rotate(${(Math.random() - 0.5) * 90}deg)`);
      el.style.setProperty('--wait', `${Math.random() * 260}ms`);
      el.classList.add('is-falling');
    }
    down.hidden = false;
    down.innerHTML = '<b>503</b><p>You pressed it. The only server is down.</p>';
    beep(700, 28, 1.8, 'sawtooth', 0.25);
    later(() => { down.innerHTML = '<b>…</b><p>A replica takes over.</p>'; beep(196, 784, 0.9, 'square', 0.08); }, 2300);
    later(() => { restore(); down.hidden = true; ctx.toast('Back online. This is failover.', 'check'); kill.firstElementChild.textContent = 'You pressed it'; if (!page.querySelector('.ld-why')) kill.insertAdjacentHTML('afterend', '<a class="ld-link ld-why" href="/redundancy/1">Learn how a system survives this</a>'); }, 3900);
  };
  stops.push(() => { timers.forEach(clearTimeout); restore(); });
  follow();
  return null;
}
