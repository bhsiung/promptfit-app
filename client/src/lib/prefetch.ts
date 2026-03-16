/**
 * Workout Asset Prefetch — PRD2 (TTS) + PRD3 (Animation)
 *
 * Pure builder functions (testable) + side-effect injector.
 * Call prefetchWorkoutAssets(steps) during the get_ready countdown to warm
 * the browser cache before any exercise fires.
 *
 * Uses <link rel="preload"> — browser-native, respects HTTP cache headers,
 * no duplicate fetches if asset is already cached.
 */

import { getActiveFrames } from './imageAssets';
import type { InternalStep } from '@/hooks/useWorkoutPlayer';

// ─── Static TTS phrase clips — always needed for every workout ───────────────

const STATIC_TTS_CLIPS = [
  '/audio/tts/phrase_get_ready.mp3',
  '/audio/tts/phrase_rest.mp3',
  '/audio/tts/phrase_1.mp3',
  '/audio/tts/phrase_2.mp3',
  '/audio/tts/phrase_3.mp3',
  '/audio/tts/phrase_complete.mp3',
  '/audio/tts/phrase_left.mp3',
  '/audio/tts/phrase_right.mp3',
];

// ─── Pure builders (testable) ────────────────────────────────────────────────

/**
 * Returns the full list of TTS MP3 URLs to prefetch for a workout.
 * Includes all static phrase clips + one clip per unique exercise_id.
 */
export function buildTTSPrefetchUrls(steps: InternalStep[]): string[] {
  const urls = new Set<string>(STATIC_TTS_CLIPS);
  for (const step of steps) {
    urls.add(`/audio/tts/${step.exercise_id}.mp3`);
  }
  return Array.from(urls);
}

/**
 * Returns all animation frame image URLs (mobile_1x) to prefetch.
 * Handles bilateral and unilateral exercises; deduplicates by exercise+side.
 */
export function buildAnimationPrefetchUrls(steps: InternalStep[]): string[] {
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const step of steps) {
    const key = `${step.exercise_id}:${step._side ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const frames = getActiveFrames(step.exercise_id, step._side);
    for (const frame of frames) {
      if (!urls.includes(frame.mobile_1x)) {
        urls.push(frame.mobile_1x);
      }
    }
  }

  return urls;
}

// ─── Side-effect injector ─────────────────────────────────────────────────────

function injectPreloadLink(href: string, as: 'audio' | 'image'): void {
  if (typeof document === 'undefined') return;
  // Skip if already injected
  if (document.querySelector(`link[rel="preload"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = as;
  link.href = href;
  document.head.appendChild(link);
}

/**
 * Prefetch all TTS clips + animation frames for a workout.
 * Safe to call multiple times — duplicates are skipped.
 * Call this during the get_ready countdown (5s window before first exercise).
 */
export function prefetchWorkoutAssets(steps: InternalStep[]): void {
  for (const url of buildTTSPrefetchUrls(steps)) {
    injectPreloadLink(url, 'audio');
  }
  for (const url of buildAnimationPrefetchUrls(steps)) {
    injectPreloadLink(url, 'image');
  }
}
