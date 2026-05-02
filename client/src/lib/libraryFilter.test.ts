import { describe, it, expect } from 'vitest';
import { readFilterFromSearch, buildFilterUrl } from './libraryFilter';

describe('libraryFilter — readFilterFromSearch', () => {
  it('returns defaults for empty string', () => {
    expect(readFilterFromSearch('')).toEqual({ cat: 'all', q: '' });
  });

  it('returns defaults for missing params', () => {
    expect(readFilterFromSearch('?foo=bar')).toEqual({ cat: 'all', q: '' });
  });

  it('parses ?cat=push into push category', () => {
    expect(readFilterFromSearch('?cat=push')).toEqual({ cat: 'push', q: '' });
  });

  it('parses ?q=pull-up into search query', () => {
    expect(readFilterFromSearch('?q=pull-up')).toEqual({ cat: 'all', q: 'pull-up' });
  });

  it('parses both cat and q', () => {
    expect(readFilterFromSearch('?cat=lower&q=squat')).toEqual({ cat: 'lower', q: 'squat' });
  });

  it('rejects invalid category, falling back to all', () => {
    expect(readFilterFromSearch('?cat=bogus')).toEqual({ cat: 'all', q: '' });
  });

  it('accepts all valid categories', () => {
    for (const c of ['all', 'lower', 'push', 'pull', 'core', 'conditioning', 'stretch']) {
      expect(readFilterFromSearch(`?cat=${c}`).cat).toBe(c);
    }
  });

  it('handles search string without leading ?', () => {
    expect(readFilterFromSearch('cat=core&q=plank')).toEqual({ cat: 'core', q: 'plank' });
  });

  it('decodes URL-encoded q', () => {
    expect(readFilterFromSearch('?q=push%20up')).toEqual({ cat: 'all', q: 'push up' });
  });
});

describe('libraryFilter — buildFilterUrl', () => {
  it('returns bare pathname when both at default', () => {
    expect(buildFilterUrl('/library', 'all', '')).toBe('/library');
  });

  it('omits cat when "all"', () => {
    expect(buildFilterUrl('/library', 'all', 'squat')).toBe('/library?q=squat');
  });

  it('omits q when empty', () => {
    expect(buildFilterUrl('/library', 'push', '')).toBe('/library?cat=push');
  });

  it('emits both when both set', () => {
    expect(buildFilterUrl('/library', 'lower', 'squat')).toBe('/library?cat=lower&q=squat');
  });

  it('encodes spaces in q', () => {
    expect(buildFilterUrl('/library', 'all', 'push up')).toBe('/library?q=push+up');
  });

  it('preserves locale prefix in pathname', () => {
    expect(buildFilterUrl('/zh-TW/library', 'pull', '')).toBe('/zh-TW/library?cat=pull');
  });
});
