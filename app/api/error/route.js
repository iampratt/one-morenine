const text = (value, size) => String(value ?? '').slice(0, size).replace(/[\r\n]+/g, ' | ');

// Writes an error of a visitor's page to the server log. It keeps no personal data.
export async function POST(request) {
  if (!(Number(request.headers.get('content-length')) <= 4096)) return new Response(null, { status: 413 });
  const body = await request.json().catch(() => null);
  if (!body?.message) return new Response(null, { status: 400 });
  console.error('[page error]', text(body.path, 100), text(body.message, 300), text(body.stack, 1200));
  return new Response(null, { status: 204 });
}
