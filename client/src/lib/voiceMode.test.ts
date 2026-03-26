/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeEach } from 'vitest';
import {
  getVoiceMode,
  setVoiceMode,
  getHalfwayClip,
  getFinishClip,
  getRestClip,
  getCompleteClip,
  _resetTracking,
} from './voiceMode';

describe('voiceMode', () => {
  beforeEach(() => {
    localStorage.clear();
    _resetTracking();
  });

  describe('getVoiceMode / setVoiceMode', () => {
    it('defaults to "default" when nothing stored', () => {
      expect(getVoiceMode()).toBe('default');
    });

    it('returns "encouraging" after setting it', () => {
      setVoiceMode('encouraging');
      expect(getVoiceMode()).toBe('encouraging');
    });

    it('returns "default" after setting back to default', () => {
      setVoiceMode('encouraging');
      setVoiceMode('default');
      expect(getVoiceMode()).toBe('default');
    });

    it('removes localStorage key when set to default', () => {
      setVoiceMode('encouraging');
      expect(localStorage.getItem('workout_voice_mode')).toBe('encouraging');
      setVoiceMode('default');
      expect(localStorage.getItem('workout_voice_mode')).toBeNull();
    });

    it('falls back to default for unknown stored values', () => {
      localStorage.setItem('workout_voice_mode', 'unknown_mode');
      expect(getVoiceMode()).toBe('default');
    });
  });

  describe('random clip selection', () => {
    it('getHalfwayClip returns a valid clip id', () => {
      const clip = getHalfwayClip();
      expect(clip).toMatch(/^encourage_halfway_\d+$/);
    });

    it('getFinishClip returns a valid clip id', () => {
      const clip = getFinishClip();
      expect(clip).toMatch(/^encourage_finish_\d+$/);
    });

    it('getRestClip returns a valid clip id', () => {
      const clip = getRestClip();
      expect(clip).toMatch(/^encourage_rest_\d+$/);
    });

    it('getCompleteClip returns a valid clip id', () => {
      const clip = getCompleteClip();
      expect(clip).toMatch(/^encourage_complete_\d+$/);
    });

    it('avoids repeating the same halfway clip back-to-back', () => {
      // Call enough times that if no repeat logic, we'd almost certainly get a repeat
      const clips: string[] = [];
      for (let i = 0; i < 20; i++) {
        clips.push(getHalfwayClip());
      }
      // Check no consecutive duplicates
      for (let i = 1; i < clips.length; i++) {
        expect(clips[i]).not.toBe(clips[i - 1]);
      }
    });

    it('avoids repeating the same finish clip back-to-back', () => {
      const clips: string[] = [];
      for (let i = 0; i < 20; i++) {
        clips.push(getFinishClip());
      }
      for (let i = 1; i < clips.length; i++) {
        expect(clips[i]).not.toBe(clips[i - 1]);
      }
    });

    it('avoids repeating the same rest clip back-to-back', () => {
      const clips: string[] = [];
      for (let i = 0; i < 20; i++) {
        clips.push(getRestClip());
      }
      for (let i = 1; i < clips.length; i++) {
        expect(clips[i]).not.toBe(clips[i - 1]);
      }
    });
  });
});
