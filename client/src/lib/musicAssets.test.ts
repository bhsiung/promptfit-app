import { describe, it, expect } from 'vitest';
import { MUSIC_TRACKS, getTracksByCategory, getTrackById } from './musicAssets';

describe('musicAssets', () => {
  describe('MUSIC_TRACKS', () => {
    it('contains main + stretch tracks', () => {
      const main = MUSIC_TRACKS.filter((t) => t.category === 'main');
      const stretch = MUSIC_TRACKS.filter((t) => t.category === 'stretch');
      expect(main.length).toBeGreaterThan(0);
      expect(stretch.length).toBeGreaterThan(0);
    });

    it('every track has a unique id', () => {
      const ids = MUSIC_TRACKS.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('every src points to /audio/music/{category}/{id}.m4a', () => {
      for (const t of MUSIC_TRACKS) {
        expect(t.src).toBe(`/audio/music/${t.category}/${t.id}.m4a`);
      }
    });
  });

  describe('getTracksByCategory', () => {
    it('returns only tracks in the given category', () => {
      const main = getTracksByCategory('main');
      expect(main.length).toBeGreaterThan(0);
      expect(main.every((t) => t.category === 'main')).toBe(true);
    });
  });

  describe('getTrackById', () => {
    it('returns the matching track', () => {
      const sample = MUSIC_TRACKS[0];
      expect(getTrackById(sample.id)).toEqual(sample);
    });

    it('returns undefined for an unknown id', () => {
      expect(getTrackById('does-not-exist')).toBeUndefined();
    });
  });
});
