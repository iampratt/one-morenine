// Saved state in localStorage. Each key starts with "sdt:".
export const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`sdt:${key}`)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(`sdt:${key}`, JSON.stringify(value)); } catch { /* storage is full or blocked */ }
  },
};

const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
// Only these keys go in a backup file. Each has a test for a valid value.
const backup = { done: strings, mockDone: strings, practice: isObject, seen: isObject, review: isObject, missed: isObject, targetRole: (v) => typeof v === 'string' };

export const exportProgress = () => JSON.stringify({ app: 'systemcraft', version: 1, data: Object.fromEntries(Object.keys(backup).map((k) => [k, store.get(k, null)]).filter(([, v]) => v !== null)) }, null, 2);

// Adds the file to the saved progress. It does not remove progress that is already here. Throws when the file is not valid.
export function importProgress(text) {
  const file = JSON.parse(text);
  if (file?.app !== 'systemcraft' || !isObject(file.data)) throw new Error('This is not a SystemCraft progress file.');
  const entries = Object.entries(file.data).filter(([key]) => Object.hasOwn(backup, key));
  if (/<[a-z!/]/i.test(JSON.stringify(entries))) throw new Error('The file has HTML in it.');
  for (const [key, value] of entries) if (!backup[key](value)) throw new Error(`The file has a bad value for "${key}".`);
  for (const [key, value] of entries) {
    const old = store.get(key, null);
    store.set(key, Array.isArray(value) ? [...new Set([...(strings(old) ? old : []), ...value])] : isObject(value) && isObject(old) ? { ...value, ...old } : value);
  }
}

const DAY = 86400000, waits = [1, 3, 7, 21];
// Puts a lesson on the review list. Each correct answer moves it to the next, longer wait.
export function scheduleReview(id, step, now = Date.now()) {
  const all = store.get('review', {}), old = isObject(all[id]) ? all[id] : null;
  if (old && old.due > now) return;
  const level = old ? Math.min(old.level + 1, waits.length) : 0;
  store.set('review', { ...all, [id]: { step, level, due: level < waits.length ? now + waits[level] * DAY : null } });
}
export const dueReviews = (now = Date.now()) => Object.entries(store.get('review', {})).filter(([, r]) => r?.due && r.due <= now).sort((a, b) => a[1].due - b[1].due);
