/**
 * imageAssets — unit tests
 *
 * Guards the N-frame contract: each exercise maps to a FrameList of
 * length 1..N. length=1 means still image (no animation cycling).
 */

import { describe, expect, it } from 'vitest';
import {
  getActiveFrames,
  getExerciseFrames,
  hasRealImage,
  isUnilateralExercise,
} from './imageAssets';

// ─── 4-slot ExerciseFrameSet contract ─────────────────────────────────────────

describe('ExerciseFrameSet — 4-slot interface', () => {
  it('each frame has all 4 required size slots', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame).toHaveProperty('md_1x');
      expect(frame).toHaveProperty('md_2x');
      expect(frame).toHaveProperty('lg_1x');
      expect(frame).toHaveProperty('lg_2x');
    }
  });

  it('placeholder/fallback frames also have 4 slots', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    for (const frame of frames) {
      expect(frame).toHaveProperty('md_1x');
      expect(frame).toHaveProperty('md_2x');
      expect(frame).toHaveProperty('lg_1x');
      expect(frame).toHaveProperty('lg_2x');
    }
  });

  it('no frame has legacy or removed slot names', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame).not.toHaveProperty('mobile_2x');
      expect(frame).not.toHaveProperty('mobile_1x');
      expect(frame).not.toHaveProperty('thumb_2x');
      expect(frame).not.toHaveProperty('thumb_1x');
      expect(frame).not.toHaveProperty('sm_1x');
      expect(frame).not.toHaveProperty('sm_2x');
    }
  });
});

// ─── WebP-only URLs ──────────────────────────────────────────────────────────

describe('All frame URLs are WebP', () => {
  it('bilateral exercise frames end in .webp', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame.md_1x).toMatch(/\.webp$/);
      expect(frame.md_2x).toMatch(/\.webp$/);
      expect(frame.lg_1x).toMatch(/\.webp$/);
      expect(frame.lg_2x).toMatch(/\.webp$/);
    }
  });

  it('unilateral exercise frames end in .webp', () => {
    const frames = getActiveFrames('reverse_lunge', 'left');
    for (const frame of frames) {
      expect(frame.md_1x).toMatch(/\.webp$/);
      expect(frame.lg_2x).toMatch(/\.webp$/);
    }
  });
});

// ─── Size suffix correctness ─────────────────────────────────────────────────

