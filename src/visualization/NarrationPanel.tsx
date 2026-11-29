import { CheckCircle2, Terminal } from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import type { Allocation } from '../domain/Allocation';
import type { Shelter } from '../domain/Shelter';

interface NarrationPanelProps {
  logs: string[];
  finished: boolean;
  allocations: Allocation[];
  shelters: Shelter[];
}

export function NarrationPanel({
  logs,
  finished,
  allocations,
  shelters,
}: NarrationPanelProps) {
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="mb-3 flex items-center gap-2">
          <Terminal className="h-4 w-4 text-brand-purple" aria-hidden="true" />
          <h2 className="font-display text-sm font-bold text-brand-purple-dark">
            Step-by-Step Narration Log
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-brand-purple-light p-4 text-xs text-slate-500">
            Click <strong>RUN ALLOCATION</strong> to animate how each family evaluates shelters
            and selects the nearest suitable match.
          </p>
        ) : (
          <ol className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {logs.map((line, index) => (
              <li
                key={`${index}-${line.slice(0, 16)}`}
                className="flex items-start gap-2 rounded-xl bg-brand-bg px-3 py-2 text-xs text-slate-700"
              >
                <span className="mt-0.5 font-bold text-brand-orange">{index + 1}.</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>

      {finished && allocations.length > 0 ? (
        <Card className="border-brand-purple/25 bg-brand-purple-light/40 p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-brand-purple" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-brand-purple-dark">
              Final Allocation Summary
            </h3>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs">
            {allocations.map((a) => (
              <li key={a.familyId} className="flex items-center justify-between">
                <span className="font-semibold text-slate-800">
                  {a.familyName} ({a.members})
                </span>
                <Badge variant={a.status === 'Allocated' ? 'purple' : 'orange'}>
                  {a.shelterName ? `${a.shelterName} (${a.distanceKm} km)` : 'Unallocated'}
                </Badge>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-brand-purple/15 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-purple-dark">
              Remaining Shelter Capacities
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
              {shelters.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5"
                >
                  <span className="font-medium text-slate-700">{s.name}</span>
                  <span className="font-bold text-brand-purple-dark">
                    {s.remainingCapacity()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
