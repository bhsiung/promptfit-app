/**
 * Rest-screen control predicates — pause / resume / previous behavior
 *
 * TDD: Tests written FIRST (RED), then implementation added to make them GREEN.
 *
 * Rest screen now has 3 working controls (previously prev=disabled, center
 * acted like a delayed next):
 *
 *   1. PAUSE during rest — freezes the rest countdown, remembers remaining time
 *      and pending-step info so RESUME can continue counting from the same value.
 *   2. RESUME from rest-pause — re-enters 'rest' status (NOT 'playing'), restarts
 *      the countdown with the stashed remaining time. Resume from a playing-pause
 *      still flips status back to 'playing' (existing behavior).
 *   3. PREV during rest — restarts the just-finished move (same stepIndex + set
 *      + side), cancelling the rest. Allows backward elapsed jump because the
 *      user is intentionally redoing.
 */

import { describe, expect, it } from 'vitest';
import {
  computePauseSnapshot,
  computeResumeStatus,
  computePrevTarget,
  isInRestPhase,
} from './useWorkoutPlayer';

describe('isInRestPhase', () => {
  it('U-InRest1: status=rest → true', () => {
    expect(isInRestPhase('rest')).toBe(true);
    expect(isInRestPhase('rest', undefined)).toBe(true);
  });

  it('U-InRest2: status=paused + pausedFrom=rest → true', () => {
    expect(isInRestPhase('paused', 'rest')).toBe(true);
  });

  it('U-InRest3: status=paused + pausedFrom=playing → false', () => {
    expect(isInRestPhase('paused', 'playing')).toBe(false);
  });

  it('U-InRest4: status=paused without pausedFrom → false', () => {
    expect(isInRestPhase('paused')).toBe(false);
  });

  it('U-InRest5: other statuses → false (regardless of pausedFrom)', () => {
    expect(isInRestPhase('playing')).toBe(false);
    expect(isInRestPhase('idle')).toBe(false);
    expect(isInRestPhase('countdown')).toBe(false);
    expect(isInRestPhase('completed')).toBe(false);
    expect(isInRestPhase('playing', 'rest')).toBe(false); // pausedFrom ignored when not paused
  });
});

describe('computePauseSnapshot', () => {
  it('U-PauseSnap1: pause during playing → pausedFrom=playing, no stash', () => {
    expect(computePauseSnapshot('playing', 7)).toEqual({ pausedFrom: 'playing' });
  });

  it('U-PauseSnap2: pause during rest → pausedFrom=rest with stashedRestRemaining', () => {
    expect(computePauseSnapshot('rest', 4)).toEqual({
      pausedFrom: 'rest',
      stashedRestRemaining: 4,
    });
  });

  it('U-PauseSnap3: rest with remaining=1 still stashes correctly (last second)', () => {
    expect(computePauseSnapshot('rest', 1)).toEqual({
      pausedFrom: 'rest',
      stashedRestRemaining: 1,
    });
  });

  it('U-PauseSnap4: pause from idle/countdown/completed/paused → null (cannot pause)', () => {
    expect(computePauseSnapshot('idle', 0)).toBeNull();
    expect(computePauseSnapshot('countdown', 3)).toBeNull();
    expect(computePauseSnapshot('completed', 0)).toBeNull();
    expect(computePauseSnapshot('paused', 5)).toBeNull();
  });
});

describe('computeResumeStatus', () => {
  it('U-Resume1: resume from rest-pause → status=rest (restart rest countdown)', () => {
    expect(computeResumeStatus('rest')).toBe('rest');
  });

  it('U-Resume2: resume from playing-pause → status=playing (existing behavior)', () => {
    expect(computeResumeStatus('playing')).toBe('playing');
  });
});

describe('computePrevTarget', () => {
  it('U-Prev1: prev during rest → restart current step + current set', () => {
    expect(
      computePrevTarget({ status: 'rest', currentStepIndex: 3, currentSet: 2 }),
    ).toEqual({ stepIndex: 3, setNumber: 2, resetElapsed: true });
  });

  it('U-Prev2: prev during rest after step 0 set 1 (first rest) → still rewinds', () => {
    // Even at the very first rest, prev should restart step 0 set 1.
    // Existing "at start" guard does not apply when status=rest.
    expect(
      computePrevTarget({ status: 'rest', currentStepIndex: 0, currentSet: 1 }),
    ).toEqual({ stepIndex: 0, setNumber: 1, resetElapsed: true });
  });

  it('U-Prev3: prev during playing, currentSet > 1 → go to set 1 of current step', () => {
    expect(
      computePrevTarget({ status: 'playing', currentStepIndex: 3, currentSet: 2 }),
    ).toEqual({ stepIndex: 3, setNumber: 1, resetElapsed: false });
  });

  it('U-Prev4: prev during playing, currentSet=1 → go to previous step', () => {
    expect(
      computePrevTarget({ status: 'playing', currentStepIndex: 3, currentSet: 1 }),
    ).toEqual({ stepIndex: 2, setNumber: 1, resetElapsed: false });
  });

  it('U-Prev5: prev during playing at step 0 set 1 → null (already at start)', () => {
    expect(
      computePrevTarget({ status: 'playing', currentStepIndex: 0, currentSet: 1 }),
    ).toBeNull();
  });

  it('U-Prev6: prev during paused-from-playing → standard rewind to previous step', () => {
    expect(
      computePrevTarget({
        status: 'paused',
        currentStepIndex: 2,
        currentSet: 1,
        pausedFrom: 'playing',
      }),
    ).toEqual({ stepIndex: 1, setNumber: 1, resetElapsed: false });
  });

  it('U-Prev7: prev during paused-from-rest → redo just-finished move (same as rest)', () => {
    // User paused during rest, then tapped prev — should rewind the just-finished
    // move just like tapping prev during an active rest.
    expect(
      computePrevTarget({
        status: 'paused',
        currentStepIndex: 4,
        currentSet: 3,
        pausedFrom: 'rest',
      }),
    ).toEqual({ stepIndex: 4, setNumber: 3, resetElapsed: true });
  });
});
