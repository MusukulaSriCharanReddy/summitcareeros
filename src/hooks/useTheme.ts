import { useCallback, useEffect, useState } from 'react';

/** Colour themes Summit supports. Dark is the brand default. */
export type Theme = 'dark' | 'light';

/** localStorage key for the chosen theme (kept when a new profile is started). */
export const THEME_STORAGE_KEY = 'summit_career_os_theme_v1';

const THEME_COLORS: Record<Theme, string> = { dark: '#0e0f11', light: '#f7f4ee' };

/** Reads the saved theme, then the system preference, falling back to dark. */
export function readInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage blocked: use the system preference.
  }
  const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches ?? false;
  return prefersLight ? 'light' : 'dark';
}

/** Applies a theme to the document root and the browser UI colour. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

/** Current theme plus a toggle; the choice is applied and saved on every change. */
export function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors; the theme still applies for this visit.
    }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  return { theme, toggleTheme };
}
