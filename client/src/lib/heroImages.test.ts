/**
 * heroImages — unit tests
 * TDD: tests written FIRST (red), then implementation follows.
 */

import { describe, expect, it } from 'vitest';
import {
  getExerciseCharacter,
  getExerciseHeroImage,
  HERO_FALLBACK,
} from './heroImages';

// ─── getExerciseCharacter ─────────────────────────────────────────────────────

describe('getExerciseCharacter', () => {
  it('returns male for push (upper body)', () => {
    expect(getExerciseCharacter('push')).toBe('male');
  });

  it('returns male for pull (upper body)', () => {
    expect(getExerciseCharacter('pull')).toBe('male');
  });

  it('returns female for lower', () => {
    expect(getExerciseCharacter('lower')).toBe('female');
  });

  it('returns female for core', () => {
    expect(getExerciseCharacter('core')).toBe('female');
  });

  it('returns female for conditioning (whole body)', () => {
    expect(getExerciseCharacter('conditioning')).toBe('female');
  });
});

// ─── getExerciseHeroImage ─────────────────────────────────────────────────────

describe('getExerciseHeroImage', () => {
  it('HERO_FALLBACK is the reverse_lunge hero path', () => {
    expect(HERO_FALLBACK).toBe('/exercise-reverse-lunge-hero.jpg');
  });

  it('returns the specific hero path for reverse_lunge', () => {
    expect(getExerciseHeroImage('reverse_lunge')).toBe('/exercise-reverse-lunge-hero.jpg');
  });

  it('returns the fallback for bodyweight_squat (no hero yet)', () => {
    expect(getExerciseHeroImage('bodyweight_squat')).toBe(HERO_FALLBACK);
  });

  it('returns the fallback for push_up (no hero yet)', () => {
    expect(getExerciseHeroImage('push_up')).toBe(HERO_FALLBACK);
  });

  it('returns the fallback for any unknown exercise id', () => {
    expect(getExerciseHeroImage('nonexistent_exercise')).toBe(HERO_FALLBACK);
  });

  it('returns a non-empty string for every call', () => {
    for (const id of ['pull_up', 'plank', 'burpee', 'reverse_lunge']) {
      const path = getExerciseHeroImage(id);
      expect(typeof path).toBe('string');
      expect(path.length).toBeGreaterThan(0);
    }
  });
});
