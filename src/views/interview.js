import {
  ROLE_TRACKS,
  MOCK_PROMPTS,
  LEVEL_RUBRICS,
  RED_FLAGS,
  BEHAVIORAL_PROMPTS,
} from '../content/interview.js';
import { QUESTIONS } from '../content/questions.js';
import { courseModules as modules } from '../lib/course.js';
import { icon } from '../lib/icons.js';
import { env, refs as lessonsMap } from './env.js';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

let timerHandle = null;
const stopTimer = () => { clearInterval(timerHandle); timerHandle = null; };

const fmtTime = (secs) => {
  const m = Math.floor(Math.max(0, secs) / 60);
  const s = Math.max(0, secs) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const getProgress = (store) => {
  const doneLessons = new Set(store.get('done', []));
  const practiceObj = store.get('practice', {});
  const donePractice = new Set(Object.entries(practiceObj).filter(([, v]) => v?.done).map(([k]) => k));
  const doneMocks = new Set(store.get('mockDone', []));
  return { doneLessons, donePractice, doneMocks };
};

const practiceTitle = (id) => lessonsMap[`practice/${id}`]?.title || id.replace(/^check-/, 'Quiz: ').replace(/-/g, ' ');
const lessonTitle = (id) => {
  for (const m of modules) {
    const f = m.lessons.find((l) => l.id === id);
    if (f) return f.title;
  }
  return lessonsMap[id]?.title || id;
};

const roleStats = (role, prog) => {
  const lessons = role.coreLessons || [];
  const mocks = role.mockIds || [];
  const practice = role.practiceIds || [];
  const lDone = lessons.filter((id) => prog.doneLessons.has(id)).length;
  const mDone = mocks.filter((id) => prog.doneMocks.has(id)).length;
  const pDone = practice.filter((id) => prog.donePractice.has(id)).length;
  const total = lessons.length + mocks.length + practice.length;
  const done = lDone + mDone + pDone;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const next = [];
  for (const id of lessons) {
    if (!prog.doneLessons.has(id) && next.length < 2) {
      next.push({ kind: 'Lesson', title: lessonTitle(id), href: `/${id}/1` });
    }
  }
  for (const id of practice) {
    if (!prog.donePractice.has(id) && next.length < 3) {
      next.push({ kind: 'Practice', title: practiceTitle(id), href: `/practice/${id}` });
    }
  }
  for (const id of mocks) {
    if (!prog.doneMocks.has(id) && next.length < 3) {
      const m = MOCK_PROMPTS.find((x) => x.id === id);
      if (m) next.push({ kind: 'Mock', title: m.title, href: `/interview/mock/${m.id}` });
    }
  }
  return { lDone, lTotal: lessons.length, mDone, mTotal: mocks.length, pDone, pTotal: practice.length, done, total, pct, next };
};

function renderOverview(ctx) {
  const prog = getProgress(ctx.store);
  const selectedId = ctx.store.get('targetRole', ROLE_TRACKS[0]?.id || 'sde2');
  const activeRole = ROLE_TRACKS.find((r) => r.id === selectedId) || ROLE_TRACKS[0];
  const st = roleStats(activeRole, prog);

  return `<div class="pg iv">
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Interview Prep</div>
        <h1 class="pg__title">Prepare for your interview</h1>
        <p class="pg__sub">Choose your target role to see the lessons that matter for it. In each mock interview, you answer first and then compare with a model answer. Each lesson step also has an interview coach: press <kbd>I</kbd> in a lesson.</p>
      </div>
    </header>

    <section class="card iv-ready">
      <div class="iv-ready__stat">
        <span class="iv-ready__label">${esc(activeRole.title)} readiness</span>
        <div class="iv-ready__big">${st.pct}%</div>
        <div class="iv-bar"><span style="width:${st.pct}%"></span></div>
        <p class="muted-copy">${st.lDone}/${st.lTotal} core lessons · ${st.pDone}/${st.pTotal} drills · ${st.mDone}/${st.mTotal} mocks</p>
        <div style="margin-top:4px">
          <a class="iv-link-chip" href="/interview/role/${activeRole.id}">Open role checklist ${icon('arrowRight', { size: 12, stroke: 2.3 })}</a>
        </div>
      </div>
      <div>
        <div class="iv-ready__label" style="margin-bottom:8px">Suggested next steps</div>
        <div class="iv-next-list">
          ${st.next.length
            ? st.next
                .map(
                  (n) => `<a class="iv-next-item" href="${n.href}">
                  <span><small>${esc(n.kind)}</small>${esc(n.title)}</span>
                  ${icon('arrowRight', { size: 14, stroke: 2.2 })}
                </a>`
                )
                .join('')
            : `<div class="iv-next-item"><span><small>Ready</small>Every milestone in this track is checked off — try a timed mock!</span>${icon('check', { size: 14, stroke: 2.4 })}</div>`}
        </div>
      </div>
    </section>

    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">1 · Choose your target role</div>
        <span class="iv-section__sub">Changes your readiness card above</span>
      </div>
      <div class="iv-grid iv-grid--3">
        ${ROLE_TRACKS.map((r) => {
          const rs = roleStats(r, prog);
          const isSel = r.id === activeRole.id;
          return `<a class="card iv-card${isSel ? ' is-selected' : ''}" href="/interview/role/${r.id}" data-pick-role="${r.id}" style="${isSel ? 'border-color:var(--stroke-on);box-shadow:2px 3px 0 var(--drop);' : ''}">
            <div class="iv-card__top">
              <span class="iv-pill${isSel ? ' iv-pill--green' : ''}">${icon(r.icon, { size: 12, stroke: 2.2 })} ${esc(r.tag)}</span>
              <span class="muted-copy">${rs.pct}%</span>
            </div>
            <div class="iv-card__title">${esc(r.title)}</div>
            <div class="iv-card__desc">${esc(r.blurb)}</div>
            <div class="iv-bar"><span style="width:${rs.pct}%"></span></div>
            <div class="iv-card__foot">
              <span>${rs.lTotal} lessons · ${rs.mTotal} mocks</span>
              ${icon('arrowRight', { size: 14, stroke: 2.2 })}
            </div>
          </a>`;
        }).join('')}
      </div>
    </div>

    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">2 · Practice rooms</div>
        <span class="iv-section__sub">Open any room when you feel ready</span>
      </div>
      <div class="iv-grid iv-grid--3">
        <a class="card iv-card" href="/interview/questions">
          <div class="iv-card__top"><span class="iv-pill iv-pill--green">${icon('target', { size: 12, stroke: 2.2 })} ${QUESTION_COUNT} questions</span></div>
          <div class="iv-card__title">Interview Questions</div>
          <div class="iv-card__desc">Real design questions by topic. Each one tells you the hard part and links to the lesson that answers it.</div>
          <div class="iv-card__foot"><span>See the questions</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
        </a>
        <a class="card iv-card" href="/interview/mocks">
          <div class="iv-card__top"><span class="iv-pill iv-pill--violet">${icon('timer', { size: 12, stroke: 2.2 })} ${MOCK_PROMPTS.length} prompts</span><span class="muted-copy">${prog.doneMocks.size} done</span></div>
          <div class="iv-card__title">Phased Mock Prompts</div>
          <div class="iv-card__desc">HLD, LLD, AI/GenAI, FDE, client, and debugging prompts in 6 phases. You answer first, then you see the model points. The timer is optional.</div>
          <div class="iv-card__foot"><span>Start a mock</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
        </a>
        <a class="card iv-card" href="/interview/rubrics">
          <div class="iv-card__top"><span class="iv-pill iv-pill--amber">${icon('scale', { size: 12, stroke: 2.2 })} ${LEVEL_RUBRICS.length} levels</span></div>
          <div class="iv-card__title">Level Rubrics & Red Flags</div>
          <div class="iv-card__desc">See what separates Weak, Strong, and Standout answers across SDE-1 through Staff, AI, and FDE loops.</div>
          <div class="iv-card__foot"><span>Inspect rubrics</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
        </a>
        <a class="card iv-card" href="/interview/behavioral">
          <div class="iv-card__top"><span class="iv-pill iv-pill--green">${icon('message', { size: 12, stroke: 2.2 })} ${BEHAVIORAL_PROMPTS.length} prompts</span></div>
          <div class="iv-card__title">Behavioral & Judgment Bank</div>
          <div class="iv-card__desc">Outages, disagreements, ambiguity, legacy code, and AI-era ownership prompts with STAR cues and traps.</div>
          <div class="iv-card__foot"><span>Prepare stories</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
        </a>
      </div>
    </div>
    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">3 · How Strong-Hire answers sound</div>
        <span class="iv-section__sub">4 natural beats · ~20–30 s spoken aloud</span>
      </div>
      <div class="iv-beats">
        <div class="card iv-beat"><span class="iv-beat__n">1</span><b>Stance</b><p>Lead in first person with your call and the constraint driving it — skip textbook definitions.</p></div>
        <div class="card iv-beat"><span class="iv-beat__n">2</span><b>Mechanism</b><p>Name the concrete protocol, invariant, or napkin number that actually solves the bottleneck.</p></div>
        <div class="card iv-beat"><span class="iv-beat__n">3</span><b>Trade-off tax</b><p>Say what it costs you, and the threshold where you’d keep it simpler or pivot instead.</p></div>
        <div class="card iv-beat"><span class="iv-beat__n">4</span><b>Day-2 proof</b><p>Close with how you’d verify, alert, fail safely, or check priority with the interviewer.</p></div>
      </div>
    </div>
  </div>`;
}

function renderRole(ctx, roleId) {
  const role = ROLE_TRACKS.find((r) => r.id === roleId);
  if (!role) return renderOverview(ctx);
  ctx.store.set('targetRole', role.id);
  const prog = getProgress(ctx.store);
  const st = roleStats(role, prog);

  return `<div class="pg iv">
    <a class="pg__back" href="/interview">${icon('arrowLeft', { size: 14, stroke: 2.2 })}Interview Prep</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Target Role · ${esc(role.tag)}</div>
        <h1 class="pg__title">${esc(role.title)}</h1>
        <p class="pg__sub">${esc(role.blurb)}</p>
      </div>
      <div class="pg__tags">
        <span class="tag tag--mint">${icon('target', { size: 13, stroke: 2.2 })}${st.pct}% ready</span>
        <span class="tag tag--sand">${icon('book', { size: 13, stroke: 2 })}${st.lDone}/${st.lTotal} lessons</span>
      </div>
    </header>

    <div class="iv-bar" style="margin-top:8px"><span style="width:${st.pct}%"></span></div>

    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">Core lessons</div>
        <span class="iv-section__sub">${st.lDone} of ${st.lTotal} completed</span>
      </div>
      <div class="iv-checklist">
        ${role.coreLessons
          .map((id) => {
            const done = prog.doneLessons.has(id);
            const mins = lessonsMap[id]?.minutes || 6;
            return `<a class="iv-check${done ? ' is-done' : ''}" href="/${id}/1">
              <span class="iv-check__box">${icon('check', { size: 11, stroke: 3 })}</span>
              <span>${esc(lessonTitle(id))}</span>
              <span class="iv-check__meta">${mins}m</span>
            </a>`;
          })
          .join('')}
      </div>
    </div>

    ${role.deepDives?.length ? `
    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">Optional deep dives</div>
        <span class="iv-section__sub">Reach for these if your loop leans specialized</span>
      </div>
      <div class="iv-checklist">
        ${role.deepDives
          .map((id) => {
            const done = prog.doneLessons.has(id);
            const mins = lessonsMap[id]?.minutes || 6;
            return `<a class="iv-check${done ? ' is-done' : ''}" href="/${id}/1">
              <span class="iv-check__box">${icon('check', { size: 11, stroke: 3 })}</span>
              <span>${esc(lessonTitle(id))}</span>
              <span class="iv-check__meta">${mins}m</span>
            </a>`;
          })
          .join('')}
      </div>
    </div>` : ''}

    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">Hands-on drills & quizzes</div>
        <span class="iv-section__sub">${st.pDone} of ${st.pTotal} solved</span>
      </div>
      <div class="iv-checklist">
        ${role.practiceIds
          .map((id) => {
            const done = prog.donePractice.has(id);
            return `<a class="iv-check${done ? ' is-done' : ''}" href="/practice/${id}">
              <span class="iv-check__box">${icon('check', { size: 11, stroke: 3 })}</span>
              <span>${esc(practiceTitle(id))}</span>
              <span class="iv-check__meta">practice</span>
            </a>`;
          })
          .join('')}
      </div>
    </div>

    <div class="iv-section">
      <div class="iv-section__head">
        <div class="eyebrow">Recommended mock interviews</div>
        <span class="iv-section__sub">${st.mDone} of ${st.mTotal} practiced</span>
      </div>
      <div class="iv-grid">
        ${role.mockIds
          .map((id) => MOCK_PROMPTS.find((m) => m.id === id))
          .filter(Boolean)
          .map((m) => {
            const done = prog.doneMocks.has(m.id);
            return `<a class="card iv-card" href="/interview/mock/${m.id}">
              <div class="iv-card__top">
                <span class="iv-pill">${esc(m.category)}</span>
                ${done ? `<span class="iv-pill iv-pill--green">${icon('check', { size: 11, stroke: 3 })} Practiced</span>` : `<span class="muted-copy">${m.minutes} min</span>`}
              </div>
              <div class="iv-card__title">${esc(m.title)}</div>
              <div class="iv-card__desc">${esc(m.prompt)}</div>
              <div class="iv-card__foot"><span>Open phased mock</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
            </a>`;
          })
          .join('')}
      </div>
    </div>
  </div>`;
}

const QUESTION_COUNT = QUESTIONS.flatMap((g) => g.items).length;
const LEVELS = ['beginner', 'intermediate', 'advanced'];

function renderQuestions() {
  const choices = (kind, names) => `<div class="iv-filters" role="group" aria-label="${kind}">${['All', ...names].map((n, i) => `<button type="button" class="iv-chip-btn${i ? '' : ' is-active'}" data-q-${kind}="${i ? esc(n) : ''}" aria-pressed="${!i}">${i ? esc(n[0].toUpperCase() + n.slice(1)) : `All ${kind}s`}</button>`).join('')}</div>`;
  const card = (x) => {
    const lesson = lessonsMap[x.lesson], exercise = lessonsMap[`practice/s-${x.lesson}`];
    return `<article class="card iv-card" data-level="${lesson.level}">
        <div class="iv-card__top"><span class="iv-pill">${lesson.level}</span><span class="muted-copy">${lesson.minutes} min</span></div>
        <h3 class="iv-card__title">${esc(x.ask)}</h3>
        <p class="iv-card__desc"><b>The hard part:</b> ${esc(x.hard)}</p>
        ${x.missing ? `<p class="iv-q__part"><b>Answered in part.</b> Not in the lesson: ${esc(x.missing)}.</p>` : ''}
        <div class="iv-phase__links"><a class="iv-link-chip" href="/${x.lesson}/1">${icon('book', { size: 12, stroke: 2.2 })} ${esc(lessonTitle(x.lesson))}</a>${exercise ? `<a class="iv-link-chip" href="/practice/s-${x.lesson}">${icon('settings', { size: 12, stroke: 2.2 })} Exercise</a>` : ''}${x.mock ? `<a class="iv-link-chip" href="/interview/mock/${x.mock}">${icon('timer', { size: 12, stroke: 2.2 })} Mock</a>` : ''}</div>
      </article>`;
  };
  return `<div class="pg iv">
    <a class="pg__back" href="/interview">${icon('arrowLeft', { size: 14, stroke: 2.2 })}Interview Prep</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Interview Questions</div>
        <h1 class="pg__title">System design interview questions</h1>
        <p class="pg__sub">Read a question. Think for five minutes and draw your answer. Then open the lesson and compare.</p>
      </div>
      <div class="pg__tags"><span class="tag tag--mint">${icon('target', { size: 13, stroke: 2 })}<span id="iv-q-count" role="status">${QUESTION_COUNT} questions</span></span></div>
    </header>
    ${choices('topic', QUESTIONS.map((g) => g.topic))}
    ${choices('level', LEVELS)}
    <p class="my__empty" id="iv-q-none" hidden>No question has this topic and this level. Choose another level.</p>
    ${QUESTIONS.map((g) => `<section class="iv-section" data-topic="${esc(g.topic)}"><div class="iv-section__head"><h2 class="eyebrow">${esc(g.topic)}</h2></div><div class="iv-grid">${g.items.map(card).join('')}</div></section>`).join('')}
  </div>`;
}

function filterQuestions(root) {
  const chosen = { topic: '', level: '' };
  for (const kind of ['topic', 'level']) {
    const buttons = [...root.querySelectorAll(`[data-q-${kind}]`)];
    for (const btn of buttons) btn.onclick = () => {
      chosen[kind] = btn.getAttribute(`data-q-${kind}`);
      for (const b of buttons) { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn); }
      let count = 0;
      for (const group of root.querySelectorAll('[data-topic]')) {
        let shown = 0;
        for (const card of group.querySelectorAll('[data-level]')) {
          card.hidden = !!((chosen.topic && group.dataset.topic !== chosen.topic) || (chosen.level && card.dataset.level !== chosen.level));
          if (!card.hidden) shown++;
        }
        group.hidden = !shown;
        count += shown;
      }
      root.querySelector('#iv-q-count').textContent = `${count} question${count === 1 ? '' : 's'}`;
      root.querySelector('#iv-q-none').hidden = count > 0;
    };
  }
}

