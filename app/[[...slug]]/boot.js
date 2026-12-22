'use client';
import { useEffect } from 'react';

export function Boot() {
  useEffect(() => { import('../../src/client/main.js').then((m) => m.start()); }, []);
  return null;
}
