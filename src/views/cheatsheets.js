import { EXTRA_CHEATSHEET_INDEX, EXTRA_CHEATSHEETS } from "../content/cheatsheets.js";
import "../styles/items.css";
import "../styles/cheatsheets.css";
import{n as e,t}from"../lib/items.js";import{_ as n,b as r,i,r as a,s as o,v as s,y as c}from"../app.js";var x=EXTRA_CHEATSHEETS,S=EXTRA_CHEATSHEET_INDEX,C=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),w=e=>String(e).replace(/<[^>]+>/g,``),T=e=>n.find(t=>t.id===e);function E(e,t){let n=`${o(s(e).title)} · ${o(`step {n}`,{n:t})}`;return i()===`en`?`${n}: ${w(a[e].steps[t-1].title)}`:n}function D(e,t){return[].concat(e||[]).map(e=>{let[n,i]=e.split(`/`),a=n===t?o(`step {n}`,{n:i}):`${o(s(n).title)} · ${i}`;return`<a class="see" href="#/${n}/${i}" title="${C(E(n,i))}">${r(`play`,{size:8,stroke:2.5})}${a}</a>`}).join(``)}function O({head:e,rows:t},n){let r=e[0]===``,i=t.some(e=>typeof e[e.length-1]==`object`),a=e.length+ +!!i>=3,o=e=>w(e).replace(/&(amp|lt|gt|quot);/g,(e,t)=>({amp:`&`,lt:`<`,gt:`>`,quot:`"`})[t]),s=t=>t>0&&e[t]?` data-label="${C(o(e[t]))}"`:``,c=t.map(e=>{let t=e[e.length-1],r=typeof t==`object`?t.see:null;return`<tr>${(r?e.slice(0,-1):e).map((e,t)=>`<td${s(t)}>${e}</td>`).join(``)}${i?`<td class="cs-table__see">${D(r,n)}</td>`:``}</tr>`}).join(``);return`<table class="cs-table${r?` cs-table--vs`:``}${a?` cs-table--rows`:``}">
    <thead><tr>${e.map(e=>`<th>${e}</th>`).join(``)}${i?`<th></th>`:``}</tr></thead>
    <tbody>${c}</tbody>
  </table>`}var k=(e,t)=>typeof e==`string`?`<li>${e}</li>`:`<li>${e.text} ${D(e.see,t)}</li>`;function A(e,t){return e.table?O(e.table,t):e.list?`<ul class="cs-list">${e.list.map(e=>k(e,t)).join(``)}</ul>`:e.steps?`<ol class="cs-steps">${e.steps.map(e=>k(e,t)).join(``)}</ol>`:e.kv?`<ul class="cs-kv">${e.kv.map(([e,t])=>`<li><span>${e}</span><b>${t}</b></li>`).join(``)}</ul>`:e.tip?`<div class="cs-note">${r(`bulb`,{size:14,stroke:2})}<span>${e.tip}</span></div>`:e.warn?`<div class="cs-note cs-note--warn">${r(`alert`,{size:14,stroke:2})}<span>${e.warn}</span></div>`:`<p class="cs-p">${e.p}</p>`}var j=(e,t)=>`
  <article class="card cs-card${e.span?` cs-card--${e.span}`:``}">
    <h3 class="cs-card__title">${e.title}</h3>
    ${e.blocks.map(e=>A(e,t)).join(``)}
    ${e.see?`<div class="cs-card__see"><span>${o(`See it`)}</span>${D(e.see,t)}</div>`:``}
  </article>`;function M(e){let t=(t=``)=>`
    <header class="pg-sec__head">
      ${e.icon?`<span class="tile tile--${e.tone||`sand`}">${r(e.icon,{size:15,stroke:2})}</span>`:``}
      <h2 class="pg-sec__title">${e.title}</h2>
      ${e.note?`<span class="pg-sec__note">${e.note}</span>`:``}
      ${t}
    </header>`;if(e.kind===`path`)return`<section class="pg-sec">${t()}
      <div class="card cs-path">
        ${e.steps.map((e,t)=>{let[n,r]=e.see.split(`/`);return`<a class="cs-path__step" href="#/${n}/${r}" title="${C(E(n,r))}">
              <span class="cs-path__n">${String(t+1).padStart(2,`0`)}</span>
              <b class="cs-path__title">${e.title}</b>
              <span class="cs-path__text">${e.text}</span>
            </a>`}).join(``)}
      </div>
    </section>`;if(e.kind===`numbers`)return`<section class="pg-sec">${t()}
      <div class="cs-nums">${e.items.map(e=>`<div class="card cs-num"><b>${e.n}</b><span>${e.text}</span></div>`).join(``)}</div>
    </section>`;if(e.kind===`lookup`)return`<section class="pg-sec">${t()}<div class="card cs-lookup">${O(e.table,null)}</div></section>`;let n=e.lesson&&s(e.lesson);return`<section class="pg-sec">${t(n?`<a class="pg-sec__more" href="#/${n.id}/1">${o(`Lesson: {title}`,{title:o(n.title)})}${r(`arrowRight`,{size:14,stroke:2.2})}</a>`:``)}
    <div class="cs-cards">${e.cards.map(t=>j(t,e.lesson)).join(``)}</div>
  </section>`}function N(e){let t=T(e.module),n=e.sections.filter(e=>e.lesson).length;return`<div class="pg cs">
    <a class="pg__back" href="#/cheatsheets">${r(`arrowLeft`,{size:14,stroke:2.2})}${o(`All cheatsheets`)}</a>
    <header class="pg__head">
      <div>
        <div class="pg__crumb">${o(`Cheatsheet`)} · ${t?o(`Module {n}`,{n:t.num}):o(`Across the course`)}</div>
        <h1 class="pg__title">${t?c(t.color):`<span class="tile">${r(e.icon,{size:15,stroke:2})}</span>`}${e.title}</h1>
        <p class="pg__sub">${e.summary}</p>
      </div>
      <div class="pg__tags">
        ${n?`<span class="tag tag--sand">${r(`book`,{size:13,stroke:2})}${o(`{n} lessons`,{n})}</span>`:``}
        <span class="tag tag--mint">${r(`play`,{size:11,stroke:2.4})}${o(`Every card links to its step`)}</span>
      </div>
    </header>
    ${e.sections.map(M).join(``)}
  </div>`}function P(e){let t=e.module&&T(e.module),n=x[e.id],i=o(t?t.title:e.title),a=`
    <div class="cs-tile__top">${t?`${c(t.color)}<span>${o(`Module {n}`,{n:t.num})}</span>`:`<span class="tile">${r(e.icon,{size:15,stroke:2})}</span><span>${o(`Across the course`)}</span>`}</div>
    <div class="cs-tile__title">${i}</div>
    <div class="cs-tile__about">${o(e.about)}</div>
    <div class="cs-tile__foot">
      <span>${t?o(`{n} lessons`,{n:t.lessons.length}):``}</span>
      ${n?r(`arrowRight`,{size:15,stroke:2.2}):`<em class="soon">${o(`soon`)}</em>`}
    </div>`;return n?`<a class="card cs-tile" href="#/cheatsheets/${e.id}">${a}</a>`:`<div class="card cs-tile is-soon">${a}</div>`}function F(){let e=S.filter(e=>e.module),t=S.filter(e=>!e.module);return`<div class="pg cs">
    <header class="pg__head">
      <div>
        <div class="pg__crumb">${o(`Cheatsheets`)}</div>
        <h1 class="pg__title">${o(`The course on a page`)}</h1>
        <p class="pg__sub">${o(`The ideas, the trade-offs and the numbers of each module on one page, for when you know it but need it in front of you. Every card links back to the step that shows it in motion.`)}</p>
      </div>
    </header>
    <div class="eyebrow cs-group">${o(`By module`)}</div>
    <div class="cs-grid">${e.map(P).join(``)}</div>
    <div class="eyebrow cs-group">${o(`Across the course`)}</div>
    <div class="cs-grid">${t.map(P).join(``)}</div>
  </div>`}async function I(e){e&&x[e]&&await t(`cheatsheets`,e)}function L(t,n){let r=n?e(`cheatsheets`,x[n]):null;return t.page.innerHTML=r?N(r):F(),r&&(B(t.page),document.fonts?.ready.then(()=>B(t.page)),z||(z=()=>B(t.page),addEventListener(`resize`,z))),r?`${r.title} · ${o(`Cheatsheet`)}`:null}function R(){z&&removeEventListener(`resize`,z),z=null}var z=null;function B(e){for(let t of e.querySelectorAll(`.cs-num b`)){t.style.fontSize=``,t.style.whiteSpace=``;let e=t.scrollWidth/t.clientWidth;if(!(e>1.002))continue;let n=parseFloat(getComputedStyle(t).fontSize);t.style.fontSize=`${(n*Math.max(.8,1/e)-.05).toFixed(2)}px`,t.scrollWidth>t.clientWidth+1&&(t.style.whiteSpace=`normal`)}}export{R as hide,I as ready,L as show};