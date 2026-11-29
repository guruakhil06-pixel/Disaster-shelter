import { describe, expect, it } from 'vitest';
import { shelterReducer } from './shelterReducer';
import { createDefaultPersistedState } from './storage';

describe('Full End-to-End Demo Flow (Section 12)', () => {
  it('completes initial state -> CRUD -> sample restore -> allocation -> reset', () => {
    // 1. Initial sample state: 3 families, 5 shelters, 0 allocated, total capacity 39
    let state = createDefaultPersistedState();
    expect(state.families).toHaveLength(3);
    expect(state.shelters).toHaveLength(5);
    expect(state.allocations).toHaveLength(0);
    expect(state.shelters.reduce((sum, s) => sum + s.totalCapacity, 0)).toBe(39);

    // 2. Add, edit, delete test family & shelter, then restore sample data
    state = shelterReducer(state, {
      type: 'ADD_FAMILY',
      payload: { id: 'F4', name: 'TestFamily', members: 2, medicalRequired: false },
    });
    state = shelterReducer(state, {
      type: 'UPDATE_FAMILY',
      payload: { id: 'F4', updates: { name: 'EditedFamily', members: 3, medicalRequired: true } },
    });
    expect(state.families.find((f) => f.id === 'F4')?.name).toBe('EditedFamily');
    state = shelterReducer(state, { type: 'DELETE_FAMILY', payload: 'F4' });
    state = shelterReducer(state, { type: 'LOAD_SAMPLE_DATA' });
    expect(state.families).toHaveLength(3);
    expect(state.shelters).toHaveLength(5);

    // 3 & 4. Run allocation -> Raju->Mayuri, Rao->AIIMS, Chari->Mayuri
    state = shelterReducer(state, { type: 'RUN_ALLOCATION' });
    const byFamily = Object.fromEntries(
      state.allocations.map((a) => [a.familyName, a.shelterName]),
    );
    expect(byFamily).toEqual({
      Raju: 'Mayuri',
      Rao: 'AIIMS',
      Chari: 'Mayuri',
    });

    const remainingByName = Object.fromEntries(
      state.shelters.map((s) => [s.name, s.totalCapacity - (s.occupied ?? 0)]),
    );
    expect(remainingByName).toEqual({
      Mayuri: 1,
      SV: 6,
      Sr: 8,
      AIIMS: 6,
      IIT: 3,
    });

    // 5. Reset returns to initial state
    state = shelterReducer(state, { type: 'RESET_ALLOCATIONS' });
    expect(state.allocations).toHaveLength(0);
    expect(state.shelters.every((s) => s.occupied === 0)).toBe(true);
    expect(state.families.every((f) => f.status === 'Pending')).toBe(true);
  });
});
