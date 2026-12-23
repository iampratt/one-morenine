// A complete lesson on one page: for search engines, for print and for readers who want only the text.
import { allLessons } from '../lib/course.js';
import { bodyHtml, sourcesHtml, startHtml } from '../lib/html.js';

export const readHtml = (lesson, meta, art, titleOf) => {
  const { id, steps, check } = lesson, near = allLessons.filter((l) => l.module.id === meta.module.id && l.id !== id);
  return `<article class="pg rd">
    <header class="pg__head"><div><p class="crumb">${meta.module.num}. ${meta.module.title}</p><h1 class="pg__title">${lesson.title}</h1><p class="pg__sub">${lesson.summary}</p>
      <a class="btn-pop rd__go" href="/${id}/1">Start the animated lesson</a></div></header>
    <section><h2>What you will learn</h2><ul>${lesson.goals.map((g) => `<li>${g.text}</li>`).join('')}</ul></section>
    ${startHtml(lesson)}
    <figure class="rd__art">${art}<figcaption>The design at the last step</figcaption></figure>
    ${steps.map((step, i) => `<section><h2>${i + 1}. ${step.title}</h2>${bodyHtml(step)}<a class="rd__step" href="/${id}/${i + 1}">See step ${i + 1} move</a></section>`).join('')}
    ${check ? `<section><h2>Check question</h2><p>${check.q}</p><ul>${check.options.map((o) => `<li>${o}</li>`).join('')}</ul><details><summary>Show the answer</summary><p><b>${check.options[check.answer]}</b></p><p>${check.why || ''}</p></details></section>` : ''}
    ${sourcesHtml(lesson)}
    <nav aria-label="Lessons of this module"><h2>More in ${meta.module.title}</h2><ul>${near.map((l) => `<li><a href="/${l.id}/all">${titleOf(l.id)}</a></li>`).join('')}</ul></nav>
  </article>`;
};
