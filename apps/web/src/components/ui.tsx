import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, useEffect, useId, useRef } from 'react';
import type { Conflict } from '../lib/api';

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; busy?: boolean };

export function Button({ variant = 'primary', busy, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || busy}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
        variant === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary-hover',
        variant === 'secondary' && 'border border-border-strong bg-surface text-foreground hover:bg-surface-muted',
        variant === 'danger' && 'border border-danger-border bg-surface text-danger hover:bg-danger-soft',
        variant === 'ghost' && 'text-muted hover:bg-surface-muted',
        className,
      )}
    >
      {busy ? 'Aguarde…' : children}
    </button>
  );
}

const control = 'rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm shadow-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:bg-surface-muted';

/** A labelled control: the label is tied to the input by id (clickable, read by screen readers). */
export function Field({ label, hint, children }: { label: string; hint?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children(id)}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

/** Full width unless the caller sets a width of its own. */
const controlClass = (className?: string, extra?: string) => cx(control, !/(^|\s)w-/.test(className ?? '') && 'w-full', extra, className);

export const Input = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => <input {...props} className={controlClass(className)} />;
export const Select = ({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) => <select {...props} className={controlClass(className)} />;
export const Textarea = ({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea {...props} className={controlClass(className, 'min-h-28')} />;

/** Native <dialog>: focus trap, Esc to close and a backdrop for free. */
export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={cx('m-auto w-full rounded-2xl p-0 shadow-xl backdrop:bg-charcoal/50', wide ? 'max-w-2xl' : 'max-w-lg')}
    >
      {open && (
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            <button onClick={onClose} className="rounded p-1 text-subtle hover:bg-surface-muted hover:text-foreground" aria-label="Fechar">
              ✕
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'warning' | 'info' | 'success'; children: ReactNode }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cx(
        'rounded-lg border px-3 py-2 text-sm',
        tone === 'error' && 'border-danger-border bg-danger-soft text-danger',
        tone === 'warning' && 'border-warning-border bg-warning-soft text-warning',
        tone === 'info' && 'border-info-border bg-info-soft text-info',
        tone === 'success' && 'border-success-border bg-success-soft text-success',
      )}
    >
      {children}
    </div>
  );
}

const REASON: Record<string, string> = {
  psychologist: 'psicólogo ocupado',
  room: 'sala ocupada',
  patient: 'paciente em outra sessão',
  working_hours: 'fora do horário de trabalho',
  time_off: 'ausência do psicólogo',
  past: 'data passada',
};

/** The API's 409 detail: what is in the way, date by date for a series. */
export function ConflictList({ conflicts, timeZone }: { conflicts: Conflict[]; timeZone: string }) {
  if (!conflicts.length) return null;
  const fmt = new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  return (
    <ul className="mt-2 space-y-1 text-sm">
      {conflicts.map((c, i) => (
        <li key={i} className="flex justify-between gap-3 rounded bg-surface/60 px-2 py-1">
          <span>{fmt.format(new Date(c.startsAt))}</span>
          <span className="font-medium">{REASON[c.reason] ?? c.reason}</span>
        </li>
      ))}
    </ul>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('rounded-2xl border border-border bg-surface p-5 shadow-xs', className)}>{children}</div>
);

export function Badge({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2 py-0.5 text-xs font-medium text-foreground">
      {color && <span className="size-2 rounded-full" style={{ background: color }} />}
      {children}
    </span>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <p className="py-8 text-center text-sm text-muted">{children}</p>;