function renderMocksList(ctx, filter = 'All') {
  const prog = getProgress(ctx.store);
  const cats = ['All', ...new Set(MOCK_PROMPTS.map((m) => m.category))];
  const shown = filter === 'All' ? MOCK_PROMPTS : MOCK_PROMPTS.filter((m) => m.category === filter);

  return `<div class="pg iv">
    <a class="pg__back" href="/interview">${icon('arrowLeft', { size: 14, stroke: 2.2 })}Interview Prep</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Mock Interviews</div>
        <h1 class="pg__title">Phased mock prompts</h1>
        <p class="pg__sub">Each prompt unfolds step by step. Answer out loud or on paper first, then open each phase to check what strong candidates cover.</p>
      </div>
      <div class="pg__tags">
        <span class="tag tag--violet">${icon('timer', { size: 13, stroke: 2 })}${MOCK_PROMPTS.length} prompts</span>
        <span class="tag tag--mint">${icon('check', { size: 13, stroke: 2.4 })}${prog.doneMocks.size} practiced</span>
      </div>
    </header>

    <div class="iv-filters">
      ${cats.map((c) => `<button type="button" class="iv-chip-btn${c === filter ? ' is-active' : ''}" data-mock-cat="${esc(c)}">${esc(c)}</button>`).join('')}
    </div>

    <div class="iv-grid">
      ${shown
        .map((m) => {
          const done = prog.doneMocks.has(m.id);
          return `<a class="card iv-card" href="/interview/mock/${m.id}">
            <div class="iv-card__top">
              <span class="iv-pill">${esc(m.category)} · ${esc(m.level)}</span>
              ${done ? `<span class="iv-pill iv-pill--green">${icon('check', { size: 11, stroke: 3 })} Done</span>` : `<span class="muted-copy">${m.minutes} min</span>`}
            </div>
            <div class="iv-card__title">${esc(m.title)}</div>
            <div class="iv-card__desc">${esc(m.prompt)}</div>
            <div class="iv-card__foot"><span>${m.phases.length} phases</span>${icon('arrowRight', { size: 14, stroke: 2.2 })}</div>
          </a>`;
        })
        .join('')}
    </div>
  </div>`;
}

