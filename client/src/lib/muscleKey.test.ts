import { describe, it, expect } from 'vitest';
import { muscleKey } from './muscleKey';

describe('muscleKey', () => {
  it('converts PascalCase to camelCase', () => {
    expect(muscleKey('Quadriceps')).toBe('quadriceps');
    expect(muscleKey('HipFlexors')).toBe('hipFlexors');
    expect(muscleKey('Glutes')).toBe('glutes');
  });

  it('converts space-separated words to camelCase', () => {
    expect(muscleKey('Hip Flexors')).toBe('hipFlexors');
    expect(muscleKey('Pec Major')).toBe('pecMajor');
    expect(muscleKey('Lower Back')).toBe('lowerBack');
  });

  it('handles single lowercase words', () => {
    expect(muscleKey('quads')).toBe('quads');
    expect(muscleKey('back')).toBe('back');
  });

  it('handles multiple spaces between words', () => {
    expect(muscleKey('Hip  Flexors')).toBe('hipFlexors');
    expect(muscleKey('Lower   Back')).toBe('lowerBack');
  });
});
