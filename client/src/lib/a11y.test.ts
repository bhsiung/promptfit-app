import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { readdirSync } from 'fs';

const pagesDir = resolve(__dirname, '../pages');

// Public SSR pages that should have id="main" on their <main> element
const PUBLIC_PAGES = [
  'Home.tsx',
  'Library.tsx',
  'Detail.tsx',
  'Programs.tsx',
  'About.tsx',
  'Privacy.tsx',
  'Terms.tsx',
];

describe('accessibility: skip-link target', () => {
  it('App.tsx has a skip-link pointing to #main', () => {
    const app = readFileSync(resolve(__dirname, '../App.tsx'), 'utf-8');
    expect(app).toContain('href="#main"');
  });

  for (const page of PUBLIC_PAGES) {
    it(`${page} has a <main id="main"> element`, () => {
      const src = readFileSync(resolve(pagesDir, page), 'utf-8');
      expect(src, `${page} must have id="main" on a <main> element`).toMatch(/<main[\s\S]*?id="main"/);
    });
  }
});
