import type { AllocationProps } from '../domain/Allocation';
import type { FamilyProps } from '../domain/Family';
import type { ShelterProps } from '../domain/Shelter';

export type ActivityType =
  | 'family_add'
  | 'family_edit'
  | 'family_delete'
  | 'shelter_add'
  | 'shelter_edit'
  | 'shelter_delete'
  | 'allocation_run'
  | 'allocation_reset'
  | 'sample_loaded'
  | 'data_cleared';

export interface ActivityLogItem {
  id: string;
  type: ActivityType;
  message: string;
  timestamp: string;
}

export interface SerializedEvaluatedShelter {
  shelter: ShelterProps;
  passedCapacity: boolean;
  passedFood: boolean;
  passedMedical: boolean;
  suitable: boolean;
}

export interface SerializedTraceEntry {
  family: FamilyProps;
  evaluatedShelters: SerializedEvaluatedShelter[];
  chosenShelter: ShelterProps | null;
  allocation: AllocationProps;
  sheltersAfter: ShelterProps[];
}

export interface PersistedStoreState {
  version: 1;
  families: FamilyProps[];
  shelters: ShelterProps[];
  allocations: AllocationProps[];
  trace: SerializedTraceEntry[];
  activityLog: ActivityLogItem[];
}

export interface DashboardStats {
  totalFamilies: number;
  totalShelters: number;
  allocatedFamilies: number;
  unallocatedFamilies: number;
  pendingFamilies: number;
  totalCapacity: number;
  totalOccupied: number;
  remainingCapacity: number;
  totalFoodAvailable: number;
  utilizationPercent: number;
}
