import { Allocation } from '../domain/Allocation';
import type { AllocationTraceEntry } from '../domain/AllocationEngine';
import { Family } from '../domain/Family';
import { createSampleFamilies, createSampleShelters } from '../domain/sampleData';
import { Shelter } from '../domain/Shelter';
import type { ActivityLogItem, PersistedStoreState, SerializedTraceEntry } from './types';

export const STORAGE_KEY = 'disaster_shelter_optimizer_state_v1';

export function serializeTrace(trace: AllocationTraceEntry[]): SerializedTraceEntry[] {
  return trace.map((entry) => ({
    family: entry.family.toJSON(),
    evaluatedShelters: entry.evaluatedShelters.map((item) => ({
      shelter: item.shelter.toJSON(),
      passedCapacity: item.passedCapacity,
      passedFood: item.passedFood,
      passedMedical: item.passedMedical,
      suitable: item.suitable,
    })),
    chosenShelter: entry.chosenShelter ? entry.chosenShelter.toJSON() : null,
    allocation: entry.allocation.toJSON(),
    sheltersAfter: entry.sheltersAfter.map((s) => s.toJSON()),
  }));
}

export function deserializeTrace(serialized: SerializedTraceEntry[]): AllocationTraceEntry[] {
  return serialized.map((entry) => ({
    family: Family.fromJSON(entry.family),
    evaluatedShelters: entry.evaluatedShelters.map((item) => ({
      shelter: Shelter.fromJSON(item.shelter),
      passedCapacity: item.passedCapacity,
      passedFood: item.passedFood,
      passedMedical: item.passedMedical,
      suitable: item.suitable,
    })),
    chosenShelter: entry.chosenShelter ? Shelter.fromJSON(entry.chosenShelter) : null,
    allocation: Allocation.fromJSON(entry.allocation),
    sheltersAfter: entry.sheltersAfter.map((s) => Shelter.fromJSON(s)),
  }));
}

export function createInitialActivity(): ActivityLogItem {
  return {
    id: `act-${Date.now()}`,
    type: 'sample_loaded',
    message: 'Initialized with 3 sample families and 5 emergency shelters.',
    timestamp: new Date().toISOString(),
  };
}

export function createDefaultPersistedState(): PersistedStoreState {
  return {
    version: 1,
    families: createSampleFamilies().map((f) => f.toJSON()),
    shelters: createSampleShelters().map((s) => s.toJSON()),
    allocations: [],
    trace: [],
    activityLog: [createInitialActivity()],
  };
}

export function loadPersistedState(): PersistedStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultPersistedState();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedStoreState>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.families) ||
      !Array.isArray(parsed.shelters) ||
      !Array.isArray(parsed.allocations) ||
      !Array.isArray(parsed.trace) ||
      !Array.isArray(parsed.activityLog)
    ) {
      return createDefaultPersistedState();
    }
    // Validate domain objects reconstruct without errors
    parsed.families.forEach((f) => Family.fromJSON(f));
    parsed.shelters.forEach((s) => Shelter.fromJSON(s));
    parsed.allocations.forEach((a) => Allocation.fromJSON(a));

    return {
      version: 1,
      families: parsed.families,
      shelters: parsed.shelters,
      allocations: parsed.allocations,
      trace: parsed.trace,
      activityLog: parsed.activityLog,
    };
  } catch {
    return createDefaultPersistedState();
  }
}

export function savePersistedState(state: PersistedStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
