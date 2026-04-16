import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { EXERCISES } from './exercises';

const sitemapPath = resolve(__dirname, '../../public/sitemap.xml');
const sitemap = readFileSync(sitemapPath, 'utf-8');

describe('sitemap.xml completeness', () => {
  it('contains all exercise detail pages', () => {
    const missing: string[] = [];
    for (const ex of EXERCISES) {
      const url = `https://promptfit.coach/exercise/${ex.exercise_id}`;
      if (!sitemap.includes(`<loc>${url}</loc>`)) {
        missing.push(ex.exercise_id);
      }
    }
    expect(missing, `Missing exercises in sitemap: ${missing.join(', ')}`).toEqual([]);
  });

  it('contains all main navigation pages', () => {
    const mainPages = ['/', '/library', '/programs', '/about', '/privacy', '/terms'];
    for (const page of mainPages) {
      const url = `https://promptfit.coach${page}`;
      expect(sitemap, `Missing page: ${page}`).toContain(`<loc>${url}</loc>`);
    }
  });

  it('does not include non-indexable routes', () => {
    const noIndex = ['/train', '/play', '/workout', '/compile', '/proto'];
    for (const route of noIndex) {
      expect(sitemap, `Should not include ${route}`).not.toContain(`<loc>https://promptfit.coach${route}`);
    }
  });
});
