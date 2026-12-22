// Text without HTML. The server and the search use the same rules.
const names = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const clean = (html = '') => String(html)
  .replace(/<sup>[\s\S]*?<\/sup>/gi, '').replace(/<\/(li|tr)>/gi, ' · ').replace(/<\/(p|td|th|div)>|<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
  .replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, k) => (k[0] === '#' ? String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : +k.slice(1)) : names[k] ?? all))
  .replace(/(\s*·\s*)+$/, '').replace(/\s+/g, ' ').trim();
