// The "Break it" button: the reader stops, slows or floods parts of the diagram, guesses the effect, sees it spread and repairs it.
import { addCopy, canBreak, crash, explain, guesses, nameOf, ruleFor, withTraffic } from '../lib/breakage.js';

const KINDS = { stop: 'Stop it', slow: 'Slow it', flood: '10× traffic' };
const TITLES = { stop: 'stops', slow: 'gets slow', flood: 'gets 10× traffic' };
const REPAIRS = { stop: 'Add a copy', slow: 'Add a time limit', flood: 'Add a rate limit' };
const WAVE = 750;

export function createBreaker({ stage, canvas, button, getScene, onStart }) {
  let card = null, kind = 'stop', timer = null, guessing = true, right = 0, asked = 0;
  let faults = {}, fixed = new Set(), scene = null, last = null, shown = null, asking = null; // "scene" is the diagram of the step, with the copies that the reader added.
  const el = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const act = (text, run, className = 'break-tip__end') => Object.assign(el('button', className, text), { type: 'button', onclick: run });
  const percent = (n) => (n > 0 && n < 0.01 ? 1 : n < 1 && n > 0.99 ? 99 : Math.round(n * 100));

  function build() {
    card = el('div', 'node-tip break-tip');
    card.setAttribute('role', 'group');
    card.setAttribute('aria-label', 'Break it');
    const kinds = el('div', 'break-tip__kinds'), bar = el('div', 'break-tip__bar');
    for (const [name, text] of Object.entries(KINDS)) {
      const b = act(text, () => { kind = name; paintKinds(); if (!last) ask(); }, 'break-tip__kind');
      b.dataset.kind = name;
      kinds.append(b);
    }
    bar.append(el('i', 'is-ok'), el('i', 'is-late'), el('i', 'is-lost'));
    const say = el('div', 'break-tip__say');
    say.setAttribute('role', 'status');
    card.append(kinds, el('div', 'break-tip__share'), bar, say, el('div', 'break-tip__acts'));
    place();
    paintKinds();
    paintBar({ ok: 1, late: 0, lost: 0 });
  }
  // Next to the diagram, so that it hides nothing. In full screen there is only the diagram.
  function place() {
    if (!card) return;
    const box = canvas.closest('.stage'), full = box.classList.contains('is-full');
    (full ? box : document.querySelector('.rail')).prepend(card);
    if (!full && document.documentElement.dataset.layout === 'stack') card.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }
  const part = (name) => card.querySelector(`.break-tip__${name}`);
  function paintKinds() { for (const b of part('kinds').children) b.setAttribute('aria-pressed', String(b.dataset.kind === kind)); }
  function paintBar({ ok, late, lost }) {
    [ok, late, lost].forEach((n, i) => { part('bar').children[i].style.flexGrow = n; });
    part('share').textContent = `${percent(ok)}% of the traffic gets through${late > 0.004 ? `, ${percent(late)}% waits` : ''}`;
    card.classList.toggle('is-down', ok < 0.005);
  }
  function show(title, lines, rule, acts = []) {
    part('say').replaceChildren(el('div', 'node-tip__title', title), ...lines.map((t) => el('p', 'node-tip__body', t)), ...(rule ? [el('p', 'node-tip__body break-tip__rule', `Usually: ${rule}`)] : []));
    const held = card.contains(document.activeElement) && part('acts').contains(document.activeElement);
    part('acts').replaceChildren(...acts, ...(Object.keys(faults).length && !asking ? [act('Repair all', reset)] : []), act('Done', () => { stop(); button.focus({ preventScroll: true }); }));
    if (held) part('acts').firstElementChild.focus({ preventScroll: true });
  }
  const ask = () => show('Break it', [`Choose a part that glows. ${{ stop: 'It stops', slow: 'It gets very slow', flood: 'It gets 10 times the traffic' }[kind]}, and you see how far the damage goes.`, 'The numbers come from a simple model of this diagram.']);

  function draw(next) {
    const from = getScene();
    if (next !== from) stage.plans.set(next, scene === from ? stage.plan(from) : stage.plan(scene)); // The parts stay in the same place.
    stage.goTo(next);
    glow();
  }
  // The parts with traffic glow, because a break of the others shows nothing.
  function glow() {
    const on = new Set(card ? withTraffic(scene) : []);
    for (const n of canvas.querySelectorAll('.ent[data-id]')) { n.classList.toggle('is-target', on.has(n.dataset.id)); n.classList.toggle('is-faulty', !!card && !!faults[n.dataset.id]); }
  }
  function hit(id) {
    const node = canvas.querySelector(`.ent[data-id="${CSS.escape(id)}"]`);
    if (!node || reduced()) return;
    node.classList.remove('is-hit'); node.getBoundingClientRect(); node.classList.add('is-hit');
    setTimeout(() => node.classList.remove('is-hit'), 600);
    const box = node.getBBox();
    for (const [x, y] of [[0.5, 0.35], [0.25, 0.5], [0.75, 0.5]]) stage.burst(box.x + box.width * x, box.y + box.height * y, 'fail');
  }

  // Shows the waves of the failure one after the other, then the explanation.
  function play(id, note = '') {
    clearTimeout(timer);
    asking = null;
    last = id;
    const result = crash(scene, faults, fixed), seen = new Set(shown?.changed), end = result.frames.at(-1), title = `“${nameOf(scene.entities[id])}” ${TITLES[faults[id]]}`;
    // A second fault starts from the damage that already shows.
    const waves = reduced() ? [end] : result.frames.filter((f) => f === end || f.changed.some((x) => !seen.has(x)));
    const finish = () => {
      const { [id]: fault } = faults, isFixed = fixed.has(id), copy = scene.entities[`${id}_copy`], can = !result.quiet(id) && !isFixed && !(fault === 'stop' && (copy || !addCopy(scene, id, (next) => stage.layoutOf(next))));
      const down = end.ok < 0.005 && end.late < 0.005 && !result.quiet(id), n = Object.keys(faults).length;
      show(title, [...(note ? [note] : []), ...(down ? [`The system is fully down after ${n} ${n === 1 ? 'fault' : 'faults'}.`] : []), ...explain(scene, id, fault, result, isFixed)], fault === 'stop' && !copy ? ruleFor(scene.entities[id]) : '', can ? [act(REPAIRS[fault], () => repair(id), 'break-tip__end is-main')] : []);
    };
    const next = (i) => {
      shown = waves[i];
      draw(shown.scene);
      paintBar(shown);
      if (i === 0) { hit(id); show(title, waves.length > 1 ? ['Watch how it spreads…'] : [], ''); }
      result.fell.forEach((f) => { if (waves[i].scene.entities[f.id].dead && !waves[i - 1]?.scene.entities[f.id].dead) hit(f.id); });
      if (i === waves.length - 1) return finish();
      timer = setTimeout(() => next(i + 1), WAVE);
    };
    next(0);
  }
  function repair(id) {
    if (faults[id] === 'stop') scene = addCopy(scene, id, (next) => stage.layoutOf(next)) || scene; else fixed.add(id);
    if (scene !== getScene() && !stage.plans.has(scene)) stage.plans.set(scene, stage.planFor(scene, stage.plan(getScene())));
    shown = null;
    play(id);
  }
  function guess(id) {
    clearTimeout(timer);
    asking = id;
    const result = crash(scene, faults, fixed), [answer, ...wrong] = guesses(result), options = [answer, ...wrong].sort();
    const pick = (text) => { asked++; const good = text === answer; right += good; play(id, `${good ? 'Correct!' : 'Not this time.'} ${right} of ${asked} right.`); };
    show(`What if “${nameOf(scene.entities[id])}” ${TITLES[faults[id]]}?`, ['Guess first:'], '', [...options.map((text) => act(text, () => pick(text), 'break-tip__guess')), act('Just show me', () => { guessing = false; play(id); })]);
  }
  function reset() {
    clearTimeout(timer);
    faults = {}; fixed = new Set(); last = shown = asking = null; scene = getScene();
    draw(scene);
    paintBar({ ok: 1, late: 0, lost: 0 });
    ask();
  }

  function stop({ redraw = true } = {}) {
    if (!card) return;
    clearTimeout(timer);
    card.remove();
    card = null;
    canvas.classList.remove('is-breaking');
    button.classList.remove('is-on');
    button.setAttribute('aria-pressed', 'false');
    const changed = shown || scene !== getScene();
    faults = {}; fixed = new Set(); last = shown = asking = null; scene = getScene();
    if (changed && redraw) draw(scene); else glow();
  }
  function start() {
    onStart();
    scene = getScene();
    canvas.classList.add('is-breaking');
    button.classList.add('is-on');
    button.setAttribute('aria-pressed', 'true');
    build();
    glow();
    ask();
  }
  canvas.addEventListener('click', (e) => {
    if (!card) return;
    e.stopPropagation();
    const id = e.target.closest('.ent[data-id]')?.dataset.id, item = scene.entities[id];
    if (!canBreak(item)) return;
    if (asking) { if (asking === id) return; delete faults[asking]; asking = null; }
    if (faults[id] === kind) { // A second click repairs the part.
      delete faults[id]; fixed.delete(id);
      const left = Object.keys(faults).at(-1);
      shown = null;
      return left ? play(left) : reset();
    }
    if (item.dead) return show(nameOf(item), ['This part is already stopped in this step. Choose another part.']);
    fixed.delete(id);
    faults = { ...faults, [id]: kind };
    if (guessing && !crash(scene, faults, fixed).quiet(id)) guess(id); else play(id);
  }, true);
  return { stop, place, toggle: () => (card ? stop() : start()), isOn: () => !!card };
}
