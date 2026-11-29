import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Network,
  Play,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PROJECT_INFO } from '../constants/projectInfo';
import { FOOD_PER_MEMBER } from '../domain/Family';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';

export function AllocatePage() {
  const {
    families,
    shelters,
    allocations,
    stats,
    runAllocation,
    resetAllocations,
  } = useShelterStore();
  const { showToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [lastRunSummary, setLastRunSummary] = useState<{
    allocated: number;
    unallocated: number;
  } | null>(null);

  const pendingFamilies = families.filter((f) => f.status === 'Pending');

  const handleRun = () => {
    const result = runAllocation();
    if (result.processed === 0) {
      showToast('No pending families queued for allocation.', 'info');
      return;
    }
    setLastRunSummary({ allocated: result.allocated, unallocated: result.unallocated });
    showToast(
      `Processed ${result.processed} pending families: ${result.allocated} allocated, ${result.unallocated} unallocated.`,
      result.unallocated > 0 ? 'orange' : 'purple',
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="purple">{PROJECT_INFO.algorithmLabel}</Badge>
          <h1 className="mt-2 font-display text-2xl font-bold text-brand-purple-dark">
            Shelter Allocation Control
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Execute deterministic greedy nearest-suitable-shelter matching for all pending families.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRun}
            disabled={pendingFamilies.length === 0 || shelters.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-3 text-sm font-semibold text-white shadow-purple-md transition hover:bg-brand-purple-dark focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Run Allocation ({pendingFamilies.length} Pending)
          </button>

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            disabled={allocations.length === 0 && stats.totalOccupied === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-brand-orange/40 bg-brand-orange-light px-4 py-3 text-sm font-semibold text-[#A84A00] transition hover:bg-brand-orange hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Allocations
          </button>
        </div>
      </div>

      {lastRunSummary || allocations.length > 0 ? (
        <Card className="border-brand-purple/25 bg-brand-purple-light/45 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-brand-purple" aria-hidden="true" />
              <p className="text-sm font-medium text-brand-purple-dark">
                {lastRunSummary
                  ? `Allocation run complete: ${lastRunSummary.allocated} allocated, ${lastRunSummary.unallocated} unallocated.`
                  : `${stats.allocatedFamilies} allocated and ${stats.unallocatedFamilies} unallocated families recorded.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/results"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-purple px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-purple-dark"
              >
                View Results & Trace
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/visualization"
                className="inline-flex items-center gap-1.5 rounded-xl border border-brand-purple/30 bg-white px-4 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple-light"
              >
                <Network className="h-3.5 w-3.5" aria-hidden="true" />
                Watch Visualization
              </Link>
            </div>
          </div>
        </Card>
      ) : null}

      <Card className="p-5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-brand-purple" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-brand-purple-dark">
            Allocation Rules Applied
          </h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-brand-bg p-3.5">
            <p className="font-semibold text-brand-purple-dark">1. Registration Order</p>
            <p className="mt-1">Pending families are evaluated sequentially; already-allocated families are skipped.</p>
          </div>
          <div className="rounded-xl bg-brand-bg p-3.5">
            <p className="font-semibold text-brand-purple-dark">2. Capacity & Food</p>
            <p className="mt-1">
              Remaining beds ≥ members and food ≥ members × {FOOD_PER_MEMBER} unit.
            </p>
          </div>
          <div className="rounded-xl bg-brand-bg p-3.5">
            <p className="font-semibold text-brand-purple-dark">3. Medical Facility</p>
            <p className="mt-1">Families needing medical care only consider shelters with medical support.</p>
          </div>
          <div className="rounded-xl bg-brand-bg p-3.5">
            <p className="font-semibold text-brand-purple-dark">4. Nearest Distance</p>
            <p className="mt-1">Selects minimum distanceKm among suitable shelters (first registered wins ties).</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-brand-purple-dark">
              <Users className="h-4 w-4 text-brand-purple" aria-hidden="true" />
              Pending Families ({pendingFamilies.length})
            </h2>
            <Link to="/families" className="text-xs font-semibold text-brand-purple hover:underline">
              Manage Families
            </Link>
          </div>
          {pendingFamilies.length === 0 ? (
            <p className="rounded-xl border border-dashed border-brand-purple-light p-6 text-center text-xs text-slate-500">
              No pending families remaining. Reset allocations or register new families.
            </p>
          ) : (
            <ul className="space-y-2">
              {pendingFamilies.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between rounded-xl border border-brand-purple-light/80 bg-brand-bg/60 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-bold text-brand-purple-dark">{f.id}</span> —{' '}
                    <span className="font-semibold text-slate-800">{f.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="purple">{f.members} members</Badge>
                    {f.medicalRequired ? <Badge variant="orange">Medical</Badge> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-brand-purple-dark">
              <Building2 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
              Available Shelters ({shelters.length})
            </h2>
            <Link to="/shelters" className="text-xs font-semibold text-brand-purple hover:underline">
              Manage Shelters
            </Link>
          </div>
          {shelters.length === 0 ? (
            <p className="rounded-xl border border-dashed border-brand-purple-light p-6 text-center text-xs text-slate-500">
              No shelters registered yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {shelters.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-brand-purple-light/80 bg-brand-bg/60 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-bold text-brand-purple-dark">{s.id}</span> —{' '}
                    <span className="font-semibold text-slate-800">{s.name}</span>{' '}
                    <span className="text-slate-500">({s.distanceKm} km)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">
                      {s.remainingCapacity()}/{s.totalCapacity} beds
                    </span>
                    <span className="text-slate-500">• {s.foodAvailable} food</span>
                    {s.hasMedical ? <Badge variant="purple">Medical</Badge> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset All Allocations?"
        message="This will return all families to Pending status and restore shelter capacities and food stock."
        confirmLabel="Reset Allocations"
        tone="orange"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAllocations();
          setLastRunSummary(null);
          setConfirmReset(false);
          showToast('Allocations reset to initial capacity and food levels.', 'info');
        }}
      />
    </div>
  );
}
