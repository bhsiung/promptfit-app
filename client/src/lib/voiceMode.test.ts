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
    it('defaults to "encouraging" when nothing stored', () => {
      expect(getVoiceMode()).toBe('encouraging');
    });

    it('returns "default" after setting it', () => {
      setVoiceMode('default');
      expect(getVoiceMode()).toBe('default');
    });

    it('returns "mute" after setting it', () => {
      setVoiceMode('mute');
      expect(getVoiceMode()).toBe('mute');
    });

    it('returns "encouraging" after setting back', () => {
      setVoiceMode('default');
      setVoiceMode('encouraging');
      expect(getVoiceMode()).toBe('encouraging');
    });

    it('persists all three modes to localStorage', () => {
      setVoiceMode('mute');
      expect(localStorage.getItem('workout_voice_mode')).toBe('mute');
      setVoiceMode('default');
      expect(localStorage.getItem('workout_voice_mode')).toBe('default');
      setVoiceMode('encouraging');
      expect(localStorage.getItem('workout_voice_mode')).toBe('encouraging');
    });

    it('falls back to encouraging for unknown stored values', () => {
      localStorage.setItem('workout_voice_mode', 'unknown_mode');
      expect(getVoiceMode()).toBe('encouraging');
    });

    it('isMuted returns true only for mute mode', () => {
      setVoiceMode('mute');
      expect(getVoiceMode() === 'mute').toBe(true);
      setVoiceMode('default');
      expect(getVoiceMode() === 'mute').toBe(false);
      setVoiceMode('encouraging');
      expect(getVoiceMode() === 'mute').toBe(false);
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
