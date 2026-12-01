import { Moon, Sun } from 'lucide-react';
import { setTheme, useResolvedTheme } from '../lib/theme';

/** Switches between the light and dark themes; the choice is remembered on this device. */
export function ThemeToggle({ className, showLabel }: { className?: string; showLabel?: boolean }) {
  const theme = useResolvedTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  const label = theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';
  return (
    <button type="button" onClick={() => setTheme(next)} aria-label={showLabel ? undefined : label} title={label} className={className}>
      {theme === 'dark' ? <Sun className="size-4 shrink-0" aria-hidden /> : <Moon className="size-4 shrink-0" aria-hidden />}
      {showLabel && (theme === 'dark' ? 'Tema claro' : 'Tema escuro')}
    </button>
  );
}