function renderMockDetail(ctx, mockId) {
  const m = MOCK_PROMPTS.find((x) => x.id === mockId);
  if (!m) return renderMocksList(ctx);
  const best = ctx.store.get('mockScores', {})[m.id], open = ctx.store.get('mockRun', null)?.id === m.id;
  const prog = getProgress(ctx.store);
  const isDone = prog.doneMocks.has(m.id);

  return `<div class="pg iv">
    <a class="pg__back" href="/interview/mocks">${icon('arrowLeft', { size: 14, stroke: 2.2 })}All mock prompts</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">${esc(m.category)} · ${esc(m.level)}</div>
        <h1 class="pg__title">${esc(m.title)}</h1>
        <p class="pg__sub">${esc(m.prompt)}</p>
      </div>
      <div class="pg__tags" style="align-items:center">
        ${best ? `<span class="iv-pill">Best score ${best.score}%</span>` : ''}
        <button type="button" class="btn-pop iv-start" id="iv-start">${icon('clock', { size: 15, stroke: 2.2 })}${open ? 'Continue the interview' : `Start a ${m.minutes}-minute interview`}</button>
      </div>
    </header>

    <div class="iv-section" style="margin-top:20px">
      ${m.phases
        .map(
          (ph, i) => `<section class="iv-phase" data-phase="${i}">
          <button type="button" class="iv-phase__head" aria-expanded="false">
            <span class="iv-phase__num">${i + 1}</span>
            <span>${esc(ph.title)}</span>
            <span class="iv-phase__min">${esc(ph.time)}</span>
            ${icon('chevronRight', { size: 15, stroke: 2.2, cls: 'iv-phase__chev' })}
          </button>
          <div class="iv-phase__body">
            <div class="iv-phase__cue"><b>Think first:</b> ${esc(ph.ask)}</div>
            <ul class="iv-phase__list">
              ${ph.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}
            </ul>
            ${ph.see?.length
              ? `<div class="iv-phase__links">${ph.see
                  .map((ref) => `<a class="iv-link-chip" href="/${ref}">${icon('play', { size: 10, stroke: 2.4 })} ${esc(ref.split('/')[0])} · step ${ref.split('/')[1] || 1}</a>`)
                  .join('')}</div>`
              : ''}
          </div>
        </section>`
        )
        .join('')}
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px;flex-wrap:wrap">
      <button type="button" class="iv-done-btn${isDone ? ' is-done' : ''}" id="iv-mark-done" data-mock="${m.id}">
        ${icon(isDone ? 'check' : 'circleCheck', { size: 15, stroke: 2.3 })}
        <span>${isDone ? 'Marked as practiced' : 'Mark mock as practiced'}</span>
      </button>
      <a class="iv-link-chip" href="/interview/rubrics">${icon('scale', { size: 12, stroke: 2.2 })} Compare against level rubric</a>
    </div>
  </div>`;
}

