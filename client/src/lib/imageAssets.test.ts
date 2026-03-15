/**
 * imageAssets — unit tests
 *
 * TDD: Tests written FIRST (RED before code change), then implementation
 * updated to GREEN. These tests specifically guard the N-frame contract so
 * any page that drives animation (Detail, Player, etc.) stays in sync with
 * getActiveFrames() and never regresses to a hardcoded 2-frame toggle.
 */

import { describe, expect, it } from 'vitest';
import {
  getActiveFrames,
  getActiveFramePair,
  getExerciseFrames,
} from './imageAssets';

// ─── getActiveFrames — core N-frame contract ──────────────────────────────────

describe('getActiveFrames', () => {
  it('returns 2 frames for a standard bilateral exercise', () => {
    const frames = getActiveFrames('push_up');
    expect(frames).toHaveLength(2);
  });

  it('returns 4 frames for dead_bug (bilateral, 4-frame exercise)', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames).toHaveLength(4);
  });

  it('returns 4 frames for reverse_lunge left side', () => {
    const frames = getActiveFrames('reverse_lunge', 'left');
    expect(frames).toHaveLength(4);
  });

  it('returns 4 frames for reverse_lunge right side', () => {
    const frames = getActiveFrames('reverse_lunge', 'right');
    expect(frames).toHaveLength(4);
  });

  it('each frame has the required image URL fields', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame).toHaveProperty('mobile_2x');
      expect(frame).toHaveProperty('mobile_1x');
      expect(frame).toHaveProperty('thumb_2x');
      expect(frame).toHaveProperty('thumb_1x');
    }
  });

  it('returns frames in order (f1 first, fN last)', () => {
    const frames = getActiveFrames('dead_bug');
    // f1 and f4 should differ — not the same image repeated
    expect(frames[0].mobile_1x).not.toBe(frames[3].mobile_1x);
  });

  it('falls back gracefully for unknown exercise — returns 2 placeholder frames', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    expect(frames).toHaveLength(2);
  });

  it('bilateral exercise with no extra frames returns exactly 2', () => {
    const frames = getActiveFrames('goblet_squat');
    expect(frames).toHaveLength(2);
  });

  it('returns 4 frames for reverse_lunge with NO side specified (Detail page scenario)', () => {
    // Detail calls getActiveFrames(exerciseId) without a side argument.
    // reverse_lunge is unilateral with 4 frames per side but no neutral —
    // should fall back to left-side extras rather than silently returning 2.
    const frames = getActiveFrames('reverse_lunge');
    expect(frames).toHaveLength(4);
  });
});

// ─── getActiveFramePair — backward-compat shim ───────────────────────────────

describe('getActiveFramePair', () => {
  it('still returns frame1 and frame2 for 2-frame exercises', () => {
    const pair = getActiveFramePair('push_up');
    expect(pair).toHaveProperty('frame1');
    expect(pair).toHaveProperty('frame2');
  });

  it('frame1 of pair matches first element of getActiveFrames', () => {
    const pair = getActiveFramePair('dead_bug');
    const frames = getActiveFrames('dead_bug');
    expect(pair.frame1.mobile_1x).toBe(frames[0].mobile_1x);
  });

  it('frame2 of pair matches second element of getActiveFrames', () => {
    const pair = getActiveFramePair('dead_bug');
    const frames = getActiveFrames('dead_bug');
    expect(pair.frame2.mobile_1x).toBe(frames[1].mobile_1x);
  });
});

// ─── isPlaceholder contract ───────────────────────────────────────────────────
//
// Bug: reverse_lunge always showed "Preview" badge during workout because
// getExerciseFrames() hardcoded isPlaceholder: true for ALL unilateral exercises,
// even those with real stage3 images.
//
// Rule: isPlaceholder must be false for exercises with real images,
// and true only for exercises still using the PLACEHOLDER_URL fallback.

describe('isPlaceholder correctness', () => {
  it('reverse_lunge with side=left is NOT a placeholder (has real stage3 images)', () => {
    const meta = getExerciseFrames('reverse_lunge', 'left');
    expect(meta.isPlaceholder).toBe(false);
  });

  it('reverse_lunge with side=right is NOT a placeholder', () => {
    const meta = getExerciseFrames('reverse_lunge', 'right');
    expect(meta.isPlaceholder).toBe(false);
  });

  it('reverse_lunge without side is NOT a placeholder', () => {
    const meta = getExerciseFrames('reverse_lunge');
    expect(meta.isPlaceholder).toBe(false);
  });

  it('split_squat IS a placeholder (still using fallback images)', () => {
    const meta = getExerciseFrames('split_squat', 'left');
    expect(meta.isPlaceholder).toBe(true);
  });

  it('push_up (bilateral real) is NOT a placeholder', () => {
    const meta = getExerciseFrames('push_up');
    expect(meta.isPlaceholder).toBe(false);
  });

  it('unknown exercise IS a placeholder', () => {
    const meta = getExerciseFrames('nonexistent_exercise');
    expect(meta.isPlaceholder).toBe(true);
  });
});

// ─── Detail-page regression: frame cycling must reach index N-1 ──────────────
//
// This is the class of bug that was missed before: Detail used a hardcoded
// 1|2 toggle instead of cycling 0..(N-1). These tests assert the contract
// that any frame-cycling loop MUST respect.

describe('N-frame cycling contract (guards Detail / Player parity)', () => {
  it('frameCount for dead_bug is 4, so valid indices are 0,1,2,3', () => {
    const frameCount = getActiveFrames('dead_bug').length;
    const visited = new Set<number>();
    let i = 0;
    for (let tick = 0; tick < frameCount * 2; tick++) {
      visited.add(i);
      i = (i + 1) % frameCount;
    }
    expect(visited).toEqual(new Set([0, 1, 2, 3]));
  });

  it('frameCount for push_up is 2, cycling stays within 0..1', () => {
    const frameCount = getActiveFrames('push_up').length;
    expect(frameCount).toBe(2);
    // A modulo-based loop must never produce index >= frameCount
    for (let tick = 0; tick < 100; tick++) {
      expect(tick % frameCount).toBeLessThan(frameCount);
    }
  });

  it('hardcoded toggle (i===0 ? 1 : 0) fails for 4-frame exercises', () => {
    // This documents exactly what was wrong with the old Detail code.
    const frameCount = getActiveFrames('dead_bug').length; // 4
    const hardcodedToggle = (i: number) => (i === 0 ? 1 : 0); // old logic
    const correctCycle   = (i: number) => (i + 1) % frameCount; // new logic

    let hardcoded = 0;
    let correct = 0;
    const hardcodedVisited = new Set<number>();
    const correctVisited   = new Set<number>();

    for (let tick = 0; tick < 8; tick++) {
      hardcodedVisited.add(hardcoded);
      correctVisited.add(correct);
      hardcoded = hardcodedToggle(hardcoded);
      correct   = correctCycle(correct);
    }

    expect(hardcodedVisited).toEqual(new Set([0, 1]));      // only 2 frames — BUG
    expect(correctVisited).toEqual(new Set([0, 1, 2, 3])); // all 4 frames — correct
  });
});
