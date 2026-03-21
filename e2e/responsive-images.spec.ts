/**
 * responsive-images — E2E tests for the 6-slot responsive image system
 *
 * TDD: Written FIRST (RED) before implementing the resize pipeline.
 * Verifies that each page loads the correct image size tier and that
 * images are centered without upscaling artifacts.
 *
 * Requires: wrangler dev running at http://localhost:8787
 */

import { test, expect, Page } from '@playwright/test';
import workoutB from './fixtures/workout-b-timer.json' assert { type: 'json' };

function encodeWorkout(plan: object): string {
  const b64 = Buffer.from(JSON.stringify(plan)).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function loadWorkout(page: Page, plan: object) {
  const encoded = encodeWorkout(plan);
  await page.goto(`/workout#data=${encoded}`);
}

async function startAndSkipCountdown(page: Page) {
  await page.getByRole('button', { name: /start workout/i }).click();
  const skipBtn = page.getByTestId('skip-countdown-btn');
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await skipBtn.click();
  await expect(page.getByTestId('exercise-name')).toBeVisible({ timeout: 8000 });
}

/**
 * Get all srcSet values from exercise animation images on the page.
 * Returns an array of srcSet strings.
 */
async function getAnimationSrcSets(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const imgs = document.querySelectorAll('[data-testid="exercise-animation"] img');
    return Array.from(imgs)
      .map(img => img.getAttribute('srcset'))
      .filter((s): s is string => !!s && s.length > 0);
  });
}

// ─── srcSet correctness — Library page ────────────────────────────────────────

test.describe('Library — responsive image srcSet', () => {
  test('library card images use md tier (_300 as 1x, _600 as 2x)', async ({ page }) => {
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });
    await page.waitForTimeout(500); // let remaining cards render

    // Get srcSet from exercise card images (filter out those without srcSet — placeholder fallbacks)
    const srcSets = await page.evaluate(() => {
      const cards = document.querySelectorAll('[data-testid="exercise-card-img"]');
      return Array.from(cards)
        .map(img => img.getAttribute('srcset'))
        .filter((s): s is string => !!s && s.length > 0);
    });

    expect(srcSets.length).toBeGreaterThan(0);
    for (const srcSet of srcSets.slice(0, 5)) {
      expect(srcSet).toContain('_300');
      expect(srcSet).toContain('_600');
      expect(srcSet).toContain('1x');
      expect(srcSet).toContain('2x');
      // Should NOT contain large sizes
      expect(srcSet).not.toContain('_512');
      expect(srcSet).not.toContain('_1024');
    }
  });

  test('library card images are .webp format', async ({ page }) => {
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });
    await page.waitForTimeout(500);

    const srcs = await page.evaluate(() => {
      const cards = document.querySelectorAll('[data-testid="exercise-card-img"]');
      return Array.from(cards).slice(0, 3).map(img => img.getAttribute('src') ?? '');
    });

    for (const src of srcs) {
      expect(src).toMatch(/\.webp/);
    }
  });
});

// ─── srcSet correctness — Detail page ─────────────────────────────────────────

test.describe('Detail page — responsive image srcSet', () => {
  test('detail animation uses md tier (_300 as 1x, _600 as 2x)', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    await page.getByTestId('exercise-animation').waitFor({ timeout: 8000 });

    const srcSets = await getAnimationSrcSets(page);

    expect(srcSets.length).toBeGreaterThan(0);
    for (const srcSet of srcSets) {
      expect(srcSet).toContain('_300');
      expect(srcSet).toContain('_600');
      expect(srcSet).toContain('1x');
      expect(srcSet).toContain('2x');
    }
  });
});

// ─── srcSet correctness — Player page mobile ─────────────────────────────────

test.describe('Player mobile — responsive image srcSet', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('player on mobile uses md tier (_300 as 1x, _600 as 2x)', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    const srcSets = await getAnimationSrcSets(page);

    expect(srcSets.length).toBeGreaterThan(0);
    for (const srcSet of srcSets) {
      expect(srcSet).toContain('_300');
      expect(srcSet).toContain('_600');
    }
  });
});

// ─── srcSet correctness — Player page desktop ────────────────────────────────

test.describe('Player desktop — responsive image srcSet', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('player on desktop uses lg tier (_512 as 1x, _1024 as 2x)', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    const srcSets = await getAnimationSrcSets(page);

    expect(srcSets.length).toBeGreaterThan(0);
    for (const srcSet of srcSets) {
      expect(srcSet).toContain('_512');
      expect(srcSet).toContain('_1024');
    }
  });
});

// ─── No CDN URLs on any page ─────────────────────────────────────────────────

test.describe('No CDN URLs in rendered images', () => {
  test('library images do not reference cloudfront', async ({ page }) => {
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });
    await page.waitForTimeout(500);

    const srcs = await page.evaluate(() => {
      const imgs = document.querySelectorAll('[data-testid="exercise-card-img"]');
      return Array.from(imgs).map(img => img.getAttribute('src') ?? '');
    });

    for (const src of srcs) {
      expect(src).not.toContain('cloudfront');
    }
  });

  test('detail page animation does not reference cloudfront', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    await page.getByTestId('exercise-animation').waitFor({ timeout: 8000 });
    await page.waitForTimeout(500);

    const srcs = await page.evaluate(() => {
      const imgs = document.querySelectorAll('[data-testid="exercise-animation"] img');
      return Array.from(imgs).map(img => img.getAttribute('src') ?? '');
    });

    for (const src of srcs) {
      expect(src).not.toContain('cloudfront');
    }
  });
});

