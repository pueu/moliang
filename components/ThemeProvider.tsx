'use client';

import { createContext, useContext, useLayoutEffect, useSyncExternalStore } from 'react';

const ThemeContext = createContext({ isDark: false, toggleTheme: () => {} });
let temporary: boolean | undefined;
const event = 'moliang:theme';

function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(event, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(event, update);
  };
}

function readTheme() {
  if (temporary !== undefined) return temporary;
  try { return localStorage.getItem('blog-theme') === 'dark'; }
  catch { return false; }
}

function toggleTheme() {
  const next = !readTheme();
  try {
    localStorage.setItem('blog-theme', next ? 'dark' : 'light');
    temporary = undefined;
  } catch { temporary = next; }
  window.dispatchEvent(new Event(event));
}

// Keep the exported article and its fragment targets in place during hydration.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const isDark = useSyncExternalStore(subscribe, readTheme, () => false);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return <ThemeContext.Provider value={{ isDark, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
