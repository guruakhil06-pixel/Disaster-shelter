import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'purple' | 'orange';
}

export function StatCard({ label, value, sublabel, icon: Icon, accent = 'purple' }: StatCardProps) {
  const iconWrap =
    accent === 'orange'
      ? 'bg-brand-orange-light text-brand-orange'
      : 'bg-brand-purple-light text-brand-purple';

  return (
    <Card hoverable className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand-purple-dark">{value}</p>
          {sublabel ? <p className="mt-1 text-xs text-slate-500">{sublabel}</p> : null}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrap}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
}
