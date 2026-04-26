import type { WorkoutPlan, WorkoutStep } from './workoutSchema';

/**
 * Returns the step shown in the pre-workout countdown overlay's
 * "First Up" line. During the pre-workout countdown, `currentStepIndex`
 * is already the upcoming first step (0 by default), so this is a
 * direct lookup — NOT `currentStepIndex + 1` (which would skip to the
 * second exercise; see regression covered by countdownStep.test.ts).
 */
export function selectCountdownFirstUpStep(
  plan: WorkoutPlan | null | undefined,
  currentStepIndex: number,
): WorkoutStep | null {
  if (!plan) return null;
  return plan.steps[currentStepIndex] ?? null;
}