describe('Frame URLs contain correct size suffixes', () => {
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

// ─── getActiveFrames — N-frame contract ──────────────────────────────────────

describe('getActiveFrames — frame count by exercise', () => {
  it('returns 2 frames for a standard bilateral exercise', () => {
    expect(getActiveFrames('incline_push_up')).toHaveLength(2);
    expect(getActiveFrames('push_up')).toHaveLength(2);
  });

  it('returns 4 frames for dead_bug', () => {
    expect(getActiveFrames('dead_bug')).toHaveLength(4);
  });

  it('returns 4 frames for reverse_lunge left/right', () => {
    expect(getActiveFrames('reverse_lunge', 'left')).toHaveLength(4);
    expect(getActiveFrames('reverse_lunge', 'right')).toHaveLength(4);
  });

  it('returns 5 frames for burpee', () => {
    expect(getActiveFrames('burpee')).toHaveLength(5);
  });

  it('returns 5 frames for clean_and_press', () => {
    expect(getActiveFrames('clean_and_press')).toHaveLength(5);
  });

  it('returns 8 frames for band_lateral_walk', () => {
    expect(getActiveFrames('band_lateral_walk')).toHaveLength(8);
  });

  it('returns 8 frames for curtsy_lunge left/right', () => {
    expect(getActiveFrames('curtsy_lunge', 'left')).toHaveLength(8);
    expect(getActiveFrames('curtsy_lunge', 'right')).toHaveLength(8);
  });

  it('returns 3 frames for walking_lunge', () => {
    expect(getActiveFrames('walking_lunge', 'left')).toHaveLength(3);
    expect(getActiveFrames('walking_lunge', 'right')).toHaveLength(3);
  });

  it('returns frames in order (f1 first, fN last)', () => {
    const frames = getActiveFrames('dead_bug');
    expect(frames[0].md_1x).toContain('_f1_');
    expect(frames[3].md_1x).toContain('_f4_');
  });

  it('falls back gracefully for unknown exercise — returns 2 placeholder frames', () => {
    expect(getActiveFrames('nonexistent_exercise')).toHaveLength(2);
  });

  it('reverse_lunge with NO side defaults to left (Detail page scenario)', () => {
    const frames = getActiveFrames('reverse_lunge');
    expect(frames).toHaveLength(4);
  });
});

// ─── Still images (length=1, no cycling) ─────────────────────────────────────

describe('Still image support — length=1 means no cycling', () => {
  it('bicycle_crunch returns exactly 1 frame', () => {
    expect(getActiveFrames('bicycle_crunch')).toHaveLength(1);
  });

  it('bicycle_crunch frame is f2 (its only on-disk file)', () => {
    const frames = getActiveFrames('bicycle_crunch');
    expect(frames[0].md_1x).toContain('bicycle_crunch_bilateral_f2_');
  });

  it('dead_hang returns 1 frame (piggyback on hanging_leg_raise f1)', () => {
    const frames = getActiveFrames('dead_hang');
    expect(frames).toHaveLength(1);
    expect(frames[0].md_1x).toContain('hanging_leg_raise_bilateral_f1_');
  });

  it('side_plank left returns 1 frame (piggyback on side_plank_reach left f1)', () => {
    const frames = getActiveFrames('side_plank', 'left');
    expect(frames).toHaveLength(1);
    expect(frames[0].md_1x).toContain('side_plank_reach_left_f1_');
  });

  it('side_plank right returns 1 frame (piggyback on side_plank_reach right f1)', () => {
    const frames = getActiveFrames('side_plank', 'right');
    expect(frames).toHaveLength(1);
    expect(frames[0].md_1x).toContain('side_plank_reach_right_f1_');
  });

  it('bird_dog left returns 1 frame', () => {
    expect(getActiveFrames('bird_dog', 'left')).toHaveLength(1);
  });

  it('bird_dog right returns 1 frame', () => {
    expect(getActiveFrames('bird_dog', 'right')).toHaveLength(1);
  });

  // Hash-identical-frame exercises (disk f1 == f2 byte-for-byte) — must be still
  // to avoid pointless 600ms cycle of the same image.
  it('plank is still (length=1) — disk f1==f2', () => {
    expect(getActiveFrames('plank')).toHaveLength(1);
  });

  it('wall_sit is still — disk f1==f2', () => {
    expect(getActiveFrames('wall_sit')).toHaveLength(1);
  });

  it('hollow_hold is still — disk f1==f2', () => {
    expect(getActiveFrames('hollow_hold')).toHaveLength(1);
  });

  it('sled_push / sled_pull are still — disk f1==f2', () => {
    expect(getActiveFrames('sled_push')).toHaveLength(1);
    expect(getActiveFrames('sled_pull')).toHaveLength(1);
  });

  it('farmer_carry is still — disk f1==f2', () => {
    expect(getActiveFrames('farmer_carry')).toHaveLength(1);
  });

  it('bulgarian_split_squat is still on both sides — disk f1==f2', () => {
    expect(getActiveFrames('bulgarian_split_squat', 'left')).toHaveLength(1);
    expect(getActiveFrames('bulgarian_split_squat', 'right')).toHaveLength(1);
  });

  it('suitcase_carry is still on both sides — disk f1==f2', () => {
    expect(getActiveFrames('suitcase_carry', 'left')).toHaveLength(1);
    expect(getActiveFrames('suitcase_carry', 'right')).toHaveLength(1);
  });
});

// ─── isPlaceholder contract ───────────────────────────────────────────────────

describe('isPlaceholder correctness', () => {
  it('reverse_lunge with side=left is NOT a placeholder', () => {
    expect(getExerciseFrames('reverse_lunge', 'left').isPlaceholder).toBe(false);
  });

  it('reverse_lunge with side=right is NOT a placeholder', () => {
    expect(getExerciseFrames('reverse_lunge', 'right').isPlaceholder).toBe(false);
  });

  it('reverse_lunge without side is NOT a placeholder', () => {
    expect(getExerciseFrames('reverse_lunge').isPlaceholder).toBe(false);
  });

  it('unknown exercise IS a placeholder', () => {
    expect(getExerciseFrames('nonexistent_exercise').isPlaceholder).toBe(true);
  });
});

// ─── N-frame cycling contract ─────────────────────────────────────────────────

describe('N-frame cycling contract (guards Detail / Player parity)', () => {
  it('dead_bug frameCount is 4, valid indices are 0,1,2,3', () => {
    const frameCount = getActiveFrames('dead_bug').length;
    const visited = new Set<number>();
    let i = 0;
    for (let tick = 0; tick < frameCount * 2; tick++) {
      visited.add(i);
      i = (i + 1) % frameCount;
    }
    expect(visited).toEqual(new Set([0, 1, 2, 3]));
  });

  it('still image (frameCount=1) cycle stays at index 0', () => {
    const frameCount = getActiveFrames('bicycle_crunch').length;
    expect(frameCount).toBe(1);
    let i = 0;
    for (let tick = 0; tick < 5; tick++) {
      i = (i + 1) % frameCount;
    }
    expect(i).toBe(0);
  });
});

// ─── No CDN URLs — all local ─────────────────────────────────────────────────

describe('No CDN URLs remain', () => {
  it('frame URLs are local paths, not cloudfront', () => {
    const frames = getActiveFrames('dead_bug');
    for (const frame of frames) {
      expect(frame.md_1x).not.toContain('cloudfront');
      expect(frame.lg_2x).not.toContain('cloudfront');
    }
  });

  it('placeholder frames are also local paths', () => {
    const frames = getActiveFrames('nonexistent_exercise');
    expect(frames[0].md_1x).not.toContain('cloudfront');
  });
});

// ─── hasRealImage ──────────────────────────────────────────────────────────────

describe('hasRealImage', () => {
  it('returns true for a known bilateral exercise', () => {
    expect(hasRealImage('push_up')).toBe(true);
  });

  it('returns true for a known unilateral exercise', () => {
    expect(hasRealImage('reverse_lunge')).toBe(true);
  });

  it('returns false for an unknown exercise', () => {
    expect(hasRealImage('nonexistent_exercise')).toBe(false);
  });
});

// ─── isUnilateralExercise ──────────────────────────────────────────────────────

describe('isUnilateralExercise', () => {
  it('returns true for a unilateral exercise', () => {
    expect(isUnilateralExercise('reverse_lunge')).toBe(true);
  });

  it('returns false for a bilateral exercise', () => {
    expect(isUnilateralExercise('push_up')).toBe(false);
  });

  it('returns false for an unknown exercise', () => {
    expect(isUnilateralExercise('nonexistent_exercise')).toBe(false);
  });
});
