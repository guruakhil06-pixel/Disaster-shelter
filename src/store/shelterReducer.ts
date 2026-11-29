import { AllocationEngine } from '../domain/AllocationEngine';
import { Family, type FamilyProps } from '../domain/Family';
import { createSampleFamilies, createSampleShelters } from '../domain/sampleData';
import { Shelter, type ShelterProps } from '../domain/Shelter';
import {
  deserializeTrace,
  loadPersistedState,
  serializeTrace,
} from './storage';
import type { ActivityLogItem, ActivityType, PersistedStoreState } from './types';

function makeActivity(type: ActivityType, message: string): ActivityLogItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    message,
    timestamp: new Date().toISOString(),
  };
}

function prependActivity(log: ActivityLogItem[], item: ActivityLogItem): ActivityLogItem[] {
  return [item, ...log].slice(0, 40);
}

function resetAllAllocationsState(
  state: PersistedStoreState,
  activity?: ActivityLogItem,
): PersistedStoreState {
  const families = state.families.map((f) => {
    const fam = Family.fromJSON(f);
    fam.resetStatus();
    return fam.toJSON();
  });
  const shelters = state.shelters.map((s) => {
    const shelter = Shelter.fromJSON(s);
    shelter.reset();
    return shelter.toJSON();
  });
  return {
    ...state,
    families,
    shelters,
    allocations: [],
    trace: [],
    activityLog: activity ? prependActivity(state.activityLog, activity) : state.activityLog,
  };
}

export type ShelterAction =
  | { type: 'ADD_FAMILY'; payload: FamilyProps }
  | { type: 'UPDATE_FAMILY'; payload: { id: string; updates: Omit<FamilyProps, 'id'> } }
  | { type: 'DELETE_FAMILY'; payload: string }
  | { type: 'ADD_SHELTER'; payload: ShelterProps }
  | { type: 'UPDATE_SHELTER'; payload: { id: string; updates: Omit<ShelterProps, 'id'> } }
  | { type: 'DELETE_SHELTER'; payload: string }
  | { type: 'RUN_ALLOCATION' }
  | { type: 'RESET_ALLOCATIONS' }
  | { type: 'LOAD_SAMPLE_DATA' }
  | { type: 'CLEAR_ALL_DATA' };

export function createInitialState(): PersistedStoreState {
  return loadPersistedState();
}

