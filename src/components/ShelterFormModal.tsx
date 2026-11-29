import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Stethoscope } from 'lucide-react';
import { Modal } from './Modal';
import type { Shelter, ShelterProps } from '../domain/Shelter';

interface ShelterFormModalProps {
  open: boolean;
  editingShelter: Shelter | null;
  suggestedId: string;
  existingIds: string[];
  hasActiveAllocations: boolean;
  onClose: () => void;
  onSave: (data: ShelterProps, isEdit: boolean) => void;
}

export function ShelterFormModal({
  open,
  editingShelter,
  suggestedId,
  existingIds,
  hasActiveAllocations,
  onClose,
  onSave,
}: ShelterFormModalProps) {
  const [id, setId] = useState(suggestedId);
  const [name, setName] = useState('');
  const [totalCapacity, setTotalCapacity] = useState('10');
  const [occupied, setOccupied] = useState('0');
  const [distanceKm, setDistanceKm] = useState('2');
  const [foodAvailable, setFoodAvailable] = useState('20');
  const [hasMedical, setHasMedical] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingShelter) {
      setId(editingShelter.id);
      setName(editingShelter.name);
      setTotalCapacity(String(editingShelter.totalCapacity));
      setOccupied(String(editingShelter.occupied));
      setDistanceKm(String(editingShelter.distanceKm));
      setFoodAvailable(String(editingShelter.foodAvailable));
      setHasMedical(editingShelter.hasMedical);
    } else {
      setId(suggestedId);
      setName('');
      setTotalCapacity('10');
      setOccupied('0');
      setDistanceKm('2');
      setFoodAvailable('20');
      setHasMedical(true);
    }
    setError(null);
  }, [open, editingShelter, suggestedId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = id.trim();
    const trimmedName = name.trim();
    const cap = Number(totalCapacity);
    const occ = Number(occupied);
    const dist = Number(distanceKm);
    const food = Number(foodAvailable);

    if (!trimmedId) {
      setError('Shelter ID is required (e.g., S6).');
      return;
    }
    if (!editingShelter && existingIds.some((eId) => eId.toLowerCase() === trimmedId.toLowerCase())) {
      setError(`Shelter ID "${trimmedId}" already exists.`);
      return;
    }
    if (!trimmedName) {
      setError('Shelter name is required.');
      return;
    }
    if (!Number.isInteger(cap) || cap <= 0) {
      setError('Total capacity must be a positive whole number.');
      return;
    }
    if (!Number.isInteger(occ) || occ < 0 || occ > cap) {
      setError('Occupied members must be a whole number between 0 and total capacity.');
      return;
    }
    if (Number.isNaN(dist) || dist < 0) {
      setError('Distance (km) must be 0 or greater.');
      return;
    }
    if (!Number.isInteger(food) || food < 0) {
      setError('Available food units must be a non-negative whole number.');
      return;
    }

    onSave(
      {
        id: trimmedId,
        name: trimmedName,
        totalCapacity: cap,
        occupied: occ,
        initialOccupied: occ,
        distanceKm: dist,
        foodAvailable: food,
        initialFoodAvailable: food,
        hasMedical,
      },
      Boolean(editingShelter),
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingShelter ? `Edit Shelter (${editingShelter.id})` : 'Register Emergency Shelter'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {editingShelter && hasActiveAllocations ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-orange/40 bg-brand-orange-light p-3 text-xs text-[#8F3F00]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
            <span>
              Editing a shelter while allocations are active will reset current allocations so
              capacity and food figures stay consistent.
            </span>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-brand-orange/40 bg-brand-orange-light px-3.5 py-2.5 text-xs font-medium text-[#9A4200]"
          >
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="shelter-id" className="block text-xs font-semibold text-slate-700">
              Shelter ID
            </label>
            <input
              id="shelter-id"
              type="text"
              value={id}
              disabled={Boolean(editingShelter)}
              onChange={(e) => setId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm font-medium text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="shelter-name" className="block text-xs font-semibold text-slate-700">
              Shelter Name
            </label>
            <input
              id="shelter-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Central School"
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="shelter-cap" className="block text-xs font-semibold text-slate-700">
              Total Capacity
            </label>
            <input
              id="shelter-cap"
              type="number"
              min={1}
              step={1}
              value={totalCapacity}
              onChange={(e) => setTotalCapacity(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
          <div>
            <label htmlFor="shelter-occ" className="block text-xs font-semibold text-slate-700">
              Occupied Members
            </label>
            <input
              id="shelter-occ"
              type="number"
              min={0}
              step={1}
              value={occupied}
              onChange={(e) => setOccupied(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
          <div>
            <label htmlFor="shelter-dist" className="block text-xs font-semibold text-slate-700">
              Distance (km)
            </label>
            <input
              id="shelter-dist"
              type="number"
              min={0}
              step="0.1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
          <div>
            <label htmlFor="shelter-food" className="block text-xs font-semibold text-slate-700">
              Available Food Units
            </label>
            <input
              id="shelter-food"
              type="number"
              min={0}
              step={1}
              value={foodAvailable}
              onChange={(e) => setFoodAvailable(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-brand-purple-light bg-brand-bg/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="h-4 w-4 text-brand-purple" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-brand-purple-dark">Medical Facility Available</p>
              <p className="text-xs text-slate-500">Required for families needing medical support</p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hasMedical}
            aria-label="Toggle medical facility"
            onClick={() => setHasMedical((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2 ${
              hasMedical ? 'bg-brand-purple' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                hasMedical ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-brand-purple px-5 py-2 text-sm font-semibold text-white transition hover:bg-brand-purple-dark focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2"
          >
            {editingShelter ? 'Save Changes' : 'Register Shelter'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
