import { describe, expect, it } from 'vitest';
import { AllocationEngine } from './AllocationEngine';
import { Family } from './Family';
import { createSampleFamilies, createSampleShelters } from './sampleData';
import { Shelter } from './Shelter';

describe('AllocationEngine — Greedy Nearest-Suitable-Shelter Allocation', () => {
  it('computes the exact expected allocation and remaining capacities on sample data', () => {
    const engine = new AllocationEngine();
    const families = createSampleFamilies();
    const shelters = createSampleShelters();

    const result = engine.allocate(families, shelters, {
      timestamp: '2026-01-01T00:00:00.000Z',
    });

    expect(result.allocations).toHaveLength(3);
    expect(result.allocations[0]).toMatchObject({
      familyId: 'F1',
      familyName: 'Raju',
      shelterName: 'Mayuri',
      distanceKm: 3,
      status: 'Allocated',
    });
    expect(result.allocations[1]).toMatchObject({
      familyId: 'F2',
      familyName: 'Rao',
      shelterName: 'AIIMS',
      distanceKm: 1,
      status: 'Allocated',
    });
    expect(result.allocations[2]).toMatchObject({
      familyId: 'F3',
      familyName: 'Chari',
      shelterName: 'Mayuri',
      distanceKm: 3,
      status: 'Allocated',
    });

    const remainingByName = Object.fromEntries(
      result.shelters.map((s) => [s.name, s.remainingCapacity()]),
    );
    expect(remainingByName).toEqual({
      Mayuri: 1,
      SV: 6,
      Sr: 8,
      AIIMS: 6,
      IIT: 3,
    });

    const foodByName = Object.fromEntries(
      result.shelters.map((s) => [s.name, s.foodAvailable]),
    );
    expect(foodByName).toEqual({
      Mayuri: 16,
      SV: 15,
      Sr: 10,
      AIIMS: 18,
      IIT: 9,
    });

    // Verify trace accuracy for Raju
    const rajuSuitable = result.trace[0].evaluatedShelters
      .filter((e) => e.suitable)
      .map((e) => e.shelter.name);
    expect(rajuSuitable).toEqual(['Mayuri', 'Sr']);
  });

  it('handles no suitable shelter when medical or food support is missing', () => {
    const engine = new AllocationEngine();
    const families = [new Family({ id: 'F10', name: 'Devi', members: 4, medicalRequired: true })];
    const shelters = [
      new Shelter({
        id: 'S10',
        name: 'NorthCamp',
        totalCapacity: 10,
        occupied: 0,
        distanceKm: 1,
        foodAvailable: 20,
        hasMedical: false,
      }),
    ];

    const result = engine.allocate(families, shelters);
    expect(result.families[0].status).toBe('Unallocated');
    expect(result.allocations[0].status).toBe('Unallocated');
    expect(result.allocations[0].shelterId).toBeNull();
    expect(result.allocations[0].reason.toLowerCase()).toContain('medical');
  });

  it('breaks distance ties by picking the shelter registered first', () => {
    const engine = new AllocationEngine();
    const families = [new Family({ id: 'F1', name: 'Kiran', members: 3, medicalRequired: false })];
    const shelters = [
      new Shelter({
        id: 'S1',
        name: 'Alpha',
        totalCapacity: 5,
        occupied: 0,
        distanceKm: 2,
        foodAvailable: 10,
        hasMedical: false,
      }),
      new Shelter({
        id: 'S2',
        name: 'Beta',
        totalCapacity: 5,
        occupied: 0,
        distanceKm: 2,
        foodAvailable: 10,
        hasMedical: true,
      }),
    ];

    const result = engine.allocate(families, shelters);
    expect(result.allocations[0].shelterName).toBe('Alpha');
  });

  it('marks a family Unallocated when members exceed every shelter capacity', () => {
    const engine = new AllocationEngine();
    const families = [new Family({ id: 'F99', name: 'LargeGroup', members: 25, medicalRequired: false })];
    const shelters = createSampleShelters();

    const result = engine.allocate(families, shelters);
    expect(result.families[0].status).toBe('Unallocated');
    expect(result.allocations[0].status).toBe('Unallocated');
    expect(result.allocations[0].reason.toLowerCase()).toContain('capacity');
  });

  it('does not double-allocate when allocation is run twice', () => {
    const engine = new AllocationEngine();
    const families = createSampleFamilies();
    const shelters = createSampleShelters();

    const firstRun = engine.allocate(families, shelters);
    const secondRun = engine.allocate(firstRun.families, firstRun.shelters);

    expect(secondRun.allocations).toHaveLength(0);
    expect(secondRun.trace).toHaveLength(0);
    const remainingByName = Object.fromEntries(
      secondRun.shelters.map((s) => [s.name, s.remainingCapacity()]),
    );
    expect(remainingByName).toEqual({
      Mayuri: 1,
      SV: 6,
      Sr: 8,
      AIIMS: 6,
      IIT: 3,
    });
  });

  it('exposes step-by-step generator trace matching allocate()', () => {
    const engine = new AllocationEngine();
    const steps = Array.from(
      engine.allocateSteps(createSampleFamilies(), createSampleShelters()),
    );
    expect(steps).toHaveLength(3);
    expect(steps.map((s) => s.chosenShelter?.name)).toEqual(['Mayuri', 'AIIMS', 'Mayuri']);
  });
});
