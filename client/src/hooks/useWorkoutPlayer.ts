/**
 * Workout Renderer — Playback Engine Hook
 * Manages workout step progression, countdown timer, and TTS announcements.
 *
 * Schema: all steps are timer-driven (duration_sec is required).
 * When a step has `reps`, the UI shows "X reps" as a goal alongside the countdown.
 * There is no `mode` field — everything is duration-based.
 *
 * Sets logic:
 *   Each WorkoutStep has a required `sets` field.
 *   When a set finishes, if there are remaining sets we restart the same step
 *   with a set_rest_sec pause, incrementing currentSet.
 *   Only after all sets are done do we advance to the next step.
 *
 * Unilateral logic:
 *   Before playback starts, unilateral steps are auto-expanded into two internal
 *   steps: one for 'left' and one for 'right'. Each half gets duration_sec / 2
 *   (and reps / 2 if applicable). The original step's rest_after_sec is only
 *   applied after the right (second) half; between left and right there is no
 *   rest. The original step's sets apply to each half independently.
 *
 * Countdown mode:
 *   Before the first step starts, status = 'countdown' with a 5-second timer.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { announceCountdown, announceCongrats, announceExercise, announceGetReady, announceRest, announceRestCountdown, announceProTip, announceDescDuringRest, announceEncouragingComplete, announceEncouragingRest, announceEncouragingPhrase, cancelSpeech, getClipDuration, shouldPlayRestCountdown, shouldPlayDescDuringRest, loadManifest, scheduleEncouragingCues, resolveAnnouncementDuration } from '@/lib/tts';
import type { WorkoutPlan, WorkoutStep } from '@/lib/workoutSchema';
import { getExercise } from '@/lib/exercises';
import { getActiveFrames } from '@/lib/imageAssets';
import { prefetchWorkoutAssets } from '@/lib/prefetch';
import type { VoiceMode } from '@/lib/voiceMode';
import { getHalfwayClip, getFinishClip, getRestClip, getCompleteClip } from '@/lib/voiceMode';

// ─── Internal step type (extends WorkoutStep with runtime-only side field) ───

export type ExerciseSide = 'left' | 'right';

export interface InternalStep extends WorkoutStep {
  /** Runtime-only: set by expandUnilateralSteps, not part of schema */
  _side?: ExerciseSide;
  /** Runtime-only: display name override (includes side suffix) */
  _displayName?: string;
}

// ─── Unilateral expansion ────────────────────────────────────────────────────

/**
 * Expand unilateral steps into interleaved left/right pairs, one pair per set.
 *
 * For a step with sets=N, produces 2×N internal steps: L1,R1,L2,R2,...,LN,RN.
 * Each step has sets=1 so the player advances step-by-step without looping.
 *
 * Rest semantics:
 *   - Left  → rest_after_sec = set_rest_sec  (switching rest before flipping sides)
 *   - Right → rest_after_sec = rest_after_sec (between-pair rest, same for all including last)
 *
 * For sets=1 this is identical to the old behaviour (set_rest_sec is typically 0).
 */
export function expandUnilateralSteps(plan: WorkoutPlan): InternalStep[] {
  const result: InternalStep[] = [];

  for (const step of plan.steps) {
    const info = getExercise(step.exercise_id);
    const isUnilateral = info?.unilateral === true;

    if (!isUnilateral) {
      result.push(step as InternalStep);
      continue;
    }

    const baseName = step.label ?? info?.name ?? step.exercise_id.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const halfDurLeft = Math.ceil(step.duration_sec / 2);
    const halfDurRight = Math.floor(step.duration_sec / 2);
    const halfRepsLeft = step.reps !== undefined ? Math.ceil(step.reps / 2) : undefined;
    const halfRepsRight = step.reps !== undefined ? Math.floor(step.reps / 2) : undefined;

    for (let i = 0; i < step.sets; i++) {
      result.push({
        ...step,
        sets: 1,
        set_rest_sec: 0,
        duration_sec: halfDurLeft,
        reps: halfRepsLeft,
        rest_after_sec: step.set_rest_sec, // switching rest L→R
        _side: 'left',
        _displayName: baseName,
      });
      result.push({
        ...step,
        sets: 1,
        set_rest_sec: 0,
        duration_sec: halfDurRight,
        reps: halfRepsRight,
        rest_after_sec: step.rest_after_sec, // between-pair rest (and after-exercise for last pair)
        _side: 'right',
        _displayName: baseName,
      });
    }
  }

  return result;
}

// ─── Display name helper ─────────────────────────────────────────────────────

