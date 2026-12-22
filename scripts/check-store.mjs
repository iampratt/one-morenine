// Tests the saved progress: backup file, bad files and review dates.
import assert from 'node:assert';

const box = new Map();
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, String(v)) };
const { store, exportProgress, importProgress, progressLink, readLink, scheduleReview, dueReviews } = await import('../src/client/store.js');
const day = 86400000;

store.set('done', ['caching']);
store.set('theme', 'dark');
const file = exportProgress();
assert(!file.includes('dark'), 'the theme is not progress');
store.set('done', ['cdn']);
importProgress(file);
assert.deepEqual(store.get('done').sort(), ['caching', 'cdn'], 'import adds and does not remove');
for (const bad of ['x', '[]', '{"app":"other"}', '{"app":"systemcraft","data":{"done":[1]}}', '{"app":"systemcraft","data":{"practice":"x"}}', '{"app":"systemcraft","data":{"missed":{"a":{"q":"<img src=x onerror=alert(1)>"}}}}']) assert.throws(() => importProgress(bad));
assert.deepEqual(store.get('done').sort(), ['caching', 'cdn'], 'a bad file changes nothing');
importProgress('{"app":"systemcraft","data":{"theme":"light"}}');
assert.equal(store.get('theme'), 'dark', 'only progress keys are read');

scheduleReview('cdn', 9, 0);
assert.equal(dueReviews(day - 1).length, 0);
assert.equal(dueReviews(day).length, 1);
scheduleReview('cdn', 9, day);
assert.equal(dueReviews(3 * day).length, 0, 'the second wait is 3 days');
assert.equal(dueReviews(4 * day).length, 1);
const note = { 'caching/2': { text: 'if (a <b && c) use <code>', at: 5 } };
store.set('notes', note);
const link = await progressLink('https://x.test'), backup = await readLink(link.split('#move=')[1]);
store.set('notes', {});
importProgress(backup);
assert.deepEqual(store.get('notes'), note, 'a link keeps the notes');
for (const notes of ['{"javascript:x":{"text":"a","at":1}}', '{"caching/2":{"text":1,"at":1}}']) assert.throws(() => importProgress(`{"app":"systemcraft","data":{"notes":${notes}}}`));
console.log('saved progress: ok');
