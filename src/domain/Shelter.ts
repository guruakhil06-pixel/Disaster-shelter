import { Family } from './Family';

export interface ShelterProps {
  id: string;
  name: string;
  totalCapacity: number;
  occupied?: number;
  initialOccupied?: number;
  distanceKm: number;
  foodAvailable: number;
  initialFoodAvailable?: number;
  hasMedical: boolean;
}

export interface ShelterCheckResult {
  passedCapacity: boolean;
  passedFood: boolean;
  passedMedical: boolean;
  suitable: boolean;
}

export class Shelter {
  public readonly id: string;
  public name: string;
  public totalCapacity: number;
  public occupied: number;
  public initialOccupied: number;
  public distanceKm: number;
  public foodAvailable: number;
  public initialFoodAvailable: number;
  public hasMedical: boolean;

  constructor(props: ShelterProps) {
    if (!props.id.trim()) {
      throw new Error('Shelter ID cannot be empty.');
    }
    if (!props.name.trim()) {
      throw new Error('Shelter name cannot be empty.');
    }
    if (!Number.isInteger(props.totalCapacity) || props.totalCapacity <= 0) {
      throw new Error('Shelter total capacity must be a positive integer.');
    }
    const occupied = props.occupied ?? 0;
    if (!Number.isInteger(occupied) || occupied < 0 || occupied > props.totalCapacity) {
      throw new Error('Occupied count must be between 0 and total capacity.');
    }
    if (typeof props.distanceKm !== 'number' || Number.isNaN(props.distanceKm) || props.distanceKm < 0) {
      throw new Error('Distance must be a non-negative number.');
    }
    if (!Number.isInteger(props.foodAvailable) || props.foodAvailable < 0) {
      throw new Error('Food available must be a non-negative integer.');
    }

    this.id = props.id.trim();
    this.name = props.name.trim();
    this.totalCapacity = props.totalCapacity;
    this.occupied = occupied;
    this.initialOccupied = props.initialOccupied ?? occupied;
    this.distanceKm = props.distanceKm;
    this.foodAvailable = props.foodAvailable;
    this.initialFoodAvailable = props.initialFoodAvailable ?? props.foodAvailable;
    this.hasMedical = props.hasMedical;
  }

  public remainingCapacity(): number {
    return this.totalCapacity - this.occupied;
  }

  public evaluateFamily(family: Family): ShelterCheckResult {
    const need = family.getResourceNeed();
    const passedCapacity = this.remainingCapacity() >= family.members;
    const passedFood = this.foodAvailable >= need.foodUnitsRequired;
    const passedMedical = !need.medicalRequired || this.hasMedical;
    return {
      passedCapacity,
      passedFood,
      passedMedical,
      suitable: passedCapacity && passedFood && passedMedical,
    };
  }

  public canAccommodate(family: Family): boolean {
    return this.evaluateFamily(family).suitable;
  }

  public assign(family: Family): void {
    const check = this.evaluateFamily(family);
    if (!check.suitable) {
      throw new Error(`Shelter ${this.name} cannot accommodate family ${family.name}.`);
    }
    const need = family.getResourceNeed();
    this.occupied += family.members;
    this.foodAvailable -= need.foodUnitsRequired;
  }

  public reset(): void {
    this.occupied = this.initialOccupied;
    this.foodAvailable = this.initialFoodAvailable;
  }

  public clone(): Shelter {
    return new Shelter(this.toJSON());
  }

  public toJSON(): ShelterProps {
    return {
      id: this.id,
      name: this.name,
      totalCapacity: this.totalCapacity,
      occupied: this.occupied,
      initialOccupied: this.initialOccupied,
      distanceKm: this.distanceKm,
      foodAvailable: this.foodAvailable,
      initialFoodAvailable: this.initialFoodAvailable,
      hasMedical: this.hasMedical,
    };
  }

  public static fromJSON(data: ShelterProps): Shelter {
    return new Shelter(data);
  }
}
