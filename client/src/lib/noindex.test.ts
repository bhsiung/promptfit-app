import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('noindex defense-in-depth', () => {
  it('worker injects noindex meta for non-SSR routes', () => {
    const worker = readFileSync(resolve(__dirname, '../../../worker/index.ts'), 'utf-8');
    expect(worker).toContain('noindex');
    expect(worker).toContain('nofollow');
    // The noindex injection should be in the non-SSR branch (where meta is null)
    expect(worker).toMatch(/!meta[\s\S]*?noindex/);
  });

  it('index.html does not have a stale noindex tag', () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf-8');
    // index.html should NOT have noindex — the worker handles it per-route
    expect(html).not.toContain('noindex');
  });
});
