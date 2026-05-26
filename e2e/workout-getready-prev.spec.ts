/**
 * Get Ready Screen Checklist + Prev Elapsed E2E Tests
 *
 * E-GetReady1: Get Ready screen shows exercise checklist with correct names
 * E-Prev1:     Prev during rest rewinds to the just-finished exercise and
 *              resets elapsed to that exercise's base position. (The
 *              non-decreasing invariant still holds for prev during normal
 *              playback — covered by D2 in workout.spec.ts.)
 */

import { test, expect, type Page } from '@playwright/test';
import workoutC from './fixtures/workout-c-sets.json' assert { type: 'json' };
import workoutB from './fixtures/workout-b-timer.json' assert { type: 'json' };

const BASE_URL = 'http://localhost:8787';

function encodeWorkout(plan: object): string {
  return btoa(JSON.stringify(plan));
}

/** Get current elapsed seconds from the workout-elapsed testid */
async function getElapsed(page: Page): Promise<number> {
  const el = page.getByTestId('workout-elapsed');
  const text = await el.textContent();
  const match = text?.match(/(\d+):(\d{2})/);
  if (!match) return -1;
  return parseInt(match[1]) * 60 + parseInt(match[2]);
}

/** Click the Start Workout button */
async function startWorkout(page: Page) {
  const startBtn = page.getByRole('button', { name: /start workout/i });
  await expect(startBtn).toBeVisible({ timeout: 8000 });
  await startBtn.click();
}

/** Skip countdown if visible */
async function skipCountdown(page: Page) {
  const skipBtn = page.getByTestId('skip-countdown-btn');
  try {
    await skipBtn.waitFor({ state: 'visible', timeout: 1500 });
    await skipBtn.click();
  } catch {
    // countdown may have already ended
  }
}

test.describe('Get Ready Screen Checklist', () => {
  test('E-GetReady1: Get Ready screen shows exercise checklist with correct names', async ({ page }) => {
    const encoded = encodeWorkout(workoutC);
    await page.goto(`${BASE_URL}/workout#data=${encoded}`);

    // Wait for idle screen
    const startBtn = page.getByRole('button', { name: /start workout/i });
    await expect(startBtn).toBeVisible({ timeout: 10000 });

    // Checklist should show exercise names from the workout
    // workout-c has: push_up (2 sets × 3 reps) and plank
    const checklistContainer = page.getByTestId('exercise-checklist');
    await expect(checklistContainer).toBeVisible({ timeout: 5000 });

    // Should contain "Push-Up" (or "Push Up") and "Plank"
    const checklistText = await checklistContainer.textContent();
    expect(checklistText?.toLowerCase()).toContain('push');
    expect(checklistText?.toLowerCase()).toContain('plank');
  });

  test('E-GetReady2: countdown overlay "First Up" shows the FIRST exercise, not the second', async ({ page }) => {
    // Regression: countdown overlay was reading plan.steps[currentStepIndex + 1],
    // which displayed exercise #2 (e.g. "Plank") instead of #1 (e.g. "Push-Up").
    const encoded = encodeWorkout(workoutC);
    await page.goto(`${BASE_URL}/workout#data=${encoded}`);

    await startWorkout(page);

    // Query the First Up section by its accessible name (role="group" + aria-labelledby).
    // Tightly scoped: assertions only see this block, not the entire overlay.
    const firstUp = page.getByRole('group', { name: /first up/i });
    await expect(firstUp).toBeVisible({ timeout: 5000 });
    await expect(firstUp).toContainText(/push/i);
    await expect(firstUp).not.toContainText(/plank/i);
  });
});

test.describe('Prev Button — Elapsed Semantics', () => {
  test('E-Prev1: prev during rest rewinds to the just-finished exercise and resets elapsed to its start', async ({ page }) => {
    // Use workout B: plank(3s) → rest(2s) → mountain_climber(2s).
    //
    // Prev-during-rest semantic (rest-controls fix): tapping prev while resting
    // restarts the just-finished move. Elapsed is intentionally allowed to
    // decrease here — the user is rewinding. (Outside rest, the non-decreasing
    // invariant still holds; that's covered by the playing→prev path in
    // workout.spec.ts D2 etc.)
    const encoded = encodeWorkout(workoutB);
    await page.goto(`${BASE_URL}/workout#data=${encoded}`);

    await startWorkout(page);
    await skipCountdown(page);

    // Wait for plank to start, let elapsed accumulate a bit
    await expect(page.getByTestId('exercise-name')).toHaveText(/plank/i, { timeout: 8000 });
    await page.waitForTimeout(1500);

    // Skip plank → enter rest
    await page.getByTestId('next-exercise-btn').click();
    await expect(page.getByTestId('rest-label')).toBeVisible({ timeout: 5000 });
    const elapsedAtRest = await getElapsed(page);
    expect(elapsedAtRest).toBeGreaterThanOrEqual(3); // jumped to plank end

    // Prev during rest — rewinds to plank start
    const prevBtn = page.getByTestId('prev-exercise-btn');
    await expect(prevBtn).toBeEnabled();
    await prevBtn.click();

    await expect(page.getByTestId('exercise-name')).toHaveText(/plank/i, { timeout: 5000 });
    const elapsedAfterPrev = await getElapsed(page);
    // plank base position is 0; allow tiny tolerance for the 1s tick
    expect(elapsedAfterPrev).toBeLessThanOrEqual(1);

    // Continue normally: skip plank, skip rest, reach climber, complete
    await page.getByTestId('next-exercise-btn').click();
    await expect(page.getByTestId('rest-label')).toBeVisible({ timeout: 5000 });
    await page.getByTestId('next-exercise-btn').click();
    await expect(page.getByTestId('exercise-name')).toHaveText(/mountain|climber/i, { timeout: 5000 });
    await expect(page.getByTestId('complete-screen')).toBeVisible({ timeout: 15000 });

    // Final elapsed reflects the second pass — total ≥ plank(3) + rest(2) + climber(2) = 7
    const elapsedFinal = await getElapsed(page);
    expect(elapsedFinal).toBeGreaterThanOrEqual(7);
  });
});
