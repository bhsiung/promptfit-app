/**
 * iPhone SE viewport test — 375×667
 * Verifies that the animation card top border is not clipped and the full
 * player fits within the viewport without scroll.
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

test.use({
  viewport: { width: 375, height: 667 },
  baseURL: 'http://localhost:8787',
});

test('no plan title h1 in header — idle screen', async ({ page }) => {
  await loadWorkout(page, workoutB);
  await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
  // Header should have logo + voice picker but NO h1 with plan title
  await expect(page.locator('header h1')).not.toBeVisible();
});

test('no plan title h1 in header — playing screen', async ({ page }) => {
  await loadWorkout(page, workoutB);
  await page.getByRole('button', { name: /start workout/i }).click();
  const skipBtn = page.getByTestId('skip-countdown-btn');
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await skipBtn.click();
  await expect(page.getByTestId('exercise-name')).toBeVisible({ timeout: 8000 });
  await expect(page.locator('header h1')).not.toBeVisible();
});

test('animation card is fully visible on iPhone SE (375×667)', async ({ page }) => {
  await loadWorkout(page, workoutB);

  await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
  await page.getByRole('button', { name: /start workout/i }).click();

  const skipBtn = page.getByTestId('skip-countdown-btn');
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await skipBtn.click();

  await expect(page.getByTestId('exercise-name')).toBeVisible({ timeout: 8000 });

  const animCard = page.locator('[data-testid="exercise-animation"]');
  await expect(animCard).toBeVisible();

  const box = await animCard.boundingBox();
  expect(box).not.toBeNull();

  // Top border must not be clipped
  expect(box!.y).toBeGreaterThan(0);
  // Full card must be within viewport height
  expect(box!.y + box!.height).toBeLessThanOrEqual(667);

  await page.screenshot({ path: 'playwright-report/iphone-se-player.png' });
});
