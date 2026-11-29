import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Download,
  Play,
  Printer,
  X,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';
import { exportAllocationsToCsv } from '../utils/exportCsv';

export function ResultsPage() {
  const { allocations, trace, shelters } = useShelterStore();
  const { showToast } = useToast();
  const [expandedFamilyId, setExpandedFamilyId] = useState<string | null>(null);

  const traceByFamilyId = new Map(trace.map((entry) => [entry.family.id, entry]));

  const handleExport = () => {
    if (allocations.length === 0) return;
    exportAllocationsToCsv(allocations);
    showToast('Exported allocation results to CSV.', 'purple');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-purple-dark">
            Allocation Results & Explainability
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect assignments, expand per-family shelter evaluations, and export results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            disabled={allocations.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-brand-purple-light bg-white px-4 py-2.5 text-sm font-semibold text-brand-purple-dark transition hover:bg-brand-purple-light disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print View
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={allocations.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-orange px-4 py-2.5 text-sm font-semibold text-white shadow-orange-glow transition hover:bg-[#e57822] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {allocations.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple-light text-brand-purple">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-3 font-display text-lg font-bold text-brand-purple-dark">
            No Allocation Results Yet
          </h2>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Run the Greedy Nearest-Suitable-Shelter allocation engine to view family assignments
            and step-by-step shelter evaluations.
          </p>
          <Link
            to="/allocate"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-purple-dark"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Go to Shelter Allocation
          </Link>
        </Card>
      ) : (
        <>
          <Card className="p-4 sm:p-5">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-brand-purple-light text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-3">Family</th>
                    <th className="px-3 py-3">Members</th>
                    <th className="px-3 py-3">Medical</th>
                    <th className="px-3 py-3">Assigned Shelter</th>
                    <th className="px-3 py-3">Distance</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Reason</th>
                    <th className="px-3 py-3 text-right print:hidden">Trace</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-purple-light/60">
                  {allocations.map((alloc) => {
                    const isExpanded = expandedFamilyId === alloc.familyId;
                    const entry = traceByFamilyId.get(alloc.familyId);
                    return (
                      <Fragment key={alloc.familyId}>
                        <tr className="hover:bg-brand-bg/60">
                          <td className="px-3 py-3.5 font-semibold text-brand-purple-dark">
                            {alloc.familyName}{' '}
                            <span className="text-xs font-normal text-slate-500">
                              ({alloc.familyId})
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-slate-700">{alloc.members}</td>
                          <td className="px-3 py-3.5">
                            <Badge variant={alloc.medicalRequired ? 'orange' : 'neutral'}>
                              {alloc.medicalRequired ? 'Yes' : 'No'}
                            </Badge>
                          </td>
                          <td className="px-3 py-3.5 font-semibold text-slate-800">
                            {alloc.shelterName ?? '—'}
                          </td>
                          <td className="px-3 py-3.5 text-slate-700">
                            {alloc.distanceKm !== null ? `${alloc.distanceKm} km` : '—'}
                          </td>
                          <td className="px-3 py-3.5">
                            <Badge
                              variant={alloc.status === 'Allocated' ? 'purple' : 'orange'}
                              dotColor={alloc.status === 'Allocated' ? 'green' : 'red'}
                            >
                              {alloc.status}
                            </Badge>
                          </td>
                          <td className="max-w-xs px-3 py-3.5 text-xs text-slate-600">
                            {alloc.reason}
                          </td>
                          <td className="px-3 py-3.5 text-right print:hidden">
                            {entry ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedFamilyId(isExpanded ? null : alloc.familyId)
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-brand-purple/25 bg-brand-purple-light/60 px-2.5 py-1.5 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple-light"
                              >
                                Why?
                                {isExpanded ? (
                                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            ) : null}
                          </td>
                        </tr>
                        {isExpanded && entry ? (
                          <tr key={`${alloc.familyId}-trace`} className="bg-brand-bg/90">
                            <td colSpan={8} className="px-4 py-4">
                              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-purple-dark">
                                Why this shelter? — Evaluation Trace for {alloc.familyName} (
                                {alloc.members} members, Medical:{' '}
                                {alloc.medicalRequired ? 'Yes' : 'No'})
                              </p>
                              <div className="overflow-x-auto rounded-xl border border-brand-purple-light bg-white">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-brand-purple-light bg-brand-purple-light/40 text-slate-600">
                                      <th className="px-3 py-2">Shelter</th>
                                      <th className="px-3 py-2">Remaining Beds</th>
                                      <th className="px-3 py-2">Food Stock</th>
                                      <th className="px-3 py-2">Distance</th>
                                      <th className="px-3 py-2">Capacity Check</th>
                                      <th className="px-3 py-2">Food Check</th>
                                      <th className="px-3 py-2">Medical Check</th>
                                      <th className="px-3 py-2">Outcome</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-brand-purple-light/50">
                                    {entry.evaluatedShelters.map((ev) => {
                                      const isChosen =
                                        entry.chosenShelter?.id === ev.shelter.id;
                                      return (
                                        <tr
                                          key={ev.shelter.id}
                                          className={isChosen ? 'bg-brand-orange-light/55 font-semibold' : ''}
                                        >
                                          <td className="px-3 py-2 text-brand-purple-dark">
                                            {ev.shelter.name} ({ev.shelter.id})
                                          </td>
                                          <td className="px-3 py-2">{ev.shelter.remainingCapacity()}</td>
                                          <td className="px-3 py-2">{ev.shelter.foodAvailable}</td>
                                          <td className="px-3 py-2">{ev.shelter.distanceKm} km</td>
                                          <td className="px-3 py-2">
                                            <PassFail passed={ev.passedCapacity} />
                                          </td>
                                          <td className="px-3 py-2">
                                            <PassFail passed={ev.passedFood} />
                                          </td>
                                          <td className="px-3 py-2">
                                            <PassFail passed={ev.passedMedical} />
                                          </td>
                                          <td className="px-3 py-2">
                                            {isChosen ? (
                                              <Badge variant="orange">Selected (Nearest)</Badge>
                                            ) : ev.suitable ? (
                                              <Badge variant="purple">Suitable</Badge>
                                            ) : (
                                              <Badge variant="neutral">Skipped</Badge>
                                            )}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-brand-purple-dark">
              Shelter-Wise Summary After Allocation
            </h2>
            <p className="text-xs text-slate-500">
              Updated remaining capacity and food availability across all shelters
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {shelters.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-brand-purple-light bg-brand-bg/70 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-bold text-brand-purple-dark">
                      {s.name}
                    </p>
                    <Badge variant={s.remainingCapacity() === 0 ? 'orange' : 'purple'}>
                      {s.remainingCapacity()} left
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">
                    Occupied: <span className="font-semibold">{s.occupied}/{s.totalCapacity}</span>
                  </p>
                  <p className="text-xs text-slate-600">
                    Food remaining: <span className="font-semibold">{s.foodAvailable}</span>
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function PassFail({ passed }: { passed: boolean }) {
  return passed ? (
    <span className="inline-flex items-center gap-1 font-medium text-brand-purple">
      <Check className="h-3.5 w-3.5" aria-hidden="true" /> Pass
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 font-medium text-brand-orange">
      <X className="h-3.5 w-3.5" aria-hidden="true" /> Fail
    </span>
  );
}
