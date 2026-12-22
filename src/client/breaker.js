// The "Break it" button: the reader stops a part of the diagram and sees the effect.
import { breakPart, canBreak, explain, nameOf, ruleFor } from '../lib/breakage.js';

export function createBreaker({ stage, canvas, button, getScene, onStart }) {
  let card = null, broken = null;
  const line = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });

  function show(title, lines, rule) {
    const box = card || document.createElement('div'), end = line('button', 'Done', 'break-tip__end');
    end.type = 'button';
    end.onclick = () => { stop(); button.focus({ preventScroll: true }); };
    box.className = 'node-tip break-tip';
    box.setAttribute('role', 'status');
    box.replaceChildren(line('div', title, 'node-tip__title'), ...lines.map((t) => line('p', t, 'node-tip__body')), ...(rule ? [line('p', `Usually: ${rule}`, 'node-tip__body break-tip__rule')] : []), end);
    if (!card) canvas.closest('.stage').append(box);
    card = box;
  }
  const ask = () => show('Break it', ['Choose a part of the diagram. It stops, and you see what happens to the rest.']);

  function draw(scene) {
    const from = getScene();
    if (scene !== from) stage.plans.set(scene, stage.plan(from)); // The parts stay in the same place.
    stage.goTo(scene);
  }
  function stop({ redraw = true } = {}) {
    if (!card) return;
    card.remove();
    card = null;
    canvas.classList.remove('is-breaking');
    button.classList.remove('is-on');
    button.setAttribute('aria-pressed', 'false');
    if (broken && redraw) draw(getScene());
    broken = null;
  }
  function start() {
    onStart();
    canvas.classList.add('is-breaking');
    button.classList.add('is-on');
    button.setAttribute('aria-pressed', 'true');
    ask();
  }
  canvas.addEventListener('click', (e) => {
    if (!card) return;
    e.stopPropagation();
    const id = e.target.closest('.ent[data-id]')?.dataset.id, scene = getScene(), part = scene.entities[id];
    if (!canBreak(part)) return;
    if (id === broken) { broken = null; draw(scene); return ask(); }
    if (part.dead) return show(nameOf(part), ['This part is already stopped in this step. Choose another part.']);
    const result = breakPart(scene, id);
    broken = id;
    draw(result.scene);
    show(`What if “${nameOf(part)}” stops?`, [...explain(scene, id, result), 'Click it again to repair it.'], ruleFor(part));
  }, true);
  return { stop, toggle: () => (card ? stop() : start()), isOn: () => !!card };
}
