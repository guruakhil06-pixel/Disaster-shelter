export type AllocationStatus = 'Allocated' | 'Unallocated';

export interface AllocationProps {
  familyId: string;
  familyName: string;
  shelterId: string | null;
  shelterName: string | null;
  members: number;
  medicalRequired: boolean;
  distanceKm: number | null;
  timestamp: string;
  status: AllocationStatus;
  reason: string;
}

export class Allocation {
  public readonly familyId: string;
  public readonly familyName: string;
  public readonly shelterId: string | null;
  public readonly shelterName: string | null;
  public readonly members: number;
  public readonly medicalRequired: boolean;
  public readonly distanceKm: number | null;
  public readonly timestamp: string;
  public readonly status: AllocationStatus;
  public readonly reason: string;

  constructor(props: AllocationProps) {
    this.familyId = props.familyId;
    this.familyName = props.familyName;
    this.shelterId = props.shelterId;
    this.shelterName = props.shelterName;
    this.members = props.members;
    this.medicalRequired = props.medicalRequired;
    this.distanceKm = props.distanceKm;
    this.timestamp = props.timestamp;
    this.status = props.status;
    this.reason = props.reason;
  }

  public toJSON(): AllocationProps {
    return {
      familyId: this.familyId,
      familyName: this.familyName,
      shelterId: this.shelterId,
      shelterName: this.shelterName,
      members: this.members,
      medicalRequired: this.medicalRequired,
      distanceKm: this.distanceKm,
      timestamp: this.timestamp,
      status: this.status,
      reason: this.reason,
    };
  }

  public static fromJSON(data: AllocationProps): Allocation {
    return new Allocation(data);
  }
}