// ---- Timed interview: one phase at a time, then a score. The saved run continues after a reload. ----
const minutesOf = (ph) => { const [a, b] = ph.time.match(/\d+/g).map(Number); return b - a; };
const rubricOf = (level) => level.split(' / ').map((l) => LEVEL_RUBRICS.find((r) => r.level.split(' / ').includes(l))).find(Boolean) || LEVEL_RUBRICS[1];
const RUBRIC_ROWS = [['scope', 'Scope'], ['depth', 'Technical depth'], ['reliability', 'Reliability'], ['testing', 'Tests'], ['communication', 'Communication']];

function startRun(ctx, mockId) {
  const m = MOCK_PROMPTS.find((x) => x.id === mockId), saved = ctx.store.get('mockRun', null), now = Date.now();
  const run = saved?.id === mockId && Array.isArray(saved.answers) ? saved : { id: mockId, start: now, phaseStart: now, phase: 0, answers: [], end: null };
  const save = () => ctx.store.set('mockRun', run), limit = m.minutes * 60000;
  const quit = () => { stopTimer(); ctx.store.set('mockRun', null); show(ctx, 'mock', mockId); };
  save();
  const next = () => {
    stopTimer();
    run.phase += 1; run.phaseStart = Date.now();
    if (run.phase >= m.phases.length) run.end = Date.now();
    save();
    if (run.end) score(); else phase();
    ctx.page.scrollTop = 0;
  };
  function phase() {
    const ph = m.phases[run.phase], last = run.phase === m.phases.length - 1;
    ctx.page.innerHTML = `<div class="pg iv iv-run">
      <header class="pg__head"><div><h1 class="pg__title">${esc(m.title)}</h1><p class="pg__sub">${esc(m.prompt)}</p></div>
        <div class="iv-clock"><b id="iv-clock"></b><span>left in total</span></div></header>
      <ol class="iv-run__steps">${m.phases.map((x, i) => `<li${i === run.phase ? ' class="is-now" aria-current="step"' : i < run.phase ? ' class="is-past"' : ''}>${esc(x.title)}</li>`).join('')}</ol>
      <section class="card iv-run__card"><h2>${esc(ph.title)}</h2><p class="iv-run__ask">${esc(ph.ask)}</p>
        <p class="iv-run__left" id="iv-left" role="status"></p>
        <label for="iv-answer">Your answer. Write short points, or speak and write only the decisions.</label>
        <textarea id="iv-answer" rows="9">${esc(run.answers[run.phase])}</textarea>
        <div class="iv-run__nav"><button type="button" class="btn-ghost" id="iv-quit">Stop the interview</button><button type="button" class="btn-pop bp__grow" id="iv-next">${last ? 'Finish and score' : `Next: ${esc(m.phases[run.phase + 1].title)}`}${icon('arrowRight', { size: 15, stroke: 2.2 })}</button></div>
      </section></div>`;
    const box = env.one('#iv-answer');
    box.oninput = () => { run.answers[run.phase] = box.value; save(); };
    box.focus({ preventScroll: true });
    env.one('#iv-next').onclick = next;
    env.one('#iv-quit').onclick = () => { if (confirm('Stop the interview? Your answers go away.')) quit(); };
    const tick = () => {
      const left = run.start + limit - Date.now(), here = run.phaseStart + minutesOf(ph) * 60000 - Date.now(), say = here > 0 ? `About ${Math.ceil(here / 60000)} min for this phase` : 'The time for this phase is over. Go to the next phase.';
      if (left <= 0) { stopTimer(); run.end = run.start + limit; save(); ctx.toast('Time is over. Now score your answers.', 'clock'); return score(); }
      env.one('#iv-clock').textContent = fmtTime(Math.ceil(left / 1000));
      const el = env.one('#iv-left');
      if (el.textContent !== say) el.textContent = say;
      el.classList.toggle('is-over', here <= 0);
    };
    stopTimer();
    timerHandle = setInterval(tick, 1000);
    tick();
  }
  function score() {
    const rubric = rubricOf(m.level), row = (text) => `<label class="iv-tick"><input type="checkbox"><span>${text}</span></label>`;
    ctx.page.innerHTML = `<div class="pg iv iv-run"><header class="pg__head"><div><h1 class="pg__title">Score your interview</h1><p class="pg__sub">Compare your answers with the model points. Mark each point that you said. Be strict.</p></div>
        <div class="iv-clock"><b id="iv-score">0%</b><span>${Math.max(1, Math.round((run.end - run.start) / 60000))} of ${m.minutes} min</span></div></header>
      ${m.phases.map((ph, i) => `<section class="card iv-run__card"><h2>${esc(ph.title)}</h2>${run.answers[i]?.trim() ? `<p class="iv-run__mine">${esc(run.answers[i])}</p>` : '<p class="my__empty">You wrote no answer for this phase.</p>'}${ph.points.map((p) => row(esc(p))).join('')}</section>`).join('')}
      <section class="card iv-run__card"><h2>Rubric: ${esc(rubric.level)}</h2>${RUBRIC_ROWS.map(([k, t]) => row(`<b>${t}.</b> ${esc(rubric[k])}`)).join('')}</section>
      <div class="iv-run__nav"><button type="button" class="btn-ghost" id="iv-quit">Close and do not save</button><button type="button" class="btn-pop bp__grow" id="iv-save">Save my score${icon('check', { size: 15, stroke: 2.4 })}</button></div></div>`;
    const boxes = [...ctx.page.querySelectorAll('.iv-tick input')], value = () => Math.round((boxes.filter((b) => b.checked).length / boxes.length) * 100);
    ctx.page.onchange = () => { const el = env.one('#iv-score'); if (el) el.textContent = `${value()}%`; };
    env.one('#iv-quit').onclick = quit;
    env.one('#iv-save').onclick = () => {
      const all = ctx.store.get('mockScores', {}), result = value();
      ctx.store.set('mockScores', { ...all, [m.id]: { score: Math.max(result, all[m.id]?.score || 0), at: Date.now() } });
      ctx.store.set('mockDone', [...new Set([...ctx.store.get('mockDone', []), m.id])]);
      ctx.toast(`Saved: ${result}%.`, 'check');
      quit();
    };
  }
  if (run.end) score(); else phase();
}

