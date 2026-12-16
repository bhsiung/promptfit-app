import { describe, it, expect } from 'vitest';
import { resolveDisplayedReps } from './ExerciseInfoCard';

describe('resolveDisplayedReps', () => {
  it('returns current step reps when not resting', () => {
    expect(resolveDisplayedReps(false, 12, 'Squat', 15)).toBe(12);
    expect(resolveDisplayedReps(false, undefined, 'Squat', 15)).toBeUndefined();
  });

  it('returns nextStepReps during rest when nextStepName is present', () => {
    expect(resolveDisplayedReps(true, 10, 'Push-Up', 15)).toBe(15);
  });

  it('returns undefined during rest when nextStepName is missing or nextStepReps is undefined', () => {
    expect(resolveDisplayedReps(true, 10, undefined, 15)).toBeUndefined();
    expect(resolveDisplayedReps(true, 10, 'Plank', undefined)).toBeUndefined();
  });

  it('returns undefined when reps is 0', () => {
    expect(resolveDisplayedReps(false, 0, 'Push-Up', 10)).toBeUndefined();
    expect(resolveDisplayedReps(true, 10, 'Push-Up', 0)).toBeUndefined();
  });
});
