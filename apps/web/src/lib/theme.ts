import { useSyncExternalStore } from 'react';

/**
 * Light, dark or the system's choice, kept in localStorage. index.html applies the stored choice
 * before the first paint (no flash); this module changes it and follows the system while the
 * choice is "system".
 */
export type ThemeChoice = 'light' | 'dark' | 'system';

const KEY = 'sessio-theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function stored(): ThemeChoice {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

function apply(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && media().matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  listeners.forEach((notify) => notify());
}

export function setTheme(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Private windows may refuse storage: the theme still changes for this visit.
  }
  apply(choice);
}

if (typeof window !== 'undefined') {
  media().addEventListener('change', () => {
    if (stored() === 'system') apply('system');
  });
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** The theme on screen now, for components that switch icons or labels. */
export function useResolvedTheme(): 'light' | 'dark' {
  return useSyncExternalStore(subscribe, () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
}

export const useThemeChoice = (): ThemeChoice => useSyncExternalStore(subscribe, stored);
