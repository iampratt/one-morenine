const headers = Object.entries({
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}).map(([key, value]) => ({ key, value }));

export default {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  headers: () => [{ source: '/(.*)', headers }],
};
