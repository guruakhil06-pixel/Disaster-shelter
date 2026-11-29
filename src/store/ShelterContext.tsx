import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { Allocation } from '../domain/Allocation';
import type { AllocationTraceEntry } from '../domain/AllocationEngine';
import { Family, type FamilyProps } from '../domain/Family';
import { Shelter, type ShelterProps } from '../domain/Shelter';
import { createInitialState, shelterReducer } from './shelterReducer';
import { deserializeTrace, savePersistedState } from './storage';
import type { ActivityLogItem, DashboardStats } from './types';

interface ShelterContextValue {
  families: Family[];
  shelters: Shelter[];
  allocations: Allocation[];
  trace: AllocationTraceEntry[];
  activityLog: ActivityLogItem[];
  stats: DashboardStats;
  addFamily: (props: FamilyProps) => void;
  updateFamily: (id: string, updates: Omit<FamilyProps, 'id'>) => void;
  deleteFamily: (id: string) => void;
  addShelter: (props: ShelterProps) => void;
  updateShelter: (id: string, updates: Omit<ShelterProps, 'id'>) => void;
  deleteShelter: (id: string) => void;
  runAllocation: () => { processed: number; allocated: number; unallocated: number };
  resetAllocations: () => void;
  loadSampleData: () => void;
  clearAllData: () => void;
}

const ShelterContext = createContext<ShelterContextValue | null>(null);

export function ShelterProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(shelterReducer, undefined, createInitialState);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const families = useMemo(() => state.families.map(Family.fromJSON), [state.families]);
  const shelters = useMemo(() => state.shelters.map(Shelter.fromJSON), [state.shelters]);
  const allocations = useMemo(() => state.allocations.map(Allocation.fromJSON), [state.allocations]);
  const trace = useMemo(() => deserializeTrace(state.trace), [state.trace]);

  const stats = useMemo<DashboardStats>(() => {
    const allocatedFamilies = families.filter((f) => f.status === 'Allocated').length;
    const unallocatedFamilies = families.filter((f) => f.status === 'Unallocated').length;
    const pendingFamilies = families.filter((f) => f.status === 'Pending').length;
    const totalCapacity = shelters.reduce((sum, s) => sum + s.totalCapacity, 0);
    const totalOccupied = shelters.reduce((sum, s) => sum + s.occupied, 0);
    const remainingCapacity = shelters.reduce((sum, s) => sum + s.remainingCapacity(), 0);
    const totalFoodAvailable = shelters.reduce((sum, s) => sum + s.foodAvailable, 0);
    const utilizationPercent =
      totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

    return {
      totalFamilies: families.length,
      totalShelters: shelters.length,
      allocatedFamilies,
      unallocatedFamilies,
      pendingFamilies,
      totalCapacity,
      totalOccupied,
      remainingCapacity,
      totalFoodAvailable,
      utilizationPercent,
    };
  }, [families, shelters]);

  const value: ShelterContextValue = {
    families,
    shelters,
    allocations,
    trace,
    activityLog: state.activityLog,
    stats,
    addFamily: (payload) => dispatch({ type: 'ADD_FAMILY', payload }),
    updateFamily: (id, updates) => dispatch({ type: 'UPDATE_FAMILY', payload: { id, updates } }),
    deleteFamily: (id) => dispatch({ type: 'DELETE_FAMILY', payload: id }),
    addShelter: (payload) => dispatch({ type: 'ADD_SHELTER', payload }),
    updateShelter: (id, updates) => dispatch({ type: 'UPDATE_SHELTER', payload: { id, updates } }),
    deleteShelter: (id) => dispatch({ type: 'DELETE_SHELTER', payload: id }),
    runAllocation: () => {
      const pending = families.filter((f) => f.status === 'Pending');
      const nextState = shelterReducer(state, { type: 'RUN_ALLOCATION' });
      const added = nextState.allocations.slice(state.allocations.length);
      dispatch({ type: 'RUN_ALLOCATION' });
      const allocated = added.filter((a) => a.status === 'Allocated').length;
      return {
        processed: pending.length,
        allocated,
        unallocated: added.length - allocated,
      };
    },
    resetAllocations: () => dispatch({ type: 'RESET_ALLOCATIONS' }),
    loadSampleData: () => dispatch({ type: 'LOAD_SAMPLE_DATA' }),
    clearAllData: () => dispatch({ type: 'CLEAR_ALL_DATA' }),
  };

  return <ShelterContext.Provider value={value}>{children}</ShelterContext.Provider>;
}

export function useShelterStore(): ShelterContextValue {
  const ctx = useContext(ShelterContext);
  if (!ctx) {
    throw new Error('useShelterStore must be used within ShelterProvider');
  }
  return ctx;
}
