// Declarative scene-building helpers matching the isometric SVG engine schema.

export const block = (x, y, opts = {}) => ({
  type: 'block',
  x,
  y,
  color: 'blue',
  glyph: 'server',
  ...opts,
});

export const db = (x, y, opts = {}) => ({
  type: 'db',
  x,
  y,
  r: 1.8,
  h: 40,
  glyph: 'database',
  ...opts,
});

export const device = (x, y, opts = {}) => ({
  type: 'device',
  x,
  y,
  w: 6,
  d: 6,
  ...opts,
});

export const crowd = (x0, x1, y0, y1, count, label, opts = {}) => ({
  type: 'crowd',
  x0,
  x1,
  y0,
  y1,
  count,
  label,
  ...opts,
});

export const zone = (x0, x1, y0, y1, label, opts = {}) => ({
  type: 'zone',
  x0,
  x1,
  y0,
  y1,
  label,
  ...opts,
});

export const queue = (x, y, n, dir = [0, -1], opts = {}) => ({
  type: 'queue',
  x,
  y,
  n,
  dir,
  ...opts,
});

export const ghost = (x, y, s, h, label) => ({
  type: 'ghost',
  x,
  y,
  s,
  h,
  label,
});

export const panel = (pos, title, lines, opts = {}) => ({
  type: 'panel',
  ...pos,
  title,
  lines,
  ...opts,
});

export const link = (from, to, pts, opts = {}) => ({
  from,
  to,
  pts: pts || [from, to],
  heads: 'end',
  ...opts,
});

export const lesson = (id, title, summary, minutes, level, metrics, legend, goals, steps) => ({
  id,
  title,
  summary,
  minutes,
  level,
  metrics,
  legend,
  goals,
  steps,
});
