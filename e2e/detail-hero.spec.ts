/**
 * detail-hero — E2E tests for the exercise detail page hero section
 * Tests: Variant C layout (cinematic hero + animation below), fallback images,
 * and visual snapshots.
 *
 * Requires: wrangler dev running at http://localhost:8787
 * Visual baselines: created on first run, committed to e2e/snapshots/
 */

import { test, expect } from '@playwright/test';

// ─── Functional tests ─────────────────────────────────────────────────────────

test.describe('Exercise detail — cinematic hero', () => {
  test('E1: hero image is visible for reverse_lunge', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    const hero = page.getByTestId('exercise-hero-img');
    await expect(hero).toBeVisible({ timeout: 8000 });
  });

  test('E2: exercise name appears in the hero overlay', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    const title = page.getByTestId('exercise-hero-title');
    await expect(title).toBeVisible();
    await expect(title).toContainText('Reverse Lunge');
  });

  test('E3: Try 30s Demo CTA is visible in the hero', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    const cta = page.getByTestId('exercise-hero-cta');
    await expect(cta).toBeVisible();
  });

  test('E4: exercise animation card is visible below the hero', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    const anim = page.getByTestId('exercise-animation');
    await expect(anim).toBeVisible();
  });

  test('E5: push_up hero renders without error (fallback path)', async ({ page }) => {
    await page.goto('/exercise/push_up');
    const hero = page.getByTestId('exercise-hero-img');
    await expect(hero).toBeVisible({ timeout: 8000 });
    const loaded = await hero.evaluate((el) => {
      const img = el as HTMLImageElement;
      return img.naturalWidth > 0;
    });
    expect(loaded).toBe(true);
  });

  test('E6: hero section and animation both exist for a core exercise', async ({ page }) => {
    await page.goto('/exercise/plank');
    await expect(page.getByTestId('exercise-hero-img')).toBeVisible();
    await expect(page.getByTestId('exercise-animation')).toBeVisible();
  });
});

// ─── Visual snapshot tests ─────────────────────────────────────────────────────

test.describe('Exercise detail — visual snapshots', () => {
  test('visual: reverse_lunge hero section', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    // Wait for hero image to fully load
    await page.waitForFunction(() => {
      const img = document.querySelector('[data-testid="exercise-hero-img"]') as HTMLImageElement;
      return img && img.naturalWidth > 0;
    }, { timeout: 10000 });

    const heroSection = page.getByTestId('exercise-hero-section');
    await expect(heroSection).toHaveScreenshot('reverse-lunge-hero-section.png', {
      maxDiffPixelRatio: 0.02,
    });
  });

  test('visual: reverse_lunge full detail page', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    await page.waitForLoadState('networkidle');
    // Pause animation to get a stable screenshot
    await page.evaluate(() => {
      document.querySelectorAll('img').forEach((img) => {
        (img as HTMLImageElement).style.animationPlayState = 'paused';
      });
    });
    await expect(page).toHaveScreenshot('detail-page-full.png', {
      maxDiffPixelRatio: 0.02,
      fullPage: true,
    });
  });
});
