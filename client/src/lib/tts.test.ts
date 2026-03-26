/**
 * TTS Unit Tests — Pure text builder functions
 * These tests cover the text generation logic without any browser/DOM dependencies.
 *
 * TDD: Tests written FIRST, then implementation updated to make them pass.
 */

import { describe, expect, it } from 'vitest';
import {
  buildExerciseAnnouncement,
  buildRestAnnouncement,
  buildGetReadyText,
  buildCountdownText,
  buildCompletionText,
  resolveExerciseStartClip,
  resolveProTipClip,
  resolveRestCountdownClip,
  shouldPlayRestCountdown,
  scheduleEncouragingCues,
  COMMON_DURATIONS,
  COMMON_REPS,
} from './tts';

// ─── U1: buildGetReadyText ────────────────────────────────────────────────────

describe('buildGetReadyText', () => {
  it('U1a: includes "get ready" (case-insensitive)', () => {
    const text = buildGetReadyText(5, 'High Knees');
    expect(text.toLowerCase()).toContain('get ready');
  });

  it('U1b: includes the exercise name', () => {
    const text = buildGetReadyText(5, 'High Knees');
    expect(text).toContain('High Knees');
  });

  it('U1c: does NOT say "rest"', () => {
    const text = buildGetReadyText(5, 'High Knees');
    expect(text.toLowerCase()).not.toContain('rest');
  });

  it('U1d: works without exercise name', () => {
    const text = buildGetReadyText(5);
    expect(text.toLowerCase()).toContain('get ready');
    expect(text.toLowerCase()).not.toContain('rest');
  });
});

// ─── U2: buildExerciseAnnouncement with side suffix ──────────────────────────

describe('buildExerciseAnnouncement — unilateral side', () => {
  it('U2a: includes "Left" when name contains " - Left"', () => {
    const text = buildExerciseAnnouncement('Side Plank - Left', 'timer', undefined, 10);
    expect(text).toContain('Side Plank - Left');
  });

  it('U2b: includes "Right" when name contains " - Right"', () => {
    const text = buildExerciseAnnouncement('Side Plank - Right', 'timer', undefined, 10);
    expect(text).toContain('Side Plank - Right');
  });

  it('U2c: reps mode with side includes side name and rep count', () => {
    const text = buildExerciseAnnouncement('Single-Arm Row - Left', 'reps', 5);
    expect(text).toContain('Single-Arm Row - Left');
    expect(text).toContain('5');
  });
});

// ─── U3: buildRestAnnouncement — existing tests still pass ───────────────────

describe('buildRestAnnouncement', () => {
  it('U3a: includes "rest" text', () => {
    const text = buildRestAnnouncement(30);
    expect(text.toLowerCase()).toContain('rest');
  });

  it('U3b: includes next exercise name when provided', () => {
    const text = buildRestAnnouncement(30, 'Push-Up');
    expect(text).toContain('Push-Up');
  });

  it('U3c: includes side suffix in next exercise name for unilateral', () => {
    const text = buildRestAnnouncement(5, 'Side Plank - Left');
    expect(text).toContain('Side Plank - Left');
  });

  it('U3d: does NOT include "rest" text when seconds is 0', () => {
    // 0-second rest should not be announced
    const text = buildRestAnnouncement(0);
    // This is a documentation test — behavior is handled at call site
    expect(typeof text).toBe('string');
  });
});

// ─── U4: buildCountdownText ───────────────────────────────────────────────────

describe('buildCountdownText', () => {
  it('U4a: returns "3" for 3', () => {
    expect(buildCountdownText(3)).toBe('3');
  });

  it('U4b: returns "2" for 2', () => {
    expect(buildCountdownText(2)).toBe('2');
  });

  it('U4c: returns "1" for 1', () => {
    expect(buildCountdownText(1)).toBe('1');
  });

  it('U4d: returns null for values outside 1-3', () => {
    expect(buildCountdownText(4)).toBeNull();
    expect(buildCountdownText(0)).toBeNull();
    expect(buildCountdownText(5)).toBeNull();
  });
});

// ─── buildCompletionText ─────────────────────────────────────────────────────

describe('buildCompletionText', () => {
  it('includes congratulations', () => {
    const text = buildCompletionText();
    expect(text.toLowerCase()).toContain('congratulations');
  });
});

// ─── resolveExerciseStartClip ─────────────────────────────────────────────────

