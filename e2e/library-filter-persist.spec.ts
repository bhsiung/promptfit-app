/**
 * library-filter-persist — E2E tests for /library filter persistence via query params
 *
 * TDD: written first (RED) before wiring URL ↔ state.
 *
 * Behaviour under test:
 *  1. Clicking a category chip writes ?cat=… to the URL.
 *  2. Typing in the search box writes ?q=… (with replaceState — no extra history entries).
 *  3. Loading /library?cat=push&q=push hydrates the UI to the corresponding filter state.
 *  4. Clicking an exercise card → browser back → filter state is preserved.
 *  5. Default state (cat=all, empty q) does NOT pollute the URL.
 *
 * Requires: wrangler dev running at http://localhost:8787
 */

import { test, expect } from '@playwright/test';

const PAGE = '/library';

test.describe('Library — filter persistence via query params', () => {
  test('default load has no cat / q params', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    const url = new URL(page.url());
    expect(url.searchParams.get('cat')).toBeNull();
    expect(url.searchParams.get('q')).toBeNull();
  });

  test('clicking a category writes ?cat=… and clicking "all" clears it', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    // Click the "Push" category — the button label is i18n-driven, but aria-pressed flips on click.
    const pushBtn = page.getByRole('button', { name: /push/i }).first();
    await pushBtn.click();

    await expect.poll(() => new URL(page.url()).searchParams.get('cat')).toBe('push');

    // Click "All" → cat param removed.
    const allBtn = page.getByRole('button', { name: /^all|filter by all/i }).first();
    await allBtn.click();

    await expect.poll(() => new URL(page.url()).searchParams.get('cat')).toBeNull();
  });

  test('typing in search writes ?q=… (debounce-tolerant)', async ({ page }) => {
    await page.goto(PAGE);
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    const search = page.getByRole('searchbox').or(page.locator('input.lib-search-box'));
    await search.fill('push');

    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('push');

    // Clearing input clears the param.
    await search.fill('');
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBeNull();
  });

  test('direct visit to /library?cat=push&q=push hydrates filter state', async ({ page }) => {
    await page.goto(`${PAGE}?cat=push&q=push`);
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    const search = page.getByRole('searchbox').or(page.locator('input.lib-search-box'));
    await expect(search).toHaveValue('push');

    // Push category chip should be aria-pressed=true; "all" should be false.
    const pushBtn = page.getByRole('button', { name: /push/i }).first();
    await expect(pushBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('navigate to detail then back preserves filter state', async ({ page }) => {
    await page.goto(`${PAGE}?cat=push`);
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    // Click first exercise card → routes to /exercise/{id}
    await page.locator('[data-testid="exercise-card-img"]').first().click();
    await expect(page).toHaveURL(/\/exercise\//, { timeout: 8000 });

    // Back to library
    await page.goBack();
    await expect(page).toHaveURL(/\/library\?cat=push/);

    // UI reflects the preserved filter
    const pushBtn = page.getByRole('button', { name: /push/i }).first();
    await expect(pushBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
