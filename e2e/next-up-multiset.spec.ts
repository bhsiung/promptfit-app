/**
 * Next-up preview tests — multi-set transitions.
 *
 * Regression coverage for: when a multi-set exercise A finishes its LAST set
 * and the player enters rest_after_sec before exercise B, the "Next up"
 * preview must show B, not A.
 *
 * Conversely, between sets of A (set_rest_sec), the preview must continue
 * showing A (or the appropriate next side for unilateral) — NOT B.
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

async function waitForRestScreen(page: Page, timeoutMs = 10000) {
  await expect(page.locator('[data-testid="set-badge"]')).toBeHidden({ timeout: timeoutMs }).catch(() => {});
  // Rest is identified by absence of the work-state and presence of nextStepName text "Next up"
  await page.waitForFunction(
    () => {
      const el = document.querySelector('[data-testid="exercise-name"]');
      return el && el.textContent && el.textContent.length > 0;
    },
    { timeout: timeoutMs }
  );
}

test.describe('Next-up preview — multi-set → next exercise', () => {
  test('between sets shows same exercise; after last set shows NEXT exercise', async ({ page }) => {
    // A=push_up (sets=2, set_rest_sec=2, rest_after_sec=3), 3s each set
    // B=bodyweight_squat 4s
    const plan = {
      title: 'Multi-set next-up regression',
      steps: [
        { type: 'work', exercise_id: 'push_up',          duration_sec: 3, sets: 2, set_rest_sec: 2, rest_after_sec: 3 },
        { type: 'work', exercise_id: 'bodyweight_squat', duration_sec: 4, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
      ],
    };
    await loadAndStart(page, plan);
    const exerciseName = page.getByTestId('exercise-name');

    // Set 1 of push_up running
    await expect(async () => {
      const t = await exerciseName.textContent();
      expect(t?.toLowerCase()).toContain('push');
    }).toPass({ timeout: 5000 });

    // Wait through set 1 (3s) → into set rest (2s)
    // During set rest, "next up" should still be push (more sets remaining of push_up)
    await page.waitForTimeout(3500); // past end of set 1
    let restText = await exerciseName.textContent();
    // During the set-rest, the preview should NOT prematurely show squat
    expect(restText?.toLowerCase()).not.toContain('squat');

    // Wait through set rest (2s) → set 2 starts
    await page.waitForTimeout(2500);
    const set2Text = await exerciseName.textContent();
    expect(set2Text?.toLowerCase()).toContain('push');

    // Wait through set 2 (3s) → cross-exercise rest (3s)
    // During cross-rest, "next up" should be squat
    await page.waitForTimeout(3500);
    const crossRestText = await exerciseName.textContent();
    expect(crossRestText?.toLowerCase()).toContain('squat');
    expect(crossRestText?.toLowerCase()).not.toContain('push');
  });
});