function renderRubrics() {
  const dims = ['Scope & Ambiguity', 'Technical Depth', 'Reliability & Safety', 'Testing / Evals', 'Communication'];
  return `<div class="pg iv">
    <a class="pg__back" href="/interview">${icon('arrowLeft', { size: 14, stroke: 2.2 })}Interview Prep</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Calibration</div>
        <h1 class="pg__title">Level rubrics & red flags</h1>
        <p class="pg__sub">The same whiteboard boxes can earn a down-level or a Strong Hire depending on framing, trade-offs, and failure thinking.</p>
      </div>
    </header>

    <div class="iv-section" style="margin-top:20px">
      <div class="eyebrow">What panels grade at each level</div>
      <div class="iv-table-wrap">
        <table class="iv-table">
          <thead>
            <tr>
              <th>Level</th>
              ${dims.map((d) => `<th>${esc(d)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${LEVEL_RUBRICS.map(
              (r) => `<tr>
              <td><b>${esc(r.level)}</b><div class="muted-copy">${esc(r.focus)}</div></td>
              <td>${esc(r.scope)}</td>
              <td>${esc(r.depth)}</td>
              <td>${esc(r.reliability)}</td>
              <td>${esc(r.testing)}</td>
              <td>${esc(r.communication)}</td>
            </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="iv-section">
      <div class="eyebrow" style="margin-bottom:10px">Common red flags & crisp upgrades</div>
      ${RED_FLAGS.map(
        (rf) => `<div class="iv-redflag">
        <div class="iv-redflag__bad">
          <small>Avoid</small>
          <div>${esc(rf.avoid)}</div>
        </div>
        <div class="iv-redflag__good">
          <small>Say instead</small>
          <div>${esc(rf.instead)}</div>
          ${rf.why ? `<div class="iv-redflag__why"><b>Why this lands:</b> ${esc(rf.why)}</div>` : ''}
        </div>
      </div>`
      ).join('')}
    </div>
  </div>`;
}

function renderBehavioral(filter = 'All') {
  const tags = ['All', ...new Set(BEHAVIORAL_PROMPTS.map((b) => b.tag))];
  const shown = filter === 'All' ? BEHAVIORAL_PROMPTS : BEHAVIORAL_PROMPTS.filter((b) => b.tag === filter);
  return `<div class="pg iv">
    <a class="pg__back" href="/interview">${icon('arrowLeft', { size: 14, stroke: 2.2 })}Interview Prep</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">Behavioral & Judgment</div>
        <h1 class="pg__title">Stories that stand out</h1>
        <p class="pg__sub">Draft 5–6 crisp real stories once and adapt them across leadership, ownership, disagreement, outage, and customer prompts.</p>
      </div>
    </header>

    <div class="iv-filters">
      ${tags.map((t) => `<button type="button" class="iv-chip-btn${t === filter ? ' is-active' : ''}" data-beh-tag="${esc(t)}">${esc(t)}</button>`).join('')}
    </div>

    <div>
      ${shown
        .map(
          (b, idx) => `<section class="iv-phase" data-beh="${idx}">
          <button type="button" class="iv-phase__head" aria-expanded="false">
            <span class="iv-pill">${esc(b.tag)}</span>
            <span style="flex:1">${esc(b.q)}</span>
            ${icon('chevronRight', { size: 15, stroke: 2.2, cls: 'iv-phase__chev' })}
          </button>
          <div class="iv-phase__body">
            <div class="iv-phase__cue"><b>Signal graded:</b> ${esc(b.signal)}</div>
            <ul class="iv-phase__list">
              ${b.star.map((pt) => `<li>${esc(pt)}</li>`).join('')}
            </ul>
            <p class="muted-copy"><b>Watch out:</b> ${esc(b.trap)}</p>
          </div>
        </section>`
        )
        .join('')}
    </div>
  </div>`;
}

function wireEvents(ctx, id, sub) {
  const root = ctx.page;
  root.querySelectorAll('[data-pick-role]').forEach((el) => {
    el.addEventListener('click', () => {
      ctx.store.set('targetRole', el.dataset.pickRole);
    });
  });

  root.querySelectorAll('.iv-phase__head').forEach((btn) => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.iv-phase');
      const open = box.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  root.querySelectorAll('[data-mock-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.innerHTML = renderMocksList(ctx, btn.dataset.mockCat);
      wireEvents(ctx, id, sub);
    });
  });

  root.querySelectorAll('[data-beh-tag]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.innerHTML = renderBehavioral(btn.dataset.behTag);
      wireEvents(ctx, id, sub);
    });
  });

  const markBtn = root.querySelector('#iv-mark-done');
  if (markBtn) {
    markBtn.addEventListener('click', () => {
      const mid = markBtn.dataset.mock;
      const done = new Set(ctx.store.get('mockDone', []));
      if (done.has(mid)) done.delete(mid);
      else done.add(mid);
      ctx.store.set('mockDone', [...done]);
      const on = done.has(mid);
      markBtn.classList.toggle('is-done', on);
      markBtn.innerHTML = `${icon(on ? 'check' : 'circleCheck', { size: 15, stroke: 2.3 })}<span>${on ? 'Marked as practiced' : 'Mark mock as practiced'}</span>`;
    });
  }

  if (id === 'questions') filterQuestions(root);
  if (id === 'mock' && sub) root.querySelector('#iv-start').addEventListener('click', () => startRun(ctx, sub));
}

