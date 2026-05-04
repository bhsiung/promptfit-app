/**
 * @vitest-environment jsdom
 *
 * WorkoutMusicPlayer tests.
 *
 * Uses a FakeAudio to stand in for HTMLAudioElement (jsdom's Audio doesn't
 * actually fire 'ended', and we want deterministic shuffle assertions).
 *
 * Crossfades are configured to 0ms so transitions are instant in tests.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WorkoutMusicPlayer, type AudioLike } from './musicPlayer';
import { getTracksByCategory } from './musicAssets';

class FakeAudio implements AudioLike {
  src = '';
  volume = 1;
  currentTime = 0;
  paused = true;
  loop = false;
  private listeners: Record<string, Array<() => void>> = {};

  constructor(src: string) {
    this.src = src;
  }
  async play() {
    this.paused = false;
  }
  pause() {
    this.paused = true;
  }
  addEventListener(event: string, handler: () => void) {
    (this.listeners[event] ||= []).push(handler);
  }
  removeEventListener(event: string, handler: () => void) {
    this.listeners[event] = (this.listeners[event] || []).filter((h) => h !== handler);
  }
  /** Test helper: simulate the audio reaching the end. */
  fireEnded() {
    (this.listeners['ended'] || []).slice().forEach((h) => h());
  }
}

function makePlayer() {
  const created: FakeAudio[] = [];
  const player = new WorkoutMusicPlayer({
    audioFactory: (src) => {
      const a = new FakeAudio(src);
      created.push(a);
      return a;
    },
    crossfadeMs: 0,
    fadeOutMs: 0,
    duckFadeMs: 0,
    unduckFadeMs: 0,
    baseVolume: 0.4,
    duckedVolume: 0.08,
  });
  return { player, created };
}

