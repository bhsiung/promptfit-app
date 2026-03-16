/**
 * prefetch — unit tests
 *
 * TDD: Tests written FIRST. These guard the URL-building contracts so
 * the prefetch logic is correct regardless of how <link> injection works.
 */

import { describe, expect, it } from 'vitest';
import { buildTTSPrefetchUrls, buildAnimationPrefetchUrls } from './prefetch';
import type { InternalStep } from '@/hooks/useWorkoutPlayer';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeStep(exercise_id: string, side?: 'left' | 'right'): InternalStep {
  return {
    exercise_id,
    duration_sec: 30,
    sets: 1,
    rest_after_sec: 15,
    set_rest_sec: 0,
    _side: side,
  };
}

// ─── buildTTSPrefetchUrls ─────────────────────────────────────────────────────

describe('buildTTSPrefetchUrls', () => {
  it('always includes all 8 static phrase clips', () => {
    const urls = buildTTSPrefetchUrls([]);
    const staticPhrases = [
      '/audio/tts/phrase_get_ready.mp3',
      '/audio/tts/phrase_rest.mp3',
      '/audio/tts/phrase_1.mp3',
      '/audio/tts/phrase_2.mp3',
      '/audio/tts/phrase_3.mp3',
      '/audio/tts/phrase_complete.mp3',
      '/audio/tts/phrase_left.mp3',
      '/audio/tts/phrase_right.mp3',
    ];
    for (const phrase of staticPhrases) {
      expect(urls).toContain(phrase);
    }
  });

  it('includes exercise clip for each step', () => {
    const steps = [makeStep('push_up'), makeStep('squat_jump')];
    const urls = buildTTSPrefetchUrls(steps);
    expect(urls).toContain('/audio/tts/push_up.mp3');
    expect(urls).toContain('/audio/tts/squat_jump.mp3');
  });

  it('deduplicates repeated exercises', () => {
    const steps = [makeStep('push_up'), makeStep('push_up'), makeStep('push_up')];
    const urls = buildTTSPrefetchUrls(steps);
    const pushUpUrls = urls.filter(u => u === '/audio/tts/push_up.mp3');
    expect(pushUpUrls).toHaveLength(1);
  });

  it('deduplicates across sides — same exercise left+right = one clip', () => {
    const steps = [makeStep('reverse_lunge', 'left'), makeStep('reverse_lunge', 'right')];
    const urls = buildTTSPrefetchUrls(steps);
    const lunge = urls.filter(u => u === '/audio/tts/reverse_lunge.mp3');
    expect(lunge).toHaveLength(1);
  });

  it('returns only strings that look like /audio/tts/*.mp3', () => {
    const urls = buildTTSPrefetchUrls([makeStep('goblet_squat')]);
    for (const url of urls) {
      expect(url).toMatch(/^\/audio\/tts\/.+\.mp3$/);
    }
  });
});

// ─── buildAnimationPrefetchUrls ───────────────────────────────────────────────

describe('buildAnimationPrefetchUrls', () => {
  it('returns at least 2 URLs for a bilateral exercise', () => {
    const steps = [makeStep('push_up')];
    const urls = buildAnimationPrefetchUrls(steps);
    expect(urls.length).toBeGreaterThanOrEqual(2);
  });

  it('returns 4 URLs for reverse_lunge left (4-frame exercise)', () => {
    const steps = [makeStep('reverse_lunge', 'left')];
    const urls = buildAnimationPrefetchUrls(steps);
    expect(urls).toHaveLength(4);
  });

  it('deduplicates frames across repeated steps', () => {
    const steps = [makeStep('push_up'), makeStep('push_up')];
    const urls = buildAnimationPrefetchUrls(steps);
    // push_up has 2 frames — should not be doubled
    const unique = new Set(urls);
    expect(unique.size).toBe(urls.length);
  });

  it('handles left and right sides independently', () => {
    const left = buildAnimationPrefetchUrls([makeStep('reverse_lunge', 'left')]);
    const right = buildAnimationPrefetchUrls([makeStep('reverse_lunge', 'right')]);
    // Left and right should have different frame URLs
    expect(left[0]).not.toBe(right[0]);
  });

  it('returns only non-empty strings', () => {
    const urls = buildAnimationPrefetchUrls([makeStep('dead_bug')]);
    for (const url of urls) {
      expect(typeof url).toBe('string');
      expect(url.length).toBeGreaterThan(0);
    }
  });
});