/** Resolve a human-readable display name for a step */
function getStepDisplayName(step: InternalStep): string {
  if (step._displayName) return step._displayName;
  if (step.label) return step.label;
  const info = getExercise(step.exercise_id);
  if (info) return info.name;
  // Fallback: convert snake_case to Title Case
  return step.exercise_id
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Types ───────────────────────────────────────────────────────────────────

export type PlaybackStatus = 'idle' | 'countdown' | 'playing' | 'paused' | 'rest' | 'completed';

export interface PlayerState {
  status: PlaybackStatus;
  currentStepIndex: number;
  currentStep: InternalStep | null;
  timeRemaining: number; // seconds countdown
  totalTime: number;     // total seconds for current step/rest
  nextStepName: string | null; // name of the next exercise (for rest preview)
  nextStepExerciseId?: string; // exercise_id of the next step (from expanded internal steps)
  nextStepSide?: ExerciseSide; // side of next exercise if it's unilateral
  nextStepReps?: number; // rep count of the next step (for rest preview)
  repCount: number;
  isLastThreeSeconds: boolean;
  frameIndex: number;    // 0..frameCount-1 for animation frame switching
  frameCount: number;    // total frames for current exercise (2 for most, 4 for some)
  currentSet: number;    // 1-based current set number
  totalSets: number;     // total sets for current step
  side?: ExerciseSide;   // 'left' | 'right' for unilateral steps
  // Workout-level progress
  workoutElapsed: number;   // seconds elapsed since start
  workoutTotal: number;     // estimated total workout seconds
  // Countdown
  countdownRemaining: number; // 5..1 before workout starts
  // Pending navigation (for rest screens)
  pendingNextSet?: number;     // next set to load when rest finishes
  pendingNextIndex?: number;   // next step index to load when rest finishes
  // Pause origin — lets resume() restore the right phase.
  // 'rest' means: resume should re-enter rest with stashedRestRemaining seconds.
  // 'playing' means: resume should restart exercise countdown (legacy behavior).
  pausedFrom?: 'playing' | 'rest';
  stashedRestRemaining?: number; // rest seconds left when paused — only set when pausedFrom='rest'
}

// ─── Pure predicates for rest-screen controls ────────────────────────────────
// Extracted for unit testing (see useWorkoutPlayer.restControls.test.ts).

/**
 * Whether the player is conceptually "in rest" — true when actively resting OR
 * when paused mid-rest. Every callsite that mirrors a UI-derived `isResting`
 * flag (next button = skipRest, prev = redo just-finished, rest screen visual)
 * MUST use this predicate so paused-from-rest stays a coherent sub-state.
 */
export function isInRestPhase(
  status: PlaybackStatus,
  pausedFrom?: 'playing' | 'rest',
): boolean {
  return status === 'rest' || (status === 'paused' && pausedFrom === 'rest');
}

export interface PauseSnapshot {
  pausedFrom: 'playing' | 'rest';
  stashedRestRemaining?: number;
}

/**
 * Decide what to stash when the user presses pause.
 * Returns null when the current status doesn't support pausing.
 */
export function computePauseSnapshot(
  status: PlaybackStatus,
  timeRemaining: number,
): PauseSnapshot | null {
  if (status === 'rest') return { pausedFrom: 'rest', stashedRestRemaining: timeRemaining };
  if (status === 'playing') return { pausedFrom: 'playing' };
  return null;
}

/** Which status to flip to on resume, based on what we were paused from. */
export function computeResumeStatus(pausedFrom: 'playing' | 'rest'): PlaybackStatus {
  return pausedFrom === 'rest' ? 'rest' : 'playing';
}

export interface PrevTarget {
  stepIndex: number;
  setNumber: number;
  /** true when the user is intentionally rewinding past their current position
   *  (rest → redo just-finished move). Tells loadStep to allow backward elapsed. */
  resetElapsed: boolean;
}

/**
 * Decide where prev should go.
 *  - During rest (incl. paused-from-rest): restart the just-finished step + set + side
 *    (the "very last move"). Paused-from-rest counts because the user is still
 *    looking at the rest screen visually — pressing prev there should rewind the
 *    just-finished move, not the previous step.
 *  - During playing or paused-from-playing: standard rewind — set 1 of current
 *    step, or back a step.
 *  - At the very start (step 0, set 1, not in rest): null (nothing to rewind to).
 */
export function computePrevTarget(state: {
  status: PlaybackStatus;
  currentStepIndex: number;
  currentSet: number;
  pausedFrom?: 'playing' | 'rest';
}): PrevTarget | null {
  if (isInRestPhase(state.status, state.pausedFrom)) {
    return { stepIndex: state.currentStepIndex, setNumber: state.currentSet, resetElapsed: true };
  }
  const targetIndex = state.currentSet > 1
    ? state.currentStepIndex
    : Math.max(0, state.currentStepIndex - 1);
  if (targetIndex === state.currentStepIndex && state.currentSet === 1) return null;
  return { stepIndex: targetIndex, setNumber: 1, resetElapsed: false };
}

const FRAME_SWITCH_INTERVAL = 600; // ms between animation frames
export const START_COUNTDOWN_SEC = 5;

/**
 * Compute the timeline position (elapsed base) at the START of a given step/set.
 * This is the sum of all completed steps' durations (including their rests).
 *
 * Formula for each step before stepIndex:
 *   + step.duration_sec * step.sets
 *   + step.set_rest_sec * (step.sets - 1)   ← between-set rests
 *   + step.rest_after_sec                   ← rest after exercise (0 for last step)
 *
 * For the current step, add completed sets:
 *   + (setNumber - 1) * (step.duration_sec + step.set_rest_sec)
 */
export function computeElapsedBase(steps: InternalStep[], stepIndex: number, setNumber: number): number {
  const lastIndex = steps.length - 1;
  let base = 0;

  // Sum all steps before stepIndex
  for (let i = 0; i < stepIndex; i++) {
    const s = steps[i];
    base += s.duration_sec * s.sets;
    base += s.set_rest_sec * (s.sets - 1);
    // Add rest_after_sec unless this is the last step in the whole workout
    if (i < lastIndex) base += s.rest_after_sec;
  }

  // Add completed sets of the current step
  if (stepIndex < steps.length && setNumber > 1) {
    const s = steps[stepIndex];
    base += (setNumber - 1) * (s.duration_sec + s.set_rest_sec);
  }

  return base;
}

/** Estimate total workout duration in seconds (operates on expanded steps) */
export function estimateWorkoutTotal(steps: InternalStep[]): number {
  const lastIndex = steps.length - 1;
  return steps.reduce((acc, step, index) => {
    const stepTime = step.duration_sec;
    const restTime = step.sets > 1 ? step.set_rest_sec * (step.sets - 1) : 0;
    // Don't add rest_after_sec for the last step — workout ends immediately
    const restAfter = index < lastIndex ? step.rest_after_sec : 0;
    return acc + stepTime * step.sets + restTime + restAfter;
  }, 0);
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useWorkoutPlayer(plan: WorkoutPlan | null, voiceMode: VoiceMode = 'encouraging') {
  // Expand unilateral steps once when plan changes
  const expandedSteps = plan ? expandUnilateralSteps(plan) : [];
  const workoutTotal = estimateWorkoutTotal(expandedSteps);

  const [state, setState] = useState<PlayerState>({
    status: 'idle',
    currentStepIndex: 0,
    currentStep: null,
    timeRemaining: 0,
    totalTime: 0,
    nextStepName: null,
    nextStepExerciseId: undefined,
    nextStepSide: undefined,
    repCount: 0,
    isLastThreeSeconds: false,
    frameIndex: 0,
    frameCount: 2,
    currentSet: 1,
    totalSets: 1,
    side: undefined,
    workoutElapsed: 0,
    workoutTotal,
    countdownRemaining: START_COUNTDOWN_SEC,
  });

  // Sync workoutTotal into state when plan loads (useState ignores new initial values)
  useEffect(() => {
    setState((prev) => prev.workoutTotal === workoutTotal ? prev : { ...prev, workoutTotal });
  }, [workoutTotal]);

  // Single countdown timer ref
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Frame animation timer ref
  const frameTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Workout elapsed timer ref
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Track which countdown numbers have been announced
  const announcedRef = useRef<Set<string>>(new Set());
  // Keep expanded steps in ref to avoid stale closures
  const stepsRef = useRef<InternalStep[]>(expandedSteps);
  // Keep latest state in ref for synchronous reads (e.g. skipRest)
  const stateRef = useRef<PlayerState>(state);

  useEffect(() => {
    stepsRef.current = expandedSteps;
    if (expandedSteps.length > 0) prefetchWorkoutAssets(expandedSteps);
  }, [plan]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep voiceMode in ref for interval callbacks
  const voiceModeRef = useRef<VoiceMode>(voiceMode);
  useEffect(() => {
    voiceModeRef.current = voiceMode;
  }, [voiceMode]);

  // Keep stateRef in sync with state for synchronous reads
  useEffect(() => {
    stateRef.current = state;
  });

  const clearCountdown = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const clearFrameTimer = useCallback(() => {
    if (frameTimerRef.current) {
      clearInterval(frameTimerRef.current);
      frameTimerRef.current = null;
    }
  }, []);

  const clearElapsedTimer = useCallback(() => {
    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearCountdown();
    clearFrameTimer();
    // NOTE: clearElapsedTimer is NOT called here — elapsed time should keep running
    // through Next/Prev/Skip operations. Call clearElapsedTimer() explicitly on reset/complete.
  }, [clearCountdown, clearFrameTimer]);

  // Start frame animation independently of countdown.
  // Still images (frameCount <= 1) skip the timer entirely — no cycling needed.
  const startFrameAnimation = useCallback(() => {
    clearFrameTimer();
    if (stateRef.current.frameCount <= 1) return;
    frameTimerRef.current = setInterval(() => {
      setState(prev => ({ ...prev, frameIndex: (prev.frameIndex + 1) % prev.frameCount }));
    }, FRAME_SWITCH_INTERVAL);
  }, [clearFrameTimer]);

  // Start elapsed timer (increments workoutElapsed every second while playing or resting)
  // NOTE: elapsed does NOT count during countdown — it starts when the first exercise begins.
  // The timer increments from the current workoutElapsed value (which is set as a base
  // by loadStep/next/skipRest to reflect the timeline position).
  const startElapsedTimer = useCallback(() => {
    clearElapsedTimer();
    elapsedTimerRef.current = setInterval(() => {
      setState(prev => {
        // Count elapsed time during playing and rest only (not countdown, paused, or idle)
        if (prev.status !== 'playing' && prev.status !== 'rest') return prev;
        return { ...prev, workoutElapsed: prev.workoutElapsed + 1 };
      });
    }, 1000);
  }, [clearElapsedTimer]);

  // Start countdown for the current step
  const startCountdown = useCallback(() => {
    clearCountdown();
    countdownRef.current = setInterval(() => {
      setState(prev => {
        if (prev.status !== 'playing') return prev;

        const newTime = prev.timeRemaining - 1;
        const isLastThree = newTime <= 3 && newTime > 0;
        const mode = voiceModeRef.current;

        const totalDuration = prev.totalTime;
        const elapsed = totalDuration - newTime;

        if (mode === 'encouraging' && prev.currentStep) {
          // Schedule cues based on actual announcement duration (language-aware via manifest)
          const actualDuration = resolveAnnouncementDuration(
            prev.currentStep.exercise_id,
            totalDuration,
            prev.currentStep.reps,
            !!prev.side,
          );
          const cues = scheduleEncouragingCues(totalDuration, !!prev.side, actualDuration);

          // Pro tip — after announcement finishes
          if (
            !cues.skipProTip &&
            elapsed === cues.proTipAt &&
            !announcedRef.current.has('tip')
          ) {
            announcedRef.current.add('tip');
            announceProTip(prev.currentStep.exercise_id);
          }

          // Halfway encouragement
          if (
            !cues.skipHalfway &&
            elapsed === cues.halfwayAt &&
            !announcedRef.current.has('halfway')
          ) {
            announcedRef.current.add('halfway');
            announceEncouragingPhrase(getHalfwayClip());
          }

          // Finish encouragement (last 5s, before countdown)
          if (
            !cues.skipFinish &&
            newTime === cues.finishAt &&
            !announcedRef.current.has('finish')
          ) {
            announcedRef.current.add('finish');
            announceEncouragingPhrase(getFinishClip());
          }
        }
        // Default mode: NO pro tip, NO encouragement phrases

        // Announce 3, 2, 1
        if (isLastThree && !announcedRef.current.has(String(newTime))) {
          announcedRef.current.add(String(newTime));
          announceCountdown(newTime);
        }

        if (newTime <= 0) {
          return { ...prev, timeRemaining: 0, isLastThreeSeconds: false };
        }

        return { ...prev, timeRemaining: newTime, isLastThreeSeconds: isLastThree };
      });
    }, 1000);
  }, [clearCountdown]);

  // Start rest countdown between sets or exercises
  const startRestCountdown = useCallback((restSec: number, onDone: () => void, nextExerciseName?: string, nextExerciseId?: string, nextExerciseSide?: ExerciseSide, nextExerciseReps?: number) => {
    clearCountdown();
    let remaining = restSec;
    setState(prev => ({
      ...prev,
      status: 'rest',
      timeRemaining: remaining,
      totalTime: restSec,
      nextStepName: nextExerciseName ?? null,
      nextStepExerciseId: nextExerciseId,
      nextStepSide: nextExerciseSide,
      nextStepReps: nextExerciseReps,
    }));
    // Announce "Rest." — encouraging mode prepends a "nice work" phrase
    if (restSec > 0) {
      if (voiceModeRef.current === 'encouraging') {
        announceEncouragingRest(getRestClip());
      } else {
        announceRest(restSec, nextExerciseName);
      }
    }

    // Calculate when to play "Next move [name], get ready." during rest
    let restCountdownTriggered = false;
    const clipId = nextExerciseId ? `rest_next_${nextExerciseId}` : null;
    const clipDur = clipId ? getClipDuration(clipId) : 0;
    const canPlayRestCountdown = clipId && shouldPlayRestCountdown(restSec, clipDur);
    // Trigger when: remaining = clipDur + 4 (countdown) + some buffer
    const restCountdownTriggerAt = canPlayRestCountdown ? Math.ceil(clipDur + 4) : -1;

    // Description clip scheduling (encouraging mode only)
    let descTriggered = false;
    const canPlayDesc = nextExerciseId && voiceModeRef.current === 'encouraging' && shouldPlayDescDuringRest(restSec, nextExerciseId);
    // Play desc ~3s after rest announce (give rest announce time to finish)
    const descTriggerElapsed = 3;

    countdownRef.current = setInterval(() => {
      remaining -= 1;
      const elapsed = restSec - remaining;

      // Description clip (encouraging mode): play early in rest period
      if (!descTriggered && canPlayDesc && elapsed >= descTriggerElapsed && nextExerciseId) {
        descTriggered = true;
        announceDescDuringRest(nextExerciseId);
      }

      // "Next move [name], get ready." announcement
      if (!restCountdownTriggered && canPlayRestCountdown && remaining <= restCountdownTriggerAt && remaining > 3 && nextExerciseId) {
        restCountdownTriggered = true;
        announceRestCountdown(nextExerciseId);
      }

      // 3, 2, 1 countdown at end of rest
      if (remaining <= 3 && remaining > 0 && !announcedRef.current.has(`rest_cd_${remaining}`)) {
        announcedRef.current.add(`rest_cd_${remaining}`);
        announceCountdown(remaining);
      }

      if (remaining <= 0) {
        clearCountdown();
        onDone();
      } else {
        setState(prev => ({ ...prev, timeRemaining: remaining }));
      }
    }, 1000);
  }, [clearCountdown]);

  // Load a step by index, optionally specifying which set to start from
  const loadStep = useCallback((stepIndex: number, autoPlay = true, setNumber = 1, minElapsed = 0) => {
    const steps = stepsRef.current;
    if (stepIndex >= steps.length) return;

    const step = steps[stepIndex];
    const totalTime = step.duration_sec;
    const totalSets = step.sets;
    const frameCount = getActiveFrames(step.exercise_id, step._side).length;

    announcedRef.current.clear();
    clearAllTimers();

    // Compute timeline base position for this step/set
    const elapsedBase = computeElapsedBase(steps, stepIndex, setNumber);

    // Start elapsed timer on first step load — elapsed starts here, not at countdown
    if (stepIndex === 0 && setNumber === 1) {
      startElapsedTimer();
    }

    setState(prev => ({
      ...prev,
      status: autoPlay ? 'playing' : 'idle',
      currentStepIndex: stepIndex,
      currentStep: step,
      timeRemaining: totalTime,
      totalTime,
      repCount: 0,
      isLastThreeSeconds: false,
      frameIndex: 0,
      frameCount,
      currentSet: setNumber,
      pendingNextSet: undefined,
      pendingNextIndex: undefined,
      totalSets,
      side: step._side,
      workoutElapsed: Math.max(elapsedBase, minElapsed), // never go backward (e.g. on prev)
    }));

    // Announce exercise name and reps/duration (only on first set)
    if (setNumber === 1) {
      announceExercise(
        getStepDisplayName(step),
        step.reps !== undefined ? 'reps' : 'timer',
        step.reps,
        step.duration_sec,
        step.exercise_id,
        step._side,
      );
    }
  }, [clearAllTimers, startElapsedTimer]);

  // Advance to next set or next step (auto-triggered when timer hits 0)
  const advanceStep = useCallback(() => {
    const steps = stepsRef.current;
    if (!steps.length) return;

    setState(prev => {
      const totalSets = prev.currentStep?.sets ?? 1;
      const nextSet = prev.currentSet + 1;

      if (nextSet <= totalSets) {
        // More sets remaining — rest then replay same step
        const restSec = prev.currentStep?.set_rest_sec ?? 0;
        const currentStepName = prev.currentStep ? getStepDisplayName(prev.currentStep) : undefined;
        const currentStepId = prev.currentStep?.exercise_id;
        const currentStepSide = prev.currentStep?._side;
        const currentStepReps = prev.currentStep?.reps;
        setTimeout(() => {
          startRestCountdown(restSec, () => {
            loadStep(prev.currentStepIndex, true, nextSet);
          }, currentStepName, currentStepId, currentStepSide, currentStepReps);
        }, 0);
        // Set pendingNextSet so skipRest can navigate without the callback
        return { ...prev, pendingNextSet: nextSet, pendingNextIndex: undefined };
      }

      // All sets done — advance to next step
      const nextIndex = prev.currentStepIndex + 1;
      if (nextIndex >= steps.length) {
        clearAllTimers();
        cancelSpeech();
        if (voiceModeRef.current === 'encouraging') {
          announceEncouragingComplete(getCompleteClip());
        } else {
          announceCongrats();
        }
        return { ...prev, status: 'completed' };
      }

      // rest_after_sec: rest AFTER current exercise, before next exercise begins
      const interRestSec = prev.currentStep?.rest_after_sec ?? 0;
      const nextStep = steps[nextIndex];
      const nextStepName = getStepDisplayName(nextStep);
      const nextStepId = nextStep.exercise_id;
      const nextStepSide = nextStep._side;
      const nextStepReps = nextStep.reps;
      if (interRestSec > 0) {
        setTimeout(() => {
          startRestCountdown(interRestSec, () => {
            loadStep(nextIndex, true, 1);
          }, nextStepName, nextStepId, nextStepSide, nextStepReps);
        }, 0);
        // Set pendingNextIndex so skipRest can navigate without the callback
        return { ...prev, pendingNextIndex: nextIndex, pendingNextSet: undefined };
      } else {
        setTimeout(() => loadStep(nextIndex, true, 1), 400);
        return prev;
      }
    });
  }, [loadStep, clearAllTimers, startRestCountdown]);

  // React to status/step changes: start/stop timers
  // NOTE: state.side is included so countdown restarts when switching left↔right
  // (same exercise_id but different side = new step)
  useEffect(() => {
    if (state.status === 'playing' && state.currentStep) {
      startCountdown();
      startFrameAnimation();
    } else if (state.status === 'rest') {
      // During rest, keep animation running (show next exercise) but no countdown
      startFrameAnimation();
    } else if (state.status === 'paused') {
      clearAllTimers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, state.currentStep?.exercise_id, state.currentSet, state.totalTime, state.side]);

  // Watch for step completion (timeRemaining hits 0)
  useEffect(() => {
    if (
      state.status === 'playing' &&
      state.timeRemaining <= 0 &&
      state.currentStep !== null &&
      state.totalTime > 0
    ) {
      clearCountdown();
      clearFrameTimer();
      advanceStep();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.timeRemaining]);

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Begin 5-second countdown then start workout */
  const start = useCallback(() => {
    const steps = stepsRef.current;
    if (!steps.length) return;
    clearAllTimers();
    clearElapsedTimer();
    announcedRef.current.clear();
    // Load TTS duration manifest for rest countdown scheduling
    loadManifest();

    const firstStep = steps[0];
    const firstStepName = getStepDisplayName(firstStep);

    setState(prev => ({
      ...prev,
      status: 'countdown',
      countdownRemaining: START_COUNTDOWN_SEC,
      workoutElapsed: 0,
      workoutTotal: estimateWorkoutTotal(steps),
      nextStepName: firstStepName,
    }));

    // NOTE: elapsed timer is NOT started here — it starts when the first exercise loads (loadStep).

    // Announce "get ready" (not rest) for initial countdown
    announceGetReady(START_COUNTDOWN_SEC, firstStepName);

    let remaining = START_COUNTDOWN_SEC;
    countdownRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearCountdown();
        loadStep(0, true, 1);
      } else {
        setState(prev => ({ ...prev, countdownRemaining: remaining }));
      }
    }, 1000);
  }, [loadStep, clearAllTimers, clearCountdown, clearElapsedTimer, startElapsedTimer]);

  /** Re-arm just the rest countdown ticker (no TTS announce, no totalTime reset).
   *  Used by resume() to continue a paused rest from the stashed remaining time.
   *  The 3-2-1 countdown still fires for the final seconds (dedup'd via announcedRef). */
  const resumeRestTimer = useCallback((remainingSec: number, onDone: () => void) => {
    clearCountdown();
    let r = remainingSec;
    countdownRef.current = setInterval(() => {
      r -= 1;
      if (r <= 3 && r > 0 && !announcedRef.current.has(`rest_cd_${r}`)) {
        announcedRef.current.add(`rest_cd_${r}`);
        announceCountdown(r);
      }
      if (r <= 0) {
        clearCountdown();
        onDone();
      } else {
        setState(prev => ({ ...prev, timeRemaining: r }));
      }
    }, 1000);
  }, [clearCountdown]);

  const pause = useCallback(() => {
    const snapshot = computePauseSnapshot(stateRef.current.status, stateRef.current.timeRemaining);
    if (!snapshot) return; // cannot pause from idle/countdown/completed/paused
    clearAllTimers();
    cancelSpeech();
    setState(prev => ({
      ...prev,
      status: 'paused',
      pausedFrom: snapshot.pausedFrom,
      stashedRestRemaining: snapshot.stashedRestRemaining,
    }));
  }, [clearAllTimers]);

  const resume = useCallback(() => {
    const current = stateRef.current;
    const pausedFrom = current.pausedFrom ?? 'playing';
    const nextStatus = computeResumeStatus(pausedFrom);

    if (nextStatus === 'rest') {
      // Re-enter rest and continue the countdown from the stashed remaining time.
      // Rebuild onDone from pendingNext{Set,Index} stored in state — same callbacks
      // that startRestCountdown originally received when rest was entered.
      const steps = stepsRef.current;
      const stepIndex = current.currentStepIndex;
      const remaining = current.stashedRestRemaining ?? current.timeRemaining;
      let onDone: () => void;
      if (current.pendingNextSet !== undefined) {
        const nextSet = current.pendingNextSet;
        onDone = () => loadStep(stepIndex, true, nextSet);
      } else if (current.pendingNextIndex !== undefined) {
        const nextIndex = current.pendingNextIndex;
        onDone = () => loadStep(nextIndex, true, 1);
      } else {
        // No pending target (shouldn't happen) — fall back to advancing the step list
        const nextIndex = stepIndex + 1;
        onDone = nextIndex < steps.length
          ? () => loadStep(nextIndex, true, 1)
          : () => setState(prev => ({ ...prev, status: 'completed' }));
      }
      setState(prev => ({
        ...prev,
        status: 'rest',
        timeRemaining: remaining,
        pausedFrom: undefined,
        stashedRestRemaining: undefined,
      }));
      resumeRestTimer(remaining, onDone);
      return;
    }

    // pausedFrom === 'playing' — restore previous behavior
    setState(prev => ({ ...prev, status: 'playing', pausedFrom: undefined }));
  }, [loadStep, resumeRestTimer]);

  /** Sets-aware next: advance set first, then step */
  const next = useCallback(() => {
    clearAllTimers();
    const steps = stepsRef.current;
    if (!steps.length) return;

    // Read current state synchronously from stateRef to avoid stale closure issues
    const currentState = stateRef.current;
    const nextSet = currentState.currentSet + 1;

    // If there are more sets of same exercise, enter set rest
    if (nextSet <= currentState.totalSets) {
      const step = currentState.currentStep!;
      const restDuration = step.set_rest_sec;
      const currentStepName = getStepDisplayName(step);
      announcedRef.current.clear();
      // Jump elapsed to end of current set (timeline position = base + duration)
      const jumpElapsed = computeElapsedBase(steps, currentState.currentStepIndex, currentState.currentSet) + step.duration_sec;
      // Set pendingNextSet so skipRest can navigate without the callback
      setState(prev => ({ ...prev, pendingNextSet: nextSet, pendingNextIndex: undefined, workoutElapsed: jumpElapsed }));
      setTimeout(() => {
        startRestCountdown(restDuration, () => {
          loadStep(currentState.currentStepIndex, true, nextSet);
        }, currentStepName, step.exercise_id, step._side, step.reps);
      }, 0);
      return;
    }

    // No more sets, check if there's a next step
    const nextIndex = currentState.currentStepIndex + 1;
    if (nextIndex >= steps.length) {
      cancelSpeech();
      if (voiceModeRef.current === 'encouraging') {
        announceEncouragingComplete(getCompleteClip());
      } else {
        announceCongrats();
      }
      // Jump elapsed to workout total
      const jumpElapsed = computeElapsedBase(steps, currentState.currentStepIndex, currentState.currentSet) + (currentState.currentStep?.duration_sec ?? 0);
      setState(prev => ({ ...prev, status: 'completed', workoutElapsed: jumpElapsed }));
      return;
    }

    // Enter rest-after period before next step
    const step = currentState.currentStep!;
    const restDuration = step.rest_after_sec;
    const nextStep = steps[nextIndex];
    const nextStepName = getStepDisplayName(nextStep);
    const nextStepId = nextStep.exercise_id;
    const nextStepSide = nextStep._side;
    announcedRef.current.clear();
    // Jump elapsed to end of current step (timeline position = base + duration)
    const jumpElapsed = computeElapsedBase(steps, currentState.currentStepIndex, currentState.currentSet) + step.duration_sec;
    // Set pendingNextIndex so skipRest can navigate without the callback
    setState(prev => ({ ...prev, pendingNextIndex: nextIndex, pendingNextSet: undefined, workoutElapsed: jumpElapsed }));
    setTimeout(() => {
      startRestCountdown(restDuration, () => {
        loadStep(nextIndex, true, 1);
      }, nextStepName, nextStepId, nextStepSide, nextStep.reps);
    }, 0);
  }, [clearAllTimers, startRestCountdown, loadStep]);

  /** Skip rest or countdown: cancel countdown and immediately load the pending next step */
  const skipRest = useCallback(() => {
    clearAllTimers();
    cancelSpeech();
    announcedRef.current.clear();

    const steps = stepsRef.current;
    if (!steps.length) return;

    // Read current state synchronously from stateRef (avoids stale closure in setState callback)
    const currentState = stateRef.current;

    // Resolve the next step/set BEFORE setState so we can announce after
    let resolvedStep: InternalStep | undefined;
    let resolvedSet = 1;

    if (currentState.status === 'countdown') {
      resolvedStep = steps[0];
      resolvedSet = 1;
    } else if (isInRestPhase(currentState.status, currentState.pausedFrom)) {
      if (currentState.pendingNextSet !== undefined) {
        resolvedStep = steps[currentState.currentStepIndex];
        resolvedSet = currentState.pendingNextSet;
      } else if (currentState.pendingNextIndex !== undefined) {
        resolvedStep = steps[currentState.pendingNextIndex];
        resolvedSet = 1;
      }
    }

    setState(prev => {
      if (!steps.length) return prev;

      // Handle countdown skip: jump to first step inline
      if (prev.status === 'countdown') {
        const step = steps[0];
        if (!step) return prev;
        resolvedStep = step;
        resolvedSet = 1;
        const totalTime = step.duration_sec;
        const totalSets = step.sets;
        const frameCount0 = getActiveFrames(step.exercise_id, step._side).length;
        // elapsed starts at 0 (first exercise, no prior steps)
        return {
          ...prev,
          status: 'playing',
          currentStepIndex: 0,
          currentStep: step,
          timeRemaining: totalTime,
          totalTime,
          repCount: 0,
          isLastThreeSeconds: false,
          frameIndex: 0,
          frameCount: frameCount0,
          currentSet: 1,
          totalSets,
          side: step._side,
          pendingNextSet: undefined,
          pendingNextIndex: undefined,
          pausedFrom: undefined,
          stashedRestRemaining: undefined,
          workoutElapsed: 0, // timeline position at start of first exercise
        };
      }

      if (!isInRestPhase(prev.status, prev.pausedFrom)) return prev;

      // Determine which step/set to load next
      let nextStepIndex = prev.currentStepIndex;
      let nextSetNumber = 1;

      if (prev.pendingNextSet !== undefined) {
        // Between-set rest — stay on same step, advance set
        nextSetNumber = prev.pendingNextSet;
      } else if (prev.pendingNextIndex !== undefined) {
        // Between-exercise rest — advance to next step
        nextStepIndex = prev.pendingNextIndex;
        nextSetNumber = 1;
      } else {
        return prev; // nothing pending, ignore
      }

      const step = steps[nextStepIndex];
      if (!step) return prev;

      resolvedStep = step;
      resolvedSet = nextSetNumber;

      const totalTime = step.duration_sec;
      const totalSets = step.sets;
      const frameCountNext = getActiveFrames(step.exercise_id, step._side).length;
      // Jump elapsed to the timeline position at the start of the next step/set
      const jumpElapsed = computeElapsedBase(steps, nextStepIndex, nextSetNumber);

      return {
        ...prev,
        status: 'playing',
        currentStepIndex: nextStepIndex,
        currentStep: step,
        timeRemaining: totalTime,
        totalTime,
        repCount: 0,
        isLastThreeSeconds: false,
        frameIndex: 0,
        frameCount: frameCountNext,
        currentSet: nextSetNumber,
        totalSets,
        side: step._side,
        pendingNextSet: undefined,
        pendingNextIndex: undefined,
        pausedFrom: undefined,
        stashedRestRemaining: undefined,
        workoutElapsed: jumpElapsed,
      };
    });

    // Start elapsed timer if skipping from countdown (first exercise begins now).
    // From rest or paused-rest, the elapsed interval is still alive (clearAllTimers
    // intentionally skips it) — the new 'playing' status alone resumes ticking.
    if (currentState.status === 'countdown') {
      startElapsedTimer();
    }

    // Announce the exercise after state is set (only on first set)
    // Use setTimeout to ensure cancelSpeech() above has fully flushed
    if (resolvedStep && resolvedSet === 1) {
      const stepToAnnounce = resolvedStep;
      setTimeout(() => {
        announceExercise(
          getStepDisplayName(stepToAnnounce),
          stepToAnnounce.reps !== undefined ? 'reps' : 'timer',
          stepToAnnounce.reps,
          stepToAnnounce.duration_sec,
          stepToAnnounce.exercise_id,
          stepToAnnounce._side,
        );
      }, 50);
    }
  }, [clearAllTimers]);

  /** Sets-aware previous.
   *  - During rest: restart the just-finished move (same step + set + side), cancelling the rest.
   *    Elapsed is allowed to go backward (resetElapsed) since the user is intentionally rewinding.
   *  - Otherwise: go back to set 1 of current step, or back a step. minElapsed clamps so
   *    elapsed never rewinds while still moving through the workout normally.
   */
  const previous = useCallback(() => {
    const steps = stepsRef.current;
    if (!steps.length) return;

    const current = stateRef.current;
    const target = computePrevTarget({
      status: current.status,
      currentStepIndex: current.currentStepIndex,
      currentSet: current.currentSet,
      pausedFrom: current.pausedFrom,
    });
    if (!target) return; // already at start

    if (target.resetElapsed) {
      // Rest → redo: cancel rest timers + TTS, jump elapsed back to start of this step+set.
      clearAllTimers();
      cancelSpeech();
      announcedRef.current.clear();
      loadStep(target.stepIndex, true, target.setNumber, 0);
      return;
    }

    // Normal rewind: preserve elapsed via minElapsed so progress never appears to undo.
    const currentElapsed = current.workoutElapsed;
    loadStep(target.stepIndex, true, target.setNumber, currentElapsed);
  }, [loadStep, clearAllTimers]);

  const reset = useCallback(() => {
    clearAllTimers();
    clearElapsedTimer(); // explicitly stop elapsed timer on reset
    cancelSpeech();
    announcedRef.current.clear();
    setState({
      status: 'idle',
      currentStepIndex: 0,
      currentStep: null,
      timeRemaining: 0,
      totalTime: 0,
      nextStepName: null,
      nextStepExerciseId: undefined,
      nextStepSide: undefined,
      repCount: 0,
      isLastThreeSeconds: false,
      frameIndex: 0,
      frameCount: 2,
      currentSet: 1,
      totalSets: 1,
      side: undefined,
      workoutElapsed: 0,
      workoutTotal: estimateWorkoutTotal(stepsRef.current),
      countdownRemaining: START_COUNTDOWN_SEC,
    });
  }, [clearAllTimers, clearElapsedTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      cancelSpeech();
    };
  }, [clearAllTimers]);

  return {
    state,
    start,
    pause,
    resume,
    next,
    previous,
    skipRest,
    reset,
    totalSteps: expandedSteps.length,
  };
}
