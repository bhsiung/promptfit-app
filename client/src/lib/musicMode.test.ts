/**
 * @vitest-environment jsdom
 *
 * musicMode tests — mirrors voiceMode.test.ts pattern.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { getMusicMode, setMusicMode } from './musicMode';

describe('musicMode', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getMusicMode', () => {
    it('returns "on" by default when nothing is stored', () => {
      expect(getMusicMode()).toBe('on');
    });

    it('returns the stored value when valid', () => {
      localStorage.setItem('workout_music_mode', 'off');
      expect(getMusicMode()).toBe('off');
    });

    it('falls back to "on" when stored value is unrecognized', () => {
      localStorage.setItem('workout_music_mode', 'garbage');
      expect(getMusicMode()).toBe('on');
    });
  });

  describe('setMusicMode', () => {
    it('persists the value to localStorage', () => {
      setMusicMode('off');
      expect(localStorage.getItem('workout_music_mode')).toBe('off');
    });

    it('round-trips via getMusicMode', () => {
      setMusicMode('off');
      expect(getMusicMode()).toBe('off');
      setMusicMode('on');
      expect(getMusicMode()).toBe('on');
    });
  });
});
