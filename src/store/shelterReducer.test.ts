import { describe, expect, it } from 'vitest';
import { shelterReducer } from './shelterReducer';
import { createDefaultPersistedState } from './storage';

describe('shelterReducer persistence & state consistency', () => {
  it('initializes with 3 sample families and 5 sample shelters', () => {
    const state = createDefaultPersistedState();
    expect(state.families).toHaveLength(3);
    expect(state.shelters).toHaveLength(5);
    expect(state.allocations).toHaveLength(0);
  });

  it('runs allocation and resets allocations cleanly', () => {
    const initial = createDefaultPersistedState();
    const afterRun = shelterReducer(initial, { type: 'RUN_ALLOCATION' });
    expect(afterRun.allocations).toHaveLength(3);
    expect(afterRun.trace).toHaveLength(3);
    const mayuri = afterRun.shelters.find((s) => s.name === 'Mayuri');
    expect(mayuri?.occupied).toBe(9);

    const afterReset = shelterReducer(afterRun, { type: 'RESET_ALLOCATIONS' });
    expect(afterReset.allocations).toHaveLength(0);
    expect(afterReset.trace).toHaveLength(0);
    expect(afterReset.shelters.find((s) => s.name === 'Mayuri')?.occupied).toBe(0);
    expect(afterReset.families.every((f) => f.status === 'Pending')).toBe(true);
  });
});