export function shelterReducer(
  state: PersistedStoreState,
  action: ShelterAction,
): PersistedStoreState {
  switch (action.type) {
    case 'ADD_FAMILY': {
      const fam = new Family(action.payload);
      return {
        ...state,
        families: [...state.families, fam.toJSON()],
        activityLog: prependActivity(
          state.activityLog,
          makeActivity('family_add', `Registered family ${fam.name} (${fam.id}, ${fam.members} members).`),
        ),
      };
    }

    case 'UPDATE_FAMILY': {
      const hadAllocations = state.allocations.length > 0;
      const base = hadAllocations ? resetAllAllocationsState(state) : state;
      const families = base.families.map((f) => {
        if (f.id !== action.payload.id) return f;
        const updated = new Family({
          id: f.id,
          ...action.payload.updates,
          status: 'Pending',
          allocatedShelterId: undefined,
        });
        return updated.toJSON();
      });
      return {
        ...base,
        families,
        activityLog: prependActivity(
          base.activityLog,
          makeActivity(
            'family_edit',
            `Updated family ${action.payload.updates.name} (${action.payload.id})${
              hadAllocations ? ' and reset allocations for consistency.' : '.'
            }`,
          ),
        ),
      };
    }

    case 'DELETE_FAMILY': {
      const target = state.families.find((f) => f.id === action.payload);
      const wasAllocated = target?.status === 'Allocated' || state.allocations.length > 0;
      const base = wasAllocated ? resetAllAllocationsState(state) : state;
      return {
        ...base,
        families: base.families.filter((f) => f.id !== action.payload),
        activityLog: prependActivity(
          base.activityLog,
          makeActivity(
            'family_delete',
            `Removed family ${target ? `${target.name} (${target.id})` : action.payload}${
              wasAllocated ? ' and reset allocations.' : '.'
            }`,
          ),
        ),
      };
    }

    case 'ADD_SHELTER': {
      const shelter = new Shelter(action.payload);
      return {
        ...state,
        shelters: [...state.shelters, shelter.toJSON()],
        activityLog: prependActivity(
          state.activityLog,
          makeActivity(
            'shelter_add',
            `Registered shelter ${shelter.name} (${shelter.id}, capacity ${shelter.totalCapacity}, ${shelter.distanceKm} km).`,
          ),
        ),
      };
    }

    case 'UPDATE_SHELTER': {
      const hadAllocations = state.allocations.length > 0;
      const base = hadAllocations ? resetAllAllocationsState(state) : state;
      const shelters = base.shelters.map((s) => {
        if (s.id !== action.payload.id) return s;
        const occ = action.payload.updates.occupied ?? 0;
        const updated = new Shelter({
          ...action.payload.updates,
          id: s.id,
          initialOccupied: occ,
          initialFoodAvailable: action.payload.updates.foodAvailable,
        });
        return updated.toJSON();
      });
      return {
        ...base,
        shelters,
        activityLog: prependActivity(
          base.activityLog,
          makeActivity(
            'shelter_edit',
            `Updated shelter ${action.payload.updates.name} (${action.payload.id})${
              hadAllocations ? ' and reset allocations for consistency.' : '.'
            }`,
          ),
        ),
      };
    }

    case 'DELETE_SHELTER': {
      const target = state.shelters.find((s) => s.id === action.payload);
      const hadAllocations = state.allocations.length > 0;
      const base = hadAllocations ? resetAllAllocationsState(state) : state;
      return {
        ...base,
        shelters: base.shelters.filter((s) => s.id !== action.payload),
        activityLog: prependActivity(
          base.activityLog,
          makeActivity(
            'shelter_delete',
            `Removed shelter ${target ? `${target.name} (${target.id})` : action.payload}${
              hadAllocations ? ' and reset allocations.' : '.'
            }`,
          ),
        ),
      };
    }

    case 'RUN_ALLOCATION': {
      const engine = new AllocationEngine();
      const familyObjs = state.families.map(Family.fromJSON);
      const shelterObjs = state.shelters.map(Shelter.fromJSON);
      const runResult = engine.allocate(familyObjs, shelterObjs);

      if (runResult.allocations.length === 0) {
        return state;
      }

      const existingTrace = deserializeTrace(state.trace);
      const mergedTrace = [...existingTrace, ...runResult.trace];
      const mergedAllocations = [
        ...state.allocations,
        ...runResult.allocations.map((a) => a.toJSON()),
      ];
      const allocatedNow = runResult.allocations.filter((a) => a.status === 'Allocated').length;
      const unallocatedNow = runResult.allocations.length - allocatedNow;

      return {
        ...state,
        families: runResult.families.map((f) => f.toJSON()),
        shelters: runResult.shelters.map((s) => s.toJSON()),
        allocations: mergedAllocations,
        trace: serializeTrace(mergedTrace),
        activityLog: prependActivity(
          state.activityLog,
          makeActivity(
            'allocation_run',
            `Allocation run completed: ${allocatedNow} allocated, ${unallocatedNow} unallocated.`,
          ),
        ),
      };
    }

    case 'RESET_ALLOCATIONS':
      return resetAllAllocationsState(
        state,
        makeActivity('allocation_reset', 'Reset all family allocations and restored shelter capacities.'),
      );

    case 'LOAD_SAMPLE_DATA':
      return {
        version: 1,
        families: createSampleFamilies().map((f) => f.toJSON()),
        shelters: createSampleShelters().map((s) => s.toJSON()),
        allocations: [],
        trace: [],
        activityLog: prependActivity(
          state.activityLog,
          makeActivity('sample_loaded', 'Restored sample dataset (3 families, 5 shelters).'),
        ),
      };

    case 'CLEAR_ALL_DATA':
      return {
        version: 1,
        families: [],
        shelters: [],
        allocations: [],
        trace: [],
        activityLog: prependActivity(
          state.activityLog,
          makeActivity('data_cleared', 'Cleared all families, shelters, and allocation records.'),
        ),
      };
  }
}
