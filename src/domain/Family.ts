export const FOOD_PER_MEMBER = 1;

export type FamilyStatus = 'Pending' | 'Allocated' | 'Unallocated';

export interface ResourceNeed {
  foodUnitsRequired: number;
  medicalRequired: boolean;
}

export interface FamilyProps {
  id: string;
  name: string;
  members: number;
  medicalRequired: boolean;
  status?: FamilyStatus;
  allocatedShelterId?: string;
}

export class Family {
  public readonly id: string;
  public name: string;
  public members: number;
  public medicalRequired: boolean;
  public status: FamilyStatus;
  public allocatedShelterId?: string;

  constructor(props: FamilyProps) {
    if (!props.id.trim()) {
      throw new Error('Family ID cannot be empty.');
    }
    if (!props.name.trim()) {
      throw new Error('Family name cannot be empty.');
    }
    if (!Number.isInteger(props.members) || props.members <= 0) {
      throw new Error('Family members must be a positive integer.');
    }

    this.id = props.id.trim();
    this.name = props.name.trim();
    this.members = props.members;
    this.medicalRequired = props.medicalRequired;
    this.status = props.status ?? 'Pending';
    this.allocatedShelterId = props.allocatedShelterId;
  }

  public getResourceNeed(): ResourceNeed {
    return {
      foodUnitsRequired: this.members * FOOD_PER_MEMBER,
      medicalRequired: this.medicalRequired,
    };
  }

  public markAllocated(shelterId: string): void {
    this.status = 'Allocated';
    this.allocatedShelterId = shelterId;
  }

  public markUnallocated(): void {
    this.status = 'Unallocated';
    this.allocatedShelterId = undefined;
  }

  public resetStatus(): void {
    this.status = 'Pending';
    this.allocatedShelterId = undefined;
  }

  public clone(): Family {
    return new Family(this.toJSON());
  }

  public toJSON(): FamilyProps {
    return {
      id: this.id,
      name: this.name,
      members: this.members,
      medicalRequired: this.medicalRequired,
      status: this.status,
      allocatedShelterId: this.allocatedShelterId,
    };
  }

  public static fromJSON(data: FamilyProps): Family {
    return new Family(data);
  }
}
