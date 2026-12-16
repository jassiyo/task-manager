import { useCallback, useEffect, useState } from 'react';
import { load, save } from '../utils/storage';

const THEMES = ['light', 'dark'];

// index.html applies the same logic before React loads, so there is no light-mode flash.
function getInitialTheme() {
  const stored = load('theme', null);
  if (THEMES.includes(stored)) return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);

  return [theme, toggleTheme];
}