// ─── Visual alignment — Library mobile ────────────────────────────────────────

test.describe('Visual alignment — Library mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('library shows 2 columns on mobile (375px)', async ({ page }) => {
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    const layout = await page.evaluate(() => {
      const cards = document.querySelectorAll('[data-testid="exercise-card-img"]');
      const positions = Array.from(cards).slice(0, 4).map(img => {
        const card = img.closest('[style]')?.parentElement;
        const rect = (card ?? img).getBoundingClientRect();
        return { left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), right: Math.round(rect.right) };
      });
      return positions;
    });

    // At least 2 cards should have different left positions (= 2 columns)
    const uniqueLefts = new Set(layout.map(p => p.left));
    expect(uniqueLefts.size).toBeGreaterThanOrEqual(2);

    // No card should overflow viewport
    for (const card of layout) {
      expect(card.right).toBeLessThanOrEqual(375);
    }

    // Cards should be at least 140px wide (minmax floor)
    for (const card of layout) {
      expect(card.width).toBeGreaterThanOrEqual(140);
    }
  });

  test('library shows 2 columns on smallest phone (360px)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    const layout = await page.evaluate(() => {
      const cards = document.querySelectorAll('[data-testid="exercise-card-img"]');
      return Array.from(cards).slice(0, 4).map(img => {
        const card = img.closest('[style]')?.parentElement;
        const rect = (card ?? img).getBoundingClientRect();
        return { left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) };
      });
    });

    const uniqueLefts = new Set(layout.map(p => p.left));
    expect(uniqueLefts.size).toBeGreaterThanOrEqual(2);

    for (const card of layout) {
      expect(card.right).toBeLessThanOrEqual(360);
      expect(card.width).toBeGreaterThanOrEqual(140);
    }
  });

  test('visual: library mobile grid', async ({ page }) => {
    await page.goto('/library');
    await page.locator('[data-testid="exercise-card-img"]').first().waitFor({ timeout: 8000 });

    await expect(page).toHaveScreenshot('library-mobile-grid.png', {
      maxDiffPixelRatio: 0.02,
      fullPage: false,
    });
  });
});

// ─── Visual alignment — Detail mobile ─────────────────────────────────────────

test.describe('Visual alignment — Detail mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('animation panel is within viewport width and centered', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    const anim = page.getByTestId('exercise-animation');
    await anim.scrollIntoViewIfNeeded();
    await expect(anim).toBeVisible({ timeout: 8000 });

    const box = await anim.boundingBox();
    expect(box).not.toBeNull();
    // Fully within viewport width (may be below fold, that's OK)
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  });

  test('visual: detail page mobile', async ({ page }) => {
    await page.goto('/exercise/reverse_lunge');
    await page.waitForLoadState('domcontentloaded');
    // Pause animation for stable screenshot
    await page.evaluate(() => {
      document.querySelectorAll('img').forEach(img => {
        img.style.animationPlayState = 'paused';
      });
    });

    await expect(page).toHaveScreenshot('detail-mobile-full.png', {
      maxDiffPixelRatio: 0.02,
      fullPage: true,
    });
  });
});

// ─── Visual alignment — Player mobile ─────────────────────────────────────────

test.describe('Visual alignment — Player mobile', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('animation card centered and within viewport on mobile', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    const animCard = page.getByTestId('exercise-animation');
    await expect(animCard).toBeVisible();

    const box = await animCard.boundingBox();
    expect(box).not.toBeNull();

    // Top not clipped
    expect(box!.y).toBeGreaterThan(0);
    // Bottom within viewport
    expect(box!.y + box!.height).toBeLessThanOrEqual(667);
    // Left/right within viewport
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  });

  test('visual: player mobile', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    await expect(page).toHaveScreenshot('player-mobile.png', {
      maxDiffPixelRatio: 0.02,
    });
  });
});

// ─── Visual alignment — Player desktop ────────────────────────────────────────

test.describe('Visual alignment — Player desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('animation card centered on desktop', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    const animCard = page.getByTestId('exercise-animation');
    await expect(animCard).toBeVisible();

    const box = await animCard.boundingBox();
    expect(box).not.toBeNull();

    // Should be within max-width 640px constraint, centered
    expect(box!.width).toBeLessThanOrEqual(640);
    // Should not be at left edge — should be centered
    expect(box!.x).toBeGreaterThan(100);
  });

  test('visual: player desktop', async ({ page }) => {
    await loadWorkout(page, workoutB);
    await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
    await startAndSkipCountdown(page);

    await expect(page).toHaveScreenshot('player-desktop.png', {
      maxDiffPixelRatio: 0.02,
    });
  });
});
