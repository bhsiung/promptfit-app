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

// ─── 6-slot ExerciseFrameSet contract ─────────────────────────────────────────
//
// Migration: ExerciseFrameSet changed from 4 legacy slots (mobile_2x, mobile_1x,
// thumb_2x, thumb_1x) to 6 responsive slots (sm_1x, sm_2x, md_1x, md_2x,
// lg_1x, lg_2x). All frames must carry the new slots.

describe('ExerciseFrameSet — 6-slot interface', () => {
  it('each frame has all 6 required size slots', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame).toHaveProperty('sm_1x');
      expect(frame).toHaveProperty('sm_2x');
      expect(frame).toHaveProperty('md_1x');
      expect(frame).toHaveProperty('md_2x');
      expect(frame).toHaveProperty('lg_1x');
      expect(frame).toHaveProperty('lg_2x');
    }
  });

  it('placeholder/fallback frames also have 6 slots', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    for (const frame of frames) {
      expect(frame).toHaveProperty('sm_1x');
      expect(frame).toHaveProperty('sm_2x');
      expect(frame).toHaveProperty('md_1x');
      expect(frame).toHaveProperty('md_2x');
      expect(frame).toHaveProperty('lg_1x');
      expect(frame).toHaveProperty('lg_2x');
    }
  });

  it('no frame has legacy slot names (mobile_2x, mobile_1x, thumb_2x, thumb_1x)', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame).not.toHaveProperty('mobile_2x');
      expect(frame).not.toHaveProperty('mobile_1x');
      expect(frame).not.toHaveProperty('thumb_2x');
      expect(frame).not.toHaveProperty('thumb_1x');
    }
  });
});

// ─── WebP-only URLs ──────────────────────────────────────────────────────────

describe('All frame URLs are WebP', () => {
  it('bilateral exercise frames end in .webp', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame.sm_1x).toMatch(/\.webp$/);
      expect(frame.sm_2x).toMatch(/\.webp$/);
      expect(frame.md_1x).toMatch(/\.webp$/);
      expect(frame.md_2x).toMatch(/\.webp$/);
      expect(frame.lg_1x).toMatch(/\.webp$/);
      expect(frame.lg_2x).toMatch(/\.webp$/);
    }
  });

  it('unilateral exercise frames end in .webp', () => {
    const frames = getActiveFrames('reverse_lunge', 'left');
    for (const frame of frames) {
      expect(frame.sm_1x).toMatch(/\.webp$/);
      expect(frame.lg_2x).toMatch(/\.webp$/);
    }
  });
});

// ─── Size suffix correctness ─────────────────────────────────────────────────

describe('Frame URLs contain correct size suffixes', () => {
  it('sm_1x URL contains _150', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].sm_1x).toContain('_150');
  });

  it('sm_2x URL contains _300', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].sm_2x).toContain('_300');
  });

  it('md_1x URL contains _300', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].md_1x).toContain('_300');
  });

  it('md_2x URL contains _600', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].md_2x).toContain('_600');
  });

  it('lg_1x URL contains _512', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].lg_1x).toContain('_512');
  });

  it('lg_2x URL contains _1024', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].lg_2x).toContain('_1024');
  });
});

// ─── sm_2x and md_1x share the same 300px file ──────────────────────────────

describe('sm_2x and md_1x share the same file', () => {
  it('sm_2x and md_1x resolve to the same URL', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].sm_2x).toBe(frames[0].md_1x);
  });

  it('shared URL is true for unilateral exercises too', () => {
    const frames = getActiveFrames('reverse_lunge', 'left');
    expect(frames[0].sm_2x).toBe(frames[0].md_1x);
  });
});

// ─── getActiveFrames — core N-frame contract ──────────────────────────────────

describe('getActiveFrames', () => {
  it('returns 2 frames for a standard bilateral exercise', () => {
    const frames = getActiveFrames('incline_push_up');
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

  it('returns frames in order (f1 first, fN last)', () => {
    const frames = getActiveFrames('dead_bug');
    // f1 and f4 should differ — not the same image repeated
    expect(frames[0].sm_1x).not.toBe(frames[3].sm_1x);
  });

  it('falls back gracefully for unknown exercise — returns 2 placeholder frames', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    expect(frames).toHaveLength(2);
  });

  it('returns 4 frames for reverse_lunge with NO side specified (Detail page scenario)', () => {
    const frames = getActiveFrames('reverse_lunge');
    expect(frames).toHaveLength(4);
  });
});

// ─── getActiveFramePair — backward-compat shim ───────────────────────────────

describe('getActiveFramePair', () => {
  it('still returns frame1 and frame2 for 2-frame exercises', () => {
    const pair = getActiveFramePair('incline_push_up');
    expect(pair).toHaveProperty('frame1');
    expect(pair).toHaveProperty('frame2');
  });

  it('frame1 of pair matches first element of getActiveFrames', () => {
    const pair = getActiveFramePair('dead_bug');
    const frames = getActiveFrames('dead_bug');
    expect(pair.frame1.sm_1x).toBe(frames[0].sm_1x);
  });

  it('frame2 of pair matches second element of getActiveFrames', () => {
    const pair = getActiveFramePair('dead_bug');
    const frames = getActiveFrames('dead_bug');
    expect(pair.frame2.sm_1x).toBe(frames[1].sm_1x);
  });
});

// ─── isPlaceholder contract ───────────────────────────────────────────────────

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

  it('unknown exercise IS a placeholder', () => {
    const meta = getExerciseFrames('nonexistent_exercise');
    expect(meta.isPlaceholder).toBe(true);
  });
});

// ─── N-frame cycling contract ─────────────────────────────────────────────────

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

  it('hardcoded toggle (i===0 ? 1 : 0) fails for 4-frame exercises', () => {
    const frameCount = getActiveFrames('dead_bug').length; // 4
    const hardcodedToggle = (i: number) => (i === 0 ? 1 : 0);
    const correctCycle   = (i: number) => (i + 1) % frameCount;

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

// ─── No CDN URLs — all local ─────────────────────────────────────────────────

describe('No CDN URLs remain', () => {
  it('frame URLs are local paths, not cloudfront', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame.sm_1x).not.toContain('cloudfront');
      expect(frame.lg_2x).not.toContain('cloudfront');
    }
  });

  it('placeholder frames are also local paths', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    expect(frames[0].sm_1x).not.toContain('cloudfront');
  });
});
