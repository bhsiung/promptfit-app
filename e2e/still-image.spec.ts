/**
 * Still image (length=1 FrameList) tests.
 *
 * For exercises that have only 1 frame (e.g. side_plank, bicycle_crunch,
 * dead_hang, bird_dog), the animation should NOT cycle — only one image
 * should be visibly opaque at any time, and it should not change after
 * FRAME_SWITCH_INTERVAL ticks.
 */

import { test, expect, Page } from '@playwright/test';

function encodeWorkout(plan: object): string {
  const b64 = Buffer.from(JSON.stringify(plan)).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function loadAndStart(page: Page, plan: object) {
  const encoded = encodeWorkout(plan);
  await page.goto(`/workout#data=${encoded}`);
  await expect(page.getByRole('button', { name: /start workout/i })).toBeVisible({ timeout: 8000 });
  await page.getByRole('button', { name: /start workout/i }).click();
  const skipBtn = page.getByTestId('skip-countdown-btn');
  await skipBtn.waitFor({ state: 'visible', timeout: 3000 });
  await skipBtn.click();
  await expect(page.getByTestId('exercise-name')).toBeVisible({ timeout: 8000 });
}

test.describe('Still image — length=1 FrameList', () => {
  test('bicycle_crunch renders exactly 1 animated frame img', async ({ page }) => {
    const plan = {
      title: 'Still image test',
      steps: [
        { type: 'work', exercise_id: 'bicycle_crunch', duration_sec: 10, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
      ],
    };
    await loadAndStart(page, plan);

    // ExerciseAnimation renders animated frames + 1 static (paused) overlay.
    // For a still image (frameCount=1), there should be exactly 1 animated frame img + 1 static = 2 imgs total.
    const imgs = page.getByTestId('exercise-animation').locator('img');
    await expect(imgs).toHaveCount(2, { timeout: 5000 });
  });

  test('bicycle_crunch frame index does NOT advance over time', async ({ page }) => {
    const plan = {
      title: 'Still image cycle test',
      steps: [
        { type: 'work', exercise_id: 'bicycle_crunch', duration_sec: 10, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
      ],
    };
    await loadAndStart(page, plan);

    const imgs = page.getByTestId('exercise-animation').locator('img');
    const srcBefore = await imgs.first().getAttribute('src');

    // Wait > FRAME_SWITCH_INTERVAL (600ms) — for a 2-frame exercise the cycle would advance
    await page.waitForTimeout(1500);

    const srcAfter = await imgs.first().getAttribute('src');
    expect(srcAfter).toBe(srcBefore);
  });

  test('push_up (2 frames) renders 2 animated frames + 1 static', async ({ page }) => {
    const plan = {
      title: 'Two-frame baseline',
      steps: [
        { type: 'work', exercise_id: 'push_up', duration_sec: 10, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
      ],
    };
    await loadAndStart(page, plan);

    const imgs = page.getByTestId('exercise-animation').locator('img');
    await expect(imgs).toHaveCount(3, { timeout: 5000 });
  });
});
