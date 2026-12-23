const text = (value, size) => String(value ?? '').slice(0, size).replace(/[\r\n]+/g, ' | ');

// shortcut: the count is for one server only. If many reports still arrive, use a rate limit rule of the Vercel firewall.
const MOST = 10;
let minute = 0, counts = new Map();
function tooMany(request) {
  const now = Math.floor(Date.now() / 60000), from = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (now !== minute) { minute = now; counts = new Map(); }
  counts.set(from, (counts.get(from) || 0) + 1);
  return counts.get(from) > MOST;
}

// Writes an error of a visitor's page to the server log. It keeps no personal data.
export async function POST(request) {
  if (tooMany(request)) return new Response(null, { status: 429 });
  if (!(Number(request.headers.get('content-length')) <= 4096)) return new Response(null, { status: 413 });
  const body = await request.json().catch(() => null);
  if (!body?.message) return new Response(null, { status: 400 });
  console.error('[page error]', text(body.path, 100), text(body.message, 300), text(body.stack, 1200));
  return new Response(null, { status: 204 });
}
