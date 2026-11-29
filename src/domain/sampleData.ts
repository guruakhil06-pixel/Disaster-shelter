import { Family } from './Family';
import { Shelter } from './Shelter';

export function createSampleFamilies(): Family[] {
  return [
    new Family({ id: 'F1', name: 'Raju', members: 5, medicalRequired: true }),
    new Family({ id: 'F2', name: 'Rao', members: 6, medicalRequired: false }),
    new Family({ id: 'F3', name: 'Chari', members: 4, medicalRequired: true }),
  ];
}

export function createSampleShelters(): Shelter[] {
  return [
    new Shelter({
      id: 'S1',
      name: 'Mayuri',
      totalCapacity: 10,
      occupied: 0,
      distanceKm: 3,
      foodAvailable: 25,
      hasMedical: true,
    }),
    new Shelter({
      id: 'S2',
      name: 'SV',
      totalCapacity: 6,
      occupied: 0,
      distanceKm: 2,
      foodAvailable: 15,
      hasMedical: false,
    }),
    new Shelter({
      id: 'S3',
      name: 'Sr',
      totalCapacity: 8,
      occupied: 0,
      distanceKm: 5,
      foodAvailable: 10,
      hasMedical: true,
    }),
    new Shelter({
      id: 'S4',
      name: 'AIIMS',
      totalCapacity: 12,
      occupied: 0,
      distanceKm: 1,
      foodAvailable: 24,
      hasMedical: false,
    }),
    new Shelter({
      id: 'S5',
      name: 'IIT',
      totalCapacity: 3,
      occupied: 0,
      distanceKm: 2,
      foodAvailable: 9,
      hasMedical: true,
    }),
  ];
}
