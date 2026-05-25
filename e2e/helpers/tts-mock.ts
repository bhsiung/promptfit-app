/**
 * TTS mock helper for e2e tests.
 *
 * Replaces window.Audio + window.speechSynthesis with no-op classes that
 * log invoked sources to window.__ttsLog. This:
 *   1. Stops the browser from issuing fetch() for /audio/*.mp3 clips
 *   2. Stops Audio HTMLElements from accumulating in the page
 *
 * Both behaviors mattered for the cumulative-load flake (memory:
 * project_e2e_flaky_tests.md) — running 60+ heavy loadWorkout tests in
 * sequence would saturate wrangler/miniflare and start timing out the
 * navigation of test #65+. With audio fetches + Audio objects gone, the
 * per-test footprint drops dramatically.
 *
 * Tests can still assert TTS *intent* via getTTSLog(page).
 */

import type { Page } from '@playwright/test';

export async function injectTTSMock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    (window as any).__ttsLog = [];

    // Mock speechSynthesis (fallback path — still intercepted for safety)
    const mockSynth = {
      cancel: () => {},
      speak: (utterance: SpeechSynthesisUtterance) => {
        (window as any).__ttsLog.push(utterance.text);
      },
      getVoices: () => [],
      speaking: false, pending: false, paused: false, onvoiceschanged: null,
      pause: () => {}, resume: () => {},
      addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
    };
    Object.defineProperty(window, 'speechSynthesis', { get: () => mockSynth, configurable: true });
    (window as any).SpeechSynthesisUtterance = class {
      text: string; lang = 'en-US'; rate = 1; pitch = 1; volume = 1; voice = null;
      constructor(text: string) { this.text = text; }
    };

    // Mock Audio (primary MP3 path) — log the src so assertions can inspect filenames.
    // Crucially: never instantiates a real HTMLAudioElement, never triggers a network fetch.
    //
    // onended firing rules:
    //   - TTS clips (/audio/tts/...) DO fire onended — playClipThen() depends on
    //     this to chain unilateral side announcements ("Left." → exercise name).
    //   - Other clips (e.g. /audio/music/...) do NOT fire onended — would cause
    //     infinite recursion in useWorkoutMusic.playNext (each "track" ends
    //     instantly under the mock, scheduling the next, ad infinitum until
    //     the JS stack blows).
    //   - Async via queueMicrotask so chained TTS doesn't recurse synchronously.
    //
    // pause() / removeEventListener() must clear onended so a queued microtask
    // does NOT fire after a real HTMLAudioElement would have suppressed 'ended'.
    // Real Audio: pause() prevents 'ended' from firing. Without this, a test
    // that cancels mid-clip (cancelSpeech / playClip replacement) would see a
    // stale onended fire and trigger a chained clip the app already cancelled.
    (window as any).Audio = class MockAudio {
      src: string;
      onended: (() => void) | null = null;
      constructor(src: string) { this.src = src; }
      play() {
        (window as any).__ttsLog.push(this.src);
        const isTTS = this.src.includes('/audio/tts/');
        if (isTTS && this.onended) {
          // Snapshot onended at play-time; re-check on the microtask so pause()
          // that nulls onended in the meantime cancels the callback.
          queueMicrotask(() => { if (this.onended) this.onended(); });
        }
        return Promise.resolve();
      }
      pause() { this.onended = null; }
      addEventListener(evt: string, fn: () => void) {
        if (evt === 'ended') this.onended = fn;
      }
      removeEventListener(evt: string, fn: () => void) {
        if (evt === 'ended' && this.onended === fn) this.onended = null;
      }
    };
  });
}

export async function getTTSLog(page: Page): Promise<string[]> {
  return page.evaluate(() => (window as any).__ttsLog ?? []);
}
