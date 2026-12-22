// One page with the next lesson, the reviews that are due, the total progress and all notes.
import { allLessons, courseModules, lessonMeta, nextLesson } from '../lib/course.js';
import { icon } from '../lib/icons.js';
import { dueReviews } from '../client/store.js';
import { env } from './env.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (v) => (Array.isArray(v) ? v : []);
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The place to continue: the last step, or the next lesson when the last lesson is complete.
export function nextPlace(store) {
  const last = store.get('last', null), done = new Set(list(store.get('done', []))), meta = last && lessonMeta(last.lessonId);
  if (!meta) return { lesson: allLessons[0], step: 0, fresh: true };
  if (!done.has(meta.id)) return { lesson: meta, step: last.step | 0 };
  const open = nextLesson(meta.id);
  return { lesson: open && !done.has(open.id) ? open : allLessons.find((l) => !done.has(l.id)) || meta, step: 0 };
}

export function show({ page, store }) {
  const done = new Set(list(store.get('done', [])).filter(lessonMeta)), at = nextPlace(store), due = dueReviews().filter(([id]) => lessonMeta(id));
  const missed = Object.values(store.get('missed', {})), solved = Object.values(store.get('practice', {})).filter((p) => p?.done || p?.best != null).length;
  const notes = Object.entries(store.get('notes', {})).sort((a, b) => b[1].at - a[1].at), pct = Math.round((done.size / allLessons.length) * 100);
  page.innerHTML = `<div class="pg my">
    <header class="pg__head"><div><h1 class="pg__title">My progress</h1><p class="pg__sub">This browser keeps your progress. To use it on another device, copy the link and open it there.</p></div>
      <div class="pg__tags"><button type="button" class="btn-ghost my__link" id="link-progress">${icon('file', { size: 15, stroke: 2.2 })}Copy my progress link</button></div></header>
    <div class="my__top">
      <a class="card my__card my__card--go" href="/${at.lesson.id}/${at.step + 1}"><small>${at.fresh ? 'Start here' : at.step ? `Continue at step ${at.step + 1}` : 'Next lesson'}</small><b>${esc(at.lesson.title)}</b><span>${esc(at.lesson.module.title)}</span></a>
      <section class="card my__card"><small>Reviews</small><b>${due.length ? count(due.length, 'lesson') + ' due' : 'Nothing is due'}</b>
        ${due.length ? `<ul>${due.slice(0, 4).map(([id, r]) => `<li><a href="/${id}/${(r.step | 0) + 1}">${esc(lessonMeta(id).title)}</a></li>`).join('')}</ul>` : '<span>Answer the check question of a lesson. It comes back here after 1, 3, 7 and 21 days.</span>'}
        ${missed.length ? `<a href="/practice">${count(missed.length, 'quiz question')} that you missed</a>` : ''}</section>
      <section class="card my__card"><small>Total</small><b>${done.size} of ${allLessons.length} lessons</b><div class="bar"><span style="width:${pct}%"></span></div>
        <span>${count(solved, 'exercise')} done · ${count(list(store.get('built', [])).length, 'design')} built · ${count(list(store.get('mockDone', [])).length, 'mock interview')}</span></section>
    </div>
    <h2 class="my__h2">Course</h2>
    <div class="my__mods">${courseModules.map((m) => {
      const n = m.lessons.filter((l) => done.has(l.id)).length, to = m.lessons.find((l) => !done.has(l.id)) || m.lessons[0];
      return `<a class="my__mod${n === m.lessons.length ? ' is-done' : ''}" href="/${to.id}/1"><b>${esc(m.title)}</b><span>${n}/${m.lessons.length}</span><i style="width:${(n / m.lessons.length) * 100}%"></i></a>`;
    }).join('')}</div>
    <h2 class="my__h2" id="notes-list">My notes</h2>
    ${notes.length ? `<div class="my__notes">${notes.map(([key, n]) => `<article class="card my__note"><a href="/${esc(key)}">${esc(lessonMeta(key.split('/')[0])?.title || key)} · step ${esc(key.split('/')[1])}</a><p>${esc(n.text)}</p></article>`).join('')}</div>`
      : '<p class="my__empty">You have no notes yet. Open a lesson, then open the Notes tab next to the diagram.</p>'}
  </div>`;
  return 'My progress';
}
export const hide = () => {};
