// Next.js puts inline scripts in cached pages, so inline scripts stay allowed. Scripts from other sites do not run.
const scripts = `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`;
const headers = Object.entries({
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': `frame-ancestors 'self'; base-uri 'self'; object-src 'none'; ${scripts}`,
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}).map(([key, value]) => ({ key, value }));

export default {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  headers: () => [{ source: '/(.*)', headers }],
};
