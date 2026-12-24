// Lazy-loaded per-step Interview Coach packs (11 track-aligned chunks).
// Initial boot loads zero step-tip data; each pack loads on demand and caches in memory.

const PACK_LOADERS = {
  'track-1': () => import('./track-1.js'),
  'track-2': () => import('./track-2.js'),
  'track-3a': () => import('./track-3a.js'),
  'track-3b': () => import('./track-3b.js'),
  'track-4a': () => import('./track-4a.js'),
  'track-4b': () => import('./track-4b.js'),
  'track-5': () => import('./track-5.js'),
  'track-6': () => import('./track-6.js'),
  'track-7': () => import('./track-7.js'),
  'track-8a': () => import('./track-8a.js'),
  'track-8b': () => import('./track-8b.js'),
};

export const MODULE_TO_PACK = {
  foundations: 'track-1',
  'os-concurrency': 'track-1',
  networking: 'track-1',
  'oop-design': 'track-2',
  'lld-patterns': 'track-2',
  'db-internals': 'track-3a',
  scaling: 'track-3a',
  'distributed-data': 'track-3b',
  communication: 'track-3b',
  architecture: 'track-4a',
  'cloud-delivery': 'track-4a',
  'sre-economics': 'track-4b',
  security: 'track-4b',
  'client-systems': 'track-4b',
  'data-eng': 'track-5',
  'ai-infra': 'track-6',
  'ai-apps': 'track-6',
  'ai-agents': 'track-6',
  integrations: 'track-7',
  fde: 'track-7',
  'cases-core': 'track-8a',
  'cases-media': 'track-8a',
  'cases-enterprise': 'track-8b',
  'cases-operate': 'track-8a',
  'ai-era': 'track-8b',
};

export const STEP_TIP_TAGS = [
  'Clarify',
  'Whiteboard',
  'Trap',
  'Debug',
  'Design',
  'Signal',
  'Trade-off',
  'Scale',
  'Verify',
  'Story',
];

const _cache = new Map();
const _inflight = new Map();

export function getStepTipSync(moduleId, lessonId, stepIndex) {
  const packKey = MODULE_TO_PACK[moduleId];
  if (!packKey) return null;
  return _cache.get(packKey)?.[lessonId]?.[stepIndex] || null;
}

export function hasPackLoaded(moduleId) {
  const packKey = MODULE_TO_PACK[moduleId];
  return !!(packKey && _cache.has(packKey));
}

export function loadPackForModule(moduleId) {
  const packKey = MODULE_TO_PACK[moduleId];
  if (!packKey || !PACK_LOADERS[packKey]) return Promise.resolve(null);
  if (_cache.has(packKey)) return Promise.resolve(_cache.get(packKey));
  if (_inflight.has(packKey)) return _inflight.get(packKey);
  const promise = PACK_LOADERS[packKey]()
    .then((mod) => {
      const data = mod.default || mod.STEP_TIPS || {};
      _cache.set(packKey, data);
      _inflight.delete(packKey);
      return data;
    })
    .catch((err) => {
      _inflight.delete(packKey);
      console.warn('[step-tips] failed to load pack:', packKey, err);
      return null;
    });
  _inflight.set(packKey, promise);
  return promise;
}
