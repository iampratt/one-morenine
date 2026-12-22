// The interview coach panel.
import { chipHtml, escapeHtml } from '../lib/html.js';
import { icon } from '../lib/icons.js';
import { store } from './store.js';

// The text column has three tabs: step, coach and goals. Each new step starts with the lesson text.
let pane = `step`;
export const coachOpen = () => pane === `coach`;
export const setCoach = (open) => { pane = open ? `coach` : `step`; };

export function renderCoach(ctx, e2, t2) {
  let box = document.querySelector(`#lens`);
  if (!box) return;
  let { lens, mock, tips } = e2.coach || {}, tip = tips?.[t2];
  if (!lens && !tip) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const openPane = (name) => {
    pane = name, name !== `step` && ctx.stopWatch(), renderCoach(ctx, e2, t2);
    if (document.documentElement.dataset.layout === `stack`) document.querySelector(`#rail-tabs`).scrollIntoView({ block: `start` });
  };
  let open = coachOpen(), tab = store.get(`interviewLensTab`, `step`), veil = store.get(`coachPracticeMode`, false), rail = box.closest(`.rail`);
  let key = `${e2.id}/${t2 + 1}`, area = document.querySelector(`#note-text`), noteTab = document.querySelector(`[data-rail=notes]`);
  area.value = store.get(`notes`, {})[key]?.text || ``;
  noteTab.classList.toggle(`has-note`, !!area.value);
  area.oninput = () => {
    let { [key]: _, ...rest } = store.get(`notes`, {}), text = area.value;
    store.set(`notes`, text.trim() ? { ...rest, [key]: { text, at: Date.now() } } : rest);
    noteTab.classList.toggle(`has-note`, !!text.trim());
  };
  let chip = document.querySelector(`#coach-chip`);
  if (chip) {
    let askPreview = tip ? tip.ask : lens?.ask || ``;
    if (askPreview) {
      chip.hidden = false;
      chip.innerHTML = chipHtml(e2, t2);
      chip.onclick = () => {
        store.set(`interviewLensTab`, `step`), openPane(`coach`);
      };
    } else {
      chip.hidden = true;
    }
  }
  box.classList.toggle(`is-open`, open);
  rail && (rail.classList.toggle(`has-lens-open`, open), rail.classList.toggle(`has-goals-open`, pane === `goals`), rail.classList.toggle(`has-notes-open`, pane === `notes`));
  let showStep = tab === `step` && !!tip;
  let tagCls = tip ? `lens__tag--` + String(tip.tag || ``).toLowerCase().replace(/[^a-z]+/g, `-`) : ``;
  let sayText = showStep ? tip.say : lens?.sayInstead || ``, whyText = showStep ? tip.why : lens?.why || ``;
  let sayBlock = `<div class="lens__say${veil ? ` is-veiled` : ``}" id="lens-say"><div class="lens__say-head"><small>Say instead</small><button type="button" class="lens__veil-btn" id="lens-veil-toggle" title="${veil ? `Show model answers by default` : `Blur model answers until clicked so you can practice aloud`}">${icon(veil ? `eye` : `eyeOff`, { size: 11, stroke: 2.1 })}<span>${veil ? `Reveal` : `Practice`}</span></button></div><div class="lens__say-content"><p>${escapeHtml(sayText)}</p>${whyText ? `<div class="lens__why"><b>Why this lands:</b> ${escapeHtml(whyText)}</div>` : ``}</div>${veil ? `<button type="button" class="lens__reveal-overlay" id="lens-reveal">Answer out loud first · click to reveal</button>` : ``}</div>`;
  let bodyHtml = showStep ? `<div class="lens__tip"><span class="lens__tag ${tagCls}">${escapeHtml(tip.tag)}</span><p>${escapeHtml(tip.tip)}</p></div><div class="lens__q"><small>What they ask here</small><p>${escapeHtml(tip.ask)}</p></div>${tip.twist && tip.twistAns ? `<details class="lens__twist"><summary>Follow-up twist · think first</summary><p><b>Twist:</b> ${escapeHtml(tip.twist)}</p><p><b>Answer:</b> ${escapeHtml(tip.twistAns)}</p></details>` : ``}<div class="lens__avoid"><small>Avoid saying</small><p>${escapeHtml(tip.avoid)}</p></div>${sayBlock}` : lens ? `<div class="lens__q"><small>What they ask</small><p>${escapeHtml(lens.ask)}</p></div><details class="lens__twist"><summary>Follow-up twist · think first</summary><p><b>Twist:</b> ${escapeHtml(lens.twist)}</p><p><b>Answer:</b> ${escapeHtml(lens.answer)}</p></details><div class="lens__avoid"><small>Avoid saying</small><p>${escapeHtml(lens.avoid)}</p></div>${sayBlock}` : `<p class="lens__loading">Loading step coaching…</p>`;
  let levels = (lens?.levels || []).slice(0, 3);
  let tabsHtml = tip || lens ? `<div class="lens__tabs" role="tablist" aria-label="Interview coach scope"><button type="button" role="tab" aria-selected="${tab === `step`}" class="lens__tab${tab === `step` ? ` is-on` : ``}" data-tab="step">This step · ${t2 + 1}</button><button type="button" role="tab" aria-selected="${tab === `lesson`}" class="lens__tab${tab === `lesson` ? ` is-on` : ``}" data-tab="lesson">Lesson brief</button></div>` : ``;
  box.innerHTML = `<div class="lens__head"><span class="lens__label">${icon(`target`, { size: 13, stroke: 2.2 })}<span>Interview coach</span></span><span class="lens__levels">${levels.map((l2) => `<em>${escapeHtml(l2)}</em>`).join(``)}</span></div><div class="lens__body"><div class="lens__clip">${tabsHtml}${bodyHtml}${mock ? `<a class="lens__mock" href="/interview/mock/${mock.id}">${icon(`timer`, { size: 12, stroke: 2.2 })} Try phased mock: ${escapeHtml(mock.title)} →</a>` : `<a class="lens__mock" href="/interview">${icon(`target`, { size: 12, stroke: 2.2 })} Open Interview Prep hub →</a>`}</div></div>`;
  let clip = box.querySelector(`.lens__clip`);
  clip && (clip.scrollTop = 0);
  document.querySelectorAll(`#rail-tabs button`).forEach((btn) => {
    btn.setAttribute(`aria-pressed`, btn.dataset.rail === pane);
    btn.onclick = () => openPane(btn.dataset.rail);
  });
  box.querySelectorAll(`[data-tab]`).forEach((btn) => {
    btn.onclick = () => {
      let nt2 = btn.dataset.tab;
      if (nt2 === tab) return;
      store.set(`interviewLensTab`, nt2), renderCoach(ctx, e2, t2);
    };
  });
  let vb = box.querySelector(`#lens-veil-toggle`), sb = box.querySelector(`#lens-say`), ro2 = box.querySelector(`#lens-reveal`);
  vb && (vb.onclick = (ev) => {
    ev.stopPropagation(), store.set(`coachPracticeMode`, !store.get(`coachPracticeMode`, false)), renderCoach(ctx, e2, t2);
  });
  ro2 && sb && (ro2.onclick = () => {
    sb.classList.remove(`is-veiled`), ro2.remove();
  });
}
