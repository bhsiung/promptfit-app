/**
 * Animation container max-height tests
 * - Desktop (>= 768px): animation container height <= 512px
 * - Mobile (< 768px): no maxHeight constraint, fills available space
 * - Tablet (768px wide): animation container height <= 512px
 */

import { test, expect, Page } from '@playwright/test';
import workoutB from './fixtures/workout-b-timer.json' assert { type: 'json' };

function encodeWorkout(plan: object): string {
  const b64 = Buffer.from(JSON.stringify(plan)).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function startWorkout(page: Page) {
  const encoded = encodeWorkout(workoutB);
  await page.goto(`/workout#data=${encoded}`);
  await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
  await page.getByRole('button', { name: /start workout/i }).click();
  const skipBtn = page.getByTestId('skip-countdown-btn');
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await skipBtn.click();
  await expect(page.getByTestId('exercise-name')).toBeVisible({ timeout: 8000 });
}

test.describe('Desktop viewport (1280x800)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('animation container height is capped at 512px', async ({ page }) => {
    await startWorkout(page);
    const container = page.getByTestId('animation-container');
    await expect(container).toBeVisible();
    const box = await container.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeLessThanOrEqual(512);
  });
});

test.describe('Mobile viewport (375x667)', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('animation container has no maxHeight constraint', async ({ page }) => {
    await startWorkout(page);
    const container = page.getByTestId('animation-container');
    await expect(container).toBeVisible();

    // On mobile the container should NOT have a max-height style
    const maxHeight = await container.evaluate(
      (el) => window.getComputedStyle(el).maxHeight
    );
    // 'none' means no max-height constraint
    expect(maxHeight).toBe('none');
  });
});

test.describe('Tablet viewport (768x1024)', () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test('animation container height is capped at 512px', async ({ page }) => {
    await startWorkout(page);
    const container = page.getByTestId('animation-container');
    await expect(container).toBeVisible();
    const box = await container.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeLessThanOrEqual(512);
  });
});
