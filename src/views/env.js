// Page access for the views. In the browser it is the real document.
// On the server, renderFixed() swaps in a recorder, so one template serves both.
const live = {
  fixed: false,
  one: (sel) => document.querySelector(sel),
  all: (sel) => document.querySelectorAll(sel),
  on: (type, fn) => window.addEventListener(type, fn),
  off: (type, fn) => window.removeEventListener(type, fn),
  replaceUrl: (url) => location.pathname !== url && history.replaceState(history.state, '', url),
};
export let env = live;

// Facts about lessons that a view links to: { id: { title, minutes, steps: { index: { title } } } }.
export const refs = {};
export const addRefs = (more) => {
  for (const [id, ref] of Object.entries(more || {})) refs[id] = refs[id]?.steps && ref.steps ? { ...ref, steps: { ...refs[id].steps, ...ref.steps } } : { ...refs[id], ...ref };
};

// The first render uses a fixed sequence, so the server and the browser show the same order and numbers.
let state = 0;
export const seedRandom = (key) => {
  state = key == null ? 0 : [...key].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) || 1;
};
export const rand = () => {
  if (!state) return Math.random();
  state = (state + 0x6d2b79f5) | 0 || 1;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const nothing = () => {};
const recorder = (parts) => {
  const cache = {};
  const make = (key) => ({
    children: [], style: { setProperty: nothing }, dataset: {}, disabled: false, textContent: '',
    classList: { add: nothing, remove: nothing, toggle: nothing, contains: () => false },
    addEventListener: nothing, removeEventListener: nothing, setAttribute: nothing, removeAttribute: nothing, focus: nothing,
    querySelector: (sel) => (cache[`${key} ${sel}`] ||= make(`${key} ${sel}`)),
    set innerHTML(html) { if (key[0] === '#') parts[key.slice(1)] = html; },
    get innerHTML() { return parts[key.slice(1)] || ''; },
  });
  return (key) => (cache[key] ||= make(key));
};

// Runs a view once against the recorder and returns the HTML by element id. `run` must be synchronous.
export function renderFixed(key, run) {
  const parts = {}, one = recorder(parts);
  env = { ...live, fixed: true, one, all: () => [], on: nothing, off: nothing, replaceUrl: nothing };
  seedRandom(key);
  try {
    run({
      page: one('#page'),
      store: { get: (_, fallback) => fallback, set: nothing },
      returnStage: nothing,
      borrowStage: () => ({ frame: nothing, clear: nothing, spotlight: nothing, goTo(scene) { parts.scene = scene; } }),
    });
    return parts;
  } finally {
    env = live;
    seedRandom(null);
  }
}
