/**
 * Unit tests for utils.ts — cn() className merger
 */

import { describe, it, expect } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('returns empty string for no arguments', () => {
    expect(cn()).toBe('');
  });

  it('passes through a single class string', () => {
    expect(cn('text-red-500')).toBe('text-red-500');
  });

  it('merges multiple class strings', () => {
    const result = cn('px-4', 'py-2');
    expect(result).toContain('px-4');
    expect(result).toContain('py-2');
  });

  it('deduplicates conflicting Tailwind classes (last wins)', () => {
    const result = cn('px-4', 'px-8');
    expect(result).toBe('px-8');
    expect(result).not.toContain('px-4');
  });

  it('handles conditional classes via clsx-style arrays', () => {
    const result = cn('base', false && 'hidden', 'visible');
    expect(result).toContain('base');
    expect(result).toContain('visible');
    expect(result).not.toContain('hidden');
  });

  it('handles undefined and null inputs gracefully', () => {
    const result = cn('base', undefined, null, 'extra');
    expect(result).toContain('base');
    expect(result).toContain('extra');
  });

  it('handles object syntax from clsx', () => {
    const result = cn({ 'bg-red-500': true, 'bg-blue-500': false });
    expect(result).toBe('bg-red-500');
  });

  it('merges tailwind color conflicts correctly', () => {
    const result = cn('text-red-500', 'text-blue-500');
    expect(result).toBe('text-blue-500');
  });
});
