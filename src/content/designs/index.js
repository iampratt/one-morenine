// The design lessons that have one file each. Add a lesson here and in syllabus.js.
import hotel from './hotel-booking.js';
import kv from './key-value-store.js';
import queue from './message-queue.js';
import topK from './top-k.js';
import counters from './live-counters.js';
import comments from './live-comments.js';
import calendar from './calendar.js';
import alerts from './price-alerts.js';

const all = {
  'design-hotel-booking': hotel,
  'design-key-value-store': kv,
  'design-message-queue': queue,
  'design-top-k': topK,
  'design-live-counters': counters,
  'design-live-comments': comments,
  'design-calendar': calendar,
  'design-price-alerts': alerts,
};
const pick = (key) => Object.fromEntries(Object.entries(all).map(([id, d]) => [id, d[key]]));
export const DESIGN_LESSONS = Object.fromEntries(Object.entries(all).map(([id, { lesson }]) => [id, { id, minutes: 7, ...lesson }]));
export const DESIGN_STORIES = pick('story');
export const DESIGN_NOTES = pick('notes');
export const DESIGN_TIPS = pick('tips');
export const DESIGN_LENSES = pick('lens');
export const DESIGN_STARTS = pick('start');
export const DESIGN_CHECKS = Object.fromEntries(Object.entries(pick('check')).map(([id, [q, right, a, b, c, why]]) => [id, { q, options: [right, a, b, c], answer: 0, why }]));
export const DESIGN_SOURCES = pick('sources');
export const DESIGN_SCENARIOS = Object.entries(pick('scenario')).map(([id, fields]) => [id, ...fields].join(' | ')).join('\n');
