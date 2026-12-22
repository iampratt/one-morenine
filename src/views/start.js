// The first page of the site.
import { allLessons, courseModules } from '../lib/course.js';
import { icon } from '../lib/icons.js';
import { PAINT, createField } from '../lib/blockfield.js';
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
      <p class="ld-up" data-fall aria-hidden="true"><b id="ld-up">100%</b> uptime<span>Hit the blocks. They repair themselves.</span></p>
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
    <section class="ld-end"><h2 data-fall aria-label="Go break something." id="ld-last">${letters('Go break something.')}</h2><a class="ld-btn" href="/${at.lesson.id}/${at.step + 1}" data-fall>${at.fresh ? 'Start lesson 1' : 'Continue the course'}${icon('arrowRight', { size: 20, stroke: 2.6 })}</a></section>
    <div class="ld-down" id="ld-down" role="status" hidden></div>
  </div>`;
  const stage = ctx.borrowStage(env.one('#bp-stage'), { replay() {} });
  // On a phone, this page shows the complete diagram and not a part of it.
  stage.phoneView = () => null;
  stage.frame(growth.map((g) => g.scene));
  stage.goTo(growth[0].scene);
  if (env.fixed) return null;

  const field = createField(env.one('#ld-field'), { still, texts: page.querySelectorAll('.ld-hero > [data-fall]'), onHealth: (up) => { const el = env.one('#ld-up'); el.textContent = `${up}%`; el.parentElement.classList.toggle('is-low', up < 100); } });
  // Each letter of the last line falls when the pointer or a finger touches it, and then comes back.
  const drop = (e) => { const i = e.target.closest('i'); if (i && !still()) { i.style.setProperty('--turn', `${Math.random() * 120 - 60}deg`); i.classList.add('is-hit'); } }, last = env.one('#ld-last');
  last.addEventListener('pointerover', drop); last.addEventListener('pointerdown', drop);
  last.addEventListener('animationend', (e) => e.target.classList.remove('is-hit'));
  stops.push(field.stop, () => { delete stage.phoneView; ctx.returnStage(); });

  // The scroll place selects the size of the system.
  const box = env.one('#ld-grow'), items = [...box.querySelectorAll('li')], count = env.one('#ld-count'), sizes = growth.map((g) => g.count);
  let now = 0, queued = 0;
  const follow = () => {
    queued = 0;
    const r = box.getBoundingClientRect(), part = Math.max(0, Math.min(1, -(r.top - 66) / Math.max(1, r.height - innerHeight + 66))) * (growth.length - 1);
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

  // The button takes the full page down. A replica then takes over.
  const kill = env.one('#ld-kill'), down = env.one('#ld-down'), timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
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
    later(() => { down.innerHTML = '<b>…</b><p>A replica takes over.</p>'; }, 2300);
    later(() => { restore(); down.hidden = true; ctx.toast('Back online. This is failover.', 'check'); kill.firstElementChild.textContent = 'You pressed it'; if (!page.querySelector('.ld-why')) kill.insertAdjacentHTML('afterend', '<a class="ld-link ld-why" href="/redundancy/1">Learn how a system survives this</a>'); }, 3900);
  };
  stops.push(() => { timers.forEach(clearTimeout); restore(); });
  follow();
  return null;
}
