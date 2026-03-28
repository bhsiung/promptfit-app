/**
 * prefetch — unit tests
 *
 * TDD: Tests written FIRST. These guard the URL-building contracts so
 * the prefetch logic is correct regardless of how <link> injection works.
 */

// @vitest-environment jsdom

import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { buildTTSPrefetchUrls, buildAnimationPrefetchUrls, prefetchWorkoutAssets } from './prefetch';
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
    const unique = new Set(urls);
    expect(unique.size).toBe(urls.length);
  });

  it('handles left and right sides independently', () => {
    const left = buildAnimationPrefetchUrls([makeStep('reverse_lunge', 'left')]);
    const right = buildAnimationPrefetchUrls([makeStep('reverse_lunge', 'right')]);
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

// ─── injectPreloadLink (via prefetchWorkoutAssets) ───────────────────────────

describe('prefetchWorkoutAssets', () => {
  let appendChildSpy: ReturnType<typeof vi.fn>;
  let querySelectorSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    appendChildSpy = vi.fn();
    querySelectorSpy = vi.fn().mockReturnValue(null); // no existing preloads

    vi.stubGlobal('document', {
      querySelector: querySelectorSpy,
      createElement: vi.fn().mockImplementation(() => ({
        rel: '',
        as: '',
        href: '',
      })),
      head: {
        appendChild: appendChildSpy,
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('injects preload links for TTS and animation assets', () => {
    const steps = [makeStep('push_up')];
    prefetchWorkoutAssets(steps);
    // Should inject links for static TTS clips + exercise clip + animation frames
    expect(appendChildSpy).toHaveBeenCalled();
    const callCount = appendChildSpy.mock.calls.length;
    // At least 8 static + 1 exercise + 2 animation frames = 11
    expect(callCount).toBeGreaterThanOrEqual(11);
  });

  it('skips already-injected links', () => {
    // Simulate that a link already exists
    querySelectorSpy.mockReturnValue({ rel: 'preload' });
    const steps = [makeStep('push_up')];
    prefetchWorkoutAssets(steps);
    // Nothing should be appended since all links "already exist"
    expect(appendChildSpy).not.toHaveBeenCalled();
  });

  it('injects audio preloads with as="audio" and image preloads with as="image"', () => {
    const createdLinks: Array<{ rel: string; as: string; href: string }> = [];
    vi.stubGlobal('document', {
      querySelector: vi.fn().mockReturnValue(null),
      createElement: vi.fn().mockImplementation(() => {
        const link = { rel: '', as: '', href: '' };
        createdLinks.push(link);
        return link;
      }),
      head: {
        appendChild: vi.fn(),
      },
    });

    const steps = [makeStep('push_up')];
    prefetchWorkoutAssets(steps);

    const audioLinks = createdLinks.filter(l => l.as === 'audio');
    const imageLinks = createdLinks.filter(l => l.as === 'image');
    expect(audioLinks.length).toBeGreaterThan(0);
    expect(imageLinks.length).toBeGreaterThan(0);
  });

  it('sets correct rel and href on created links', () => {
    const createdLinks: Array<{ rel: string; as: string; href: string }> = [];
    vi.stubGlobal('document', {
      querySelector: vi.fn().mockReturnValue(null),
      createElement: vi.fn().mockImplementation(() => {
        const link = { rel: '', as: '', href: '' };
        createdLinks.push(link);
        return link;
      }),
      head: {
        appendChild: vi.fn(),
      },
    });

    const steps = [makeStep('push_up')];
    prefetchWorkoutAssets(steps);

    for (const link of createdLinks) {
      expect(link.rel).toBe('preload');
      expect(link.href).toBeTruthy();
    }
  });
});

// ─── injectPreloadLink SSR guard ─────────────────────────────────────────────

describe('prefetchWorkoutAssets — SSR (no document)', () => {
  it('does not throw when document is undefined', () => {
    // In vitest with jsdom, document exists. We simulate SSR by temporarily
    // removing it.
    const origDoc = globalThis.document;
    // @ts-expect-error - simulating SSR
    delete globalThis.document;

    expect(() => prefetchWorkoutAssets([makeStep('push_up')])).not.toThrow();

    globalThis.document = origDoc;
  });
});
