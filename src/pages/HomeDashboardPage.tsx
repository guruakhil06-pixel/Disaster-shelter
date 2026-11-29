import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Building2,
  CheckCircle2,
  ClipboardList,
  DatabaseBackup,
  Play,
  RotateCcw,
  ShieldAlert,
  UserPlus,
  Users,
  Utensils,
} from 'lucide-react';
import { AllocationDonutChart } from '../charts/AllocationDonutChart';
import { FoodAvailabilityChart } from '../charts/FoodAvailabilityChart';
import { OccupancyBarChart } from '../charts/OccupancyBarChart';
import { UtilizationGaugeCard } from '../charts/UtilizationGaugeCard';
import { ActivityFeedCard } from '../components/ActivityFeedCard';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatCard } from '../components/StatCard';
import { PROJECT_INFO } from '../constants/projectInfo';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';

export function HomeDashboardPage() {
  const {
    shelters,
    stats,
    activityLog,
    runAllocation,
    resetAllocations,
    loadSampleData,
  } = useShelterStore();
  const { showToast } = useToast();
  const [confirmAction, setConfirmAction] = useState<'sample' | 'reset' | null>(null);

  const handleRunAllocation = () => {
    const result = runAllocation();
    if (result.processed === 0) {
      showToast('No pending families to allocate. Reset or register new families.', 'info');
      return;
    }
    showToast(
      `Allocation complete: ${result.allocated} allocated, ${result.unallocated} unallocated.`,
      result.unallocated > 0 ? 'orange' : 'purple',
    );
  };

  return (
    <div className="space-y-6">
      <section className="glass-panel relative overflow-hidden rounded-2xl border border-brand-purple-light p-6 shadow-purple-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="dark-purple">
                Problem Statement #{PROJECT_INFO.problemStatementNo}
              </Badge>
              <Badge variant="orange">{PROJECT_INFO.algorithmLabel}</Badge>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-brand-purple-dark sm:text-3xl">
              {PROJECT_INFO.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Model displaced families, shelter capacities, food stock, and medical facilities as
              connected entities to assign families rapidly to the nearest suitable shelter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRunAllocation}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-3 text-sm font-semibold text-white shadow-purple-md transition hover:bg-brand-purple-dark focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Run Allocation
            </button>
            <button
              type="button"
              onClick={() => setConfirmAction('sample')}
              className="inline-flex items-center gap-2 rounded-xl border border-brand-orange/40 bg-brand-orange-light px-4 py-3 text-sm font-semibold text-[#A84A00] transition hover:bg-brand-orange hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-orange focus:ring-offset-2"
            >
              <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
              Load Sample Data
            </button>
          </div>
        </div>
      </section>

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Families"
          value={stats.totalFamilies}
          sublabel={`${stats.pendingFamilies} pending allocation`}
          icon={Users}
          accent="purple"
        />
        <StatCard
          label="Total Shelters"
          value={stats.totalShelters}
          sublabel="Active emergency camps"
          icon={Building2}
          accent="purple"
        />
        <StatCard
          label="Allocated Families"
          value={stats.allocatedFamilies}
          sublabel="Matched to suitable shelters"
          icon={CheckCircle2}
          accent="purple"
        />
        <StatCard
          label="Unallocated Families"
          value={stats.unallocatedFamilies}
          sublabel="Awaiting capacity or medical aid"
          icon={ShieldAlert}
          accent="orange"
        />
        <StatCard
          label="Total Capacity"
          value={stats.totalCapacity}
          sublabel={`${stats.totalOccupied} beds occupied`}
          icon={BedDouble}
          accent="purple"
        />
        <StatCard
          label="Remaining Capacity"
          value={stats.remainingCapacity}
          sublabel="Open beds across shelters"
          icon={BedDouble}
          accent="orange"
        />
        <StatCard
          label="Total Food Available"
          value={stats.totalFoodAvailable}
          sublabel="Food units (1 per person)"
          icon={Utensils}
          accent="orange"
        />
        <Card className="flex flex-col justify-between p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quick Actions
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link
                to="/families"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-purple-light px-2.5 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple hover:text-white"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Family
              </Link>
              <Link
                to="/shelters"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-purple-light px-2.5 py-2 text-xs font-semibold text-brand-purple-dark transition hover:bg-brand-purple hover:text-white"
              >
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                Add Shelter
              </Link>
              <Link
                to="/results"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-orange-light px-2.5 py-2 text-xs font-semibold text-[#A84A00] transition hover:bg-brand-orange hover:text-white"
              >
                <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                View Results
              </Link>
              <button
                type="button"
                onClick={() => setConfirmAction('reset')}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OccupancyBarChart shelters={shelters} />
        <AllocationDonutChart stats={stats} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <FoodAvailabilityChart shelters={shelters} />
        <UtilizationGaugeCard stats={stats} />
        <ActivityFeedCard items={activityLog} />
      </section>

      <ConfirmDialog
        open={confirmAction === 'sample'}
        title="Load Sample Data?"
        message="This will restore the 3 sample families (Raju, Rao, Chari) and 5 shelters (Mayuri, SV, Sr, AIIMS, IIT) and clear current allocations."
        confirmLabel="Load Sample Data"
        tone="orange"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          loadSampleData();
          setConfirmAction(null);
          showToast('Sample dataset restored (3 families, 5 shelters).', 'purple');
        }}
      />

      <ConfirmDialog
        open={confirmAction === 'reset'}
        title="Reset All Allocations?"
        message="All families will return to Pending status and shelter occupancies and food stock will be restored."
        confirmLabel="Reset Allocations"
        tone="orange"
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          resetAllocations();
          setConfirmAction(null);
          showToast('All allocations have been reset.', 'info');
        }}
      />
    </div>
  );
}
