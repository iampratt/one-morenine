// English only. The names stay so that templates keep one place for text.
export const msg = (text) => text;
export const tr = (text, vars) => (vars ? text.replace(/\{(\w+)\}/g, (all, key) => (key in vars ? vars[key] : all)) : text);
const formats = new Map();
export const formatNumber = (n, opts) => {
  const key = JSON.stringify(opts);
  if (!formats.has(key)) formats.set(key, new Intl.NumberFormat('en-US', opts));
  return formats.get(key).format(n);
};
