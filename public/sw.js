// Offline use. Pages and data come from the network first, so an online reader always gets the newest version.
const PAGES = 'pages-1', FILES = 'files-1', SHELL = '/offline-shell';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (![PAGES, FILES].includes(name)) await caches.delete(name);
  await self.clients.claim();
})()));

async function save(name, key, response, most) {
  const cache = await caches.open(name);
  await cache.put(key, response);
  const keys = await cache.keys();
  for (const old of keys.slice(0, Math.max(0, keys.length - most))) await cache.delete(old);
}
async function newest(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const jobs = [save(PAGES, request.url, response.clone(), 700)];
      // The browser code can start from any saved page and then load the data of the address.
      if (request.mode === 'navigate') jobs.push(save(PAGES, SHELL, response.clone(), 700));
      Promise.all(jobs).catch(() => {});
    }
    return response;
  } catch (error) {
    const saved = (await caches.match(request.url)) || (request.mode === 'navigate' && await caches.match(SHELL));
    if (saved) return saved;
    throw error;
  }
}
async function file(request) {
  const saved = await caches.match(request.url);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) save(FILES, request.url, response.clone(), 250).catch(() => {});
  return response;
}
const isFile = (path) => /^\/(_next\/static|fonts)\/|^\/favicon\.svg$/.test(path);

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (isFile(url.pathname)) e.respondWith(file(e.request));
  else if (e.request.mode === 'navigate' || url.pathname.startsWith('/data/')) e.respondWith(newest(e.request));
});
// The first page loads before this worker starts, so the page sends the list of its files and its address.
self.addEventListener('message', (e) => e.waitUntil((async () => {
  const { files, page } = e.data;
  await Promise.all(files.map((u) => new URL(u)).filter((u) => u.origin === location.origin && isFile(u.pathname)).map((u) => file(new Request(u.href)).catch(() => {})));
  const response = await fetch(page).catch(() => null);
  if (response?.ok && !response.redirected && new URL(page).origin === location.origin) await Promise.all([save(PAGES, page, response.clone(), 700), save(PAGES, SHELL, response, 700)]);
})()));
