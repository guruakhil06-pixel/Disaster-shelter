import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function Card({ children, className = '', hoverable = false }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-brand-purple-light/90 bg-brand-white shadow-purple-sm ${
        hoverable ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-purple-md' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
