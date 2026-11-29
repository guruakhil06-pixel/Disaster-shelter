import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Building2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ShelterFormModal } from '../components/ShelterFormModal';
import type { Shelter, ShelterProps } from '../domain/Shelter';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';

type SortKey = 'id' | 'name' | 'distanceKm' | 'remaining' | 'foodAvailable';

function getNextShelterId(shelters: Shelter[]): string {
  const maxNum = shelters.reduce((max, s) => {
    const match = /^S(\d+)$/i.exec(s.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `S${maxNum + 1}`;
}

export function SheltersPage() {
  const {
    shelters,
    allocations,
    addShelter,
    updateShelter,
    deleteShelter,
  } = useShelterStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingShelter, setEditingShelter] = useState<Shelter | null>(null);
  const [deletingShelter, setDeletingShelter] = useState<Shelter | null>(null);

  const suggestedId = useMemo(() => getNextShelterId(shelters), [shelters]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? shelters.filter(
          (s) => s.id.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
        )
      : [...shelters];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'distanceKm') cmp = a.distanceKm - b.distanceKm;
      else if (sortKey === 'remaining') cmp = a.remainingCapacity() - b.remainingCapacity();
      else if (sortKey === 'foodAvailable') cmp = a.foodAvailable - b.foodAvailable;
      else cmp = a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [shelters, search, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((prev) => !prev);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const handleSave = (data: ShelterProps, isEdit: boolean) => {
    if (isEdit) {
      updateShelter(data.id, {
        name: data.name,
        totalCapacity: data.totalCapacity,
        occupied: data.occupied,
        distanceKm: data.distanceKm,
        foodAvailable: data.foodAvailable,
        hasMedical: data.hasMedical,
      });
      showToast(
        allocations.length > 0
          ? `Updated shelter ${data.name} and reset allocations for consistency.`
          : `Updated shelter ${data.name}.`,
        allocations.length > 0 ? 'orange' : 'purple',
      );
    } else {
      addShelter(data);
      showToast(`Registered shelter ${data.name} (${data.id}).`, 'purple');
    }
    setModalOpen(false);
    setEditingShelter(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-purple-dark">
            Shelter Registration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure emergency shelters, bed capacities, food inventory, distance, and medical aid.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingShelter(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-purple px-4 py-2.5 text-sm font-semibold text-white shadow-purple-sm transition hover:bg-brand-purple-dark focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Shelter
        </button>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID or shelter name..."
              aria-label="Search shelters"
              className="w-full rounded-xl border border-brand-purple-light bg-brand-bg/60 py-2 pr-3 pl-9 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
          <p className="text-xs font-medium text-slate-500">
            Showing {filteredAndSorted.length} of {shelters.length} shelters
          </p>
        </div>

        {filteredAndSorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-purple-light py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple-light text-brand-purple">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-base font-bold text-brand-purple-dark">
              {shelters.length === 0 ? 'No Shelters Registered' : 'No Matching Shelters'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {shelters.length === 0
                ? 'Click "Add Shelter" to register an emergency shelter.'
                : 'Try adjusting your search query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-purple-light text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-3">
                    <button type="button" onClick={() => toggleSort('id')} className="inline-flex items-center gap-1 hover:text-brand-purple-dark">
                      ID <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" onClick={() => toggleSort('name')} className="inline-flex items-center gap-1 hover:text-brand-purple-dark">
                      Shelter <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" onClick={() => toggleSort('remaining')} className="inline-flex items-center gap-1 hover:text-brand-purple-dark">
                      Capacity & Occupancy <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" onClick={() => toggleSort('distanceKm')} className="inline-flex items-center gap-1 hover:text-brand-purple-dark">
                      Distance <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3">
                    <button type="button" onClick={() => toggleSort('foodAvailable')} className="inline-flex items-center gap-1 hover:text-brand-purple-dark">
                      Food Units <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="px-3 py-3">Medical</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-purple-light/60">
                {filteredAndSorted.map((shelter) => {
                  const pct = Math.round((shelter.occupied / shelter.totalCapacity) * 100);
                  const remaining = shelter.remainingCapacity();
                  return (
                    <tr key={shelter.id} className="transition hover:bg-brand-bg/70">
                      <td className="px-3 py-3.5 font-semibold text-brand-purple-dark">{shelter.id}</td>
                      <td className="px-3 py-3.5 font-medium text-slate-800">{shelter.name}</td>
                      <td className="px-3 py-3.5">
                        <div className="w-44">
                          <div className="flex items-center justify-between text-xs font-medium">
                            <span className="text-slate-700">
                              {shelter.occupied}/{shelter.totalCapacity} occupied
                            </span>
                            <span className="text-brand-purple-dark">{remaining} left</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-purple-light">
                            <div
                              className={`h-full rounded-full transition-all ${
                                pct >= 85 ? 'bg-brand-orange' : 'bg-brand-purple'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="inline-flex items-center gap-1 text-slate-700">
                          <MapPin className="h-3.5 w-3.5 text-brand-orange" aria-hidden="true" />
                          {shelter.distanceKm} km
                        </span>
                      </td>
                      <td className="px-3 py-3.5 font-medium text-slate-700">
                        {shelter.foodAvailable} units
                      </td>
                      <td className="px-3 py-3.5">
                        {shelter.hasMedical ? (
                          <Badge variant="purple">
                            <Stethoscope className="h-3 w-3" aria-hidden="true" />
                            Medical
                          </Badge>
                        ) : (
                          <Badge variant="neutral">None</Badge>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingShelter(shelter);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit shelter ${shelter.name}`}
                            className="rounded-lg p-1.5 text-brand-purple transition hover:bg-brand-purple-light"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingShelter(shelter)}
                            aria-label={`Delete shelter ${shelter.name}`}
                            className="rounded-lg p-1.5 text-brand-orange transition hover:bg-brand-orange-light"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ShelterFormModal
        open={modalOpen}
        editingShelter={editingShelter}
        suggestedId={suggestedId}
        existingIds={shelters.map((s) => s.id)}
        hasActiveAllocations={allocations.length > 0}
        onClose={() => {
          setModalOpen(false);
          setEditingShelter(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingShelter)}
        title={`Delete Shelter ${deletingShelter?.name ?? ''}?`}
        message={
          deletingShelter && allocations.length > 0
            ? `Deleting ${deletingShelter.name} (${deletingShelter.id}) will reset current allocations so all families remain consistent.`
            : `Remove shelter ${deletingShelter?.name ?? ''} (${deletingShelter?.id ?? ''})?`
        }
        confirmLabel="Delete Shelter"
        tone="orange"
        onCancel={() => setDeletingShelter(null)}
        onConfirm={() => {
          if (deletingShelter) {
            deleteShelter(deletingShelter.id);
            showToast(`Removed shelter ${deletingShelter.name}.`, 'orange');
            setDeletingShelter(null);
          }
        }}
      />
    </div>
  );
}
