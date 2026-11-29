import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Stethoscope } from 'lucide-react';
import { Modal } from './Modal';
import { FOOD_PER_MEMBER, type Family, type FamilyProps } from '../domain/Family';

interface FamilyFormModalProps {
  open: boolean;
  editingFamily: Family | null;
  suggestedId: string;
  existingIds: string[];
  hasActiveAllocations: boolean;
  onClose: () => void;
  onSave: (data: FamilyProps, isEdit: boolean) => void;
}

export function FamilyFormModal({
  open,
  editingFamily,
  suggestedId,
  existingIds,
  hasActiveAllocations,
  onClose,
  onSave,
}: FamilyFormModalProps) {
  const [id, setId] = useState(suggestedId);
  const [name, setName] = useState('');
  const [members, setMembers] = useState('4');
  const [medicalRequired, setMedicalRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingFamily) {
      setId(editingFamily.id);
      setName(editingFamily.name);
      setMembers(String(editingFamily.members));
      setMedicalRequired(editingFamily.medicalRequired);
    } else {
      setId(suggestedId);
      setName('');
      setMembers('4');
      setMedicalRequired(false);
    }
    setError(null);
  }, [open, editingFamily, suggestedId]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedId = id.trim();
    const trimmedName = name.trim();
    const parsedMembers = Number(members);

    if (!trimmedId) {
      setError('Family ID is required (e.g., F4).');
      return;
    }
    if (!editingFamily && existingIds.some((existing) => existing.toLowerCase() === trimmedId.toLowerCase())) {
      setError(`Family ID "${trimmedId}" already exists. Please use a unique ID.`);
      return;
    }
    if (!trimmedName) {
      setError('Family head / group name is required.');
      return;
    }
    if (!Number.isInteger(parsedMembers) || parsedMembers <= 0) {
      setError('Number of members must be a positive whole number.');
      return;
    }

    onSave(
      {
        id: trimmedId,
        name: trimmedName,
        members: parsedMembers,
        medicalRequired,
      },
      Boolean(editingFamily),
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingFamily ? `Edit Family (${editingFamily.id})` : 'Register Displaced Family'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {editingFamily && hasActiveAllocations ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-orange/40 bg-brand-orange-light p-3 text-xs text-[#8F3F00]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
            <span>
              Saving changes to this family will reset current allocations so shelter capacities
              remain consistent.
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
            <label htmlFor="family-id" className="block text-xs font-semibold text-slate-700">
              Family ID
            </label>
            <input
              id="family-id"
              type="text"
              value={id}
              disabled={Boolean(editingFamily)}
              onChange={(e) => setId(e.target.value)}
              placeholder="F4"
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm font-medium text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20 disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="family-members" className="block text-xs font-semibold text-slate-700">
              Number of Members
            </label>
            <input
              id="family-members"
              type="number"
              min={1}
              step={1}
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm font-medium text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="family-name" className="block text-xs font-semibold text-slate-700">
            Family Name
          </label>
          <input
            id="family-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Sharma"
            className="mt-1.5 w-full rounded-xl border border-brand-purple-light bg-brand-bg/50 px-3.5 py-2.5 text-sm text-brand-purple-dark focus:border-brand-purple focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
          />
        </div>

        <div className="flex items-center justify-between rounded-xl border border-brand-purple-light bg-brand-bg/70 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="h-4 w-4 text-brand-purple" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-brand-purple-dark">Medical Support Required</p>
              <p className="text-xs text-slate-500">
                Food need auto-calculated: {(Number(members) > 0 ? Number(members) : 0) * FOOD_PER_MEMBER} units
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={medicalRequired}
            aria-label="Toggle medical support requirement"
            onClick={() => setMedicalRequired((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-purple focus:ring-offset-2 ${
              medicalRequired ? 'bg-brand-orange' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                medicalRequired ? 'translate-x-6' : 'translate-x-1'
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
            {editingFamily ? 'Save Changes' : 'Register Family'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
