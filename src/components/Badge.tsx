import type { ReactNode } from 'react';

export type BadgeVariant = 'purple' | 'orange' | 'dark-purple' | 'neutral';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  dotColor?: 'green' | 'red' | 'orange' | 'purple';
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  purple: 'bg-brand-purple-light text-brand-purple-dark border-brand-purple/20',
  orange: 'bg-brand-orange-light text-[#B85305] border-brand-orange/30',
  'dark-purple': 'bg-brand-purple-dark text-brand-white border-brand-purple-dark',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_CLASSES: Record<NonNullable<BadgeProps['dotColor']>, string> = {
  green: 'bg-emerald-500',
  red: 'bg-rose-500',
  orange: 'bg-brand-orange',
  purple: 'bg-brand-purple',
};

export function Badge({ children, variant = 'purple', dotColor, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dotColor ? <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[dotColor]}`} /> : null}
      {children}
    </span>
  );
}
