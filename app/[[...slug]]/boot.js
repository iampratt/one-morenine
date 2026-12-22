'use client';
import { useEffect } from 'react';

let reports = 0;
function report(error) {
  if (!error || reports++ >= 3) return;
  const { message = String(error), stack = '' } = error;
  fetch('/api/error', { method: 'POST', keepalive: true, body: JSON.stringify({ path: location.pathname, message: message.slice(0, 300), stack: stack.slice(0, 1200) }) }).catch(() => {});
}

export function Boot() {
  useEffect(() => {
    window.addEventListener('error', (e) => report(e.error));
    window.addEventListener('unhandledrejection', (e) => report(e.reason));
    import('../../src/client/main.js').then((m) => m.start());
  }, []);
  return null;
}
