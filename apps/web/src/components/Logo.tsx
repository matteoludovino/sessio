import { useId } from 'react';
import { useResolvedTheme } from '../lib/theme';

/**
 * The Sessio symbol: two curves that meet to form an S, psychologist and patient, the flow of
 * sessions. "color" is for light backgrounds, "light" for dark ones (sidebar, dark theme),
 * "mono" takes the text colour, for documents and special uses; "auto" follows the theme.
 */
type Variant = 'auto' | 'color' | 'light' | 'mono';

const TOP = 'M35 11.5C28 6.5 13 8.5 14 18.5C14.6 23.5 19.5 24.6 24 25';
const BOTTOM = 'M24 23C28.5 23.4 33.4 24.5 34 29.5C35 39.5 20 41.5 13 36.5';

const STOPS: Record<'color' | 'light', { top: [string, string]; bottom: [string, string] }> = {
  color: { top: ['#367F72', '#174D4A'], bottom: ['#367F72', '#8FC9BB'] },
  light: { top: ['#E3F1ED', '#8FC9BB'], bottom: ['#8FC9BB', '#4E9C8C'] },
};

export function LogoSymbol({ variant: chosen = 'auto', className, title }: { variant?: Variant; className?: string; title?: string }) {
  // Gradient ids must be unique on the page and valid inside url(#...).
  const id = useId().replace(/[^\w-]/g, '');
  const theme = useResolvedTheme();
  const variant = chosen === 'auto' ? (theme === 'dark' ? 'light' : 'color') : chosen;
  const stroke = { fill: 'none', strokeWidth: 7.5, strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 48 48" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {variant === 'mono' ? (
        <>
          <path d={TOP} stroke="currentColor" {...stroke} />
          <path d={BOTTOM} stroke="currentColor" opacity={0.55} {...stroke} />
        </>
      ) : (
        <>
          <defs>
            <linearGradient id={`${id}t`} x1="36" y1="8" x2="16" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={STOPS[variant].top[0]} />
              <stop offset="1" stopColor={STOPS[variant].top[1]} />
            </linearGradient>
            <linearGradient id={`${id}b`} x1="22" y1="24" x2="14" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={STOPS[variant].bottom[0]} />
              <stop offset="1" stopColor={STOPS[variant].bottom[1]} />
            </linearGradient>
          </defs>
          <path d={TOP} stroke={`url(#${id}t)`} {...stroke} />
          <path d={BOTTOM} stroke={`url(#${id}b)`} {...stroke} />
        </>
      )}
    </svg>
  );
}

/** Symbol + wordmark. The wordmark is Poppins 600; its colour comes from the caller. */
export function Logo({ variant = 'auto', size = 'md', className }: { variant?: Variant; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const symbol = { sm: 'size-7', md: 'size-9', lg: 'size-12' }[size];
  const text = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }[size];
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <LogoSymbol variant={variant} className={symbol} />
      <span className={`${text} font-semibold tracking-tight`}>Sessio</span>
    </span>
  );
}
