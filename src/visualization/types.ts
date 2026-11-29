import type { AllocationTraceEntry, EvaluatedShelterTrace } from '../domain/AllocationEngine';

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

export const SPEED_DELAY_MS: Record<AnimationSpeed, number> = {
  slow: 1600,
  normal: 950,
  fast: 450,
};

export type StepPhase = 'focus' | 'evaluate' | 'connect';

export interface PlaybackFrame {
  stepIndex: number;
  phase: StepPhase;
  entry: AllocationTraceEntry;
}

export function getUnsuitableReasonLabel(ev: EvaluatedShelterTrace): string {
  const reasons: string[] = [];
  if (!ev.passedCapacity) reasons.push('Low cap');
  if (!ev.passedFood) reasons.push('Low food');
  if (!ev.passedMedical) reasons.push('No medical');
  return reasons.join(' · ') || 'Unsuitable';
}

export function buildFrameLogMessage(frame: PlaybackFrame): string {
  const { entry, phase } = frame;
  const f = entry.family;
  if (phase === 'focus') {
    return `Processing ${f.name} (${f.id}): ${f.members} members, ${
      f.medicalRequired ? 'medical required' : 'no medical need'
    }...`;
  }
  if (phase === 'evaluate') {
    const suitableNames = entry.evaluatedShelters
      .filter((e) => e.suitable)
      .map((e) => `${e.shelter.name} (${e.shelter.distanceKm} km)`);
    return suitableNames.length > 0
      ? `Suitable shelters for ${f.name}: ${suitableNames.join(', ')}.`
      : `No suitable shelters found for ${f.name}.`;
  }
  if (entry.chosenShelter) {
    return `Nearest suitable for ${f.name}: ${entry.chosenShelter.name} (${entry.chosenShelter.distanceKm} km) — Allocated!`;
  }
  return `${f.name} marked Unallocated (${entry.allocation.reason}).`;
}
