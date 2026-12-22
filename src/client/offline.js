// Offline use: starts the service worker (public/sw.js) and saves all lessons on request.
import { allLessons } from '../lib/course.js';

const workers = navigator.serviceWorker;
// The first page possibly has no code and no special letters, but other pages need these fonts.
const FONTS = ['jetbrains-mono-latin-wght-normal-B9CIFXIH', 'bricolage-grotesque-latin-ext'].map((name) => `${location.origin}/fonts/${name}.woff2`);

export async function startOffline() {
  if (!workers || process.env.NODE_ENV !== 'production') return;
  const first = !workers.controller;
  await workers.register('/sw.js');
  if (!first) return;
  const { active } = await workers.ready;
  active.postMessage({ page: location.href, files: [...performance.getEntriesByType('resource').map((r) => r.name), ...FONTS] });
}

// Each file goes through the service worker, and the worker keeps a copy.
export async function saveCourse(onPart) {
  if (!workers?.controller) throw new Error('This browser cannot save the course. Reload the page and try again.');
  const paths = [...allLessons.map((l) => `/data/${l.id}/1`), '/data/search', '/data/search-rest', '/data/practice', '/data/build', '/data/start', '/data/blueprints', '/data/cheatsheets', '/data/interview'], { length } = paths;
  let done = 0;
  const work = async () => {
    for (let path = paths.shift(); path; path = paths.shift()) {
      const response = await fetch(path);
      if (!response.ok) throw new Error('A lesson did not load. Try again.');
      await response.arrayBuffer();
      onPart(++done / length);
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}
