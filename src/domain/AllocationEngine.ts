import { Allocation } from './Allocation';
import { Family, FOOD_PER_MEMBER } from './Family';
import { Shelter } from './Shelter';

export interface EvaluatedShelterTrace {
  shelter: Shelter;
  passedCapacity: boolean;
  passedFood: boolean;
  passedMedical: boolean;
  suitable: boolean;
}

export interface AllocationTraceEntry {
  family: Family;
  evaluatedShelters: EvaluatedShelterTrace[];
  chosenShelter: Shelter | null;
  allocation: Allocation;
  sheltersAfter: Shelter[];
}

export interface AllocationRunResult {
  families: Family[];
  shelters: Shelter[];
  allocations: Allocation[];
  trace: AllocationTraceEntry[];
}

export interface AllocationOptions {
  retryUnallocated?: boolean;
  timestamp?: string;
}

/**
 * Greedy Nearest-Suitable-Shelter Allocation (bipartite model).
 * Evaluates families in registration order and assigns each eligible family
 * to the nearest shelter satisfying capacity, food, and medical constraints.
 */
export class AllocationEngine {
  public *allocateSteps(
    families: Family[],
    shelters: Shelter[],
    options: AllocationOptions = {},
  ): Generator<AllocationTraceEntry, AllocationRunResult, void> {
    const workingFamilies = families.map((f) => f.clone());
    const workingShelters = shelters.map((s) => s.clone());
    const allocations: Allocation[] = [];
    const trace: AllocationTraceEntry[] = [];
    const retryUnallocated = options.retryUnallocated ?? false;
    const timestamp = options.timestamp ?? new Date().toISOString();

    for (const family of workingFamilies) {
      if (family.status === 'Allocated') {
        continue;
      }
      if (family.status === 'Unallocated' && !retryUnallocated) {
        continue;
      }

      const evaluatedShelters: EvaluatedShelterTrace[] = [];
      const suitableShelters: Shelter[] = [];

      for (const shelter of workingShelters) {
        const check = shelter.evaluateFamily(family);
        evaluatedShelters.push({
          shelter: shelter.clone(),
          passedCapacity: check.passedCapacity,
          passedFood: check.passedFood,
          passedMedical: check.passedMedical,
          suitable: check.suitable,
        });
        if (check.suitable) {
          suitableShelters.push(shelter);
        }
      }

      let chosenShelter: Shelter | null = null;
      for (const candidate of suitableShelters) {
        if (chosenShelter === null || candidate.distanceKm < chosenShelter.distanceKm) {
          chosenShelter = candidate;
        }
      }

      let allocation: Allocation;
      if (chosenShelter !== null) {
        chosenShelter.assign(family);
        family.markAllocated(chosenShelter.id);
        allocation = new Allocation({
          familyId: family.id,
          familyName: family.name,
          shelterId: chosenShelter.id,
          shelterName: chosenShelter.name,
          members: family.members,
          medicalRequired: family.medicalRequired,
          distanceKm: chosenShelter.distanceKm,
          timestamp,
          status: 'Allocated',
          reason: `Nearest suitable shelter (${chosenShelter.distanceKm} km) among ${suitableShelters.length} eligible shelter${suitableShelters.length === 1 ? '' : 's'}.`,
        });
      } else {
        family.markUnallocated();
        allocation = new Allocation({
          familyId: family.id,
          familyName: family.name,
          shelterId: null,
          shelterName: null,
          members: family.members,
          medicalRequired: family.medicalRequired,
          distanceKm: null,
          timestamp,
          status: 'Unallocated',
          reason: this.buildUnallocatedReason(family, evaluatedShelters),
        });
      }

      allocations.push(allocation);
      const entry: AllocationTraceEntry = {
        family: family.clone(),
        evaluatedShelters,
        chosenShelter: chosenShelter ? chosenShelter.clone() : null,
        allocation,
        sheltersAfter: workingShelters.map((s) => s.clone()),
      };
      trace.push(entry);
      yield entry;
    }

    return {
      families: workingFamilies,
      shelters: workingShelters,
      allocations,
      trace,
    };
  }

  public allocate(
    families: Family[],
    shelters: Shelter[],
    options: AllocationOptions = {},
  ): AllocationRunResult {
    const generator = this.allocateSteps(families, shelters, options);
    let next = generator.next();
    while (!next.done) {
      next = generator.next();
    }
    return next.value;
  }

  private buildUnallocatedReason(
    family: Family,
    evaluated: EvaluatedShelterTrace[],
  ): string {
    if (evaluated.length === 0) {
      return 'No shelters registered in the system.';
    }

    const failedReasons: string[] = [];
    const anyCapacity = evaluated.some((e) => e.passedCapacity);
    const anyFood = evaluated.some((e) => e.passedFood);
    const anyMedical = evaluated.some((e) => e.passedMedical);

    if (!anyCapacity) {
      failedReasons.push(`capacity (${family.members} members)`);
    }
    if (!anyFood) {
      failedReasons.push(`food (${family.members * FOOD_PER_MEMBER} units)`);
    }
    if (family.medicalRequired && !anyMedical) {
      failedReasons.push('medical support');
    }

    if (failedReasons.length > 0) {
      return `No shelter with enough ${failedReasons.join(' and ')}.`;
    }

    return 'No single shelter satisfied capacity, food, and medical support simultaneously.';
  }
}
