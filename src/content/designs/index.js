// The lessons that have one file each: designs and basics. Add a lesson here and in syllabus.js.
import hotel from './hotel-booking.js';
import kv from './key-value-store.js';
import queue from './message-queue.js';
import topK from './top-k.js';
import counters from './live-counters.js';
import comments from './live-comments.js';
import calendar from './calendar.js';
import alerts from './price-alerts.js';
import friends from './nearby-friends.js';
import serverMetrics from './server-metrics.js';
import health from './cluster-health.js';
import wiki from './team-wiki.js';
import surge from './surge-pricing.js';
import trip from './trip-tracking.js';
import netLayers from './net-layers.js';
import netLocal from './net-local-network.js';
import httpBasics from './net-http-basics.js';
import bigO from './big-o-data-structures.js';
import memoryGc from './os-memory-gc.js';
import raid from './os-storage-raid.js';
import dbKinds from './db-other-kinds.js';
import timeOrder from './time-order.js';
import gossip from './gossip-merkle.js';
import eventSourcing from './cqrs-event-sourcing.js';
import recovery from './disaster-recovery.js';
import runPlaces from './vm-container-serverless.js';
import abTests from './ab-tests.js';
import webAnalytics from './web-analytics.js';
import streamLimit from './stream-limit.js';
import onCall from './on-call.js';
import feedAds from './feed-ads.js';
import fileSwarm from './file-swarm.js';
import controlPlane from './database-control-plane.js';

const all = {
  'design-hotel-booking': hotel,
  'design-key-value-store': kv,
  'design-message-queue': queue,
  'design-top-k': topK,
  'design-live-counters': counters,
  'design-live-comments': comments,
  'design-calendar': calendar,
  'design-price-alerts': alerts,
  'design-nearby-friends': friends,
  'design-server-metrics': serverMetrics,
  'design-cluster-health': health,
  'design-team-wiki': wiki,
  'design-surge-pricing': surge,
  'design-trip-tracking': trip,
  'design-ab-tests': abTests,
  'design-web-analytics': webAnalytics,
  'design-stream-limit': streamLimit,
  'design-on-call': onCall,
  'design-feed-ads': feedAds,
  'design-file-swarm': fileSwarm,
  'design-database-control-plane': controlPlane,
  'net-layers': netLayers,
  'net-local-network': netLocal,
  'net-http-basics': httpBasics,
  'big-o-data-structures': bigO,
  'os-memory-gc': memoryGc,
  'os-storage-raid': raid,
  'db-other-kinds': dbKinds,
  'time-order': timeOrder,
  'gossip-merkle': gossip,
  'cqrs-event-sourcing': eventSourcing,
  'disaster-recovery': recovery,
  'vm-container-serverless': runPlaces,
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