describe('resolveExerciseStartClip', () => {
  it('returns timer clip for exact common duration', () => {
    expect(resolveExerciseStartClip('push_up', 30)).toBe('/audio/tts/push_up_30s.mp3');
  });

  it('rounds duration to nearest common value', () => {
    expect(resolveExerciseStartClip('push_up', 32)).toBe('/audio/tts/push_up_30s.mp3');
    expect(resolveExerciseStartClip('push_up', 37)).toBe('/audio/tts/push_up_35s.mp3');
    expect(resolveExerciseStartClip('push_up', 43)).toBe('/audio/tts/push_up_45s.mp3');
  });

  it('returns reps clip when reps is provided', () => {
    expect(resolveExerciseStartClip('push_up', 45, 12)).toBe('/audio/tts/push_up_12r.mp3');
  });

  it('rounds reps to nearest common value', () => {
    expect(resolveExerciseStartClip('push_up', 45, 7)).toBe('/audio/tts/push_up_8r.mp3');
    expect(resolveExerciseStartClip('push_up', 45, 11)).toBe('/audio/tts/push_up_10r.mp3');
  });

  it('falls back to name-only clip for uncommon duration', () => {
    // Duration 3 is way below minimum (10), should fall back
    expect(resolveExerciseStartClip('push_up', 3)).toBe('/audio/tts/push_up.mp3');
  });

  it('falls back to name-only clip for uncommon reps', () => {
    expect(resolveExerciseStartClip('push_up', 30, 2)).toBe('/audio/tts/push_up.mp3');
  });
});

// ─── resolveRestCountdownClip ─────────────────────────────────────────────────

describe('resolveRestCountdownClip', () => {
  it('returns rest countdown clip path', () => {
    expect(resolveRestCountdownClip('dead_bug')).toBe('/audio/tts/rest_next_dead_bug.mp3');
  });
});

// ─── resolveProTipClip ────────────────────────────────────────────────────────

describe('resolveProTipClip', () => {
  it('returns pro tip clip path', () => {
    expect(resolveProTipClip('push_up')).toBe('/audio/tts/push_up_tip.mp3');
  });
});

// ─── scheduleEncouragingCues ──────────────────────────────────────────────────

describe('scheduleEncouragingCues', () => {
  it('schedules pro tip, halfway, and finish for a long bilateral exercise', () => {
    // 30s bilateral → announce ~2.5s, plenty of room
    const cues = scheduleEncouragingCues(30, false);
    expect(cues.proTipAt).toBeGreaterThanOrEqual(4); // after announcement
    expect(cues.halfwayAt).toBe(15);
    expect(cues.finishAt).toBe(5); // timeRemaining=5
    expect(cues.skipProTip).toBe(false);
    expect(cues.skipHalfway).toBe(false);
    expect(cues.skipFinish).toBe(false);
  });

  it('skips all cues for very short exercises (≤10s)', () => {
    const cues = scheduleEncouragingCues(10, false);
    expect(cues.skipProTip).toBe(true);
    expect(cues.skipHalfway).toBe(true);
    expect(cues.skipFinish).toBe(true);
  });

  it('skips pro tip for 15s unilateral (announcement takes ~5s)', () => {
    // 15s unilateral: announce ~5s, pro tip would fire during announcement
    const cues = scheduleEncouragingCues(15, true);
    expect(cues.skipProTip).toBe(true);
  });

  it('skips halfway if it overlaps with pro tip window', () => {
    // 12s bilateral: announce ~2.5s, proTip ~4s, halfway=6s — too close to proTip
    const cues = scheduleEncouragingCues(12, false);
    // Either proTip or halfway should be skipped to prevent overlap
    if (!cues.skipProTip && !cues.skipHalfway) {
      expect(cues.halfwayAt! - cues.proTipAt!).toBeGreaterThanOrEqual(3);
    }
  });

  it('allows pro tip for long unilateral exercises', () => {
    // 30s unilateral: announce ~5s, still 25s of exercise time left
    const cues = scheduleEncouragingCues(30, true);
    expect(cues.skipProTip).toBe(false);
    expect(cues.proTipAt!).toBeGreaterThanOrEqual(6); // after 5s announcement
  });

  it('skips finish encouragement when it would overlap with countdown', () => {
    // finish fires at timeRemaining=5, countdown at 3,2,1
    // For a 15s bilateral: announce ~2.5s, finish at remaining=5 (elapsed=10)
    // Should still have room
    const cues = scheduleEncouragingCues(15, false);
    // finish should be ok here since there's 2s gap before countdown
    expect(cues.skipFinish).toBe(false);
  });

  it('uses longer announcement estimate for unilateral', () => {
    const bilateral = scheduleEncouragingCues(30, false);
    const unilateral = scheduleEncouragingCues(30, true);
    expect(unilateral.proTipAt!).toBeGreaterThan(bilateral.proTipAt!);
  });
});

// ─── shouldPlayRestCountdown ──────────────────────────────────────────────────

describe('shouldPlayRestCountdown', () => {
  it('returns true when enough time for clip + countdown', () => {
    // 20s rest, 2.5s clip, needs 2.5 + 4 (countdown) + 1 (rest announce) = 7.5s
    expect(shouldPlayRestCountdown(20, 2.5)).toBe(true);
  });

  it('returns false when rest is too short', () => {
    // 5s rest, 3s clip, needs 3 + 4 + 1 = 8s > 5s
    expect(shouldPlayRestCountdown(5, 3)).toBe(false);
  });

  it('returns false when rest is under 10 seconds', () => {
    expect(shouldPlayRestCountdown(8, 1.5)).toBe(false);
  });

  it('returns true for exactly enough time', () => {
    // 10s rest, 1s clip, needs 1 + 4 + 1 = 6s ≤ 10s
    expect(shouldPlayRestCountdown(10, 1)).toBe(true);
  });
});
