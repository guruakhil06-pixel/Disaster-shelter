import { Activity, Clock } from 'lucide-react';
import { Card } from './Card';
import type { ActivityLogItem } from '../store/types';

interface ActivityFeedCardProps {
  items: ActivityLogItem[];
}

export function ActivityFeedCard({ items }: ActivityFeedCardProps) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-brand-purple-dark">
            Recent Activity Feed
          </h3>
          <p className="text-xs text-slate-500">Registrations, edits, allocations, and resets</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-purple-light text-brand-purple">
          <Activity className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand-purple-light p-6 text-center text-sm text-slate-500">
          No operational activity recorded yet.
        </div>
      ) : (
        <ul className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {items.slice(0, 12).map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-brand-purple-light/70 bg-brand-bg/70 p-3"
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  item.type.includes('allocation') || item.type === 'data_cleared'
                    ? 'bg-brand-orange'
                    : 'bg-brand-purple'
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-700">{item.message}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {new Date(item.timestamp).toLocaleString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
