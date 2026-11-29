import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Pencil,
  Search,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FamilyFormModal } from '../components/FamilyFormModal';
import type { Family, FamilyProps } from '../domain/Family';
import { useShelterStore } from '../store/ShelterContext';
import { useToast } from '../store/ToastContext';

type SortKey = 'id' | 'name' | 'members' | 'status';

function getNextFamilyId(families: Family[]): string {
  const maxNum = families.reduce((max, f) => {
    const match = /^F(\d+)$/i.exec(f.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `F${maxNum + 1}`;
}

export function FamiliesPage() {
  const {
    families,
    shelters,
    allocations,
    addFamily,
    updateFamily,
    deleteFamily,
  } = useShelterStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFamily, setEditingFamily] = useState<Family | null>(null);
  const [deletingFamily, setDeletingFamily] = useState<Family | null>(null);

  const shelterNameById = useMemo(
    () => new Map(shelters.map((s) => [s.id, s.name])),
    [shelters],
  );

  const suggestedId = useMemo(() => getNextFamilyId(families), [families]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? families.filter(
          (f) => f.id.toLowerCase().includes(q) || f.name.toLowerCase().includes(q),
        )
      : [...families];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'members') {
        cmp = a.members - b.members;
      } else {
        cmp = a[sortKey].localeCompare(b[sortKey], undefined, { numeric: true });
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [families, search, sortKey, sortAsc]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const handleSave = (data: FamilyProps, isEdit: boolean) => {
    if (isEdit) {
      updateFamily(data.id, {
        name: data.name,
        members: data.members,
        medicalRequired: data.medicalRequired,
      });
      showToast(
        allocations.length > 0
          ? `Updated family ${data.name} and reset allocations for consistency.`
          : `Updated family ${data.name}.`,
        allocations.length > 0 ? 'orange' : 'purple',
      );
    } else {
      addFamily(data);
      showToast(`Registered family ${data.name} (${data.id}).`, 'purple');
    }
    setModalOpen(false);
    setEditingFamily(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-purple-dark">
            Family Registration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Register displaced families, member counts, and medical support needs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingFamily(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-brand-purple px-4 py-2.5 text-sm font-semibold text-white shadow-purple-sm transition hover:bg-brand-purple-dark focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add Family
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
              placeholder="Search by ID or name..."
              aria-label="Search families"
              className="w-full rounded-xl border border-brand-purple-light bg-brand-bg/60 py-2 pr-3 pl-9 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
          <p className="text-xs font-medium text-slate-500">
            Showing {filteredAndSorted.length} of {families.length} families
          </p>
        </div>

        {filteredAndSorted.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-purple-light py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple-light text-brand-purple">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 font-display text-base font-bold text-brand-purple-dark">
              {families.length === 0 ? 'No Families Registered' : 'No Matching Families'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              {families.length === 0
                ? 'Click "Add Family" to register a displaced family or restore sample data from the Dashboard.'
                : 'Try adjusting your search query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-purple-light text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {(['id', 'name', 'members', 'status'] as SortKey[]).map((key) => (
                    <th key={key} className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort(key)}
                        className="inline-flex items-center gap-1 hover:text-brand-purple-dark"
                      >
                        {key === 'id'
                          ? 'ID'
                          : key === 'name'
                            ? 'Family Name'
                            : key === 'members'
                              ? 'Members'
                              : 'Status'}
                        <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </th>
                  ))}
                  <th className="px-3 py-3">Food Need</th>
                  <th className="px-3 py-3">Medical</th>
                  <th className="px-3 py-3">Assigned Shelter</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-purple-light/60">
                {filteredAndSorted.map((family) => {
                  const need = family.getResourceNeed();
                  const shelterName = family.allocatedShelterId
                    ? shelterNameById.get(family.allocatedShelterId) ?? family.allocatedShelterId
                    : '—';

                  return (
                    <tr key={family.id} className="transition hover:bg-brand-bg/70">
                      <td className="px-3 py-3.5 font-semibold text-brand-purple-dark">
                        {family.id}
                      </td>
                      <td className="px-3 py-3.5 font-medium text-slate-800">{family.name}</td>
                      <td className="px-3 py-3.5 text-slate-700">{family.members}</td>
                      <td className="px-3 py-3.5">
                        <Badge
                          variant={
                            family.status === 'Allocated'
                              ? 'purple'
                              : family.status === 'Unallocated'
                                ? 'orange'
                                : 'neutral'
                          }
                          dotColor={
                            family.status === 'Allocated'
                              ? 'green'
                              : family.status === 'Unallocated'
                                ? 'red'
                                : 'purple'
                          }
                        >
                          {family.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-slate-600">{need.foodUnitsRequired} units</td>
                      <td className="px-3 py-3.5">
                        {family.medicalRequired ? (
                          <Badge variant="orange">
                            <Stethoscope className="h-3 w-3" aria-hidden="true" />
                            Required
                          </Badge>
                        ) : (
                          <Badge variant="neutral">No</Badge>
                        )}
                      </td>
                      <td className="px-3 py-3.5 font-medium text-brand-purple-dark">
                        {shelterName}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingFamily(family);
                              setModalOpen(true);
                            }}
                            aria-label={`Edit family ${family.name}`}
                            className="rounded-lg p-1.5 text-brand-purple transition hover:bg-brand-purple-light"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingFamily(family)}
                            aria-label={`Delete family ${family.name}`}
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

      <FamilyFormModal
        open={modalOpen}
        editingFamily={editingFamily}
        suggestedId={suggestedId}
        existingIds={families.map((f) => f.id)}
        hasActiveAllocations={allocations.length > 0}
        onClose={() => {
          setModalOpen(false);
          setEditingFamily(null);
        }}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(deletingFamily)}
        title={`Delete Family ${deletingFamily?.name ?? ''}?`}
        message={
          deletingFamily && (deletingFamily.status === 'Allocated' || allocations.length > 0)
            ? `Deleting ${deletingFamily.name} (${deletingFamily.id}) will reset current allocations so shelter capacities stay accurate.`
            : `Remove ${deletingFamily?.name ?? ''} (${deletingFamily?.id ?? ''}) from registered families?`
        }
        confirmLabel="Delete Family"
        tone="orange"
        onCancel={() => setDeletingFamily(null)}
        onConfirm={() => {
          if (deletingFamily) {
            deleteFamily(deletingFamily.id);
            showToast(`Removed family ${deletingFamily.name}.`, 'orange');
            setDeletingFamily(null);
          }
        }}
      />
    </div>
  );
}
