import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/format';

export const btn = {
  primary:
    'inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-ink px-4 text-[15px] font-semibold text-white transition-opacity active:opacity-80 disabled:opacity-40',
  secondary:
    'inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-semibold text-ink transition-colors hover:border-neutral-400 active:bg-surface disabled:opacity-40',
  small:
    'inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-neutral-400 active:bg-surface',
  icon: 'inline-flex size-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-surface active:bg-line',
};

export const inputCls =
  'h-12 w-full rounded-lg border border-line bg-white px-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-neutral-400 focus:border-ink';

export function Chip({
  selected,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium transition-colors',
        selected ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-neutral-400',
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">
        {label}
        {required && <span className="ml-0.5 text-sub">*</span>}
      </p>
      {children}
      {error ? (
        <p className="text-xs font-medium text-ink">⚠ {error}</p>
      ) : (
        hint && <p className="text-xs text-sub">{hint}</p>
      )}
    </div>
  );
}

export function Section({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('px-4', className)}>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <div className="mb-1 flex gap-1" aria-hidden>
        <span className="size-5 rounded-full border-2 border-ink" />
        <span className="-ml-2 size-5 rounded-full border-2 border-ink" />
      </div>
      <p className="font-semibold">{title}</p>
      {description && <p className="text-sm text-sub">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Loading() {
  return (
    <div className="space-y-3 p-4" aria-label="불러오는 중">
      <div className="h-36 animate-pulse rounded-xl bg-surface" />
      <div className="h-16 animate-pulse rounded-lg bg-surface" />
      <div className="h-16 animate-pulse rounded-lg bg-surface" />
    </div>
  );
}