describe('WorkoutMusicPlayer', () => {
  describe('start', () => {
    it('creates audio with a track from the requested category', () => {
      const { player, created } = makePlayer();
      player.start('main');
      expect(created).toHaveLength(1);
      expect(created[0].src).toContain('/audio/music/main/');
      expect(created[0].paused).toBe(false);
    });

    it('plays at base volume', () => {
      const { player, created } = makePlayer();
      player.start('main');
      expect(created[0].volume).toBeCloseTo(0.4, 5);
    });

    it('does not create a new audio if started twice with same category', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.start('main');
      expect(created).toHaveLength(1);
    });

    it('switches when started with a different category', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.start('stretch');
      expect(created.length).toBeGreaterThanOrEqual(2);
      const last = created[created.length - 1];
      expect(last.src).toContain('/audio/music/stretch/');
    });
  });

  describe('switchTo', () => {
    it('is a no-op when target equals current category', () => {
      const { player, created } = makePlayer();
      player.start('main');
      const before = created.length;
      player.switchTo('main');
      expect(created.length).toBe(before);
    });

    it('crossfades to a track from the new category', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.switchTo('stretch');
      // After crossfade=0ms: old paused, new playing
      const last = created[created.length - 1];
      expect(last.src).toContain('/audio/music/stretch/');
      expect(last.paused).toBe(false);
      expect(created[0].paused).toBe(true);
    });
  });

  describe('shuffle queue', () => {
    it('does not repeat tracks within a category until all have played', () => {
      const { player, created } = makePlayer();
      const mainCount = getTracksByCategory('main').length;

      player.start('main');
      const seen = new Set<string>();
      seen.add(created[0].src);

      // Fire ended on the most recent track repeatedly until we've heard all
      for (let i = 0; i < mainCount - 1; i++) {
        const last = created[created.length - 1];
        last.fireEnded();
        seen.add(created[created.length - 1].src);
      }

      expect(seen.size).toBe(mainCount);
    });

    it('reshuffles after exhausting the queue (loops indefinitely)', () => {
      const { player, created } = makePlayer();
      const mainCount = getTracksByCategory('main').length;

      player.start('main');
      // Cycle through all tracks once
      for (let i = 0; i < mainCount; i++) {
        const last = created[created.length - 1];
        last.fireEnded();
      }
      // Should have created mainCount + 1 audios (initial + after each ended)
      expect(created.length).toBe(mainCount + 1);
      // The wrap-around track is still in /main/
      expect(created[created.length - 1].src).toContain('/audio/music/main/');
    });
  });

  describe('pause / resume', () => {
    it('pause() pauses the current audio', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.pause();
      expect(created[0].paused).toBe(true);
    });

    it('resume() resumes the current audio', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.pause();
      player.resume();
      expect(created[0].paused).toBe(false);
    });

    it('resume() is a no-op when nothing has started', () => {
      const { player, created } = makePlayer();
      player.resume();
      expect(created).toHaveLength(0);
    });
  });

  describe('duck / unduck', () => {
    it('duck() lowers the current volume', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.duck();
      expect(created[0].volume).toBeCloseTo(0.08, 5);
    });

    it('unduck() restores base volume', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.duck();
      player.unduck();
      expect(created[0].volume).toBeCloseTo(0.4, 5);
    });

    it('ducking persists across track changes', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.duck();
      // Trigger track end → next track should also be ducked
      created[0].fireEnded();
      const next = created[created.length - 1];
      expect(next.volume).toBeCloseTo(0.08, 5);
    });
  });

  describe('stop', () => {
    it('pauses current audio and clears the track', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.stop();
      expect(created[0].paused).toBe(true);
      expect(player.getCurrentTrack()).toBeNull();
      expect(player.getCategory()).toBeNull();
    });

    it('start() works again after stop()', () => {
      const { player, created } = makePlayer();
      player.start('main');
      player.stop();
      player.start('stretch');
      const last = created[created.length - 1];
      expect(last.src).toContain('/audio/music/stretch/');
      expect(last.paused).toBe(false);
    });
  });

  describe('crossfade with non-zero duration', () => {
    it('fades old track to 0 and new track up to base over crossfade window', () => {
      vi.useFakeTimers();
      try {
        const created: FakeAudio[] = [];
        const player = new WorkoutMusicPlayer({
          audioFactory: (src) => {
            const a = new FakeAudio(src);
            created.push(a);
            return a;
          },
          crossfadeMs: 100, // short but non-zero
          fadeOutMs: 0,
          duckFadeMs: 100,
          unduckFadeMs: 100,
          baseVolume: 0.4,
          duckedVolume: 0.08,
        });

        player.start('main');
        const first = created[0];
        // First track loads with crossfadeMs=0 internally → instant base volume
        expect(first.volume).toBeCloseTo(0.4, 5);

        player.switchTo('stretch');
        const second = created[created.length - 1];
        // Right after switchTo: new track is at volume 0, fading up
        expect(second.volume).toBe(0);

        // Halfway through the crossfade
        vi.advanceTimersByTime(50);
        expect(second.volume).toBeGreaterThan(0);
        expect(second.volume).toBeLessThan(0.4);
        expect(first.volume).toBeGreaterThan(0);
        expect(first.volume).toBeLessThan(0.4);

        // Past completion
        vi.advanceTimersByTime(100);
        expect(second.volume).toBeCloseTo(0.4, 5);
        expect(first.volume).toBeCloseTo(0, 5);
        expect(first.paused).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });

    it('duck() ramps volume over duckFadeMs > 0', () => {
      vi.useFakeTimers();
      try {
        const created: FakeAudio[] = [];
        const player = new WorkoutMusicPlayer({
          audioFactory: (src) => {
            const a = new FakeAudio(src);
            created.push(a);
            return a;
          },
          crossfadeMs: 0,
          fadeOutMs: 0,
          duckFadeMs: 80,
          unduckFadeMs: 0,
          baseVolume: 0.4,
          duckedVolume: 0.08,
        });

        player.start('main');
        const a = created[0];
        expect(a.volume).toBeCloseTo(0.4, 5);

        player.duck();
        // Drive past the 80ms duck window so the final tick lands volume at target
        vi.advanceTimersByTime(150);
        expect(a.volume).toBeCloseTo(0.08, 5);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('isPlaying', () => {
    it('returns false before start', () => {
      const { player } = makePlayer();
      expect(player.isPlaying()).toBe(false);
    });

    it('returns true after start', () => {
      const { player } = makePlayer();
      player.start('main');
      expect(player.isPlaying()).toBe(true);
    });

    it('returns false after pause', () => {
      const { player } = makePlayer();
      player.start('main');
      player.pause();
      expect(player.isPlaying()).toBe(false);
    });
  });

  describe('getCurrentTrack / getCategory', () => {
    it('returns null before start', () => {
      const { player } = makePlayer();
      expect(player.getCurrentTrack()).toBeNull();
      expect(player.getCategory()).toBeNull();
    });

    it('reflects current playback state', () => {
      const { player } = makePlayer();
      player.start('main');
      expect(player.getCategory()).toBe('main');
      expect(player.getCurrentTrack()?.category).toBe('main');
    });
  });
});
