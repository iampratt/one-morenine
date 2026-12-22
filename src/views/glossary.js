// All hard words with a short meaning and the lesson that explains them.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const letter = (name) => (/^[a-z]/i.test(name) ? name[0].toUpperCase() : '0–9');
export const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function listHtml(words, titleOf) {
  const groups = Map.groupBy(words, (w) => letter(w.name));
  return `<div class="pg gl">
    <header class="pg__head"><div><h1 class="pg__title">Glossary</h1><p class="pg__sub">${words.length} system design words in plain English. Each one links to the lesson that shows it.</p></div></header>
    <div class="gl__bar"><input id="gl-find" type="search" placeholder="Find a word, for example quorum" aria-label="Find a word" autocomplete="off" spellcheck="false"><span id="gl-count" role="status"></span></div>
    <nav class="gl__az" aria-label="Letters">${[...groups.keys()].map((l) => `<a href="#gl-${slug(l)}">${l}</a>`).join('')}</nav>
    <p class="gl__none" hidden>No word matches. Try a shorter word, or use the course search at the top.</p>
    ${[...groups].map(([l, list]) => `<section class="gl__group"><h2 id="gl-${slug(l)}">${l}</h2><dl>${list.map((w) => `<div class="gl__word" id="${slug(w.name)}"><dt>${esc(w.name)}${w.also.length ? ` <small>${esc(w.also.join(', '))}</small>` : ''}</dt><dd>${esc(w.meaning)}${w.at ? ` <a href="/${w.at.id}/${w.at.step}">${esc(titleOf(w.at.id))}</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('')}
  </div>`;
}

export function show({ page, data }) {
  page.innerHTML = data.html;
  const box = page.querySelector('#gl-find'), count = page.querySelector('#gl-count'), none = page.querySelector('.gl__none');
  const words = [...page.querySelectorAll('.gl__word')].map((el) => ({ el, name: el.querySelector('dt').textContent.toLowerCase(), text: el.textContent.toLowerCase() }));
  box.oninput = () => {
    const q = box.value.trim().toLowerCase(), named = words.some((w) => w.name.includes(q));
    let n = 0;
    // When a name matches, show only names. If not, look in the meanings too.
    for (const w of words) { w.el.hidden = !(named ? w.name : w.text).includes(q); if (!w.el.hidden) n++; }
    for (const g of page.querySelectorAll('.gl__group')) g.hidden = !g.querySelector('.gl__word:not([hidden])');
    page.querySelector('.gl__az').hidden = !!q; none.hidden = n > 0; count.textContent = q ? `${n} found` : '';
  };
  page.querySelector('.gl__az').onclick = (e) => { const a = e.target.closest('a'); if (a) { e.preventDefault(); e.stopPropagation(); page.querySelector(a.getAttribute('href')).scrollIntoView({ block: 'start' }); } };
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' });
}
export function hide() {}
