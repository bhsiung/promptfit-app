/**
 * Get Ready Screen Duration Display E2E Test
 *
 * E-Duration1: Get Ready screen shows correct estimated duration (not ~0 min)
 *
 * Bug: workoutTotal was stuck at 0 because useState initial value was set when
 * plan was still null (async fetch). The displayed "~X min" should reflect the
 * actual workout duration once the plan is loaded.
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

function encodeWorkout(plan: object): string {
  return btoa(JSON.stringify(plan));
}

// A workout that totals ~20 minutes of work time
// 7 exercises, each 3 sets × 30s + rests = roughly 20 min
const twentyMinWorkout = {
  title: '20-Minute Full Body Burner',
  description: 'A balanced 20-minute bodyweight workout.',
  steps: [
    { type: 'warmup', exercise_id: 'high_knees', duration_sec: 60, sets: 1, set_rest_sec: 0, rest_after_sec: 15 },
    { type: 'work', exercise_id: 'bodyweight_squat', duration_sec: 36, reps: 12, sets: 3, set_rest_sec: 20, rest_after_sec: 30 },
    { type: 'work', exercise_id: 'push_up', duration_sec: 30, reps: 10, sets: 3, set_rest_sec: 20, rest_after_sec: 30 },
    { type: 'work', exercise_id: 'glute_bridge', duration_sec: 45, reps: 15, sets: 3, set_rest_sec: 20, rest_after_sec: 30 },
    { type: 'work', exercise_id: 'mountain_climber', duration_sec: 40, sets: 3, set_rest_sec: 20, rest_after_sec: 30 },
    { type: 'work', exercise_id: 'plank', duration_sec: 45, sets: 2, set_rest_sec: 20, rest_after_sec: 30 },
    { type: 'work', exercise_id: 'burpee', duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 0 },
  ],
};

test.describe('Get Ready Screen Duration', () => {
  test('E-Duration1: shows correct estimated duration on Get Ready screen (not ~0 min)', async ({ page }) => {
    const encoded = encodeWorkout(twentyMinWorkout);
    await page.goto(`${BASE_URL}/workout#data=${encoded}`);

    // Wait for Get Ready screen to load
    const startBtn = page.getByRole('button', { name: /start workout/i });
    await expect(startBtn).toBeVisible({ timeout: 10000 });

    // Find the duration text on the Get Ready screen
    const durationText = page.getByTestId('workout-duration-summary');
    await expect(durationText).toBeVisible({ timeout: 5000 });

    const text = await durationText.textContent();

    // Should NOT show ~0 min
    expect(text).not.toMatch(/~0\s*min/);

    // Should show a reasonable duration (> 0 min)
    const match = text?.match(/~(\d+)\s*min/);
    expect(match).not.toBeNull();
    const minutes = parseInt(match![1]);
    expect(minutes).toBeGreaterThan(0);
    expect(minutes).toBeLessThanOrEqual(30); // sanity upper bound
  });
});
