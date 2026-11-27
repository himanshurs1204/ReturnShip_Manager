'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'returndesk_theme';

function preferredTheme() {
  if (typeof window === 'undefined') return 'light';
  return localStorage.getItem(STORAGE_KEY) ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedTheme = preferredTheme();
    document.documentElement.dataset.theme = savedTheme;
    setTheme(savedTheme);
  }, []);

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem(STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
  }

  const isDark = theme === 'dark';
  return <button type="button" onClick={toggleTheme} aria-pressed={isDark} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50" title={isDark ? 'Use light theme' : 'Use dark theme'}>
    <span aria-hidden="true">{isDark ? '☀' : '☾'}</span><span className="ml-1.5">{isDark ? 'Light' : 'Dark'}</span>
  </button>;
}
