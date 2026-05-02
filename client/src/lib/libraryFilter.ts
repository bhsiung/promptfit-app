/**
 * libraryFilter — URL ↔ filter-state helpers for the /library page.
 *
 * Kept as pure functions so they're trivially unit-testable. The Library
 * component wires these to React state via useEffect.
 */

import type { ExerciseCategory } from '@/lib/exercises';

export const VALID_LIBRARY_CATEGORIES = new Set<string>([
  'all',
  'lower',
  'push',
  'pull',
  'core',
  'conditioning',
  'stretch',
]);

export type LibraryFilter = {
  cat: ExerciseCategory | 'all';
  q: string;
};

/** Parse a URL search string (with or without leading "?") into filter state. */
export function readFilterFromSearch(searchStr: string): LibraryFilter {
  const params = new URLSearchParams(searchStr);
  const catRaw = params.get('cat');
  const cat =
    catRaw && VALID_LIBRARY_CATEGORIES.has(catRaw)
      ? (catRaw as ExerciseCategory | 'all')
      : 'all';
  const q = params.get('q') ?? '';
  return { cat, q };
}

/** Build the URL (pathname + querystring) for a given filter state. Defaults are omitted. */
export function buildFilterUrl(
  pathname: string,
  cat: ExerciseCategory | 'all',
  q: string,
): string {
  const params = new URLSearchParams();
  if (cat !== 'all') params.set('cat', cat);
  if (q) params.set('q', q);
  const qs = params.toString();
  return pathname + (qs ? `?${qs}` : '');
}