export async function ready() {}

export function show(ctx, id, sub) {
  stopTimer();
  let title = 'Interview Prep';
  if (id === 'role' && sub) {
    ctx.page.innerHTML = renderRole(ctx, sub);
    const r = ROLE_TRACKS.find((x) => x.id === sub);
    if (r) title = `${r.title} · Interview`;
  } else if (id === 'questions') {
    ctx.page.innerHTML = renderQuestions();
    title = 'System design interview questions';
  } else if (id === 'mocks') {
    ctx.page.innerHTML = renderMocksList(ctx);
    title = 'Mock Prompts · Interview';
  } else if (id === 'mock' && sub) {
    ctx.page.innerHTML = renderMockDetail(ctx, sub);
    const m = MOCK_PROMPTS.find((x) => x.id === sub);
    if (m) title = `${m.title} · Mock`;
  } else if (id === 'rubrics') {
    ctx.page.innerHTML = renderRubrics();
    title = 'Level Rubrics · Interview';
  } else if (id === 'behavioral') {
    ctx.page.innerHTML = renderBehavioral();
    title = 'Behavioral · Interview';
  } else {
    ctx.page.innerHTML = renderOverview(ctx);
  }
  if (!env.fixed) wireEvents(ctx, id, sub);
  return title;
}

export function hide() {
  stopTimer();
}
